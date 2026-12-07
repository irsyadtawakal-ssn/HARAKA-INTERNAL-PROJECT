// Pembatas sederhana di memori (cukup karena website berjalan sebagai satu container).
const hits = new Map<string, number[]>()

export function allow(key: string, max: number, windowMs: number): boolean {
  const now = Date.now()
  if (hits.size > 5000) hits.clear()
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs)
  if (recent.length >= max) return false
  hits.set(key, [...recent, now])
  return true
}

// nginx menambahkan IP asli di urutan terakhir X-Forwarded-For; urutan awal bisa dipalsukan.
export function clientIp(req: Request): string {
  return (
    req.headers.get("x-real-ip") ||
    req.headers.get("x-forwarded-for")?.split(",").pop()?.trim() ||
    "unknown"
  )
}
