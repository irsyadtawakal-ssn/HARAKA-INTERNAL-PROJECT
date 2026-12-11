import { ArrowUpRight, LayoutDashboard, ScanFace, ShoppingBag, Workflow, ShieldCheck, type LucideIcon } from "lucide-react";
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
    description: "Pesanan, stok, keuangan, iklan, dan laporan semua channel.",
    icon: LayoutDashboard,
    tile: "from-sky-400 to-sky-700 shadow-[0_8px_30px_-10px_rgb(56_189_248/0.9)]",
    eyebrowColor: "text-sky-300/80",
  },
  {
    href: "https://automation.clorismen.co.id/",
    domain: "automation.clorismen.co.id",
    eyebrow: "Office AI",
    title: "Office AI Automation",
    description: "Asisten AI kantor dan alur kerja otomatis 24 jam.",
    icon: Workflow,
    tile: "from-cyan-300 to-teal-600 shadow-[0_8px_30px_-10px_rgb(34_211_238/0.9)]",
    eyebrowColor: "text-cyan-300/80",
  },
  {
    href: "https://clorismen.co.id/",
    domain: "clorismen.co.id",
    eyebrow: "Toko resmi",
    title: "Marketplace",
    description: "Clorismen Official Store, katalog skincare pria BPOM.",
    icon: ShoppingBag,
    tile: "from-indigo-400 to-blue-700 shadow-[0_8px_30px_-10px_rgb(99_102_241/0.9)]",
    eyebrowColor: "text-indigo-300/80",
  },
  {
    href: "https://absensi.clorismen.co.id",
    domain: "absensi.clorismen.co.id",
    eyebrow: "Kepegawaian",
    title: "Absensi",
    description: "Absen dengan wajah dan GPS, plus cuti, izin, dan sakit.",
    icon: ScanFace,
    tile: "from-emerald-400 to-emerald-700 shadow-[0_8px_30px_-10px_rgb(52_211_153/0.9)]",
    eyebrowColor: "text-emerald-300/80",
  },
];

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

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-6 px-5 py-10 sm:px-8">
        {/* Banner selamat datang */}
        <header className="reveal flex flex-col rounded-[1.75rem] border border-sky-300/15 bg-gradient-to-br from-navy-700/60 to-navy-900/80 shadow-[inset_0_1px_0_rgb(255_255_255/0.06),0_20px_50px_-24px_rgb(0_0_0/0.8)] backdrop-blur-md items-center gap-4 px-6 py-6 text-center sm:flex-row sm:gap-6 sm:px-8 sm:text-left">
          <h1 className="sr-only">Portal Clorismen</h1>
          <Logo size="lg" className="shrink-0" />
          <div aria-hidden className="hidden h-12 w-px bg-white/10 sm:block" />
          <div className="flex-1">
            <p className="font-display text-lg font-bold text-white sm:text-xl">Selamat datang di Portal Clorismen</p>
            <p className="mt-1 text-sm text-slate-400">Pilih aplikasi yang ingin Anda buka.</p>
          </div>
          <Clock className="text-center sm:text-right" />
        </header>

        {/* Kartu: di HP satu baris ramping, di desktop grid ringkas dengan ukuran sama */}
        <section className="grid auto-rows-fr grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
          {DESTINATIONS.map((d, i) => {
            const Icon = d.icon;
            const key = String(i + 1);
            return (
              <PortalCard key={d.href} href={d.href} shortcut={key} label={d.title} style={{ ["--d" as string]: `${120 + i * 80}ms` }}>
                {/* HP: satu baris ramping */}
                <div className="flex flex-1 items-center gap-3 px-3.5 py-4 sm:hidden">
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

                {/* Tablet/desktop: kartu ringkas */}
                <div className="hidden flex-1 flex-col p-5 sm:flex">
                  <div className="flex items-start justify-between gap-3">
                    <div className={`icon-tile grid size-11 place-items-center rounded-xl bg-gradient-to-br text-white ${d.tile}`}>
                      <Icon className="size-5" strokeWidth={1.8} />
                    </div>
                    <span className="arrow grid size-8 shrink-0 place-items-center rounded-full border border-white/10 bg-white/5 text-sky-200">
                      <ArrowUpRight className="size-4" strokeWidth={2} />
                    </span>
                  </div>
                  <p className={`mt-4 text-[0.65rem] font-semibold uppercase tracking-[0.18em] ${d.eyebrowColor}`}>{d.eyebrow}</p>
                  <h2 className="mt-1 font-display text-lg font-bold leading-tight text-white">{d.title}</h2>
                  <p className="mt-1.5 text-[0.8rem] leading-relaxed text-slate-400">{d.description}</p>
                  <p className="mt-auto overflow-hidden text-ellipsis whitespace-nowrap pt-4 font-mono text-[0.6rem] tracking-tight text-slate-500">
                    <span className="pulse-dot mr-1.5 inline-block size-1.5 rounded-full bg-emerald-400 align-middle" />
                    {d.domain}
                  </p>
                </div>
              </PortalCard>
            );
          })}
        </section>
      </main>

      <footer className="mx-auto flex w-full max-w-5xl flex-col items-center justify-between gap-3 border-t border-white/5 px-5 py-6 text-xs text-slate-500 sm:flex-row sm:px-8">
        <span>© {new Date().getFullYear()} Clorismen. Semua hak dilindungi.</span>
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="size-3.5 text-sky-400/70" />
          portal.clorismen.co.id
        </span>
      </footer>
    </div>
  );
}
