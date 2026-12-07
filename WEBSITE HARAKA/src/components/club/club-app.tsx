"use client"

import { FormEvent, useEffect, useState } from "react"
import { MemberArea } from "@/components/club/member-area"
import { SignupForm, fieldClass, labelClass } from "@/components/club/signup-form"
import { Member, hasMemberHint, memberAuth, setMemberHint } from "@/lib/club"

const submitClass =
  "bg-gold-warm text-navy hover:bg-gold-deep min-h-13 w-full rounded-full font-sans text-base font-extrabold transition-colors hover:text-white disabled:cursor-wait disabled:opacity-60"

/** Satu form untuk masuk, lupa password, dan membuat password baru dari link email. */
function AccessForm({
  mode,
  token,
  onMode,
  onLogin,
}: {
  mode: "masuk" | "lupa" | "reset"
  token: string
  onMode: (mode: "masuk" | "lupa") => void
  onLogin: (member: Member) => void
}) {
  const [result, setResult] = useState<{ ok: boolean; text: string }>()
  const [sending, setSending] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending) return
    const data = new FormData(event.currentTarget)
    const email = String(data.get("email") ?? "")
    const password = String(data.get("password") ?? "")
    setSending(true)
    const res = await memberAuth(
      mode === "masuk"
        ? { action: "login", email, password }
        : mode === "lupa"
          ? { action: "forgot", email }
          : { action: "reset", token, password },
    )
    setSending(false)
    if (res.ok && res.member) {
      setMemberHint(true)
      onLogin(res.member)
      return
    }
    setResult({ ok: res.ok, text: res.message ?? res.error ?? "Belum berhasil. Coba lagi." })
  }

  const titles = {
    masuk: "Masuk member area",
    lupa: "Lupa password",
    reset: "Buat password baru",
  }

  return (
    <form onSubmit={submit} className="text-ink-900 rounded-2xl bg-white p-6 sm:p-8">
      <h3 className="mb-5 font-sans text-xl font-extrabold">{titles[mode]}</h3>
      {mode !== "reset" && (
        <label className={`${labelClass} mb-4`}>
          Email
          <input
            name="email"
            type="email"
            autoComplete="username"
            placeholder="nama@email.com"
            required
            maxLength={120}
            className={`${fieldClass} mt-1.5`}
          />
        </label>
      )}
      {mode !== "lupa" && (
        <label className={`${labelClass} mb-5`}>
          {mode === "reset" ? "Password baru (minimal 8, huruf dan angka)" : "Password"}
          <input
            name="password"
            type="password"
            autoComplete={mode === "reset" ? "new-password" : "current-password"}
            required
            maxLength={128}
            className={`${fieldClass} mt-1.5`}
          />
        </label>
      )}
      <button type="submit" disabled={sending} className={submitClass}>
        {sending
          ? "Memproses..."
          : mode === "masuk"
            ? "Masuk"
            : mode === "lupa"
              ? "Kirim link ke email"
              : "Simpan dan masuk"}
      </button>
      {result && (
        <p
          role="status"
          className={`mt-3 text-center font-sans text-sm ${result.ok ? "text-gold-deep" : "text-error"}`}
        >
          {result.text}
        </p>
      )}
      <button
        type="button"
        onClick={() => onMode(mode === "masuk" ? "lupa" : "masuk")}
        className="text-gold-deep mt-3 block min-h-10 w-full text-center font-sans text-sm font-bold underline"
      >
        {mode === "masuk" ? "Lupa password?" : "Kembali ke halaman masuk"}
      </button>
    </form>
  )
}

export function ClubApp() {
  const [member, setMember] = useState<Member | null>()
  const [mode, setMode] = useState<"daftar" | "masuk" | "lupa" | "reset">("daftar")
  const [token, setToken] = useState("")

  useEffect(() => {
    const reset = window.location.hash.match(/^#reset=([\w-]{20,100})$/)?.[1]
    if (reset) {
      // Buang token dari address bar supaya tidak tertinggal di riwayat.
      window.history.replaceState(null, "", window.location.pathname)
      setToken(reset)
      setMode("reset")
      setMember(null)
      return
    }
    const wantsLogin = new URLSearchParams(window.location.search).has("masuk")
    if (wantsLogin || hasMemberHint()) setMode("masuk")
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
            {mode === "daftar"
              ? "Daftar gratis untuk membuka Paket Calon Juragan Skincare."
              : "Masuk pakai email dan password kamu."}
          </p>
          <div className="mx-auto mb-5 flex w-fit rounded-full bg-white/10 p-1" role="tablist">
            {(["daftar", "masuk"] as const).map((key) => {
              const active = key === "daftar" ? mode === "daftar" : mode !== "daftar"
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMode(key)}
                  className={`min-h-11 rounded-full px-6 font-sans text-sm font-extrabold ${
                    active ? "bg-gold-warm text-navy" : "text-white"
                  }`}
                >
                  {key === "daftar" ? "Daftar baru" : "Sudah daftar"}
                </button>
              )
            })}
          </div>
          {mode === "daftar" ? (
            <SignupForm onRegistered={enter} />
          ) : (
            <AccessForm key={mode} mode={mode} token={token} onMode={setMode} onLogin={enter} />
          )}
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
        setMode("masuk")
        setMember(null)
        window.scrollTo(0, 0)
      }}
    />
  )
}
