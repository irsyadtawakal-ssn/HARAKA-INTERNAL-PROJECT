"use client"

import { FormEvent, useState } from "react"
import { fieldClass, labelClass } from "@/components/club/signup-form"
import { memberAuth } from "@/lib/club"

export function AccountSection({ email }: { email: string }) {
  const [result, setResult] = useState<{ ok: boolean; text: string }>()
  const [sending, setSending] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending) return
    const form = event.currentTarget
    const data = new FormData(form)
    setSending(true)
    const res = await memberAuth({
      action: "change",
      current: String(data.get("current") ?? ""),
      password: String(data.get("password") ?? ""),
    })
    setSending(false)
    setResult({ ok: res.ok, text: res.message ?? res.error ?? "Belum berhasil. Coba lagi." })
    if (res.ok) form.reset()
  }

  return (
    <section id="akun" className="scroll-mt-24 pt-10">
      <details className="border-border rounded-2xl border bg-white p-5 sm:p-6">
        <summary className="text-ink-900 cursor-pointer font-sans text-lg font-extrabold">
          Akun saya
        </summary>
        <p className="text-ink-500 mt-2 font-sans text-sm">Login: {email}</p>
        <form onSubmit={submit} className="mt-4 grid max-w-md gap-3">
          <label className={labelClass}>
            Password sekarang
            <input
              name="current"
              type="password"
              autoComplete="current-password"
              required
              maxLength={128}
              className={`${fieldClass} mt-1.5`}
            />
          </label>
          <label className={labelClass}>
            Password baru (minimal 8, huruf dan angka)
            <input
              name="password"
              type="password"
              autoComplete="new-password"
              required
              maxLength={128}
              className={`${fieldClass} mt-1.5`}
            />
          </label>
          <button
            type="submit"
            disabled={sending}
            className="bg-gold-deep min-h-12 rounded-full font-sans text-sm font-extrabold text-white disabled:opacity-60"
          >
            Ganti password
          </button>
          {result && (
            <p
              role="status"
              className={`font-sans text-sm font-semibold ${result.ok ? "text-gold-deep" : "text-error"}`}
            >
              {result.text}
            </p>
          )}
        </form>
      </details>
    </section>
  )
}
