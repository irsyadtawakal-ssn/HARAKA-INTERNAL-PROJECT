"use client"

import { FormEvent, useEffect, useRef, useState } from "react"
import { EXPERT_NAME, useClub } from "@/components/club/member-context"
import { fieldClass } from "@/components/club/signup-form"

const CHIPS = [
  "Berapa biaya BPOM?",
  "Minimal produksi berapa pcs?",
  "Berapa harga sampel?",
  "Bisa request formula sendiri?",
  "Produk apa yang lagi laris?",
]

export function ExpertChat() {
  const { messages, waiting, ask } = useClub()
  const [input, setInput] = useState("")
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    box.current?.scrollTo({ top: box.current.scrollHeight })
  }, [messages])

  const send = (text: string) => {
    if (!text.trim() || waiting) return
    setInput("")
    void ask(text)
  }

  return (
    <div className="border-border overflow-hidden rounded-2xl border bg-white">
      <div className="bg-gold-deep px-5 py-3 font-sans font-extrabold text-white">
        {EXPERT_NAME}
        <small className="text-ink-300 block text-xs font-medium">Asisten AI</small>
      </div>
      <div
        ref={box}
        className="bg-cream-100 flex h-[52dvh] min-h-72 flex-col gap-2 overflow-y-auto p-4"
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
        {waiting && (
          <div className="text-ink-500 font-sans text-sm">{EXPERT_NAME} sedang mengetik...</div>
        )}
      </div>
      <div className="flex flex-wrap gap-2 px-4 pt-3">
        {CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => send(chip)}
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
          send(input)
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
