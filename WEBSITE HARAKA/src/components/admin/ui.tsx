import Form from "next/form"
import Link from "next/link"
import { ReactNode } from "react"
import { ChevronLeft, ChevronRight, Search } from "lucide-react"
import { PAGE_SIZE, PAGE_SIZES, ListParams } from "@/lib/server/admin-data"

export const input =
  "border-border text-ink-900 focus:border-gold-deep focus:ring-gold-warm min-h-11 rounded-xl border bg-white px-3 font-sans text-sm outline-none focus:ring-2"
export const btn =
  "bg-gold-deep hover:bg-navy inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 font-sans text-sm font-bold text-white transition-colors disabled:cursor-wait disabled:opacity-60"
export const btnGhost =
  "border-border text-ink-900 hover:border-gold-deep inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border bg-white px-4 font-sans text-sm font-bold transition-colors"
export const card = "border-border rounded-2xl border bg-white shadow-[0_1px_2px_rgba(14,51,42,0.06)]"

const dateFormat = new Intl.DateTimeFormat("id-ID", {
  timeZone: "Asia/Jakarta",
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
})
export const date = (value: Date | null) => (value ? dateFormat.format(value) : "-")

export function PageHeader({
  title,
  intro,
  children,
}: {
  title: string
  intro?: string
  children?: ReactNode
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-ink-900 font-sans text-2xl font-extrabold tracking-tight">{title}</h1>
        {intro && <p className="text-ink-500 mt-1 font-sans text-sm">{intro}</p>}
      </div>
      {children}
    </div>
  )
}

const TONES: Record<string, string> = {
  baru: "bg-gold-warm/25 text-navy",
  "menunggu bayar": "bg-amber-100 text-amber-900",
  diproses: "bg-sky-100 text-sky-900",
  dikirim: "bg-sky-100 text-sky-900",
  dihubungi: "bg-sky-100 text-sky-900",
  prospek: "bg-amber-100 text-amber-900",
  deal: "bg-emerald-100 text-emerald-900",
  selesai: "bg-emerald-100 text-emerald-900",
  aktif: "bg-emerald-100 text-emerald-900",
  batal: "bg-red-100 text-red-800",
  nonaktif: "bg-red-100 text-red-800",
}

export function Badge({ children }: { children: string }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 font-sans text-xs font-bold whitespace-nowrap capitalize ${
        TONES[children] ?? "bg-gold-pale text-gold-deep"
      }`}
    >
      {children}
    </span>
  )
}

/** Form GET: pencarian tercatat di URL dan berpindah tanpa memuat ulang halaman. */
export function Filters({
  path,
  params,
  placeholder,
  options,
}: {
  path: string
  params: ListParams
  placeholder: string
  options?: readonly string[]
}) {
  return (
    <Form action={path} className="mb-4 flex flex-wrap gap-2">
      {params.size !== PAGE_SIZE && <input type="hidden" name="size" value={params.size} />}
      <input
        key={params.q}
        name="q"
        defaultValue={params.q}
        maxLength={60}
        placeholder={placeholder}
        aria-label="Cari"
        className={`${input} min-w-0 flex-1 sm:max-w-xs`}
      />
      {options && (
        <select
          key={params.filter}
          name="filter"
          defaultValue={params.filter}
          aria-label="Status"
          className={`${input} capitalize`}
        >
          <option value="">Semua status</option>
          {options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      )}
      <button type="submit" className={btn}>
        <Search className="size-4" aria-hidden />
        Cari
      </button>
    </Form>
  )
}

export function Table({
  head,
  empty,
  children,
  count,
}: {
  head: string[]
  empty: string
  children: ReactNode
  count: number
}) {
  if (!count) {
    return <div className={`${card} text-ink-500 p-10 text-center font-sans text-sm`}>{empty}</div>
  }
  return (
    <div className={`${card} overflow-x-auto`}>
      <table className="w-full text-left font-sans text-sm">
        <thead>
          <tr className="border-border text-ink-500 border-b text-xs tracking-wide uppercase">
            {head.map((h) => (
              <th key={h} className="px-4 py-3 font-bold whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-border text-ink-900 divide-y [&_td]:px-4 [&_td]:py-3 [&_td]:align-top">
          {children}
        </tbody>
      </table>
    </div>
  )
}

export function Pagination({
  path,
  params,
  total,
  pageKey = "page",
  keep = {},
  sizes = true,
}: {
  path: string
  params: { page: number; size?: number; q?: string; filter?: string }
  total: number
  /** Nama parameter halaman, untuk halaman yang punya lebih dari satu daftar. */
  pageKey?: string
  keep?: Record<string, string>
  /** Tampilkan pilihan jumlah baris per halaman. */
  sizes?: boolean
}) {
  const size = params.size ?? PAGE_SIZE
  const pages = Math.max(1, Math.ceil(total / size))
  const href = (page: number, nextSize = size) => {
    const query = new URLSearchParams(keep)
    if (params.q) query.set("q", params.q)
    if (params.filter) query.set("filter", params.filter)
    if (nextSize !== PAGE_SIZE) query.set("size", String(nextSize))
    if (page > 1) query.set(pageKey, String(page))
    const text = query.toString()
    return text ? `${path}?${text}` : path
  }
  if (!total && params.page === 1) return null
  const showSizes = sizes && total > PAGE_SIZES[0]
  if (!showSizes && pages === 1 && params.page === 1) return null
  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 font-sans text-sm">
      <span className="text-ink-500">
        {total.toLocaleString("id-ID")} data · halaman {params.page} dari {pages}
      </span>
      <div className="flex flex-wrap items-center gap-2">
        {showSizes && (
          <div className="text-ink-500 mr-2 flex items-center gap-1" role="group" aria-label="Baris per halaman">
            <span className="mr-1">Per halaman</span>
            {PAGE_SIZES.map((option) => (
              <Link
                key={option}
                href={href(1, option)}
                aria-current={option === size ? "true" : undefined}
                className={`grid h-9 min-w-9 place-items-center rounded-lg px-2 font-bold ${
                  option === size ? "bg-gold-deep text-white" : "hover:bg-gold-pale"
                }`}
              >
                {option}
              </Link>
            ))}
          </div>
        )}
        {params.page > 1 && (
          <Link href={href(params.page - 1)} className={btnGhost} aria-label="Sebelumnya">
            <ChevronLeft className="size-4" />
          </Link>
        )}
        {params.page < pages && (
          <Link href={href(params.page + 1)} className={btnGhost} aria-label="Berikutnya">
            <ChevronRight className="size-4" />
          </Link>
        )}
      </div>
    </div>
  )
}
/**
 * Bayangan data yang diburamkan. Baru terlihat setelah 200 ms, jadi halaman yang datanya cepat
 * langsung muncul tanpa kedipan.
 */
export function Skeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className={`${card} delayed-skeleton p-4`} role="status" aria-label="Memuat data">
      <div className="animate-pulse space-y-4 blur-[3px]">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex gap-4">
            <div className="bg-ink-100 h-4 w-1/4 rounded" />
            <div className="bg-ink-100 h-4 w-1/5 rounded" />
            <div className="bg-ink-100 h-4 flex-1 rounded" />
            <div className="bg-gold-pale h-4 w-16 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  )
}
