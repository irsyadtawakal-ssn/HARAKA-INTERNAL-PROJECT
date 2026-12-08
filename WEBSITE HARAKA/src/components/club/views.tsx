"use client"

import {
  Bubbles,
  Calculator,
  Check,
  Droplet,
  Droplets,
  FlaskConical,
  Grip,
  ListChecks,
  LucideIcon,
  Pipette,
  Smile,
  SoapDispenserDroplet,
  Sparkles,
  SprayCan,
  Sun,
  Waves,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ReactNode, useState } from "react"
import { AccountSection } from "@/components/club/account-section"
import { ExpertChat } from "@/components/club/expert-chat"
import { GiftPack } from "@/components/club/gift-pack"
import { EXPERT_NAME, Result, useClub } from "@/components/club/member-context"
import { ProductAnalysis } from "@/components/club/product-analysis"
import { fieldClass, labelClass } from "@/components/club/signup-form"
import {
  BPOM_FEE,
  CHECKLIST,
  DATA_PERIOD,
  HKI_FEE,
  ORDER_STEPS,
  PRODUCTS,
  SAMPLE_PRICE,
  TRENDS,
  UNIT_COST,
  memberAction,
  recommendations,
  rupiah,
} from "@/lib/club"

const card = "border-border rounded-2xl border bg-white p-5 sm:p-6"
const button =
  "bg-gold-deep hover:bg-navy inline-flex min-h-12 w-full items-center justify-center rounded-full px-5 font-sans text-sm font-extrabold text-white transition-colors disabled:cursor-wait disabled:opacity-60"
const buttonGold =
  "bg-gold-warm text-navy hover:bg-white inline-flex min-h-12 items-center justify-center rounded-full px-6 font-sans text-sm font-extrabold transition-colors"
const note = "bg-gold-pale text-gold-deep mt-3 rounded-xl p-3 font-sans text-sm font-semibold"
const errorText = "text-error mt-2 font-sans text-sm"

const TARGET_PRICE = 100_000
const SAMPLE_QTY = 1_000

const PRODUCT_ICONS: Record<string, LucideIcon> = {
  Serum: Pipette,
  Sunscreen: Sun,
  "Facial wash": Bubbles,
  Moisturizer: Droplet,
  Toner: Droplets,
  "Masker wajah": Smile,
  "Body lotion": SoapDispenserDroplet,
  "Body scrub": Grip,
  Parfum: SprayCan,
  "Hair care": Waves,
}

const NEXT_STEPS = [
  {
    href: "/club/analisa",
    title: "Hitung untungnya",
    text: "Atur jumlah dan harga jual di Analisa produk.",
    Icon: Calculator,
  },
  {
    href: "/club/sampel",
    title: "Pesan sampel",
    text: "Coba tekstur dan wanginya dulu, Rp500.000 per sampel.",
    Icon: FlaskConical,
  },
  {
    href: "/club/ceklist",
    title: "Siapkan produksi",
    text: "Nama brand, kemasan, dan dokumen sebelum produksi.",
    Icon: ListChecks,
  },
]

function Page({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) {
  return (
    <section>
      <h1 className="text-ink-900 font-sans text-2xl font-extrabold tracking-tight">{title}</h1>
      {intro && <p className="text-ink-500 mt-1 font-sans text-sm">{intro}</p>}
      <div className="mt-4">{children}</div>
    </section>
  )
}

function Message({ msg }: { msg?: Result }) {
  return msg ? (
    <p role="status" className={msg.ok ? note : errorText}>
      {msg.text}
    </p>
  ) : null
}

export function HomeView() {
  const { member, chosenFirst, chatLink, setAnalysisProduct } = useClub()
  const router = useRouter()
  return (
    <>
      <section className="bg-navy flex flex-wrap items-center justify-between gap-4 rounded-3xl p-5 text-white sm:p-7">
        <div>
          <div className="text-gold-warm font-sans text-xs font-bold tracking-widest uppercase">
            Member Area · Haraka Brand Club
          </div>
          <h1 className="mt-1 font-sans text-3xl font-extrabold sm:text-4xl">
            Halo {member.nama.split(" ")[0]}, selamat datang
          </h1>
          <p className="text-ink-300 mt-1 font-sans text-sm">
            {[chosenFirst && `Mau bikin ${chosenFirst}`, `Budget ${member.budget}`, member.status]
              .filter(Boolean)
              .join(" · ")}
          </p>
          <div className="mt-3 flex flex-wrap gap-2" aria-label="Level member">
            {["Calon Owner", "Owner Sampel", "Brand Owner", "Partner"].map((level, i) => (
              <span
                key={level}
                className={`rounded-full border px-3 py-1 font-sans text-xs font-bold ${
                  i === (member.sampel ? 1 : 0)
                    ? "border-gold-warm bg-gold-warm text-navy"
                    : "border-white/30 text-white/80"
                }`}
              >
                {level}
              </span>
            ))}
          </div>
        </div>
        <a href={chatLink} target="_blank" rel="noopener noreferrer" className={buttonGold}>
          Chat tim Haraka
        </a>
      </section>

      <GiftPack onEbook={() => void memberAction("Unduh ebook")} />

      <section className="pt-8">
        <h2 className="text-ink-900 font-sans text-2xl font-extrabold tracking-tight">
          Rekomendasi buat kamu
        </h2>
        <p className="text-ink-500 mt-1 font-sans text-sm">
          Budget kamu {member.budget}. Ini produk yang paling masuk akal buat mulai, dari data
          penjualan bulan ini.
        </p>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {recommendations(member.budget).map(([name, tag]) => (
            <div key={name} className={`${card} flex flex-col gap-2`}>
              <span className="bg-gold-pale text-gold-deep self-start rounded-full px-2.5 py-1 font-sans text-[11px] font-extrabold uppercase">
                {tag}
              </span>
              <h3 className="text-ink-900 font-sans text-lg font-extrabold">{name}</h3>
              <p className="text-ink-500 flex-1 font-sans text-sm">
                {PRODUCTS.find((p) => p.name === name)?.insight}
              </p>
              <button
                type="button"
                className={button}
                onClick={() => {
                  setAnalysisProduct(name)
                  router.push("/club/analisa")
                }}
              >
                Analisa produk ini
              </button>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}

export function AnalysisView() {
  const { picks, toggle, analysisProduct, setAnalysisProduct } = useClub()
  const router = useRouter()
  return (
    <Page
      title="Analisa produk kamu"
      intro="Ganti produk, jumlah, atau harga jual, hasilnya langsung berubah."
    >
      <ProductAnalysis
        product={analysisProduct}
        onProduct={setAnalysisProduct}
        onSample={() => {
          if (!picks.includes(analysisProduct)) toggle(analysisProduct)
          router.push("/club/sampel")
        }}
      />
    </Page>
  )
}

export function ProductsView() {
  const { picks, toggle, showTable, setShowTable } = useClub()
  const modalPerProduct = SAMPLE_QTY * UNIT_COST + BPOM_FEE + HKI_FEE
  return (
    <Page title="Pilih skincare yang mau kamu buat" intro="Boleh pilih lebih dari satu.">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {PRODUCTS.map((p) => {
          const Icon = PRODUCT_ICONS[p.name] ?? Sparkles
          return (
            <label
              key={p.name}
              className="group border-border hover:border-gold-warm has-checked:border-gold-deep has-checked:bg-gold-pale has-focus-visible:ring-gold-warm relative flex cursor-pointer flex-col gap-1 rounded-2xl border-2 bg-white p-4 transition duration-200 hover:shadow-lg has-focus-visible:ring-2 motion-safe:hover:-translate-y-0.5"
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={picks.includes(p.name)}
                onChange={() => toggle(p.name)}
              />
              <span className="bg-gold-pale text-gold-deep group-has-checked:bg-navy group-has-checked:text-gold-warm mb-3 grid size-12 place-items-center rounded-2xl transition-colors">
                <Icon className="size-6" strokeWidth={1.75} aria-hidden />
              </span>
              <span
                className="border-border group-has-checked:border-gold-warm group-has-checked:bg-gold-warm group-has-checked:text-navy absolute top-3 right-3 grid size-6 place-items-center rounded-full border-2 bg-white text-transparent transition-colors"
                aria-hidden
              >
                <Check className="size-3.5" strokeWidth={3.5} />
              </span>
              <b className="text-ink-900 font-sans text-sm">{p.name}</b>
              <small className="text-ink-500 font-sans text-xs">{p.desc}</small>
            </label>
          )
        })}
      </div>

      <div className="bg-navy mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5 text-white">
        <div>
          <div className="text-ink-300 font-sans text-xs">Pilihan kamu</div>
          <div className="font-sans font-bold">{picks.join(", ") || "Belum ada"}</div>
        </div>
        <div>
          <div className="text-ink-300 font-sans text-xs">Estimasi modal awal mulai</div>
          <div className="text-gold-warm font-sans text-2xl font-extrabold">
            {rupiah(picks.length * modalPerProduct)}
          </div>
          <div className="text-ink-300 font-sans text-xs">
            Per produk: 1.000 pcs × Rp22.000 + BPOM + merek
          </div>
        </div>
        <button
          type="button"
          className={`${buttonGold} disabled:pointer-events-none disabled:opacity-50`}
          disabled={!picks.length}
          onClick={() => {
            setShowTable(true)
            void memberAction("Minta analisa", { produk: picks })
          }}
        >
          Lihat analisa semua pilihan
        </button>
      </div>

      {showTable && picks.length > 0 && (
        <div className="border-border mt-3 overflow-x-auto rounded-2xl border bg-white">
          <table className="text-ink-900 w-full min-w-[620px] text-left font-sans text-sm">
            <thead className="bg-cream-100">
              <tr>
                {[
                  "Produk",
                  "Modal awal",
                  "Harga jual",
                  "Untung kotor/pcs",
                  "Untung kotor 1.000 pcs",
                  "Modal balik",
                ].map((h) => (
                  <th key={h} className="p-3">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {picks.map((name) => (
                <tr key={name} className="border-border border-t">
                  <td className="p-3 font-bold">{name}</td>
                  <td className="p-3">{rupiah(modalPerProduct)}</td>
                  <td className="p-3">{rupiah(TARGET_PRICE)}</td>
                  <td className="p-3">{rupiah(TARGET_PRICE - UNIT_COST)}</td>
                  <td className="p-3">{rupiah((TARGET_PRICE - UNIT_COST) * SAMPLE_QTY)}</td>
                  <td className="p-3">{Math.ceil(modalPerProduct / TARGET_PRICE)} pcs</td>
                </tr>
              ))}
              <tr className="border-border border-t-2 font-extrabold">
                <td className="p-3">Total</td>
                <td className="p-3">{rupiah(picks.length * modalPerProduct)}</td>
                <td />
                <td />
                <td className="text-gold-deep p-3">
                  {rupiah(picks.length * (TARGET_PRICE - UNIT_COST) * SAMPLE_QTY)}
                </td>
                <td />
              </tr>
            </tbody>
          </table>
        </div>
      )}

      <h2 className="text-ink-900 mt-8 font-sans text-lg font-extrabold">Setelah pilih produk</h2>
      <ol className="mt-3 grid gap-3 md:grid-cols-3">
        {NEXT_STEPS.map(({ href, title, text, Icon }, i) => (
          <li key={href}>
            <Link
              href={href}
              className={`${card} hover:border-gold-warm flex h-full gap-4 transition duration-200 hover:shadow-lg motion-safe:hover:-translate-y-0.5`}
            >
              <span className="bg-navy text-gold-warm grid size-12 shrink-0 place-items-center rounded-2xl">
                <Icon className="size-6" strokeWidth={1.75} aria-hidden />
              </span>
              <span>
                <b className="text-ink-900 block font-sans text-sm">
                  {i + 1}. {title}
                </b>
                <span className="text-ink-500 mt-0.5 block font-sans text-xs">{text}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </Page>
  )
}

export function SampleView() {
  const {
    picks,
    qty,
    setQty,
    catatan,
    setCatatan,
    alamat,
    setAlamat,
    sampleCount,
    sampleMsg,
    orderSample,
    busy,
  } = useClub()
  return (
    <Page
      title="Pesan sampel"
      intro="Coba dulu tekstur, wangi, dan rasanya di kulit sebelum produksi. Rp500.000 per sampel."
    >
      <div className={card}>
        {picks.length === 0 && (
          <p className="text-ink-500 mb-3 font-sans text-sm">
            Pilih skincare di menu{" "}
            <Link href="/club/produk" className="text-gold-deep font-bold underline">
              Pilih skincare
            </Link>{" "}
            dulu, nanti muncul di sini.
          </p>
        )}
        {picks.map((name) => (
          <div key={name} className="mb-3 flex items-center gap-3">
            <label htmlFor={`sampel-${name}`} className="text-ink-900 flex-1 font-sans text-sm font-bold">
              {name}
            </label>
            <input
              id={`sampel-${name}`}
              type="number"
              min={0}
              max={10}
              value={qty[name] ?? 1}
              onChange={(e) =>
                setQty({
                  ...qty,
                  [name]: Math.max(0, Math.min(10, parseInt(e.target.value, 10) || 0)),
                })
              }
              className={`${fieldClass} !w-24`}
            />
            <span className="text-ink-500 font-sans text-sm">sampel</span>
          </div>
        ))}
        <label htmlFor="sampel-catatan" className={labelClass}>
          Permintaan khusus (opsional)
        </label>
        <input
          id="sampel-catatan"
          value={catatan}
          onChange={(e) => setCatatan(e.target.value)}
          placeholder="Contoh: tekstur ringan, wangi lembut, untuk kulit berjerawat"
          className={`${fieldClass} mb-3`}
        />
        <label htmlFor="sampel-alamat" className={labelClass}>
          Alamat pengiriman sampel
        </label>
        <input
          id="sampel-alamat"
          value={alamat}
          onChange={(e) => setAlamat(e.target.value)}
          autoComplete="street-address"
          placeholder="Jalan, kecamatan, kota, kode pos"
          className={fieldClass}
        />
        <div className="bg-navy mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5 text-white">
          <div>
            <div className="text-ink-300 font-sans text-xs">Total biaya sampel</div>
            <div className="text-gold-warm font-sans text-2xl font-extrabold">
              {rupiah(sampleCount * SAMPLE_PRICE)}
            </div>
            <div className="text-ink-300 font-sans text-xs">{sampleCount} sampel × Rp500.000</div>
          </div>
          <button type="button" className={buttonGold} disabled={busy} onClick={orderSample}>
            {busy ? "Mengirim..." : "Pesan sampel"}
          </button>
        </div>
        <Message msg={sampleMsg} />
      </div>
    </Page>
  )
}

export function OrderView() {
  const { member } = useClub()
  return (
    <Page title="Progres pesanan">
      <div className={card}>
        {member.sampel ? (
          <ol className="list-decimal space-y-2 pl-5 font-sans text-sm">
            {ORDER_STEPS.map((step, i) => (
              <li
                key={step}
                className={
                  i === 0
                    ? "text-gold-deep font-bold"
                    : i === 1
                      ? "text-warning font-bold"
                      : "text-ink-500"
                }
              >
                {step}
                {i === 0 && ` (${member.sampel?.kode})`}
                {i === 1 && ", sekarang"}
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-ink-500 font-sans text-sm">
            Aktif setelah kamu{" "}
            <Link href="/club/sampel" className="text-gold-deep font-bold underline">
              pesan sampel
            </Link>
            .
          </p>
        )}
      </div>
    </Page>
  )
}

export function ExpertView() {
  return (
    <Page title={EXPERT_NAME} intro="Tanya soal biaya, BPOM, sampel, kemasan, sampai produk yang cocok.">
      <ExpertChat />
    </Page>
  )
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
    <Page title="Ngobrol langsung sama tim Haraka" intro="Pilih cara yang paling nyaman buat kamu.">
      <div className="grid gap-3 xl:grid-cols-3">
        <div className={card}>
          <h2 className="text-ink-900 font-sans text-lg font-extrabold">Ajak ketemu</h2>
          <p className="text-ink-500 mb-3 font-sans text-sm">
            Kunjungi pabrik di Bekasi, atau meeting online.
          </p>
          <label htmlFor="ketemu-tipe" className={labelClass}>
            Mau ketemu di mana?
          </label>
          <select
            id="ketemu-tipe"
            value={meet.tipe}
            onChange={(e) => setMeet({ ...meet, tipe: e.target.value })}
            className={`${fieldClass} mb-3`}
          >
            <option>Kunjungan pabrik (Bekasi)</option>
            <option>Meeting online (Zoom/Meet)</option>
          </select>
          <div className="mb-3 grid grid-cols-2 gap-3">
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
                className={fieldClass}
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
          <button type="button" className={button} disabled={busy} onClick={requestMeeting}>
            Ajukan jadwal ketemu
          </button>
          <Message msg={meetMsg} />
        </div>

        <div id="telp" className={`${card} scroll-mt-24`}>
          <h2 className="text-ink-900 font-sans text-lg font-extrabold">Minta ditelepon</h2>
          <p className="text-ink-500 mb-3 font-sans text-sm">Tim kami yang telepon kamu.</p>
          <label htmlFor="telp-waktu" className={labelClass}>
            Enaknya ditelepon kapan?
          </label>
          <select
            id="telp-waktu"
            value={callTime}
            onChange={(e) => setCallTime(e.target.value)}
            className={`${fieldClass} mb-3`}
          >
            {["Secepatnya", "Pagi (09.00–12.00)", "Siang (13.00–15.00)", "Sore (15.00–17.00)"].map(
              (w) => (
                <option key={w}>{w}</option>
              ),
            )}
          </select>
          <label htmlFor="telp-no" className={labelClass}>
            Nomor yang bisa ditelepon
          </label>
          <input
            id="telp-no"
            type="tel"
            inputMode="tel"
            value={callNo}
            onChange={(e) => setCallNo(e.target.value)}
            className={`${fieldClass} mb-3`}
          />
          <button type="button" className={button} disabled={busy} onClick={requestCall}>
            Minta ditelepon
          </button>
          <Message msg={callMsg} />
        </div>

        <div className={card}>
          <h2 className="text-ink-900 font-sans text-lg font-extrabold">Chat sekarang</h2>
          <p className="text-ink-500 mb-3 font-sans text-sm">
            Langsung ngobrol lewat WhatsApp, datamu sudah ikut tertulis di pesan.
          </p>
          <a href={chatLink} target="_blank" rel="noopener noreferrer" className={button}>
            Buka WhatsApp
          </a>
        </div>
      </div>
    </Page>
  )
}

export function TrendsView() {
  return (
    <Page
      title="Produk skincare yang lagi laris"
      intro={`Data TikTok Shop Indonesia, ${DATA_PERIOD} (KaloData). Diperbarui tiap bulan.`}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        {TRENDS.map(([head, text]) => (
          <div key={head} className={card}>
            <b className="text-gold-deep block font-sans text-xl">{head}</b>
            <span className="text-ink-700 font-sans text-sm">{text}</span>
          </div>
        ))}
      </div>
    </Page>
  )
}

export function ChecklistView() {
  const { checked, setChecked } = useClub()
  return (
    <Page
      title="Siapkan ini sebelum produksi"
      intro="Biar proses BPOM dan merek lebih cepat. Centang yang sudah siap."
    >
      <div className={card}>
        {CHECKLIST.map((item) => (
          <label
            key={item}
            className="text-ink-900 flex min-h-11 items-center gap-3 font-sans text-sm font-semibold"
          >
            <input
              type="checkbox"
              className="accent-gold-deep h-5 w-5 flex-shrink-0"
              checked={checked.includes(item)}
              onChange={() =>
                setChecked((list) =>
                  list.includes(item) ? list.filter((i) => i !== item) : [...list, item],
                )
              }
            />
            {item}
          </label>
        ))}
        <p className="text-ink-500 mt-2 font-sans text-xs">
          {checked.length} dari {CHECKLIST.length} siap
        </p>
      </div>
    </Page>
  )
}

export function ReferralView() {
  const { member } = useClub()
  const [copied, setCopied] = useState(false)
  const refLink =
    typeof window === "undefined" ? "" : `${window.location.origin}/club?ref=${member.wa.slice(-6)}`
  return (
    <Page
      title="Ajak teman, dapat komisi"
      intro="Bagikan link kamu. Kalau teman yang daftar lewat link ini lanjut produksi, kamu dapat komisi. Besarannya dikonfirmasi tim Haraka."
    >
      <div className={`${card} flex flex-wrap items-center gap-3`}>
        <input
          readOnly
          value={refLink}
          aria-label="Link ajakan kamu"
          className={`${fieldClass} !w-auto min-w-0 flex-[999_1_260px]`}
          onFocus={(e) => e.target.select()}
        />
        <button
          type="button"
          className={`${button} !w-auto flex-[1_1_140px]`}
          onClick={() => navigator.clipboard?.writeText(refLink).then(() => setCopied(true))}
        >
          Salin link
        </button>
        {copied && (
          <p role="status" className={`${note} w-full`}>
            Link tersalin. Bagikan ke teman kamu.
          </p>
        )}
      </div>
    </Page>
  )
}

export function AccountView() {
  const { member } = useClub()
  return (
    <Page title="Akun saya" intro={`Login: ${member.email}`}>
      <AccountSection />
    </Page>
  )
}
