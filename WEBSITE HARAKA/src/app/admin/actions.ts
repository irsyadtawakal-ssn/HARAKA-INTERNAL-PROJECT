"use server"

import { revalidatePath } from "next/cache"
import { notFound, redirect } from "next/navigation"
import { z } from "zod"
import {
  ALL_PERMISSIONS,
  MEMBER_STATUSES,
  ORDER_STATUSES,
  Permission,
  REQUEST_STATUSES,
} from "@/lib/permissions"
import { canAssignRole, canEditRole, manageableUser, visibleRoles } from "@/lib/server/access"
import { audit, currentAdmin, loginAdmin, requireAdmin } from "@/lib/server/admin-auth"
import { hashSecret, memberPassword, temporaryPassword, verifySecret } from "@/lib/server/crypto"
import { db } from "@/lib/server/db"
import { sendMail, welcomeMail } from "@/lib/server/mail"
import { endAdminSession, startAdminSession } from "@/lib/server/session"
import { canStoreSecrets, getSettings, saveSettings } from "@/lib/server/settings"

// Setiap fungsi di file ini bisa dipanggil langsung lewat HTTP (misalnya dari Burp), jadi masing-masing
// memeriksa sesi, izin, dan bentuk inputnya sendiri. Jangan percaya apa pun dari browser.

export type FormState = { ok?: boolean; message?: string; secret?: string; field?: string }

const id = z.coerce.number().int().positive().max(2_147_483_647)
const username = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9._-]{3,32}$/, "Username 3-32 karakter: huruf, angka, titik, strip.")
const personName = z.string().trim().min(1, "Nama belum diisi.").max(60)
const newPassword = z
  .string()
  .min(6, "Password minimal 6 karakter.")
  .max(128)
  .regex(/[a-zA-Z]/, "Password harus berisi huruf.")
  .regex(/\d/, "Password harus berisi angka.")

const invalid = (error: z.ZodError): FormState => ({
  message: error.issues[0]?.message ?? "Data tidak valid.",
  field: error.issues[0]?.path[0]?.toString(),
})
const DENIED: FormState = { message: "Tidak bisa dilakukan." }

const read = (form: FormData) => Object.fromEntries(form.entries())

export async function loginAction(_: FormState, form: FormData): Promise<FormState> {
  const parsed = z
    .object({ username: z.string().trim().min(1).max(64), password: z.string().min(1).max(128) })
    .safeParse(read(form))
  if (!parsed.success) return { message: "Isi username dan password." }
  const error = await loginAdmin(parsed.data.username, parsed.data.password)
  if (error) return { message: error }
  redirect("/admin")
}

export async function logoutAction() {
  await endAdminSession()
  redirect("/admin/login")
}

export async function changePasswordAction(_: FormState, form: FormData): Promise<FormState> {
  // Sengaja tidak memakai requireAdmin: halaman ini justru tempat memenuhi kewajiban ganti password.
  const admin = await currentAdmin()
  if (!admin) redirect("/admin/login")
  const parsed = z
    .object({ current: z.string().min(1).max(128), next: newPassword, repeat: z.string() })
    .safeParse(read(form))
  if (!parsed.success) return invalid(parsed.error)
  const { current, next, repeat } = parsed.data
  if (next !== repeat) return { message: "Ulangi password baru dengan sama persis." }
  if (next === current) return { message: "Password baru harus berbeda." }
  const sql = db()
  const [row] = await sql`SELECT password_hash FROM admin_users WHERE id = ${admin.id}`
  if (!(await verifySecret(row?.password_hash, current))) {
    return { message: "Password lama salah." }
  }
  await sql`UPDATE admin_users SET password_hash = ${await hashSecret(next)},
            must_change_password = false WHERE id = ${admin.id}`
  // Keluarkan semua sesi lain, lalu terbitkan sesi baru.
  await sql`DELETE FROM admin_sessions WHERE user_id = ${admin.id}`
  await startAdminSession(admin.id)
  await audit(admin, "ganti password")
  redirect("/admin")
}

export async function createUserAction(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin("users.manage")
  const parsed = z.object({ username, name: personName, roleId: id }).safeParse(read(form))
  if (!parsed.success) return invalid(parsed.error)
  const role = (await visibleRoles(admin)).find((r) => r.id === parsed.data.roleId)
  if (!role || !canAssignRole(admin, role)) return DENIED
  const password = temporaryPassword()
  const [created] = await db()`
    INSERT INTO admin_users (username, name, password_hash, role_id)
    VALUES (${parsed.data.username}, ${parsed.data.name}, ${await hashSecret(password)}, ${role.id})
    ON CONFLICT (username) DO NOTHING RETURNING id`
  if (!created) return { message: "Username itu tidak bisa dipakai.", field: "username" }
  await audit(admin, "tambah user", `${parsed.data.username} (${role.name})`)
  revalidatePath("/admin/users")
  return {
    ok: true,
    message: `User ${parsed.data.username} dibuat. Password sementara (tampil sekali):`,
    secret: password,
  }
}

export async function updateUserAction(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin("users.manage")
  const parsed = z
    .object({ userId: id, name: personName, roleId: id, active: z.enum(["1", "0"]) })
    .safeParse(read(form))
  if (!parsed.success) return invalid(parsed.error)
  const user = await manageableUser(admin, parsed.data.userId)
  const role = (await visibleRoles(admin)).find((r) => r.id === parsed.data.roleId)
  if (!user || !role || !canAssignRole(admin, role)) return DENIED
  const active = parsed.data.active === "1"
  const sql = db()
  await sql`UPDATE admin_users SET name = ${parsed.data.name}, role_id = ${role.id},
            active = ${active} WHERE id = ${user.id}`
  if (!active || role.id !== user.role_id) {
    await sql`DELETE FROM admin_sessions WHERE user_id = ${user.id}`
  }
  await audit(admin, "ubah user", `${user.username} (${role.name}, ${active ? "aktif" : "nonaktif"})`)
  revalidatePath("/admin/users")
  return { ok: true, message: "Tersimpan." }
}

export async function resetUserPasswordAction(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin("users.manage")
  const parsed = id.safeParse(form.get("userId"))
  const user = parsed.success ? await manageableUser(admin, parsed.data) : null
  if (!user) return DENIED
  const password = temporaryPassword()
  const sql = db()
  await sql`UPDATE admin_users SET password_hash = ${await hashSecret(password)},
            must_change_password = true, failed_attempts = 0, locked_until = NULL
            WHERE id = ${user.id}`
  await sql`DELETE FROM admin_sessions WHERE user_id = ${user.id}`
  await audit(admin, "reset password user", user.username)
  return { ok: true, message: "Password sementara (tampil sekali):", secret: password }
}

export async function updateRoleAction(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin("roles.manage")
  const roleId = id.safeParse(form.get("roleId"))
  const permissions = z
    .array(z.enum(ALL_PERMISSIONS as [Permission, ...Permission[]]))
    .safeParse(form.getAll("permissions"))
  if (!roleId.success || !permissions.success) return { message: "Data tidak valid." }
  const role = (await visibleRoles(admin)).find((r) => r.id === roleId.data)
  const next = [...new Set(permissions.data)]
  if (!role || !canEditRole(admin, role)) return DENIED
  if (!admin.isGod && !next.every((p) => admin.permissions.has(p))) return DENIED
  await db().begin(async (tx) => {
    await tx`DELETE FROM role_permissions WHERE role_id = ${role.id}`
    for (const permission of next) {
      await tx`INSERT INTO role_permissions (role_id, permission) VALUES (${role.id}, ${permission})`
    }
  })
  await audit(admin, "ubah izin role", `${role.name}: ${next.length} izin`)
  revalidatePath("/admin/roles")
  return { ok: true, message: "Izin tersimpan." }
}

export async function updateMemberAction(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin("members.edit")
  const parsed = z
    .object({ memberId: id, followUp: z.enum(MEMBER_STATUSES), note: z.string().trim().max(1000) })
    .safeParse(read(form))
  if (!parsed.success) return invalid(parsed.error)
  const { memberId, followUp, note } = parsed.data
  await db()`UPDATE members SET follow_up = ${followUp}, cs_note = ${note} WHERE id = ${memberId}`
  await audit(admin, "ubah member", `#${memberId} ${followUp}`)
  revalidatePath(`/admin/members/${memberId}`)
  return { ok: true, message: "Tersimpan." }
}

export async function resetMemberPasswordAction(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin("members.edit")
  const parsed = id.safeParse(form.get("memberId"))
  if (!parsed.success) return DENIED
  const password = memberPassword()
  const sql = db()
  const [row] = await sql`UPDATE members SET password_hash = ${await hashSecret(password)},
    failed_attempts = 0, locked_until = NULL WHERE id = ${parsed.data} RETURNING nama, email`
  if (!row) return DENIED
  await sql`DELETE FROM member_sessions WHERE member_id = ${parsed.data}`
  await sql`DELETE FROM password_resets WHERE member_id = ${parsed.data}`
  await audit(admin, "reset password member", `#${parsed.data}`)
  const mailError = await sendMail(
    row.email,
    "Password baru Haraka Brand Club",
    welcomeMail(row.nama, row.email, password),
  )
  // Admin hanya melihat password kalau email gagal terkirim.
  return mailError
    ? { ok: true, message: "Email gagal terkirim. Sampaikan password ini ke member (tampil sekali):", secret: password }
    : { ok: true, message: "Password baru sudah dikirim ke email member." }
}

const optionalEmail = z.union([z.literal(""), z.email("Email pengirim belum benar.")])

const settingsSchema = z.object({
  smtp_host: z.string().trim().max(200).regex(/^[a-zA-Z0-9.-]*$/, "Host SMTP hanya huruf, angka, titik, strip."),
  smtp_port: z.string().trim().regex(/^\d{0,5}$/, "Port harus angka.").refine((v) => Number(v) <= 65535, "Port tidak valid."),
  smtp_security: z.enum(["ssl", "starttls", "none"]),
  smtp_user: z.string().trim().max(200),
  smtp_password: z.string().max(200),
  smtp_from_name: z.string().trim().max(100),
  smtp_from_email: z.string().trim().max(120).pipe(optionalEmail),
  sheet_url: z.string().trim().max(500).refine(
    (v) => v === "" || v.startsWith("https://script.google.com/"),
    "URL Google Sheet harus diawali https://script.google.com/",
  ),
  rara_url: z.string().trim().max(500).refine(
    (v) => v === "" || (v.startsWith("https://") && URL.canParse(v)),
    "URL AI Pakar Kosmetik harus diawali https://",
  ),
})

/** Pengaturan hanya untuk godadmin, apa pun izin role lain. */
async function requireGod() {
  const admin = await requireAdmin()
  if (!admin.isGod) notFound()
  return admin
}

export async function saveSettingsAction(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireGod()
  const parsed = settingsSchema.safeParse(read(form))
  if (!parsed.success) return invalid(parsed.error)
  const { smtp_password, ...values } = parsed.data
  const current = await getSettings()
  const clear = form.get("clear_password") === "1"
  // Password lama tidak boleh ikut terkirim ke server SMTP yang baru diganti.
  const moved = values.smtp_host !== current.smtp_host || values.smtp_user !== current.smtp_user
  if (moved && current.smtp_password && !smtp_password && !clear) {
    return { message: "Host atau user SMTP berubah. Isi ulang password SMTP-nya." }
  }
  if (smtp_password && !canStoreSecrets()) {
    return { message: "APP_SECRET belum diatur di server, password belum bisa disimpan." }
  }
  await saveSettings({
    ...values,
    ...(clear ? { smtp_password: "" } : smtp_password ? { smtp_password } : {}),
  })
  await audit(admin, "ubah pengaturan")
  revalidatePath("/admin/settings")
  return { ok: true, message: "Pengaturan tersimpan." }
}

export async function testMailAction(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireGod()
  const parsed = z.string().trim().max(120).pipe(z.email()).safeParse(form.get("to"))
  if (!parsed.success) return { message: "Isi alamat email tujuan tes." }
  const error = await sendMail(
    parsed.data,
    "Tes SMTP Haraka Brand Club",
    "Kalau email ini sampai, pengaturan SMTP sudah benar.",
  )
  await audit(admin, "tes SMTP", parsed.data)
  return error
    ? { message: `Gagal mengirim: ${error}` }
    : { ok: true, message: "Email tes terkirim. Cek kotak masuk atau spam." }
}
export async function updateOrderAction(form: FormData) {
  const admin = await requireAdmin("orders.update")
  const parsed = z.object({ orderId: id, status: z.enum(ORDER_STATUSES) }).safeParse(read(form))
  if (!parsed.success) return
  const [row] = await db()`UPDATE sample_orders SET status = ${parsed.data.status}
                           WHERE id = ${parsed.data.orderId} RETURNING kode`
  if (!row) return
  await audit(admin, "ubah status pesanan", `${row.kode} ${parsed.data.status}`)
  revalidatePath("/admin/orders")
}

export async function updateRequestAction(form: FormData) {
  const admin = await requireAdmin("requests.update")
  const parsed = z.object({ requestId: id, status: z.enum(REQUEST_STATUSES) }).safeParse(read(form))
  if (!parsed.success) return
  await db()`UPDATE activities SET status = ${parsed.data.status} WHERE id = ${parsed.data.requestId}`
  await audit(admin, "ubah status permintaan", `#${parsed.data.requestId} ${parsed.data.status}`)
  revalidatePath("/admin/requests")
}
