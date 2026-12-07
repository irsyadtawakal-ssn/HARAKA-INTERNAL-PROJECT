"use client"

import { useState } from "react"
import { fieldClass, labelClass } from "@/components/club/signup-form"
import { BPOM_FEE, HKI_FEE, PRODUCTS, UNIT_COST, rupiah } from "@/lib/club"

export function ProductAnalysis({
  product,
  onProduct,
  onSample,
}: {
  product: string
  onProduct: (name: string) => void
  onSample: () => void
}) {
  const [qty, setQty] = useState(1000)
  const [price, setPrice] = useState(100_000)

  const production = qty * UNIT_COST
  const capital = production + BPOM_FEE + HKI_FEE
  const profit = price - UNIT_COST
  const breakEven = Math.ceil(capital / price)

  const row = (label: string, value: string, accent = false) => (
    <div className="flex justify-between gap-3 font-sans text-sm">
      <span>{label}</span>
      <b className={accent ? "text-gold-warm text-base" : ""}>{value}</b>
    </div>
  )

  return (
    <div className="grid gap-3 lg:grid-cols-2">
      <div className="border-border rounded-2xl border bg-white p-5 sm:p-6">
        <label htmlFor="analisa-produk" className={labelClass}>
          Produk
        </label>
        <select
          id="analisa-produk"
          value={product}
          onChange={(e) => onProduct(e.target.value)}
          className={`${fieldClass} mb-4`}
        >
          {PRODUCTS.map((p) => (
            <option key={p.name}>{p.name}</option>
          ))}
        </select>

        <label htmlFor="analisa-qty" className={labelClass}>
          Jumlah produksi
        </label>
        <select
          id="analisa-qty"
          value={qty}
          onChange={(e) => setQty(Number(e.target.value))}
          className={`${fieldClass} mb-4`}
        >
          {[1000, 2000, 3000, 5000].map((n) => (
            <option key={n} value={n}>
              {n.toLocaleString("id-ID")} pcs
            </option>
          ))}
        </select>

        <label htmlFor="analisa-harga" className={`${labelClass} flex justify-between`}>
          <span>Rencana harga jual</span>
          <span className="text-gold-deep">{rupiah(price)}</span>
        </label>
        <input
          id="analisa-harga"
          type="range"
          min={35_000}
          max={200_000}
          step={1000}
          value={price}
          onChange={(e) => setPrice(Number(e.target.value))}
          className="accent-gold-deep min-h-11 w-full"
        />
        <p className="bg-gold-pale text-ink-900 mt-3 rounded-xl p-3 font-sans text-sm">
          {PRODUCTS.find((p) => p.name === product)?.insight}
        </p>
      </div>

      <div className="bg-navy flex flex-col gap-3 rounded-2xl p-5 text-white sm:p-6" aria-live="polite">
        <div className="text-ink-300 font-sans text-xs">
          Hasil analisa {product}, {qty.toLocaleString("id-ID")} pcs
        </div>
        {row("Modal produksi (mulai Rp22.000/pcs)", rupiah(production))}
        {row("BPOM + pendaftaran merek", rupiah(BPOM_FEE + HKI_FEE))}
        <div className="border-t border-white/15 pt-3">
          {row("Total modal awal", rupiah(capital))}
        </div>
        {row("Untung kotor per pcs", rupiah(profit), true)}
        {row("Untung kotor kalau habis", rupiah(profit * qty), true)}
        {row(
          "Modal balik setelah terjual",
          breakEven <= qty ? `${breakEven.toLocaleString("id-ID")} pcs` : "belum tercapai",
        )}
        <p className="text-ink-300 font-sans text-xs">
          Untung kotor = harga jual dikurangi modal produksi. Harga per produk bisa beda tergantung
          bahan dan kemasan.
        </p>
        <button
          type="button"
          onClick={onSample}
          className="bg-gold-warm text-navy mt-auto min-h-12 rounded-full font-sans text-sm font-extrabold"
        >
          Pesan sampel produk ini
        </button>
      </div>
    </div>
  )
}
