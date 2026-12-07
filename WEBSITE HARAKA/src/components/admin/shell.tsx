"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ReactNode, useEffect, useState } from "react"
import {
  Bot,
  FlaskConical,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  PhoneCall,
  ScrollText,
  Settings,
  ShieldCheck,
  UserCog,
  Users,
  X,
} from "lucide-react"

const ICONS = {
  home: LayoutDashboard,
  members: Users,
  orders: FlaskConical,
  requests: PhoneCall,
  questions: Bot,
  users: UserCog,
  roles: ShieldCheck,
  audit: ScrollText,
  settings: Settings,
}

type Badges = { orders: number; requests: number }

export type NavItem = {
  href: string
  label: string
  icon: keyof typeof ICONS
  badge?: keyof Badges
}

const REFRESH_MS = 60_000

/**
 * Angka "belum ditangani". Nilai dari server dipakai saat halaman dirender ulang (misalnya setelah
 * admin mengubah status); di antaranya dicek lagi tiap pindah halaman dan tiap menit.
 */
function useBadges(initial: Badges, path: string) {
  const [badges, setBadges] = useState(initial)
  useEffect(() => setBadges(initial), [initial])
  useEffect(() => {
    let active = true
    const load = async () => {
      if (document.hidden) return
      try {
        const res = await fetch("/admin/badges", { cache: "no-store" })
        if (res.ok && active) setBadges(await res.json())
      } catch {}
    }
    load()
    const timer = setInterval(load, REFRESH_MS)
    document.addEventListener("visibilitychange", load)
    return () => {
      active = false
      clearInterval(timer)
      document.removeEventListener("visibilitychange", load)
    }
  }, [path])
  return badges
}

export function AdminShell({
  nav,
  badges: initialBadges,
  user,
  logout,
  children,
}: {
  nav: NavItem[]
  badges: Badges
  user: { name: string; role: string }
  logout: () => Promise<void>
  children: ReactNode
}) {
  const path = usePathname()
  const [open, setOpen] = useState(false)
  useEffect(() => setOpen(false), [path])
  const badges = useBadges(initialBadges, path)
  const waiting = nav.some(({ badge }) => badge && badges[badge] > 0)

  const item =
    "flex min-h-11 items-center gap-3 rounded-xl px-3 font-sans text-sm font-semibold transition-colors"

  const menu = (
    <div className="flex h-full flex-col gap-1 p-4">
      <div className="mb-5 flex items-center gap-3 px-2">
        <span className="bg-gold-warm text-navy grid size-10 place-items-center rounded-xl font-sans text-lg font-extrabold">
          H
        </span>
        <div className="leading-tight">
          <div className="font-sans text-sm font-extrabold text-white">Haraka Erfi</div>
          <div className="text-gold-warm font-sans text-[11px] font-bold tracking-widest uppercase">
            Brand Club
          </div>
        </div>
      </div>
      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto">
        {nav.map(({ href, label, icon, badge }) => {
          const Icon = ICONS[icon]
          const count = badge ? badges[badge] : 0
          const active = href === "/admin" ? path === href : path.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`${item} ${
                active ? "bg-gold-warm text-navy" : "text-ink-300 hover:bg-white/10"
              }`}
            >
              <Icon className="size-4.5" aria-hidden />
              {label}
              {count > 0 && (
                <span
                  className={`ml-auto grid h-5.5 min-w-5.5 place-items-center rounded-full px-1.5 text-xs font-extrabold tabular-nums ${
                    active ? "bg-navy text-white" : "bg-red-500 text-white"
                  }`}
                >
                  {count > 99 ? "99+" : count}
                  <span className="sr-only"> belum ditangani</span>
                </span>
              )}
            </Link>
          )
        })}
      </nav>
      <div className="mt-3 border-t border-white/10 pt-3">
        <div className="px-3 pb-2 leading-tight">
          <div className="truncate font-sans text-sm font-bold text-white">{user.name}</div>
          <div className="text-ink-300 font-sans text-xs">{user.role}</div>
        </div>
        <Link href="/admin/ganti-password" className={`${item} text-ink-300 hover:bg-white/10`}>
          <KeyRound className="size-4.5" aria-hidden />
          Ganti password
        </Link>
        <form action={logout}>
          <button type="submit" className={`${item} text-ink-300 w-full hover:bg-white/10`}>
            <LogOut className="size-4.5" aria-hidden />
            Keluar
          </button>
        </form>
      </div>
    </div>
  )

  return (
    <div className="bg-cream-100 min-h-screen lg:pl-64">
      <aside className="bg-navy fixed inset-y-0 left-0 hidden w-64 lg:block">{menu}</aside>

      <header className="bg-navy sticky top-0 z-30 flex items-center justify-between px-4 py-3 lg:hidden">
        <span className="font-sans text-sm font-extrabold text-white">Haraka Brand Club</span>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={waiting ? "Buka menu, ada yang belum ditangani" : "Buka menu"}
          className="relative grid size-11 place-items-center rounded-xl text-white"
        >
          <Menu className="size-6" />
          {waiting && (
            <span aria-hidden className="ring-navy absolute top-2 right-2 size-2.5 rounded-full bg-red-500 ring-2" />
          )}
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

      <main className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  )
}
