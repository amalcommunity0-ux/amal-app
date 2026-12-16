import { useState, type FormEvent } from 'react'
import { supabase } from './supabase.ts'
import { CHILD_COLUMNS, fmtDate, go, useI18n, useLoad, type Child } from './lib.ts'
import { useMe } from './me.ts'
import { DOCTOR_PROFESSIONS, GOVERNORATES, ORG_KINDS, PROFESSIONS } from './data.ts'
import { Avatar, Badge, Empty, Loading, Msg, Options, Page, optLabel, useAction } from './ui.tsx'

export type Pro = {
  id: string; user_id: string; full_name: string; profession: string; specialization: string; qualifications: string; license_number: string
  experience_years: number | null; workplace: string; governorate: string; city: string; services: string; age_groups: string
  online: boolean; in_person: boolean; contact: string; availability: string; fee_min: number | null; fee_max: number | null
  status: string; status_note: string
}
export type Org = {
  id: string; kind: string; name: string; governorate: string; city: string; address: string; phone: string; website: string
  services: string; age_groups: string; supported_needs: string; admission: string; hours: string; facilities: string; accessibility: string
  status: string; status_note: string
}
type Review = { author_id: string; rating: number; body: string; created_at: string; profiles: { display_name: string } | null }

export function Directory({ kind, id }: { kind: 'pros' | 'places' | 'places-add'; id?: string }) {
  if (kind === 'places-add') return <OrgForm />
  if (kind === 'places') return id ? <OrgPage id={id} /> : <Orgs />
  return id ? <ProPage id={id} /> : <Pros />
}

const medicalNote = (l: (a: string, b: string) => string) => (
  <p className="msg info">{l('أمل لا يقدم استشارات طبية. التحقق يعني أننا راجعنا بيانات المتخصص المقدّمة، وليس توصية علاجية.', "AMAL doesn't give medical advice. Verified means we reviewed the professional's submitted details; it is not a treatment recommendation.")}</p>
)

function Pros() {
  const { l, lang } = useI18n()
  const [q, setQ] = useState('')
  const [prof, setProf] = useState('')
  const [gov, setGov] = useState('')
  const [mode, setMode] = useState('')
  const pros = useLoad<Pro[]>(() => supabase.from('professionals').select('*').eq('status', 'verified').order('full_name'), [])
  const list = (pros.data ?? []).filter((p) =>
    (!q || `${p.full_name} ${p.specialization} ${p.services} ${p.city}`.toLowerCase().includes(q.toLowerCase())) &&
    (!prof || p.profession === prof) && (!gov || p.governorate === gov) && (!mode || (mode === 'online' ? p.online : p.in_person)))

  return (
    <Page title={l('دليل المتخصصين', 'Professional directory')} sub={l('أطباء ومتخصصون موثّقون في مصر.', 'Verified doctors and specialists in Egypt.')}
      actions={<a href="#/pro" className="button secondary">{l('أنت متخصص؟ انضم', 'A professional? Join')}</a>}>
      {medicalNote(l)}
      <div className="filters card">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={l('ابحث بالاسم أو الخدمة', 'Search by name or service')} aria-label={l('بحث', 'Search')} />
        <select value={prof} onChange={(e) => setProf(e.target.value)} aria-label={l('التخصص', 'Profession')}><Options opts={PROFESSIONS} blank={l('كل التخصصات', 'All professions')} /></select>
        <select value={gov} onChange={(e) => setGov(e.target.value)} aria-label={l('المحافظة', 'Governorate')}><Options opts={GOVERNORATES} blank={l('كل المحافظات', 'All governorates')} /></select>
        <select value={mode} onChange={(e) => setMode(e.target.value)} aria-label={l('نوع الجلسة', 'Session type')}>
          <option value="">{l('أونلاين أو حضوري', 'Online or in person')}</option>
          <option value="online">{l('أونلاين', 'Online')}</option>
          <option value="in_person">{l('حضوري', 'In person')}</option>
        </select>
      </div>
      <Msg error={pros.error} />
      {!pros.data ? <Loading /> : list.length === 0 ? (
        <Empty>{l('لا يوجد متخصصون موثّقون مطابقون بعد. الدليل يمتلئ عندما ينضم المتخصصون وتتم مراجعتهم.', 'No matching verified professionals yet. The directory fills as professionals join and are reviewed.')}</Empty>
      ) : (
        <ul className="cards">
          {list.map((p) => (
            <li key={p.id} className="card pro-card">
              <Avatar name={p.full_name} big />
              <div>
                <h3><a href={`#/pros/${p.id}`}>{DOCTOR_PROFESSIONS.includes(p.profession) ? l('د. ', 'Dr. ') : ''}{p.full_name}</a> <Badge status="verified" /></h3>
                <p>{optLabel(PROFESSIONS, p.profession, lang)}{p.specialization && ` · ${p.specialization}`}</p>
                <p className="muted small">📍 {optLabel(GOVERNORATES, p.governorate, lang)}{p.city && `، ${p.city}`} · {[p.online && l('أونلاين', 'Online'), p.in_person && l('حضوري', 'In person')].filter(Boolean).join(' / ')}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Page>
  )
}

function ProPage({ id }: { id: string }) {
  const { l, lang } = useI18n()
  const me = useMe()
  const pro = useLoad<Pro>(() => supabase.from('professionals').select('*').eq('id', id).single(), [id])
  const reviews = useLoad<Review[]>(() => supabase.from('reviews').select('author_id, rating, body, created_at, profiles(display_name)').eq('professional_id', id).order('created_at', { ascending: false }), [id])
  const done = useLoad<{ id: string }[]>(() => supabase.from('appointments').select('id').eq('professional_id', id).eq('parent_id', me.id).eq('status', 'completed'), [id])
  const a = useAction()
  if (pro.error) return <Msg error={pro.error} />
  if (!pro.data) return <Loading />
  const p = pro.data
  const rs = reviews.data ?? []
  const avg = rs.length ? (rs.reduce((s, r) => s + r.rating, 0) / rs.length).toFixed(1) : null
  const mine = p.user_id === me.id

  async function message() {
    let convId = ''
    const ok = await a.run(async () => {
      const found = await supabase.from('conversations').select('id').eq('professional_id', p.id).eq('parent_id', me.id).maybeSingle()
      if (found.data) { convId = found.data.id; return found }
      const res = await supabase.from('conversations').insert({ professional_id: p.id }).select('id').single()
      convId = res.data?.id ?? ''
      return res
    })
    if (ok) go(`messages/${convId}`)
  }

  const row = (label: string, v: string | number | null | undefined) => (v || v === 0 ? <p><strong>{label}:</strong> {v}</p> : null)
  return (
    <section>
      <a href="#/pros" className="link">← {l('الدليل', 'Directory')}</a>
      <div className="card profile">
        <div className="child-head">
          <Avatar name={p.full_name} big />
          <div>
            <h1>{DOCTOR_PROFESSIONS.includes(p.profession) ? l('د. ', 'Dr. ') : ''}{p.full_name} <Badge status={p.status} /></h1>
            <p>{optLabel(PROFESSIONS, p.profession, lang)}{p.specialization && ` · ${p.specialization}`}</p>
            {avg && <p>⭐ {avg} ({rs.length})</p>}
          </div>
        </div>
        {row(l('المؤهلات', 'Qualifications'), p.qualifications)}
        {row(l('سنوات الخبرة', 'Years of experience'), p.experience_years)}
        {row(l('مكان العمل', 'Workplace'), p.workplace)}
        {row(l('الموقع', 'Location'), `${optLabel(GOVERNORATES, p.governorate, lang)}${p.city ? `، ${p.city}` : ''}`)}
        {row(l('الخدمات', 'Services'), p.services)}
        {row(l('الفئات العمرية', 'Age groups'), p.age_groups)}
        {row(l('نوع الجلسات', 'Session types'), [p.online && l('أونلاين', 'Online'), p.in_person && l('حضوري', 'In person')].filter(Boolean).join(' / '))}
        {row(l('المواعيد المتاحة', 'Availability'), p.availability)}
        {row(l('رسوم الاستشارة (جنيه)', 'Consultation fee (EGP)'), p.fee_min != null ? `${p.fee_min}${p.fee_max && p.fee_max !== p.fee_min ? ` - ${p.fee_max}` : ''}` : null)}
        {row(l('للتواصل', 'Contact'), p.contact)}
        {!mine && p.status === 'verified' && (
          <div className="form-actions">
            <button type="button" className="primary" onClick={message} disabled={a.busy}>✉️ {l('أرسل رسالة', 'Send a message')}</button>
          </div>
        )}
        <Msg error={a.error} />
      </div>
      {medicalNote(l)}
      {!mine && p.status === 'verified' && <RequestAppointment pro={p} />}

      <h2>{l('آراء الأسر', 'Family reviews')}</h2>
      {rs.length === 0 ? <p className="muted">{l('لا توجد آراء بعد.', 'No reviews yet.')}</p> : (
        <ul className="plain">{rs.map((r) => <li key={r.author_id} className="card"><strong>{'★'.repeat(r.rating)}</strong> · {r.profiles?.display_name || l('عضو', 'Member')} · <span className="muted">{fmtDate(r.created_at, lang)}</span><p>{r.body}</p>
          {r.author_id === me.id && <button type="button" className="link" onClick={async () => { await supabase.from('reviews').delete().eq('professional_id', id).eq('author_id', me.id); reviews.reload() }}>{l('احذف رأيي', 'Delete my review')}</button>}</li>)}</ul>
      )}
      {(done.data?.length ?? 0) > 0 && !rs.some((r) => r.author_id === me.id) && <ReviewForm proId={id} onDone={reviews.reload} />}
    </section>
  )
}

function ReviewForm({ proId, onDone }: { proId: string; onDone: () => void }) {
  const { l } = useI18n()
  const [rating, setRating] = useState(5)
  const [body, setBody] = useState('')
  const a = useAction()
  return (
    <form className="card" onSubmit={async (e) => { e.preventDefault(); if (await a.run(() => supabase.from('reviews').insert({ professional_id: proId, rating, body: body.trim() }))) onDone() }}>
      <h3>{l('شارك تجربتك', 'Share your experience')}</h3>
      <label>{l('التقييم', 'Rating')}
        <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{'★'.repeat(n)}</option>)}</select>
      </label>
      <label>{l('رأيك (بدون معلومات طبية عن طفلك)', 'Your review (no medical details about your child)')}<textarea maxLength={1000} rows={3} value={body} onChange={(e) => setBody(e.target.value)} /></label>
      <Msg error={a.error} />
      <button type="submit" className="primary" disabled={a.busy}>{l('انشر الرأي', 'Post review')}</button>
    </form>
  )
}

function RequestAppointment({ pro }: { pro: Pro }) {
  const { l } = useI18n()
  const kids = useLoad<Child[]>(() => supabase.from('child_profiles').select(CHILD_COLUMNS), [])
  const [when, setWhen] = useState('')
  const [mode, setMode] = useState(pro.online ? 'online' : 'in_person')
  const [child, setChild] = useState('')
  const [note, setNote] = useState('')
  const a = useAction()
  async function submit(e: FormEvent) {
    e.preventDefault()
    if (await a.run(() => supabase.from('appointments').insert({ professional_id: pro.id, starts_at: new Date(when).toISOString(), mode, child_id: child || null, note: note.trim() }))) go('appointments')
  }
  return (
    <form className="card" onSubmit={submit}>
      <h2>📅 {l('اطلب موعداً', 'Request an appointment')}</h2>
      <label>{l('الموعد المقترح', 'Preferred time')}<input type="datetime-local" required value={when} onChange={(e) => setWhen(e.target.value)} /></label>
      <label>{l('نوع الجلسة', 'Session type')}
        <select value={mode} onChange={(e) => setMode(e.target.value)}>
          {pro.online && <option value="online">{l('أونلاين', 'Online')}</option>}
          {pro.in_person && <option value="in_person">{l('حضوري', 'In person')}</option>}
        </select>
      </label>
      <label>{l('الطفل (اختياري)', 'Child (optional)')}
        <select value={child} onChange={(e) => setChild(e.target.value)}><option value="">—</option>{(kids.data ?? []).map((c) => <option key={c.id} value={c.id}>{c.display_name}</option>)}</select>
      </label>
      <label>{l('ملاحظة للمتخصص (اختياري)', 'Note for the professional (optional)')}<textarea maxLength={1000} rows={2} value={note} onChange={(e) => setNote(e.target.value)} /></label>
      <p className="muted small">{l('اختيار الطفل لا يعطي المتخصص إذناً برؤية ملفه؛ الإذن من صفحة الطفل فقط.', "Choosing a child doesn't let the professional see their profile; that permission is only given from the child's page.")}</p>
      <Msg error={a.error} />
      <button type="submit" className="primary" disabled={a.busy}>{l('أرسل الطلب', 'Send request')}</button>
    </form>
  )
}

// ---------------------------------------------------------------- schools and centers
function Orgs() {
  const { l, lang } = useI18n()
  const [q, setQ] = useState('')
  const [kind, setKind] = useState('')
  const [gov, setGov] = useState('')
  const orgs = useLoad<Org[]>(() => supabase.from('organizations').select('*').eq('status', 'verified').order('name'), [])
  const list = (orgs.data ?? []).filter((o) => (!q || `${o.name} ${o.services} ${o.city} ${o.supported_needs}`.toLowerCase().includes(q.toLowerCase())) && (!kind || o.kind === kind) && (!gov || o.governorate === gov))
  return (
    <Page title={l('المدارس والمراكز', 'Schools & centers')} sub={l('مدارس دامجة ومراكز تخاطب وتأهيل وتدخل مبكر.', 'Inclusive schools, speech, rehabilitation and early-intervention centers.')}
      actions={<a href="#/places-add" className="button secondary">+ {l('أضف مدرسة أو مركزاً', 'Add a school or center')}</a>}>
      <div className="filters card">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={l('ابحث', 'Search')} aria-label={l('بحث', 'Search')} />
        <select value={kind} onChange={(e) => setKind(e.target.value)} aria-label={l('النوع', 'Type')}><Options opts={ORG_KINDS} blank={l('كل الأنواع', 'All types')} /></select>
        <select value={gov} onChange={(e) => setGov(e.target.value)} aria-label={l('المحافظة', 'Governorate')}><Options opts={GOVERNORATES} blank={l('كل المحافظات', 'All governorates')} /></select>
      </div>
      <Msg error={orgs.error} />
      {!orgs.data ? <Loading /> : list.length === 0 ? <Empty>{l('لا توجد أماكن موثّقة مطابقة بعد. يمكنك اقتراح مكان تعرفه.', "No matching verified places yet. You can suggest one you know.")}</Empty> : (
        <ul className="cards">{list.map((o) => (
          <li key={o.id} className="card"><h3><a href={`#/places/${o.id}`}>{o.name}</a> <Badge status="verified" /></h3>
            <p>{optLabel(ORG_KINDS, o.kind, lang)}</p><p className="muted small">📍 {optLabel(GOVERNORATES, o.governorate, lang)}{o.city && `، ${o.city}`}</p></li>
        ))}</ul>
      )}
    </Page>
  )
}

function OrgPage({ id }: { id: string }) {
  const { l, lang } = useI18n()
  const org = useLoad<Org>(() => supabase.from('organizations').select('*').eq('id', id).single(), [id])
  if (org.error) return <Msg error={org.error} />
  if (!org.data) return <Loading />
  const o = org.data
  const row = (label: string, v: string) => (v ? <p><strong>{label}:</strong> {v}</p> : null)
  return (
    <section>
      <a href="#/places" className="link">← {l('المدارس والمراكز', 'Schools & centers')}</a>
      <div className="card profile">
        <h1>{o.name} <Badge status={o.status} /></h1>
        <p>{optLabel(ORG_KINDS, o.kind, lang)}</p>
        {row(l('الموقع', 'Location'), `${optLabel(GOVERNORATES, o.governorate, lang)}${o.city ? `، ${o.city}` : ''}${o.address ? ` · ${o.address}` : ''}`)}
        {row(l('الخدمات', 'Services'), o.services)}
        {row(l('الفئات العمرية', 'Age groups'), o.age_groups)}
        {row(l('الاحتياجات المدعومة', 'Supported needs'), o.supported_needs)}
        {row(l('شروط القبول', 'Admission'), o.admission)}
        {row(l('مواعيد العمل', 'Opening hours'), o.hours)}
        {row(l('المرافق', 'Facilities'), o.facilities)}
        {row(l('إتاحة الوصول', 'Accessibility'), o.accessibility)}
        {row(l('الهاتف', 'Phone'), o.phone)}
        {o.website && <p><strong>{l('الموقع الإلكتروني', 'Website')}:</strong> <a href={o.website} target="_blank" rel="noopener noreferrer">{o.website}</a></p>}
      </div>
    </section>
  )
}

function OrgForm() {
  const { l } = useI18n()
  const [f, setF] = useState({ kind: 'inclusive_school', name: '', governorate: 'cairo', city: '', address: '', phone: '', website: '', services: '', age_groups: '', supported_needs: '', admission: '', hours: '', facilities: '', accessibility: '' })
  const a = useAction()
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })
  const text = (k: keyof typeof f, ar: string, en: string, max = 1000) => <label key={k}>{l(ar, en)}<input maxLength={max} value={f[k]} onChange={set(k)} /></label>
  return (
    <form className="card form" onSubmit={async (e) => { e.preventDefault(); if (await a.run(() => supabase.from('organizations').insert(f), l('شكراً! سيظهر المكان بعد مراجعة الإدارة.', 'Thank you! The place will appear after an admin reviews it.'))) setF({ ...f, name: '' }) }}>
      <h1>{l('أضف مدرسة أو مركزاً', 'Add a school or center')}</h1>
      <p className="muted">{l('تتم مراجعة كل مكان قبل ظهوره في الدليل.', 'Every place is reviewed before it appears in the directory.')}</p>
      <label>{l('النوع', 'Type')}<select value={f.kind} onChange={set('kind')}><Options opts={ORG_KINDS} /></select></label>
      <label>{l('الاسم', 'Name')}<input required maxLength={200} value={f.name} onChange={set('name')} /></label>
      <label>{l('المحافظة', 'Governorate')}<select value={f.governorate} onChange={set('governorate')}><Options opts={GOVERNORATES} /></select></label>
      {text('city', 'المدينة / الحي', 'City / district', 100)}
      {text('address', 'العنوان', 'Address', 300)}
      {text('phone', 'الهاتف', 'Phone', 60)}
      <label>{l('الموقع الإلكتروني', 'Website')}<input type="url" pattern="https?://.+" maxLength={200} value={f.website} onChange={set('website')} placeholder="https://" /></label>
      {text('services', 'الخدمات', 'Services')}
      {text('age_groups', 'الفئات العمرية', 'Age groups', 200)}
      {text('supported_needs', 'الاحتياجات المدعومة', 'Supported needs')}
      {text('admission', 'شروط القبول', 'Admission requirements')}
      {text('hours', 'مواعيد العمل', 'Opening hours', 200)}
      {text('facilities', 'المرافق', 'Facilities')}
      {text('accessibility', 'إتاحة الوصول (منحدرات، مصاعد…)', 'Accessibility (ramps, lifts…)')}
      <Msg error={a.error} ok={a.ok} />
      <button type="submit" className="primary" disabled={a.busy}>{l('أرسل للمراجعة', 'Submit for review')}</button>
    </form>
  )
}
