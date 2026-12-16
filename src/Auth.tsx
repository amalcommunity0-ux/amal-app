import { useState, type FormEvent } from 'react'
import { supabase } from './supabase.ts'
import { useI18n } from './lib.ts'
import { Msg, useAction } from './ui.tsx'
import { GuestButton } from './Intro.tsx'

type Mode = 'signIn' | 'signUp' | 'reset'

export function Auth({ initial }: { initial: Mode }) {
  const { l } = useI18n()
  const [mode, setMode] = useState<Mode>(initial)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const a = useAction()

  async function submit(e: FormEvent) {
    e.preventDefault()
    const redirectTo = window.location.origin
    if (mode === 'signIn') await a.run(() => supabase.auth.signInWithPassword({ email, password }))
    else if (mode === 'signUp')
      await a.run(async () => {
        const res = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: redirectTo, data: { display_name: name.trim() } } })
        // with email confirmation on, there is no session yet: say so
        if (!res.error && !res.data.session) a.setOk(l('أرسلنا رسالة تأكيد إلى بريدك.', 'We sent a confirmation email.'))
        return res
      })
    else await a.run(() => supabase.auth.resetPasswordForEmail(email, { redirectTo }), l('إذا كان البريد مسجلاً، ستصلك رسالة لاستعادة كلمة المرور.', 'If that email is registered, a reset link is on its way.'))
  }

  const title = mode === 'signIn' ? l('تسجيل الدخول', 'Sign in') : mode === 'signUp' ? l('إنشاء حساب', 'Create an account') : l('نسيت كلمة المرور', 'Forgot password')
  const switchTo = (m: Mode) => {
    setMode(m)
    a.setError(null)
    a.setOk(null)
  }

  return (
    <div className="auth">
      <section className="hero">
        <img src="/amal-logo.jpg" alt="Amal" className="hero-logo small" width="260" height="157" />
        <h1>{l('لكل طفل طريقة لينمو', 'Every child has a way to grow')}</h1>
        <p>{l('تريد التجربة بسرعة؟ ادخل كضيف بدون بريد إلكتروني.', 'Just want to try it? Continue as a guest, no email needed.')}</p>
        <GuestButton className="secondary" />
      </section>

      <form className="card" onSubmit={submit}>
        <h2>{title}</h2>
        {mode === 'signUp' && (
          <label>
            {l('اسمك (كما يظهر في المجتمع)', 'Your name (as shown in the community)')}
            <input required maxLength={60} autoComplete="nickname" value={name} onChange={(e) => setName(e.target.value)} />
          </label>
        )}
        <label>
          {l('البريد الإلكتروني', 'Email')}
          <input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        {mode !== 'reset' && (
          <label>
            {l('كلمة المرور', 'Password')}
            <input type="password" required minLength={mode === 'signUp' ? 8 : undefined} value={password}
              autoComplete={mode === 'signUp' ? 'new-password' : 'current-password'} onChange={(e) => setPassword(e.target.value)}
              aria-describedby={mode === 'signUp' ? 'pw-hint' : undefined} />
            {mode === 'signUp' && <small id="pw-hint">{l('8 أحرف على الأقل', 'At least 8 characters')}</small>}
          </label>
        )}
        <Msg error={a.error} ok={a.ok} />
        <button type="submit" className="primary" disabled={a.busy}>{a.busy ? l('لحظة…', 'One moment…') : mode === 'reset' ? l('إرسال رابط الاستعادة', 'Send reset link') : title}</button>
        <div className="switches">
          {mode === 'signIn' && (
            <>
              <button type="button" className="link" onClick={() => switchTo('reset')}>{l('نسيت كلمة المرور؟', 'Forgot your password?')}</button>
              <button type="button" className="link" onClick={() => switchTo('signUp')}>{l('ليس لديك حساب؟ أنشئ حساباً', "No account? Create one")}</button>
            </>
          )}
          {mode !== 'signIn' && <button type="button" className="link" onClick={() => switchTo('signIn')}>{l('لديك حساب؟ سجّل الدخول', 'Have an account? Sign in')}</button>}
        </div>
      </form>
    </div>
  )
}

export function NewPassword({ onDone }: { onDone: () => void }) {
  const { l } = useI18n()
  const [password, setPassword] = useState('')
  const a = useAction()
  return (
    <form className="card narrow" onSubmit={async (e) => { e.preventDefault(); if (await a.run(() => supabase.auth.updateUser({ password }))) onDone() }}>
      <h2>{l('كلمة المرور الجديدة', 'New password')}</h2>
      <label>
        {l('كلمة المرور الجديدة', 'New password')}
        <input type="password" autoComplete="new-password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      <Msg error={a.error} />
      <button type="submit" className="primary" disabled={a.busy}>{l('حفظ', 'Save')}</button>
    </form>
  )
}
