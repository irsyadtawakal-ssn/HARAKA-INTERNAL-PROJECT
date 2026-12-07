import Link from "next/link"
import { notFound } from "next/navigation"
import { ActionForm, SubmitButton } from "@/components/admin/forms"
import { Badge, PageHeader, Pagination, btn, btnGhost, card, date, input } from "@/components/admin/ui"
import { rupiah } from "@/lib/club"
import { MEMBER_STATUSES } from "@/lib/permissions"
import { requireAdmin } from "@/lib/server/admin-auth"
import { listParams, memberDetail } from "@/lib/server/admin-data"
import { resetMemberPasswordAction, updateMemberAction } from "../../../actions"

export default async function MemberPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const admin = await requireAdmin("members.view")
  const { id } = await params
  if (!/^\d{1,9}$/.test(id)) notFound()
  const search = await searchParams
  const orderPage = listParams({ page: search.pesanan }).page
  const activityPage = listParams({ page: search.aktivitas }).page
  const path = `/admin/members/${id}`
  const data = await memberDetail(Number(id), orderPage, activityPage)
  if (!data) notFound()
  const { member, orders, activities } = data

  const facts: [string, string][] = [
    ["Email", member.email],
    ["WhatsApp", member.wa],
    ["Kota", member.kota || "-"],
    ["Minat produk", member.produk],
    ["Budget", member.budget],
    ["Kondisi", member.status],
    ["Sumber", [member.sumber, member.konten].filter(Boolean).join(" / ") || "-"],
    ["Kode ajakan", member.ref || "-"],
    ["Daftar", date(member.created_at)],
    ["Terakhir masuk", date(member.last_login_at)],
  ]

  return (
    <>
      <PageHeader title={member.nama} intro="Detail member">
        <div className="flex gap-2">
          <Link href="/admin/members" className={btnGhost}>
            Kembali
          </Link>
          <a
            href={`https://wa.me/62${String(member.wa).slice(1)}`}
            target="_blank"
            rel="noopener noreferrer"
            className={btn}
          >
            Chat WhatsApp
          </a>
        </div>
      </PageHeader>

      <div className="grid gap-3 lg:grid-cols-2">
        <dl className={`${card} grid grid-cols-2 gap-4 p-5 font-sans text-sm`}>
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-ink-500 text-xs">{label}</dt>
              <dd className="text-ink-900 font-bold break-words">{value}</dd>
            </div>
          ))}
        </dl>

        {admin.permissions.has("members.edit") && (
          <div className={`${card} p-5`}>
            <ActionForm action={updateMemberAction} className="flex flex-col gap-3">
              <input type="hidden" name="memberId" value={member.id} />
              <label className="text-ink-900 flex flex-col gap-1 font-sans text-sm font-bold">
                Status tindak lanjut
                <select name="followUp" defaultValue={member.follow_up} className={`${input} capitalize`}>
                  {MEMBER_STATUSES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              <label className="text-ink-900 flex flex-col gap-1 font-sans text-sm font-bold">
                Catatan CS
                <textarea
                  name="note"
                  defaultValue={member.cs_note}
                  maxLength={1000}
                  rows={4}
                  className={`${input} py-2 font-normal`}
                />
              </label>
              <SubmitButton className={btn}>Simpan</SubmitButton>
            </ActionForm>
            <ActionForm action={resetMemberPasswordAction} className="mt-3 flex flex-col gap-2">
              <input type="hidden" name="memberId" value={member.id} />
              <SubmitButton className={btnGhost}>Reset password member</SubmitButton>
            </ActionForm>
          </div>
        )}
      </div>

      {admin.permissions.has("orders.view") && (orders.length > 0 || orderPage > 1) && (
        <div className={`${card} mt-3 p-5 font-sans text-sm`}>
          <h2 className="text-ink-900 mb-2 text-base font-extrabold">Pesanan sampel</h2>
          <ul className="divide-border divide-y">
            {orders.map((o) => (
              <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span className="text-ink-900">
                  <b>{o.kode}</b> · {o.items} · {rupiah(Number(o.total))}
                </span>
                <Badge>{o.status}</Badge>
              </li>
            ))}
          </ul>
          <Pagination
            path={path}
            params={{ page: orderPage }}
            total={orders[0]?.all_rows ?? 0}
            pageKey="pesanan"
            keep={activityPage > 1 ? { aktivitas: String(activityPage) } : {}}
            sizes={false}
          />
        </div>
      )}

      <div className={`${card} mt-3 p-5 font-sans text-sm`}>
        <h2 className="text-ink-900 mb-2 text-base font-extrabold">Aktivitas</h2>
        {activities.length === 0 && <p className="text-ink-500">Belum ada aktivitas.</p>}
        <ul className="divide-border divide-y">
          {activities.map((a) => (
            <li key={a.id} className="py-2">
              <b className="text-ink-900">{a.jenis}</b>{" "}
              <span className="text-ink-500 text-xs">{date(a.created_at)}</span>
              {a.detail && <div className="text-ink-700 break-words">{a.detail}</div>}
            </li>
          ))}
        </ul>
        <Pagination
          path={path}
          params={{ page: activityPage }}
          total={activities[0]?.all_rows ?? 0}
          pageKey="aktivitas"
          keep={orderPage > 1 ? { pesanan: String(orderPage) } : {}}
          sizes={false}
        />
      </div>
    </>
  )
}
