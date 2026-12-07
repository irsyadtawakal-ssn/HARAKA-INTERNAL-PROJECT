import Link from "next/link"
import { redirect } from "next/navigation"
import { Suspense } from "react"
import { FlaskConical, PhoneCall, UserPlus, Users } from "lucide-react"
import { PageHeader, Skeleton, card, date } from "@/components/admin/ui"
import { rupiah } from "@/lib/club"
import { requireAdmin } from "@/lib/server/admin-auth"
import { summary } from "@/lib/server/admin-data"

async function Summary({ canSeeMembers }: { canSeeMembers: boolean }) {
  const { counts, daily, latest } = await summary()
  const max = Math.max(1, ...daily.map((d) => d.n))
  const stats = [
    { label: "Total member", value: counts.members, Icon: Users },
    { label: "Daftar 7 hari terakhir", value: counts.members_week, Icon: UserPlus },
    { label: "Pesanan sampel baru", value: counts.new_orders, Icon: FlaskConical },
    { label: "Permintaan belum ditangani", value: counts.open_requests, Icon: PhoneCall },
  ]
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, Icon }, i) => (
          <div
            key={label}
            className={i === 0 ? "bg-navy rounded-2xl p-5 text-white" : `${card} text-ink-900 p-5`}
          >
            <Icon className={`size-5 ${i === 0 ? "text-gold-warm" : "text-gold-deep"}`} aria-hidden />
            <div className="mt-3 font-sans text-3xl font-extrabold">
              {Number(value).toLocaleString("id-ID")}
            </div>
            <div className={`font-sans text-sm ${i === 0 ? "text-ink-300" : "text-ink-500"}`}>
              {label}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-3">
        <div className={`${card} min-w-0 p-5 lg:col-span-2`}>
          <h2 className="text-ink-900 font-sans text-base font-extrabold">Pendaftar 14 hari</h2>
          <p className="text-ink-500 font-sans text-xs">
            Nilai pesanan sampel (di luar yang batal): {rupiah(counts.order_value)}
          </p>
          <div className="mt-5 flex h-44 items-end gap-0.5 sm:gap-1.5">
            {daily.map((d) => (
              <div key={d.day} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
                <span className="text-ink-700 hidden font-sans text-[10px] font-bold sm:block">{d.n || ""}</span>
                <div
                  title={`${d.day}: ${d.n} pendaftar`}
                  className="bg-gold-deep w-full rounded-t-md"
                  style={{ height: `${Math.max(2, (d.n / max) * 80)}%` }}
                />
                <span className="text-ink-500 font-sans text-[10px]">{d.day.slice(0, 2)}</span>
              </div>
            ))}
          </div>
        </div>

        {canSeeMembers && (
          <div className={`${card} min-w-0 p-5`}>
            <h2 className="text-ink-900 mb-3 font-sans text-base font-extrabold">Pendaftar terbaru</h2>
            {latest.length === 0 && (
              <p className="text-ink-500 font-sans text-sm">Belum ada pendaftar.</p>
            )}
            <ul className="divide-border divide-y">
              {latest.map((m) => (
                <li key={m.id}>
                  <Link href={`/admin/members/${m.id}`} className="block py-2.5 font-sans">
                    <span className="text-ink-900 block truncate text-sm font-bold">{m.nama}</span>
                    <span className="text-ink-500 block truncate text-xs">
                      {[m.produk, m.kota, date(m.created_at)].filter(Boolean).join(" · ")}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </>
  )
}

export default async function DashboardPage() {
  const admin = await requireAdmin()
  if (!admin.permissions.has("dashboard.view")) {
    if (admin.permissions.has("members.view")) redirect("/admin/members")
    return <PageHeader title={`Halo, ${admin.name}`} intro="Pilih menu di samping." />
  }
  return (
    <>
      <PageHeader title={`Halo, ${admin.name}`} intro="Ringkasan Haraka Brand Club." />
      <Suspense fallback={<Skeleton />}>
        <Summary canSeeMembers={admin.permissions.has("members.view")} />
      </Suspense>
    </>
  )
}
