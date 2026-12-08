import { after } from "next/server"
import { z } from "zod"
import { faqAnswer } from "@/lib/club"
import { fail, readJson, reply } from "@/lib/server/api"
import { db } from "@/lib/server/db"
import { memberProfile } from "@/lib/server/member"
import { currentMemberId } from "@/lib/server/session"
import { getSettings } from "@/lib/server/settings"
import { mirrorToSheet } from "@/lib/server/sheet"

// Perantara ke AI yang sudah jalan di misskosmetik (tanpa API key di sini, tanpa urusan CORS).
const DEFAULT_RARA_URL = "https://misskosmetik.harakaerfi.com/api/chat"

// Ikut menelan sebutan jabatan setelah nama, supaya tidak jadi dobel.
const EXPERT_NAME = "Pakar Kosmetik Haraka Erfi"
const PERSONA = /\b(?:Mira|Rara)\b(?:,?\s*(?:si\s+)?pakar kosmetik(?:\s+(?:dari\s+)?Haraka(?:\s+Erfi)?)?)?/gi

async function askAi(question: string) {
  try {
    const custom = (await getSettings()).rara_url
    const res = await fetch(custom || process.env.RARA_URL || DEFAULT_RARA_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId: `club-${crypto.randomUUID()}`,
        messages: [{ role: "user", content: question }],
      }),
      signal: AbortSignal.timeout(30_000),
    })
    if (!res.ok) throw new Error(`status ${res.status}`)
    // Server AI memakai nama personanya sendiri; di member area namanya selalu EXPERT_NAME.
    return (await res.text())
      .split("[[LEAD]]")
      .join("")
      .replace(PERSONA, EXPERT_NAME)
      .trim()
      .slice(0, 2000)
  } catch (error) {
    console.error("[club] AI tidak menjawab:", (error as Error).message)
    return ""
  }
}

export async function POST(req: Request) {
  const read = await readJson(req, { key: "rara", max: 12, minutes: 10 })
  if ("response" in read) return read.response
  const parsed = z.object({ pertanyaan: z.string().trim().min(1).max(500) }).safeParse(read.body)
  if (!parsed.success) return fail("Pertanyaan kosong.")

  // Hanya member yang sudah masuk, supaya AI tidak dipakai gratis oleh siapa saja.
  const memberId = await currentMemberId().catch(() => null)
  const member = memberId ? await memberProfile(memberId) : null
  if (!memberId || !member) return fail("Sesi habis. Silakan masuk lagi.", 401)

  const question = parsed.data.pertanyaan
  const answer = faqAnswer(question) || (await askAi(question))

  await db()`INSERT INTO activities (member_id, jenis, detail, answer)
             VALUES (${memberId}, 'Pertanyaan AI', ${question}, ${answer})`
  const { sampel: _sampel, ...profile } = member
  after(() =>
    mirrorToSheet("Pertanyaan AI", {
      ...profile,
      catatan: question,
      jawaban_ai: answer,
      terjawab: answer ? "ya" : "tidak",
    }),
  )
  return reply({ jawaban: answer })
}
