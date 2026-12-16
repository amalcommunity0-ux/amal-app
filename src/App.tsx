import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './supabase.ts'
import { dict, type Lang } from './i18n.ts'
import { Auth, NewPassword } from './Auth.tsx'
import { Children } from './Children.tsx'

export default function App() {
  // Arabic first; switching language only re-renders, so forms keep what was typed.
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem('lang') === 'en' ? 'en' : 'ar'))
  const [session, setSession] = useState<Session | null>(null)
  const [ready, setReady] = useState(false)
  const [recovering, setRecovering] = useState(false)
  const t = dict[lang]

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    document.title = lang === 'ar' ? 'أمل · AMAL' : 'AMAL · أمل'
    localStorage.setItem('lang', lang)
  }, [lang])

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setReady(true)
    })
    const { data } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s)
      if (event === 'PASSWORD_RECOVERY') setRecovering(true)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const other: Lang = lang === 'ar' ? 'en' : 'ar'

  return (
    <>
      <header className="topbar">
        <span className="brand">
          <span className="logo" aria-hidden="true" />
          {t.appName}
        </span>
        <nav className="top-actions">
          <button type="button" className="link" lang={other} onClick={() => setLang(other)}>
            {t.otherLanguage}
          </button>
          {session && (
            <button type="button" className="link" onClick={() => supabase.auth.signOut()}>
              {t.signOut}
            </button>
          )}
        </nav>
      </header>
      <main>
        {!ready ? (
          <p role="status">{t.loading}</p>
        ) : recovering ? (
          <NewPassword t={t} onDone={() => setRecovering(false)} />
        ) : session ? (
          <Children t={t} />
        ) : (
          <Auth t={t} />
        )}
      </main>
    </>
  )
}
