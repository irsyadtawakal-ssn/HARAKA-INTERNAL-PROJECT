"use client"

import { ReactNode, useEffect, useRef } from "react"
import { X } from "lucide-react"

/**
 * Modal memakai <dialog> bawaan browser: fokus terkunci di dalamnya dan Esc menutup. Isinya tetap
 * dirender saat tertutup, jadi form sudah siap begitu dibuka.
 */
export function Modal({
  open,
  title,
  onRequestClose,
  children,
}: {
  open: boolean
  title: string
  onRequestClose: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  // Menutup hanya kalau tekan DAN lepas di luar kotak, supaya blok teks yang meleset tidak menutup.
  const pressedOutside = useRef(false)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      dialog.querySelector<HTMLElement>("input:not([type=hidden]), select")?.focus()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault()
        onRequestClose()
      }}
      // Chrome bisa menutup paksa pada Esc kedua; samakan state-nya.
      onClose={() => open && onRequestClose()}
      onMouseDown={(event) => (pressedOutside.current = event.target === ref.current)}
      onClick={(event) => {
        if (pressedOutside.current && event.target === ref.current) onRequestClose()
      }}
      className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-md rounded-3xl bg-white p-0 shadow-2xl backdrop:bg-[rgba(14,51,42,0.55)] backdrop:backdrop-blur-sm"
    >
      <div className="p-6">
        <div className="mb-5 flex items-start justify-between gap-3">
          <h2 className="text-ink-900 font-sans text-xl font-extrabold tracking-tight">{title}</h2>
          <button
            type="button"
            onClick={onRequestClose}
            aria-label="Tutup"
            className="text-ink-500 hover:bg-cream-100 -mt-1 -mr-2 grid size-10 shrink-0 place-items-center rounded-xl"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
