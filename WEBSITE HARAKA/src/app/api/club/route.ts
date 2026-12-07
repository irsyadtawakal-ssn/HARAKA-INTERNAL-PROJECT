import { isValidWa, normalizeWa } from "@/lib/club"
import { allow, clientIp } from "@/lib/rate-limit"

// Meneruskan data Brand Club ke Google Sheet (Apps Script). URL-nya hanya ada di env server.

const TYPES = [
  "Daftar",
  "Minta analisa",
  "Pesan sampel",
  "Ajak ketemu",
  "Minta ditelepon",
  "Pertanyaan AI",
  "Unduh ebook",
]

const FIELDS = [
  "kode",
  "nama",
  "wa",
  "kota",
  "produk",
  "budget",
  "status",
  "produk_pilihan",
  "jadwal",
  "waktu_telepon",
  "nomor_telepon",
  "jumlah_sampel",
  "total_sampel",
  "catatan",
  "jawaban_ai",
  "terjawab",
  "alamat",
  "ref",
  "sumber",
  "konten",
  "halaman",
]

/** Apostrof di depan membuat Sheet menyimpan teks apa adanya: rumus tidak jalan, 0 di depan nomor tidak hilang. */
function cell(value: unknown): string {
  if (typeof value !== "string" && typeof value !== "number") return ""
  const text = String(value).trim().slice(0, 1500)
  return /^[=+\-@0]/.test(text) ? `'${text}` : text
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null)
  if (!body || typeof body !== "object") {
    return Response.json({ ok: false, error: "Permintaan tidak valid." }, { status: 400 })
  }
  // Honeypot: kolom tersembunyi yang hanya diisi bot.
  if (body.website) return Response.json({ ok: true })

  const wa = normalizeWa(String(body.wa ?? ""))
  const nama = String(body.nama ?? "").trim()
  if (!TYPES.includes(body.jenis) || nama.length < 2 || !isValidWa(wa)) {
    return Response.json({ ok: false, error: "Data belum lengkap." }, { status: 400 })
  }
  if (!allow(`club:${clientIp(req)}`, 40, 10 * 60_000)) {
    return Response.json(
      { ok: false, error: "Terlalu banyak permintaan. Coba lagi sebentar." },
      { status: 429 },
    )
  }

  const sheetUrl = process.env.SHEET_URL
  if (!sheetUrl) {
    console.error("[club] SHEET_URL belum diisi")
    return Response.json({ ok: false, error: "Penyimpanan belum siap." }, { status: 503 })
  }

  const row: Record<string, string> = {
    jenis: body.jenis,
    waktu: new Date().toLocaleString("sv-SE", { timeZone: "Asia/Jakarta" }),
  }
  for (const field of FIELDS) row[field] = cell(field === "wa" ? wa : body[field])

  try {
    const res = await fetch(sheetUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(row),
      signal: AbortSignal.timeout(20_000),
    })
    const reply = await res.text()
    if (!res.ok || reply.trim() !== "ok") throw new Error(`status ${res.status}`)
    return Response.json({ ok: true })
  } catch (error) {
    console.error("[club] gagal menyimpan ke Sheet:", (error as Error).message)
    return Response.json({ ok: false, error: "Gagal menyimpan data." }, { status: 502 })
  }
}
