"use client"

import { FormEvent, ReactNode, startTransition, useActionState, useEffect, useRef, useState } from "react"
import { Pencil, UserPlus } from "lucide-react"
import {
  FormState,
  createUserAction,
  resetUserPasswordAction,
  updateUserAction,
} from "@/app/admin/actions"
import { Modal } from "@/components/admin/modal"

// Hanya tampilan. Izin dan validasi tetap diperiksa server di setiap action.

type Role = { id: number; name: string }
type User = { id: number; name: string; role_id: number; active: boolean }
type Action = (state: FormState, form: FormData) => Promise<FormState>

const field =
  "border-ink-900/15 text-ink-900 focus:border-gold-deep focus:ring-gold-warm/50 aria-invalid:border-error aria-invalid:bg-red-50 min-h-11 w-full rounded-xl border bg-white px-3 font-sans text-sm font-normal outline-none focus:ring-4"
const primary =
  "bg-gold-deep hover:bg-navy min-h-11 rounded-xl px-5 font-sans text-sm font-bold text-white transition-colors disabled:cursor-wait disabled:opacity-60"
const ghost =
  "border-ink-900/15 text-ink-900 hover:border-gold-deep min-h-11 rounded-xl border bg-white px-4 font-sans text-sm font-bold transition-colors disabled:cursor-wait disabled:opacity-60"

/**
 * Dikirim lewat onSubmit supaya isian tidak dikosongkan React ketika server menolak.
 * `action` tetap dipasang agar form jalan walau JavaScript belum siap.
 */
function useModalAction(action: Action) {
  const [state, formAction, pending] = useActionState(action, {})
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    startTransition(() => formAction(data))
  }
  return { state, pending, form: { action: formAction, onSubmit } }
}

function Labelled({
  label,
  name,
  state,
  children,
}: {
  label: string
  name: string
  state: FormState
  children: ReactNode
}) {
  return (
    <label className="text-ink-900 flex flex-col gap-1 font-sans text-sm font-bold">
      {label}
      {children}
      {state.field === name && <span className="text-error text-xs font-semibold">{state.message}</span>}
    </label>
  )
}

/** Pesan yang tidak menempel ke satu kolom. */
function GeneralError({ state }: { state: FormState }) {
  if (state.ok || state.field || !state.message) return null
  return (
    <p role="alert" className="rounded-xl bg-red-50 p-3 font-sans text-sm font-semibold text-red-800">
      {state.message}
    </p>
  )
}

function Secret({ state }: { state: FormState }) {
  if (!state.secret) return null
  return (
    <div role="status" className="bg-gold-pale text-gold-deep rounded-xl p-4 font-sans text-sm font-semibold">
      {state.message}
      <code className="text-navy mt-2 block text-lg font-bold break-all select-all">{state.secret}</code>
    </div>
  )
}

/** Menjaga isian yang belum disimpan dan password yang hanya tampil sekali. */
function useDialog() {
  const [open, setOpen] = useState(false)
  // Berganti tiap ditutup, supaya form kembali bersih saat dibuka lagi.
  const [version, setVersion] = useState(0)
  const dirty = useRef(false)
  const secret = useRef(false)
  const close = () => {
    dirty.current = false
    secret.current = false
    setOpen(false)
    setVersion((v) => v + 1)
  }
  const requestClose = () => {
    if (secret.current && !window.confirm("Password ini hanya tampil sekali. Sudah dicatat?")) return
    if (!secret.current && dirty.current && !window.confirm("Buang perubahan yang belum disimpan?")) return
    close()
  }
  return { open, setOpen, version, dirty, secret, close, requestClose }
}

type Dialog = ReturnType<typeof useDialog>

function CreateForm({ roles, dialog }: { roles: Role[]; dialog: Dialog }) {
  const { state, pending, form } = useModalAction(createUserAction)
  useEffect(() => {
    if (state.secret) dialog.secret.current = true
  }, [state, dialog.secret])

  if (state.secret) {
    return (
      <div className="flex flex-col gap-4">
        <Secret state={state} />
        <button type="button" onClick={dialog.close} className={primary}>
          Sudah dicatat, selesai
        </button>
      </div>
    )
  }

  // Default ke role dengan akses paling kecil.
  const fallback = roles.at(-1)?.id
  return (
    <form {...form} onChange={() => (dialog.dirty.current = true)} className="flex flex-col gap-3">
      <Labelled label="Nama" name="name" state={state}>
        <input name="name" required maxLength={60} autoComplete="off" aria-invalid={state.field === "name"} className={field} />
      </Labelled>
      <Labelled label="Username" name="username" state={state}>
        <input name="username" required maxLength={32} autoComplete="off" autoCapitalize="none" aria-invalid={state.field === "username"} className={field} />
      </Labelled>
      <Labelled label="Role" name="roleId" state={state}>
        <select name="roleId" defaultValue={fallback} className={field}>
          {roles.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      </Labelled>
      <p className="text-ink-500 font-sans text-xs">
        Password sementara dibuat otomatis dan tampil sekali setelah akun jadi.
      </p>
      <GeneralError state={state} />
      <div className="mt-2 flex justify-end gap-2">
        <button type="button" onClick={dialog.requestClose} className={ghost}>
          Batal
        </button>
        <button type="submit" disabled={pending} className={primary}>
          {pending ? "Menyimpan..." : "Buat akun"}
        </button>
      </div>
    </form>
  )
}

function EditForm({ user, roles, dialog }: { user: User; roles: Role[]; dialog: Dialog }) {
  const update = useModalAction(updateUserAction)
  const reset = useModalAction(resetUserPasswordAction)
  const { close } = dialog

  // Berhasil disimpan: tutup. Daftar di belakangnya sudah diperbarui server.
  useEffect(() => {
    if (update.state.ok) close()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [update.state])
  useEffect(() => {
    if (reset.state.secret) dialog.secret.current = true
  }, [reset.state, dialog.secret])

  return (
    <div className="flex flex-col gap-5">
      <form {...update.form} onChange={() => (dialog.dirty.current = true)} className="flex flex-col gap-3">
        <input type="hidden" name="userId" value={user.id} />
        <Labelled label="Nama" name="name" state={update.state}>
          <input name="name" defaultValue={user.name} required maxLength={60} aria-invalid={update.state.field === "name"} className={field} />
        </Labelled>
        <Labelled label="Role" name="roleId" state={update.state}>
          <select name="roleId" defaultValue={user.role_id} className={field}>
            {roles.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </Labelled>
        <Labelled label="Status" name="active" state={update.state}>
          <select name="active" defaultValue={user.active ? "1" : "0"} className={field}>
            <option value="1">Aktif</option>
            <option value="0">Nonaktif</option>
          </select>
        </Labelled>
        <GeneralError state={update.state} />
        <div className="mt-2 flex justify-end gap-2">
          <button type="button" onClick={dialog.requestClose} className={ghost}>
            Batal
          </button>
          <button type="submit" disabled={update.pending} className={primary}>
            {update.pending ? "Menyimpan..." : "Simpan"}
          </button>
        </div>
      </form>

      <form {...reset.form} className="border-border flex flex-col gap-3 border-t pt-4">
        <input type="hidden" name="userId" value={user.id} />
        <Secret state={reset.state} />
        <GeneralError state={reset.state} />
        <button type="submit" disabled={reset.pending} className={ghost}>
          {reset.pending ? "Memproses..." : "Reset password"}
        </button>
      </form>
    </div>
  )
}

export function CreateUserModal({ roles }: { roles: Role[] }) {
  const dialog = useDialog()
  return (
    <>
      <button type="button" onClick={() => dialog.setOpen(true)} className={`${primary} inline-flex items-center gap-2`}>
        <UserPlus className="size-4" aria-hidden />
        Tambah akun
      </button>
      <Modal open={dialog.open} title="Tambah akun" onRequestClose={dialog.requestClose}>
        <CreateForm key={dialog.version} roles={roles} dialog={dialog} />
      </Modal>
    </>
  )
}

export function EditUserModal({ user, username, roles }: { user: User; username: string; roles: Role[] }) {
  const dialog = useDialog()
  return (
    <>
      <button type="button" onClick={() => dialog.setOpen(true)} aria-label={`Edit ${username}`} className={`${ghost} inline-flex items-center gap-2`}>
        <Pencil className="size-4" aria-hidden />
        Edit
      </button>
      <Modal open={dialog.open} title={`Edit @${username}`} onRequestClose={dialog.requestClose}>
        <EditForm
          key={dialog.version}
          user={user}
          roles={roles}
          dialog={dialog}
        />
      </Modal>
    </>
  )
}
