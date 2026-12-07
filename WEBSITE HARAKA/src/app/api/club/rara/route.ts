import { allow, clientIp } from "@/lib/rate-limit"

// Perantara ke AI Rara yang sudah jalan di misskosmetik (tanpa API key di sini, tanpa urusan CORS).
const RARA_URL = process.env.RARA_URL || "https://misskosmetik.harakaerfi.com/api/chat"

export async function POST(req: Request) {
  const body = await req.json().catch(() => null)
  const question = typeof body?.pertanyaan === "string" ? body.pertanyaan.trim().slice(0, 500) : ""
  if (!question) return Response.json({ jawaban: "" }, { status: 400 })

  const ip = clientIp(req)
  if (!allow(`rara:${ip}`, 12, 10 * 60_000)) {
    return Response.json({ jawaban: "" }, { status: 429 })
  }

  try {
    const res = await fetch(RARA_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId: `club-${crypto.randomUUID()}`,
        messages: [{ role: "user", content: question }],
      }),
      signal: AbortSignal.timeout(30_000),
    })
    if (!res.ok) throw new Error(`status ${res.status}`)
    const answer = (await res.text()).split("[[LEAD]]").join("").trim()
    return Response.json({ jawaban: answer })
  } catch (error) {
    console.error("[club] Rara tidak menjawab:", (error as Error).message)
    return Response.json({ jawaban: "" }, { status: 502 })
  }
}
