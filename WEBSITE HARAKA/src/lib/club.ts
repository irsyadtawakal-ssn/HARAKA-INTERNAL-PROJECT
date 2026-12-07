// Data dan hitungan Haraka Brand Club. Angka dan data pasar diperbarui di file ini.

export const CS_NUMBER = "6283137030656"
export const UNIT_COST = 22_000
export const BPOM_FEE = 3_500_000
export const HKI_FEE = 2_500_000
export const SAMPLE_PRICE = 500_000
export const DATA_PERIOD = "1–30 November 2026"

// Hanya penanda tampilan ("pernah masuk di browser ini"), bukan bukti login. Login diperiksa server.
const MEMBER_HINT = "hbc_member"

export type Member = {
  nama: string
  email: string
  wa: string
  kota: string
  produk: string
  budget: string
  status: string
  sumber: string
  konten: string
  ref: string
  sampel?: { kode: string; rinci: string; n: number; total: number }
}

export const FORM_PRODUCTS = [
  "Belum tahu",
  "Serum",
  "Sunscreen",
  "Facial wash",
  "Moisturizer",
  "Toner",
  "Masker wajah",
  "Body care",
  "Parfum",
  "Hair care",
  "Lainnya",
]

export const BUDGETS = [
  "Di bawah Rp30 juta",
  "Rp30–50 juta",
  "Rp50–100 juta",
  "Di atas Rp100 juta",
  "Belum tahu",
]

export const STATUSES = ["Belum punya brand", "Sudah punya brand", "Reseller"]

export const PRODUCTS: { name: string; desc: string; insight: string }[] = [
  {
    name: "Serum",
    desc: "Niacinamide, peptide, vitamin C",
    insight: "Serum masuk 30 skincare terlaris TikTok Shop bulan November (peringkat 14).",
  },
  {
    name: "Sunscreen",
    desc: "Wajah dan badan",
    insight:
      "Produk tone up yang digabung sunscreen masuk peringkat 9 dari 30 skincare terlaris.",
  },
  {
    name: "Facial wash",
    desc: "Lagi naik di TikTok Shop",
    insight:
      "Lagi naik: 3 dari 4 produk yang tumbuh paling cepat minggu ini adalah facial wash (+79,5%, +64,4%, +60,8%). Ada 6 pembersih wajah di 30 besar.",
  },
  {
    name: "Moisturizer",
    desc: "Gel atau krim",
    insight:
      "Tone up cream ada di peringkat 2, dan paket krim siang + malam naik 119% dalam seminggu.",
  },
  {
    name: "Toner",
    desc: "Wajah atau badan",
    insight: "Ada 4 toner di 30 besar, 3 di antaranya body toner.",
  },
  {
    name: "Masker wajah",
    desc: "Sheet mask, clay mask",
    insight:
      "Produk nomor 1 terlaris bulan ini adalah sheet mask. Omzet terbesar juga dari masker isi 30 pcs: Rp6,65 miliar.",
  },
  {
    name: "Body lotion",
    desc: "Pakai bahan aktif",
    insight:
      "Belum masuk data 30 skincare terlaris bulan ini. Tim kami cek data kategori body care waktu analisa.",
  },
  {
    name: "Body scrub",
    desc: "Lulur, exfoliating",
    insight:
      "Belum masuk data 30 skincare terlaris bulan ini. Tim kami cek data kategori body care waktu analisa.",
  },
  {
    name: "Parfum",
    desc: "EDP, EDT, body mist",
    insight:
      "Di luar kategori skincare yang kami pantau. Tim kami cek data kategori parfum waktu analisa.",
  },
  {
    name: "Hair care",
    desc: "Shampoo, hair tonic",
    insight:
      "Di luar kategori skincare yang kami pantau. Tim kami cek data kategori hair care waktu analisa.",
  },
]

export const TRENDS: [string, string][] = [
  ["#1 Sheet mask", "produk paling banyak terjual bulan ini"],
  ["#2 Tone up cream", "3 produk tone up masuk 30 besar"],
  ["Facial wash", "3 produk naik 60–79% dalam seminggu"],
  ["Paket krim", "siang dan malam naik 119% dalam seminggu"],
  ["Body toner", "3 produk masuk 30 besar"],
  ["Rp26.800", "rata-rata harga per pcs, rentang Rp1.729 sampai Rp140.274"],
  ["21 dari 30", "produk terlaris dari 4 jenis: pembersih wajah, masker, paket, toner"],
  ["87%", "penjualan datang dari video"],
]

export const ORDER_STEPS = [
  "Pesanan sampel diterima",
  "Menunggu pembayaran",
  "Sampel dibuat tim R&D",
  "Sampel dikirim",
  "Approval formula",
  "BPOM dan merek",
  "Produksi",
  "QC dan pengiriman",
]

export const CHECKLIST = [
  "Nama brand (cek dulu belum dipakai orang)",
  "Logo dan konsep kemasan (boleh dibantu tim desain)",
  "Target harga jual",
  "Dokumen legalitas (daftarnya dikirim tim Haraka)",
  "Rencana jualan: marketplace, reseller, atau toko sendiri",
]

// Jawaban pasti untuk pertanyaan yang sering muncul. Pertanyaan lain diteruskan ke AI Rara.
const FAQ: [RegExp, string][] = [
  [
    /bpom|izin edar|notifikasi/i,
    "Biaya notifikasi BPOM Rp3.500.000 per produk, dan diurus tim Haraka. Pendaftaran merek (HKI) Rp2.500.000.",
  ],
  [
    /hki|merek|haki|trademark/i,
    "Pendaftaran merek (HKI) Rp2.500.000, dibantu tim Haraka. Sebaiknya cek nama brand dulu sebelum cetak kemasan.",
  ],
  [
    /sampel|sample|contoh produk/i,
    'Sampel Rp500.000 per produk. Bisa dipesan langsung di bagian "Pesan sampel". Sampel bisa direvisi sampai cocok.',
  ],
  [
    /moq|minimal|minimum|berapa pcs/i,
    "Minimal produksi mulai 1.000 pcs per produk, dengan modal produksi mulai Rp22.000 per pcs. Angka pastinya tergantung produk dan kemasan.",
  ],
  [
    /modal|biaya|harga produksi|budget/i,
    'Estimasi mulai Rp28 juta untuk 1 produk: produksi 1.000 pcs × Rp22.000, BPOM Rp3,5 juta, dan merek Rp2,5 juta. Coba atur angkanya di bagian "Analisa produk".',
  ],
  [
    /untung|margin|cuan|harga jual/i,
    "Contoh: modal mulai Rp22.000, dijual Rp100.000, untung kotornya Rp78.000 per pcs. Kalau 1.000 pcs habis, untung kotornya Rp78 juta.",
  ],
  [
    /laris|laku|tren|trend/i,
    "Bulan ini yang paling laku: sheet mask (peringkat 1), tone up cream (peringkat 2), dan facial wash yang naik 60–79% dalam seminggu.",
  ],
]

export function faqAnswer(question: string): string {
  return FAQ.find(([pattern]) => pattern.test(question))?.[1] ?? ""
}

export function recommendations(budget: string): [string, string][] {
  if (budget.includes("bawah") || budget.includes("Belum") || !budget) {
    return [
      ["Facial wash", "Paling aman buat produk pertama"],
      ["Masker wajah", "Harga terjangkau, paling laku"],
      ["Toner", "Pesaing belum sepadat facial wash"],
    ]
  }
  if (budget.includes("30–50")) {
    return [
      ["Facial wash", "Hero product, lagi naik"],
      ["Moisturizer", "Pasangan facial wash"],
      ["Masker wajah", "Buat paket bundling"],
    ]
  }
  return [
    ["Moisturizer", "Paket siang + malam lagi naik"],
    ["Facial wash", "Dipakai tiap hari, cepat habis"],
    ["Serum", "Naikin nilai per pesanan"],
  ]
}

export const rupiah = (n: number) => "Rp" + Math.round(n).toLocaleString("id-ID")

/** Mengubah +62/62 menjadi 08 dan membuang karakter selain angka. */
export function normalizeWa(value: string) {
  const digits = value.replace(/\D/g, "")
  return digits.startsWith("62") ? "0" + digits.slice(2) : digits
}

export const isValidWa = (wa: string) => /^08\d{8,12}$/.test(wa)

export function waLink(lines: string[]) {
  return `https://wa.me/${CS_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`
}

export function passwordProblem(password: string): string {
  if (password.length < 8) return "Password minimal 8 karakter."
  if (!/[a-zA-Z]/.test(password) || !/\d/.test(password)) return "Password harus berisi huruf dan angka."
  return ""
}

export const hasMemberHint = () => {
  try {
    return localStorage.getItem(MEMBER_HINT) === "1"
  } catch {
    return false
  }
}

export function setMemberHint(on: boolean) {
  try {
    if (on) localStorage.setItem(MEMBER_HINT, "1")
    else localStorage.removeItem(MEMBER_HINT)
    localStorage.removeItem("hbc_me") // data versi lama tidak disimpan di browser lagi
  } catch {
    // Mode privat: hanya penanda yang hilang.
  }
}

export type ApiResult = {
  ok: boolean
  error?: string
  member?: Member | null
  /** Hanya terisi kalau email data login gagal terkirim. */
  password?: string
  message?: string
  sampel?: Member["sampel"]
}

async function post(url: string, body: object): Promise<ApiResult> {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      keepalive: true,
    })
    const data = await res.json().catch(() => ({}))
    return { ...data, ok: res.ok }
  } catch {
    return { ok: false, error: "Belum terkirim. Periksa koneksi lalu coba lagi." }
  }
}

/** Daftar, masuk, keluar, dan urusan password. */
export const memberAuth = (body: object) => post("/api/club/auth", body)

/** Satu tindakan member (pesan sampel, minta ditelepon, dan lainnya). */
export const memberAction = (jenis: string, extra: object = {}) =>
  post("/api/club", { ...extra, jenis })