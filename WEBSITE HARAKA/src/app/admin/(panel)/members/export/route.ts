import { audit, requireAdmin } from "@/lib/server/admin-auth"
import { exportMembers } from "@/lib/server/admin-data"

/** Sel yang diawali = + - @ bisa dijalankan Excel sebagai rumus, jadi diberi apostrof. */
function cell(value: unknown) {
  const raw = value instanceof Date ? value.toISOString() : String(value ?? "")
  const safe = /^[=+\-@0\t\r]/.test(raw) ? `'${raw}` : raw
  return `"${safe.replace(/"/g, '""')}"`
}

export async function GET() {
  const admin = await requireAdmin("members.export")
  const rows = await exportMembers()
  const columns = rows.columns.map((c) => c.name)
  const lines = [
    columns.join(","),
    ...rows.map((row) => columns.map((c) => cell(row[c])).join(",")),
  ]
  await audit(admin, "ekspor member", `${rows.length} baris`)
  return new Response("﻿" + lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="member-brand-club.csv"',
      "Cache-Control": "no-store",
    },
  })
}
