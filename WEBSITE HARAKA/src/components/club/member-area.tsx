"use client"

import { ReactNode, useState } from "react"
import { fieldClass, labelClass } from "@/components/club/signup-form"
import { ProductAnalysis } from "@/components/club/product-analysis"
import { RaraChat } from "@/components/club/rara-chat"
import {
  BPOM_FEE,
  CHECKLIST,
  DATA_PERIOD,
  HKI_FEE,
  Member,
  ORDER_STEPS,
  PRODUCTS,
  SAMPLE_PRICE,
  TRENDS,
  UNIT_COST,
  normalizeWa,
  isValidWa,
  recommendations,
  rupiah,
  saveMember,
  sendToSheet,
  waLink,
} from "@/lib/club"

const card = "border-border rounded-2xl border bg-white p-5 sm:p-6"
const button =
  "bg-gold-deep hover:bg-navy inline-flex min-h-12 w-full items-center justify-center rounded-full px-5 font-sans text-sm font-extrabold text-white transition-colors"
const buttonGold =
  "bg-gold-warm text-navy hover:bg-white inline-flex min-h-12 items-center justify-center rounded-full px-6 font-sans text-sm font-extrabold transition-colors"
const note = "bg-gold-pale text-gold-deep mt-3 rounded-xl p-3 font-sans text-sm font-semibold"
const errorText = "text-error mt-2 font-sans text-sm"

const TARGET_PRICE = 100_000
const SAMPLE_QTY = 1_000
const FAILED = "Belum terkirim. Periksa koneksi lalu coba lagi."

function Section({
  id,
  title,
  intro,
  children,
}: {
  id?: string
  title: string
  intro?: string
  children: ReactNode
}) {
  return (
    <section id={id} className="scroll-mt-24 pt-10">
      <h2 className="text-ink-900 font-sans text-2xl font-extrabold tracking-tight">{title}</h2>
      {intro && <p className="text-ink-500 mt-1 font-sans text-sm">{intro}</p>}
      <div className="mt-4">{children}</div>
    </section>
  )
}

export function MemberArea({
  member,
  onChange,
}: {
  member: Member
  onChange: (member: Member) => void
}) {
  const first = member.nama.split(" ")[0]
  const chosenFirst = PRODUCTS.some((p) => p.name === member.produk) ? member.produk : ""
  const [picks, setPicks] = useState<string[]>(chosenFirst ? [chosenFirst] : [])
  const [analysisProduct, setAnalysisProduct] = useState(
    chosenFirst || recommendations(member.budget)[0][0],
  )
  const [showTable, setShowTable] = useState(false)
  const [qty, setQty] = useState<Record<string, number>>({})
  const [catatan, setCatatan] = useState("")
  const [alamat, setAlamat] = useState("")
  const [sampleMsg, setSampleMsg] = useState<{ ok: boolean; text: string }>()
  const [meet, setMeet] = useState({ tipe: "Kunjungan pabrik (Bekasi)", tgl: "", jam: "09.00" })
  const [meetMsg, setMeetMsg] = useState<{ ok: boolean; text: string }>()
  const [callTime, setCallTime] = useState("Secepatnya")
  const [callNo, setCallNo] = useState(member.wa)
  const [callMsg, setCallMsg] = useState<{ ok: boolean; text: string }>()
  const [checked, setChecked] = useState<string[]>([])
  const [copied, setCopied] = useState(false)
  const [busy, setBusy] = useState(false)

  const modalPerProduct = SAMPLE_QTY * UNIT_COST + BPOM_FEE + HKI_FEE
  const sampleList = picks
    .map((name) => ({ name, n: qty[name] ?? 1 }))
    .filter((item) => item.n > 0)
  const sampleCount = sampleList.reduce((sum, item) => sum + item.n, 0)
  const refLink =
    typeof window === "undefined"
      ? ""
      : `${window.location.origin}/club?ref=${member.wa.slice(-6)}`
  const chatLink = waLink([
    "Halo Haraka Erfi, saya member Haraka Brand Club.",
    "",
    `Nama: ${member.nama}`,
    `Kota: ${member.kota || "-"}`,
    `Budget: ${member.budget}`,
    `Kondisi: ${member.status}`,
    ...(picks.length ? [`Mau bikin: ${picks.join(", ")}`] : []),
  ])
  // Tanggal paling cepat untuk jadwal ketemu: besok.
  const tomorrow = new Date(Date.now() + 86_400_000).toLocaleDateString("sv-SE")

  const toggle = (name: string) =>
    setPicks((list) => (list.includes(name) ? list.filter((p) => p !== name) : [...list, name]))

  const scrollTo = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })

  async function orderSample() {
    if (!sampleCount || !alamat.trim()) {
      setSampleMsg({ ok: false, text: "Pilih minimal satu sampel dan isi alamat pengiriman." })
      return
    }
    const kode = "HBC-" + Date.now().toString().slice(-6)
    const rinci = sampleList.map((i) => `${i.name} (${i.n})`).join(", ")
    const total = sampleCount * SAMPLE_PRICE
    setBusy(true)
    const ok = await sendToSheet("Pesan sampel", member, {
      kode,
      produk_pilihan: rinci,
      jumlah_sampel: sampleCount,
      total_sampel: total,
      catatan,
      alamat,
    })
    setBusy(false)
    if (!ok) {
      setSampleMsg({ ok: false, text: FAILED })
      return
    }
    const updated = { ...member, sampel: { kode, rinci, n: sampleCount, total } }
    saveMember(updated)
    onChange(updated)
    setSampleMsg({
      ok: true,
      text: `Pesanan ${kode} tercatat: ${rinci}, total ${rupiah(total)}. Tim Haraka akan mengirim cara pembayaran ke WhatsApp ${member.wa}.`,
    })
  }

  async function requestMeeting() {
    if (!meet.tgl) {
      setMeetMsg({ ok: false, text: "Pilih tanggalnya dulu." })
      return
    }
    const jadwal = `${meet.tipe}, ${meet.tgl} jam ${meet.jam}`
    const ok = await sendToSheet("Ajak ketemu", member, {
      jadwal,
      produk_pilihan: picks.join(", "),
    })
    setMeetMsg({
      ok,
      text: ok
        ? `Jadwal diajukan: ${jadwal}. Tim Haraka akan konfirmasi ke WhatsApp ${member.wa}.`
        : FAILED,
    })
  }

  async function requestCall() {
    const no = normalizeWa(callNo)
    if (!isValidWa(no)) {
      setCallMsg({ ok: false, text: "Nomor teleponnya belum benar." })
      return
    }
    const ok = await sendToSheet("Minta ditelepon", member, {
      waktu_telepon: callTime,
      nomor_telepon: no,
      produk_pilihan: picks.join(", "),
    })
    setCallMsg({
      ok,
      text: ok
        ? `Tercatat. Tim Haraka akan menelepon ${no} (${callTime.toLowerCase()}).`
        : FAILED,
    })
  }

  const result = (msg?: { ok: boolean; text: string }) =>
    msg && (
      <p role="status" className={msg.ok ? note : errorText}>
        {msg.text}
      </p>
    )

  return (
    <div className="bg-cream-100">
      <section className="bg-navy pt-28 pb-8 text-white">
        <div className="container-default flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-gold-warm font-sans text-xs font-bold tracking-widest uppercase">
              Member Area · Haraka Brand Club
            </div>
            <h1 className="mt-1 font-sans text-3xl font-extrabold sm:text-4xl">
              Halo {first}, selamat datang
            </h1>
            <p className="text-ink-300 mt-1 font-sans text-sm">
              {[
                chosenFirst && `Mau bikin ${chosenFirst}`,
                `Budget ${member.budget}`,
                member.status,
              ]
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
        </div>
      </section>

      <div className="container-default pb-16">
        <Section
          title="Paket Calon Juragan Skincare kamu"
          intro="Semua hadiah dari pendaftaran ada di sini."
        >
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {[
              {
                tag: "Ebook",
                title: "Rahasia Jadi Juragan Skincare dari Nol",
                text: "13 halaman: hitungan modal, cerita juragan skincare, produk laris, dan langkah punya brand.",
                href: "/ebook-rahasia-jadi-juragan-skincare.pdf",
                cta: "Baca ebook",
              },
              {
                tag: "Analisa",
                title: "Analisa modal dan untung",
                text: "Sudah dihitung dari produk yang kamu pilih.",
                href: "#analisa",
                cta: "Lihat analisa",
              },
              {
                tag: "Data",
                title: "Skincare terlaris bulan ini",
                text: `Data TikTok Shop ${DATA_PERIOD}.`,
                href: "#laris",
                cta: "Lihat data",
              },
              {
                tag: "Konsultasi",
                title: "Konsultasi gratis",
                text: "Tanya Rara kapan saja, atau minta ditelepon tim Haraka.",
                href: "#kontak",
                cta: "Mulai konsultasi",
              },
              {
                tag: "Potongan",
                title: "Potongan biaya sampel",
                text: "Untuk pendaftar awal. Besarannya dikonfirmasi tim Haraka saat kamu pesan sampel.",
                href: "#sampel",
                cta: "Pesan sampel",
              },
            ].map((gift) => (
              <div key={gift.tag} className={`${card} flex flex-col gap-2`}>
                <span className="bg-gold-pale text-gold-deep self-start rounded-full px-2.5 py-1 font-sans text-[11px] font-extrabold uppercase">
                  {gift.tag}
                </span>
                <h3 className="text-ink-900 font-sans text-base font-extrabold">{gift.title}</h3>
                <p className="text-ink-500 flex-1 font-sans text-sm">{gift.text}</p>
                <a
                  href={gift.href}
                  className={button}
                  {...(gift.href.endsWith(".pdf") && {
                    target: "_blank",
                    rel: "noopener",
                    onClick: () => void sendToSheet("Unduh ebook", member),
                  })}
                >
                  {gift.cta}
                </a>
              </div>
            ))}
          </div>
        </Section>

        <Section
          id="analisa"
          title="Analisa produk kamu"
          intro="Ganti produk, jumlah, atau harga jual, hasilnya langsung berubah."
        >
          <ProductAnalysis
            product={analysisProduct}
            onProduct={setAnalysisProduct}
            onSample={() => {
              if (!picks.includes(analysisProduct)) toggle(analysisProduct)
              scrollTo("sampel")
            }}
          />
        </Section>

        <Section
          title="Rekomendasi buat kamu"
          intro={`Budget kamu ${member.budget}. Ini produk yang paling masuk akal buat mulai, dari data penjualan bulan ini.`}
        >
          <div className="grid gap-3 md:grid-cols-3">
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
                    scrollTo("analisa")
                  }}
                >
                  Analisa produk ini
                </button>
              </div>
            ))}
          </div>
        </Section>

        <Section
          title="Pilih skincare yang mau kamu buat"
          intro="Boleh pilih lebih dari satu."
        >
          <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
            {PRODUCTS.map((p) => (
              <label
                key={p.name}
                className="border-border has-checked:border-gold-deep has-checked:bg-gold-pale has-focus-visible:ring-gold-warm flex min-h-24 cursor-pointer flex-col gap-1 rounded-2xl border-2 bg-white p-4 has-focus-visible:ring-2"
              >
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={picks.includes(p.name)}
                  onChange={() => toggle(p.name)}
                />
                <b className="text-ink-900 font-sans text-sm">{p.name}</b>
                <small className="text-ink-500 font-sans text-xs">{p.desc}</small>
              </label>
            ))}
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
              className={buttonGold}
              disabled={!picks.length}
              onClick={() => {
                setShowTable(true)
                void sendToSheet("Minta analisa", member, { produk_pilihan: picks.join(", ") })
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
                      <td className="p-3">
                        {rupiah((TARGET_PRICE - UNIT_COST) * SAMPLE_QTY)}
                      </td>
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
        </Section>

        <Section
          id="sampel"
          title="Pesan sampel"
          intro="Coba dulu tekstur, wangi, dan rasanya di kulit sebelum produksi. Rp500.000 per sampel."
        >
          <div className={card}>
            {picks.length === 0 && (
              <p className="text-ink-500 mb-3 font-sans text-sm">
                Pilih skincare di bagian atas dulu, nanti muncul di sini.
              </p>
            )}
            {picks.map((name) => (
              <div key={name} className="mb-3 flex items-center gap-3">
                <label
                  htmlFor={`sampel-${name}`}
                  className="text-ink-900 flex-1 font-sans text-sm font-bold"
                >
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
                <div className="text-ink-300 font-sans text-xs">
                  {sampleCount} sampel × Rp500.000
                </div>
              </div>
              <button type="button" className={buttonGold} disabled={busy} onClick={orderSample}>
                {busy ? "Mengirim..." : "Pesan sampel"}
              </button>
            </div>
            {result(sampleMsg)}
          </div>
        </Section>

        <Section
          id="tanya"
          title="Tanya Rara soal kosmetik"
          intro="Tanya soal biaya, BPOM, sampel, kemasan, sampai produk yang cocok."
        >
          <RaraChat member={member} />
        </Section>

        <Section
          id="kontak"
          title="Ngobrol langsung sama tim Haraka"
          intro="Pilih cara yang paling nyaman buat kamu."
        >
          <div className="grid gap-3 lg:grid-cols-3">
            <div className={card}>
              <h3 className="text-ink-900 font-sans text-lg font-extrabold">Ajak ketemu</h3>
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
              <button type="button" className={button} onClick={requestMeeting}>
                Ajukan jadwal ketemu
              </button>
              {result(meetMsg)}
            </div>

            <div id="telp" className={`${card} scroll-mt-24`}>
              <h3 className="text-ink-900 font-sans text-lg font-extrabold">Minta ditelepon</h3>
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
                {[
                  "Secepatnya",
                  "Pagi (09.00–12.00)",
                  "Siang (13.00–15.00)",
                  "Sore (15.00–17.00)",
                ].map((w) => (
                  <option key={w}>{w}</option>
                ))}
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
              <button type="button" className={button} onClick={requestCall}>
                Minta ditelepon
              </button>
              {result(callMsg)}
            </div>

            <div className={card}>
              <h3 className="text-ink-900 font-sans text-lg font-extrabold">Chat sekarang</h3>
              <p className="text-ink-500 mb-3 font-sans text-sm">
                Langsung ngobrol lewat WhatsApp, datamu sudah ikut tertulis di pesan.
              </p>
              <a href={chatLink} target="_blank" rel="noopener noreferrer" className={button}>
                Buka WhatsApp
              </a>
            </div>
          </div>
        </Section>

        <Section
          id="laris"
          title="Produk skincare yang lagi laris"
          intro={`Data TikTok Shop Indonesia, ${DATA_PERIOD} (KaloData). Diperbarui tiap bulan.`}
        >
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {TRENDS.map(([head, text]) => (
              <div key={head} className={card}>
                <b className="text-gold-deep block font-sans text-xl">{head}</b>
                <span className="text-ink-700 font-sans text-sm">{text}</span>
              </div>
            ))}
          </div>
        </Section>

        <Section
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
        </Section>

        <Section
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
              onClick={() =>
                navigator.clipboard?.writeText(refLink).then(() => setCopied(true))
              }
            >
              Salin link
            </button>
            {copied && (
              <p role="status" className={`${note} w-full`}>
                Link tersalin. Bagikan ke teman kamu.
              </p>
            )}
          </div>
        </Section>

        <Section title="Progres pesanan">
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
                Aktif setelah kamu pesan sampel.
              </p>
            )}
          </div>
        </Section>
      </div>

      <a
        href="#telp"
        className="bg-gold-warm text-navy fixed right-4 bottom-4 z-30 rounded-full px-5 py-3 font-sans text-sm font-extrabold shadow-lg"
      >
        Minta ditelepon
      </a>
    </div>
  )
}
