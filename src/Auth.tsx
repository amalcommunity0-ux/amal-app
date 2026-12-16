import { useState, type FormEvent } from 'react'
import { supabase } from './supabase.ts'
import { errorText, type AppError, type T } from './i18n.ts'

type Mode = 'signIn' | 'signUp' | 'reset'

export function Auth({ t }: { t: T }) {
  const [mode, setMode] = useState<Mode>('signIn')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<AppError | null>(null)
  const [sent, setSent] = useState(false)

  function switchTo(next: Mode) {
    setMode(next)
    setError(null)
    setSent(false)
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    setSent(false)
    const redirectTo = window.location.origin
    const { error } =
      mode === 'signIn'
        ? await supabase.auth.signInWithPassword({ email, password })
        : mode === 'signUp'
          ? await supabase.auth.signUp({ email, password, options: { emailRedirectTo: redirectTo } })
          : await supabase.auth.resetPasswordForEmail(email, { redirectTo })
    setBusy(false)
    if (error) setError(error)
    else if (mode !== 'signIn') setSent(true)
  }

  const title = mode === 'signIn' ? t.signIn : mode === 'signUp' ? t.signUp : t.forgotPassword

  return (
    <div className="auth">
      <section className="hero">
        <h1>{t.tagline}</h1>
        <p>{t.intro}</p>
      </section>

      <form className="card" onSubmit={submit}>
        <h2>{title}</h2>
        <label>
          {t.email}
          <input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        {mode !== 'reset' && (
          <label>
            {t.password}
            <input
              type="password"
              autoComplete={mode === 'signUp' ? 'new-password' : 'current-password'}
              required
              minLength={mode === 'signUp' ? 8 : undefined}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-describedby={mode === 'signUp' ? 'pw-hint' : undefined}
            />
            {mode === 'signUp' && <small id="pw-hint">{t.passwordHint}</small>}
          </label>
        )}

        {error && <p className="msg error" role="alert">{errorText(t, error)}</p>}
        {sent && <p className="msg ok" role="status">{t.checkEmail}</p>}

        <button type="submit" className="primary" disabled={busy}>
          {busy ? t.loading : mode === 'reset' ? t.sendResetLink : title}
        </button>

        <div className="switches">
          {mode === 'signIn' && (
            <>
              <button type="button" className="link" onClick={() => switchTo('reset')}>{t.forgotPassword}</button>
              <span>
                {t.noAccount} <button type="button" className="link" onClick={() => switchTo('signUp')}>{t.signUp}</button>
              </span>
            </>
          )}
          {mode === 'signUp' && (
            <span>
              {t.haveAccount} <button type="button" className="link" onClick={() => switchTo('signIn')}>{t.signIn}</button>
            </span>
          )}
          {mode === 'reset' && (
            <button type="button" className="link" onClick={() => switchTo('signIn')}>{t.backToSignIn}</button>
          )}
        </div>
      </form>
    </div>
  )
}

// Shown after the user opens a password-reset link (Supabase signs them in for this one purpose).
export function NewPassword({ t, onDone }: { t: T; onDone: () => void }) {
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<AppError | null>(null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const { error } = await supabase.auth.updateUser({ password })
    setBusy(false)
    if (error) setError(error)
    else onDone()
  }

  return (
    <form className="card narrow" onSubmit={submit}>
      <h2>{t.newPassword}</h2>
      <label>
        {t.newPassword}
        <input
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          aria-describedby="new-pw-hint"
        />
        <small id="new-pw-hint">{t.passwordHint}</small>
      </label>
      {error && <p className="msg error" role="alert">{errorText(t, error)}</p>}
      <button type="submit" className="primary" disabled={busy}>{busy ? t.saving : t.savePassword}</button>
    </form>
  )
}
