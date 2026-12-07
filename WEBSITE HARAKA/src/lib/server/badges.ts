import { REQUEST_KINDS } from "@/lib/permissions"
import type { Admin } from "./admin-auth"
import { db } from "./db"

export type Badges = { orders: number; requests: number }

/**
 * Jumlah yang belum ditangani, untuk angka di sidebar. Memakai index status dan berhenti di 100
 * (tampilan paling banyak "99+"), jadi tetap ringan walau data banyak. Role tanpa izin melihat
 * bagian itu selalu mendapat 0.
 */
export async function badgeCounts(admin: Pick<Admin, "permissions">): Promise<Badges> {
  const sql = db()
  const [row] = await sql<Badges[]>`
    SELECT
      ${
        admin.permissions.has("orders.view")
          ? sql`(SELECT count(*)::int FROM (
              SELECT 1 FROM sample_orders WHERE status = 'baru' LIMIT 100) o)`
          : sql`0`
      } AS orders,
      ${
        admin.permissions.has("requests.view")
          ? sql`(SELECT count(*)::int FROM (
              SELECT 1 FROM activities WHERE status = 'baru' AND jenis IN ${sql([...REQUEST_KINDS])}
              LIMIT 100) a)`
          : sql`0`
      } AS requests`
  return row
}
