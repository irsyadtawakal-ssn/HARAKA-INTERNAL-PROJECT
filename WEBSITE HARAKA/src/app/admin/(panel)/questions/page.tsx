import Link from "next/link"
import { Suspense } from "react"
import { Filters, PageHeader, Pagination, Skeleton, Table, date } from "@/components/admin/ui"
import { requireAdmin } from "@/lib/server/admin-auth"
import { ListParams, listParams, listQuestions } from "@/lib/server/admin-data"

const PATH = "/admin/questions"

async function Rows({ params }: { params: ListParams }) {
  const { rows, total } = await listQuestions(params)
  return (
    <>
      <Table
        head={["Waktu", "Member", "Pertanyaan dan jawaban"]}
        empty="Belum ada pertanyaan."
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
            <td className="min-w-72">
              <b className="break-words">{r.detail}</b>
              <div className="text-ink-700 mt-1 break-words whitespace-pre-line">
                {r.answer || "Belum terjawab, perlu dihubungi."}
              </div>
            </td>
          </tr>
        ))}
      </Table>
      <Pagination path={PATH} params={params} total={total} />
    </>
  )
}

export default async function QuestionsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  await requireAdmin("questions.view")
  const params = listParams(await searchParams)
  return (
    <>
      <PageHeader title="Tanya Pakar" intro="Pertanyaan member ke Pakar Kosmetik Haraka Erfi." />
      <Filters path={PATH} params={params} placeholder="Nama, nomor, atau pertanyaan" />
      <Suspense key={JSON.stringify(params)} fallback={<Skeleton />}>
        <Rows params={params} />
      </Suspense>
    </>
  )
}
