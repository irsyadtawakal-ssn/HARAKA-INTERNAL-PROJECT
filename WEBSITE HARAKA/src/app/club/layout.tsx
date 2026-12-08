import type { Metadata } from "next"
import { FacebookPixel } from "@/components/analytics/facebook-pixel"
import { ClubApp } from "@/components/club/club-app"
import { Footer } from "@/components/layout/footer"
import { Navbar } from "@/components/layout/navbar"
import { ScrollProgress } from "@/components/ui/scroll-progress"

export const metadata: Metadata = {
  title: "Haraka Brand Club",
  description:
    "Gratis Paket Calon Juragan Skincare: ebook, analisa modal dan untung, data skincare terlaris, dan konsultasi dengan tim Haraka Erfi.",
}

// Di luar (site): tamu tetap melihat navbar dan footer situs, member melihat sidebar.
export default function ClubLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <FacebookPixel />
      <ClubApp
        guestHeader={
          <>
            <ScrollProgress />
            <Navbar />
          </>
        }
        guestFooter={<Footer />}
      >
        {children}
      </ClubApp>
    </>
  )
}