import { redirect } from "next/navigation"
import { FlaskConical, ShieldCheck, Users } from "lucide-react"
import { ActionForm, SubmitButton } from "@/components/admin/forms"
import { PasswordInput } from "@/components/club/password-input"
import { fieldClass, labelClass } from "@/components/club/field-styles"
import { currentAdmin } from "@/lib/server/admin-auth"
import { loginAction } from "../actions"

const POINTS = [
  { text: "Data member dan pendaftar", Icon: Users },
  { text: "Pesanan sampel dan permintaan", Icon: FlaskConical },
  { text: "Akses sesuai role masing-masing", Icon: ShieldCheck },
]

export default async function LoginPage() {
  if (await currentAdmin()) redirect("/admin")
  return (
    <main className="bg-navy relative grid min-h-screen place-items-center overflow-hidden p-4">
      <div
        aria-hidden
        className="bg-gold-warm/15 absolute -top-32 -right-24 size-[28rem] rounded-full blur-3xl"
      />
      <div
        aria-hidden
        className="bg-gold-deep/60 absolute -bottom-40 -left-32 size-[32rem] rounded-full blur-3xl"
      />
      <div className="relative grid w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl md:max-w-3xl md:grid-cols-2">
        <div className="bg-gold-deep hidden flex-col justify-between gap-10 p-9 md:flex">
          <span className="bg-gold-warm text-navy grid size-12 place-items-center rounded-2xl font-sans text-xl font-extrabold">
            H
          </span>
          <div>
            <p className="font-sans text-2xl leading-snug font-extrabold text-white">
              Kelola Haraka Brand Club dari satu tempat.
            </p>
            <ul className="mt-6 grid gap-3">
              {POINTS.map(({ text, Icon }) => (
                <li key={text} className="flex items-center gap-3 font-sans text-sm text-white/90">
                  <Icon className="text-gold-warm size-4.5" aria-hidden />
                  {text}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="p-7 sm:p-9">
          <p className="text-gold-deep font-sans text-xs font-bold tracking-widest uppercase">
            Haraka Brand Club
          </p>
          <h1 className="text-ink-900 mt-1 mb-6 font-sans text-2xl font-extrabold tracking-tight">
            Masuk dashboard
          </h1>
          <ActionForm action={loginAction} className="flex flex-col gap-4">
            <label className={labelClass}>
              Username
              <input
                name="username"
                autoComplete="username"
                required
                maxLength={64}
                className={`${fieldClass} mt-1.5`}
              />
            </label>
            <label className={labelClass}>
              Password
              <span className="mt-1.5 block">
                <PasswordInput
                  name="password"
                  autoComplete="current-password"
                  required
                  maxLength={128}
                  className={fieldClass}
                />
              </span>
            </label>
            <SubmitButton className="bg-gold-warm text-navy hover:bg-gold-deep mt-1 min-h-12 rounded-full font-sans text-base font-extrabold transition-colors hover:text-white disabled:cursor-wait disabled:opacity-60">
              Masuk
            </SubmitButton>
          </ActionForm>
        </div>
      </div>
    </main>
  )
}
