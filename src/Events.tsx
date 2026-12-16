import { supabase } from './supabase.ts'
import { fmtDate, pick, useI18n, useLoad } from './lib.ts'
import { useMe } from './me.ts'
import { Empty, Loading, Msg, Page, useAction } from './ui.tsx'

export type Event = { id: string; kind: string; title_ar: string; title_en: string; description_ar: string; description_en: string; starts_at: string; duration_min: number; link: string; recording_url: string }
export const EVENT_KINDS: [string, string, string][] = [['webinar', 'ندوة أونلاين', 'Webinar'], ['qa', 'جلسة أسئلة مع متخصص', 'Q&A with a specialist'], ['workshop', 'ورشة لأولياء الأمور', 'Parent workshop'], ['online', 'فعالية أونلاين', 'Online event']]

export function Events() {
  const { l, lang } = useI18n()
  const me = useMe()
  const events = useLoad<Event[]>(() => supabase.from('events').select('*').order('starts_at'), [])
  const regs = useLoad<{ event_id: string }[]>(() => supabase.from('event_registrations').select('event_id').eq('user_id', me.id), [me.id])
  const a = useAction()
  const mine = new Set((regs.data ?? []).map((r) => r.event_id))
  const now = Date.now()
  const upcoming = (events.data ?? []).filter((e) => new Date(e.starts_at).getTime() + e.duration_min * 6e4 > now)
  const past = (events.data ?? []).filter((e) => !upcoming.includes(e)).reverse()
  const kind = (k: string) => { const x = EVENT_KINDS.find((e) => e[0] === k); return x ? l(x[1], x[2]) : k }

  const card = (e: Event, isPast: boolean) => (
    <li key={e.id} className="card event">
      <p className="badge">{kind(e.kind)}</p>
      <h3>{pick(lang, e.title_ar, e.title_en)}</h3>
      <p className="muted">📅 {fmtDate(e.starts_at, lang, true)} · {e.duration_min} {l('دقيقة', 'min')}</p>
      <p>{pick(lang, e.description_ar, e.description_en)}</p>
      {isPast ? (e.recording_url ? <a href={e.recording_url} target="_blank" rel="noopener noreferrer" className="button secondary">▶ {l('شاهد التسجيل', 'Watch recording')}</a> : null) : mine.has(e.id) ? (
        <div className="form-actions">
          <span className="badge ok">✔ {l('مسجّل', 'Registered')}</span>
          {e.link && <a href={e.link} target="_blank" rel="noopener noreferrer" className="button primary">{l('رابط الانضمام', 'Join link')}</a>}
          <button type="button" className="link" onClick={async () => { await supabase.from('event_registrations').delete().eq('event_id', e.id).eq('user_id', me.id); regs.reload() }}>{l('إلغاء التسجيل', 'Unregister')}</button>
        </div>
      ) : (
        <button type="button" className="primary" disabled={a.busy} onClick={async () => { await a.run(() => supabase.from('event_registrations').insert({ event_id: e.id })); regs.reload() }}>{l('سجّل', 'Register')}</button>
      )}
    </li>
  )

  return (
    <Page title={l('الفعاليات والندوات', 'Events & webinars')} sub={l('ندوات وجلسات أسئلة وورش لأولياء الأمور.', 'Webinars, Q&A sessions and parent workshops.')}>
      <Msg error={events.error ?? a.error} />
      {!events.data ? <Loading /> : (
        <>
          {upcoming.length === 0 ? <Empty>{l('لا توجد فعاليات قادمة حالياً.', 'No upcoming events right now.')}</Empty> : <ul className="cards">{upcoming.map((e) => card(e, false))}</ul>}
          {past.length > 0 && <><h2>{l('فعاليات سابقة', 'Past events')}</h2><ul className="cards">{past.map((e) => card(e, true))}</ul></>}
        </>
      )}
    </Page>
  )
}
