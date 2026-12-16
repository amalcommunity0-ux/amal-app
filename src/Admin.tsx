import { useState, type FormEvent } from 'react'
import { supabase } from './supabase.ts'
import { fmtDate, pick, useI18n, useLoad, type Content } from './lib.ts'
import { useMe, hasRole } from './me.ts'
import { CATEGORIES, GOVERNORATES, KINDS, ORG_KINDS, PROFESSIONS } from './data.ts'
import { Badge, Empty, Loading, Msg, Page, Tabs, optLabel, useAction } from './ui.tsx'
import type { Org, Pro } from './Directory.tsx'
import { EVENT_KINDS, type Event } from './Events.tsx'

export function Admin({ tab }: { tab: string }) {
  const { l } = useI18n()
  const me = useMe()
  const admin = hasRole(me, 'admin')
  const tabs: [string, string][] = admin
    ? [['overview', l('نظرة عامة', 'Overview')], ['pros', l('المتخصصون', 'Professionals')], ['orgs', l('الأماكن', 'Places')], ['claims', l('طلبات الإدارة', 'Page claims')], ['content', l('المحتوى', 'Content')],
       ['reports', l('البلاغات', 'Reports')], ['events', l('الفعاليات والإعلانات', 'Events & news')], ['roles', l('الأدوار', 'Roles')], ['audit', l('سجل التدقيق', 'Audit log')]]
    : [['reports', l('البلاغات', 'Reports')]]
  const active = admin ? tab : 'reports'
  return (
    <Page title={l('لوحة الإدارة', 'Admin dashboard')}>
      <Tabs tabs={tabs} active={active} base="admin" />
      {active === 'overview' && <Overview />}
      {active === 'pros' && <ProQueue />}
      {active === 'orgs' && <OrgQueue />}
      {active === 'claims' && <Claims />}
      {active === 'content' && <ContentQueue />}
      {active === 'reports' && <Reports />}
      {active === 'events' && <EventsAdmin />}
      {active === 'roles' && <Roles />}
      {active === 'audit' && <Audit />}
    </Page>
  )
}

function Overview() {
  const { l } = useI18n()
  const s = useLoad<Record<string, number | null | { content_id: string; plays: number }[]>>(async () => supabase.rpc('admin_stats'), [])
  if (s.error) return <Msg error={s.error} />
  if (!s.data) return <Loading />
  const d = s.data
  const tiles: [string, string, string][] = [
    ['families', 'حسابات', 'Accounts'], ['children', 'أطفال', 'Children'], ['assessments', 'استبيانات', 'Questionnaires'],
    ['activities_7d', 'أنشطة (7 أيام)', 'Activities (7 days)'], ['active_families_7d', 'أسر نشطة (7 أيام)', 'Active families (7 days)'],
    ['posts', 'منشورات', 'Posts'], ['comments', 'تعليقات', 'Comments'], ['open_reports', 'بلاغات مفتوحة', 'Open reports'],
    ['pending_professionals', 'متخصصون بانتظار المراجعة', 'Professionals pending'], ['verified_professionals', 'متخصصون موثّقون', 'Verified professionals'],
    ['pending_organizations', 'أماكن بانتظار المراجعة', 'Places pending'], ['content_in_review', 'محتوى قيد المراجعة', 'Content in review'],
    ['appointments', 'مواعيد', 'Appointments'], ['messages', 'رسائل', 'Messages'], ['event_registrations', 'تسجيلات فعاليات', 'Event registrations'],
  ]
  const bytes = d.storage_bytes as number | null
  return (
    <>
      <div className="stats">
        {tiles.map(([k, ar, en]) => <div key={k} className="stat"><strong>{String(d[k] ?? '—')}</strong><span>{l(ar, en)}</span></div>)}
        <div className="stat"><strong>{bytes == null ? '—' : `${(bytes / 1048576).toFixed(1)} MB`}</strong><span>{l('التخزين', 'Storage')}</span></div>
      </div>
      <h3>{l('الأنشطة الأكثر استخداماً', 'Most used activities')}</h3>
      <ol>{((d.top_content as { content_id: string; plays: number }[]) ?? []).map((t) => <li key={t.content_id}>{t.content_id} · {t.plays}</li>)}</ol>
      <p className="muted small">{l('أرقام إجمالية فقط، بدون بيانات أطفال فردية.', 'Totals only, no individual child data.')}</p>
    </>
  )
}

function ProQueue() {
  const { l, lang } = useI18n()
  const [status, setStatus] = useState('pending')
  const [until, setUntil] = useState(() => { const d = new Date(); d.setFullYear(d.getFullYear() + 1); return d.toISOString().slice(0, 10) })
  const list = useLoad<Pro[]>(() => supabase.from('professionals').select('*').eq('status', status).order('created_at'), [status])
  return (
    <>
      <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label={l('الحالة', 'Status')}>
        {['pending', 'needs_info', 'verified', 'rejected', 'suspended'].map((s) => <option key={s} value={s}>{s}</option>)}
      </select>
      {!list.data ? <Loading /> : list.data.length === 0 ? <Empty>{l('لا يوجد.', 'None.')}</Empty> : (
        <ul className="plain">{list.data.map((p) => (
          <li key={p.id} className="card">
            <h3>{p.full_name} <Badge status={p.status} />{p.verified_until && <span className="muted small"> · {l('حتى', 'until')} {fmtDate(p.verified_until, lang)}</span>}</h3>
            <p>{optLabel(PROFESSIONS, p.profession, lang)} · {p.specialization} · {optLabel(GOVERNORATES, p.governorate, lang)} {p.city}</p>
            <p><strong>{l('الترخيص', 'License')}:</strong> {p.license_number || '—'} · <strong>{l('الخبرة', 'Experience')}:</strong> {p.experience_years ?? '—'} · <strong>{l('مكان العمل', 'Workplace')}:</strong> {p.workplace || '—'}</p>
            <p className="pre">{p.qualifications}</p>
            <Credentials userId={p.user_id} />
            <label className="small">{l('التوثيق صالح حتى (أعد المراجعة بعدها)', 'Verification valid until (re-check after)')} <input type="date" value={until} onChange={(e) => setUntil(e.target.value)} /></label>
            <Decide statuses={['verified', 'needs_info', 'rejected', 'suspended']} onDecide={(s, note) => supabase.rpc('review_professional', { p_id: p.id, p_status: s, p_note: note, p_until: s === 'verified' && until ? until : null })} onDone={list.reload} />
          </li>
        ))}</ul>
      )}
    </>
  )
}

function Credentials({ userId }: { userId: string }) {
  const { l } = useI18n()
  const files = useLoad<{ name: string }[]>(() => supabase.storage.from('credentials').list(userId), [userId])
  const open = async (name: string) => {
    const { data } = await supabase.storage.from('credentials').createSignedUrl(`${userId}/${name}`, 120)
    if (data) window.open(data.signedUrl, '_blank', 'noopener')
  }
  if (!files.data?.length) return <p className="muted small">{l('لا توجد مستندات مرفوعة.', 'No documents uploaded.')}</p>
  return <p>📎 {files.data.map((f) => <button key={f.name} type="button" className="link" onClick={() => open(f.name)}>{f.name.replace(/^\d+-/, '')}</button>)}</p>
}

function Decide({ statuses, onDecide, onDone }: { statuses: string[]; onDecide: (s: string, note: string) => PromiseLike<{ error: { message: string } | null }>; onDone: () => void }) {
  const { l } = useI18n()
  const [note, setNote] = useState('')
  const a = useAction()
  const label: Record<string, string> = { verified: l('توثيق', 'Verify'), published: l('نشر', 'Publish'), needs_info: l('طلب معلومات', 'Ask for info'), rejected: l('رفض', 'Reject'), suspended: l('إيقاف', 'Suspend') }
  return (
    <div className="inline-form">
      <input maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} placeholder={l('ملاحظة لصاحب الطلب (اختياري)', 'Note for the applicant (optional)')} aria-label={l('ملاحظة', 'Note')} />
      {statuses.map((s) => <button key={s} type="button" className={s === 'verified' || s === 'published' ? 'primary' : 'secondary'} disabled={a.busy} onClick={async () => { if (await a.run(() => onDecide(s, note))) onDone() }}>{label[s]}</button>)}
      <Msg error={a.error} />
    </div>
  )
}

function OrgQueue() {
  const { l, lang } = useI18n()
  const [status, setStatus] = useState('pending')
  const list = useLoad<Org[]>(() => supabase.from('organizations').select('*').eq('status', status).order('created_at'), [status])
  return (
    <>
      <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label={l('الحالة', 'Status')}>{['pending', 'verified', 'rejected'].map((s) => <option key={s}>{s}</option>)}</select>
      {!list.data ? <Loading /> : list.data.length === 0 ? <Empty>{l('لا يوجد.', 'None.')}</Empty> : (
        <ul className="plain">{list.data.map((o) => (
          <li key={o.id} className="card">
            <h3>{o.name} <Badge status={o.status} /></h3>
            <p>{optLabel(ORG_KINDS, o.kind, lang)} · {optLabel(GOVERNORATES, o.governorate, lang)} {o.city} · {o.address} · {o.phone} · {o.website}</p>
            <p>{o.services}</p>
            <Decide statuses={['verified', 'rejected']} onDecide={(s, note) => supabase.rpc('review_organization', { p_id: o.id, p_status: s, p_note: note })} onDone={list.reload} />
          </li>
        ))}</ul>
      )}
    </>
  )
}

function ContentQueue() {
  const { l, lang } = useI18n()
  const [status, setStatus] = useState('in_review')
  const list = useLoad<Content[]>(() => supabase.from('learning_content').select('*').eq('status', status).order('created_at'), [status])
  return (
    <>
      <div className="form-actions">
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label={l('الحالة', 'Status')}>{['in_review', 'published', 'rejected'].map((s) => <option key={s}>{s}</option>)}</select>
        <a href="#/studio" className="button secondary">+ {l('أنشئ محتوى', 'Create content')}</a>
      </div>
      {!list.data ? <Loading /> : list.data.length === 0 ? <Empty>{l('لا يوجد.', 'None.')}</Empty> : (
        <ul className="plain">{list.data.map((c) => (
          <li key={c.id} className="card">
            <h3>{c.emoji} {pick(lang, c.title_ar, c.title_en)} <Badge status={c.status} /></h3>
            <p>{optLabel(KINDS, c.kind, lang)} · {optLabel(CATEGORIES, c.category, lang)} · {l('العمر', 'Age')} {c.min_age}-{c.max_age} · {l('الصعوبة', 'Difficulty')} {c.difficulty}</p>
            <details><summary>{l('اعرض المحتوى', 'Show content')}</summary><p className="pre" dir="rtl">{c.body_ar}</p><p className="pre" dir="ltr">{c.body_en}</p></details>
            <Decide statuses={c.status === 'published' ? ['rejected'] : ['published', 'rejected']} onDecide={(s) => supabase.rpc('review_content', { p_id: c.id, p_status: s })} onDone={list.reload} />
          </li>
        ))}</ul>
      )}
    </>
  )
}

type Report = { id: number; reason: string; status: string; created_at: string; post_id: string | null; comment_id: string | null; community_posts: { body: string } | null; comments: { body: string } | null }
function Reports() {
  const { l, lang } = useI18n()
  const list = useLoad<Report[]>(() => supabase.from('moderation_reports').select('id, reason, status, created_at, post_id, comment_id, community_posts(body), comments(body)').eq('status', 'open').order('created_at'), [])
  const a = useAction()
  const resolve = async (id: number, hide: boolean) => { if (await a.run(() => supabase.rpc('resolve_report', { p_id: id, p_hide: hide }))) list.reload() }
  return !list.data ? <Loading /> : list.data.length === 0 ? <Empty>{l('لا توجد بلاغات مفتوحة. 🎉', 'No open reports. 🎉')}</Empty> : (
    <ul className="plain">
      <Msg error={a.error} />
      {list.data.map((r) => (
        <li key={r.id} className="card">
          <p><strong>🚩 {r.reason}</strong> · <span className="muted">{fmtDate(r.created_at, lang, true)}</span></p>
          <blockquote className="pre">{r.comments?.body ?? r.community_posts?.body ?? '—'}</blockquote>
          {r.post_id && <a href={`#/post/${r.post_id}`} className="link">{l('افتح المنشور', 'Open post')}</a>}
          <div className="form-actions">
            <button type="button" className="danger" onClick={() => resolve(r.id, true)}>{l('إخفاء المحتوى', 'Hide content')}</button>
            <button type="button" className="secondary" onClick={() => resolve(r.id, false)}>{l('تجاهل', 'Dismiss')}</button>
          </div>
        </li>
      ))}
    </ul>
  )
}

function EventsAdmin() {
  const { l, lang } = useI18n()
  const events = useLoad<Event[]>(() => supabase.from('events').select('*').order('starts_at', { ascending: false }), [])
  const news = useLoad<{ id: number; title_ar: string; title_en: string }[]>(() => supabase.from('announcements').select('id, title_ar, title_en').order('created_at', { ascending: false }), [])
  const [e, setE] = useState({ kind: 'webinar', title_ar: '', title_en: '', description_ar: '', description_en: '', starts_at: '', duration_min: 60, link: '', recording_url: '' })
  const [n, setN] = useState({ title_ar: '', title_en: '', body_ar: '', body_en: '' })
  const a = useAction()
  const b = useAction()
  const setEv = (k: keyof typeof e) => (x: { target: { value: string } }) => setE({ ...e, [k]: x.target.value })
  const setNw = (k: keyof typeof n) => (x: { target: { value: string } }) => setN({ ...n, [k]: x.target.value })

  async function addEvent(ev: FormEvent) {
    ev.preventDefault()
    if (await a.run(() => supabase.from('events').insert({ ...e, starts_at: new Date(e.starts_at).toISOString(), duration_min: Number(e.duration_min) }), l('تمت الإضافة.', 'Added.'))) events.reload()
  }
  return (
    <div className="grid2">
      <form className="card form" onSubmit={addEvent}>
        <h2>{l('فعالية جديدة', 'New event')}</h2>
        <label>{l('النوع', 'Type')}<select value={e.kind} onChange={setEv('kind')}>{EVENT_KINDS.map(([k, ar, en]) => <option key={k} value={k}>{l(ar, en)}</option>)}</select></label>
        <label>{l('العنوان بالعربية', 'Title (Arabic)')}<input required maxLength={200} value={e.title_ar} onChange={setEv('title_ar')} /></label>
        <label>{l('العنوان بالإنجليزية', 'Title (English)')}<input required maxLength={200} value={e.title_en} onChange={setEv('title_en')} /></label>
        <label>{l('الوصف بالعربية', 'Description (Arabic)')}<textarea maxLength={2000} value={e.description_ar} onChange={setEv('description_ar')} /></label>
        <label>{l('الوصف بالإنجليزية', 'Description (English)')}<textarea maxLength={2000} value={e.description_en} onChange={setEv('description_en')} /></label>
        <label>{l('الموعد', 'Starts at')}<input type="datetime-local" required value={e.starts_at} onChange={setEv('starts_at')} /></label>
        <label>{l('المدة (دقائق)', 'Duration (minutes)')}<input type="number" min={10} max={600} value={e.duration_min} onChange={setEv('duration_min')} /></label>
        <label>{l('رابط الانضمام (https)', 'Join link (https)')}<input type="url" pattern="https://.+" value={e.link} onChange={setEv('link')} /></label>
        <label>{l('رابط التسجيل (https)', 'Recording link (https)')}<input type="url" pattern="https://.+" value={e.recording_url} onChange={setEv('recording_url')} /></label>
        <Msg error={a.error} ok={a.ok} />
        <button type="submit" className="primary" disabled={a.busy}>{l('أضف', 'Add')}</button>
        <ul className="plain">{(events.data ?? []).map((x) => <li key={x.id} className="row">{pick(lang, x.title_ar, x.title_en)} · {fmtDate(x.starts_at, lang)}
          <button type="button" className="link" onClick={async () => { const url = window.prompt(l('رابط التسجيل (https)', 'Recording link (https)'), x.recording_url); if (url !== null) { await a.run(() => supabase.from('events').update({ recording_url: url.trim() }).eq('id', x.id)); events.reload() } }}>{l('رابط التسجيل', 'Recording')}</button>
          <button type="button" className="link" onClick={async () => { if (window.confirm(l('حذف الفعالية؟', 'Delete event?'))) { await supabase.from('events').delete().eq('id', x.id); events.reload() } }}>{l('حذف', 'Delete')}</button></li>)}</ul>
      </form>
      <form className="card form" onSubmit={async (ev) => { ev.preventDefault(); if (await b.run(() => supabase.from('announcements').insert(n), l('تم النشر.', 'Published.'))) { setN({ title_ar: '', title_en: '', body_ar: '', body_en: '' }); news.reload() } }}>
        <h2>{l('إعلان جديد', 'New announcement')}</h2>
        <label>{l('العنوان بالعربية', 'Title (Arabic)')}<input required maxLength={200} value={n.title_ar} onChange={setNw('title_ar')} /></label>
        <label>{l('العنوان بالإنجليزية', 'Title (English)')}<input required maxLength={200} value={n.title_en} onChange={setNw('title_en')} /></label>
        <label>{l('النص بالعربية', 'Text (Arabic)')}<textarea maxLength={2000} value={n.body_ar} onChange={setNw('body_ar')} /></label>
        <label>{l('النص بالإنجليزية', 'Text (English)')}<textarea maxLength={2000} value={n.body_en} onChange={setNw('body_en')} /></label>
        <Msg error={b.error} ok={b.ok} />
        <button type="submit" className="primary" disabled={b.busy}>{l('انشر', 'Publish')}</button>
        <ul className="plain">{(news.data ?? []).map((x) => <li key={x.id} className="row">{pick(lang, x.title_ar, x.title_en)}
          <button type="button" className="link" onClick={async () => { await supabase.from('announcements').delete().eq('id', x.id); news.reload() }}>{l('حذف', 'Delete')}</button></li>)}</ul>
      </form>
    </div>
  )
}

function Roles() {
  const { l } = useI18n()
  const [q, setQ] = useState('')
  const people = useLoad<{ id: string; display_name: string }[]>(() => supabase.from('profiles').select('id, display_name').ilike('display_name', `%${q}%`).limit(30), [q])
  const roles = useLoad<{ user_id: string; role: string }[]>(() => supabase.from('user_roles').select('user_id, role'), [])
  const susp = useLoad<{ user_id: string; reason: string; until: string | null }[]>(() => supabase.from('user_suspensions').select('user_id, reason, until'), [])
  const a = useAction()
  const { lang } = useI18n()
  const suspended = (u: string) => (susp.data ?? []).find((x) => x.user_id === u && (!x.until || x.until > new Date().toISOString()))
  async function suspend(u: string, name: string) {
    const reason = window.prompt(l(`سبب إيقاف ${name || 'العضو'} عن النشر والمراسلة:`, `Reason for stopping ${name || 'this member'} from posting and messaging:`))
    if (!reason?.trim()) return
    const days = window.prompt(l('عدد الأيام (اتركه فارغاً لإيقاف دائم):', 'Number of days (leave empty for no end date):'), '7')
    if (days === null) return
    const n = days.trim() === '' ? null : Math.max(1, Math.min(3650, Math.round(Number(days)) || 7))
    await a.run(() => supabase.rpc('set_suspension', { p_user: u, p_reason: reason.trim(), p_days: n }))
    susp.reload()
  }
  const has = (u: string, r: string) => (roles.data ?? []).some((x) => x.user_id === u && x.role === r)
  return (
    <div className="card">
      <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={l('ابحث بالاسم', 'Search by name')} aria-label={l('بحث', 'Search')} />
      <Msg error={a.error} />
      <table className="table">
        <thead><tr><th>{l('الاسم', 'Name')}</th><th>admin</th><th>moderator</th><th>content_creator</th><th>{l('الإيقاف', 'Suspension')}</th></tr></thead>
        <tbody>{(people.data ?? []).map((p) => (
          <tr key={p.id}><td>{p.display_name || <span className="muted">{p.id.slice(0, 8)}</span>}</td>
            {['admin', 'moderator', 'content_creator'].map((r) => <td key={r}><input type="checkbox" aria-label={`${p.display_name} ${r}`} checked={has(p.id, r)} onChange={async (e) => { await a.run(() => supabase.rpc('set_user_role', { p_user: p.id, p_role: r, p_on: e.target.checked })); roles.reload() }} /></td>)}
            <td>{suspended(p.id) ? (
              <>
                <span className="badge bad" title={suspended(p.id)!.reason}>{l('موقوف', 'Suspended')}{suspended(p.id)!.until && ` · ${fmtDate(suspended(p.id)!.until!, lang)}`}</span>{' '}
                <button type="button" className="link" disabled={a.busy} onClick={async () => { await a.run(() => supabase.rpc('set_suspension', { p_user: p.id, p_reason: '', p_days: 0 })); susp.reload() }}>{l('رفع الإيقاف', 'Lift')}</button>
              </>
            ) : <button type="button" className="link" disabled={a.busy} onClick={() => suspend(p.id, p.display_name)}>⛔ {l('إيقاف', 'Suspend')}</button>}</td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  )
}

function Audit() {
  const { lang } = useI18n()
  const log = useLoad<{ id: number; actor_id: string | null; action: string; target_type: string; target_id: string; created_at: string }[]>(() => supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(200), [])
  return !log.data ? <Loading /> : (
    <table className="table">
      <tbody>{log.data.map((x) => <tr key={x.id}><td>{fmtDate(x.created_at, lang, true)}</td><td>{x.action}</td><td>{x.target_type}</td><td><code>{x.target_id.slice(0, 12)}</code></td><td><code>{x.actor_id?.slice(0, 8)}</code></td></tr>)}</tbody>
    </table>
  )
}

function Claims() {
  const { l } = useI18n()
  const claims = useLoad<{ id: number; org_id: string; user_id: string; job_title: string; note: string; created_at: string; organizations: { name: string } | null }[]>(
    () => supabase.from('org_claims').select('id, org_id, user_id, job_title, note, created_at, organizations(name)').eq('status', 'pending').order('created_at'), [])
  const a = useAction()
  if (!claims.data) return <Loading />
  if (!claims.data.length) return <Empty>{l('لا توجد طلبات.', 'No requests.')}</Empty>
  return (
    <ul className="plain">{claims.data.map((c) => (
      <li key={c.id} className="card">
        <h3><a href={`#/places/${c.org_id}`}>{c.organizations?.name}</a></h3>
        <p><strong>{l('الوظيفة', 'Role')}:</strong> {c.job_title} · <code>{c.user_id.slice(0, 8)}</code></p>
        {c.note && <p className="pre">{c.note}</p>}
        <p className="muted small">{l('تحقق من الشخص عبر وسيلة مستقلة (رقم المكان الرسمي) قبل الموافقة.', "Check the person through an independent channel (the place's official number) before approving.")}</p>
        <div className="form-actions">
          <button type="button" className="primary" disabled={a.busy} onClick={async () => { if (await a.run(() => supabase.rpc('review_claim', { p_id: c.id, p_approve: true }))) claims.reload() }}>{l('موافقة', 'Approve')}</button>
          <button type="button" className="secondary" disabled={a.busy} onClick={async () => { if (await a.run(() => supabase.rpc('review_claim', { p_id: c.id, p_approve: false }))) claims.reload() }}>{l('رفض', 'Reject')}</button>
        </div>
        <Msg error={a.error} />
      </li>
    ))}</ul>
  )
}
