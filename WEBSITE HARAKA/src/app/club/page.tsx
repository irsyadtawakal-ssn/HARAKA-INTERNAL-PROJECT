import type { Metadata } from "next"
import { ClubApp } from "@/components/club/club-app"

export const metadata: Metadata = {
  title: "Haraka Brand Club",
  description:
    "Gratis Paket Calon Juragan Skincare: ebook, analisa modal dan untung, data skincare terlaris, dan konsultasi dengan tim Haraka Erfi.",
}

export default function ClubPage() {
  return (
    <main>
      <ClubApp />
    </main>
  )
}
