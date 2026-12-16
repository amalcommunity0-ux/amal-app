import { useState, type FormEvent } from 'react'
import { supabase } from './supabase.ts'
import { useI18n, useLoad } from './lib.ts'
import { Msg, useAction } from './ui.tsx'

// Two-step sign-in with an authenticator app (TOTP). Once a factor is verified, every new sign-in asks for a code.

const codeInput = (code: string, setCode: (s: string) => void, label: string) => (
  <input inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required dir="ltr" className="otp"
    value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} aria-label={label} />
)

export function MfaGate({ onDone }: { onDone: () => void }) {
  const { l } = useI18n()
  const [code, setCode] = useState('')
  const a = useAction()
  async function submit(e: FormEvent) {
    e.preventDefault()
    const ok = await a.run(async () => {
      const f = await supabase.auth.mfa.listFactors()
      if (f.error) return f
      const factor = f.data.totp[0]
      if (!factor) return { error: { message: l('لا يوجد تطبيق مصادقة مسجل.', 'No authenticator app is set up.') } }
      return supabase.auth.mfa.challengeAndVerify({ factorId: factor.id, code })
    })
    if (ok) onDone()
  }
  return (
    <main>
      <form className="card form narrow" onSubmit={submit}>
        <h1>🔐 {l('رمز التحقق', 'Verification code')}</h1>
        <p>{l('افتح تطبيق المصادقة واكتب الرمز المكوّن من 6 أرقام.', 'Open your authenticator app and enter the 6-digit code.')}</p>
        {codeInput(code, setCode, l('الرمز', 'Code'))}
        <Msg error={a.error} />
        <div className="form-actions">
          <button type="submit" className="primary" disabled={a.busy}>{l('تحقق', 'Verify')}</button>
          <button type="button" className="link" onClick={() => supabase.auth.signOut()}>{l('خروج', 'Sign out')}</button>
        </div>
      </form>
    </main>
  )
}

export function MfaSettings() {
  const { l } = useI18n()
  const factors = useLoad<{ totp: { id: string; friendly_name?: string; created_at: string }[]; all: { id: string; status: string }[] }>(() => supabase.auth.mfa.listFactors(), [])
  const [enroll, setEnroll] = useState<{ id: string; qr: string; secret: string } | null>(null)
  const [code, setCode] = useState('')
  const a = useAction()

  async function start() {
    await a.run(async () => {
      // an unfinished earlier setup blocks a new one; clear it first
      for (const f of (factors.data?.all ?? []).filter((x) => x.status === 'unverified')) await supabase.auth.mfa.unenroll({ factorId: f.id })
      const res = await supabase.auth.mfa.enroll({ factorType: 'totp', friendlyName: `AMAL ${new Date().toISOString().slice(0, 16)}` })
      if (res.data) setEnroll({ id: res.data.id, qr: res.data.totp.qr_code, secret: res.data.totp.secret })
      return res
    })
  }
  async function verify(e: FormEvent) {
    e.preventDefault()
    if (await a.run(() => supabase.auth.mfa.challengeAndVerify({ factorId: enroll!.id, code }), l('تم تفعيل التحقق بخطوتين.', 'Two-step sign-in is on.'))) {
      setEnroll(null)
      setCode('')
      factors.reload()
    }
  }
  async function remove(id: string) {
    if (!window.confirm(l('إيقاف التحقق بخطوتين؟', 'Turn off two-step sign-in?'))) return
    if (await a.run(() => supabase.auth.mfa.unenroll({ factorId: id }), l('تم الإيقاف.', 'Turned off.'))) factors.reload()
  }

  const active = factors.data?.totp ?? []
  return (
    <section className="card">
      <h2>🔐 {l('التحقق بخطوتين', 'Two-step sign-in')}</h2>
      <p className="muted">{l('ننصح به للمتخصصين والمشرفين: بعد كلمة المرور يُطلب رمز من تطبيق مصادقة على هاتفك.', 'Recommended for professionals and moderators: after your password, a code from an authenticator app on your phone is required.')}</p>
      {active.length > 0 ? (
        <>
          <p className="msg ok">✔ {l('مفعّل', 'On')}</p>
          {active.map((f) => <button key={f.id} type="button" className="link" disabled={a.busy} onClick={() => remove(f.id)}>{l('إيقاف', 'Turn off')}</button>)}
        </>
      ) : enroll ? (
        <form className="form" onSubmit={verify}>
          <p>{l('امسح الرمز بتطبيق مصادقة (مثل Google Authenticator أو Microsoft Authenticator)، ثم اكتب الرمز.', 'Scan this with an authenticator app (such as Google Authenticator or Microsoft Authenticator), then enter the code.')}</p>
          <img src={enroll.qr} alt={l('رمز QR للإعداد', 'Setup QR code')} width="180" height="180" className="qr" />
          <p className="small">{l('أو اكتب هذا المفتاح:', 'Or type this key:')} <code dir="ltr">{enroll.secret}</code></p>
          {codeInput(code, setCode, l('الرمز', 'Code'))}
          <button type="submit" className="primary" disabled={a.busy}>{l('تفعيل', 'Turn on')}</button>
        </form>
      ) : (
        <button type="button" className="secondary" disabled={a.busy || !factors.data} onClick={start}>{l('إعداد التحقق بخطوتين', 'Set up two-step sign-in')}</button>
      )}
      <Msg error={a.error ?? factors.error} ok={a.ok} />
    </section>
  )
}
