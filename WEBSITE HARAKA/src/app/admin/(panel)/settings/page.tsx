import { notFound } from "next/navigation"
import { ActionForm, SubmitButton } from "@/components/admin/forms"
import { PageHeader, btn, btnGhost, card, input } from "@/components/admin/ui"
import { requireAdmin } from "@/lib/server/admin-auth"
import { SettingKey, canStoreSecrets, getSettings } from "@/lib/server/settings"
import { saveSettingsAction, testMailAction } from "../../actions"

const label = "text-ink-900 flex flex-col gap-1 font-sans text-sm font-bold"
const hint = "text-ink-500 font-sans text-xs font-normal"

export default async function SettingsPage() {
  const admin = await requireAdmin()
  if (!admin.isGod) notFound()
  const settings = await getSettings()

  const field = (
    name: Exclude<SettingKey, "smtp_password">,
    title: string,
    placeholder: string,
    help?: string,
  ) => (
    <label className={label}>
      {title}
      <input
        key={settings[name]}
        name={name}
        defaultValue={settings[name]}
        placeholder={placeholder}
        autoComplete="off"
        spellCheck={false}
        className={`${input} font-normal`}
      />
      {help && <span className={hint}>{help}</span>}
    </label>
  )

  return (
    <>
      <PageHeader title="Pengaturan API" intro="Hanya terlihat oleh Godadmin." />

      <ActionForm action={saveSettingsAction} className="flex flex-col gap-3">
        <fieldset className={`${card} grid gap-4 p-5 sm:grid-cols-2`}>
          <h2 className="text-ink-900 font-sans text-base font-extrabold sm:col-span-2">
            Email (SMTP)
          </h2>
          {field("smtp_host", "Host SMTP", "smtp.gmail.com")}
          {field("smtp_port", "Port", "465")}
          <label className={label}>
            Keamanan
            <select
              key={settings.smtp_security}
              name="smtp_security"
              defaultValue={settings.smtp_security || "ssl"}
              className={`${input} font-normal`}
            >
              <option value="ssl">SSL/TLS (biasanya port 465)</option>
              <option value="starttls">STARTTLS (biasanya port 587)</option>
              <option value="none">Tanpa enkripsi wajib</option>
            </select>
          </label>
          {field("smtp_user", "Username SMTP", "akun@domain.com")}
          <label className={label}>
            Password SMTP
            <input
              name="smtp_password"
              type="password"
              autoComplete="new-password"
              placeholder={settings.smtp_password ? "Sudah tersimpan" : "Belum diisi"}
              className={`${input} font-normal`}
            />
            <span className={hint}>
              Disimpan terenkripsi dan tidak pernah ditampilkan lagi. Kosongkan jika tidak diganti.
              {!canStoreSecrets() && " APP_SECRET belum diatur di server."}
            </span>
          </label>
          <label className="text-ink-700 flex items-center gap-2 font-sans text-sm">
            <input type="checkbox" name="clear_password" value="1" className="accent-gold-deep size-4" />
            Hapus password tersimpan
          </label>
          {field("smtp_from_name", "Nama pengirim", "Haraka Brand Club")}
          {field("smtp_from_email", "Email pengirim", "club@domain.com")}
        </fieldset>

        <fieldset className={`${card} grid gap-4 p-5`}>
          <h2 className="text-ink-900 font-sans text-base font-extrabold">Layanan lain</h2>
          {field(
            "sheet_url",
            "URL Google Sheet (Apps Script)",
            "https://script.google.com/macros/s/.../exec",
            "Kosongkan untuk memakai pengaturan bawaan server.",
          )}
          {field(
            "rara_url",
            "URL AI Pakar Kosmetik",
            "https://misskosmetik.harakaerfi.com/api/chat",
            "Kosongkan untuk memakai alamat bawaan.",
          )}
        </fieldset>

        <SubmitButton className={btn}>Simpan pengaturan</SubmitButton>
      </ActionForm>

      <div className={`${card} mt-3 p-5`}>
        <ActionForm action={testMailAction} className="flex flex-wrap items-end gap-2">
          <label className={`${label} min-w-0 flex-1`}>
            Tes kirim email (simpan pengaturan dulu)
            <input name="to" type="email" required placeholder="email tujuan" className={`${input} font-normal`} />
          </label>
          <SubmitButton className={btnGhost}>Kirim tes</SubmitButton>
        </ActionForm>
      </div>
    </>
  )
}
