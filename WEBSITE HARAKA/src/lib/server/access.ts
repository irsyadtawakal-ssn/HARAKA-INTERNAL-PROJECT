import { Permission } from "@/lib/permissions"
import { db } from "./db"
import type { Admin } from "./admin-auth"

export type RoleRow = {
  id: number
  key: string
  name: string
  hidden: boolean
  permissions: Permission[]
  user_count: number
}

/** Role tersembunyi (godadmin) disaring di SQL, jadi tidak pernah sampai ke browser role lain. */
export function visibleRoles(admin: Admin) {
  return db()<RoleRow[]>`
    SELECT r.id, r.key, r.name, r.hidden,
           ARRAY(SELECT permission FROM role_permissions WHERE role_id = r.id) AS permissions,
           (SELECT count(*)::int FROM admin_users u WHERE u.role_id = r.id) AS user_count
    FROM roles r
    WHERE ${admin.isGod} OR NOT r.hidden
    ORDER BY r.id`
}

/** Tidak boleh memberi atau mengelola izin yang tidak dimiliki sendiri (cegah naik pangkat). */
export const withinOwnPower = (admin: Admin, permissions: Permission[]) =>
  admin.isGod || permissions.every((p) => admin.permissions.has(p))

export const canAssignRole = (admin: Admin, role: RoleRow) =>
  (admin.isGod || !role.hidden) && withinOwnPower(admin, role.permissions)

export const canEditRole = (admin: Admin, role: RoleRow) =>
  role.key !== "godadmin" && role.id !== admin.roleId && canAssignRole(admin, role)

export type UserRow = {
  id: number
  username: string
  name: string
  active: boolean
  role_id: number
  role_name: string
  last_login_at: Date | null
}

export function visibleUsers(admin: Admin) {
  return db()<UserRow[]>`
    SELECT u.id, u.username, u.name, u.active, u.role_id, r.name AS role_name, u.last_login_at
    FROM admin_users u JOIN roles r ON r.id = u.role_id
    WHERE ${admin.isGod} OR NOT r.hidden
    ORDER BY u.id
    LIMIT 200`
}

/** Mengambil user yang boleh dikelola; null jika tidak ada, tersembunyi, diri sendiri, atau lebih tinggi. */
export async function manageableUser(admin: Admin, userId: number) {
  if (userId === admin.id) return null
  const [user] = await visibleUsers(admin).then((list) => list.filter((u) => u.id === userId))
  if (!user) return null
  const role = (await visibleRoles(admin)).find((r) => r.id === user.role_id)
  return role && canAssignRole(admin, role) ? user : null
}
