import { useEffect, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './supabase.ts'
import { I18n, flushProgressQueue, useI18n, useRoute, type L, type Lang } from './lib.ts'
import { MeCtx, hasRole, type Me } from './me.ts'
import { Intro } from './Intro.tsx'
import { SiteNav, SitePage } from './Site.tsx'
import { Auth, NewPassword } from './Auth.tsx'
import { Home } from './Home.tsx'
import { ChildForm } from './ChildForm.tsx'
import { ChildPage } from './ChildPage.tsx'
import { Kids, PlayZone } from './Kids.tsx'
import { PlayGate } from './Sketch.tsx'
import { Community } from './Community.tsx'
import { Directory } from './Directory.tsx'
import { Messages, Appointments } from './Messages.tsx'
import { ProWorkspace } from './Pro.tsx'
import { Events } from './Events.tsx'
import { Resources } from './Resources.tsx'
import { Notifications } from './Notifications.tsx'
import { Admin } from './Admin.tsx'
import { Studio } from './Studio.tsx'
import { Account } from './Account.tsx'
import { MfaGate } from './Mfa.tsx'

export default function App() {
  // Arabic first; switching language only re-renders, so the page and anything typed stay put.
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem('lang') === 'en' ? 'en' : 'ar'))
  const [session, setSession] = useState<Session | null>(null)
  const [ready, setReady] = useState(false)
  const [recovering, setRecovering] = useState(false)
  const [me, setMe] = useState<Me | null>(null)
  const [meTick, setMeTick] = useState(0)
  const [unread, setUnread] = useState(0)
  const [mfaNeeded, setMfaNeeded] = useState(false)
  const route = useRoute()
  const l: L = (ar, en) => (lang === 'ar' ? ar : en)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    document.title = lang === 'ar' ? 'أمل · AMAL' : 'AMAL · أمل'
    localStorage.setItem('lang', lang)
  }, [lang])

  useEffect(() => {
    supabase.auth.getSession()
      .then(({ data }) => setSession(data.session))
      .finally(() => setReady(true))
    const { data } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s)
      if (event === 'PASSWORD_RECOVERY') setRecovering(true)
    })
    const online = () => flushProgressQueue()
    window.addEventListener('online', online)
    flushProgressQueue()
    return () => {
      data.subscription.unsubscribe()
      window.removeEventListener('online', online)
    }
  }, [])

  const uid = session?.user.id
  // a user with two-step sign-in must enter a code before the app opens
  const token = session?.access_token
  useEffect(() => {
    if (!token) return setMfaNeeded(false)
    supabase.auth.mfa.getAuthenticatorAssuranceLevel().then(({ data }) => setMfaNeeded(!!data && data.nextLevel === 'aal2' && data.currentLevel !== 'aal2'))
  }, [token])

  useEffect(() => {
    if (!uid) return setMe(null)
    Promise.all([
      supabase.from('profiles').select('display_name').eq('id', uid).maybeSingle(),
      supabase.from('user_roles').select('role').eq('user_id', uid),
      supabase.from('professionals').select('id, status').eq('user_id', uid).maybeSingle(),
    ]).then(([p, r, pro]) =>
      setMe({
        id: uid,
        anon: !!session?.user.is_anonymous,
        name: p.data?.display_name ?? '',
        roles: (r.data ?? []).map((x) => x.role as string),
        pro: pro.data ?? null,
        refresh: () => setMeTick((t) => t + 1),
      }),
    )
  }, [uid, meTick]) // eslint-disable-line react-hooks/exhaustive-deps

  // unread badge: counted on every navigation, and live while the page is open
  const page = route.join('/')
  useEffect(() => {
    if (!uid) return
    const count = () =>
      supabase.from('notifications').select('id', { count: 'exact', head: true }).is('read_at', null).then(({ count }) => setUnread(count ?? 0))
    count()
    const ch = supabase
      .channel('bell')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${uid}` }, count)
      .subscribe()
    return () => {
      supabase.removeChannel(ch)
    }
  }, [uid, page])

  const other: Lang = lang === 'ar' ? 'en' : 'ar'
  const langButton = (
    <button type="button" className="link" lang={other} onClick={() => setLang(other)}>
      {other === 'en' ? 'English' : 'العربية'}
    </button>
  )

  let body: ReactNode
  if (!ready || (session && !me)) body = <main><p role="status">{l('جارٍ التحميل…', 'Loading…')}</p></main>
  else if (recovering) body = <main><NewPassword onDone={() => setRecovering(false)} /></main>
  else if (session && mfaNeeded) body = <><Header langButton={langButton} /><MfaGate onDone={() => setMfaNeeded(false)} /></>
  else if (!session || !me) {
    body =
      route[0] === 'play' ? (
        <>
          <Header langButton={langButton} />
          <PlayGate />
        </>
      ) : route[0] === 'login' || route[0] === 'signup' ? (
        <>
          <Header langButton={langButton} />
          <main><Auth initial={route[0] === 'signup' ? 'signUp' : 'signIn'} /></main>
        </>
      ) : (
        <>
          <Header langButton={langButton} />
          {SITE.includes(route[0]) ? <main><SitePage page={route[0]} sub={route[1]} signedIn={false} /></main> : <Intro />}
          <Footer />
        </>
      )
  } else if (route[0] === 'play') {
    body = <PlayZone door={route[1]} contentId={route[2]} langButton={langButton} />
  } else if (route[0] === 'kids' && route[1]) {
    body = <Kids childId={route[1]} contentId={route[2]} langButton={langButton} />
  } else {
    body = (
      <>
        <Header langButton={langButton} me={me} unread={unread} />
        <main>
          <Routes route={route} me={me} />
        </main>
        <Footer />
      </>
    )
  }

  return (
    <I18n.Provider value={{ lang, l }}>
      {me ? <MeCtx.Provider value={me}>{body}</MeCtx.Provider> : body}
    </I18n.Provider>
  )
}

const SITE = ['for-parents', 'programs', 'for-pros', 'for-schools', 'guide', 'faq']

function Footer() {
  const { l } = useI18n()
  return (
    <footer className="footer no-print">
      <nav className="footer-links" aria-label={l('روابط', 'Links')}>
        <a href="#/play">{l('ركن الأطفال', 'Kids corner')}</a> · <a href="#/for-parents">{l('لأولياء الأمور', 'For parents')}</a> · <a href="#/programs">{l('البرامج', 'Programmes')}</a> · <a href="#/for-pros">{l('للمتخصصين', 'For specialists')}</a> · <a href="#/for-schools">{l('للمدارس', 'For schools')}</a> · <a href="#/guide">{l('من أستشير؟', 'Who should I see?')}</a> · <a href="#/faq">{l('أسئلة شائعة', 'FAQ')}</a>
      </nav>
      <p>{l('أمل · لكل طفل طريقة لينمو', 'AMAL · Every child has a way to grow')}</p>
      <p className="muted">{l('أمل منصة تعليمية وليست بديلاً عن التشخيص أو العلاج الطبي.', 'AMAL is an educational platform, not a substitute for medical diagnosis or treatment.')}</p>
    </footer>
  )
}

function Routes({ route, me }: { route: string[]; me: Me }) {
  const [a, b, c] = route
  if (SITE.includes(a)) return <SitePage page={a} sub={b} signedIn />
  switch (a) {
    case 'child-new': return <ChildForm />
    case 'child': return <ChildPage id={b} tab={c ?? 'plan'} />
    case 'community': return <Community groupId={b} />
    case 'post': return <Community postId={b} />
    case 'pros': return <Directory kind="pros" id={b} />
    case 'places': return <Directory kind="places" id={b} />
    case 'places-add': return <Directory kind="places-add" />
    case 'pro': return <ProWorkspace tab={b ?? 'profile'} />
    case 'messages': return <Messages id={b} />
    case 'appointments': return <Appointments />
    case 'events': return <Events />
    case 'resources': return <Resources id={b} />
    case 'notifications': return <Notifications />
    case 'studio': return hasRole(me, 'content_creator') ? <Studio /> : <Home />
    case 'admin': return hasRole(me, 'moderator') ? <Admin tab={b ?? 'overview'} /> : <Home />
    case 'account': return <Account />
    default: return <Home />
  }
}

function Header({ langButton, me, unread = 0 }: { langButton: ReactNode; me?: Me; unread?: number }) {
  const { l } = useI18n()
  return (
    <header className="topbar no-print">
      <div className="topbar-row">
        <a href="#/" className="brand" aria-label={l('أمل - الصفحة الرئيسية', 'AMAL - home')}>
          <img src="/amal-logo.jpg" alt="" className="logo-img" width="96" height="58" />
          <span className="brand-ar" lang="ar">أمل</span>
        </a>
        <div className="top-actions">
          {me && (
            <a href="#/notifications" className="bell" aria-label={l(`الإشعارات: ${unread} غير مقروءة`, `Notifications: ${unread} unread`)}>
              🔔{unread > 0 && <span className="count">{unread}</span>}
            </a>
          )}
          {langButton}
          {me ? (
            <a href="#/account" className="link">{me.name || l('حسابي', 'My account')}</a>
          ) : (
            <a href="#/login" className="link">{l('تسجيل الدخول', 'Sign in')}</a>
          )}
        </div>
      </div>
      {me && (
        <nav className="mainnav" aria-label={l('القائمة الرئيسية', 'Main menu')}>
          <a href="#/">🏠 {l('الرئيسية', 'Home')}</a>
          <a href="#/play">🎈 {l('ركن الأطفال', 'Kids corner')}</a>
          <a href="#/community">💬 {l('المجتمع', 'Community')}</a>
          <a href="#/pros">🩺 {l('المتخصصون', 'Professionals')}</a>
          <a href="#/places">🏫 {l('المدارس والمراكز', 'Schools & centers')}</a>
          <a href="#/messages">✉️ {l('الرسائل', 'Messages')}</a>
          <a href="#/appointments">📅 {l('المواعيد', 'Appointments')}</a>
          <a href="#/events">🎤 {l('الفعاليات', 'Events')}</a>
          <a href="#/resources">📚 {l('مكتبة الموارد', 'Resources')}</a>
          <a href="#/pro">🧑‍⚕️ {me.pro ? l('مساحتي المهنية', 'My practice') : l('انضم كمتخصص', 'Join as a professional')}</a>
          {hasRole(me, 'content_creator') && <a href="#/studio">🎨 {l('استوديو المحتوى', 'Content studio')}</a>}
          {hasRole(me, 'moderator') && <a href="#/admin">🛡️ {l('الإدارة', 'Admin')}</a>}
        </nav>
      )}
      {!me && <SiteNav />}
    </header>
  )
}
