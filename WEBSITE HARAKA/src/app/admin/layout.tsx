import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
}

// Semua halaman admin dirender per permintaan: datanya privat dan CSP butuh nonce baru.
export const dynamic = "force-dynamic"

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children
}
