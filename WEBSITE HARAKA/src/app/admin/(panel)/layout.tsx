import { AdminShell, NavItem } from "@/components/admin/shell"
import { Permission } from "@/lib/permissions"
import { requireAdmin } from "@/lib/server/admin-auth"
import { badgeCounts } from "@/lib/server/badges"
import { logoutAction } from "../actions"

const NAV: (NavItem & { permission: Permission })[] = [
  { href: "/admin", label: "Ringkasan", icon: "home", permission: "dashboard.view" },
  { href: "/admin/members", label: "Member", icon: "members", permission: "members.view" },
  { href: "/admin/orders", label: "Pesanan sampel", icon: "orders", badge: "orders", permission: "orders.view" },
  { href: "/admin/requests", label: "Permintaan", icon: "requests", badge: "requests", permission: "requests.view" },
  { href: "/admin/questions", label: "Tanya Pakar", icon: "questions", permission: "questions.view" },
  { href: "/admin/users", label: "User", icon: "users", permission: "users.view" },
  { href: "/admin/roles", label: "Role & izin", icon: "roles", permission: "roles.view" },
  { href: "/admin/audit", label: "Log aktivitas", icon: "audit", permission: "audit.view" },
]

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin()
  const nav: NavItem[] = NAV.filter((item) => admin.permissions.has(item.permission)).map(
    ({ permission: _permission, ...item }) => item,
  )
  // Di luar sistem izin: hanya godadmin, tidak bisa diberikan ke role lain.
  if (admin.isGod) nav.push({ href: "/admin/settings", label: "Pengaturan API", icon: "settings" })
  return (
    <AdminShell
      nav={nav}
      badges={await badgeCounts(admin)}
      user={{ name: admin.name, role: admin.roleName }}
      logout={logoutAction}
    >
      {children}
    </AdminShell>
  )
}
