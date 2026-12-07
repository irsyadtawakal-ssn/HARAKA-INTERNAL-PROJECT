import Link from "next/link"
import { Suspense } from "react"
import { Download } from "lucide-react"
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
import { MEMBER_STATUSES } from "@/lib/permissions"
import { requireAdmin } from "@/lib/server/admin-auth"
import { ListParams, listMembers, listParams } from "@/lib/server/admin-data"

const PATH = "/admin/members"

async function Rows({ params }: { params: ListParams }) {
  const { rows, total } = await listMembers(params)
  return (
    <>
      <Table
        head={["Nama", "Kontak", "Minat", "Budget", "Status", "Daftar"]}
        empty="Belum ada member yang cocok."
        count={rows.length}
      >
        {rows.map((m) => (
          <tr key={m.id} className="hover:bg-cream-100">
            <td>
              <Link href={`${PATH}/${m.id}`} className="text-gold-deep font-bold underline-offset-2 hover:underline">
                {m.nama}
              </Link>
              <div className="text-ink-500 text-xs">{m.kota}</div>
            </td>
            <td className="whitespace-nowrap">
              {m.wa}
              <div className="text-ink-500 text-xs">{m.email}</div>
            </td>
            <td>{m.produk}</td>
            <td className="whitespace-nowrap">{m.budget}</td>
            <td>
              <Badge>{m.follow_up}</Badge>
            </td>
            <td className="text-ink-500 whitespace-nowrap">{date(m.created_at)}</td>
          </tr>
        ))}
      </Table>
      <Pagination path={PATH} params={params} total={total} />
    </>
  )
}

export default async function MembersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const admin = await requireAdmin("members.view")
  const params = listParams(await searchParams, MEMBER_STATUSES)
  return (
    <>
      <PageHeader title="Member" intro="Semua pendaftar Brand Club.">
        {admin.permissions.has("members.export") && (
          <a href={`${PATH}/export`} className={btnGhost}>
            <Download className="size-4" aria-hidden />
            Ekspor CSV
          </a>
        )}
      </PageHeader>
      <Filters path={PATH} params={params} placeholder="Nama, email, nomor, atau kota" options={MEMBER_STATUSES} />
      <Suspense key={JSON.stringify(params)} fallback={<Skeleton />}>
        <Rows params={params} />
      </Suspense>
    </>
  )
}
