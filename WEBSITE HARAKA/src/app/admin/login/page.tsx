import { redirect } from "next/navigation"
import { ActionForm, SubmitButton } from "@/components/admin/forms"
import { input } from "@/components/admin/ui"
import { currentAdmin } from "@/lib/server/admin-auth"
import { loginAction } from "../actions"

export default async function LoginPage() {
  if (await currentAdmin()) redirect("/admin")
  return (
    <main className="bg-navy relative grid min-h-screen place-items-center overflow-hidden p-4">
      <div
        aria-hidden
        className="bg-gold-warm/20 absolute -top-32 -right-24 size-96 rounded-full blur-3xl"
      />
      <div
        aria-hidden
        className="bg-gold-deep/50 absolute -bottom-40 -left-24 size-96 rounded-full blur-3xl"
      />
      <div className="bg-cream-100 relative w-full max-w-sm rounded-3xl p-7 shadow-2xl">
        <div className="mb-6">
          <p className="text-gold-deep font-sans text-xs font-bold tracking-widest uppercase">
            Haraka Brand Club
          </p>
          <h1 className="text-ink-900 font-sans text-2xl font-extrabold">Masuk dashboard</h1>
        </div>
        <ActionForm action={loginAction} className="flex flex-col gap-3">
          <label className="text-ink-900 flex flex-col gap-1 font-sans text-sm font-bold">
            Username
            <input name="username" autoComplete="username" required maxLength={64} className={input} />
          </label>
          <label className="text-ink-900 flex flex-col gap-1 font-sans text-sm font-bold">
            Password
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              required
              maxLength={128}
              className={input}
            />
          </label>
          <SubmitButton className="bg-gold-warm text-navy hover:bg-gold-deep mt-2 min-h-12 rounded-full font-sans text-sm font-extrabold transition-colors hover:text-white disabled:opacity-60">
            Masuk
          </SubmitButton>
        </ActionForm>
      </div>
    </main>
  )
}
