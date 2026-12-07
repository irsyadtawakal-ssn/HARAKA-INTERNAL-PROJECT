"use client"

import { InputHTMLAttributes, useState } from "react"
import { Eye, EyeOff } from "lucide-react"

/** Input password dengan tombol lihat/sembunyikan. */
export function PasswordInput({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  const [visible, setVisible] = useState(false)
  const Icon = visible ? EyeOff : Eye
  return (
    <span className="relative block">
      <input {...props} type={visible ? "text" : "password"} className={`${className} w-full !pr-12`} />
      <button
        type="button"
        onClick={() => setVisible(!visible)}
        aria-label={visible ? "Sembunyikan password" : "Lihat password"}
        aria-pressed={visible}
        className="text-ink-500 hover:text-gold-deep absolute inset-y-0 right-0 grid w-12 place-items-center rounded-r-xl"
      >
        <Icon className="size-4.5" aria-hidden />
      </button>
    </span>
  )
}
