import { after } from "next/server"
import { z } from "zod"
import { PRODUCTS, SAMPLE_PRICE, isValidWa, normalizeWa, rupiah } from "@/lib/club"
import { fail, readJson, reply } from "@/lib/server/api"
import { db } from "@/lib/server/db"
import { memberProfile } from "@/lib/server/member"
import { currentMemberId } from "@/lib/server/session"
import { mirrorToSheet } from "@/lib/server/sheet"

// Tindakan member di dalam member area. Identitas selalu diambil dari sesi, tidak pernah dari body,
// dan harga dihitung di server.

const productName = z.enum(PRODUCTS.map((p) => p.name) as [string, ...string[]])
const picks = z.array(productName).max(10).default([])
const text = (max: number) => z.string().trim().max(max).default("")

const schema = z.discriminatedUnion("jenis", [
  z.object({
    jenis: z.literal("Pesan sampel"),
    items: z
      .array(z.object({ name: productName, n: z.number().int().min(1).max(10) }))
      .min(1, "Pilih minimal satu sampel.")
      .max(10),
    alamat: z.string().trim().min(5, "Alamat pengiriman belum lengkap.").max(300),
    catatan: text(300),
  }),
  z.object({
    jenis: z.literal("Ajak ketemu"),
    tipe: z.enum(["Kunjungan pabrik (Bekasi)", "Online meeting"]),
    tgl: z.iso.date("Pilih tanggalnya dulu."),
    jam: z.string().regex(/^\d{2}\.\d{2}$/),
    produk: picks,
  }),
  z.object({
    jenis: z.literal("Minta ditelepon"),
    nomor: z.string().max(20).transform(normalizeWa).refine(isValidWa, "Nomor telepon belum benar."),
    waktu: text(40),
    produk: picks,
  }),
  z.object({ jenis: z.literal("Minta analisa"), produk: picks }),
  z.object({ jenis: z.literal("Unduh ebook") }),
])

export async function POST(req: Request) {
  const read = await readJson(req, { key: "club-action", max: 40, minutes: 10 })
  if ("response" in read) return read.response
  const parsed = schema.safeParse(read.body)
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Data belum lengkap.")
  const data = parsed.data

  try {
    const memberId = await currentMemberId()
    const member = memberId ? await memberProfile(memberId) : null
    if (!memberId || !member) return fail("Sesi habis. Silakan masuk lagi.", 401)
    const sql = db()
    const { sampel: _sampel, ...profile } = member

    if (data.jenis === "Pesan sampel") {
      const rinci = data.items.map((i) => `${i.name} (${i.n})`).join(", ")
      const qty = data.items.reduce((sum, i) => sum + i.n, 0)
      const total = qty * SAMPLE_PRICE
      // Klik ganda: pesanan identik dalam 1 menit tidak dibuat dua kali.
      const [same] = await sql`
        SELECT kode FROM sample_orders WHERE member_id = ${memberId} AND items = ${rinci}
          AND alamat = ${data.alamat} AND created_at > now() - interval '1 minute'`
      let kode: string = same?.kode
      if (!kode) {
        const [row] = await sql`
          INSERT INTO sample_orders (member_id, kode, items, qty, total, alamat, catatan)
          VALUES (${memberId}, 'HBC-' || nextval('sample_kode_seq'), ${rinci}, ${qty}, ${total},
                  ${data.alamat}, ${data.catatan})
          RETURNING kode`
        kode = row.kode
        after(() =>
          mirrorToSheet(data.jenis, {
            ...profile,
            kode,
            produk_pilihan: rinci,
            jumlah_sampel: qty,
            total_sampel: total,
            alamat: data.alamat,
            catatan: data.catatan,
          }),
        )
      }
      return reply({ ok: true, sampel: { kode, rinci, n: qty, total }, label: rupiah(total) })
    }

    let detail = ""
    const sheet: Record<string, string> = {}
    if (data.jenis === "Ajak ketemu") {
      detail = `${data.tipe}, ${data.tgl} jam ${data.jam}`
      sheet.jadwal = detail
    } else if (data.jenis === "Minta ditelepon") {
      detail = `Telepon ${data.nomor} (${data.waktu || "Secepatnya"})`
      sheet.nomor_telepon = data.nomor
      sheet.waktu_telepon = data.waktu
    }
    if ("produk" in data && data.produk.length) {
      sheet.produk_pilihan = data.produk.join(", ")
      detail = [detail, `Produk: ${sheet.produk_pilihan}`].filter(Boolean).join(". ")
    }
    const [inserted] = await sql`
      INSERT INTO activities (member_id, jenis, detail)
      SELECT ${memberId}, ${data.jenis}, ${detail}
      WHERE NOT EXISTS (
        SELECT 1 FROM activities WHERE member_id = ${memberId} AND jenis = ${data.jenis}
          AND detail = ${detail} AND created_at > now() - interval '1 minute')
      RETURNING id`
    if (inserted) after(() => mirrorToSheet(data.jenis, { ...profile, ...sheet }))
    return reply({ ok: true })
  } catch (error) {
    console.error("[club] tindakan:", (error as Error).message)
    return fail("Server sedang bermasalah. Coba lagi sebentar.", 503)
  }
}
