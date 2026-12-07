import { currentAdmin } from "@/lib/server/admin-auth"
import { badgeCounts } from "@/lib/server/badges"

const headers = { "Cache-Control": "no-store" }

/** Dicek berkala oleh sidebar supaya pesanan/permintaan baru ketahuan tanpa memuat ulang. */
export async function GET() {
  // passive: pengecekan otomatis tidak boleh memperpanjang sesi yang sedang ditinggal.
  const admin = await currentAdmin(true)
  if (!admin || admin.mustChangePassword) {
    return Response.json({ error: "unauthorized" }, { status: 401, headers })
  }
  return Response.json(await badgeCounts(admin), { headers })
}
