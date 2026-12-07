import nodemailer from "nodemailer"
import { getSettings } from "./settings"

// Alamat situs untuk link di email diambil dari env, bukan dari header Host kiriman pengunjung
// (header itu bisa dipalsukan untuk mengarahkan link reset ke situs penyerang).
export const siteUrl = () => (process.env.APP_URL || "https://harakaerfi.com").replace(/\/$/, "")

const oneLine = (text: string) => text.replace(/[\r\n]+/g, " ").slice(0, 100)

/** Mengirim email teks. Mengembalikan pesan kesalahan, atau null jika terkirim. */
export async function sendMail(to: string, subject: string, text: string): Promise<string | null> {
  const s = await getSettings()
  if (!s.smtp_host || !s.smtp_from_email) return "SMTP belum diatur."
  try {
    const transport = nodemailer.createTransport({
      host: s.smtp_host,
      port: Number(s.smtp_port) || 587,
      secure: s.smtp_security === "ssl",
      requireTLS: s.smtp_security === "starttls",
      auth: s.smtp_user ? { user: s.smtp_user, pass: s.smtp_password } : undefined,
      connectionTimeout: 8_000,
      greetingTimeout: 8_000,
      socketTimeout: 12_000,
    })
    await transport.sendMail({
      from: { name: oneLine(s.smtp_from_name || "Haraka Brand Club"), address: s.smtp_from_email },
      to,
      subject: oneLine(subject),
      text,
    })
    return null
  } catch (error) {
    const message = (error as Error).message
    console.error("[mail] gagal:", message)
    return message.slice(0, 200)
  }
}

export const welcomeMail = (name: string, email: string, password: string) =>
  [
    `Halo ${oneLine(name)},`,
    "",
    "Pendaftaran Haraka Brand Club berhasil. Ini data login kamu:",
    "",
    `Email    : ${email}`,
    `Password : ${password}`,
    "",
    `Masuk di: ${siteUrl()}/club?masuk=1`,
    "",
    "Setelah masuk, sebaiknya ganti password di bagian Akun saya.",
    "Jangan teruskan email ini ke siapa pun.",
  ].join("\n")

export const resetMail = (name: string, link: string) =>
  [
    `Halo ${oneLine(name)},`,
    "",
    "Ada permintaan ganti password Haraka Brand Club. Buka link ini untuk membuat password baru:",
    link,
    "",
    "Link berlaku 30 menit dan hanya bisa dipakai sekali.",
    "Kalau bukan kamu yang minta, abaikan email ini. Password kamu tidak berubah.",
  ].join("\n")
