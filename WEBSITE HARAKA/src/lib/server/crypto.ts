import { createHash, randomBytes, randomInt } from "node:crypto"
import { hash, verify } from "@node-rs/argon2"

// argon2id (bawaan pustaka) dengan parameter anjuran OWASP.
const OPTIONS = { memoryCost: 19_456, timeCost: 2, parallelism: 1 }

export const hashSecret = (secret: string) => hash(secret, OPTIONS)

let dummy: Promise<string> | undefined

/**
 * Selalu menjalankan verifikasi, juga saat akun tidak ada, supaya lama respons tidak membocorkan
 * apakah sebuah username atau nomor terdaftar.
 */
export async function verifySecret(stored: string | undefined, secret: string) {
  dummy ??= hashSecret("tidak-pernah-cocok")
  try {
    const ok = await verify(stored ?? (await dummy), secret)
    return Boolean(stored) && ok
  } catch {
    return false
  }
}

export const newToken = () => randomBytes(32).toString("base64url")
export const tokenHash = (token: string) => createHash("sha256").update(token).digest("hex")

export function temporaryPassword() {
  return randomBytes(12).toString("base64url")
}

// Tanpa karakter yang mudah tertukar (0/O, 1/l/I) karena disalin dari email.
const LETTERS = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ"
const DIGITS = "23456789"

export function memberPassword() {
  const pick = (set: string) => set[randomInt(set.length)]
  const body = Array.from({ length: 8 }, () => pick(LETTERS + DIGITS)).join("")
  return pick(LETTERS) + body + pick(DIGITS)
}
