export const PERMISSION_GROUPS = [
  { group: "Ringkasan", items: [["dashboard.view", "Lihat ringkasan"]] },
  {
    group: "Member",
    items: [
      ["members.view", "Lihat member"],
      ["members.edit", "Ubah status, catatan, dan reset password"],
      ["members.export", "Ekspor data member (CSV)"],
    ],
  },
  {
    group: "Pesanan sampel",
    items: [
      ["orders.view", "Lihat pesanan"],
      ["orders.update", "Ubah status pesanan"],
    ],
  },
  {
    group: "Permintaan",
    items: [
      ["requests.view", "Lihat permintaan telepon, ketemu, dan analisa"],
      ["requests.update", "Tandai sudah ditangani"],
    ],
  },
  { group: "Tanya Pakar", items: [["questions.view", "Lihat pertanyaan member"]] },
  {
    group: "User dashboard",
    items: [
      ["users.view", "Lihat user"],
      ["users.manage", "Tambah, ubah, dan nonaktifkan user"],
    ],
  },
  {
    group: "Role",
    items: [
      ["roles.view", "Lihat role"],
      ["roles.manage", "Atur izin role"],
    ],
  },
  { group: "Log", items: [["audit.view", "Lihat log aktivitas"]] },
] as const

export type Permission = (typeof PERMISSION_GROUPS)[number]["items"][number][0]

export const ALL_PERMISSIONS: Permission[] = PERMISSION_GROUPS.flatMap((g) =>
  g.items.map((item) => item[0] as Permission),
)

export const DEFAULT_ROLE_PERMISSIONS: Record<"owner" | "admin", Permission[]> = {
  owner: ALL_PERMISSIONS,
  admin: [
    "dashboard.view",
    "members.view",
    "members.edit",
    "orders.view",
    "orders.update",
    "requests.view",
    "requests.update",
    "questions.view",
  ],
}

export const MEMBER_STATUSES = ["baru", "dihubungi", "prospek", "deal", "batal"] as const
export const ORDER_STATUSES = [
  "baru",
  "menunggu bayar",
  "diproses",
  "dikirim",
  "selesai",
  "batal",
] as const
export const REQUEST_STATUSES = ["baru", "selesai"] as const
export const REQUEST_KINDS = ["Minta ditelepon", "Ajak ketemu", "Minta analisa"] as const
