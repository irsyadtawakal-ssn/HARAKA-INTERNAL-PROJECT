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
} from "@/components/admin/ui"
import { REQUEST_STATUSES } from "@/lib/permissions"
import { requireAdmin } from "@/lib/server/admin-auth"
import { ListParams, listParams, listRequests } from "@/lib/server/admin-data"
import { updateRequestAction } from "../../actions"

const PATH = "/admin/requests"

async function Rows({ params, canUpdate }: { params: ListParams; canUpdate: boolean }) {
  const { rows, total } = await listRequests(params)
  return (
    <>
      <Table
        head={["Waktu", "Member", "Permintaan", "Status", ""]}
        empty="Tidak ada permintaan."
        count={rows.length}
      >
        {rows.map((r) => (
          <tr key={r.id}>
            <td className="text-ink-500 whitespace-nowrap">{date(r.created_at)}</td>
            <td>
              <Link href={`/admin/members/${r.member_id}`} className="text-gold-deep font-bold">
                {r.nama}
              </Link>
              <div className="text-ink-500 text-xs">{r.wa}</div>
            </td>
            <td className="min-w-52">
              <b>{r.jenis}</b>
              <div className="text-ink-700 break-words">{r.detail}</div>
            </td>
            <td>
              <Badge>{r.status}</Badge>
            </td>
            <td>
              {canUpdate && (
                <form action={updateRequestAction}>
                  <input type="hidden" name="requestId" value={r.id} />
                  <input type="hidden" name="status" value={r.status === "baru" ? "selesai" : "baru"} />
                  <SubmitButton className={`${btnGhost} whitespace-nowrap`}>
                    {r.status === "baru" ? "Tandai selesai" : "Buka lagi"}
                  </SubmitButton>
                </form>
              )}
            </td>
          </tr>
        ))}
      </Table>
      <Pagination path={PATH} params={params} total={total} />
    </>
  )
}

export default async function RequestsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const admin = await requireAdmin("requests.view")
  const params = listParams(await searchParams, REQUEST_STATUSES)
  return (
    <>
      <PageHeader title="Permintaan" intro="Minta ditelepon, ajak ketemu, dan minta analisa." />
      <Filters path={PATH} params={params} placeholder="Nama, nomor, atau isi" options={REQUEST_STATUSES} />
      <Suspense key={JSON.stringify(params)} fallback={<Skeleton />}>
        <Rows params={params} canUpdate={admin.permissions.has("requests.update")} />
      </Suspense>
    </>
  )
}
