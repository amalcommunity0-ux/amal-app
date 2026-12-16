import { useState, type FormEvent } from 'react'
import { supabase } from './supabase.ts'
import { ageInYearsLabel, fmtDate, loadContent, pick, useI18n, useLoad, type Content, type Progress } from './lib.ts'
import { useMe } from './me.ts'
import { GOVERNORATES, PROFESSIONS } from './data.ts'
import { rewards } from './plan.ts'
import { Badge, Empty, Loading, Msg, Options, Page, Stars, Tabs, useAction, FileLink, uploadOwn } from './ui.tsx'
import type { Pro } from './Directory.tsx'

export function ProWorkspace({ tab }: { tab: string }) {
  const { l } = useI18n()
  const me = useMe()
  if (!me.pro) return <Page title={l('انضم كمتخصص', 'Join as a professional')} sub={l('بعد مراجعة بياناتك ستظهر في الدليل ويمكن للأسر التواصل معك.', 'After we review your details you will appear in the directory and families can contact you.')}><ProForm /></Page>
  return (
    <Page title={l('مساحتي المهنية', 'My practice')}>
      <Tabs base="pro" active={tab} tabs={[['profile', l('ملفي والتحقق', 'Profile & verification')], ['children', l('الأطفال والواجبات', 'Children & assignments')]]} />
      {tab === 'children' ? <ProChildren /> : <ProForm />}
    </Page>
  )
}

const BLANK = {
  full_name: '', profession: 'speech', specialization: '', qualifications: '', license_number: '', experience_years: '', workplace: '',
  governorate: 'cairo', city: '', services: '', age_groups: '', online: true, in_person: true, contact: '', availability: '', fee_min: '', fee_max: '',
}

function ProForm() {
  const me = useMe()
  const pro = useLoad<Pro | null>(() => supabase.from('professionals').select('*').eq('user_id', me.id).maybeSingle(), [me.id])
  const files = useLoad<{ name: string }[]>(() => supabase.storage.from('credentials').list(me.id), [me.id])
  if (!pro.loaded) return <Loading />
  return <ProFormInner key={pro.data?.id ?? 'new'} pro={pro.data} files={files.data ?? []} onSaved={() => { pro.reload(); me.refresh() }} onFiles={files.reload} />
}

function ProFormInner({ pro, files, onSaved, onFiles }: { pro: Pro | null; files: { name: string }[]; onSaved: () => void; onFiles: () => void }) {
  const { l } = useI18n()
  const me = useMe()
  const [f, setF] = useState(() => (pro ? { ...BLANK, ...pro, experience_years: String(pro.experience_years ?? ''), fee_min: String(pro.fee_min ?? ''), fee_max: String(pro.fee_max ?? '') } : BLANK))
  const [agree, setAgree] = useState(!!pro)
  const a = useAction()
  const up = useAction()
  const set = (k: keyof typeof BLANK) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })
  const num = (v: string) => (v.trim() === '' ? null : Number(v))

  async function submit(e: FormEvent) {
    e.preventDefault()
    const row = {
      full_name: f.full_name.trim(), profession: f.profession, specialization: f.specialization, qualifications: f.qualifications, license_number: f.license_number,
      experience_years: num(f.experience_years), workplace: f.workplace, governorate: f.governorate, city: f.city, services: f.services, age_groups: f.age_groups,
      online: f.online, in_person: f.in_person, contact: f.contact, availability: f.availability, fee_min: num(f.fee_min), fee_max: num(f.fee_max),
    }
    const ok = pro
      ? await a.run(() => supabase.from('professionals').update(row).eq('id', pro.id), l('تم الحفظ. أي تغيير في بياناتك يعيدها للمراجعة.', 'Saved. Any change to your details sends them back for review.'))
      : await a.run(() => supabase.from('professionals').insert(row), l('تم إرسال طلبك للمراجعة.', 'Your application was sent for review.'))
    if (ok) onSaved()
  }

  async function upload(file: File) {
    if (file.size > 10 * 1024 * 1024) return up.setError({ message: l('الحد الأقصى 10 ميجابايت.', 'Maximum size is 10 MB.') })
    const safe = file.name.replace(/[^\w.-]+/g, '_').slice(-80)
    await up.run(() => supabase.storage.from('credentials').upload(`${me.id}/${Date.now()}-${safe}`, file), l('تم رفع الملف.', 'File uploaded.'))
    onFiles()
  }

  const text = (k: keyof typeof BLANK, ar: string, en: string, max = 200, area = false) => (
    <label key={k}>{l(ar, en)}{area
      ? <textarea maxLength={max} rows={3} value={String(f[k])} onChange={set(k)} />
      : <input maxLength={max} value={String(f[k])} onChange={set(k)} />}</label>
  )

  return (
    <div className="grid2">
      <form className="card form" onSubmit={submit}>
        {pro && <p>{l('حالة التحقق:', 'Verification status:')} <Badge status={pro.status} /></p>}
        {pro?.status_note && <p className="msg warn">💬 {pro.status_note}</p>}
        <label>{l('الاسم الكامل', 'Full name')}<input required maxLength={120} value={f.full_name} onChange={set('full_name')} /></label>
        <label>{l('المهنة', 'Profession')}<select value={f.profession} onChange={set('profession')}><Options opts={PROFESSIONS} /></select></label>
        {text('specialization', 'التخصص الدقيق', 'Specialization')}
        {text('qualifications', 'المؤهلات والشهادات', 'Qualifications and certificates', 2000, true)}
        {text('license_number', 'رقم الترخيص / القيد المهني', 'License / registration number', 100)}
        <label>{l('سنوات الخبرة', 'Years of experience')}<input type="number" min={0} max={70} value={f.experience_years} onChange={set('experience_years')} /></label>
        {text('workplace', 'العيادة / المركز / المستشفى', 'Clinic / center / hospital')}
        <label>{l('المحافظة', 'Governorate')}<select value={f.governorate} onChange={set('governorate')}><Options opts={GOVERNORATES} /></select></label>
        {text('city', 'المدينة / الحي', 'City / district', 100)}
        {text('services', 'الخدمات', 'Services', 2000, true)}
        {text('age_groups', 'الفئات العمرية', 'Age groups')}
        <label className="check"><input type="checkbox" checked={f.online} onChange={(e) => setF({ ...f, online: e.target.checked })} /> {l('جلسات أونلاين', 'Online sessions')}</label>
        <label className="check"><input type="checkbox" checked={f.in_person} onChange={(e) => setF({ ...f, in_person: e.target.checked })} /> {l('جلسات حضورية', 'In-person sessions')}</label>
        {text('availability', 'المواعيد المتاحة', 'Availability', 300)}
        <div className="row2">
          <label>{l('أقل رسوم (جنيه)', 'Min fee (EGP)')}<input type="number" min={0} max={100000} value={f.fee_min} onChange={set('fee_min')} /></label>
          <label>{l('أعلى رسوم (جنيه)', 'Max fee (EGP)')}<input type="number" min={0} max={100000} value={f.fee_max} onChange={set('fee_max')} /></label>
        </div>
        {text('contact', 'وسيلة تواصل عامة (اختياري)', 'Public contact (optional)')}
        {!pro && (
          <label className="consent"><input type="checkbox" required checked={agree} onChange={(e) => setAgree(e.target.checked)} />
            <span>{l('أقر بأن البيانات صحيحة، وأنني لن أقدم تشخيصاً أو علاجاً عبر المنصة إلا ضمن تخصصي المرخّص، وأحافظ على خصوصية الأطفال.', "I confirm these details are true, I'll only give diagnosis or treatment within my licensed practice, and I'll protect children's privacy.")}</span></label>
        )}
        <Msg error={a.error} ok={a.ok} />
        <button type="submit" className="primary" disabled={a.busy}>{pro ? l('حفظ', 'Save') : l('أرسل للمراجعة', 'Submit for review')}</button>
      </form>

      <section className="card">
        {pro && <ProPhoto pro={pro} onSaved={onSaved} />}
        <h2>📎 {l('مستندات التحقق', 'Verification documents')}</h2>
        <p className="muted">{l('ارفع صورة الترخيص أو الشهادة (PDF أو صورة). الملفات خاصة ولا يراها إلا فريق المراجعة.', 'Upload your license or certificate (PDF or image). Files are private and only the review team can see them.')}</p>
        <input type="file" accept="application/pdf,image/*" aria-label={l('اختر ملفاً', 'Choose a file')} onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} disabled={up.busy} />
        <Msg error={up.error} ok={up.ok} />
        <ul className="plain">
          {files.map((x) => (
            <li key={x.name} className="row">📄 {x.name.replace(/^\d+-/, '')}
              <button type="button" className="link" onClick={async () => { await supabase.storage.from('credentials').remove([`${me.id}/${x.name}`]); onFiles() }}>{l('حذف', 'Delete')}</button></li>
          ))}
        </ul>
      </section>
    </div>
  )
}

type GrantedChild = { child_id: string; child_profiles: { id: string; display_name: string; date_of_birth: string; goals: string | null; communication_notes: string | null } | null }
type Asg = { id: string; child_id: string; title: string; due_date: string | null; completed_at: string | null; parent_note: string; feedback: string; evidence_path: string | null }

function ProPhoto({ pro, onSaved }: { pro: Pro; onSaved: () => void }) {
  const { l } = useI18n()
  const me = useMe()
  const a = useAction()
  async function pick(file: File) {
    if (!file.type.startsWith('image/') || file.size > 2 * 1024 * 1024) return a.setError({ message: l('صورة فقط، حتى 2 ميجابايت.', 'Images only, up to 2 MB.') })
    const ok = await a.run(async () => {
      const up = await uploadOwn('pro-photos', me.id, file)
      if (up.error) return up
      const res = await supabase.from('professionals').update({ photo_path: up.path }).eq('id', pro.id)
      if (!res.error && pro.photo_path) await supabase.storage.from('pro-photos').remove([pro.photo_path])
      return res
    }, l('تم تحديث الصورة.', 'Photo updated.'))
    if (ok) onSaved()
  }
  return (
    <>
      <h2>🖼️ {l('صورتك في الدليل', 'Your directory photo')}</h2>
      <p className="muted small">{l('صورة مهنية واضحة. تظهر للأعضاء المسجلين فقط.', 'A clear professional photo. Only signed-in members see it.')}</p>
      <input type="file" accept="image/jpeg,image/png,image/webp" aria-label={l('اختر صورة', 'Choose a photo')} disabled={a.busy} onChange={(e) => e.target.files?.[0] && pick(e.target.files[0])} />
      <Msg error={a.error} ok={a.ok} />
    </>
  )
}

function ProChildren() {
  const { l, lang } = useI18n()
  const me = useMe()
  const kids = useLoad<GrantedChild[]>(() => supabase.from('child_access_grants').select('child_id, child_profiles(id, display_name, date_of_birth, goals, communication_notes)').eq('professional_id', me.pro!.id), [])
  const asg = useLoad<Asg[]>(() => supabase.from('assignments').select('id, child_id, title, due_date, completed_at, parent_note, feedback, evidence_path').eq('professional_id', me.pro!.id).order('created_at', { ascending: false }), [])
  const content = useLoad<Content[]>(loadContent, [])
  const [open, setOpen] = useState<string | null>(null)
  if (me.pro?.status !== 'verified') return <p className="msg warn">{l('تظهر هذه المساحة بعد التحقق من ملفك.', 'This area opens once your profile is verified.')}</p>
  if (!kids.data) return <Loading />
  if (kids.data.length === 0) return <Empty>{l('لا يوجد أطفال بعد. تمنحك الأسرة الإذن من صفحة طفلها.', "No children yet. A family grants you access from their child's page.")}</Empty>

  return (
    <ul className="plain">
      {kids.data.filter((k) => k.child_profiles).map(({ child_profiles: c }) => (
        <li key={c!.id} className="card">
          <h3>{c!.display_name} <span className="muted small">· {ageInYearsLabel(c!.date_of_birth, lang)}</span></h3>
          {c!.goals && <p><strong>{l('أهداف الأسرة', 'Family goals')}:</strong> {c!.goals}</p>}
          {c!.communication_notes && <p><strong>{l('التواصل', 'Communication')}:</strong> {c!.communication_notes}</p>}
          <ChildProgress childId={c!.id} content={content.data ?? []} />
          <ChildGoals childId={c!.id} />
          <h4>{l('الواجبات', 'Assignments')}</h4>
          <ul className="plain">
            {(asg.data ?? []).filter((x) => x.child_id === c!.id).map((x) => <AsgRow key={x.id} a={x} onChange={asg.reload} />)}
          </ul>
          {open === c!.id ? <AssignForm childId={c!.id} onDone={() => { setOpen(null); asg.reload() }} /> : <button type="button" className="secondary" onClick={() => setOpen(c!.id)}>+ {l('أضف واجباً منزلياً', 'Add a home assignment')}</button>}
        </li>
      ))}
    </ul>
  )
}

function ChildProgress({ childId, content }: { childId: string; content: Content[] }) {
  const { l, lang } = useI18n()
  const p = useLoad<Progress[]>(() => supabase.from('child_progress').select('*').eq('child_id', childId).order('completed_at', { ascending: false }).limit(30), [childId])
  if (!p.data) return null
  const r = rewards(p.data, content)
  const byId = new Map(content.map((c) => [c.id, c]))
  return (
    <details>
      <summary>{l(`النشاط على المنصة: ${p.data.length} نشاط · ${r.minutes} دقيقة`, `Platform activity: ${p.data.length} activities · ${r.minutes} min`)}</summary>
      <ul className="plain">{p.data.slice(0, 10).map((x) => <li key={x.id}>{byId.get(x.content_id) ? pick(lang, byId.get(x.content_id)!.title_ar, byId.get(x.content_id)!.title_en) : x.content_id} · {fmtDate(x.completed_at, lang)} · <Stars n={x.stars} /></li>)}</ul>
    </details>
  )
}

function ChildGoals({ childId }: { childId: string }) {
  const { l } = useI18n()
  const g = useLoad<{ id: number; title: string; status: string }[]>(() => supabase.from('child_goals').select('id, title, status').eq('child_id', childId).order('created_at'), [childId])
  if (!g.data?.length) return null
  return (
    <details>
      <summary>🎯 {l(`أهداف الأسرة: ${g.data.filter((x) => x.status === 'achieved').length} من ${g.data.length} تحققت`, `Family goals: ${g.data.filter((x) => x.status === 'achieved').length} of ${g.data.length} achieved`)}</summary>
      <ul className="plain">{g.data.map((x) => <li key={x.id}>{x.status === 'achieved' ? '✅' : '⬜'} {x.title}</li>)}</ul>
    </details>
  )
}

function AsgRow({ a, onChange }: { a: Asg; onChange: () => void }) {
  const { l, lang } = useI18n()
  const [fb, setFb] = useState(a.feedback)
  const act = useAction()
  return (
    <li className="assignment">
      <strong>{a.title}</strong> {a.completed_at ? <span className="badge ok">{l('أنجزته الأسرة', 'Done by family')}</span> : <span className="badge warn">{l('لم يكتمل', 'Not done')}</span>}
      {a.due_date && <span className="muted small"> · {l('موعد التسليم', 'due')} {fmtDate(a.due_date, lang)}</span>}
      {a.parent_note && <p>💬 {a.parent_note}</p>}
      {a.evidence_path && <FileLink bucket="evidence" path={a.evidence_path}>📎 {l('ملف من الأسرة', 'File from the family')}</FileLink>}
      <form className="inline-form" onSubmit={async (e) => { e.preventDefault(); if (await act.run(() => supabase.rpc('assignment_feedback', { p_id: a.id, p_feedback: fb.trim() }), l('تم الإرسال.', 'Sent.'))) onChange() }}>
        <input maxLength={2000} value={fb} onChange={(e) => setFb(e.target.value)} placeholder={l('ملاحظاتك للأسرة', 'Your feedback for the family')} aria-label={l('ملاحظاتك للأسرة', 'Your feedback for the family')} />
        <button type="submit" className="secondary" disabled={act.busy || !fb.trim()}>{l('أرسل', 'Send')}</button>
      </form>
      <Msg error={act.error} ok={act.ok} />
    </li>
  )
}

function AssignForm({ childId, onDone }: { childId: string; onDone: () => void }) {
  const { l } = useI18n()
  const me = useMe()
  const [f, setF] = useState({ title: '', description: '', objective: '', instructions: '', resources: '', due_date: '', completion_criteria: '', parent_instructions: '' })
  const a = useAction()
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })
  return (
    <form className="card form" onSubmit={async (e) => { e.preventDefault(); if (await a.run(() => supabase.from('assignments').insert({ ...f, child_id: childId, professional_id: me.pro!.id, due_date: f.due_date || null }))) onDone() }}>
      <label>{l('العنوان', 'Title')}<input required maxLength={200} value={f.title} onChange={set('title')} /></label>
      <label>{l('الوصف', 'Description')}<textarea maxLength={2000} rows={2} value={f.description} onChange={set('description')} /></label>
      <label>{l('الهدف', 'Objective')}<input maxLength={500} value={f.objective} onChange={set('objective')} /></label>
      <label>{l('التعليمات', 'Instructions')}<textarea maxLength={2000} rows={2} value={f.instructions} onChange={set('instructions')} /></label>
      <label>{l('موارد (روابط أو أسماء أنشطة في أمل)', 'Resources (links or AMAL activity names)')}<input maxLength={1000} value={f.resources} onChange={set('resources')} /></label>
      <label>{l('موعد التسليم', 'Due date')}<input type="date" value={f.due_date} onChange={set('due_date')} /></label>
      <label>{l('معيار الإنجاز', 'Completion criteria')}<input maxLength={500} value={f.completion_criteria} onChange={set('completion_criteria')} /></label>
      <label>{l('تعليمات لولي الأمر', 'Instructions for the parent')}<textarea maxLength={1000} rows={2} value={f.parent_instructions} onChange={set('parent_instructions')} /></label>
      <Msg error={a.error} />
      <div className="form-actions"><button type="submit" className="primary" disabled={a.busy}>{l('أرسل للأسرة', 'Send to family')}</button><button type="button" className="secondary" onClick={onDone}>{l('إلغاء', 'Cancel')}</button></div>
    </form>
  )
}
