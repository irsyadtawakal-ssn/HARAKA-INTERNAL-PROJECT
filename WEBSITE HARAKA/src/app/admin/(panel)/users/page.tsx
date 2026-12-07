import { ActionForm, SubmitButton } from "@/components/admin/forms"
import { Badge, PageHeader, btn, btnGhost, card, date, input } from "@/components/admin/ui"
import { canAssignRole, visibleRoles, visibleUsers } from "@/lib/server/access"
import { requireAdmin } from "@/lib/server/admin-auth"
import { createUserAction, resetUserPasswordAction, updateUserAction } from "../../actions"

export default async function UsersPage() {
  const admin = await requireAdmin("users.view")
  const [users, roles] = await Promise.all([visibleUsers(admin), visibleRoles(admin)])
  const assignable = roles.filter((r) => canAssignRole(admin, r))
  const canManage = admin.permissions.has("users.manage")

  return (
    <>
      <PageHeader title="User dashboard" intro="Akun staf. Terpisah dari akun member." />

      {canManage && (
        <details className={`${card} mb-3 p-5`}>
          <summary className="text-gold-deep cursor-pointer font-sans text-sm font-extrabold">
            + Tambah user
          </summary>
          <ActionForm action={createUserAction} className="mt-4 flex flex-wrap gap-2">
            <input name="name" placeholder="Nama" required maxLength={60} aria-label="Nama" className={input} />
            <input
              name="username"
              placeholder="Username"
              required
              maxLength={32}
              aria-label="Username"
              autoComplete="off"
              className={input}
            />
            <select
              key={assignable.at(-1)?.id}
              name="roleId"
              defaultValue={assignable.at(-1)?.id}
              aria-label="Role"
              className={input}
            >
              {assignable.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
            <SubmitButton className={btn}>Buat user</SubmitButton>
          </ActionForm>
        </details>
      )}

      <div className="flex flex-col gap-3">
        {users.map((u) => {
          const editable = canManage && u.id !== admin.id && assignable.some((r) => r.id === u.role_id)
          return (
            <div key={u.id} className={`${card} p-5 font-sans`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <b className="text-ink-900">{u.name}</b>
                  <span className="text-ink-500 text-sm"> @{u.username}</span>
                  <div className="text-ink-500 text-xs">
                    {u.role_name} · terakhir masuk {date(u.last_login_at)}
                  </div>
                </div>
                <Badge>{u.active ? "aktif" : "nonaktif"}</Badge>
              </div>
              {editable && (
                <div className="border-border mt-4 flex flex-col gap-2 border-t pt-4">
                  <ActionForm action={updateUserAction} className="flex flex-wrap gap-2">
                    <input type="hidden" name="userId" value={u.id} />
                    <input name="name" defaultValue={u.name} required maxLength={60} aria-label="Nama" className={input} />
                    <select name="roleId" defaultValue={u.role_id} aria-label="Role" className={input}>
                      {assignable.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                    <select name="active" defaultValue={u.active ? "1" : "0"} aria-label="Status" className={input}>
                      <option value="1">Aktif</option>
                      <option value="0">Nonaktif</option>
                    </select>
                    <SubmitButton className={btn}>Simpan</SubmitButton>
                  </ActionForm>
                  <ActionForm action={resetUserPasswordAction} className="flex flex-wrap gap-2">
                    <input type="hidden" name="userId" value={u.id} />
                    <SubmitButton className={btnGhost}>Reset password</SubmitButton>
                  </ActionForm>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </>
  )
}
