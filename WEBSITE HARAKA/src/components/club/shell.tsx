"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ReactNode, useEffect, useState } from "react"
import {
  Bot,
  Calculator,
  FlaskConical,
  Gift,
  Home,
  ListChecks,
  LogOut,
  Menu,
  PackageCheck,
  PhoneCall,
  Sparkles,
  TrendingUp,
  UserRound,
  X,
} from "lucide-react"
import { EXPERT_NAME, useClub } from "@/components/club/member-context"

const NAV = [
  { href: "/club", label: "Beranda", Icon: Home },
  { href: "/club/analisa", label: "Analisa produk", Icon: Calculator },
  { href: "/club/produk", label: "Pilih skincare", Icon: Sparkles },
  { href: "/club/sampel", label: "Pesan sampel", Icon: FlaskConical },
  { href: "/club/pesanan", label: "Progres pesanan", Icon: PackageCheck },
  { href: "/club/pakar", label: EXPERT_NAME, Icon: Bot },
  { href: "/club/kontak", label: "Hubungi tim", Icon: PhoneCall },
  { href: "/club/laris", label: "Produk laris", Icon: TrendingUp },
  { href: "/club/ceklist", label: "Ceklist produksi", Icon: ListChecks },
  { href: "/club/ajak-teman", label: "Ajak teman", Icon: Gift },
  { href: "/club/akun", label: "Akun saya", Icon: UserRound },
]

const item =
  "flex min-h-11 shrink-0 items-center gap-3 rounded-xl px-3 py-2 font-sans text-sm leading-tight font-semibold transition-colors"

export function ClubShell({ children }: { children: ReactNode }) {
  const { member, onLogout } = useClub()
  const path = usePathname()
  const [open, setOpen] = useState(false)
  useEffect(() => setOpen(false), [path])
  useEffect(() => {
    if (!open) return
    const close = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false)
    document.addEventListener("keydown", close)
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", close)
      document.body.style.overflow = ""
    }
  }, [open])

  const menu = (
    <div className="flex h-full flex-col gap-1 p-4">
      <Link href="/" className="mb-5 flex items-center gap-3 px-2">
        <span className="bg-gold-warm text-navy grid size-10 place-items-center rounded-xl font-sans text-lg font-extrabold">
          H
        </span>
        <span className="leading-tight">
          <span className="block font-sans text-sm font-extrabold text-white">Haraka Erfi</span>
          <span className="text-gold-warm block font-sans text-[11px] font-bold tracking-widest uppercase">
            Brand Club
          </span>
        </span>
      </Link>
      <nav aria-label="Menu member" className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto">
        {NAV.map(({ href, label, Icon }) => {
          const active = path === href
          return (
            <Link
              key={href}
              href={href}
              prefetch
              onClick={() => setOpen(false)}
              aria-current={active ? "page" : undefined}
              className={`${item} ${
                active ? "bg-gold-warm text-navy" : "text-ink-300 hover:bg-white/10"
              }`}
            >
              <Icon className="size-4.5 shrink-0" aria-hidden />
              {label}
            </Link>
          )
        })}
      </nav>
      <div className="mt-3 border-t border-white/10 pt-3">
        <div className="px-3 pb-2 leading-tight">
          <div className="truncate font-sans text-sm font-bold text-white">{member.nama}</div>
          <div className="text-ink-300 truncate font-sans text-xs">{member.email}</div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className={`${item} text-ink-300 w-full hover:bg-white/10`}
        >
          <LogOut className="size-4.5" aria-hidden />
          Keluar
        </button>
      </div>
    </div>
  )

  // Tombol cepat disembunyikan di chat (menutupi tombol kirim) dan di halaman kontak sendiri.
  const quickCall = path !== "/club/kontak" && path !== "/club/pakar"

  return (
    <div className="bg-cream-100 min-h-screen lg:pl-64">
      <aside className="bg-navy fixed inset-y-0 left-0 hidden w-64 lg:block">{menu}</aside>

      <header className="bg-navy sticky top-0 z-30 flex items-center justify-between px-4 py-3 lg:hidden">
        <span className="font-sans text-sm font-extrabold text-white">Haraka Brand Club</span>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Buka menu"
          aria-expanded={open}
          className="grid size-11 place-items-center rounded-xl text-white"
        >
          <Menu className="size-6" />
        </button>
      </header>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Tutup menu"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/50"
          />
          <aside className="bg-navy absolute inset-y-0 left-0 w-72 max-w-[85%]">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Tutup menu"
              className="absolute top-4 right-3 grid size-10 place-items-center text-white"
            >
              <X className="size-5" />
            </button>
            {menu}
          </aside>
        </div>
      )}

      <main className={`mx-auto max-w-6xl p-4 sm:p-6 lg:p-8 ${quickCall ? "pb-24 sm:pb-24" : ""}`}>
        {children}
      </main>

      {quickCall && (
        <Link
          href="/club/kontak#telp"
          className="bg-gold-warm text-navy fixed right-4 bottom-4 z-30 rounded-full px-5 py-3 font-sans text-sm font-extrabold shadow-lg"
        >
          Minta ditelepon
        </Link>
      )}
    </div>
  )
}
