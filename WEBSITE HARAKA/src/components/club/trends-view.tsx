import {
  ArrowUpRight,
  Bubbles,
  Droplets,
  LucideIcon,
  Package,
  PlayCircle,
  ShoppingBag,
  Smile,
  Sun,
  Tag,
  Trophy,
} from "lucide-react"
import Link from "next/link"
import { DATA_PERIOD, TRENDS } from "@/lib/club"

const card = "border-border rounded-2xl border bg-white p-5 sm:p-6"
const heading = "text-ink-900 mt-8 mb-3 font-sans text-lg font-extrabold"
const iconBox = "bg-navy text-gold-warm grid size-12 shrink-0 place-items-center rounded-2xl"

// Urutan mengikuti TRENDS di lib/club.ts. Semua angka dibaca dari sana.
const [mask, toneUp, facialWash, creamSet, bodyToner, price, topTypes, video] = TRENDS

const numbers = (text: string) => (text.match(/\d[\d.]*/g) ?? []).map((n) => +n.replace(/\./g, ""))

const videoShare = numbers(video[0])[0]
const [typeCount, topCount] = numbers(topTypes[0])
const avgPrice = numbers(price[0])[0]
const [minPrice, maxPrice] = numbers(price[1])
const pricePosition = ((avgPrice - minPrice) / (maxPrice - minPrice)) * 100
const [minPriceText, maxPriceText] = price[1].match(/Rp[\d.]*\d/g) ?? []

const RANKS: { data: [string, string]; Icon: LucideIcon }[] = [
  { data: mask, Icon: Smile },
  { data: toneUp, Icon: Sun },
]

// Panjang bar = persen kenaikan dibanding yang tertinggi di antara dua kategori ini.
const RISING = [
  { data: facialWash, Icon: Bubbles },
  { data: creamSet, Icon: Package },
].map((item) => {
  const label = item.data[1].match(/[\d–]+%/)?.[0] ?? ""
  return { ...item, label, value: Math.max(...numbers(label)) }
})
const highest = Math.max(...RISING.map((r) => r.value))

export function TrendsView() {
  return (
    <section>
      <div className="bg-navy rounded-3xl p-5 text-white sm:p-7">
        <div className="text-gold-warm font-sans text-xs font-bold tracking-widest uppercase">
          TikTok Shop Indonesia · {DATA_PERIOD}
        </div>
        <h1 className="mt-1 font-sans text-2xl font-extrabold tracking-tight sm:text-3xl">
          Produk skincare yang lagi laris
        </h1>
        <p className="text-ink-300 mt-1 font-sans text-sm">
          Sumber KaloData. Diperbarui tiap bulan.
        </p>

        <dl className="mt-5 grid gap-3 md:grid-cols-3">
          <Stat Icon={PlayCircle} value={video[0]} text={video[1]}>
            <Bar percent={videoShare} track="bg-white/15" />
          </Stat>
          <Stat Icon={Tag} value={price[0]} text="rata-rata harga per pcs">
            <div className="relative h-2 rounded-full bg-white/15" aria-hidden>
              <span
                className="bg-gold-warm border-navy absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2"
                style={{ left: `${pricePosition}%` }}
              />
            </div>
            <div className="text-ink-300 mt-2 flex justify-between font-sans text-xs">
              <span>{minPriceText}</span>
              <span>{maxPriceText}</span>
            </div>
          </Stat>
          <Stat Icon={ShoppingBag} value={topTypes[0]} text={topTypes[1]}>
            <div className="flex gap-0.5" aria-hidden>
              {Array.from({ length: topCount }, (_, i) => (
                <span
                  key={i}
                  className={`h-2 flex-1 rounded-full ${i < typeCount ? "bg-gold-warm" : "bg-white/15"}`}
                />
              ))}
            </div>
          </Stat>
        </dl>
      </div>

      <h2 className={heading}>Peringkat bulan ini</h2>
      <ol className="grid gap-3 md:grid-cols-2">
        {RANKS.map(({ data: [head, text], Icon }, i) => (
          <li
            key={head}
            className={`flex items-center gap-4 rounded-2xl border-2 p-5 sm:p-6 ${
              i === 0 ? "border-gold-warm bg-gold-pale" : "border-border bg-white"
            }`}
          >
            <span className={iconBox}>
              <Icon className="size-6" strokeWidth={1.75} aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-sans text-[11px] font-extrabold uppercase ${
                  i === 0 ? "bg-navy text-gold-warm" : "bg-gold-pale text-gold-deep"
                }`}
              >
                {i === 0 && <Trophy className="size-3" aria-hidden />}
                Peringkat {i + 1}
              </span>
              <h3 className="text-ink-900 mt-1.5 font-sans text-xl font-extrabold">
                {head.replace(/^#\d+\s*/, "")}
              </h3>
              <p className="text-ink-700 font-sans text-sm">{text}</p>
            </div>
          </li>
        ))}
      </ol>

      <h2 className={heading}>Kategori yang patut dilirik</h2>
      <ul className="grid gap-3 md:grid-cols-3">
        {RISING.map(({ data: [head, text], Icon, label, value }) => (
          <li key={head} className={`${card} flex flex-col`}>
            <div className="flex items-start justify-between gap-3">
              <span className={iconBox}>
                <Icon className="size-6" strokeWidth={1.75} aria-hidden />
              </span>
              <span className="bg-gold-pale text-gold-deep inline-flex items-center gap-1 rounded-full px-3 py-1 font-sans text-sm font-extrabold">
                <ArrowUpRight className="size-4" aria-hidden />
                {label}
              </span>
            </div>
            <h3 className="text-ink-900 mt-3 font-sans text-lg font-extrabold">{head}</h3>
            <p className="text-ink-500 mb-4 flex-1 font-sans text-sm">{text}</p>
            <Bar percent={(value / highest) * 100} track="bg-cream-100" />
          </li>
        ))}
        <li className={`${card} flex flex-col`}>
          <div className="flex items-start justify-between gap-3">
            <span className={iconBox}>
              <Droplets className="size-6" strokeWidth={1.75} aria-hidden />
            </span>
            <span className="bg-gold-pale text-gold-deep rounded-full px-3 py-1 font-sans text-sm font-extrabold">
              30 besar
            </span>
          </div>
          <h3 className="text-ink-900 mt-3 font-sans text-lg font-extrabold">{bodyToner[0]}</h3>
          <p className="text-ink-500 mb-4 flex-1 font-sans text-sm">{bodyToner[1]}</p>
          <Bar percent={(numbers(bodyToner[1])[0] / topCount) * 100} track="bg-cream-100" />
        </li>
      </ul>

      <div className={`${card} mt-8 flex flex-wrap items-center justify-between gap-4`}>
        <p className="text-ink-700 font-sans text-sm font-semibold">
          Sudah lihat trennya? Hitung modal dan untung produk pilihan kamu.
        </p>
        <Link
          href="/club/analisa"
          className="bg-gold-deep hover:bg-navy inline-flex min-h-12 w-full items-center justify-center rounded-full px-6 font-sans text-sm font-extrabold text-white transition-colors sm:w-auto"
        >
          Analisa produk
        </Link>
      </div>
    </section>
  )
}

function Stat({
  Icon,
  value,
  text,
  children,
}: {
  Icon: LucideIcon
  value: string
  text: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col rounded-2xl border border-white/10 bg-white/5 p-4 sm:p-5">
      <Icon className="text-gold-warm size-6" strokeWidth={1.75} aria-hidden />
      <dt className="text-gold-warm mt-3 font-sans text-3xl font-extrabold tracking-tight sm:text-4xl">
        {value}
      </dt>
      <dd className="text-ink-300 mt-1 mb-4 flex-1 font-sans text-sm">{text}</dd>
      <dd>{children}</dd>
    </div>
  )
}

function Bar({ percent, track }: { percent: number; track: string }) {
  return (
    <div className={`${track} h-2 overflow-hidden rounded-full`} aria-hidden>
      <div className="bg-gold-warm h-full rounded-full" style={{ width: `${percent}%` }} />
    </div>
  )
}
