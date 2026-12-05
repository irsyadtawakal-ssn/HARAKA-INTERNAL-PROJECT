"use client"

import { useEffect, useState } from "react"
import { SectionLabel } from "@/components/ui/section-label"
import { motion } from "motion/react"
import { ChevronLeft, ChevronRight, Expand, Factory, X } from "lucide-react"

interface FactoryPhoto {
  src: string
  alt: string
  tag: string
  caption: string
  objectPosition?: string
}

const rowOne: FactoryPhoto[] = [
  {
    src: "/images/pabrik/gedung-pabrik.jpg",
    alt: "Gedung Pabrik PT Haraka Erfi Kosmetindo Abadi tampak depan",
    tag: "Pabrik Bekasi",
    caption: "Gedung Pabrik PT Haraka Erfi Kosmetindo Abadi",
    objectPosition: "object-[50%_20%]",
  },
  {
    src: "/images/pabrik/resepsionis-kantor.jpg",
    alt: "Area Resepsionis dan Kantor PT Haraka Erfi Kosmetindo Abadi",
    tag: "Kantor & Resepsionis",
    caption: "Lobby Penyambutan Mitra Brand Haraka Erfi",
    objectPosition: "object-[50%_25%]",
  },
  {
    src: "/images/pabrik/lab-rd-skincare.jpg",
    alt: "Tim R&D melakukan riset dan formulasi skincare di laboratorium",
    tag: "Lab R&D",
    caption: "Riset & Formulasi Sampel oleh Tim R&D",
    objectPosition: "object-[50%_25%]",
  },
  {
    src: "/images/pabrik/aktivitas-pabrik-1.jpg",
    alt: "Konsultasi konsep produk dan formulasi bersama tim Haraka Erfi",
    tag: "Konsultasi Brand",
    caption: "Diskusi Konsep Brand & Spesifikasi Produk",
    objectPosition: "object-[50%_30%]",
  },
  {
    src: "/images/pabrik/mesin-mixing-cpkb.jpg",
    alt: "Proses mixing formula kosmetik dengan tangki stainless steel berstandar CPKB",
    tag: "Mixing CPKB",
    caption: "Tangki Mixing Industrial Berstandar CPKB",
  },
  {
    src: "/images/pabrik/aktivitas-pabrik-2.jpg",
    alt: "Operator produksi mengoperasikan mesin filling otomatis",
    tag: "Mesin Otomatis",
    caption: "Pengisian Produk dengan Mesin Filling Presisi",
    objectPosition: "object-[50%_25%]",
  },
  {
    src: "/images/pabrik/area-produksi-steril.jpg",
    alt: "Lini produksi steril dan penimbangan presisi oleh tim produksi",
    tag: "Produksi Steril",
    caption: "Lini Produksi & Penimbangan Bahan Terkontrol",
    objectPosition: "object-[50%_25%]",
  },
  {
    src: "/images/pabrik/aktivitas-pabrik-3.jpg",
    alt: "Pengisian dan penimbangan batch krim skincare",
    tag: "Batch Skincare",
    caption: "Pengisian Jar Krim Skincare & Kontrol Bobot",
  },
]

const rowTwo: FactoryPhoto[] = [
  {
    src: "/images/pabrik/aktivitas-pabrik-4.jpg",
    alt: "Tim produksi menangani pengisian jar krim di ruang bersih",
    tag: "Clean Room",
    caption: "Ruang Filling Sediaan Setengah Padat",
    objectPosition: "object-[50%_25%]",
  },
  {
    src: "/images/pabrik/lini-parfum-finishing.jpg",
    alt: "Mesin crimping dan finishing kemasan botol parfum",
    tag: "Lini Parfum",
    caption: "Crimping & Assembly Kemasan Parfum",
  },
  {
    src: "/images/pabrik/aktivitas-pabrik-5.jpg",
    alt: "Ragam sampel produk skincare, bodycare, dan haircare Haraka Erfi",
    tag: "Sampel Produk",
    caption: "Ragam Sampel Skincare, Bodycare & Haircare",
  },
  {
    src: "/images/pabrik/aktivitas-pabrik-6.jpg",
    alt: "Lini pengemasan botol parfum siap uji kualitas",
    tag: "Quality Control",
    caption: "Pemeriksaan Akhir Kemasan Botol Parfum",
  },
  {
    src: "/images/pabrik-parfum-1.jpg",
    alt: "Tim pengemasan menyusun produk siap kirim di lini konveyor",
    tag: "Packaging Line",
    caption: "Proses Pengemasan & Penyusunan Produk",
    objectPosition: "object-[50%_25%]",
  },
  {
    src: "/images/pabrik-parfum-2.jpg",
    alt: "Pengisian cairan parfum dengan mesin filling multi-nozzle",
    tag: "Filling Line",
    caption: "Pengisian Cairan dengan Mesin Multi-Nozzle",
    objectPosition: "object-[50%_25%]",
  },
  {
    src: "/images/pabrik-produksi.jpg",
    alt: "Proses crimping dan pengecekan kualitas kemasan parfum",
    tag: "Finishing & QC",
    caption: "Crimping Kemasan & Pengecekan Kualitas",
    objectPosition: "object-[50%_25%]",
  },
]

const allPhotos: FactoryPhoto[] = [...rowOne, ...rowTwo]

const badges = [
  "CPKB & BPOM",
  "ISO 22716",
  "Lab R&D Mandiri",
  "Jatisampurna, Bekasi",
]

export function FactoryGallerySection() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  useEffect(() => {
    if (activeIndex === null) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveIndex(null)
      } else if (e.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + allPhotos.length) % allPhotos.length,
        )
      } else if (e.key === "ArrowRight") {
        setActiveIndex((prev) => (prev === null ? null : (prev + 1) % allPhotos.length))
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [activeIndex])

  const activePhoto = activeIndex !== null ? allPhotos[activeIndex] : null

  return (
    <section
      id="fasilitas"
      className="section-padding-y bg-navy text-cream-50 scroll-mt-16 overflow-hidden"
    >
      <div className="container-default">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          className="mb-10 flex flex-col gap-6 lg:mb-14 lg:flex-row lg:items-end lg:justify-between"
        >
          <div className="max-w-[680px]">
            <SectionLabel dark>Fasilitas &amp; Produksi</SectionLabel>
            <h2 className="text-cream-50 mb-4 font-sans text-3xl leading-tight font-bold tracking-tight sm:text-4xl md:text-5xl">
              Intip Fasilitas{" "}
              <span className="text-gold-warm font-serif font-normal italic">
                Pabrik &amp; Laboratorium
              </span>{" "}
              Kami
            </h2>
            <p className="text-ink-300 max-w-[580px] font-sans text-base leading-relaxed font-normal">
              Dari ruang riset R&amp;D, tangki mixing industrial, lini filling otomatis, hingga
              pengemasan akhir di pabrik kami di Bekasi — seluruh proses berjalan dalam pengawasan
              ketat standar CPKB &amp; ISO 22716.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {badges.map((badge) => (
              <span
                key={badge}
                className="bg-navy-soft border-cream-50/15 text-cream-50/90 inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-sans text-xs font-semibold"
              >
                <Factory className="text-gold-warm h-3.5 w-3.5" />
                {badge}
              </span>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Dual-Row Opposing Animated Marquee */}
      <div className="relative space-y-5 select-none">
        {/* Edge Fades */}
        <div className="from-navy via-navy/60 pointer-events-none absolute top-0 bottom-0 left-0 z-10 w-10 bg-gradient-to-r to-transparent sm:w-20 md:w-32" />
        <div className="from-navy via-navy/60 pointer-events-none absolute top-0 right-0 bottom-0 z-10 w-10 bg-gradient-to-l to-transparent sm:w-20 md:w-32" />

        {/* Row 1: Scrolls Left */}
        <div className="overflow-hidden">
          <div className="animate-marquee-slow flex items-stretch gap-4 sm:gap-5">
            {[...rowOne, ...rowOne].map((photo, idx) => {
              const photoIndex = idx % rowOne.length
              return (
                <button
                  key={`r1-${idx}`}
                  type="button"
                  onClick={() => setActiveIndex(photoIndex)}
                  aria-label={`Perbesar foto: ${photo.caption}`}
                  className="group border-cream-50/10 hover:border-gold-warm/60 bg-navy-soft relative aspect-[4/3] w-[270px] flex-shrink-0 cursor-pointer overflow-hidden rounded-2xl border text-left shadow-lg transition-all duration-300 sm:w-[330px] md:w-[370px]"
                >
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    loading="lazy"
                    className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 ${
                      photo.objectPosition || "object-center"
                    }`}
                  />
                  <div className="from-navy/95 via-navy/35 absolute inset-0 bg-gradient-to-t to-transparent opacity-90 transition-opacity duration-300 group-hover:opacity-100" />
                  <div className="bg-navy/70 border-cream-50/20 text-cream-50 absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full border opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100">
                    <Expand className="h-3.5 w-3.5" />
                  </div>
                  <div className="absolute right-0 bottom-0 left-0 p-4">
                    <span className="bg-gold-warm/20 border-gold-warm/40 text-gold-warm mb-1.5 inline-block rounded-full border px-2.5 py-0.5 font-sans text-[10px] font-bold tracking-wider uppercase backdrop-blur-sm">
                      {photo.tag}
                    </span>
                    <p className="text-cream-50 mb-0 line-clamp-1 font-sans text-sm font-semibold">
                      {photo.caption}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Row 2: Scrolls Right */}
        <div className="overflow-hidden">
          <div className="animate-marquee-reverse flex items-stretch gap-4 sm:gap-5">
            {[...rowTwo, ...rowTwo].map((photo, idx) => {
              const photoIndex = rowOne.length + (idx % rowTwo.length)
              return (
                <button
                  key={`r2-${idx}`}
                  type="button"
                  onClick={() => setActiveIndex(photoIndex)}
                  aria-label={`Perbesar foto: ${photo.caption}`}
                  className="group border-cream-50/10 hover:border-gold-warm/60 bg-navy-soft relative aspect-[4/3] w-[270px] flex-shrink-0 cursor-pointer overflow-hidden rounded-2xl border text-left shadow-lg transition-all duration-300 sm:w-[330px] md:w-[370px]"
                >
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    loading="lazy"
                    className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 ${
                      photo.objectPosition || "object-center"
                    }`}
                  />
                  <div className="from-navy/95 via-navy/35 absolute inset-0 bg-gradient-to-t to-transparent opacity-90 transition-opacity duration-300 group-hover:opacity-100" />
                  <div className="bg-navy/70 border-cream-50/20 text-cream-50 absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full border opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100">
                    <Expand className="h-3.5 w-3.5" />
                  </div>
                  <div className="absolute right-0 bottom-0 left-0 p-4">
                    <span className="bg-gold-warm/20 border-gold-warm/40 text-gold-warm mb-1.5 inline-block rounded-full border px-2.5 py-0.5 font-sans text-[10px] font-bold tracking-wider uppercase backdrop-blur-sm">
                      {photo.tag}
                    </span>
                    <p className="text-cream-50 mb-0 line-clamp-1 font-sans text-sm font-semibold">
                      {photo.caption}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Subtle Interaction Hint */}
      <div className="container-default mt-6">
        <p className="text-ink-300/80 mb-0 text-center font-sans text-xs">
          Arahkan kursor ke galeri untuk menjeda • Klik foto mana saja untuk memperbesar
        </p>
      </div>

      {/* Interactive Lightbox Modal */}
      {activePhoto && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.caption}
          onClick={() => setActiveIndex(null)}
          className="bg-navy/95 fixed inset-0 z-[60] flex items-center justify-center p-4 backdrop-blur-md sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-navy-soft border-cream-50/15 relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border shadow-2xl"
          >
            {/* Top Bar */}
            <div className="border-cream-50/10 flex items-center justify-between border-b px-5 py-3.5">
              <div className="flex items-center gap-3">
                <span className="bg-gold-warm/15 border-gold-warm/30 text-gold-warm rounded-full border px-2.5 py-0.5 font-sans text-xs font-bold">
                  {activePhoto.tag}
                </span>
                <span className="text-ink-300 font-sans text-xs">
                  {activeIndex + 1} / {allPhotos.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label="Tutup pratinjau foto"
                className="text-cream-50/80 hover:text-cream-50 hover:bg-cream-50/10 rounded-lg p-1.5 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Image Display */}
            <div className="bg-navy relative flex min-h-[280px] flex-1 items-center justify-center p-3 sm:p-6">
              <img
                src={activePhoto.src}
                alt={activePhoto.alt}
                className="max-h-[65vh] w-auto max-w-full rounded-xl object-contain"
              />

              <button
                type="button"
                onClick={() =>
                  setActiveIndex((activeIndex - 1 + allPhotos.length) % allPhotos.length)
                }
                aria-label="Foto sebelumnya"
                className="bg-navy/80 border-cream-50/20 text-cream-50 hover:border-gold-warm hover:text-gold-warm absolute top-1/2 left-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border backdrop-blur-sm transition-colors sm:left-5"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={() => setActiveIndex((activeIndex + 1) % allPhotos.length)}
                aria-label="Foto berikutnya"
                className="bg-navy/80 border-cream-50/20 text-cream-50 hover:border-gold-warm hover:text-gold-warm absolute top-1/2 right-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border backdrop-blur-sm transition-colors sm:right-5"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            {/* Caption Bar */}
            <div className="border-cream-50/10 border-t px-5 py-3.5">
              <p className="text-cream-50 mb-0 font-sans text-sm font-semibold sm:text-base">
                {activePhoto.caption}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
