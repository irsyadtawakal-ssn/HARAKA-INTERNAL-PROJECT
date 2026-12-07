import Link from "next/link"
import { redirect } from "next/navigation"
import { ActionForm, SubmitButton } from "@/components/admin/forms"
import { btn, card, input } from "@/components/admin/ui"
import { currentAdmin } from "@/lib/server/admin-auth"
import { changePasswordAction } from "../actions"

export default async function ChangePasswordPage() {
  const admin = await currentAdmin()
  if (!admin) redirect("/admin/login")
  const field = (name: string, label: string, autoComplete: string) => (
    <label className="text-ink-900 flex flex-col gap-1 font-sans text-sm font-bold">
      {label}
      <input
        name={name}
        type="password"
        autoComplete={autoComplete}
        required
        maxLength={128}
        className={input}
      />
    </label>
  )
  return (
    <main className="bg-cream-100 grid min-h-screen place-items-center p-4">
      <div className={`${card} w-full max-w-sm p-6`}>
        <h1 className="text-ink-900 font-sans text-xl font-extrabold">Ganti password</h1>
        <p className="text-ink-500 mt-1 mb-4 font-sans text-sm">
          {admin.mustChangePassword
            ? "Password sementara harus diganti sebelum lanjut."
            : `Akun ${admin.username}.`}{" "}
          Minimal 12 karakter, berisi huruf dan angka.
        </p>
        <ActionForm action={changePasswordAction} className="flex flex-col gap-3">
          {field("current", "Password sekarang", "current-password")}
          {field("next", "Password baru", "new-password")}
          {field("repeat", "Ulangi password baru", "new-password")}
          <SubmitButton className={btn}>Simpan password</SubmitButton>
        </ActionForm>
        {!admin.mustChangePassword && (
          <Link href="/admin" className="text-gold-deep mt-4 block text-center font-sans text-sm font-bold">
            Kembali
          </Link>
        )}
      </div>
    </main>
  )
}
