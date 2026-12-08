"use client"

import { CalendarDays, Check, LucideIcon, PhoneCall } from "lucide-react"
import { ComponentType, ReactNode, useState } from "react"
import { fieldClass, labelClass } from "@/components/club/field-styles"
import { Result, useClub } from "@/components/club/member-context"

const button =
  "bg-gold-deep hover:bg-navy inline-flex min-h-12 w-full items-center justify-center rounded-full px-5 font-sans text-sm font-extrabold text-white transition-colors disabled:cursor-wait disabled:opacity-60"

const CHAT_POINTS = [
  "Nama dan datamu otomatis ikut di pesan",
  "Bebas tanya produk, sampel, atau BPOM",
  "Bisa kirim foto referensi produk",
]

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`fill-current ${className}`} aria-hidden>
      <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.458L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.37 9.864-9.799.002-2.63-1.023-5.101-2.885-6.97C16.328 1.971 13.881 1.04 11.29 1.04c-5.408 0-9.803 4.364-9.807 9.795-.001 1.83.49 3.61 1.424 5.16l-.971 3.546 3.65-.947zm11.022-7.14c-.305-.152-1.803-.89-2.08-.99-.278-.101-.48-.152-.68.152-.2.303-.775.99-.95 1.189-.175.199-.35.224-.655.073-1.2-.6-2.083-1.03-2.923-2.47-.22-.38.22-.353.63-1.17.075-.152.038-.285-.019-.387-.057-.102-.48-1.157-.657-1.584-.173-.417-.365-.36-.5-.367-.13-.006-.279-.007-.428-.007-.15 0-.395.056-.602.285-.207.23-.79.773-.79 1.884 0 1.11.807 2.183.92 2.336.113.152 1.587 2.424 3.844 3.4.537.232.957.37 1.283.474.54.172 1.03.147 1.416.09.43-.064 1.802-.738 2.053-1.452.25-.713.25-1.325.175-1.452-.075-.127-.278-.203-.583-.355z" />
    </svg>
  )
}

// Kartu setinggi tetangganya: isi di atas, tombol selalu menempel di dasar.
function ContactCard({
  id,
  Icon,
  title,
  intro,
  className = "",
  footer,
  children,
}: {
  id?: string
  Icon: LucideIcon | ComponentType<{ className?: string }>
  title: string
  intro: string
  className?: string
  footer: ReactNode
  children: ReactNode
}) {
  return (
    <div
      id={id}
      className={`border-border flex scroll-mt-24 flex-col rounded-2xl border bg-white p-5 sm:p-6 ${className}`}
    >
      <div className="mb-5 flex items-center gap-3">
        <span className="bg-navy text-gold-warm grid size-12 shrink-0 place-items-center rounded-2xl">
          <Icon className="size-6" />
        </span>
        <div>
          <h2 className="text-ink-900 font-sans text-lg leading-tight font-extrabold">{title}</h2>
          <p className="text-ink-500 mt-0.5 font-sans text-sm leading-snug">{intro}</p>
        </div>
      </div>
      <div className="@container flex flex-1 flex-col gap-3">{children}</div>
      <div className="mt-5">{footer}</div>
    </div>
  )
}

// Pesan hasil ditaruh di atas tombol supaya posisi tombol tidak bergeser.
function Message({ msg }: { msg?: Result }) {
  return msg ? (
    <p
      role="status"
      className={
        msg.ok
          ? "bg-gold-pale text-gold-deep mb-3 rounded-xl p-3 font-sans text-sm font-semibold"
          : "text-error mb-3 font-sans text-sm"
      }
    >
      {msg.text}
    </p>
  ) : null
}

export function ContactView() {
  const {
    meet,
    setMeet,
    meetMsg,
    requestMeeting,
    callTime,
    setCallTime,
    callNo,
    setCallNo,
    callMsg,
    requestCall,
    busy,
    chatLink,
  } = useClub()
  // Tanggal paling cepat untuk jadwal ketemu: besok.
  const [tomorrow] = useState(() => new Date(Date.now() + 86_400_000).toLocaleDateString("sv-SE"))
  return (
    <section>
      <h1 className="text-ink-900 font-sans text-2xl font-extrabold tracking-tight">
        Ngobrol langsung sama tim Haraka
      </h1>
      <p className="text-ink-500 mt-1 font-sans text-sm">
        Pilih cara yang paling nyaman buat kamu.
      </p>

      <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        <ContactCard
          Icon={CalendarDays}
          title="Ajak ketemu"
          intro="Kunjungi pabrik di Bekasi, atau meeting online."
          footer={
            <>
              <Message msg={meetMsg} />
              <button type="button" className={button} disabled={busy} onClick={requestMeeting}>
                Ajukan jadwal ketemu
              </button>
            </>
          }
        >
          <div>
            <label htmlFor="ketemu-tipe" className={labelClass}>
              Mau ketemu di mana?
            </label>
            <select
              id="ketemu-tipe"
              value={meet.tipe}
              onChange={(e) => setMeet({ ...meet, tipe: e.target.value })}
              className={fieldClass}
            >
              <option>Kunjungan pabrik (Bekasi)</option>
              <option>Meeting online (Zoom/Meet)</option>
            </select>
          </div>
          {/* Berdampingan hanya kalau kartunya cukup lebar, supaya tanggal tidak terpotong. */}
          <div className="grid gap-3 @xs:grid-cols-[minmax(0,1fr)_7rem]">
            <div>
              <label htmlFor="ketemu-tgl" className={labelClass}>
                Tanggal
              </label>
              <input
                id="ketemu-tgl"
                type="date"
                min={tomorrow}
                value={meet.tgl}
                onChange={(e) => setMeet({ ...meet, tgl: e.target.value })}
                className={`${fieldClass} appearance-none`}
              />
            </div>
            <div>
              <label htmlFor="ketemu-jam" className={labelClass}>
                Jam
              </label>
              <select
                id="ketemu-jam"
                value={meet.jam}
                onChange={(e) => setMeet({ ...meet, jam: e.target.value })}
                className={fieldClass}
              >
                {["09.00", "10.00", "11.00", "13.00", "14.00", "15.00", "16.00"].map((j) => (
                  <option key={j}>{j}</option>
                ))}
              </select>
            </div>
          </div>
        </ContactCard>

        <ContactCard
          id="telp"
          Icon={PhoneCall}
          title="Minta ditelepon"
          intro="Tim kami yang telepon kamu."
          footer={
            <>
              <Message msg={callMsg} />
              <button type="button" className={button} disabled={busy} onClick={requestCall}>
                Minta ditelepon
              </button>
            </>
          }
        >
          <div>
            <label htmlFor="telp-waktu" className={labelClass}>
              Enaknya ditelepon kapan?
            </label>
            <select
              id="telp-waktu"
              value={callTime}
              onChange={(e) => setCallTime(e.target.value)}
              className={fieldClass}
            >
              {[
                "Secepatnya",
                "Pagi (09.00–12.00)",
                "Siang (13.00–15.00)",
                "Sore (15.00–17.00)",
              ].map((w) => (
                <option key={w}>{w}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="telp-no" className={labelClass}>
              Nomor yang bisa ditelepon
            </label>
            <input
              id="telp-no"
              type="tel"
              inputMode="tel"
              value={callNo}
              onChange={(e) => setCallNo(e.target.value)}
              className={fieldClass}
            />
          </div>
        </ContactCard>

        <ContactCard
          Icon={WhatsAppIcon}
          title="Chat sekarang"
          intro="Langsung ngobrol lewat WhatsApp."
          className="md:col-span-2 xl:col-span-1"
          footer={
            <a href={chatLink} target="_blank" rel="noopener noreferrer" className={button}>
              Buka WhatsApp
            </a>
          }
        >
          <div className="bg-cream-100 flex flex-1 flex-col items-center justify-center gap-4 rounded-2xl p-4">
            <span className="grid size-16 place-items-center rounded-full bg-[#25D366] text-white">
              <WhatsAppIcon className="size-8" />
            </span>
            <ul className="space-y-2">
              {CHAT_POINTS.map((point) => (
                <li key={point} className="text-ink-700 flex gap-2 font-sans text-sm">
                  <Check
                    className="text-gold-deep mt-0.5 size-4 shrink-0"
                    strokeWidth={3}
                    aria-hidden
                  />
                  {point}
                </li>
              ))}
            </ul>
          </div>
        </ContactCard>
      </div>
    </section>
  )
}
