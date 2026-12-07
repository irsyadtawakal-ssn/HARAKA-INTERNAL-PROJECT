import { ActionForm, SubmitButton } from "@/components/admin/forms"
import { PageHeader, btn, card } from "@/components/admin/ui"
import { PERMISSION_GROUPS } from "@/lib/permissions"
import { canEditRole, visibleRoles } from "@/lib/server/access"
import { requireAdmin } from "@/lib/server/admin-auth"
import { updateRoleAction } from "../../actions"

export default async function RolesPage() {
  const admin = await requireAdmin("roles.view")
  const roles = await visibleRoles(admin)
  const canManage = admin.permissions.has("roles.manage")

  return (
    <>
      <PageHeader title="Role & izin" intro="Centang izin yang boleh dipakai tiap role." />
      <div className="grid items-start gap-3 lg:grid-cols-2">
        {roles.map((role) => {
          const god = role.key === "godadmin"
          const editable = canManage && canEditRole(admin, role)
          return (
            <div key={role.id} className={`${card} p-5 font-sans`}>
              <div className="mb-3 flex items-baseline justify-between gap-2">
                <h2 className="text-ink-900 text-lg font-extrabold">{role.name}</h2>
                <span className="text-ink-500 text-xs">{role.user_count} user</span>
              </div>
              {god ? (
                <p className="text-ink-500 text-sm">
                  Selalu punya semua izin dan hanya terlihat oleh godadmin.
                </p>
              ) : (
                <ActionForm action={updateRoleAction} className="flex flex-col gap-4">
                  <input type="hidden" name="roleId" value={role.id} />
                  {PERMISSION_GROUPS.map(({ group, items }) => (
                    <fieldset key={group} disabled={!editable}>
                      <legend className="text-gold-deep mb-1 text-xs font-extrabold tracking-wide uppercase">
                        {group}
                      </legend>
                      {items.map(([key, label]) => (
                        <label key={key} className="text-ink-900 flex min-h-8 items-center gap-2.5 text-sm">
                          <input
                            type="checkbox"
                            name="permissions"
                            value={key}
                            defaultChecked={role.permissions.includes(key)}
                            className="accent-gold-deep size-4"
                          />
                          {label}
                        </label>
                      ))}
                    </fieldset>
                  ))}
                  {editable ? (
                    <SubmitButton className={btn}>Simpan izin</SubmitButton>
                  ) : (
                    <p className="text-ink-500 text-xs">
                      {role.id === admin.roleId
                        ? "Izin role sendiri tidak bisa diubah."
                        : "Hanya bisa dilihat."}
                    </p>
                  )}
                </ActionForm>
              )}
            </div>
          )
        })}
      </div>
    </>
  )
}
