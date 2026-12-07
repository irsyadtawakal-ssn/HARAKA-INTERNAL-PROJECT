import { cookies } from "next/headers"
import { db } from "./db"
import { newToken, tokenHash } from "./crypto"

const secure = process.env.NODE_ENV === "production" && process.env.INSECURE_COOKIES !== "1"
// Awalan __Host- membuat browser menolak cookie yang tidak Secure atau ditanam subdomain lain.
export const ADMIN_COOKIE = secure ? "__Host-haraka_admin" : "haraka_admin"
export const MEMBER_COOKIE = secure ? "__Host-haraka_member" : "haraka_member"

const ADMIN_HOURS = 12
const MEMBER_DAYS = 60

async function setCookie(name: string, token: string, maxAge: number, sameSite: "lax" | "strict") {
  ;(await cookies()).set(name, token, { httpOnly: true, secure, sameSite, path: "/", maxAge })
}

async function clearCookie(name: string) {
  ;(await cookies()).set(name, "", { httpOnly: true, secure, path: "/", maxAge: 0 })
}

const readCookie = async (name: string) => (await cookies()).get(name)?.value

export async function startAdminSession(userId: number) {
  const token = newToken()
  const expires = new Date(Date.now() + ADMIN_HOURS * 3_600_000)
  await endAdminSession() // token selalu diganti saat login
  await db()`INSERT INTO admin_sessions (token_hash, user_id, expires_at)
             VALUES (${tokenHash(token)}, ${userId}, ${expires})`
  await setCookie(ADMIN_COOKIE, token, ADMIN_HOURS * 3600, "strict")
}

export async function endAdminSession() {
  const token = await readCookie(ADMIN_COOKIE)
  if (!token) return
  await db()`DELETE FROM admin_sessions WHERE token_hash = ${tokenHash(token)}`
  await clearCookie(ADMIN_COOKIE)
}

export const adminToken = () => readCookie(ADMIN_COOKIE)

export async function startMemberSession(memberId: number) {
  const token = newToken()
  const expires = new Date(Date.now() + MEMBER_DAYS * 86_400_000)
  await db()`INSERT INTO member_sessions (token_hash, member_id, expires_at)
             VALUES (${tokenHash(token)}, ${memberId}, ${expires})`
  await setCookie(MEMBER_COOKIE, token, MEMBER_DAYS * 86_400, "lax")
}

export async function endMemberSession() {
  const token = await readCookie(MEMBER_COOKIE)
  if (token) await db()`DELETE FROM member_sessions WHERE token_hash = ${tokenHash(token)}`
  await clearCookie(MEMBER_COOKIE)
}

export async function currentMemberId(): Promise<number | null> {
  const token = await readCookie(MEMBER_COOKIE)
  if (!token) return null
  const [row] = await db()<{ member_id: number }[]>`
    SELECT member_id FROM member_sessions
    WHERE token_hash = ${tokenHash(token)} AND expires_at > now()`
  return row?.member_id ?? null
}
