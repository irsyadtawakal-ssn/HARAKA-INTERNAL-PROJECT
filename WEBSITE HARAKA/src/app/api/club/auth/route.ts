import { after } from "next/server"
import { z } from "zod"
import {
  BUDGETS,
  FORM_PRODUCTS,
  STATUSES,
  isValidWa,
  normalizeWa,
  passwordProblem,
} from "@/lib/club"
import { fail, readJson, reply } from "@/lib/server/api"
import { hashSecret, memberPassword, newToken, tokenHash, verifySecret } from "@/lib/server/crypto"
import { db } from "@/lib/server/db"
import { resetMail, sendMail, siteUrl, welcomeMail } from "@/lib/server/mail"
import { memberProfile } from "@/lib/server/member"
import { currentMemberId, endMemberSession, startMemberSession } from "@/lib/server/session"
import { getSettings } from "@/lib/server/settings"
import { mirrorToSheet } from "@/lib/server/sheet"

const email = z.string().trim().toLowerCase().max(120).pipe(z.email("Alamat email belum benar."))
const wa = z.string().max(20).transform(normalizeWa).refine(isValidWa, "Nomor WhatsApp belum benar.")
const short = z.string().trim().max(60).default("")
const password = z.string().min(1, "Password belum diisi.").max(128)

const schema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("register"),
    nama: z.string().trim().min(2, "Nama belum diisi.").max(60),
    email,
    wa,
    kota: short,
    produk: z.enum(FORM_PRODUCTS as [string, ...string[]]),
    budget: z.enum(BUDGETS as [string, ...string[]]),
    status: z.enum(STATUSES as [string, ...string[]]),
    sumber: short,
    konten: short,
    ref: short,
    website: z.string().max(200).default(""),
  }),
  z.object({ action: z.literal("login"), email, password }),
  z.object({ action: z.literal("logout") }),
  z.object({ action: z.literal("forgot"), email }),
  z.object({ action: z.literal("reset"), token: z.string().min(20).max(100), password }),
  z.object({ action: z.literal("change"), current: password, password }),
])

const WRONG = "Email atau password salah, atau akun sedang dikunci sementara."

export async function GET() {
  try {
    const id = await currentMemberId()
    return reply({ member: id ? await memberProfile(id) : null })
  } catch {
    return fail("Member area sedang tidak bisa diakses.", 503)
  }
}

export async function POST(req: Request) {
  const read = await readJson(req, { key: "club-auth", max: 20, minutes: 10 })
  if ("response" in read) return read.response
  const parsed = schema.safeParse(read.body)
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Data belum lengkap.")
  const data = parsed.data

  try {
    const sql = db()

    if (data.action === "logout") {
      await endMemberSession()
      return reply({ ok: true })
    }

    if (data.action === "login") {
      const [row] = await sql`
        SELECT id, password_hash, locked_until FROM members WHERE email = ${data.email}`
      const locked = row?.locked_until && row.locked_until > new Date()
      const ok = await verifySecret(row?.password_hash, data.password)
      if (!row || locked || !ok) {
        if (row && !locked) {
          // 5 kali salah mengunci akun 15 menit.
          await sql`
            UPDATE members SET
              failed_attempts = CASE WHEN failed_attempts >= 4 THEN 0 ELSE failed_attempts + 1 END,
              locked_until = CASE WHEN failed_attempts >= 4 THEN now() + interval '15 minutes' ELSE locked_until END
            WHERE id = ${row.id}`
        }
        return fail(WRONG, 401)
      }
      await sql`UPDATE members SET failed_attempts = 0, locked_until = NULL, last_login_at = now()
                WHERE id = ${row.id}`
      await startMemberSession(row.id)
      return reply({ ok: true, member: await memberProfile(row.id) })
    }

    if (data.action === "forgot") {
      const smtp = await getSettings()
      if (!smtp.smtp_host || !smtp.smtp_from_email) {
        return fail("Ganti password lewat email belum aktif. Hubungi CS Haraka lewat WhatsApp.", 503)
      }
      // Jawaban selalu sama dan pekerjaan dilakukan setelah respons, jadi tidak ketahuan apakah
      // sebuah email terdaftar.
      after(async () => {
        const [row] = await sql`SELECT id, nama FROM members WHERE email = ${data.email}`
        if (!row) return
        const [recent] = await sql`
          SELECT 1 FROM password_resets
          WHERE member_id = ${row.id} AND expires_at > now() + interval '28 minutes'`
        if (recent) return
        const token = newToken()
        await sql`DELETE FROM password_resets WHERE member_id = ${row.id}`
        await sql`INSERT INTO password_resets (token_hash, member_id, expires_at)
                  VALUES (${tokenHash(token)}, ${row.id}, now() + interval '30 minutes')`
        // Token ditaruh setelah "#" supaya tidak tercatat di log server atau pixel iklan.
        await sendMail(
          data.email,
          "Buat password baru Haraka Brand Club",
          resetMail(row.nama, `${siteUrl()}/club#reset=${token}`),
        )
      })
      return reply({
        ok: true,
        message: "Kalau email itu terdaftar, link ganti password sudah dikirim. Cek juga folder spam.",
      })
    }

    if (data.action === "reset") {
      const problem = passwordProblem(data.password)
      if (problem) return fail(problem)
      const hashed = await hashSecret(data.password)
      // DELETE ... RETURNING membuat token hanya bisa dipakai sekali, juga saat dikirim bersamaan.
      const [used] = await sql`
        DELETE FROM password_resets
        WHERE token_hash = ${tokenHash(data.token)} AND expires_at > now()
        RETURNING member_id`
      if (!used) return fail("Link sudah tidak berlaku. Minta link baru.", 410)
      await sql`UPDATE members SET password_hash = ${hashed}, failed_attempts = 0, locked_until = NULL
                WHERE id = ${used.member_id}`
      await sql`DELETE FROM member_sessions WHERE member_id = ${used.member_id}`
      await startMemberSession(used.member_id)
      return reply({ ok: true, member: await memberProfile(used.member_id) })
    }

    if (data.action === "change") {
      const id = await currentMemberId()
      if (!id) return fail("Sesi habis. Silakan masuk lagi.", 401)
      const problem = passwordProblem(data.password)
      if (problem) return fail(problem)
      const [row] = await sql`SELECT password_hash FROM members WHERE id = ${id}`
      if (!(await verifySecret(row?.password_hash, data.current))) {
        return fail("Password sekarang salah.")
      }
      await sql`UPDATE members SET password_hash = ${await hashSecret(data.password)} WHERE id = ${id}`
      await sql`DELETE FROM member_sessions WHERE member_id = ${id}`
      await startMemberSession(id)
      return reply({ ok: true, message: "Password sudah diganti." })
    }

    // Honeypot: kolom tersembunyi yang hanya diisi bot.
    if (data.website) return fail("Permintaan ditolak.")
    const generated = memberPassword()
    const [created] = await sql`
      INSERT INTO members (email, wa, nama, kota, produk, budget, status, password_hash, sumber, konten, ref, last_login_at)
      VALUES (${data.email}, ${data.wa}, ${data.nama}, ${data.kota}, ${data.produk}, ${data.budget},
              ${data.status}, ${await hashSecret(generated)}, ${data.sumber}, ${data.konten},
              ${data.ref}, now())
      ON CONFLICT (email) DO NOTHING RETURNING id`
    if (!created) return fail("Email ini sudah terdaftar. Silakan masuk.", 409)
    await startMemberSession(created.id)
    const mailError = await sendMail(
      data.email,
      "Data login Haraka Brand Club",
      welcomeMail(data.nama, data.email, generated),
    )
    const { action: _a, website: _w, ...profile } = data
    after(() => mirrorToSheet("Daftar", profile))
    return reply({
      ok: true,
      member: await memberProfile(created.id),
      // Kalau email gagal, password ditampilkan sekali supaya member tidak terkunci di luar.
      ...(mailError ? { password: generated } : {}),
    })
  } catch (error) {
    console.error("[club] auth:", (error as Error).message)
    return fail("Server sedang bermasalah. Coba lagi sebentar.", 503)
  }
}
