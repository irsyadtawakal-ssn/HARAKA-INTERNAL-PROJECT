import type { Member } from "@/lib/club"
import { db } from "./db"

/** Hanya kolom yang boleh dilihat member sendiri. Hash password, catatan CS, dan id tidak pernah dikirim. */
export async function memberProfile(memberId: number): Promise<Member | null> {
  const sql = db()
  const [row] = await sql<Member[]>`
    SELECT nama, email, wa, kota, produk, budget, status, sumber, konten, ref
    FROM members WHERE id = ${memberId}`
  if (!row) return null
  const [order] = await sql`
    SELECT kode, items AS rinci, qty AS n, total::float8 AS total FROM sample_orders
    WHERE member_id = ${memberId} AND status <> 'batal' ORDER BY created_at DESC LIMIT 1`
  return order ? { ...row, sampel: order as Member["sampel"] } : { ...row }
}
