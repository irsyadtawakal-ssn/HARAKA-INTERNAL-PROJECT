"use client"

import Link from "next/link"
import { ArrowRight, Calculator, Gift, MessageCircle, Ticket, TrendingUp } from "lucide-react"
import { DATA_PERIOD } from "@/lib/club"

const GIFTS = [
  {
    title: "Analisa modal dan untung",
    text: "Sudah dihitung dari produk yang kamu pilih.",
    href: "/club/analisa",
    cta: "Lihat analisa",
    Icon: Calculator,
  },
  {
    title: "Skincare terlaris bulan ini",
    text: `Data TikTok Shop ${DATA_PERIOD}.`,
    href: "/club/laris",
    cta: "Lihat data",
    Icon: TrendingUp,
  },
  {
    title: "Konsultasi gratis",
    text: "Tanya Pakar Kosmetik Haraka Erfi kapan saja, atau minta ditelepon tim Haraka.",
    href: "/club/kontak",
    cta: "Mulai konsultasi",
    Icon: MessageCircle,
  },
]

const lift =
  "group transition duration-300 motion-safe:hover:-translate-y-1 hover:shadow-xl focus-visible:-translate-y-1"
const arrow = "size-4 transition-transform motion-safe:group-hover:translate-x-1"

export function GiftPack({ onEbook }: { onEbook: () => void }) {
  return (
    <section className="pt-6">
      <div className="bg-navy relative overflow-hidden rounded-3xl p-4 sm:p-7">
        <div
          aria-hidden
          className="bg-gold-warm/25 pointer-events-none absolute -top-24 -right-16 size-72 rounded-full blur-3xl"
        />

        <div className="relative flex items-center gap-4">
          <span className="bg-gold-warm text-navy grid size-14 shrink-0 -rotate-6 place-items-center rounded-2xl shadow-lg">
            <Gift className="size-7" aria-hidden />
          </span>
          <div>
            <p className="text-gold-warm font-sans text-xs font-bold tracking-widest uppercase">
              5 hadiah sudah terbuka
            </p>
            <h2 className="font-sans text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Paket Calon Juragan Skincare kamu
            </h2>
          </div>
        </div>

        <div className="relative mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <a
            href="/ebook-rahasia-jadi-juragan-skincare.pdf"
            target="_blank"
            rel="noopener"
            onClick={onEbook}
            className={`${lift} bg-cream-100 flex flex-col items-center gap-5 rounded-2xl p-6 text-center sm:col-span-2 sm:flex-row sm:text-left lg:row-span-2 lg:flex-col lg:justify-center lg:text-center xl:flex-row xl:text-left`}
          >
            {/* Sampul buku digambar dengan CSS supaya tidak perlu file gambar tambahan. */}
            <span
              aria-hidden
              className="bg-gold-deep border-gold-warm flex h-48 w-36 shrink-0 -rotate-3 flex-col justify-between rounded-r-xl rounded-l-sm border-l-8 p-3 text-left shadow-2xl transition-transform duration-300 motion-safe:group-hover:rotate-0"
            >
              <span className="text-gold-warm font-sans text-[10px] font-bold tracking-widest uppercase">
                Ebook gratis
              </span>
              <span className="font-sans text-lg leading-tight font-extrabold text-white">
                Rahasia Jadi Juragan Skincare dari Nol
              </span>
              <span className="font-sans text-[10px] text-white/70">Haraka Erfi</span>
            </span>
            <span className="block">
              <span className="text-ink-900 block font-sans text-xl font-extrabold">
                Rahasia Jadi Juragan Skincare dari Nol
              </span>
              <span className="text-ink-500 mt-2 block font-sans text-sm">
                13 halaman: hitungan modal, cerita juragan skincare, produk laris, dan langkah punya
                brand.
              </span>
              <span className="bg-gold-deep mt-4 inline-flex min-h-12 items-center gap-2 rounded-full px-6 font-sans text-sm font-extrabold text-white">
                Baca ebook <ArrowRight className={arrow} aria-hidden />
              </span>
            </span>
          </a>

          {GIFTS.map(({ title, text, href, cta, Icon }) => (
            <Link key={href} href={href} className={`${lift} flex flex-col rounded-2xl bg-white p-5`}>
              <span className="bg-gold-pale text-gold-deep grid size-11 place-items-center rounded-xl">
                <Icon className="size-5" aria-hidden />
              </span>
              <span className="text-ink-900 mt-3 block font-sans text-base font-extrabold">
                {title}
              </span>
              <span className="text-ink-500 mt-1 block flex-1 font-sans text-sm">{text}</span>
              <span className="text-gold-deep mt-4 inline-flex items-center gap-1.5 font-sans text-sm font-extrabold">
                {cta} <ArrowRight className={arrow} aria-hidden />
              </span>
            </Link>
          ))}

          {/* Bentuk voucher: garis sobek putus-putus dan dua lekukan di sisinya. */}
          <Link href="/club/sampel" className={`${lift} bg-gold-warm text-navy flex flex-col rounded-2xl p-5`}>
            <span className="bg-navy text-gold-warm grid size-11 place-items-center rounded-xl">
              <Ticket className="size-5" aria-hidden />
            </span>
            <span className="mt-3 block font-sans text-base font-extrabold">
              Potongan biaya sampel
            </span>
            <span className="mt-1 block flex-1 font-sans text-sm">
              Untuk pendaftar awal. Besarannya dikonfirmasi tim Haraka saat kamu pesan sampel.
            </span>
            <span className="border-navy/40 relative mt-4 block border-t-2 border-dashed pt-3">
              <span aria-hidden className="bg-navy absolute -top-2.5 -left-7 size-5 rounded-full" />
              <span aria-hidden className="bg-navy absolute -top-2.5 -right-7 size-5 rounded-full" />
              <span className="inline-flex items-center gap-1.5 font-sans text-sm font-extrabold">
                Pesan sampel <ArrowRight className={arrow} aria-hidden />
              </span>
            </span>
          </Link>
        </div>
      </div>
    </section>
  )
}
