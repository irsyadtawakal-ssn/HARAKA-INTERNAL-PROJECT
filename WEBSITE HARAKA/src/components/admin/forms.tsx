"use client"

import { ReactNode, useActionState } from "react"
import { useFormStatus } from "react-dom"
import type { FormState } from "@/app/admin/actions"

export function SubmitButton({ className, children }: { className: string; children: ReactNode }) {
  const { pending } = useFormStatus()
  return (
    <button type="submit" disabled={pending} className={className}>
      {pending ? "Menyimpan..." : children}
    </button>
  )
}

/** Form yang menampilkan hasil server action, termasuk password/PIN sementara sekali tampil. */
export function ActionForm({
  action,
  className,
  children,
}: {
  action: (state: FormState, form: FormData) => Promise<FormState>
  className?: string
  children: ReactNode
}) {
  const [state, formAction] = useActionState(action, {})
  return (
    <form action={formAction} className={className}>
      {children}
      {state.message && (
        <p
          role="status"
          className={`w-full rounded-xl p-3 font-sans text-sm font-semibold ${
            state.ok ? "bg-gold-pale text-gold-deep" : "bg-red-50 text-red-800"
          }`}
        >
          {state.message}
          {state.secret && (
            <code className="text-navy mt-1 block text-base font-bold break-all select-all">
              {state.secret}
            </code>
          )}
        </p>
      )}
    </form>
  )
}
