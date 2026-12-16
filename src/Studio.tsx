import { useState, type FormEvent } from 'react'
import { supabase } from './supabase.ts'
import { pick, useI18n, useLoad, type Content } from './lib.ts'
import { useMe } from './me.ts'
import { ACCESSIBILITY, CATEGORIES, KINDS, NEEDS } from './data.ts'
import { Badge, Msg, Options, Page, optLabel, useAction } from './ui.tsx'

// Content creators submit activities; nothing is shown to children until an admin publishes it.
const BLANK = { id: '', kind: 'story', category: 'language', emoji: '⭐', title_ar: '', title_en: '', objective_ar: '', objective_en: '', body_ar: '', body_en: '', min_age: 3, max_age: 10, difficulty: 1, duration_min: 5, skills: '', accessibility: [] as string[], needs: [] as string[] }

export function Studio() {
  const { l, lang } = useI18n()
  const me = useMe()
  const mine = useLoad<Content[]>(() => supabase.from('learning_content').select('*').eq('created_by', me.id).order('created_at', { ascending: false }), [me.id])
  const [f, setF] = useState(BLANK)
  const [file, setFile] = useState<File | null>(null)
  const a = useAction()
  const set = (k: keyof typeof BLANK) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })

  async function submit(e: FormEvent) {
    e.preventDefault()
    const ok = await a.run(async () => {
      let media_path: string | null = null
      if (file) {
        const path = `${me.id}/${Date.now()}-${file.name.replace(/[^\w.-]+/g, '_').slice(-60)}`
        const upRes = await supabase.storage.from('content-media').upload(path, file)
        if (upRes.error) return upRes
        media_path = path
      }
      const { skills, ...rest } = f
      return supabase.from('learning_content').insert({
        ...rest, id: f.id.trim().toLowerCase(), min_age: Number(f.min_age), max_age: Number(f.max_age), difficulty: Number(f.difficulty), duration_min: Number(f.duration_min),
        skills: skills.split(/[,،]/).map((s) => s.trim()).filter(Boolean), media_path,
      })
    }, l('تم الإرسال للمراجعة.', 'Sent for review.'))
    if (ok) { setF(BLANK); setFile(null); mine.reload() }
  }

  const fmt = f.kind === 'flashcards' ? l('كل سطر: رمز|كلمة|جملة', 'One per line: emoji|word|sentence')
    : f.kind === 'quiz' ? l('كل سطر: رمز|سؤال|الإجابة الصحيحة|خطأ|خطأ', 'One per line: emoji|question|correct answer|wrong|wrong')
    : f.kind === 'animated' ? l('كل سطر مشهد: رموز|التعليق المقروء|حركة (in, bounce, wave, walk, grow, shake, float, nod)', 'One scene per line: emojis|narrated caption|motion (in, bounce, wave, walk, grow, shake, float, nod)')
    : f.kind === 'song' ? l('كل سطر: رمز|كلمات|نغمات مثل C4 E4 G4:2', 'One per line: emoji|lyric|notes like C4 E4 G4:2')
    : f.kind === 'lesson' ? l('كل سطر: learn|رمز|شرح  أو  ask|رمز|سؤال|الصحيح|خطأ|خطأ', 'One per line: learn|emoji|text  or  ask|emoji|question|correct|wrong|wrong')
    : f.kind === 'speech' ? l('كل سطر: رمز|كلمة|نصيحة لولي الأمر', 'One per line: emoji|word|tip for the grown-up')
    : l('كل سطر: رمز|نص', 'One per line: emoji|text')

  return (
    <Page title={l('استوديو المحتوى', 'Content studio')} sub={l('أنشئ محتوى أصلياً فقط أو محتوى لديك حق نشره. كل محتوى يُراجع قبل ظهوره للأطفال.', 'Create only original content or content you have the right to publish. Everything is reviewed before children see it.')}>
      <div className="grid2">
        <form className="card form" onSubmit={submit}>
          <label>{l('معرّف قصير (إنجليزي)', 'Short id (English)')}<input required pattern="[a-z0-9\-]{3,60}" value={f.id} onChange={set('id')} dir="ltr" placeholder="story-sharing-toys" /></label>
          <label>{l('النوع', 'Type')}<select value={f.kind} onChange={set('kind')}><Options opts={KINDS.filter((k) => k[0] !== 'game' && k[0] !== 'puzzle')} /></select></label>
          <label>{l('المجال', 'Area')}<select value={f.category} onChange={set('category')}><Options opts={CATEGORIES} /></select></label>
          <label>{l('رمز تعبيري', 'Emoji')}<input maxLength={8} value={f.emoji} onChange={set('emoji')} /></label>
          <label>{l('العنوان بالعربية', 'Title in Arabic')}<input required maxLength={120} value={f.title_ar} onChange={set('title_ar')} dir="rtl" /></label>
          <label>{l('العنوان بالإنجليزية', 'Title in English')}<input required maxLength={120} value={f.title_en} onChange={set('title_en')} dir="ltr" /></label>
          <label>{l('الهدف التعليمي بالعربية', 'Learning objective (Arabic)')}<input maxLength={500} value={f.objective_ar} onChange={set('objective_ar')} dir="rtl" /></label>
          <label>{l('الهدف التعليمي بالإنجليزية', 'Learning objective (English)')}<input maxLength={500} value={f.objective_en} onChange={set('objective_en')} dir="ltr" /></label>
          <p className="muted small">{fmt}</p>
          <label>{l('المحتوى بالعربية', 'Content in Arabic')}<textarea maxLength={8000} rows={5} value={f.body_ar} onChange={set('body_ar')} dir="rtl" /></label>
          <label>{l('المحتوى بالإنجليزية', 'Content in English')}<textarea maxLength={8000} rows={5} value={f.body_en} onChange={set('body_en')} dir="ltr" /></label>
          <div className="row2">
            <label>{l('من عمر', 'From age')}<input type="number" min={0} max={18} value={f.min_age} onChange={set('min_age')} /></label>
            <label>{l('إلى عمر', 'To age')}<input type="number" min={0} max={18} value={f.max_age} onChange={set('max_age')} /></label>
          </div>
          <div className="row2">
            <label>{l('الصعوبة (1-3)', 'Difficulty (1-3)')}<input type="number" min={1} max={3} value={f.difficulty} onChange={set('difficulty')} /></label>
            <label>{l('المدة (دقائق)', 'Duration (minutes)')}<input type="number" min={1} max={120} value={f.duration_min} onChange={set('duration_min')} /></label>
          </div>
          <label>{l('المهارات (مفصولة بفاصلة)', 'Skills (comma separated)')}<input value={f.skills} onChange={set('skills')} /></label>
          <fieldset><legend>{l('مصمم لـ (اتركه فارغاً إذا كان للجميع)', 'Designed for (leave empty if it suits everyone)')}</legend>
            {NEEDS.map(([k, ar, en]) => <label key={k} className="check"><input type="checkbox" checked={f.needs.includes(k)} onChange={() => setF({ ...f, needs: f.needs.includes(k) ? f.needs.filter((x) => x !== k) : [...f.needs, k] })} /> {l(ar, en)}</label>)}
          </fieldset>
          <fieldset><legend>{l('خصائص الإتاحة', 'Accessibility features')}</legend>
            {ACCESSIBILITY.map(([k, ar, en]) => <label key={k} className="check"><input type="checkbox" checked={f.accessibility.includes(k)} onChange={() => setF({ ...f, accessibility: f.accessibility.includes(k) ? f.accessibility.filter((x) => x !== k) : [...f.accessibility, k] })} /> {l(ar, en)}</label>)}
          </fieldset>
          {f.kind === 'video' && <label>{l('ملف فيديو أو صوت (حتى 50 ميجابايت)', 'Video or audio file (up to 50 MB)')}<input type="file" accept="video/*,audio/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></label>}
          <Msg error={a.error} ok={a.ok} />
          <button type="submit" className="primary" disabled={a.busy}>{l('أرسل للمراجعة', 'Submit for review')}</button>
        </form>
        <section className="card">
          <h2>{l('محتواي', 'My content')}</h2>
          <ul className="plain">{(mine.data ?? []).map((c) => <li key={c.id}>{c.emoji} {pick(lang, c.title_ar, c.title_en)} · {optLabel(KINDS, c.kind, lang)} <Badge status={c.status} /></li>)}</ul>
        </section>
      </div>
    </Page>
  )
}
