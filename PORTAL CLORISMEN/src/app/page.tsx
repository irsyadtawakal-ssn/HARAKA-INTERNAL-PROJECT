import { ArrowUpRight, LayoutDashboard, ShoppingBag, Workflow, ShieldCheck, Sparkles } from "lucide-react";
import { Logo } from "@/components/logo";
import { Clock, Greeting } from "@/components/clock";
import { PortalCard } from "@/components/portal-card";

const LINKS = {
  erp: "https://dashboard-panel.clorismen.co.id",
  automation: "https://automation.clorismen.co.id/",
  marketplace: "https://clorismen.co.id/",
};

const BARS = [38, 52, 44, 63, 58, 72, 66, 81, 74, 92, 86, 100];

function Arrow() {
  return (
    <span className="arrow grid size-10 shrink-0 place-items-center rounded-full border border-white/10 bg-white/5 text-sky-200">
      <ArrowUpRight className="size-5" strokeWidth={2} />
    </span>
  );
}

function Domain({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-navy-950/40 px-3 py-1 font-mono text-[0.7rem] text-slate-300">
      <span className="size-1.5 rounded-full bg-emerald-400 pulse-dot" />
      {children}
    </span>
  );
}

/** Hiasan hero (desktop): cincin orbit dengan tiga titik = tiga tujuan portal. */
function Orbit() {
  return (
    <div aria-hidden className="reveal pointer-events-none absolute -top-10 right-0 hidden size-[340px] lg:block" style={{ ["--d" as string]: "300ms" }}>
      <div className="absolute inset-0 rounded-full border border-sky-300/10" />
      <div className="orbit absolute inset-0">
        <span className="absolute left-1/2 top-0 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky-400 shadow-[0_0_18px_4px_rgb(56_189_248/0.7)]" />
      </div>
      <div className="absolute inset-12 rounded-full border border-dashed border-sky-300/15" />
      <div className="orbit orbit-rev absolute inset-12">
        <span className="absolute bottom-0 left-1/2 size-2.5 -translate-x-1/2 translate-y-1/2 rounded-full bg-cyan-300 shadow-[0_0_16px_4px_rgb(34_211_238/0.7)]" />
        <span className="absolute left-0 top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-400 shadow-[0_0_14px_4px_rgb(129_140_248/0.7)]" />
      </div>
      <div className="absolute inset-24 rounded-full border border-sky-300/10 bg-sky-500/5" />
      <div className="absolute inset-0 grid place-items-center">
        <div className="grid size-24 place-items-center rounded-[1.75rem] border border-sky-300/20 bg-gradient-to-br from-navy-700 to-navy-900 shadow-[0_0_60px_-10px_rgb(56_189_248/0.8)]">
          <svg viewBox="0 0 64 64" className="size-12">
            <defs>
              <linearGradient id="og" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#7dd3fc" />
                <stop offset="1" stopColor="#0284c7" />
              </linearGradient>
            </defs>
            <path d="M42 22.5a13 13 0 1 0 0 19" fill="none" stroke="url(#og)" strokeWidth="7" strokeLinecap="round" />
          </svg>
        </div>
      </div>
    </div>
  );
}

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="hidden rounded-md border border-white/15 bg-white/5 px-1.5 py-0.5 font-mono text-[0.65rem] text-slate-400 sm:inline-block">
      {children}
    </kbd>
  );
}

export default function Home() {
  return (
    <div className="relative isolate flex min-h-dvh flex-col overflow-hidden">
      {/* Latar */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="aurora aurora-a" />
        <div className="aurora aurora-b" />
        <div className="aurora aurora-c" />
        <div className="grid-bg absolute inset-0" />
        <div className="noise absolute inset-0" />
        <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-navy-950 to-transparent" />
      </div>

      {/* Header */}
      <header className="reveal mx-auto flex w-full max-w-6xl items-center justify-between px-5 pt-6 sm:px-8 sm:pt-8">
        <div className="flex items-center gap-3">
          <Logo />
          <span className="hidden rounded-full border border-sky-300/20 bg-sky-400/10 px-2.5 py-1 text-[0.68rem] font-medium tracking-wide text-sky-200 sm:inline">
            Portal Internal
          </span>
        </div>
        <Clock />
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 pb-16 pt-14 sm:px-8 sm:pt-20">
        {/* Hero */}
        <div className="relative">
        <Orbit />
        <section className="relative max-w-3xl">
          <p className="reveal inline-flex items-center gap-2 text-sm font-medium text-sky-300" style={{ ["--d" as string]: "80ms" }}>
            <Sparkles className="size-4" />
            <span>
              <Greeting />, tim Clorismen
            </span>
          </p>
          <h1
            className="reveal mt-4 font-display text-[2.6rem] font-extrabold leading-[1.05] tracking-tight text-white sm:text-6xl lg:text-7xl"
            style={{ ["--d" as string]: "160ms" }}
          >
            Satu pintu untuk <span className="text-gradient">seluruh ekosistem</span> Clorismen.
          </h1>
          <p className="reveal mt-5 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg" style={{ ["--d" as string]: "240ms" }}>
            Kelola pesanan omnichannel, jalankan otomasi, dan pantau toko resmi dari satu tempat. Pilih tujuan Anda di bawah.
          </p>
        </section>
        </div>

        {/* Bento */}
        <section className="mt-12 grid gap-5 sm:mt-16 lg:grid-cols-3 lg:grid-rows-2">
          {/* ERP */}
          <PortalCard
            href={LINKS.erp}
            shortcut="1"
            label="Dashboard ERP Omnichannel"
            className="lg:col-span-2 lg:row-span-2"
            style={{ ["--d" as string]: "320ms" }}
          >
            <div className="flex flex-1 flex-col p-6 sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <div className="icon-tile grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-sky-400 to-sky-700 text-white shadow-[0_10px_40px_-10px_rgb(56_189_248/0.9)]">
                  <LayoutDashboard className="size-7" strokeWidth={1.8} />
                </div>
                <div className="flex items-center gap-3">
                  <Kbd>1</Kbd>
                  <Arrow />
                </div>
              </div>

              <p className="mt-8 text-xs font-semibold uppercase tracking-[0.2em] text-sky-300/80">Operasional</p>
              <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">Dashboard ERP Omnichannel</h2>
              <p className="mt-3 max-w-lg text-slate-400">
                Pesanan, stok, keuangan, iklan, dan laporan dari Shopee, TikTok Shop, dan toko resmi dalam satu panel.
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                {["Pesanan", "Stok & Produk", "Keuangan", "Iklan & ROAS", "Laporan"].map((t) => (
                  <span key={t} className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-slate-300">
                    {t}
                  </span>
                ))}
              </div>

              {/* Visual grafik */}
              <div className="relative mt-8 flex-1 min-h-40 overflow-hidden rounded-2xl border border-white/10 bg-navy-950/50 p-5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Shopee · TikTok Shop · Toko resmi</span>
                  <span className="rounded-full bg-sky-400/10 px-2 py-0.5 text-sky-300">Satu panel</span>
                </div>
                <div className="absolute inset-x-5 bottom-5 top-12 flex items-end gap-1.5 sm:gap-2.5" aria-hidden>
                  {BARS.map((h, i) => (
                    <div
                      key={i}
                      className="bar flex-1 rounded-t-md bg-gradient-to-t from-sky-700/40 to-sky-400"
                      style={{ height: `${h}%`, ["--i" as string]: i, opacity: 0.35 + (i / BARS.length) * 0.65 }}
                    />
                  ))}
                </div>
              </div>

              <div className="mt-6">
                <Domain>dashboard-panel.clorismen.co.id</Domain>
              </div>
            </div>
          </PortalCard>

          {/* Automation */}
          <PortalCard href={LINKS.automation} shortcut="2" label="Automation" style={{ ["--d" as string]: "420ms" }}>
            <div className="flex flex-1 flex-col p-6 sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <div className="icon-tile grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-cyan-300 to-teal-600 text-white shadow-[0_10px_40px_-12px_rgb(34_211_238/0.9)]">
                  <Workflow className="size-6" strokeWidth={1.8} />
                </div>
                <div className="flex items-center gap-3">
                  <Kbd>2</Kbd>
                  <Arrow />
                </div>
              </div>
              <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300/80">Otomasi</p>
              <h2 className="mt-2 font-display text-2xl font-bold text-white">Automation</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Alur kerja otomatis, penjadwalan, dan bot yang bekerja 24 jam tanpa perlu diawasi.
              </p>
              <div className="mt-auto pt-6">
                <Domain>automation.clorismen.co.id</Domain>
              </div>
            </div>
          </PortalCard>

          {/* Marketplace */}
          <PortalCard href={LINKS.marketplace} shortcut="3" label="Marketplace" style={{ ["--d" as string]: "520ms" }}>
            <div className="flex flex-1 flex-col p-6 sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <div className="icon-tile grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-indigo-400 to-blue-700 text-white shadow-[0_10px_40px_-12px_rgb(99_102_241/0.9)]">
                  <ShoppingBag className="size-6" strokeWidth={1.8} />
                </div>
                <div className="flex items-center gap-3">
                  <Kbd>3</Kbd>
                  <Arrow />
                </div>
              </div>
              <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-300/80">Toko resmi</p>
              <h2 className="mt-2 font-display text-2xl font-bold text-white">Marketplace</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Clorismen Official Store, katalog skincare pria terdaftar BPOM yang dilihat pelanggan.
              </p>
              <div className="mt-auto pt-6">
                <Domain>clorismen.co.id</Domain>
              </div>
            </div>
          </PortalCard>
        </section>

        <p className="reveal mt-8 hidden items-center gap-2 text-xs text-slate-500 sm:flex" style={{ ["--d" as string]: "640ms" }}>
          Tips: tekan <Kbd>1</Kbd> <Kbd>2</Kbd> <Kbd>3</Kbd> untuk langsung membuka tujuan di tab baru.
        </p>
      </main>

      <footer className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 border-t border-white/5 px-5 py-6 text-xs text-slate-500 sm:flex-row sm:px-8">
        <span>© {new Date().getFullYear()} Clorismen. Semua hak dilindungi.</span>
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="size-3.5 text-sky-400/70" />
          portal.clorismen.co.id
        </span>
      </footer>
    </div>
  );
}
