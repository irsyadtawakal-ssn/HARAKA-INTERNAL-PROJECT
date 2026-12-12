"use client"

import { useState } from "react"
import { SectionLabel } from "@/components/ui/section-label"
import { motion } from "motion/react"
import {
  AlertTriangle,
  ArrowRight,
  Calculator,
  Check,
  TrendingUp,
} from "lucide-react"
import { trackWhatsAppClick } from "@/lib/facebook-pixel"

const TIERS = [
  { name: "Hemat", price: 59_000 },
  { name: "Standar", price: 79_000 },
  { name: "Premium", price: 99_000 },
] as const

const BPOM_FEE = 3_500_000
const HKI_FEE = 2_500_000

function num(n: number) {
  return Math.round(n).toLocaleString("id-ID")
}

function rp(n: number) {
  return (n < 0 ? "−Rp" : "Rp") + num(Math.abs(n))
}

export function MaklonCalculatorSection() {
  // Step 1: Modal maklon state
  const [qty, setQty] = useState(1000)
  const [unit, setUnit] = useState(22_000)
  const [bpom, setBpom] = useState(true)
  const [hki, setHki] = useState(true)

  // Step 2: Skema harga jual state
  const [price, setPrice] = useState(79_000)
  const [mp, setMp] = useState(10)
  const [aff, setAff] = useState(10)
  const [ads, setAds] = useState(20)

  // Calculations (matching D:\HARAKA-BACKUP\PA AKBAR\haraka-erfi-simulasi-maklon.html)
  const prod = qty * unit
  const legal = (bpom ? BPOM_FEE : 0) + (hki ? HKI_FEE : 0)
  const total = prod + legal
  const allin = total / qty
  const pct = mp + aff + ads

  const calc = (p: number) => {
    const net = p * (1 - pct / 100)
    const bep = net > 0 ? Math.ceil(total / net) : Infinity
    const sisa = net * qty - total
    const bepText = bep <= qty ? `${num(bep)} pcs` : "belum tercapai"
    return { net, bep, sisa, bepText }
  }

  const current = calc(price)
  const cut = (price * pct) / 100
  const sisaPcs = current.net - allin
  const omzet = price * qty

  const waText = encodeURIComponent(
    `Halo Admin PT Haraka Erfi, saya sudah menghitung simulasi modal maklon:\n\n` +
      `• Jumlah produksi: ${num(qty)} pcs\n` +
      `• Estimasi modal/pcs: ${rp(unit)}\n` +
      `• Notifikasi BPOM: ${bpom ? "Ya (Rp3.500.000)" : "Tidak"}\n` +
      `• Pendaftaran merek (HKI): ${hki ? "Ya (Rp2.500.000)" : "Tidak"}\n` +
      `• Total modal awal: ${rp(total)}\n` +
      `• Target harga jual: ${rp(price)} (balik modal di ${current.bepText})\n\n` +
      `Mohon bantuan untuk penawaran resmi dan tahapan sampel R&D selanjutnya. Terima kasih!`,
  )
  const waUrl = `https://wa.me/6283137030656?text=${waText}`

  return (
    <section
      id="simulasi"
      className="section-padding-y bg-cream scroll-mt-16 overflow-hidden"
    >
      <div className="container-default">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          className="mb-10 max-w-[720px] md:mb-12"
        >
          <SectionLabel>Simulasi Modal</SectionLabel>
          <h2 className="text-ink-900 mb-4 font-sans text-3xl leading-tight font-bold tracking-tight sm:text-4xl md:text-5xl">
            Simulasi Modal Maklon &amp;{" "}
            <span className="text-gold-deep font-serif font-normal italic">
              Skema Harga Jual
            </span>
          </h2>
          <p className="text-ink-700 font-sans text-base leading-relaxed font-normal">
            Geser angkanya, total modal awal dan estimasi balik modal langsung terhitung otomatis.
            Ini simulasi awal untuk perencanaan brand, bukan penawaran resmi.
          </p>
        </motion.div>

        {/* Market Insight Strip */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="border-gold-warm/35 mb-12 rounded-2xl border bg-white p-6 shadow-sm sm:p-7"
        >
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:items-center">
            <div>
              <div className="text-navy font-sans text-2xl font-extrabold sm:text-3xl">
                2,4 juta pcs
              </div>
              <div className="text-ink-500 mt-1 font-sans text-xs leading-relaxed sm:text-sm">
                terjual dari 30 skincare terlaris dalam 30 hari
              </div>
            </div>
            <div>
              <div className="text-navy font-sans text-2xl font-extrabold sm:text-3xl">
                Rp65,31 miliar
              </div>
              <div className="text-ink-500 mt-1 font-sans text-xs leading-relaxed sm:text-sm">
                estimasi omzet 30 produk tersebut
              </div>
            </div>
            <div>
              <div className="text-gold-deep font-sans text-2xl font-extrabold sm:text-3xl">
                87%
              </div>
              <div className="text-ink-500 mt-1 font-sans text-xs leading-relaxed sm:text-sm">
                penjualannya datang dari konten video
              </div>
            </div>
            <div className="border-border lg:border-l lg:pl-6">
              <div className="text-gold-deep mb-1 flex items-center gap-1.5 font-sans text-xs font-bold uppercase tracking-wider">
                <TrendingUp className="h-3.5 w-3.5" />
                Data Pasar
              </div>
              <p className="text-ink-500 mb-0 font-sans text-xs leading-relaxed">
                Sumber: KaloData, TikTok Shop Indonesia, 1–30 November 2026. Omzet bukan laba.
              </p>
            </div>
          </div>
        </motion.div>

        {/* STEP 1: Simulasi Modal Maklon */}
        <div className="mb-14 md:mb-16">
          <div className="mb-6">
            <span className="text-gold-deep font-sans text-xs font-bold tracking-widest uppercase">
              Langkah 1
            </span>
            <h3 className="text-ink-900 mt-1 font-sans text-2xl font-bold tracking-tight sm:text-3xl">
              Simulasi modal maklon
            </h3>
            <p className="text-ink-700 mt-1 mb-0 max-w-2xl font-sans text-sm sm:text-base">
              Geser jumlah produksi, perkiraan modal per pcs, dan komponen legalitas untuk melihat
              total modal awal brand Anda.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
            {/* Step 1 Controls (7 cols) */}
            <div className="border-border space-y-6 rounded-2xl border bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
              {/* Qty Slider */}
              <div>
                <label
                  htmlFor="simulasi-qty"
                  className="text-ink-900 flex items-center justify-between gap-3 font-sans text-sm font-bold sm:text-base"
                >
                  <span>Jumlah produksi</span>
                  <span className="text-gold-deep font-extrabold">{num(qty)} pcs</span>
                </label>
                <input
                  id="simulasi-qty"
                  type="range"
                  min={1000}
                  max={10000}
                  step={500}
                  value={qty}
                  onChange={(e) => setQty(Number(e.target.value))}
                  className="simulasi-range"
                />
                <div className="text-ink-500 flex justify-between font-sans text-xs">
                  <span>1.000 pcs</span>
                  <span>10.000 pcs</span>
                </div>
              </div>

              {/* Unit Cost Slider */}
              <div>
                <label
                  htmlFor="simulasi-unit"
                  className="text-ink-900 flex items-center justify-between gap-3 font-sans text-sm font-bold sm:text-base"
                >
                  <span>Estimasi modal per pcs</span>
                  <span className="text-gold-deep font-extrabold">{rp(unit)}</span>
                </label>
                <input
                  id="simulasi-unit"
                  type="range"
                  min={22000}
                  max={60000}
                  step={500}
                  value={unit}
                  onChange={(e) => setUnit(Number(e.target.value))}
                  className="simulasi-range"
                />
                <p className="text-ink-500 mt-1 mb-0 font-sans text-xs">
                  Mulai Rp22.000. Naik sesuai bahan aktif dan jenis kemasan yang dipilih.
                </p>
              </div>

              {/* Legalitas Checkboxes */}
              <div className="border-border space-y-2.5 border-t pt-5">
                <div className="text-ink-900 mb-1 font-sans text-sm font-bold sm:text-base">
                  Legalitas
                </div>

                <label className="border-border hover:border-gold-warm/60 flex min-h-[48px] cursor-pointer items-center justify-between gap-3 rounded-xl border bg-cream-100/60 px-4 py-2.5 transition-colors">
                  <span className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={bpom}
                      onChange={(e) => setBpom(e.target.checked)}
                      className="sr-only"
                    />
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-md border transition-colors ${
                        bpom
                          ? "bg-navy border-navy text-gold-warm"
                          : "border-ink-300 bg-white"
                      }`}
                    >
                      {bpom && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                    </span>
                    <span className="text-ink-900 font-sans text-sm font-medium">
                      Notifikasi BPOM
                    </span>
                  </span>
                  <strong className="text-ink-900 font-sans text-sm font-bold">
                    {rp(BPOM_FEE)}
                  </strong>
                </label>

                <label className="border-border hover:border-gold-warm/60 flex min-h-[48px] cursor-pointer items-center justify-between gap-3 rounded-xl border bg-cream-100/60 px-4 py-2.5 transition-colors">
                  <span className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={hki}
                      onChange={(e) => setHki(e.target.checked)}
                      className="sr-only"
                    />
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-md border transition-colors ${
                        hki
                          ? "bg-navy border-navy text-gold-warm"
                          : "border-ink-300 bg-white"
                      }`}
                    >
                      {hki && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                    </span>
                    <span className="text-ink-900 font-sans text-sm font-medium">
                      Pendaftaran merek (HKI)
                    </span>
                  </span>
                  <strong className="text-ink-900 font-sans text-sm font-bold">
                    {rp(HKI_FEE)}
                  </strong>
                </label>

                <div className="border-border/70 flex min-h-[48px] items-center justify-between gap-3 rounded-xl border border-dashed px-4 py-2.5">
                  <span className="text-ink-700 pl-8 font-sans text-sm font-medium">
                    Sertifikasi Halal
                  </span>
                  <span className="text-gold-deep bg-gold-pale/70 rounded-full px-3 py-1 font-sans text-xs font-semibold">
                    Hubungi tim untuk estimasi
                  </span>
                </div>
              </div>
            </div>

            {/* Step 1 Summary Card (5 cols) */}
            <div className="bg-navy text-cream-50 border-gold-warm/30 space-y-5 rounded-2xl border p-6 shadow-2xl sm:p-8 lg:col-span-5">
              <div className="flex items-center justify-between">
                <span className="text-ink-300 flex items-center gap-2 font-sans text-sm font-bold">
                  <Calculator className="text-gold-warm h-4 w-4" />
                  Total modal awal
                </span>
                <span className="bg-gold-warm/15 border-gold-warm/30 text-gold-warm rounded-full border px-2.5 py-0.5 font-sans text-[11px] font-bold">
                  1 Brand • 1 Produk
                </span>
              </div>

              <div className="text-gold-warm font-sans text-4xl leading-none font-extrabold tracking-tight sm:text-5xl">
                {rp(total)}
              </div>

              <div className="border-cream-50/15 space-y-3 border-t pt-4 font-sans text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-ink-300">Biaya produksi</span>
                  <strong className="text-cream-50 font-bold">{rp(prod)}</strong>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-ink-300">Legalitas</span>
                  <strong className="text-cream-50 font-bold">{rp(legal)}</strong>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-ink-300">Modal per pcs (sudah termasuk legalitas)</span>
                  <strong className="text-gold-warm font-bold">{rp(allin)}</strong>
                </div>
              </div>

              <p className="text-ink-300 mb-0 font-sans text-xs leading-relaxed">
                Belum termasuk biaya iklan, konten, dan pengiriman.
              </p>

              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackWhatsAppClick("simulasi-maklon")}
                className="bg-gold-warm hover:bg-gold-deep text-navy group flex h-13 w-full items-center justify-center gap-2 rounded-xl font-sans text-sm font-bold shadow-lg transition-all duration-200 hover:text-white sm:text-base"
              >
                Minta Penawaran Resmi
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </a>
            </div>
          </div>
        </div>

        {/* STEP 2: Skema Harga Jual */}
        <div>
          <div className="mb-6">
            <span className="text-gold-deep font-sans text-xs font-bold tracking-widest uppercase">
              Langkah 2
            </span>
            <h3 className="text-ink-900 mt-1 font-sans text-2xl font-bold tracking-tight sm:text-3xl">
              Skema harga jual
            </h3>
            <p className="text-ink-700 mt-1 mb-0 max-w-2xl font-sans text-sm sm:text-base">
              Pilih skema harga atau geser harga jual dan potongan penjualan sendiri. Hitungannya
              otomatis mengikuti modal di atas.
            </p>
          </div>

          {/* 3 Tier Buttons */}
          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            {TIERS.map((tier) => {
              const t = calc(tier.price)
              const active = price === tier.price
              return (
                <button
                  key={tier.name}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setPrice(tier.price)}
                  className={`flex cursor-pointer flex-col gap-1.5 rounded-2xl border-2 p-5 text-left transition-all duration-200 ${
                    active
                      ? "bg-navy border-gold-warm text-cream-50 shadow-lg"
                      : "border-border hover:border-gold-warm/60 bg-white text-ink-900"
                  }`}
                >
                  <span
                    className={`font-sans text-xs font-bold tracking-wider uppercase ${
                      active ? "text-gold-warm" : "text-gold-deep"
                    }`}
                  >
                    Skema {tier.name}
                    {active ? " · dipilih" : ""}
                  </span>
                  <span className="font-sans text-2xl font-extrabold sm:text-3xl">
                    {rp(tier.price)}
                  </span>
                  <span
                    className={`font-sans text-xs sm:text-sm ${
                      active ? "text-cream-50/90" : "text-ink-700"
                    }`}
                  >
                    Balik modal di <strong className="font-semibold">{t.bepText}</strong>
                  </span>
                  <span
                    className={`font-sans text-xs sm:text-sm ${
                      active ? "text-ink-300" : "text-ink-500"
                    }`}
                  >
                    Sisa kalau habis:{" "}
                    <strong className={active ? "text-gold-warm" : "text-ink-900"}>
                      {rp(t.sisa)}
                    </strong>
                  </span>
                </button>
              )
            })}
          </div>

          {/* Step 2 Grid: Sliders + Breakdown */}
          <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
            {/* Step 2 Sliders (7 cols) */}
            <div className="border-border space-y-5 rounded-2xl border bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
              <div>
                <label
                  htmlFor="simulasi-price"
                  className="text-ink-900 flex items-center justify-between gap-3 font-sans text-sm font-bold sm:text-base"
                >
                  <span>Harga jual per pcs</span>
                  <span className="text-gold-deep font-extrabold">{rp(price)}</span>
                </label>
                <input
                  id="simulasi-price"
                  type="range"
                  min={35000}
                  max={150000}
                  step={1000}
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value))}
                  className="simulasi-range"
                />
                <div className="text-ink-500 flex justify-between font-sans text-xs">
                  <span>Rp35.000</span>
                  <span>Rp150.000</span>
                </div>
              </div>

              <div className="border-border border-t pt-4">
                <div className="text-ink-900 mb-3 font-sans text-sm font-bold sm:text-base">
                  Potongan penjualan{" "}
                  <span className="text-ink-500 font-normal">(asumsi, silakan ubah)</span>
                </div>

                <div className="space-y-3">
                  <div>
                    <label
                      htmlFor="simulasi-mp"
                      className="text-ink-700 flex items-center justify-between gap-3 font-sans text-sm"
                    >
                      <span>Fee marketplace</span>
                      <strong className="text-ink-900 font-bold">{mp}%</strong>
                    </label>
                    <input
                      id="simulasi-mp"
                      type="range"
                      min={0}
                      max={25}
                      step={1}
                      value={mp}
                      onChange={(e) => setMp(Number(e.target.value))}
                      className="simulasi-range"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="simulasi-aff"
                      className="text-ink-700 flex items-center justify-between gap-3 font-sans text-sm"
                    >
                      <span>Komisi affiliate</span>
                      <strong className="text-ink-900 font-bold">{aff}%</strong>
                    </label>
                    <input
                      id="simulasi-aff"
                      type="range"
                      min={0}
                      max={30}
                      step={1}
                      value={aff}
                      onChange={(e) => setAff(Number(e.target.value))}
                      className="simulasi-range"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="simulasi-ads"
                      className="text-ink-700 flex items-center justify-between gap-3 font-sans text-sm"
                    >
                      <span>Biaya iklan</span>
                      <strong className="text-ink-900 font-bold">{ads}%</strong>
                    </label>
                    <input
                      id="simulasi-ads"
                      type="range"
                      min={0}
                      max={40}
                      step={1}
                      value={ads}
                      onChange={(e) => setAds(Number(e.target.value))}
                      className="simulasi-range"
                    />
                  </div>
                </div>
              </div>

              <p className="border-border text-ink-500 mb-0 border-t pt-4 font-sans text-xs leading-relaxed">
                Patokan pasar: rata-rata harga 30 skincare terlaris TikTok Shop sekitar Rp26.800 per
                pcs, dengan rentang Rp1.729 sampai Rp140.274 (KaloData, November 2026).
              </p>
            </div>

            {/* Step 2 Breakdown Card (5 cols) */}
            <div className="border-gold-deep/80 space-y-5 rounded-2xl border-2 bg-white p-6 shadow-lg sm:p-8 lg:col-span-5">
              <div className="text-ink-500 font-sans text-xs font-bold tracking-wider uppercase">
                Hitungan per pcs
              </div>

              <div className="space-y-3 font-sans text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-ink-700">Harga jual</span>
                  <strong className="text-ink-900 font-bold">{rp(price)}</strong>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-ink-700">Potongan penjualan ({pct}%)</span>
                  <strong className="text-ink-900 font-bold">− {rp(cut)}</strong>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-ink-700">Modal per pcs, termasuk legalitas</span>
                  <strong className="text-ink-900 font-bold">− {rp(allin)}</strong>
                </div>
                <div className="border-border flex justify-between gap-3 border-t pt-3 text-base">
                  <span className="text-ink-900 font-bold">Sisa per pcs</span>
                  <strong
                    className={`font-extrabold ${
                      sisaPcs < 0 ? "text-error" : "text-success"
                    }`}
                  >
                    {rp(sisaPcs)}
                  </strong>
                </div>
              </div>

              {/* Batch Summary Box */}
              <div className="bg-cream border-border space-y-2.5 rounded-xl border p-4 font-sans text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-ink-700">Omzet kalau {num(qty)} pcs habis</span>
                  <strong className="text-ink-900 font-bold">{rp(omzet)}</strong>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-ink-700">Balik modal setelah terjual</span>
                  <strong className="text-ink-900 font-bold">{current.bepText}</strong>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-ink-700">Sisa setelah semua biaya</span>
                  <strong
                    className={`font-extrabold ${
                      current.sisa < 0 ? "text-error" : "text-success"
                    }`}
                  >
                    {rp(current.sisa)}
                  </strong>
                </div>
              </div>

              {/* Negative Margin Warning */}
              {current.sisa < 0 && (
                <div className="border-error/25 bg-error/10 text-error flex items-start gap-2.5 rounded-xl border p-3.5 font-sans text-xs leading-relaxed font-semibold sm:text-sm">
                  <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0" />
                  <span>
                    Di harga ini modal belum tertutup walau semua stok habis. Naikkan harga jual
                    atau turunkan potongan.
                  </span>
                </div>
              )}

              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackWhatsAppClick("simulasi-harga")}
                className="bg-gold-deep hover:bg-navy border-gold-deep/20 group flex h-13 w-full items-center justify-center gap-2 rounded-xl border font-sans text-sm font-bold text-white shadow-md transition-all duration-200 sm:text-base"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" className="text-gold-warm h-4 w-4 fill-current">
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.458L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.37 9.864-9.799.002-2.63-1.023-5.101-2.885-6.97C16.328 1.971 13.881 1.04 11.29 1.04c-5.408 0-9.803 4.364-9.807 9.795-.001 1.83.49 3.61 1.424 5.16l-.971 3.546 3.65-.947zm11.022-7.14c-.305-.152-1.803-.89-2.08-.99-.278-.101-.48-.152-.68.152-.2.303-.775.99-.95 1.189-.175.199-.35.224-.655.073-1.2-.6-2.083-1.03-2.923-2.47-.22-.38.22-.353.63-1.17.075-.152.038-.285-.019-.387-.057-.102-.48-1.157-.657-1.584-.173-.417-.365-.36-.5-.367-.13-.006-.279-.007-.428-.007-.15 0-.395.056-.602.285-.207.23-.79.773-.79 1.884 0 1.11.807 2.183.92 2.336.113.152 1.587 2.424 3.844 3.4c.537.232.957.37 1.283.474.54.172 1.03.147 1.416.09.43-.064 1.802-.738 2.053-1.452.25-.713.25-1.325.175-1.452-.075-.127-.278-.203-.583-.355z" />
                </svg>
                Diskusikan via WhatsApp
                <ArrowRight className="text-gold-warm h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
