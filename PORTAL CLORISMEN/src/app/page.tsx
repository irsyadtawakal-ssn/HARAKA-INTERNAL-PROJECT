import { ArrowUpRight, LayoutDashboard, ShoppingBag, Workflow, ShieldCheck, type LucideIcon } from "lucide-react";
import { Logo } from "@/components/logo";
import { Clock } from "@/components/clock";
import { PortalCard } from "@/components/portal-card";

type Destination = {
  href: string;
  domain: string;
  eyebrow: string;
  title: string;
  description: string;
  icon: LucideIcon;
  tile: string;
  eyebrowColor: string;
};

const DESTINATIONS: Destination[] = [
  {
    href: "https://dashboard-panel.clorismen.co.id",
    domain: "dashboard-panel.clorismen.co.id",
    eyebrow: "Operasional",
    title: "Dashboard ERP Omnichannel",
    description: "Pesanan, stok, keuangan, iklan, dan laporan dari Shopee, TikTok Shop, dan toko resmi dalam satu panel.",
    icon: LayoutDashboard,
    tile: "from-sky-400 to-sky-700 shadow-[0_10px_40px_-10px_rgb(56_189_248/0.9)]",
    eyebrowColor: "text-sky-300/80",
  },
  {
    href: "https://automation.clorismen.co.id/",
    domain: "automation.clorismen.co.id",
    eyebrow: "Office AI",
    title: "Office AI Automation",
    description: "Asisten AI kantor dan alur kerja otomatis yang bekerja 24 jam tanpa perlu diawasi.",
    icon: Workflow,
    tile: "from-cyan-300 to-teal-600 shadow-[0_10px_40px_-12px_rgb(34_211_238/0.9)]",
    eyebrowColor: "text-cyan-300/80",
  },
  {
    href: "https://clorismen.co.id/",
    domain: "clorismen.co.id",
    eyebrow: "Toko resmi",
    title: "Marketplace",
    description: "Clorismen Official Store, katalog skincare pria terdaftar BPOM yang dilihat pelanggan.",
    icon: ShoppingBag,
    tile: "from-indigo-400 to-blue-700 shadow-[0_10px_40px_-12px_rgb(99_102_241/0.9)]",
    eyebrowColor: "text-indigo-300/80",
  },
];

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
      <header className="reveal mx-auto flex w-full max-w-6xl flex-col items-center gap-4 px-5 pt-12 text-center sm:px-8 sm:pt-16">
        <h1 className="sr-only">Portal Clorismen</h1>
        <Logo size="lg" />
        <div className="flex items-center gap-3">
          <span className="rounded-full border border-sky-300/20 bg-sky-400/10 px-2.5 py-1 text-[0.68rem] font-medium tracking-wide text-sky-200">
            Portal Internal
          </span>
          <Clock className="text-left" />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-5 py-10 sm:px-8 sm:py-12">
        {/* Tiga kartu dengan ukuran sama: di HP ramping memanjang, di desktop tiga kolom */}
        <section className="grid auto-rows-fr grid-cols-1 gap-3 md:grid-cols-3 md:gap-5">
          {DESTINATIONS.map((d, i) => {
            const Icon = d.icon;
            const key = String(i + 1);
            return (
              <PortalCard key={d.href} href={d.href} shortcut={key} label={d.title} style={{ ["--d" as string]: `${120 + i * 100}ms` }}>
                {/* HP: satu baris ramping */}
                <div className="flex flex-1 items-center gap-3 px-3.5 py-4 md:hidden">
                  <div className={`grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-white ${d.tile}`}>
                    <Icon className="size-5" strokeWidth={1.8} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className={`text-[0.6rem] font-semibold uppercase tracking-[0.18em] ${d.eyebrowColor}`}>{d.eyebrow}</p>
                    <h2 className="font-display text-[0.95rem] font-bold leading-tight text-white">{d.title}</h2>
                    <p className="truncate font-mono text-[0.68rem] text-slate-400">{d.domain}</p>
                  </div>
                  <span className="arrow grid size-9 shrink-0 place-items-center rounded-full border border-white/10 bg-white/5 text-sky-200">
                    <ArrowUpRight className="size-4" strokeWidth={2} />
                  </span>
                </div>

                {/* Desktop: kartu penuh */}
                <div className="hidden flex-1 flex-col p-7 md:flex">
                  <div className="flex items-start justify-between gap-4">
                    <div className={`icon-tile grid size-14 place-items-center rounded-2xl bg-gradient-to-br text-white ${d.tile}`}>
                      <Icon className="size-7" strokeWidth={1.8} />
                    </div>
                    <div className="flex items-center gap-3">
                      <Kbd>{key}</Kbd>
                      <span className="arrow grid size-10 shrink-0 place-items-center rounded-full border border-white/10 bg-white/5 text-sky-200">
                        <ArrowUpRight className="size-5" strokeWidth={2} />
                      </span>
                    </div>
                  </div>
                  <p className={`mt-8 text-xs font-semibold uppercase tracking-[0.2em] ${d.eyebrowColor}`}>{d.eyebrow}</p>
                  <h2 className="mt-2 font-display text-2xl font-bold leading-tight text-white">{d.title}</h2>
                  <p className="mt-3 text-sm leading-relaxed text-slate-400">{d.description}</p>
                  <div className="mt-auto pt-8">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-navy-950/40 px-3 py-1 font-mono text-[0.7rem] text-slate-300">
                      <span className="pulse-dot size-1.5 rounded-full bg-emerald-400" />
                      {d.domain}
                    </span>
                  </div>
                </div>
              </PortalCard>
            );
          })}
        </section>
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
