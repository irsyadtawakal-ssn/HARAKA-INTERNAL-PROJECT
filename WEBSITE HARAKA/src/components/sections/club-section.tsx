"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Check } from "lucide-react"
import { SignupForm } from "@/components/club/signup-form"
import { hasMemberHint } from "@/lib/club"

const perks = [
  ['Ebook "Rahasia Jadi Juragan Skincare dari Nol"', ""],
  ["Analisa modal dan untung", " brand kamu, langsung dihitung"],
  ["Data skincare terlaris", " bulan ini"],
  ["Konsultasi gratis", " dengan tim Haraka, bisa minta ditelepon"],
  ["Potongan biaya sampel", " untuk pendaftar awal"],
]

export function ClubSection() {
  const router = useRouter()
  const [isMember, setIsMember] = useState(false)

  useEffect(() => setIsMember(hasMemberHint()), [])

  return (
    <section id="daftar" className="section-padding-y bg-gold-deep scroll-mt-16 text-white">
      <div className="container-default grid gap-10 lg:grid-cols-2 lg:items-center">
        <div>
          <div className="text-gold-warm mb-3 font-sans text-xs font-bold tracking-widest uppercase">
            Haraka Brand Club · Gratis
          </div>
          <h2 className="mb-4 font-sans text-3xl leading-tight font-extrabold tracking-tight sm:text-4xl md:text-5xl">
            Paket Calon Juragan Skincare
          </h2>
          <p className="text-ink-300 mb-6 max-w-[520px] font-sans text-base leading-relaxed">
            Daftar 1 menit, langsung dapat semua ini di member area. Tidak ada kewajiban produksi.
          </p>
          <ul className="flex flex-col gap-3">
            {perks.map(([bold, rest]) => (
              <li key={bold} className="flex items-start gap-3 font-sans text-base">
                <Check className="text-gold-warm mt-0.5 h-5 w-5 flex-shrink-0" />
                <span>
                  <b>{bold}</b>
                  {rest}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {isMember ? (
          <div className="text-ink-900 rounded-2xl bg-white p-8 text-center">
            <h3 className="font-sans text-xl font-extrabold">Kamu sudah terdaftar</h3>
            <p className="text-ink-500 mt-2 mb-5 font-sans text-sm">
              Paket gratismu ada di member area.
            </p>
            <Link
              href="/club"
              className="bg-gold-warm text-navy hover:bg-navy inline-flex min-h-12 items-center rounded-full px-6 font-sans font-extrabold transition-colors hover:text-white"
            >
              Buka member area
            </Link>
          </div>
        ) : (
          <div>
            <SignupForm onRegistered={() => router.push("/club")} />
            <p className="text-ink-300 mt-3 text-center font-sans text-sm">
              Sudah daftar?{" "}
              <Link href="/club?masuk=1" className="text-gold-warm font-bold underline">
                Masuk di sini
              </Link>
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
