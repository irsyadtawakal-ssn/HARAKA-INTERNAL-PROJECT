"use client"

import { ReactNode, createContext, useContext, useState } from "react"
import {
  Member,
  PRODUCTS,
  isValidWa,
  memberAction,
  normalizeWa,
  recommendations,
  rupiah,
  waLink,
} from "@/lib/club"

export const EXPERT_NAME = "Pakar Kosmetik Haraka Erfi"

const FAILED = "Belum terkirim. Periksa koneksi lalu coba lagi."
const FALLBACK =
  'Pertanyaan ini aku teruskan ke tim Haraka biar jawabannya pas. Kamu akan dihubungi lewat WhatsApp, atau buka menu "Hubungi tim" untuk minta ditelepon kalau mau lebih cepat.'

export type Result = { ok: boolean; text: string }
export type Message = { from: "pakar" | "me"; text: string }

/**
 * Semua isian member disimpan di sini (bukan di tiap halaman), supaya pindah menu tidak menghapus
 * pilihan, isian form, atau chat, dan kiriman yang masih berjalan tidak bisa terkirim dua kali.
 */
function useClubState(member: Member, onChange: (member: Member) => void, onLogout: () => void) {
  const chosenFirst = PRODUCTS.some((p) => p.name === member.produk) ? member.produk : ""
  const [picks, setPicks] = useState<string[]>(chosenFirst ? [chosenFirst] : [])
  const [analysisProduct, setAnalysisProduct] = useState(
    chosenFirst || recommendations(member.budget)[0][0],
  )
  const [showTable, setShowTable] = useState(false)
  const [qty, setQty] = useState<Record<string, number>>({})
  const [catatan, setCatatan] = useState("")
  const [alamat, setAlamat] = useState("")
  const [sampleMsg, setSampleMsg] = useState<Result>()
  const [meet, setMeet] = useState({ tipe: "Kunjungan pabrik (Bekasi)", tgl: "", jam: "09.00" })
  const [meetMsg, setMeetMsg] = useState<Result>()
  const [callTime, setCallTime] = useState("Secepatnya")
  const [callNo, setCallNo] = useState(member.wa)
  const [callMsg, setCallMsg] = useState<Result>()
  const [checked, setChecked] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    {
      from: "pakar",
      text: `Halo ${member.nama.split(" ")[0]}, aku ${EXPERT_NAME}. Mau tanya soal biaya, BPOM, sampel, atau produk yang lagi laris? Tulis saja di bawah.`,
    },
  ])
  const [waiting, setWaiting] = useState(false)

  const sampleList = picks
    .map((name) => ({ name, n: qty[name] ?? 1 }))
    .filter((item) => item.n > 0)
  const sampleCount = sampleList.reduce((sum, item) => sum + item.n, 0)
  const chatLink = waLink([
    "Halo Haraka Erfi, saya member Haraka Brand Club.",
    "",
    `Nama: ${member.nama}`,
    `Kota: ${member.kota || "-"}`,
    `Budget: ${member.budget}`,
    `Kondisi: ${member.status}`,
    ...(picks.length ? [`Mau bikin: ${picks.join(", ")}`] : []),
  ])

  const toggle = (name: string) =>
    setPicks((list) => (list.includes(name) ? list.filter((p) => p !== name) : [...list, name]))

  async function orderSample() {
    if (busy) return
    if (!sampleCount || !alamat.trim()) {
      setSampleMsg({ ok: false, text: "Pilih minimal satu sampel dan isi alamat pengiriman." })
      return
    }
    setBusy(true)
    const res = await memberAction("Pesan sampel", { items: sampleList, alamat, catatan })
    setBusy(false)
    if (!res.ok || !res.sampel) {
      setSampleMsg({ ok: false, text: res.error ?? FAILED })
      return
    }
    onChange({ ...member, sampel: res.sampel })
    setSampleMsg({
      ok: true,
      text: `Pesanan ${res.sampel.kode} tercatat: ${res.sampel.rinci}, total ${rupiah(res.sampel.total)}. Tim Haraka akan mengirim cara pembayaran ke WhatsApp ${member.wa}.`,
    })
  }

  async function requestMeeting() {
    if (busy) return
    if (!meet.tgl) {
      setMeetMsg({ ok: false, text: "Pilih tanggalnya dulu." })
      return
    }
    setBusy(true)
    const res = await memberAction("Ajak ketemu", { ...meet, produk: picks })
    setBusy(false)
    setMeetMsg({
      ok: res.ok,
      text: res.ok
        ? `Jadwal diajukan: ${meet.tipe}, ${meet.tgl} jam ${meet.jam}. Tim Haraka akan konfirmasi ke WhatsApp ${member.wa}.`
        : (res.error ?? FAILED),
    })
  }

  async function requestCall() {
    if (busy) return
    const no = normalizeWa(callNo)
    if (!isValidWa(no)) {
      setCallMsg({ ok: false, text: "Nomor teleponnya belum benar." })
      return
    }
    setBusy(true)
    const res = await memberAction("Minta ditelepon", { nomor: no, waktu: callTime, produk: picks })
    setBusy(false)
    setCallMsg({
      ok: res.ok,
      text: res.ok
        ? `Tercatat. Tim Haraka akan menelepon ${no} (${callTime.toLowerCase()}).`
        : (res.error ?? FAILED),
    })
  }

  async function ask(raw: string) {
    const question = raw.trim()
    if (!question || waiting) return
    setMessages((list) => [...list, { from: "me", text: question }])
    setWaiting(true)

    let answer = ""
    try {
      const res = await fetch("/api/club/rara", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pertanyaan: question }),
      })
      answer = (await res.json()).jawaban ?? ""
    } catch {
      answer = ""
    }

    setWaiting(false)
    setMessages((list) => [...list, { from: "pakar", text: answer || FALLBACK }])
  }

  return {
    member,
    onLogout,
    chosenFirst,
    picks,
    toggle,
    analysisProduct,
    setAnalysisProduct,
    showTable,
    setShowTable,
    qty,
    setQty,
    catatan,
    setCatatan,
    alamat,
    setAlamat,
    sampleCount,
    sampleMsg,
    orderSample,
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
    checked,
    setChecked,
    busy,
    chatLink,
    messages,
    waiting,
    ask,
  }
}

const ClubContext = createContext<ReturnType<typeof useClubState> | null>(null)

export function MemberProvider({
  member,
  onChange,
  onLogout,
  children,
}: {
  member: Member
  onChange: (member: Member) => void
  onLogout: () => void
  children: ReactNode
}) {
  const state = useClubState(member, onChange, onLogout)
  return <ClubContext.Provider value={state}>{children}</ClubContext.Provider>
}

export function useClub() {
  const state = useContext(ClubContext)
  if (!state) throw new Error("useClub dipakai di luar MemberProvider")
  return state
}
