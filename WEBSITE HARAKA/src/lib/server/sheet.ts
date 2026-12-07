import { getSettings } from "./settings"

// Salinan ke Google Sheet supaya alur CS yang sudah ada tetap jalan. Database adalah sumber utama,
// jadi kegagalan di sini hanya dicatat.

/** Apostrof di depan membuat Sheet menyimpan teks apa adanya: rumus tidak jalan, 0 di depan nomor tidak hilang. */
function cell(value: string | number): string {
  const text = String(value).trim().slice(0, 1500)
  return /^[=+\-@0\t\r]/.test(text) ? `'${text}` : text
}

export async function mirrorToSheet(jenis: string, fields: Record<string, string | number>) {
  // Isian dashboard didahulukan; env dipakai kalau dashboard masih kosong.
  const url = (await getSettings().catch(() => null))?.sheet_url || process.env.SHEET_URL
  if (!url) return
  const row: Record<string, string> = {
    jenis,
    waktu: new Date().toLocaleString("sv-SE", { timeZone: "Asia/Jakarta" }),
  }
  for (const [key, value] of Object.entries(fields)) row[key] = cell(value)
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(row),
      signal: AbortSignal.timeout(20_000),
    })
    if (!res.ok || (await res.text()).trim() !== "ok") throw new Error(`status ${res.status}`)
  } catch (error) {
    console.error("[club] salinan ke Sheet gagal:", (error as Error).message)
  }
}
