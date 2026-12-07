import { FacebookPixel } from "@/components/analytics/facebook-pixel"
import { Footer } from "@/components/layout/footer"
import { Navbar } from "@/components/layout/navbar"
import { ScrollProgress } from "@/components/ui/scroll-progress"

// Kerangka halaman publik. Dashboard admin sengaja di luar sini supaya tidak memuat pixel iklan.
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <FacebookPixel />
      <ScrollProgress />
      <Navbar />
      {children}
      <Footer />
    </>
  )
}