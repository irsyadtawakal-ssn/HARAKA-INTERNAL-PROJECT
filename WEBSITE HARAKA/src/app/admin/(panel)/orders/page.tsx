import Link from "next/link"
import { Suspense } from "react"
import { SubmitButton } from "@/components/admin/forms"
import {
  Badge,
  Filters,
  PageHeader,
  Pagination,
  Skeleton,
  Table,
  btnGhost,
  date,
  input,
} from "@/components/admin/ui"
import { rupiah } from "@/lib/club"
import { ORDER_STATUSES } from "@/lib/permissions"
import { requireAdmin } from "@/lib/server/admin-auth"
import { ListParams, listOrders, listParams } from "@/lib/server/admin-data"
import { updateOrderAction } from "../../actions"

const PATH = "/admin/orders"

async function Rows({ params, canUpdate }: { params: ListParams; canUpdate: boolean }) {
  const { rows, total } = await listOrders(params)
  return (
    <>
      <Table
        head={["Kode", "Member", "Sampel", "Alamat", "Total", "Status"]}
        empty="Belum ada pesanan yang cocok."
        count={rows.length}
      >
        {rows.map((o) => (
          <tr key={o.id}>
            <td className="whitespace-nowrap">
              <b>{o.kode}</b>
              <div className="text-ink-500 text-xs">{date(o.created_at)}</div>
            </td>
            <td>
              <Link href={`/admin/members/${o.member_id}`} className="text-gold-deep font-bold">
                {o.nama}
              </Link>
              <div className="text-ink-500 text-xs">{o.wa}</div>
            </td>
            <td className="min-w-40">
              {o.items}
              {o.catatan && <div className="text-ink-500 text-xs">{o.catatan}</div>}
            </td>
            <td className="max-w-56 min-w-40 break-words">{o.alamat}</td>
            <td className="whitespace-nowrap">{rupiah(o.total_rp)}</td>
            <td>
              {canUpdate ? (
                <form action={updateOrderAction} className="flex gap-2">
                  <input type="hidden" name="orderId" value={o.id} />
                  <select
                    key={o.status}
                    name="status"
                    defaultValue={o.status}
                    aria-label={`Status ${o.kode}`}
                    className={`${input} capitalize`}
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                  <SubmitButton className={btnGhost}>Simpan</SubmitButton>
                </form>
              ) : (
                <Badge>{o.status}</Badge>
              )}
            </td>
          </tr>
        ))}
      </Table>
      <Pagination path={PATH} params={params} total={total} />
    </>
  )
}

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const admin = await requireAdmin("orders.view")
  const params = listParams(await searchParams, ORDER_STATUSES)
  return (
    <>
      <PageHeader title="Pesanan sampel" />
      <Filters path={PATH} params={params} placeholder="Kode, nama, atau nomor" options={ORDER_STATUSES} />
      <Suspense key={JSON.stringify(params)} fallback={<Skeleton />}>
        <Rows params={params} canUpdate={admin.permissions.has("orders.update")} />
      </Suspense>
    </>
  )
}
