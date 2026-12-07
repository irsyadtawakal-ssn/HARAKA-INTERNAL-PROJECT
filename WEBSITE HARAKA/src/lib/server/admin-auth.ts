import { cache } from "react"
import { headers } from "next/headers"
import { notFound, redirect } from "next/navigation"
import { ALL_PERMISSIONS, Permission } from "@/lib/permissions"
import { allow } from "@/lib/rate-limit"
import { db } from "./db"
import { tokenHash, verifySecret } from "./crypto"
import { adminToken, startAdminSession } from "./session"

export type Admin = {
  id: number
  username: string
  name: string
  roleId: number
  roleKey: string
  roleName: string
  isGod: boolean
  mustChangePassword: boolean
  permissions: Set<Permission>
}

const IDLE_MINUTES = 60
const MAX_FAILS = 5
const LOCK_MINUTES = 15

export async function requestIp() {
  const h = await headers()
  // nginx mengisi x-real-ip; port aplikasi hanya terbuka di 127.0.0.1.
  return h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",").pop()?.trim() ?? "local"
}

/** Dibaca ulang dari database tiap request, jadi pencabutan akses langsung berlaku. */
export const currentAdmin = cache(async (passive: boolean = false): Promise<Admin | null> => {
  const token = await adminToken()
  if (!token) return null
  const sql = db()
  const hash = tokenHash(token)
  const [row] = await sql`
    UPDATE admin_sessions s SET last_seen_at = CASE WHEN ${passive} THEN s.last_seen_at ELSE now() END
    FROM admin_users u JOIN roles r ON r.id = u.role_id
    WHERE s.token_hash = ${hash} AND s.user_id = u.id AND u.active
      AND s.expires_at > now()
      AND s.last_seen_at > now() - make_interval(mins => ${IDLE_MINUTES})
    RETURNING u.id, u.username, u.name, u.role_id, u.must_change_password,
              r.key AS role_key, r.name AS role_name,
              ARRAY(SELECT permission FROM role_permissions WHERE role_id = r.id) AS permissions`
  if (!row) return null
  const isGod = row.role_key === "godadmin"
  return {
    id: row.id,
    username: row.username,
    name: row.name,
    roleId: row.role_id,
    roleKey: row.role_key,
    roleName: row.role_name,
    isGod,
    mustChangePassword: row.must_change_password,
    permissions: new Set(isGod ? ALL_PERMISSIONS : (row.permissions as Permission[])),
  }
})

/**
 * Wajib dipanggil di setiap halaman, server action, dan route admin. Menyembunyikan menu saja bukan
 * pengaman.
 */
export async function requireAdmin(permission?: Permission): Promise<Admin> {
  const admin = await currentAdmin()
  if (!admin) redirect("/admin/login")
  if (admin.mustChangePassword) redirect("/admin/ganti-password")
  // 404, bukan 403, supaya tidak membocorkan halaman apa saja yang ada.
  if (permission && !admin.permissions.has(permission)) notFound()
  return admin
}

export async function audit(admin: Admin, action: string, target = "") {
  await db()`
    INSERT INTO audit_logs (user_id, actor, action, target, ip, hidden)
    VALUES (${admin.id}, ${admin.username}, ${action}, ${target.slice(0, 200)},
            ${await requestIp()}, ${admin.isGod})`
}

/** Mengembalikan pesan kesalahan, atau null jika berhasil masuk. */
export async function loginAdmin(username: string, password: string): Promise<string | null> {
  const generic = "Username atau password salah, atau akun sedang dikunci sementara."
  const ip = await requestIp()
  if (!allow(`admin-login:${ip}`, 20, 15 * 60_000)) {
    return "Terlalu banyak percobaan. Coba lagi 15 menit lagi."
  }
  const sql = db()
  const [user] = await sql`
    SELECT u.id, u.username, u.password_hash, u.active, u.locked_until, r.key AS role_key
    FROM admin_users u JOIN roles r ON r.id = u.role_id
    WHERE u.username = ${username.toLowerCase()}`
  const locked = user?.locked_until && user.locked_until > new Date()
  const ok = await verifySecret(user?.password_hash, password)
  if (!user || !user.active || locked || !ok) {
    if (user && !locked) {
      await sql`
        UPDATE admin_users SET
          failed_attempts = CASE WHEN failed_attempts + 1 >= ${MAX_FAILS} THEN 0 ELSE failed_attempts + 1 END,
          locked_until = CASE WHEN failed_attempts + 1 >= ${MAX_FAILS}
                              THEN now() + make_interval(mins => ${LOCK_MINUTES}) ELSE locked_until END
        WHERE id = ${user.id}`
      await sql`
        INSERT INTO audit_logs (user_id, actor, action, ip, hidden)
        VALUES (${user.id}, ${user.username}, 'login gagal', ${ip}, ${user.role_key === "godadmin"})`
    }
    return generic
  }
  await sql`UPDATE admin_users SET failed_attempts = 0, locked_until = NULL, last_login_at = now()
            WHERE id = ${user.id}`
  await startAdminSession(user.id)
  await sql`
    INSERT INTO audit_logs (user_id, actor, action, ip, hidden)
    VALUES (${user.id}, ${user.username}, 'login', ${ip}, ${user.role_key === "godadmin"})`
  return null
}
