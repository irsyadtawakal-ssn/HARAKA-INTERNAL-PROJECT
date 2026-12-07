import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto"
import { db } from "./db"

// Pengaturan yang diisi godadmin dari dashboard. Nilai rahasia (password SMTP) disimpan terenkripsi
// AES-256-GCM dengan kunci APP_SECRET yang hanya ada di env server, jadi bocornya isi database saja
// tidak membuka password tersebut.

export const SETTING_KEYS = [
  "smtp_host",
  "smtp_port",
  "smtp_security",
  "smtp_user",
  "smtp_password",
  "smtp_from_name",
  "smtp_from_email",
  "sheet_url",
  "rara_url",
] as const
export type SettingKey = (typeof SETTING_KEYS)[number]
export type Settings = Record<SettingKey, string>

const SECRET_KEYS: SettingKey[] = ["smtp_password"]

function key() {
  const secret = process.env.APP_SECRET
  if (!secret || secret.length < 32) return null
  return createHash("sha256").update(secret).digest()
}

export const canStoreSecrets = () => key() !== null

function encrypt(plain: string) {
  const k = key()
  if (!k) throw new Error("APP_SECRET belum diatur")
  const iv = randomBytes(12)
  const cipher = createCipheriv("aes-256-gcm", k, iv)
  const data = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()])
  return Buffer.concat([iv, cipher.getAuthTag(), data]).toString("base64")
}

function decrypt(stored: string) {
  const k = key()
  if (!k) return ""
  try {
    const raw = Buffer.from(stored, "base64")
    const decipher = createDecipheriv("aes-256-gcm", k, raw.subarray(0, 12))
    decipher.setAuthTag(raw.subarray(12, 28))
    return Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString("utf8")
  } catch {
    return ""
  }
}

/** Nilai asli, hanya untuk dipakai server. Jangan dikirim ke browser. */
export async function getSettings(): Promise<Settings> {
  const rows = await db()<{ key: SettingKey; value: string }[]>`SELECT key, value FROM settings`
  const result = Object.fromEntries(SETTING_KEYS.map((k) => [k, ""])) as Settings
  for (const row of rows) {
    if (!SETTING_KEYS.includes(row.key)) continue
    result[row.key] = SECRET_KEYS.includes(row.key) ? decrypt(row.value) : row.value
  }
  return result
}

export async function saveSettings(values: Partial<Settings>) {
  await db().begin(async (tx) => {
    for (const [name, value] of Object.entries(values)) {
      const stored = SECRET_KEYS.includes(name as SettingKey) && value ? encrypt(value) : value
      await tx`INSERT INTO settings (key, value) VALUES (${name}, ${stored})
               ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`
    }
  })
}
