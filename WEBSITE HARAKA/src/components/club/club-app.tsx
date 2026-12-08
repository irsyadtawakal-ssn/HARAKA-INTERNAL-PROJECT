"use client"

import { useRouter } from "next/navigation"
import { FormEvent, ReactNode, useEffect, useState } from "react"
import { ClubWelcome } from "@/components/club/club-welcome"
import { MemberProvider } from "@/components/club/member-context"
import { PasswordInput } from "@/components/club/password-input"
import { ClubShell } from "@/components/club/shell"
import { SignupForm, fieldClass, labelClass } from "@/components/club/signup-form"
import { ClubSkeleton } from "@/components/club/skeleton"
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
  const intros = {
    masuk: "Pakai email dan password yang kami kirim.",
    lupa: "Kami kirim link ganti password ke email kamu.",
    reset: "Setelah disimpan, kamu langsung masuk.",
  }

  return (
    <form onSubmit={submit} className="text-ink-900 rounded-3xl bg-white p-5 shadow-2xl sm:p-8">
      <h3 className="font-sans text-2xl font-extrabold tracking-tight">{titles[mode]}</h3>
      <p className="text-ink-500 mt-1 mb-6 font-sans text-sm">{intros[mode]}</p>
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
          {mode === "reset" ? "Password baru (minimal 6, huruf dan angka)" : "Password"}
          <PasswordInput
            name="password"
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

export function ClubApp({
  guestHeader,
  guestFooter,
  children,
}: {
  guestHeader: ReactNode
  guestFooter: ReactNode
  children: ReactNode
}) {
  const router = useRouter()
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
    // Membuka menu member tanpa sesi berarti sudah pernah daftar.
    if (wantsLogin || hasMemberHint() || window.location.pathname !== "/club") setMode("masuk")
    fetch("/api/club/auth")
      .then((res) => res.json())
      .then((data) => setMember(data.member ?? null))
      .catch(() => setMember(null))
  }, [])

  // Selagi sesi diperiksa: bayangan halaman, bukan form yang berkedip.
  if (member === undefined) {
    return (
      <div className="bg-cream-100 min-h-screen p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-6xl">
          <ClubSkeleton />
        </div>
      </div>
    )
  }

  const enter = (next: Member) => {
    setMember(next)
    window.scrollTo(0, 0)
  }

  if (!member) {
    return (
      <>
        {guestHeader}
        <main>
      <section className="bg-navy relative min-h-screen overflow-clip pt-24 pb-16 lg:pt-32">
        <div aria-hidden className="bg-gold-warm/15 absolute -top-32 -right-24 size-[28rem] rounded-full blur-3xl" />
        <div aria-hidden className="bg-gold-deep/60 absolute -bottom-40 -left-32 size-[32rem] rounded-full blur-3xl" />
        <div className="relative mx-auto grid max-w-6xl items-start gap-7 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,32rem)] lg:gap-14">
          <div className="lg:sticky lg:top-32">
            <ClubWelcome joining={mode === "daftar"} />
          </div>
          <div className="mx-auto w-full max-w-lg">
            <div className="mb-4 grid grid-cols-2 gap-1 rounded-full border border-white/10 bg-white/10 p-1" role="tablist">
              {(["daftar", "masuk"] as const).map((key) => {
                const active = key === "daftar" ? mode === "daftar" : mode !== "daftar"
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setMode(key)}
                    className={`min-h-11 rounded-full font-sans text-sm font-extrabold transition ${
                      active ? "bg-gold-warm text-navy shadow" : "text-white hover:bg-white/10"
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
        </div>
      </section>
        </main>
        {guestFooter}
      </>
    )
  }
  return (
    <MemberProvider
      key={member.email}
      member={member}
      onChange={setMember}
      onLogout={async () => {
        await memberAuth({ action: "logout" })
        setMode("masuk")
        setMember(null)
        router.replace("/club")
        window.scrollTo(0, 0)
      }}
    >
      <ClubShell>{children}</ClubShell>
    </MemberProvider>
  )
}
