"use client"

import { useEffect, useState } from "react"
import { MemberArea } from "@/components/club/member-area"
import { SignupForm } from "@/components/club/signup-form"
import { Member, loadMember } from "@/lib/club"

export function ClubApp() {
  const [member, setMember] = useState<Member | null>()

  useEffect(() => setMember(loadMember()), [])

  // Belum tahu isi localStorage (render server): tampilkan bidang kosong, bukan form yang berkedip.
  if (member === undefined) return <div className="bg-navy min-h-screen" />

  if (!member) {
    return (
      <section className="bg-gold-deep min-h-screen pt-28 pb-16">
        <div className="container-default mx-auto max-w-[640px]">
          <h1 className="mb-2 text-center font-sans text-3xl font-extrabold text-white sm:text-4xl">
            Paket Calon Juragan Skincare
          </h1>
          <p className="text-ink-300 mb-8 text-center font-sans text-base">
            Daftar gratis untuk membuka member area Haraka Brand Club.
          </p>
          <SignupForm
            onRegistered={(m) => {
              setMember(m)
              window.scrollTo(0, 0)
            }}
          />
        </div>
      </section>
    )
  }

  return <MemberArea member={member} onChange={setMember} />
}
