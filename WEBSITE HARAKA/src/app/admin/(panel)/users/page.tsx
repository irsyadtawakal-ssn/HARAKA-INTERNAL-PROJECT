import { Badge, Filters, PageHeader, Pagination, card, date } from "@/components/admin/ui"
import { CreateUserModal, EditUserModal } from "@/components/admin/user-modals"
import { canAssignRole, listUsers, visibleRoles } from "@/lib/server/access"
import { requireAdmin } from "@/lib/server/admin-auth"
import { listParams } from "@/lib/server/admin-data"

const PATH = "/admin/users"

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const admin = await requireAdmin("users.view")
  const params = listParams(await searchParams)
  const [{ rows: users, total }, roles] = await Promise.all([
    listUsers(admin, params),
    visibleRoles(admin),
  ])
  const canManage = admin.permissions.has("users.manage")
  // Ke browser hanya dikirim id dan nama role yang boleh diberikan.
  const assignable = roles.filter((r) => canAssignRole(admin, r)).map(({ id, name }) => ({ id, name }))

  return (
    <>
      <PageHeader title="User dashboard" intro="Akun staf. Terpisah dari akun member.">
        {canManage && <CreateUserModal roles={assignable} />}
      </PageHeader>

      <Filters path={PATH} params={params} placeholder="Nama atau username" />

      <ul className={`${card} divide-border divide-y font-sans`}>
        {users.length === 0 && (
          <li className="text-ink-500 p-10 text-center text-sm">Tidak ada akun yang cocok.</li>
        )}
        {users.map((u) => {
          const editable = canManage && u.id !== admin.id && assignable.some((r) => r.id === u.role_id)
          return (
            <li key={u.id} className="flex flex-wrap items-center gap-3 px-5 py-4">
              <span
                aria-hidden
                className="bg-gold-pale text-gold-deep grid size-10 shrink-0 place-items-center rounded-full text-sm font-extrabold uppercase"
              >
                {u.name.slice(0, 1)}
              </span>
              <div className="min-w-0 flex-1">
                <b className="text-ink-900">{u.name}</b>
                <span className="text-ink-500 text-sm"> @{u.username}</span>
                <div className="text-ink-500 text-xs">
                  {u.role_name} · terakhir masuk {date(u.last_login_at)}
                </div>
              </div>
              <Badge>{u.active ? "aktif" : "nonaktif"}</Badge>
              {editable && (
                <EditUserModal
                  user={{ id: u.id, name: u.name, role_id: u.role_id, active: u.active }}
                  username={u.username}
                  roles={assignable}
                />
              )}
            </li>
          )
        })}
      </ul>
      <Pagination path={PATH} params={params} total={total} />
    </>
  )
}
