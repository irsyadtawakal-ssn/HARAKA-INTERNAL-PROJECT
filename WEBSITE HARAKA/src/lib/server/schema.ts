import { ALL_PERMISSIONS, DEFAULT_ROLE_PERMISSIONS } from "@/lib/permissions"
import { db } from "./db"
import { hashSecret } from "./crypto"

// Skema bersifat idempoten: aman dijalankan setiap kali server menyala.
const SCHEMA = `
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE IF NOT EXISTS roles (
  id serial PRIMARY KEY,
  key text NOT NULL UNIQUE,
  name text NOT NULL,
  hidden boolean NOT NULL DEFAULT false
);
CREATE TABLE IF NOT EXISTS role_permissions (
  role_id integer NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  permission text NOT NULL,
  PRIMARY KEY (role_id, permission)
);

CREATE TABLE IF NOT EXISTS admin_users (
  id serial PRIMARY KEY,
  username text NOT NULL UNIQUE,
  name text NOT NULL,
  password_hash text NOT NULL,
  role_id integer NOT NULL REFERENCES roles(id),
  active boolean NOT NULL DEFAULT true,
  must_change_password boolean NOT NULL DEFAULT true,
  failed_attempts integer NOT NULL DEFAULT 0,
  locked_until timestamptz,
  last_login_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS admin_sessions (
  token_hash text PRIMARY KEY,
  user_id integer NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS admin_sessions_user ON admin_sessions (user_id);

CREATE TABLE IF NOT EXISTS audit_logs (
  id serial PRIMARY KEY,
  user_id integer REFERENCES admin_users(id) ON DELETE SET NULL,
  actor text NOT NULL,
  action text NOT NULL,
  target text NOT NULL DEFAULT '',
  ip text NOT NULL DEFAULT '',
  hidden boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS members (
  id serial PRIMARY KEY,
  email text NOT NULL UNIQUE,
  wa text NOT NULL,
  nama text NOT NULL,
  kota text NOT NULL DEFAULT '',
  produk text NOT NULL DEFAULT '',
  budget text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT '',
  password_hash text NOT NULL,
  sumber text NOT NULL DEFAULT '',
  konten text NOT NULL DEFAULT '',
  ref text NOT NULL DEFAULT '',
  follow_up text NOT NULL DEFAULT 'baru',
  cs_note text NOT NULL DEFAULT '',
  failed_attempts integer NOT NULL DEFAULT 0,
  locked_until timestamptz,
  last_login_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS members_created ON members (created_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS members_follow_up ON members (follow_up, created_at DESC);
CREATE INDEX IF NOT EXISTS members_nama_trgm ON members USING gin (nama gin_trgm_ops);
CREATE INDEX IF NOT EXISTS members_wa_trgm ON members USING gin (wa gin_trgm_ops);
CREATE INDEX IF NOT EXISTS members_email_trgm ON members USING gin (email gin_trgm_ops);

CREATE TABLE IF NOT EXISTS password_resets (
  token_hash text PRIMARY KEY,
  member_id integer NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS password_resets_member ON password_resets (member_id);

CREATE TABLE IF NOT EXISTS settings (
  key text PRIMARY KEY,
  value text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS members_kota_trgm ON members USING gin (kota gin_trgm_ops);

CREATE TABLE IF NOT EXISTS member_sessions (
  token_hash text PRIMARY KEY,
  member_id integer NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS member_sessions_member ON member_sessions (member_id);

CREATE SEQUENCE IF NOT EXISTS sample_kode_seq START 100001;
CREATE TABLE IF NOT EXISTS sample_orders (
  id serial PRIMARY KEY,
  member_id integer NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  kode text NOT NULL UNIQUE,
  items text NOT NULL,
  qty integer NOT NULL,
  total bigint NOT NULL,
  alamat text NOT NULL,
  catatan text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'baru',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS sample_orders_created ON sample_orders (created_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS sample_orders_status ON sample_orders (status, created_at DESC);
CREATE INDEX IF NOT EXISTS sample_orders_member ON sample_orders (member_id);

CREATE TABLE IF NOT EXISTS activities (
  id serial PRIMARY KEY,
  member_id integer NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  jenis text NOT NULL,
  detail text NOT NULL DEFAULT '',
  answer text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'baru',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS activities_kind ON activities (jenis, created_at DESC);
CREATE INDEX IF NOT EXISTS activities_status ON activities (status, jenis, created_at DESC);
CREATE INDEX IF NOT EXISTS activities_member ON activities (member_id, created_at DESC);
`

const ROLES = [
  { key: "godadmin", name: "Godadmin", hidden: true },
  { key: "owner", name: "Owner", hidden: false },
  { key: "admin", name: "Admin", hidden: false },
] as const

export async function migrate() {
  const sql = db()
  await sql.begin(async (tx) => {
    // Cegah dua proses menjalankan migrasi bersamaan.
    await tx`SELECT pg_advisory_xact_lock(727001)`
    await tx.unsafe(SCHEMA)

    for (const role of ROLES) {
      const [created] = await tx`
        INSERT INTO roles (key, name, hidden) VALUES (${role.key}, ${role.name}, ${role.hidden})
        ON CONFLICT (key) DO NOTHING RETURNING id`
      // Izin bawaan hanya diisi saat role pertama kali dibuat, supaya ceklis yang sudah diubah
      // tidak tertimpa. Godadmin selalu punya semua izin, jadi tidak disimpan.
      if (!created || role.key === "godadmin") continue
      for (const permission of DEFAULT_ROLE_PERMISSIONS[role.key]) {
        if (ALL_PERMISSIONS.includes(permission)) {
          await tx`INSERT INTO role_permissions (role_id, permission) VALUES (${created.id}, ${permission})`
        }
      }
    }

    // Akun pertama: dibuat sekali dari variabel environment, wajib ganti password saat login.
    const username = process.env.BOOTSTRAP_ADMIN_USER?.trim().toLowerCase()
    const password = process.env.BOOTSTRAP_ADMIN_PASSWORD
    if (!username || !password) return
    const [existing] = await tx`
      SELECT 1 FROM admin_users u JOIN roles r ON r.id = u.role_id WHERE r.key = 'godadmin' LIMIT 1`
    if (existing) return
    await tx`
      INSERT INTO admin_users (username, name, password_hash, role_id)
      SELECT ${username}, 'Godadmin', ${await hashSecret(password)}, id FROM roles WHERE key = 'godadmin'`
  })

  await sql`DELETE FROM admin_sessions WHERE expires_at < now()`
  await sql`DELETE FROM member_sessions WHERE expires_at < now()`
  await sql`DELETE FROM password_resets WHERE expires_at < now()`
}
