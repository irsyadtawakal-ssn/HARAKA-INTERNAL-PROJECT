"use client"

import { FormEvent, useState } from "react"
import {
  BUDGETS,
  FORM_PRODUCTS,
  Member,
  STATUSES,
  isValidWa,
  memberAuth,
  normalizeWa,
  setMemberHint,
} from "@/lib/club"
import { trackCompleteRegistration, trackLead } from "@/lib/facebook-pixel"

export const fieldClass =
  "border-border text-ink-900 focus:border-gold-deep focus:ring-gold-warm min-h-12 w-full rounded-lg border bg-white px-3 font-sans text-base outline-none focus:ring-2"
export const labelClass = "text-ink-900 mb-1.5 block font-sans text-sm font-bold"

export function SignupForm({ onRegistered }: { onRegistered: (member: Member) => void }) {
  const [errors, setErrors] = useState<{ nama?: string; email?: string; wa?: string; kirim?: string }>({})
  // Hanya terisi kalau email data login gagal terkirim.
  const [fallback, setFallback] = useState<{ member: Member; password: string }>()
  const [sending, setSending] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending) return
    const data = new FormData(event.currentTarget)
    const get = (key: string) => String(data.get(key) ?? "").trim()
    const query = new URLSearchParams(window.location.search)

    const nama = get("nama")
    const wa = normalizeWa(get("wa"))
    const email = get("email").toLowerCase()
    const next = {
      email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? undefined : "Alamat email belum benar.",
      nama: nama.length > 1 ? undefined : "Nama belum diisi.",
      wa: isValidWa(wa) ? undefined : "Nomor WhatsApp belum benar.",
    }
    setErrors(next)
    if (next.nama || next.email || next.wa) return

    const profile = {
      nama,
      email,
      wa,
      kota: get("kota"),
      produk: get("produk"),
      budget: get("budget"),
      status: get("status"),
      sumber: query.get("utm_source") ?? "",
      konten: query.get("utm_content") ?? query.get("utm_campaign") ?? "",
      ref: query.get("ref") ?? "",
    }

    setSending(true)
    const res = await memberAuth({ ...profile, action: "register", website: get("website") })
    setSending(false)
    // Jangan masuk member area kalau data belum tersimpan, supaya lead tidak hilang diam-diam.
    if (!res.ok || !res.member) {
      setErrors({ kirim: res.error ?? "Data belum terkirim. Periksa koneksi lalu coba lagi." })
      return
    }
    setMemberHint(true)
    trackLead()
    trackCompleteRegistration()
    if (res.password) {
      setFallback({ member: res.member, password: res.password })
      return
    }
    onRegistered(res.member)
  }

  if (fallback) {
    return (
      <div className="text-ink-900 rounded-2xl bg-white p-6 text-center sm:p-8">
        <h3 className="font-sans text-xl font-extrabold">Simpan password kamu</h3>
        <p className="text-ink-500 mt-2 font-sans text-sm">
          Email data login belum bisa dikirim. Catat password ini, hanya tampil sekali. Login pakai
          email {fallback.member.email}.
        </p>
        <code className="bg-gold-pale text-navy mt-4 block rounded-xl p-4 text-lg font-bold break-all select-all">
          {fallback.password}
        </code>
        <button
          type="button"
          onClick={() => onRegistered(fallback.member)}
          className="bg-gold-warm text-navy mt-4 min-h-12 w-full rounded-full font-sans text-base font-extrabold"
        >
          Sudah saya simpan, lanjut
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={submit} noValidate className="text-ink-900 rounded-2xl bg-white p-6 sm:p-8">
      <h3 className="font-sans text-xl font-extrabold">Ambil paket gratisnya</h3>
      <p className="text-ink-500 mt-1 mb-5 font-sans text-sm">
        Isi 1 menit, langsung masuk member area.
      </p>

      <div className="mb-4">
        <label htmlFor="club-nama" className={labelClass}>
          Nama
        </label>
        <input
          id="club-nama"
          name="nama"
          autoComplete="name"
          className={fieldClass}
          aria-invalid={!!errors.nama}
        />
        {errors.nama && <p className="text-error mt-1 font-sans text-sm">{errors.nama}</p>}
      </div>

      <div className="mb-4">
        <label htmlFor="club-email" className={labelClass}>
          Email
        </label>
        <input
          id="club-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="nama@email.com"
          className={fieldClass}
          aria-invalid={!!errors.email}
          aria-describedby="club-email-help"
        />
        <p id="club-email-help" className="text-ink-500 mt-1 font-sans text-xs">
          Data login kamu dikirim ke email ini.
        </p>
        {errors.email && <p className="text-error mt-1 font-sans text-sm">{errors.email}</p>}
      </div>

      <div className="mb-4">
        <label htmlFor="club-wa" className={labelClass}>
          Nomor WhatsApp
        </label>
        <input
          id="club-wa"
          name="wa"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="08xxxxxxxxxx"
          className={fieldClass}
          aria-invalid={!!errors.wa}
        />
        {errors.wa && <p className="text-error mt-1 font-sans text-sm">{errors.wa}</p>}
      </div>

      <div className="mb-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="club-kota" className={labelClass}>
            Kota
          </label>
          <input id="club-kota" name="kota" autoComplete="address-level2" className={fieldClass} />
        </div>
        <div>
          <label htmlFor="club-produk" className={labelClass}>
            Mau bikin produk apa?
          </label>
          <select id="club-produk" name="produk" className={fieldClass}>
            {FORM_PRODUCTS.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="mb-4">
        <label htmlFor="club-budget" className={labelClass}>
          Budget yang disiapkan
        </label>
        <select id="club-budget" name="budget" className={fieldClass}>
          {BUDGETS.map((b) => (
            <option key={b}>{b}</option>
          ))}
        </select>
      </div>

      <fieldset className="mb-5">
        <legend className={labelClass}>Kondisi sekarang</legend>
        <div className="flex flex-wrap gap-2">
          {STATUSES.map((status, i) => (
            <label
              key={status}
              className="border-border has-checked:border-gold-deep has-checked:bg-gold-pale has-focus-visible:ring-gold-warm flex min-h-11 cursor-pointer items-center rounded-full border px-4 font-sans text-sm font-semibold has-focus-visible:ring-2"
            >
              <input
                type="radio"
                name="status"
                value={status}
                defaultChecked={i === 0}
                className="sr-only"
              />
              {status}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="hidden" aria-hidden="true">
        <input name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <button
        type="submit"
        disabled={sending}
        className="bg-gold-warm text-navy hover:bg-gold-deep min-h-13 w-full rounded-full font-sans text-base font-extrabold transition-colors hover:text-white disabled:cursor-wait disabled:opacity-60"
      >
        {sending ? "Mengirim..." : "Ambil Paket Gratisnya"}
      </button>
      {errors.kirim && (
        <p role="alert" className="text-error mt-2 text-center font-sans text-sm">
          {errors.kirim}
        </p>
      )}
      <p className="text-ink-500 mt-3 text-center font-sans text-xs">
        Data kamu hanya dipakai tim Haraka Erfi untuk menghubungi kamu.
      </p>
    </form>
  )
}
