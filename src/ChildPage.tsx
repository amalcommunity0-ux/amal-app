import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from './supabase.ts'
import {
  CHILD_COLUMNS, ageInYears, ageInYearsLabel, dayIndex, fmtDate, loadContent, pick, useI18n, useLoad, weekStart,
  type Child, type Content, type PlanItem, type Progress,
} from './lib.ts'
import { useMe } from './me.ts'
import { AREAS, ANSWERS, BADGES, CATEGORIES, INTERESTS, KINDS, NEEDS, NEED_EMOJI, OBS_KINDS, PATHWAYS, PROFESSIONS, QUESTIONS, type Opt } from './data.ts'
import { buildPlan, rewards, scoreAssessment, type Answers } from './plan.ts'
import { Avatar, Empty, FileLink, Loading, Msg, Options, Stars, Tabs, optLabel, uploadOwn, useAction } from './ui.tsx'
import { ChildForm } from './ChildForm.tsx'
import { Board } from './Board.tsx'
import { ToolsSetup } from './Tools.tsx'
import { fitsChild } from './Kids.tsx'

const DAYS: [string, string][] = [['السبت', 'Saturday'], ['الأحد', 'Sunday'], ['الإثنين', 'Monday'], ['الثلاثاء', 'Tuesday'], ['الأربعاء', 'Wednesday'], ['الخميس', 'Thursday'], ['الجمعة', 'Friday']]

export function ChildPage({ id, tab }: { id: string; tab: string }) {
  const { l, lang } = useI18n()
  const me = useMe()
  const child = useLoad<Child>(() => supabase.from('child_profiles').select(CHILD_COLUMNS).eq('id', id).single(), [id])
  if (child.error) return <Msg error={child.error} />
  if (!child.data) return <Loading />
  const c = child.data
  const isParent = c.parent_id === me.id
  const tabs: [string, string][] = [
    ['plan', l('الخطة الأسبوعية', 'Weekly plan')],
    ['library', l('مكتبة التعلم', 'Learning library')],
    ['goals', l('الأهداف', 'Goals')],
    ['questionnaire', l('الاستبيان', 'Questionnaire')],
    ['progress', l('التقدم والملاحظات', 'Progress & notes')],
    ['report', l('التقرير', 'Report')],
    ['board', l('لوحة التواصل', 'Communication board')],
    ...(isParent ? [['tools', l('الأدوات اليومية', 'Daily tools')] as [string, string]] : []),
    ['emergency', l('بطاقة الطوارئ', 'Emergency card')],
    ['access', l('الأذونات والواجبات', 'Access & assignments')],
    ...(isParent ? [['profile', l('الملف والإعدادات', 'Profile & settings')] as [string, string]] : []),
  ]

  return (
    <section>
      <div className="section-head no-print">
        <div className="child-head">
          <Avatar name={c.display_name} big />
          <div>
            <h1>{c.display_name}</h1>
            <p className="muted">{ageInYearsLabel(c.date_of_birth, lang)}{!isParent && ` · ${l('أنت مقدّم رعاية', 'you are a caregiver')}`}</p>
          </div>
        </div>
        <a href={`#/kids/${c.id}`} className="button primary big">▶ {l('افتح وضع الطفل', 'Open kids mode')}</a>
      </div>
      <Tabs tabs={tabs} active={tab} base={`child/${c.id}`} />
      {tab === 'plan' && <PlanTab child={c} />}
      {tab === 'library' && <LibraryTab child={c} />}
      {tab === 'goals' && <GoalsTab child={c} />}
      {tab === 'tools' && isParent && <ToolsSetup child={c} onSaved={child.reload} />}
      {tab === 'questionnaire' && <QuestionnaireTab child={c} />}
      {tab === 'progress' && <ProgressTab child={c} />}
      {tab === 'report' && <ReportTab child={c} />}
      {tab === 'certificate' && <Certificate child={c} />}
      {tab === 'board' && <Board child={c} />}
      {tab === 'emergency' && <EmergencyTab child={c} onSaved={child.reload} />}
      {tab === 'access' && <AccessTab child={c} isParent={isParent} />}
      {tab === 'profile' && isParent && <ChildForm child={c} onSaved={child.reload} />}
    </section>
  )
}

// ---------------------------------------------------------------- weekly plan
export function reasonText(reason: string, lang: 'ar' | 'en') {
  const [kind, key] = reason.split(':')
  const area = optLabel(AREAS, key ?? '', lang)
  const interest = optLabel(INTERESTS, key ?? '', lang)
  const need = optLabel(NEEDS, key ?? '', lang)
  const map: Record<string, [string, string]> = {
    practice: [`لأنك ذكرت أن «${area}» مجال يحتاج تدريباً`, `Because you said “${area}” is an area to practise`],
    interest: [`لأن طفلك يحب ${interest}`, `Because your child enjoys ${interest}`],
    strength: [`لتقوية نقطة قوة: ${area}`, `To build on a strength: ${area}`],
    fits: [`مصمم للأطفال مع: ${need}`, `Designed for children with: ${need}`],
    retry: ['لتجربته مرة أخرى بهدوء بعد محاولة صعبة', 'To try again calmly after a tricky attempt'],
    new: ['نشاط جديد للاستكشاف', 'A new activity to explore'],
    variety: ['للتنويع', 'For variety'],
    parent: ['اختيارك', 'Your choice'],
  }
  const t = map[kind] ?? map.variety
  return lang === 'ar' ? t[0] : t[1]
}

function PlanTab({ child }: { child: Child }) {
  const { l, lang } = useI18n()
  const ws = weekStart()
  const content = useLoad<Content[]>(loadContent, [])
  const assess = useLoad<{ answers: Answers; interests: string[]; pathways: string[] } | null>(
    () => supabase.from('assessments').select('answers, interests, pathways').eq('child_id', child.id).order('created_at', { ascending: false }).limit(1).maybeSingle(), [child.id])
  const progress = useLoad<Progress[]>(() => supabase.from('child_progress').select('*').eq('child_id', child.id), [child.id])
  const plan = useLoad<{ items: PlanItem[] } | null>(() => supabase.from('weekly_plans').select('items').eq('child_id', child.id).eq('week_start', ws).maybeSingle(), [child.id])
  const [items, setItems] = useState<PlanItem[] | null>(null)
  const a = useAction()

  useEffect(() => {
    if (plan.loaded) setItems(plan.data?.items ?? null)
  }, [plan.loaded, plan.data])

  const byId = new Map((content.data ?? []).map((c) => [c.id, c]))
  const playable = (content.data ?? []).filter((c) => c.kind !== 'worksheet')

  async function save(next: PlanItem[]) {
    setItems(next)
    await a.run(() => supabase.from('weekly_plans').upsert({ child_id: child.id, week_start: ws, items: next, updated_at: new Date().toISOString() }))
  }
  function generate() {
    if (!content.data || !progress.data) return
    const profile = assess.data ? scoreAssessment(assess.data.answers) : { practice: [], strengths: [] }
    save(buildPlan({ content: content.data, age: ageInYears(child.date_of_birth), level: child.settings.level ?? 1, profile, interests: assess.data?.interests ?? [], progress: progress.data, seed: ws,
      needs: [...new Set([...(child.settings.needs ?? []), ...(assess.data?.pathways ?? [])])] }))
  }
  const update = (i: number, patch: Partial<PlanItem>) => items && save(items.map((it, k) => (k === i ? { ...it, ...patch } : it)))

  if (!plan.loaded || !content.data || !assess.loaded || !progress.data) return <Loading />
  return (
    <div>
      <p className="msg info">
        {l('هذه اقتراحات تعليمية وليست علاجاً. راجعها وعدّلها ووافق على ما يناسب طفلك؛ وضع الطفل يعرض الأنشطة الموافق عليها فقط.',
          "These are educational suggestions, not treatment. Review, change and approve what suits your child; kids mode only shows approved activities.")}
      </p>
      {!assess.data && <p className="msg warn">{l('أجب عن الاستبيان أولاً لتصبح الخطة مخصصة أكثر. ', 'Answer the questionnaire first for a more personal plan. ')}<a href={`#/child/${child.id}/questionnaire`}>{l('ابدأ الاستبيان', 'Start the questionnaire')}</a></p>}
      <Msg error={a.error} />
      <div className="form-actions">
        <button type="button" className="primary" onClick={generate} disabled={a.busy}>
          {items ? l('أنشئ خطة جديدة لهذا الأسبوع', 'Make a new plan for this week') : l('أنشئ خطة هذا الأسبوع', "Create this week's plan")}
        </button>
        {items && <button type="button" className="secondary" onClick={() => save(items.map((i) => ({ ...i, approved: true })))}>✔ {l('وافق على الكل', 'Approve all')}</button>}
      </div>
      {!items ? <Empty>{l('لا توجد خطة لهذا الأسبوع بعد.', 'No plan for this week yet.')}</Empty> : (
        <div className="week-grid">
          {DAYS.map(([ar, en], day) => (
            <section key={day} className={`card day${day === dayIndex() ? ' today' : ''}`}>
              <h3>{l(ar, en)}{day === dayIndex() && <span className="badge ok">{l('اليوم', 'Today')}</span>}</h3>
              <ul className="plain">
                {items.map((it, i) => it.day !== day ? null : (
                  <li key={i} className={`plan-item${it.approved ? ' approved' : ''}`}>
                    <div>
                      <strong>{byId.get(it.content_id)?.emoji} {byId.get(it.content_id) ? pick(lang, byId.get(it.content_id)!.title_ar, byId.get(it.content_id)!.title_en) : it.content_id}</strong>
                      <p className="reason">💡 {reasonText(it.reason, lang)}</p>
                    </div>
                    <div className="row-actions">
                      <label className="check small"><input type="checkbox" checked={it.approved} onChange={(e) => update(i, { approved: e.target.checked })} /> {l('موافق', 'Approved')}</label>
                      <select aria-label={l('استبدل النشاط', 'Swap activity')} value="" onChange={(e) => e.target.value && update(i, { content_id: e.target.value, reason: 'parent', approved: true })}>
                        <option value="">🔄 {l('استبدل', 'Swap')}</option>
                        {playable.map((c) => <option key={c.id} value={c.id}>{pick(lang, c.title_ar, c.title_en)}</option>)}
                      </select>
                      <button type="button" className="link" onClick={() => save(items.filter((_, k) => k !== i))} aria-label={l('احذف من الخطة', 'Remove from plan')}>✖</button>
                    </div>
                  </li>
                ))}
              </ul>
              <select aria-label={l('أضف نشاطاً لهذا اليوم', 'Add an activity to this day')} value="" onChange={(e) => e.target.value && save([...items, { day, content_id: e.target.value, reason: 'parent', approved: true }])}>
                <option value="">+ {l('أضف نشاطاً', 'Add activity')}</option>
                {playable.map((c) => <option key={c.id} value={c.id}>{pick(lang, c.title_ar, c.title_en)}</option>)}
              </select>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}

// ---------------------------------------------------------------- questionnaire
type Assessment = { id: string; answers: Answers; pathways: string[]; interests: string[]; created_at: string }

function QuestionnaireTab({ child }: { child: Child }) {
  const { l, lang } = useI18n()
  const list = useLoad<Assessment[]>(() => supabase.from('assessments').select('*').eq('child_id', child.id).order('created_at', { ascending: false }), [child.id])
  const [open, setOpen] = useState(false)
  const latest = list.data?.[0]

  if (open) return <QuestionnaireForm child={child} onDone={() => { setOpen(false); list.reload() }} />
  return (
    <div>
      <p className="msg info">{l('هذا استبيان للاحتياجات التعليمية وليس اختباراً طبياً. لا يعطي تشخيصاً ولا درجة شدة. إذا كان لديك قلق بشأن النمو، استشر طبيب أطفال أو متخصصاً.',
        "This is an educational needs questionnaire, not a medical test. It gives no diagnosis and no severity score. If you're worried about development, talk to a pediatrician or specialist.")} <a href="#/pros">{l('دليل المتخصصين', 'Professional directory')}</a></p>
      <button type="button" className="primary" onClick={() => setOpen(true)}>{latest ? l('أجب عن الاستبيان مرة أخرى', 'Answer the questionnaire again') : l('ابدأ الاستبيان (5 دقائق)', 'Start the questionnaire (5 minutes)')}</button>
      <Msg error={list.error} />
      {latest && <Result a={latest} childId={child.id} />}
      {(list.data?.length ?? 0) > 1 && (
        <>
          <h3>{l('السجل السابق', 'History')}</h3>
          <ul className="plain">
            {list.data!.slice(1).map((a) => {
              const p = scoreAssessment(a.answers)
              return <li key={a.id}>{fmtDate(a.created_at, lang)}: {l('للتدريب', 'practise')} {p.practice.map((x) => optLabel(AREAS, x, lang)).join('، ') || '—'}</li>
            })}
          </ul>
        </>
      )}
    </div>
  )
}

function Result({ a, childId }: { a: Assessment; childId: string }) {
  const { l, lang } = useI18n()
  const p = scoreAssessment(a.answers)
  return (
    <div className="card result">
      <h3>{l('نتيجة آخر استبيان', 'Latest questionnaire')} · {fmtDate(a.created_at, lang)}</h3>
      <p><strong>🌱 {l('مجالات نتدرب عليها:', 'Areas to practise:')}</strong></p>
      <ul className="chips">{p.practice.length ? p.practice.map((x) => <li key={x}>{optLabel(AREAS, x, lang)}</li>) : <li>—</li>}</ul>
      <p><strong>💪 {l('نقاط قوة:', 'Strengths:')}</strong></p>
      <ul className="chips green">{p.strengths.length ? p.strengths.map((x) => <li key={x}>{optLabel(AREAS, x, lang)}</li>) : <li>—</li>}</ul>
      {a.interests.length > 0 && <p>{l('الاهتمامات: ', 'Interests: ')}{a.interests.map((x) => optLabel(INTERESTS, x, lang)).join(' · ')}</p>}
      <a href={`#/child/${childId}/plan`} className="button primary">{l('اعرض الخطة الأسبوعية', 'See the weekly plan')}</a>
    </div>
  )
}

function QuestionnaireForm({ child, onDone }: { child: Child; onDone: () => void }) {
  const { l, lang } = useI18n()
  const [pathways, setPathways] = useState<string[]>([])
  const [interests, setInterests] = useState<string[]>([])
  const [answers, setAnswers] = useState<Answers>({})
  const a = useAction()
  const toggle = (arr: string[], set: (v: string[]) => void, k: string) => set(arr.includes(k) ? arr.filter((x) => x !== k) : [...arr, k])
  const qs = QUESTIONS.filter((q) => !q.pathway || pathways.includes(q.pathway))

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (await a.run(() => supabase.from('assessments').insert({ child_id: child.id, answers, pathways, interests }))) onDone()
  }

  return (
    <form className="card form" onSubmit={submit}>
      <h2>{l(`استبيان الاحتياجات التعليمية لـ ${child.display_name}`, `Learning needs questionnaire for ${child.display_name}`)}</h2>
      <p className="muted">{l('اختر ما يصف طفلك في الأسابيع الأخيرة. لا توجد إجابة صحيحة أو خاطئة، ويمكنك ترك أي سؤال.', 'Pick what describes your child in recent weeks. There are no right or wrong answers, and you can skip any question.')}</p>

      <fieldset>
        <legend>{l('أسئلة إضافية مخصصة (اختياري)', 'Extra tailored questions (optional)')}</legend>
        <p className="muted small">{l('إذا أحببت، اختر احتياج دعم لنضيف أسئلة تناسبه. هذا لا يغيّر طريقة رؤيتنا لطفلك ولا يُعرض لأحد.', "If you like, choose a support need and we'll add questions that fit it. It doesn't define your child and is never shown to anyone.")}</p>
        {PATHWAYS.map(([k, ar, en]) => <label key={k} className="check"><input type="checkbox" checked={pathways.includes(k)} onChange={() => toggle(pathways, setPathways, k)} /> {l(ar, en)}</label>)}
      </fieldset>

      <fieldset>
        <legend>{l('ماذا يحب طفلك؟', 'What does your child enjoy?')}</legend>
        <div className="chip-checks">
          {INTERESTS.map(([k, ar, en]) => <label key={k} className="check chip"><input type="checkbox" checked={interests.includes(k)} onChange={() => toggle(interests, setInterests, k)} /> {l(ar, en)}</label>)}
        </div>
      </fieldset>

      {AREAS.map(([area, ar, en]) => {
        const aq = qs.filter((q) => q.area === area)
        return (
          <fieldset key={area} className="area">
            <legend>{l(ar, en)}</legend>
            {aq.map((q) => (
              <div key={q.id} className="question" role="radiogroup" aria-label={pick(lang, q.ar, q.en)}>
                <p>{pick(lang, q.ar, q.en)}</p>
                <div className="answers">
                  {ANSWERS.map(([k, aar, aen]) => (
                    <label key={k} className={`answer${answers[q.id] === k ? ' on' : ''}`}>
                      <input type="radio" name={q.id} value={k} checked={answers[q.id] === k} onChange={() => setAnswers({ ...answers, [q.id]: k })} />
                      {l(aar, aen)}
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </fieldset>
        )
      })}
      <Msg error={a.error} />
      <div className="form-actions">
        <button type="submit" className="primary" disabled={a.busy || Object.keys(answers).length === 0}>{a.busy ? l('جارٍ الحفظ…', 'Saving…') : l('احفظ الإجابات', 'Save answers')}</button>
        <button type="button" className="secondary" onClick={onDone}>{l('إلغاء', 'Cancel')}</button>
      </div>
    </form>
  )
}

// ---------------------------------------------------------------- progress, rewards, observations
type Obs = { id: number; kind: string; note: string; created_at: string }

function useChildData(child: Child) {
  const content = useLoad<Content[]>(loadContent, [])
  const progress = useLoad<Progress[]>(() => supabase.from('child_progress').select('*').eq('child_id', child.id).order('completed_at', { ascending: false }), [child.id])
  const obs = useLoad<Obs[]>(() => supabase.from('parent_observations').select('*').eq('child_id', child.id).order('created_at', { ascending: false }), [child.id])
  return { content, progress, obs }
}

function ProgressTab({ child }: { child: Child }) {
  const { l, lang } = useI18n()
  const { content, progress, obs } = useChildData(child)
  const [kind, setKind] = useState('enjoyed')
  const [note, setNote] = useState('')
  const a = useAction()
  if (!content.data || !progress.data) return <Loading />
  const byId = new Map(content.data.map((c) => [c.id, c]))
  const r = rewards(progress.data, content.data)
  const perCat = CATEGORIES.map(([k, ar, en]) => [l(ar, en), progress.data!.filter((p) => byId.get(p.content_id)?.category === k).length] as const)
  const max = Math.max(1, ...perCat.map((x) => x[1]))

  async function addObs(e: FormEvent) {
    e.preventDefault()
    if (await a.run(() => supabase.from('parent_observations').insert({ child_id: child.id, kind, note }), l('تمت إضافة الملاحظة.', 'Note added.'))) {
      setNote('')
      obs.reload()
    }
  }

  return (
    <div>
      <div className="stats">
        <div className="stat"><strong>{r.stars}</strong><span>⭐ {l('نجوم', 'stars')}</span></div>
        <div className="stat"><strong>{r.points}</strong><span>🎯 {l('نقاط', 'points')}</span></div>
        <div className="stat"><strong>{progress.data.length}</strong><span>✅ {l('أنشطة', 'activities')}</span></div>
        <div className="stat"><strong>{r.minutes}</strong><span>⏱️ {l('دقائق تعلّم', 'minutes learning')}</span></div>
        <div className="stat"><strong>{r.streak}</strong><span>🔥 {l('أيام متتالية', 'day streak')}</span></div>
      </div>

      <h3>{l('بطاقات الإنجاز', 'Achievement cards')}</h3>
      <ul className="badges">
        {BADGES.map((b) => (
          <li key={b.id} className={r.badges.includes(b.id) ? 'earned' : 'locked'}>
            <span className="big-emoji" aria-hidden="true">{b.emoji}</span>
            <span>{l(b.ar, b.en)}</span>
            {!r.badges.includes(b.id) && <span className="sr-only">{l('لم يُفتح بعد', 'not earned yet')}</span>}
          </li>
        ))}
      </ul>
      {r.badges.length > 0 && <a href={`#/child/${child.id}/certificate`} className="button secondary">🏆 {l('اطبع شهادة تقدير', 'Print a certificate')}</a>}

      <div className="grid2">
        <section className="card">
          <h3>{l('حسب المجال', 'By area')}</h3>
          <ul className="bars">
            {perCat.map(([name, n]) => <li key={name}><span>{name}</span><span className="bar" style={{ ['--w' as string]: `${(n / max) * 100}%` }} /><span>{n}</span></li>)}
          </ul>
        </section>
        <section className="card">
          <h3>🎯 {l('أهداف طفلك', "Your child's goals")}</h3>
          <p>{child.goals || <span className="muted">{l('لم تُكتب أهداف بعد. أضفها من «الملف والإعدادات».', 'No goals written yet. Add them under “Profile & settings”.')}</span>}</p>
        </section>
      </div>

      <h3>{l('آخر الأنشطة', 'Recent activities')}</h3>
      {progress.data.length === 0 ? <Empty>{l('لم يلعب طفلك أي نشاط بعد. افتح وضع الطفل لتبدأ.', 'No activities yet. Open kids mode to start.')}</Empty> : (
        <table className="table">
          <thead><tr><th>{l('النشاط', 'Activity')}</th><th>{l('التاريخ', 'Date')}</th><th>{l('النجوم', 'Stars')}</th><th>{l('الوقت', 'Time')}</th></tr></thead>
          <tbody>
            {progress.data.slice(0, 20).map((p, i) => {
              const c = byId.get(p.content_id)
              return <tr key={p.id ?? i}><td>{c?.emoji} {c ? pick(lang, c.title_ar, c.title_en) : p.content_id}</td><td>{fmtDate(p.completed_at, lang, true)}</td><td><Stars n={p.stars} /></td><td>{Math.max(1, Math.round(p.seconds / 60))} {l('د', 'min')}</td></tr>
            })}
          </tbody>
        </table>
      )}

      <h3>📝 {l('ملاحظات ولي الأمر', 'Parent observations')}</h3>
      <form className="card inline-form" onSubmit={addObs}>
        <select value={kind} onChange={(e) => setKind(e.target.value)} aria-label={l('نوع الملاحظة', 'Type of note')}><Options opts={OBS_KINDS} /></select>
        <textarea required maxLength={2000} rows={2} value={note} onChange={(e) => setNote(e.target.value)} aria-label={l('الملاحظة', 'Note')}
          placeholder={l('مثلاً: استمتع بلعبة الذاكرة اليوم وقالها بكلمة جديدة!', 'For example: loved the memory game today and said a new word!')} />
        <button type="submit" className="primary" disabled={a.busy}>{l('أضف', 'Add')}</button>
        <Msg error={a.error} ok={a.ok} />
      </form>
      <ul className="plain notes">
        {(obs.data ?? []).map((o) => (
          <li key={o.id} className="card note">
            <span className="badge">{optLabel(OBS_KINDS, o.kind, lang)}</span> <span className="muted">{fmtDate(o.created_at, lang, true)}</span>
            <p>{o.note}</p>
            <button type="button" className="link" onClick={async () => { if (window.confirm(l('حذف الملاحظة؟', 'Delete this note?'))) { await supabase.from('parent_observations').delete().eq('id', o.id); obs.reload() } }}>{l('حذف', 'Delete')}</button>
          </li>
        ))}
      </ul>
    </div>
  )
}

function ReportTab({ child }: { child: Child }) {
  const { l, lang } = useI18n()
  const { content, progress, obs } = useChildData(child)
  const plan = useLoad<{ items: PlanItem[] } | null>(() => supabase.from('weekly_plans').select('items').eq('child_id', child.id).eq('week_start', weekStart()).maybeSingle(), [child.id])
  const asg = useLoad<{ id: string; title: string; completed_at: string | null; feedback: string; professionals: { full_name: string } | null }[]>(
    () => supabase.from('assignments').select('id, title, completed_at, feedback, professionals(full_name)').eq('child_id', child.id), [child.id])
  if (!content.data || !progress.data || !obs.data) return <Loading />
  const since = Date.now() - 30 * 864e5
  const recent = progress.data.filter((p) => new Date(p.completed_at).getTime() > since)
  const byId = new Map(content.data.map((c) => [c.id, c]))
  const r = rewards(recent, content.data)
  const title = (id: string) => (byId.get(id) ? pick(lang, byId.get(id)!.title_ar, byId.get(id)!.title_en) : id)

  return (
    <article className="report card">
      <div className="no-print form-actions">
        <button type="button" className="primary" onClick={() => window.print()}>🖨️ {l('اطبع أو احفظ PDF', 'Print or save as PDF')}</button>
        <span className="muted">{l('اختر «حفظ كـ PDF» في نافذة الطباعة.', 'Choose “Save as PDF” in the print window.')}</span>
      </div>
      <header className="report-head">
        <img src="/amal-logo.jpg" alt="Amal" width="120" height="72" className="logo-img" />
        <div>
          <h2>{l('تقرير التقدم', 'Progress report')}: {child.display_name}</h2>
          <p className="muted">{ageInYearsLabel(child.date_of_birth, lang)} · {l('آخر 30 يوماً حتى', 'Last 30 days to')} {fmtDate(new Date().toISOString(), lang)}</p>
        </div>
      </header>
      <p className="msg info">{l('يعرض هذا التقرير النشاط المسجّل على منصة أمل فقط. هو ليس تقييماً سريرياً للنمو ولا يغني عن تقييم المتخصص.',
        'This report shows activity recorded on the AMAL platform only. It is not a clinical assessment of development and does not replace a professional evaluation.')}</p>
      <h3>{l('ملخص النشاط على المنصة', 'Platform activity summary')}</h3>
      <p>{l(`${recent.length} نشاطاً · ${r.stars} نجمة · ${r.minutes} دقيقة`, `${recent.length} activities · ${r.stars} stars · ${r.minutes} minutes`)}</p>
      <ul>{CATEGORIES.map(([k, ar, en]) => <li key={k}>{l(ar, en)}: {recent.filter((p) => byId.get(p.content_id)?.category === k).length}</li>)}</ul>
      <h3>{l('الأهداف التعليمية', 'Learning goals')}</h3>
      <p>{child.goals || '—'}</p>
      <h3>{l('ملاحظات ولي الأمر', 'Parent observations')}</h3>
      <ul>{obs.data.filter((o) => new Date(o.created_at).getTime() > since).map((o) => <li key={o.id}>{fmtDate(o.created_at, lang)} · {optLabel(OBS_KINDS, o.kind, lang)}: {o.note}</li>)}</ul>
      <h3>{l('واجبات وملاحظات المتخصصين (بإذنك)', 'Professional assignments and feedback (with your permission)')}</h3>
      {(asg.data ?? []).length === 0 ? <p>—</p> : <ul>{asg.data!.map((x) => <li key={x.id}>{x.title} ({x.professionals?.full_name}) · {x.completed_at ? l('تم', 'done') : l('لم يكتمل', 'not done')}{x.feedback && ` · ${l('ملاحظة:', 'Feedback:')} ${x.feedback}`}</li>)}</ul>}
      <h3>{l('الأنشطة المقترحة القادمة', 'Recommended next activities')}</h3>
      <ul>{[...new Set((plan.data?.items ?? []).filter((i) => i.day >= dayIndex()).map((i) => i.content_id))].slice(0, 6).map((id) => <li key={id}>{title(id)}</li>)}</ul>
    </article>
  )
}

function Certificate({ child }: { child: Child }) {
  const { l } = useI18n()
  const { content, progress } = useChildData(child)
  if (!content.data || !progress.data) return <Loading />
  const r = rewards(progress.data, content.data)
  return (
    <div>
      <button type="button" className="primary no-print" onClick={() => window.print()}>🖨️ {l('اطبع الشهادة', 'Print certificate')}</button>
      <article className="certificate">
        <img src="/amal-logo.jpg" alt="Amal" width="200" height="121" />
        <h2>{l('شهادة تقدير', 'Certificate of achievement')}</h2>
        <p className="cert-name">{child.display_name}</p>
        <p>{l('شكراً على مجهودك الرائع ومحاولاتك الجميلة!', 'Thank you for your wonderful effort and brave tries!')}</p>
        <p className="cert-badges">{BADGES.filter((b) => r.badges.includes(b.id)).map((b) => `${b.emoji} ${l(b.ar, b.en)}`).join('   ')}</p>
        <p>⭐ {r.stars}</p>
      </article>
    </div>
  )
}

// ---------------------------------------------------------------- private emergency card
function EmergencyTab({ child, onSaved }: { child: Child; onSaved: () => void }) {
  const { l } = useI18n()
  const [text, setText] = useState(child.emergency_info ?? '')
  const a = useAction()
  return (
    <div className="grid2">
      <form className="card no-print" onSubmit={async (e) => { e.preventDefault(); if (await a.run(() => supabase.from('child_profiles').update({ emergency_info: text.trim() || null }).eq('id', child.id), l('تم الحفظ.', 'Saved.'))) onSaved() }}>
        <h2>🆘 {l('بطاقة معلومات الطوارئ', 'Emergency information card')}</h2>
        <p className="muted">{l('اختيارية وخاصة: لا يراها إلا أنت ومن تسمح له. اطبعها واحتفظ بها مع طفلك.', 'Optional and private: only you and people you allow can see it. Print it and keep it with your child.')}</p>
        <textarea rows={8} maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} aria-label={l('معلومات الطوارئ', 'Emergency information')}
          placeholder={l('مثلاً: يتواصل بالإشارة والصور · يهدأ بالكلام الهادئ وتجنب اللمس المفاجئ · حساسية من… · رقم ولي الأمر…', 'For example: communicates with signs and pictures · calms with a quiet voice, avoid sudden touch · allergic to… · parent phone…')} />
        <Msg error={a.error} ok={a.ok} />
        <button type="submit" className="primary" disabled={a.busy}>{l('حفظ', 'Save')}</button>
      </form>
      <article className="card emergency-card">
        <h2>🆘 {child.display_name}</h2>
        <p className="pre">{text || l('لم تُكتب معلومات بعد.', 'No information yet.')}</p>
        <button type="button" className="secondary no-print" onClick={() => window.print()}>🖨️ {l('اطبع البطاقة', 'Print card')}</button>
      </article>
    </div>
  )
}

// ---------------------------------------------------------------- caregivers, professional access, assignments, consent history
type Grant = { professional_id: string; created_at: string; professionals: { full_name: string; profession: string } | null }
type Assignment = {
  id: string; title: string; description: string; objective: string; instructions: string; resources: string; due_date: string | null
  completion_criteria: string; parent_instructions: string; completed_at: string | null; parent_note: string; feedback: string
  evidence_path: string | null; professionals: { full_name: string } | null
}

function AccessTab({ child, isParent }: { child: Child; isParent: boolean }) {
  const { l, lang } = useI18n()
  const guardians = useLoad<{ user_id: string }[]>(() => supabase.from('child_guardians').select('user_id').eq('child_id', child.id), [child.id])
  const ids = (guardians.data ?? []).map((g) => g.user_id).join(',')
  const names = useLoad<{ id: string; display_name: string }[]>(() => supabase.from('profiles').select('id, display_name').in('id', ids ? ids.split(',') : []), [ids])
  const invites = useLoad<{ code: string; expires_at: string; used_at: string | null }[]>(() => supabase.from('child_invites').select('code, expires_at, used_at').eq('child_id', child.id), [child.id])
  const grants = useLoad<Grant[]>(() => supabase.from('child_access_grants').select('professional_id, created_at, professionals(full_name, profession)').eq('child_id', child.id), [child.id])
  const pros = useLoad<{ id: string; full_name: string; profession: string }[]>(() => supabase.from('professionals').select('id, full_name, profession').eq('status', 'verified').order('full_name'), [])
  const asg = useLoad<Assignment[]>(() => supabase.from('assignments').select('*, professionals(full_name)').eq('child_id', child.id).order('created_at', { ascending: false }), [child.id])
  const history = useLoad<{ id: number; action: string; created_at: string }[]>(() => supabase.from('audit_logs').select('id, action, created_at').eq('target_id', child.id).order('created_at', { ascending: false }).limit(20), [child.id])
  const [pick_, setPick] = useState('')
  const a = useAction()
  const nameOf = (id: string) => names.data?.find((n) => n.id === id)?.display_name || l('مقدّم رعاية', 'Caregiver')
  const actionLabel: Record<string, [string, string]> = {
    'consent:invite_caregiver': ['أنشأت رمز دعوة لمقدّم رعاية', 'Created a caregiver invite code'],
    'consent:caregiver_joined': ['انضم مقدّم رعاية', 'A caregiver joined'],
    'consent:grant_professional': ['سمحت لمتخصص بالاطلاع', 'Gave a professional access'],
    'consent:revoke_professional': ['ألغيت إذن متخصص', "Revoked a professional's access"],
  }

  return (
    <div className="grid2">
      {isParent && (
        <section className="card">
          <h2>👪 {l('مقدّمو الرعاية', 'Caregivers')}</h2>
          <p className="muted">{l('ادعُ جدّة أو مربية أو قريباً بدون بريد إلكتروني: أنشئ رمزاً وأعطه له؛ يدخله من صفحة «حسابي».', 'Invite a grandparent, nanny or relative without email: create a code and give it to them; they enter it on their “My account” page.')}</p>
          <ul className="plain">
            {(guardians.data ?? []).map((g) => (
              <li key={g.user_id} className="row">
                {nameOf(g.user_id)}
                <button type="button" className="link" onClick={async () => { if (window.confirm(l('إلغاء وصول مقدّم الرعاية؟', "Remove this caregiver's access?"))) { await supabase.from('child_guardians').delete().eq('child_id', child.id).eq('user_id', g.user_id); guardians.reload() } }}>{l('إزالة', 'Remove')}</button>
              </li>
            ))}
          </ul>
          <button type="button" className="secondary" disabled={a.busy} onClick={async () => { await a.run(() => supabase.rpc('create_child_invite', { p_child: child.id })); invites.reload() }}>+ {l('أنشئ رمز دعوة', 'Create invite code')}</button>
          <ul className="plain">
            {(invites.data ?? []).filter((i) => !i.used_at && new Date(i.expires_at) > new Date()).map((i) => (
              <li key={i.code} className="row"><code className="code">{i.code}</code> <span className="muted">{l('صالح حتى', 'valid until')} {fmtDate(i.expires_at, lang)}</span>
                <button type="button" className="link" onClick={async () => { await supabase.from('child_invites').delete().eq('code', i.code); invites.reload() }}>{l('إلغاء', 'Cancel')}</button></li>
            ))}
          </ul>
        </section>
      )}

      {isParent && (
        <section className="card">
          <h2>🩺 {l('متخصصون لهم إذن', 'Professionals with access')}</h2>
          <p className="muted">{l('المتخصص يرى ملف الطفل وتقدمه فقط بعد إذنك، ويمكنك الإلغاء في أي وقت.', "A professional only sees your child's profile and progress after you allow it, and you can revoke it any time.")}</p>
          <ul className="plain">
            {(grants.data ?? []).map((g) => (
              <li key={g.professional_id} className="row">
                {g.professionals?.full_name} <span className="muted">({optLabel(PROFESSIONS, g.professionals?.profession ?? '', lang)})</span>
                <button type="button" className="link" onClick={async () => { await supabase.from('child_access_grants').delete().eq('child_id', child.id).eq('professional_id', g.professional_id); grants.reload(); history.reload() }}>{l('إلغاء الإذن', 'Revoke')}</button>
              </li>
            ))}
          </ul>
          <div className="inline-form">
            <select value={pick_} onChange={(e) => setPick(e.target.value)} aria-label={l('اختر متخصصاً موثّقاً', 'Choose a verified professional')}>
              <option value="">{l('اختر متخصصاً موثّقاً…', 'Choose a verified professional…')}</option>
              {(pros.data ?? []).map((p) => <option key={p.id} value={p.id}>{p.full_name} · {optLabel(PROFESSIONS, p.profession, lang)}</option>)}
            </select>
            <button type="button" className="secondary" disabled={!pick_ || a.busy} onClick={async () => { if (await a.run(() => supabase.from('child_access_grants').insert({ child_id: child.id, professional_id: pick_ }))) { setPick(''); grants.reload(); history.reload() } }}>{l('اسمح بالاطلاع', 'Allow access')}</button>
          </div>
          {(pros.data ?? []).length === 0 && <p className="muted small">{l('لا يوجد متخصصون موثّقون بعد.', 'No verified professionals yet.')}</p>}
        </section>
      )}
      <Msg error={a.error} />

      <section className="card span2">
        <h2>📋 {l('واجبات من المتخصصين', 'Assignments from professionals')}</h2>
        {(asg.data ?? []).length === 0 ? <p className="muted">{l('لا توجد واجبات.', 'No assignments.')}</p> : asg.data!.map((x) => <AssignmentCard key={x.id} a={x} onChange={asg.reload} />)}
      </section>

      {isParent && (
        <section className="card span2">
          <h2>🧾 {l('سجل الموافقات', 'Consent history')}</h2>
          <ul className="plain">
            <li>{l('وافقت على حفظ ملف الطفل عند إنشائه.', 'You consented to storing this profile when you created it.')}</li>
            {(history.data ?? []).map((h) => <li key={h.id}>{fmtDate(h.created_at, lang, true)} · {actionLabel[h.action] ? l(...actionLabel[h.action]) : h.action}</li>)}
          </ul>
        </section>
      )}
    </div>
  )
}

function AssignmentCard({ a, onChange }: { a: Assignment; onChange: () => void }) {
  const { l, lang } = useI18n()
  const me = useMe()
  const [note, setNote] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const act = useAction()
  const field = (label: string, v: string | null) => v ? <p><strong>{label}:</strong> {v}</p> : null
  const done = () => act.run(async () => {
    let p_evidence: string | null = null
    if (file) {
      if (file.size > 20 * 1024 * 1024) return { error: { message: l('الحد الأقصى 20 ميجابايت.', 'Maximum size is 20 MB.') } }
      const up = await uploadOwn('evidence', me.id, file)
      if (up.error) return up
      p_evidence = up.path
    }
    return supabase.rpc('complete_assignment', { p_id: a.id, p_note: note, p_evidence })
  })
  return (
    <article className="assignment">
      <h3>{a.title} <span className="muted small">· {a.professionals?.full_name}</span> {a.completed_at ? <span className="badge ok">{l('تم', 'Done')}</span> : null}</h3>
      {field(l('الوصف', 'Description'), a.description)}
      {field(l('الهدف', 'Objective'), a.objective)}
      {field(l('التعليمات', 'Instructions'), a.instructions)}
      {field(l('موارد', 'Resources'), a.resources)}
      {field(l('موعد التسليم', 'Due'), a.due_date && fmtDate(a.due_date, lang))}
      {field(l('معيار الإنجاز', 'Done when'), a.completion_criteria)}
      {field(l('تعليمات لولي الأمر', 'For the parent'), a.parent_instructions)}
      {a.completed_at && field(l('ملاحظتك', 'Your note'), a.parent_note)}
      {a.evidence_path && <FileLink bucket="evidence" path={a.evidence_path}>📎 {l('الملف المرفق', 'Attached file')}</FileLink>}
      {a.feedback && <p className="msg ok">💬 {a.feedback}</p>}
      {!a.completed_at && (
        <form className="inline-form" onSubmit={async (e) => { e.preventDefault(); if (await done()) onChange() }}>
          <textarea rows={2} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} aria-label={l('ملاحظة أو سؤال للمتخصص', 'A note or question for the professional')} placeholder={l('ملاحظة أو سؤال للمتخصص (اختياري)', 'A note or question for the professional (optional)')} />
          <label className="small">📷 {l('صورة أو فيديو قصير (اختياري، يراه المتخصص فقط)', 'Photo or short video (optional, only the professional sees it)')}
            <input type="file" accept="image/*,video/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></label>
          <button type="submit" className="primary" disabled={act.busy}>✔ {l('تم الإنجاز', 'Mark as done')}</button>
          <Msg error={act.error} />
        </form>
      )}
    </article>
  )
}

export type { Opt }

// ---------------------------------------------------------------- learning library: browse everything, filter by need, age and type
function LibraryTab({ child }: { child: Child }) {
  const { l, lang } = useI18n()
  const content = useLoad<Content[]>(loadContent, [])
  const ws = weekStart()
  const [need, setNeed] = useState(child.settings.needs?.[0] ?? '')
  const [kind, setKind] = useState('')
  const [cat, setCat] = useState('')
  const [ageFit, setAgeFit] = useState(true)
  const [q, setQ] = useState('')
  const [open, setOpen] = useState<string | null>(null)
  const a = useAction()
  if (content.error) return <Msg error={content.error} />
  if (!content.data) return <Loading />
  const age = ageInYears(child.date_of_birth)
  const list = content.data.filter((x) =>
    (!need || (x.needs ?? []).includes(need)) && (!kind || x.kind === kind) && (!cat || x.category === cat) &&
    (!ageFit || fitsChild(x, age, [])) && (!q || `${x.title_ar} ${x.title_en}`.toLowerCase().includes(q.toLowerCase())))

  async function addToPlan(id: string, day: number) {
    const cur = await supabase.from('weekly_plans').select('items').eq('child_id', child.id).eq('week_start', ws).maybeSingle()
    if (cur.error) return a.setError(cur.error)
    const items = [...((cur.data?.items as PlanItem[] | undefined) ?? []), { day, content_id: id, reason: 'parent', approved: true }]
    await a.run(() => supabase.from('weekly_plans').upsert({ child_id: child.id, week_start: ws, items, updated_at: new Date().toISOString() }), l('أضيف إلى الخطة.', 'Added to the plan.'))
  }

  return (
    <div>
      <p className="muted">{l(`${content.data.length} نشاطاً أصلياً من أمل: فيديوهات تعليمية وألعاب وألغاز وقصص وأغانٍ ودروس، لكل منها عمر ومستوى ومهارات.`, `${content.data.length} original AMAL activities: learning videos, games, puzzles, stories, songs and lessons, each with an age range, level and skills.`)}</p>
      <div className="need-chips" role="group" aria-label={l('الاحتياج', 'Need')}>
        <button type="button" className={need === '' ? 'on' : ''} aria-pressed={need === ''} onClick={() => setNeed('')}>{l('الكل', 'All')}</button>
        {NEEDS.map(([k, ar, en]) => <button key={k} type="button" className={need === k ? 'on' : ''} aria-pressed={need === k} onClick={() => setNeed(k)}>{NEED_EMOJI[k]} {l(ar, en)}</button>)}
      </div>
      <div className="filters">
        <input type="search" placeholder={l('ابحث…', 'Search…')} value={q} onChange={(e) => setQ(e.target.value)} aria-label={l('بحث', 'Search')} />
        <select value={kind} onChange={(e) => setKind(e.target.value)} aria-label={l('النوع', 'Type')}><option value="">{l('كل الأنواع', 'All types')}</option><Options opts={KINDS} /></select>
        <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label={l('المجال', 'Area')}><option value="">{l('كل المجالات', 'All areas')}</option><Options opts={CATEGORIES} /></select>
        <label className="check"><input type="checkbox" checked={ageFit} onChange={(e) => setAgeFit(e.target.checked)} /> {l(`مناسب لعمر ${age}`, `Suits age ${age}`)}</label>
      </div>
      <Msg error={a.error} ok={a.ok} />
      {list.length === 0 ? <Empty>{l('لا توجد نتائج. غيّر الفلاتر.', 'No results. Try other filters.')}</Empty> : (
        <ul className="library">
          {list.map((x) => (
            <li key={x.id} className="card lib-card">
              <button type="button" className="lib-head" onClick={() => setOpen(open === x.id ? null : x.id)} aria-expanded={open === x.id}>
                <span className="big-emoji" aria-hidden="true">{x.emoji}</span>
                <span><strong>{pick(lang, x.title_ar, x.title_en)}</strong><small className="muted"> {optLabel(KINDS, x.kind, lang)} · {l('عمر', 'Ages')} {x.min_age}-{x.max_age} · {'⭐'.repeat(x.difficulty)}</small></span>
              </button>
              <p className="tags">{(x.needs ?? []).map((n) => <span key={n} className="badge">{NEED_EMOJI[n]} {optLabel(NEEDS, n, lang).split(' (')[0]}</span>)}</p>
              {open === x.id && (
                <div className="lib-more">
                  <p>{pick(lang, x.objective_ar, x.objective_en)}</p>
                  <p className="muted small">{l('المهارات:', 'Skills:')} {x.skills.map((k) => optLabel(AREAS, k, lang) || k).join('، ')} · {x.duration_min} {l('دقائق', 'min')}</p>
                </div>
              )}
              <div className="row-actions">
                <a href={`#/kids/${child.id}/${x.id}`} className="button secondary small">▶ {l('جرّب', 'Try')}</a>
                <select aria-label={l('أضف للخطة', 'Add to plan')} value="" disabled={a.busy} onChange={(e) => e.target.value !== '' && addToPlan(x.id, Number(e.target.value))}>
                  <option value="">+ {l('أضف للخطة', 'Add to plan')}</option>
                  {DAYS.map(([ar, en], d) => <option key={d} value={d}>{l(ar, en)}{d === dayIndex() ? ` (${l('اليوم', 'today')})` : ''}</option>)}
                </select>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

// ---------------------------------------------------------------- goals the family is working on
type Goal = { id: number; title: string; area: string; status: 'working' | 'achieved'; achieved_at: string | null; created_at: string }
function GoalsTab({ child }: { child: Child }) {
  const { l, lang } = useI18n()
  const goals = useLoad<Goal[]>(() => supabase.from('child_goals').select('*').eq('child_id', child.id).order('created_at', { ascending: false }), [child.id])
  const [title, setTitle] = useState('')
  const [area, setArea] = useState('communication')
  const a = useAction()
  async function add(e: FormEvent) {
    e.preventDefault()
    if (await a.run(() => supabase.from('child_goals').insert({ child_id: child.id, title: title.trim(), area }))) { setTitle(''); goals.reload() }
  }
  const setStatus = async (g: Goal, done: boolean) =>
    (await a.run(() => supabase.from('child_goals').update({ status: done ? 'achieved' : 'working', achieved_at: done ? new Date().toISOString() : null }).eq('id', g.id))) && goals.reload()
  const remove = async (g: Goal) => window.confirm(l('حذف هذا الهدف؟', 'Delete this goal?')) && (await a.run(() => supabase.from('child_goals').delete().eq('id', g.id))) && goals.reload()
  if (goals.error) return <Msg error={goals.error} />
  if (!goals.data) return <Loading />
  const working = goals.data.filter((g) => g.status === 'working')
  const achieved = goals.data.filter((g) => g.status === 'achieved')
  return (
    <div className="grid2">
      <section className="card">
        <h2>🎯 {l('أهداف نعمل عليها', 'Goals we are working on')}</h2>
        <p className="muted small">{l('أهداف صغيرة وواضحة، مثل «يطلب الماء بكلمة أو إشارة». يمكن للمختصين الذين منحتهم إذناً رؤيتها.', 'Small, clear goals, like "asks for water with a word or sign". Professionals you gave access to can see them.')}</p>
        <form className="inline-form" onSubmit={add}>
          <input required maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={l('هدف جديد…', 'New goal…')} aria-label={l('هدف جديد', 'New goal')} />
          <select value={area} onChange={(e) => setArea(e.target.value)} aria-label={l('المجال', 'Area')}><Options opts={AREAS} /></select>
          <button type="submit" className="primary" disabled={a.busy}>+ {l('أضف', 'Add')}</button>
        </form>
        <Msg error={a.error} />
        {working.length === 0 ? <Empty>{l('لا أهداف بعد.', 'No goals yet.')}</Empty> : (
          <ul className="plain goals">{working.map((g) => (
            <li key={g.id}>
              <label className="check"><input type="checkbox" checked={false} onChange={() => setStatus(g, true)} /> {g.title}</label>
              <span className="badge">{optLabel(AREAS, g.area, lang)}</span>
              <button type="button" className="link" onClick={() => remove(g)} aria-label={l('احذف', 'Delete')}>✖</button>
            </li>
          ))}</ul>
        )}
      </section>
      <section className="card">
        <h2>🏆 {l('أهداف تحققت', 'Goals achieved')}</h2>
        {achieved.length === 0 ? <Empty>{l('ستظهر هنا الأهداف المحققة للاحتفال بها.', 'Achieved goals show here so you can celebrate them.')}</Empty> : (
          <ul className="plain goals">{achieved.map((g) => (
            <li key={g.id} className="achieved">
              <label className="check"><input type="checkbox" checked onChange={() => setStatus(g, false)} /> {g.title}</label>
              <span className="muted small">{g.achieved_at && fmtDate(g.achieved_at, lang)}</span>
            </li>
          ))}</ul>
        )}
      </section>
    </div>
  )
}
