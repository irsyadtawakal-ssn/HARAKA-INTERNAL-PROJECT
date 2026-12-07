import { clientIp, allow } from "@/lib/rate-limit"

export const reply = (body: object, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } })

export const fail = (error: string, status = 400) => reply({ ok: false, error }, status)

/**
 * Membaca body JSON untuk API member. Menolak permintaan dari situs lain (CSRF), body yang bukan
 * JSON, body terlalu besar, dan pengirim yang terlalu sering.
 */
export async function readJson(
  req: Request,
  limit: { key: string; max: number; minutes: number },
): Promise<{ body: unknown } | { response: Response }> {
  const origin = req.headers.get("origin")
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host")
  let sameOrigin = false
  try {
    sameOrigin = Boolean(origin && host && new URL(origin).host === host)
  } catch {}
  if (!sameOrigin) return { response: fail("Permintaan ditolak.", 403) }
  if (!req.headers.get("content-type")?.startsWith("application/json")) {
    return { response: fail("Permintaan tidak valid.", 415) }
  }
  if (!allow(`${limit.key}:${clientIp(req)}`, limit.max, limit.minutes * 60_000)) {
    return { response: fail("Terlalu banyak percobaan. Coba lagi sebentar.", 429) }
  }
  const text = await req.text()
  if (text.length > 8_000) return { response: fail("Permintaan terlalu besar.", 413) }
  try {
    return { body: JSON.parse(text) }
  } catch {
    return { response: fail("Permintaan tidak valid.") }
  }
}
