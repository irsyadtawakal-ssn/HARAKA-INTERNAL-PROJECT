import { BookOpen, Calculator, Gift, MessageCircle, Ticket, TrendingUp } from "lucide-react"

const GIFTS = [
  { short: "Ebook", title: "Ebook Juragan Skincare dari Nol", text: "13 halaman, dari modal sampai punya brand.", Icon: BookOpen },
  { short: "Analisa modal", title: "Analisa modal dan untung", text: "Dihitung dari produk yang kamu pilih.", Icon: Calculator },
  { short: "Produk laris", title: "Skincare terlaris", text: "Lihat produk yang lagi dicari pembeli.", Icon: TrendingUp },
  { short: "Konsultasi", title: "Konsultasi gratis", text: "Tanya Pakar Kosmetik Haraka Erfi atau minta ditelepon tim Haraka.", Icon: MessageCircle },
  { short: "Potongan sampel", title: "Potongan biaya sampel", text: "Khusus pendaftar awal.", Icon: Ticket },
]

/** Sisi sambutan di halaman daftar/masuk: judul dan hadiah yang didapat member. */
export function ClubWelcome({ joining }: { joining: boolean }) {
  return (
    <div className="text-center lg:text-left">
      <span className="border-gold-warm/40 text-gold-warm inline-flex items-center gap-2 rounded-full border px-4 py-1.5 font-sans text-xs font-bold tracking-widest uppercase">
        <Gift className="size-4" aria-hidden />
        {joining ? "5 hadiah gratis" : "Member area"}
      </span>
      <h1 className="mt-4 font-sans text-3xl leading-tight font-extrabold tracking-tight text-white sm:text-5xl">
        Haraka Brand Club
      </h1>
      <p className="text-ink-300 mx-auto mt-3 max-w-md font-sans text-base sm:text-lg lg:mx-0">
        {joining
          ? "Daftar gratis untuk membuka Paket Calon Juragan Skincare."
          : "Senang ketemu lagi. Hadiah dan progres kamu masih tersimpan."}
      </p>

      {/* HP: ringkas supaya form langsung terlihat. */}
      <ul className="mt-5 flex flex-wrap justify-center gap-2 lg:hidden">
        {GIFTS.map(({ short, Icon }) => (
          <li
            key={short}
            className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 font-sans text-xs font-bold text-white"
          >
            <Icon className="text-gold-warm size-3.5" aria-hidden />
            {short}
          </li>
        ))}
      </ul>

      <ul className="mt-8 hidden max-w-md gap-3 lg:grid">
        {GIFTS.map(({ title, text, Icon }) => (
          <li
            key={title}
            className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-3.5"
          >
            <span className="bg-gold-warm text-navy grid size-11 shrink-0 place-items-center rounded-xl">
              <Icon className="size-5" aria-hidden />
            </span>
            <span>
              <span className="block font-sans text-sm font-extrabold text-white">{title}</span>
              <span className="text-ink-300 block font-sans text-sm">{text}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
