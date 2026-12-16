import { useEffect, useRef, useState, type FormEvent } from 'react'
import { supabase } from './supabase.ts'
import { fmtDate, useI18n, useLoad } from './lib.ts'
import { useMe } from './me.ts'
import { Avatar, Badge, Empty, Loading, Msg, Page, useAction } from './ui.tsx'

type Conv = { id: string; parent_id: string; professional_id: string; professionals: { full_name: string; user_id: string } | null }
type Message = { id: number; sender_id: string; body: string; created_at: string }

// who is on the other side: the professional's name, or the parent's display name
function useNames(ids: string[]) {
  const key = ids.join(',')
  const r = useLoad<{ id: string; display_name: string }[]>(() => supabase.from('profiles').select('id, display_name').in('id', ids), [key])
  return (id: string) => r.data?.find((x) => x.id === id)?.display_name || ''
}

export function Messages({ id }: { id?: string }) {
  const { l } = useI18n()
  const me = useMe()
  const convs = useLoad<Conv[]>(() => supabase.from('conversations').select('id, parent_id, professional_id, professionals(full_name, user_id)').order('created_at', { ascending: false }), [])
  const name = useNames((convs.data ?? []).map((c) => c.parent_id))
  const other = (c: Conv) => (c.parent_id === me.id ? c.professionals?.full_name ?? '' : name(c.parent_id) || l('ولي أمر', 'Parent'))

  return (
    <Page title={l('الرسائل', 'Messages')} sub={l('رسائل خاصة بين الأسر والمتخصصين الموثّقين.', 'Private messages between families and verified professionals.')}>
      <div className="layout-side">
        <nav className="card side" aria-label={l('المحادثات', 'Conversations')}>
          {!convs.data ? <Loading /> : convs.data.length === 0 ? <p className="muted">{l('لا توجد محادثات. ابدأ واحدة من صفحة أي متخصص.', 'No conversations. Start one from any professional’s page.')} <a href="#/pros">{l('الدليل', 'Directory')}</a></p> : convs.data.map((c) => (
            <a key={c.id} href={`#/messages/${c.id}`} className={c.id === id ? 'active' : ''}><Avatar name={other(c)} /> {other(c)}</a>
          ))}
        </nav>
        {id ? <Thread key={id} conv={convs.data?.find((c) => c.id === id)} id={id} title={convs.data?.find((c) => c.id === id) ? other(convs.data.find((c) => c.id === id)!) : ''} /> : <Empty>{l('اختر محادثة.', 'Pick a conversation.')}</Empty>}
      </div>
    </Page>
  )
}

function Thread({ id, conv, title }: { id: string; conv?: Conv; title: string }) {
  const { l, lang } = useI18n()
  const me = useMe()
  const msgs = useLoad<Message[]>(() => supabase.from('messages').select('id, sender_id, body, created_at').eq('conversation_id', id).order('created_at'), [id])
  const [body, setBody] = useState('')
  const a = useAction()
  const end = useRef<HTMLDivElement>(null)
  const { reload } = msgs

  useEffect(() => {
    const ch = supabase.channel(`conv-${id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${id}` }, () => reload())
      .subscribe()
    supabase.from('notifications').update({ read_at: new Date().toISOString() }).is('read_at', null).eq('kind', 'message').contains('payload', { conversation_id: id }).then(() => {})
    return () => { supabase.removeChannel(ch) }
  }, [id]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => end.current?.scrollIntoView({ block: 'end' }), [msgs.data])

  async function send(e: FormEvent) {
    e.preventDefault()
    const text = body.trim()
    if (await a.run(() => supabase.from('messages').insert({ conversation_id: id, body: text }))) {
      setBody('')
      reload()
    }
  }
  const otherUser = conv ? (conv.parent_id === me.id ? conv.professionals?.user_id : conv.parent_id) : undefined

  return (
    <section className="card thread">
      <div className="thread-head">
        <h2>{title}</h2>
        {otherUser && <button type="button" className="link" onClick={async () => { if (window.confirm(l('حظر هذا الشخص؟ لن يتمكن أي منكما من المراسلة.', 'Block this person? Neither of you will be able to send messages.'))) await a.run(() => supabase.from('blocks').insert({ blocked_id: otherUser }), l('تم الحظر.', 'Blocked.')) }}>🚫 {l('حظر', 'Block')}</button>}
      </div>
      <p className="muted small">{l('لا تشارك معلومات طبية حساسة إلا عند الحاجة. الرسائل ليست للطوارئ.', 'Share sensitive medical information only when needed. Messages are not for emergencies.')}</p>
      <ol className="bubbles-list" aria-live="polite">
        {(msgs.data ?? []).map((m) => (
          <li key={m.id} className={m.sender_id === me.id ? 'bubble me' : 'bubble'}>
            <p className="pre">{m.body}</p>
            <span className="muted small">{fmtDate(m.created_at, lang, true)}</span>
          </li>
        ))}
      </ol>
      <div ref={end} />
      <form className="inline-form" onSubmit={send}>
        <textarea required maxLength={4000} rows={2} value={body} onChange={(e) => setBody(e.target.value)} aria-label={l('رسالتك', 'Your message')} />
        <button type="submit" className="primary" disabled={a.busy}>{l('أرسل', 'Send')}</button>
      </form>
      <Msg error={a.error} ok={a.ok} />
    </section>
  )
}

// ---------------------------------------------------------------- appointments (parent and professional views in one list)
type Appt = {
  id: string; parent_id: string; professional_id: string; child_id: string | null; starts_at: string; mode: string; note: string; status: string
  proposed_at: string | null; meeting_link: string; session_notes: string; professionals: { full_name: string; user_id: string } | null
  child_profiles: { display_name: string } | null
}

export function Appointments() {
  const { l } = useI18n()
  const list = useLoad<Appt[]>(() => supabase.from('appointments').select('*, professionals(full_name, user_id), child_profiles(display_name)').order('starts_at', { ascending: false }), [])
  const name = useNames((list.data ?? []).map((x) => x.parent_id))
  const now = new Date()
  const upcoming = (list.data ?? []).filter((x) => new Date(x.starts_at) >= now && !['cancelled', 'completed'].includes(x.status)).reverse()
  const past = (list.data ?? []).filter((x) => !upcoming.includes(x))
  return (
    <Page title={l('المواعيد', 'Appointments')} sub={l('اطلب موعداً من صفحة أي متخصص موثّق.', 'Request an appointment from any verified professional’s page.')}>
      <Msg error={list.error} />
      {!list.data ? <Loading /> : (
        <>
          <h2>{l('القادمة', 'Upcoming')}</h2>
          {upcoming.length === 0 ? <Empty>{l('لا مواعيد قادمة.', 'No upcoming appointments.')}</Empty> : <ul className="plain">{upcoming.map((x) => <ApptCard key={x.id} a={x} parentName={name(x.parent_id)} onChange={list.reload} />)}</ul>}
          <h2>{l('السابقة والملغاة', 'Past and cancelled')}</h2>
          {past.length === 0 ? <p className="muted">—</p> : <ul className="plain">{past.map((x) => <ApptCard key={x.id} a={x} parentName={name(x.parent_id)} onChange={list.reload} />)}</ul>}
        </>
      )}
    </Page>
  )
}

function ApptCard({ a, parentName, onChange }: { a: Appt; parentName: string; onChange: () => void }) {
  const { l, lang } = useI18n()
  const me = useMe()
  const isPro = a.professionals?.user_id === me.id
  const [time, setTime] = useState('')
  const [text, setText] = useState('')
  const [link, setLink] = useState(a.meeting_link)
  const act = useAction()
  const run = async (action: string, p_time?: string, p_text?: string) => {
    if (await act.run(() => supabase.rpc('appointment_action', { p_id: a.id, p_action: action, p_time: p_time ? new Date(p_time).toISOString() : null, p_text: p_text ?? null }))) {
      setTime('')
      setText('')
      onChange()
    }
  }
  const open = ['requested', 'confirmed', 'proposed'].includes(a.status)

  return (
    <li className="card appt">
      <div className="appt-head">
        <strong>📅 {fmtDate(a.starts_at, lang, true)}</strong> <Badge status={a.status} />
        <span className="muted"> · {a.mode === 'online' ? l('أونلاين', 'Online') : l('حضوري', 'In person')}</span>
      </div>
      <p>{isPro ? `${l('ولي الأمر', 'Parent')}: ${parentName || '—'}` : `${l('المتخصص', 'Professional')}: `}{!isPro && <a href={`#/pros/${a.professional_id}`}>{a.professionals?.full_name}</a>}{a.child_profiles && ` · ${l('الطفل', 'Child')}: ${a.child_profiles.display_name}`}</p>
      {a.note && <p className="muted">📝 {a.note}</p>}
      {a.status === 'proposed' && a.proposed_at && <p className="msg warn">{l('اقترح المتخصص موعداً جديداً:', 'The professional proposed a new time:')} <strong>{fmtDate(a.proposed_at, lang, true)}</strong></p>}
      {a.meeting_link && <p>🔗 <a href={a.meeting_link} target="_blank" rel="noopener noreferrer">{l('رابط الجلسة', 'Session link')}</a></p>}
      {a.session_notes && <p><strong>{l('ملاحظات الجلسة', 'Session notes')}:</strong> {a.session_notes}</p>}

      {open && (
        <div className="form-actions wrap">
          {isPro && a.status === 'requested' && <button type="button" className="primary" onClick={() => run('confirm')} disabled={act.busy}>✔ {l('تأكيد', 'Confirm')}</button>}
          {!isPro && a.status === 'proposed' && <button type="button" className="primary" onClick={() => run('accept')} disabled={act.busy}>✔ {l('قبول الموعد الجديد', 'Accept new time')}</button>}
          {isPro && a.status === 'confirmed' && (
            <span className="inline-form">
              <input value={text} onChange={(e) => setText(e.target.value)} placeholder={l('ملاحظات الجلسة', 'Session notes')} aria-label={l('ملاحظات الجلسة', 'Session notes')} maxLength={4000} />
              <button type="button" className="secondary" onClick={() => run('complete', undefined, text)} disabled={act.busy}>{l('تمت الجلسة', 'Mark completed')}</button>
            </span>
          )}
          {a.status !== 'proposed' || isPro ? (
            <span className="inline-form">
              <input type="datetime-local" value={time} onChange={(e) => setTime(e.target.value)} aria-label={l('موعد بديل', 'Another time')} />
              <button type="button" className="secondary" disabled={!time || act.busy} onClick={() => run('propose', time)}>{isPro ? l('اقترح موعداً آخر', 'Propose another time') : l('غيّر الموعد', 'Reschedule')}</button>
            </span>
          ) : null}
          {isPro && a.mode === 'online' && (
            <span className="inline-form">
              <input type="url" pattern="https://.+" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://" aria-label={l('رابط الجلسة', 'Session link')} />
              <button type="button" className="secondary" disabled={!link.startsWith('https://') || act.busy} onClick={() => run('link', undefined, link)}>{l('أضف الرابط', 'Add link')}</button>
            </span>
          )}
          <button type="button" className="danger" onClick={() => window.confirm(l('إلغاء الموعد؟', 'Cancel this appointment?')) && run('cancel')} disabled={act.busy}>{l('إلغاء', 'Cancel')}</button>
        </div>
      )}
      {!isPro && a.status === 'completed' && <a href={`#/pros/${a.professional_id}`} className="link">⭐ {l('قيّم تجربتك', 'Rate your experience')}</a>}
      <Msg error={act.error} />
    </li>
  )
}
