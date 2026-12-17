import { useState, type ReactNode } from 'react'
import { errorText, useI18n, type AppError } from './lib.ts'
import type { Opt } from './data.ts'
import { supabase } from './supabase.ts'

// Private files open through a signed link that expires after 10 minutes.
export function FileLink({ bucket, path, children }: { bucket: string; path: string; children: ReactNode }) {
  const [err, setErr] = useState<AppError | null>(null)
  async function open() {
    const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, 600)
    if (error) return setErr(error)
    window.open(data.signedUrl, '_blank', 'noopener')
  }
  return <><button type="button" className="link" onClick={open}>{children}</button><Msg error={err} /></>
}

// Upload a file under the user's own folder; returns the stored path.
export async function uploadOwn(bucket: string, uid: string, file: File): Promise<{ path: string | null; error: AppError | null }> {
  const path = `${uid}/${Date.now()}-${file.name.replace(/[^\w.-]+/g, '_').slice(-60)}`
  const { error } = await supabase.storage.from(bucket).upload(path, file)
  return { path: error ? null : path, error }
}

export function Msg({ error, ok }: { error?: AppError | null; ok?: string | null }) {
  const { l } = useI18n()
  return (
    <>
      {error && <p className="msg error" role="alert">{errorText(l, error)}</p>}
      {ok && <p className="msg ok" role="status">{ok}</p>}
    </>
  )
}

export function Loading() {
  const { l } = useI18n()
  return <p role="status" className="muted">{l('جارٍ التحميل…', 'Loading…')}</p>
}

export function Page({ title, sub, actions, children }: { title: string; sub?: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <section>
      <div className="section-head">
        <div>
          <h1>{title}</h1>
          {sub && <p className="muted">{sub}</p>}
        </div>
        {actions && <div className="head-actions">{actions}</div>}
      </div>
      {children}
    </section>
  )
}

export function Tabs({ tabs, active, base }: { tabs: [string, string][]; active: string; base: string }) {
  return (
    <nav className="tabs" aria-label="tabs">
      {tabs.map(([key, label]) => (
        <a key={key} href={`#/${base}/${key}`} className={key === active ? 'tab active' : 'tab'} aria-current={key === active ? 'page' : undefined}>
          {label}
        </a>
      ))}
    </nav>
  )
}

export const Empty = ({ children }: { children: ReactNode }) => <p className="card empty">{children}</p>

export function Stars({ n, of = 3 }: { n: number; of?: number }) {
  const { l } = useI18n()
  return (
    <span className="stars" aria-label={l(`${n} من ${of} نجوم`, `${n} of ${of} stars`)}>
      {'★'.repeat(n)}
      <span className="dim">{'★'.repeat(Math.max(0, of - n))}</span>
    </span>
  )
}

export const Avatar = ({ name, big }: { name: string; big?: boolean }) => (
  <span className={big ? 'avatar big' : 'avatar'} aria-hidden="true">{name.trim().charAt(0) || '؟'}</span>
)

export function Badge({ status }: { status: string }) {
  const { l } = useI18n()
  const map: Record<string, [string, string, string]> = {
    verified: ['✔ تم التحقق', '✔ Verified', 'ok'],
    listed: ['من مصادر عامة · غير موثّق', 'Public source · not verified', 'warn'],
    pending: ['قيد المراجعة', 'Pending review', 'warn'],
    needs_info: ['مطلوب معلومات إضافية', 'More information needed', 'warn'],
    rejected: ['مرفوض', 'Rejected', 'bad'],
    suspended: ['موقوف', 'Suspended', 'bad'],
    in_review: ['قيد المراجعة', 'In review', 'warn'],
    published: ['منشور', 'Published', 'ok'],
    requested: ['طلب جديد', 'Requested', 'warn'],
    confirmed: ['مؤكد', 'Confirmed', 'ok'],
    proposed: ['موعد مقترح', 'New time proposed', 'warn'],
    cancelled: ['ملغي', 'Cancelled', 'bad'],
    completed: ['تم', 'Completed', 'ok'],
    open: ['مفتوح', 'Open', 'warn'],
    resolved: ['تمت المعالجة', 'Resolved', 'ok'],
  }
  const [ar, en, tone] = map[status] ?? [status, status, 'warn']
  return <span className={`badge ${tone}`}>{l(ar, en)}</span>
}

export const optLabel = (opts: Opt[], key: string, lang: 'ar' | 'en') => {
  const o = opts.find((x) => x[0] === key)
  return o ? (lang === 'ar' ? o[1] : o[2]) : key
}

export function Options({ opts, blank }: { opts: Opt[]; blank?: string }) {
  const { lang } = useI18n()
  return (
    <>
      {blank !== undefined && <option value="">{blank}</option>}
      {opts.map(([k, ar, en]) => (
        <option key={k} value={k}>{lang === 'ar' ? ar : en}</option>
      ))}
    </>
  )
}

// One pending action per form: busy flag, error, success message.
export function useAction() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<AppError | null>(null)
  const [ok, setOk] = useState<string | null>(null)
  async function run(fn: () => PromiseLike<{ error: AppError | null }>, okText?: string) {
    setBusy(true)
    setError(null)
    setOk(null)
    const { error } = await fn()
    setBusy(false)
    if (error) setError(error)
    else if (okText) setOk(okText)
    return !error
  }
  return { busy, error, ok, run, setError, setOk }
}
