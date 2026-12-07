import { Suspense } from "react"
import { PageHeader, Pagination, Skeleton, Table, date } from "@/components/admin/ui"
import { requireAdmin } from "@/lib/server/admin-auth"
import { ListParams, listAudit, listParams } from "@/lib/server/admin-data"

const PATH = "/admin/audit"

async function Rows({ params, isGod }: { params: ListParams; isGod: boolean }) {
  const { rows, total } = await listAudit(params, isGod)
  return (
    <>
      <Table head={["Waktu", "User", "Aksi", "Sasaran", "IP"]} empty="Belum ada log." count={rows.length}>
        {rows.map((r) => (
          <tr key={r.id}>
            <td className="text-ink-500 whitespace-nowrap">{date(r.created_at)}</td>
            <td>{r.actor}</td>
            <td>{r.action}</td>
            <td className="break-words">{r.target}</td>
            <td className="text-ink-500">{r.ip}</td>
          </tr>
        ))}
      </Table>
      <Pagination path={PATH} params={params} total={total} />
    </>
  )
}

export default async function AuditPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const admin = await requireAdmin("audit.view")
  const params = listParams(await searchParams)
  return (
    <>
      <PageHeader title="Log aktivitas" intro="Siapa melakukan apa di dashboard." />
      <Suspense key={params.page} fallback={<Skeleton />}>
        <Rows params={params} isGod={admin.isGod} />
      </Suspense>
    </>
  )
}
