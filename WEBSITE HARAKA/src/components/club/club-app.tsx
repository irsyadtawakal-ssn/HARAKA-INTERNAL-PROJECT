"use client"

import { FormEvent, useEffect, useState } from "react"
import { MemberArea } from "@/components/club/member-area"
import { SignupForm, fieldClass, labelClass } from "@/components/club/signup-form"
import {
  CS_NUMBER,
  Member,
  hasMemberHint,
  memberAuth,
  normalizeWa,
  setMemberHint,
} from "@/lib/club"

function LoginForm({ onLogin }: { onLogin: (member: Member) => void }) {
  const [error, setError] = useState("")
  const [sending, setSending] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending) return
    const data = new FormData(event.currentTarget)
    setSending(true)
    const res = await memberAuth({
      action: "login",
      wa: normalizeWa(String(data.get("wa") ?? "")),
      pin: String(data.get("pin") ?? ""),
    })
    setSending(false)
    if (!res.ok || !res.member) {
      setError(res.error ?? "Belum bisa masuk. Coba lagi.")
      return
    }
    setMemberHint(true)
    onLogin(res.member)
  }

  return (
    <form onSubmit={submit} className="text-ink-900 rounded-2xl bg-white p-6 sm:p-8">
      <h3 className="mb-5 font-sans text-xl font-extrabold">Masuk member area</h3>
      <label htmlFor="login-wa" className={labelClass}>
        Nomor WhatsApp
      </label>
      <input
        id="login-wa"
        name="wa"
        type="tel"
        autoComplete="username"
        placeholder="08xxxxxxxxxx"
        required
        className={`${fieldClass} mb-4`}
      />
      <label htmlFor="login-pin" className={labelClass}>
        PIN 6 angka
      </label>
      <input
        id="login-pin"
        name="pin"
        type="password"
        inputMode="numeric"
        autoComplete="current-password"
        maxLength={6}
        required
        className={`${fieldClass} mb-5`}
      />
      <button
        type="submit"
        disabled={sending}
        className="bg-gold-warm text-navy hover:bg-gold-deep min-h-13 w-full rounded-full font-sans text-base font-extrabold transition-colors hover:text-white disabled:cursor-wait disabled:opacity-60"
      >
        {sending ? "Memeriksa..." : "Masuk"}
      </button>
      {error && (
        <p role="alert" className="text-error mt-3 text-center font-sans text-sm">
          {error}
        </p>
      )}
      <p className="text-ink-500 mt-3 text-center font-sans text-xs">
        Lupa PIN?{" "}
        <a
          href={`https://wa.me/${CS_NUMBER}?text=${encodeURIComponent("Halo, saya lupa PIN Haraka Brand Club.")}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-gold-deep font-bold underline"
        >
          Minta reset ke CS
        </a>
      </p>
    </form>
  )
}

export function ClubApp() {
  const [member, setMember] = useState<Member | null>()
  const [tab, setTab] = useState<"daftar" | "masuk">("daftar")

  useEffect(() => {
    const wantsLogin = new URLSearchParams(window.location.search).has("masuk")
    if (wantsLogin || hasMemberHint()) setTab("masuk")
    fetch("/api/club/auth")
      .then((res) => res.json())
      .then((data) => setMember(data.member ?? null))
      .catch(() => setMember(null))
  }, [])

  // Selagi sesi diperiksa: bidang kosong, bukan form yang berkedip.
  if (member === undefined) return <div className="bg-navy min-h-screen" />

  const enter = (next: Member) => {
    setMember(next)
    window.scrollTo(0, 0)
  }

  if (!member) {
    return (
      <section className="bg-gold-deep min-h-screen pt-28 pb-16">
        <div className="container-default mx-auto max-w-[640px]">
          <h1 className="mb-2 text-center font-sans text-3xl font-extrabold text-white sm:text-4xl">
            Haraka Brand Club
          </h1>
          <p className="text-ink-300 mb-6 text-center font-sans text-base">
            {tab === "daftar"
              ? "Daftar gratis untuk membuka Paket Calon Juragan Skincare."
              : "Masuk pakai nomor WhatsApp dan PIN kamu."}
          </p>
          <div className="mx-auto mb-5 flex w-fit rounded-full bg-white/10 p-1" role="tablist">
            {(["daftar", "masuk"] as const).map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                onClick={() => setTab(key)}
                className={`min-h-11 rounded-full px-6 font-sans text-sm font-extrabold ${
                  tab === key ? "bg-gold-warm text-navy" : "text-white"
                }`}
              >
                {key === "daftar" ? "Daftar baru" : "Sudah daftar"}
              </button>
            ))}
          </div>
          {tab === "daftar" ? <SignupForm onRegistered={enter} /> : <LoginForm onLogin={enter} />}
        </div>
      </section>
    )
  }

  return (
    <MemberArea
      member={member}
      onChange={setMember}
      onLogout={async () => {
        await memberAuth({ action: "logout" })
        setTab("masuk")
        setMember(null)
        window.scrollTo(0, 0)
      }}
    />
  )
}
