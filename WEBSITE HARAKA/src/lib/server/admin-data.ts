import { REQUEST_KINDS } from "@/lib/permissions"
import { db, likeTerm } from "./db"

export const PAGE_SIZE = 20
export const PAGE_SIZES = [20, 50, 100]

export type ListParams = { page: number; q: string; filter: string; size: number }

type Search = Record<string, string | string[] | undefined>

/** Parameter URL juga input dari luar: dipotong, dibatasi, dan filter harus ada di daftar. */
export function listParams(search: Search, filters: readonly string[] = []): ListParams {
  const one = (key: string) => {
    const v = search[key]
    return typeof v === "string" ? v : ""
  }
  const page = Number.parseInt(one("page"), 10)
  return {
    page: page > 0 && page <= 100_000 ? page : 1,
    q: one("q").replace(/\0/g, "").trim().slice(0, 60),
    filter: filters.includes(one("filter")) ? one("filter") : "",
    size: PAGE_SIZES.includes(Number(one("size"))) ? Number(one("size")) : PAGE_SIZE,
  }
}

const offset = (page: number, size = PAGE_SIZE) => (page - 1) * size
const total = (rows: readonly { total?: number }[]) => rows[0]?.total ?? 0

export type MemberRow = {
  id: number
  nama: string
  email: string
  wa: string
  kota: string
  produk: string
  budget: string
  follow_up: string
  created_at: Date
  total: number
}

export async function listMembers({ page, q, filter, size }: ListParams) {
  const sql = db()
  const term = likeTerm(q)
  const rows = await sql<MemberRow[]>`
    SELECT id, nama, email, wa, kota, produk, budget, follow_up, created_at, count(*) OVER()::int AS total
    FROM members
    WHERE true
    ${q ? sql`AND (nama ILIKE ${term} OR email ILIKE ${term} OR wa ILIKE ${term} OR kota ILIKE ${term})` : sql``}
    ${filter ? sql`AND follow_up = ${filter}` : sql``}
    ORDER BY created_at DESC, id DESC
    LIMIT ${size} OFFSET ${offset(page, size)}`
  return { rows, total: total(rows) }
}

export function exportMembers() {
  return db()`
    SELECT created_at, nama, email, wa, kota, produk, budget, status, follow_up, sumber, konten, ref, cs_note
    FROM members ORDER BY created_at DESC, id DESC LIMIT 20000`
}

export async function memberDetail(memberId: number, orderPage = 1, activityPage = 1) {
  const sql = db()
  const [member] = await sql`
    SELECT id, nama, email, wa, kota, produk, budget, status, sumber, konten, ref, follow_up, cs_note,
           created_at, last_login_at
    FROM members WHERE id = ${memberId}`
  if (!member) return null
  const [orders, activities] = await Promise.all([
    sql`SELECT id, kode, items, total, status, created_at, count(*) OVER()::int AS all_rows
        FROM sample_orders WHERE member_id = ${memberId}
        ORDER BY created_at DESC, id DESC LIMIT ${PAGE_SIZE} OFFSET ${offset(orderPage)}`,
    sql`SELECT id, jenis, detail, status, created_at, count(*) OVER()::int AS all_rows
        FROM activities WHERE member_id = ${memberId}
        ORDER BY created_at DESC, id DESC LIMIT ${PAGE_SIZE} OFFSET ${offset(activityPage)}`,
  ])
  return { member, orders, activities }
}

export type OrderRow = {
  id: number
  kode: string
  items: string
  qty: number
  total_rp: number
  alamat: string
  catatan: string
  status: string
  created_at: Date
  member_id: number
  nama: string
  wa: string
  total: number
}

export async function listOrders({ page, q, filter, size }: ListParams) {
  const sql = db()
  const term = likeTerm(q)
  const rows = await sql<OrderRow[]>`
    SELECT o.id, o.kode, o.items, o.qty, o.total::float8 AS total_rp, o.alamat, o.catatan, o.status,
           o.created_at, m.id AS member_id, m.nama, m.wa, count(*) OVER()::int AS total
    FROM sample_orders o JOIN members m ON m.id = o.member_id
    WHERE true
    ${q ? sql`AND (o.kode ILIKE ${term} OR m.nama ILIKE ${term} OR m.wa ILIKE ${term})` : sql``}
    ${filter ? sql`AND o.status = ${filter}` : sql``}
    ORDER BY o.created_at DESC, o.id DESC
    LIMIT ${size} OFFSET ${offset(page, size)}`
  return { rows, total: total(rows) }
}

export type ActivityRow = {
  id: number
  jenis: string
  detail: string
  answer: string
  status: string
  created_at: Date
  member_id: number
  nama: string
  wa: string
  total: number
}

async function listActivities(kinds: string[], { page, q, size }: ListParams, status: string) {
  const sql = db()
  const term = likeTerm(q)
  const rows = await sql<ActivityRow[]>`
    SELECT a.id, a.jenis, a.detail, a.answer, a.status, a.created_at,
           m.id AS member_id, m.nama, m.wa, count(*) OVER()::int AS total
    FROM activities a JOIN members m ON m.id = a.member_id
    WHERE a.jenis IN ${sql(kinds)}
    ${q ? sql`AND (m.nama ILIKE ${term} OR m.wa ILIKE ${term} OR a.detail ILIKE ${term})` : sql``}
    ${status ? sql`AND a.status = ${status}` : sql``}
    ORDER BY a.created_at DESC, a.id DESC
    LIMIT ${size} OFFSET ${offset(page, size)}`
  return { rows, total: total(rows) }
}

export const listRequests = (params: ListParams) =>
  listActivities([...REQUEST_KINDS], params, params.filter)

export const listQuestions = (params: ListParams) =>
  listActivities(["Pertanyaan AI"], params, "")

export async function listAudit({ page, size }: ListParams, isGod: boolean) {
  const rows = await db()<
    { id: number; actor: string; action: string; target: string; ip: string; created_at: Date; total: number }[]
  >`
    SELECT id, actor, action, target, ip, created_at, count(*) OVER()::int AS total
    FROM audit_logs
    WHERE ${isGod} OR NOT hidden
    ORDER BY id DESC
    LIMIT ${size} OFFSET ${offset(page, size)}`
  return { rows, total: total(rows) }
}

export async function summary() {
  const sql = db()
  const [[counts], daily, latest] = await Promise.all([
    sql`
      SELECT
        (SELECT count(*)::int FROM members) AS members,
        (SELECT count(*)::int FROM members WHERE created_at > now() - interval '7 days') AS members_week,
        (SELECT count(*)::int FROM sample_orders WHERE status = 'baru') AS new_orders,
        (SELECT coalesce(sum(total), 0)::float8 FROM sample_orders WHERE status <> 'batal') AS order_value,
        (SELECT count(*)::int FROM activities
          WHERE status = 'baru' AND jenis IN ${sql([...REQUEST_KINDS])}) AS open_requests`,
    sql<{ day: string; n: number }[]>`
      WITH days AS (
        SELECT generate_series(
          (now() AT TIME ZONE 'Asia/Jakarta')::date - 13,
          (now() AT TIME ZONE 'Asia/Jakarta')::date, interval '1 day')::date AS day)
      SELECT to_char(d.day, 'DD/MM') AS day, count(m.id)::int AS n
      FROM days d
      LEFT JOIN members m
        ON m.created_at >= (d.day::timestamp AT TIME ZONE 'Asia/Jakarta')
       AND m.created_at < ((d.day + 1)::timestamp AT TIME ZONE 'Asia/Jakarta')
      GROUP BY d.day ORDER BY d.day`,
    sql<{ id: number; nama: string; kota: string; produk: string; created_at: Date }[]>`
      SELECT id, nama, kota, produk, created_at FROM members ORDER BY created_at DESC, id DESC LIMIT 6`,
  ])
  return { counts, daily, latest }
}
