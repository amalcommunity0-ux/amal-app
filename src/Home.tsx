import { supabase } from './supabase.ts'
import { CHILD_COLUMNS, fmtDate, pick, useI18n, useLoad, weekStart, ageInYearsLabel, type Child } from './lib.ts'
import { useMe } from './me.ts'
import { Avatar, Empty, Loading, Msg, Page } from './ui.tsx'

type Weekly = { child_id: string; stars: number; seconds: number }

export function Home() {
  const { l, lang } = useI18n()
  const me = useMe()
  const kids = useLoad<Child[]>(() => supabase.from('child_profiles').select(CHILD_COLUMNS).order('created_at'), [])
  const since = new Date(weekStart() + 'T00:00:00').toISOString()
  const week = useLoad<Weekly[]>(() => supabase.from('child_progress').select('child_id, stars, seconds').gte('completed_at', since), [])
  const news = useLoad<{ id: number; title_ar: string; title_en: string; body_ar: string; body_en: string; created_at: string }[]>(
    () => supabase.from('announcements').select('*').order('created_at', { ascending: false }).limit(2), [])
  const events = useLoad<{ event_id: string; events: { title_ar: string; title_en: string; starts_at: string } | null }[]>(
    () => supabase.from('event_registrations').select('event_id, events(title_ar, title_en, starts_at)').eq('user_id', me.id), [me.id])
  const appts = useLoad<{ id: string; starts_at: string; status: string }[]>(
    () => supabase.from('appointments').select('id, starts_at, status').in('status', ['requested', 'confirmed', 'proposed']).gte('starts_at', new Date().toISOString()).order('starts_at').limit(3), [])

  const upcomingEvents = (events.data ?? []).filter((e) => e.events && new Date(e.events.starts_at) > new Date())
  const summary = (id: string) => {
    const rows = (week.data ?? []).filter((r) => r.child_id === id)
    return { n: rows.length, stars: rows.reduce((a, r) => a + r.stars, 0), min: Math.round(rows.reduce((a, r) => a + r.seconds, 0) / 60) }
  }

  return (
    <Page
      title={me.name ? l(`أهلاً ${me.name} 👋`, `Hello ${me.name} 👋`) : l('أهلاً بك في أمل 👋', 'Welcome to AMAL 👋')}
      sub={l('ملفات أطفالك خاصة، ولا يراها إلا أنت ومن تسمح له.', "Your children's profiles are private: only you and the people you allow can see them.")}
      actions={<a href="#/child-new" className="button primary">+ {l('إضافة طفل', 'Add a child')}</a>}
    >
      {me.anon && (
        <p className="msg info">
          {l('أنت تتصفح كضيف. بياناتك محفوظة في هذا المتصفح. ', "You're exploring as a guest. Your data is kept for this browser. ")}
          {!me.name && <a href="#/account">{l('اختر اسماً يظهر في المجتمع', 'Choose a name for the community')}</a>}
        </p>
      )}

      {(news.data ?? []).map((n) => (
        <article key={n.id} className="card announce">
          <h2>📣 {pick(lang, n.title_ar, n.title_en)}</h2>
          <p>{pick(lang, n.body_ar, n.body_en)}</p>
        </article>
      ))}

      <h2 className="sub-h">{l('أطفالي', 'My children')}</h2>
      <Msg error={kids.error} />
      {!kids.data ? <Loading /> : kids.data.length === 0 ? (
        <Empty>{l('لم تضف أي طفل بعد. ابدأ بإضافة ملف طفلك، ثم أجب عن الاستبيان لتحصل على خطة أسبوعية.', "You haven't added a child yet. Add your child's profile, then answer the questionnaire to get a weekly plan.")}</Empty>
      ) : (
        <ul className="cards">
          {kids.data.map((c) => {
            const s = summary(c.id)
            return (
              <li key={c.id} className="card child">
                <Avatar name={c.display_name} big />
                <div>
                  <h3>{c.display_name}</h3>
                  <p className="muted">{ageInYearsLabel(c.date_of_birth, lang)}{c.parent_id !== me.id && ` · ${l('مقدّم رعاية', 'caregiver')}`}</p>
                  <p className="week">{l(`هذا الأسبوع: ${s.n} نشاط · ${s.stars} ⭐ · ${s.min} دقيقة`, `This week: ${s.n} activities · ${s.stars} ⭐ · ${s.min} min`)}</p>
                </div>
                <div className="child-actions">
                  <a href={`#/kids/${c.id}`} className="button primary">▶ {l('وضع الطفل', 'Kids mode')}</a>
                  <a href={`#/child/${c.id}`} className="button secondary">{l('الخطة والتقدم', 'Plan & progress')}</a>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <div className="grid2">
        <section className="card">
          <h2>📅 {l('مواعيدي القادمة', 'My upcoming appointments')}</h2>
          {(appts.data ?? []).length === 0 ? <p className="muted">{l('لا توجد مواعيد.', 'No appointments.')}</p> : (
            <ul className="plain">{appts.data!.map((a) => <li key={a.id}><a href="#/appointments">{fmtDate(a.starts_at, lang, true)}</a></li>)}</ul>
          )}
        </section>
        <section className="card">
          <h2>🎤 {l('فعاليات سجلت فيها', "Events I'm registered for")}</h2>
          {upcomingEvents.length === 0 ? <p className="muted"><a href="#/events">{l('تصفح الفعاليات والندوات', 'Browse events and webinars')}</a></p> : (
            <ul className="plain">{upcomingEvents.map((e) => <li key={e.event_id}>{pick(lang, e.events!.title_ar, e.events!.title_en)} · {fmtDate(e.events!.starts_at, lang, true)}</li>)}</ul>
          )}
        </section>
      </div>

      <div className="quick">
        <a href="#/resources" className="card quick-link">📚 {l('مكتبة الموارد وركن الإخوة', 'Resources & sibling corner')}</a>
        <a href="#/community" className="card quick-link">💬 {l('مجتمع الأسر', 'Family community')}</a>
        <a href="#/pros" className="card quick-link">🩺 {l('ابحث عن متخصص', 'Find a professional')}</a>
        <a href="#/places" className="card quick-link">🏫 {l('ابحث عن مدرسة أو مركز', 'Find a school or center')}</a>
      </div>
    </Page>
  )
}
