"use client"

import {
  BadgeCheck,
  Check,
  ClipboardCheck,
  Factory,
  FlaskConical,
  LucideIcon,
  PackageCheck,
  ShieldCheck,
  Truck,
  Wallet,
} from "lucide-react"
import Link from "next/link"
import { useClub } from "@/components/club/member-context"
import { ORDER_STEPS } from "@/lib/club"

// Ikon dan keterangan per tahap, urutannya sama dengan ORDER_STEPS.
const STEP_INFO: [LucideIcon, string][] = [
  [ClipboardCheck, "Pesanan sampel kamu sudah tercatat."],
  [Wallet, "Tim Haraka mengirim cara pembayaran ke WhatsApp kamu."],
  [FlaskConical, "Tim R&D meracik sampel sesuai pilihan kamu."],
  [Truck, "Sampel dikirim ke alamat kamu."],
  [BadgeCheck, "Kamu coba sampelnya, lalu setujui formulanya."],
  [ShieldCheck, "Pengurusan izin BPOM dan pendaftaran merek."],
  [Factory, "Produk kamu diproduksi di pabrik."],
  [PackageCheck, "Cek kualitas, lalu produk dikirim ke kamu."],
]

// Pesanan yang tercatat: tahap pertama selesai, sekarang menunggu pembayaran.
const CURRENT = 1

const STATE = {
  done: {
    label: "Selesai",
    circle: "bg-gold-deep border-gold-deep text-white",
    line: "bg-gold-deep",
    title: "text-ink-900",
    tag: "text-gold-deep",
  },
  now: {
    label: "Sekarang",
    circle: "bg-gold-warm border-gold-warm text-navy",
    line: "bg-border",
    title: "text-ink-900",
    tag: "text-warning",
  },
  next: {
    label: "Belum",
    circle: "bg-cream-200 border-border text-ink-500",
    line: "bg-border",
    title: "text-ink-500",
    tag: "text-ink-500",
  },
}

export function OrderProgress() {
  const { member, chatLink } = useClub()
  const percent = Math.round((CURRENT / ORDER_STEPS.length) * 100)
  const [CurrentIcon, currentText] = STEP_INFO[CURRENT]

  return (
    <section>
      <h1 className="text-ink-900 font-sans text-2xl font-extrabold tracking-tight">
        Progres pesanan
      </h1>

      {!member.sampel ? (
        <div className="border-border mt-4 rounded-2xl border bg-white p-6 text-center">
          <span className="bg-gold-pale text-gold-deep mx-auto grid size-14 place-items-center rounded-2xl">
            <PackageCheck className="size-7" strokeWidth={1.75} aria-hidden />
          </span>
          <p className="text-ink-500 mt-3 font-sans text-sm">
            Aktif setelah kamu{" "}
            <Link href="/club/sampel" className="text-gold-deep font-bold underline">
              pesan sampel
            </Link>
            .
          </p>
        </div>
      ) : (
        <>
          <div className="bg-navy mt-4 rounded-3xl p-5 text-white sm:p-7">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <div className="text-gold-warm font-sans text-xs font-bold tracking-widest uppercase">
                  Pesanan {member.sampel.kode}
                </div>
                <div className="text-ink-300 mt-1 font-sans text-sm">{member.sampel.rinci}</div>
              </div>
              <div className="text-gold-warm font-sans text-3xl font-extrabold">{percent}%</div>
            </div>
            <div
              role="progressbar"
              aria-label="Progres pesanan"
              aria-valuenow={percent}
              aria-valuemin={0}
              aria-valuemax={100}
              className="mt-3 h-3 overflow-hidden rounded-full bg-white/15"
            >
              <div className="bg-gold-warm h-full rounded-full" style={{ width: `${percent}%` }} />
            </div>

            <div className="mt-5 flex gap-4 rounded-2xl bg-white/10 p-4">
              <span className="bg-gold-warm text-navy grid size-12 shrink-0 place-items-center rounded-2xl">
                <CurrentIcon className="size-6" strokeWidth={1.75} aria-hidden />
              </span>
              <div>
                <div className="text-ink-300 font-sans text-xs">
                  Tahap sekarang · {CURRENT + 1} dari {ORDER_STEPS.length}
                </div>
                <h2 className="font-sans text-lg font-extrabold text-white">
                  {ORDER_STEPS[CURRENT]}
                </h2>
                <p className="text-ink-300 font-sans text-sm">{currentText}</p>
                <a
                  href={chatLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gold-warm mt-2 inline-block font-sans text-sm font-bold underline"
                >
                  Tanya tim Haraka
                </a>
              </div>
            </div>
          </div>

          {/* Vertikal di HP dan tablet, mendatar di layar lebar. */}
          <ol className="border-border mt-4 rounded-2xl border bg-white p-5 xl:grid xl:grid-cols-8 xl:px-2 xl:py-6">
            {ORDER_STEPS.map((step, i) => {
              const state = STATE[i < CURRENT ? "done" : i === CURRENT ? "now" : "next"]
              const [Icon] = STEP_INFO[i]
              const last = i === ORDER_STEPS.length - 1
              return (
                <li
                  key={step}
                  aria-current={i === CURRENT ? "step" : undefined}
                  className="relative flex gap-4 pb-6 last:pb-0 xl:flex-col xl:items-center xl:gap-3 xl:pb-0 xl:text-center"
                >
                  {!last && (
                    <span
                      aria-hidden
                      className={`${state.line} absolute top-12 bottom-0 left-[22px] w-1 rounded-full xl:top-[22px] xl:bottom-auto xl:left-[calc(50%+28px)] xl:h-1 xl:w-[calc(100%-56px)]`}
                    />
                  )}
                  <span className="relative size-12 shrink-0">
                    {i === CURRENT && (
                      <span
                        aria-hidden
                        className="bg-gold-warm/40 absolute -inset-1.5 rounded-full motion-safe:animate-pulse"
                      />
                    )}
                    <span
                      className={`${state.circle} relative grid size-12 place-items-center rounded-full border-2`}
                    >
                      <Icon className="size-5.5" strokeWidth={1.75} aria-hidden />
                    </span>
                    {i < CURRENT && (
                      <span
                        aria-hidden
                        className="bg-gold-warm text-navy absolute -right-1 -bottom-1 grid size-5 place-items-center rounded-full border-2 border-white"
                      >
                        <Check className="size-3" strokeWidth={4} />
                      </span>
                    )}
                  </span>
                  <span className="min-w-0 pt-1 xl:px-1 xl:pt-0">
                    <span className={`${state.title} block font-sans text-sm font-bold xl:text-xs`}>
                      {step}
                    </span>
                    <span className={`${state.tag} block font-sans text-xs font-bold`}>
                      {state.label}
                    </span>
                  </span>
                </li>
              )
            })}
          </ol>
        </>
      )}
    </section>
  )
}
