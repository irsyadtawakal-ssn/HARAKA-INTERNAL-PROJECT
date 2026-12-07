import { after } from "next/server"
import { z } from "zod"
import {
  BUDGETS,
  FORM_PRODUCTS,
  STATUSES,
  isValidWa,
  normalizeWa,
  pinProblem,
} from "@/lib/club"
import { fail, readJson, reply } from "@/lib/server/api"
import { hashSecret, verifySecret } from "@/lib/server/crypto"
import { db } from "@/lib/server/db"
import { memberProfile } from "@/lib/server/member"
import { currentMemberId, endMemberSession, startMemberSession } from "@/lib/server/session"
import { mirrorToSheet } from "@/lib/server/sheet"

const wa = z.string().max(20).transform(normalizeWa).refine(isValidWa, "Nomor WhatsApp belum benar.")
const pin = z.string().regex(/^\d{6}$/, "PIN harus 6 angka.")
const short = z.string().trim().max(60).default("")

const register = z.object({
  action: z.literal("register"),
  nama: z.string().trim().min(2, "Nama belum diisi.").max(60),
  wa,
  pin,
  kota: short,
  produk: z.enum(FORM_PRODUCTS as [string, ...string[]]),
  budget: z.enum(BUDGETS as [string, ...string[]]),
  status: z.enum(STATUSES as [string, ...string[]]),
  sumber: short,
  konten: short,
  ref: short,
  website: z.string().max(200).default(""),
})
const login = z.object({ action: z.literal("login"), wa, pin })
const logout = z.object({ action: z.literal("logout") })
const schema = z.discriminatedUnion("action", [register, login, logout])

const WRONG = "Nomor atau PIN salah, atau akun sedang dikunci sementara."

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
        SELECT id, pin_hash, locked_until FROM members WHERE wa = ${data.wa}`
      const locked = row?.locked_until && row.locked_until > new Date()
      const ok = await verifySecret(row?.pin_hash, data.pin)
      if (!row || locked || !ok) {
        if (row && !locked) {
          // PIN hanya 6 angka, jadi 5 kali salah mengunci akun 15 menit.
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

    // Honeypot: kolom tersembunyi yang hanya diisi bot.
    if (data.website) return fail("Permintaan ditolak.")
    const problem = pinProblem(data.pin, data.wa)
    if (problem) return fail(problem)

    const [created] = await sql`
      INSERT INTO members (wa, nama, kota, produk, budget, status, pin_hash, sumber, konten, ref, last_login_at)
      VALUES (${data.wa}, ${data.nama}, ${data.kota}, ${data.produk}, ${data.budget}, ${data.status},
              ${await hashSecret(data.pin)}, ${data.sumber}, ${data.konten}, ${data.ref}, now())
      ON CONFLICT (wa) DO NOTHING RETURNING id`
    if (!created) return fail("Nomor ini sudah terdaftar. Silakan masuk pakai PIN kamu.", 409)
    await startMemberSession(created.id)
    const { action: _a, pin: _p, website: _w, ...profile } = data
    after(() => mirrorToSheet("Daftar", profile))
    return reply({ ok: true, member: await memberProfile(created.id) })
  } catch (error) {
    console.error("[club] auth:", (error as Error).message)
    return fail("Server sedang bermasalah. Coba lagi sebentar.", 503)
  }
}
