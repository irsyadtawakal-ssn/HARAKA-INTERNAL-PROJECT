"use client"

import { FormEvent, useEffect, useRef, useState } from "react"
import { fieldClass } from "@/components/club/signup-form"
import { Member, faqAnswer, sendToSheet } from "@/lib/club"

const CHIPS = [
  "Berapa biaya BPOM?",
  "Minimal produksi berapa pcs?",
  "Berapa harga sampel?",
  "Bisa request formula sendiri?",
  "Produk apa yang lagi laris?",
]

const FALLBACK =
  'Pertanyaan ini aku teruskan ke tim Haraka biar jawabannya pas. Kamu akan dihubungi lewat WhatsApp, atau klik "Minta ditelepon" kalau mau lebih cepat.'

type Message = { from: "rara" | "me"; text: string }

export function RaraChat({ member }: { member: Member }) {
  const [messages, setMessages] = useState<Message[]>([
    {
      from: "rara",
      text: `Halo ${member.nama.split(" ")[0]}, aku Rara. Mau tanya soal biaya, BPOM, sampel, atau produk yang lagi laris? Tulis saja di bawah.`,
    },
  ])
  const [input, setInput] = useState("")
  const [waiting, setWaiting] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    box.current?.scrollTo({ top: box.current.scrollHeight })
  }, [messages])

  async function ask(raw: string) {
    const question = raw.trim()
    if (!question || waiting) return
    setInput("")
    setMessages((list) => [...list, { from: "me", text: question }])
    setWaiting(true)

    let answer = faqAnswer(question)
    if (!answer) {
      try {
        const res = await fetch("/api/club/rara", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pertanyaan: question }),
        })
        answer = (await res.json()).jawaban ?? ""
      } catch {
        answer = ""
      }
    }

    setWaiting(false)
    setMessages((list) => [...list, { from: "rara", text: answer || FALLBACK }])
    void sendToSheet("Pertanyaan AI", member, {
      catatan: question,
      jawaban_ai: answer || FALLBACK,
      terjawab: answer ? "ya" : "tidak",
    })
  }

  return (
    <div className="border-border overflow-hidden rounded-2xl border bg-white">
      <div className="bg-gold-deep px-5 py-3 font-sans font-extrabold text-white">
        Rara
        <small className="text-ink-300 block text-xs font-medium">Asisten AI Haraka Erfi</small>
      </div>
      <div
        ref={box}
        className="bg-cream-100 flex h-80 flex-col gap-2 overflow-y-auto p-4"
        aria-live="polite"
      >
        {messages.map((m, i) => (
          <div
            key={i}
            className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 font-sans text-sm whitespace-pre-line ${
              m.from === "me"
                ? "bg-gold-deep self-end text-white"
                : "border-border text-ink-900 self-start border bg-white"
            }`}
          >
            {m.text}
          </div>
        ))}
        {waiting && <div className="text-ink-500 font-sans text-sm">Rara sedang mengetik...</div>}
      </div>
      <div className="flex flex-wrap gap-2 px-4 pt-3">
        {CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => ask(chip)}
            className="border-border text-ink-900 min-h-10 rounded-full border px-3 font-sans text-xs font-semibold"
          >
            {chip}
          </button>
        ))}
      </div>
      <form
        className="flex gap-2 p-4"
        onSubmit={(e: FormEvent) => {
          e.preventDefault()
          void ask(input)
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Tulis pertanyaan kamu..."
          aria-label="Pertanyaan"
          className={`${fieldClass} min-w-0 flex-1`}
        />
        <button
          type="submit"
          disabled={waiting}
          className="bg-gold-deep rounded-full px-5 font-sans text-sm font-extrabold text-white disabled:opacity-60"
        >
          Kirim
        </button>
      </form>
    </div>
  )
}
