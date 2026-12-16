import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from './supabase.ts'
import { useI18n, type Child, type Settings } from './lib.ts'
import { tone } from './engine.tsx'
import { Mascot } from './Mascot.tsx'
import { Msg, useAction } from './ui.tsx'

// Everyday support tools: visual schedule, first-then, visual timer, calm corner, feelings check-in, token board.
export const TOOLS: [string, string, string, string][] = [
  ['day', '📅', 'يومي', 'My day'], ['firstthen', '1️⃣', 'أولاً ثم', 'First, then'], ['timer', '⏲️', 'المؤقت', 'Timer'],
  ['calm', '🌬️', 'ركن الهدوء', 'Calm corner'], ['feelings', '💜', 'كيف أشعر؟', 'How I feel'], ['tokens', '🪙', 'لوحة المكافأة', 'Reward board'],
]
const DEFAULT_DAY = [
  { emoji: '🌅', label: 'أصحى|Wake up' }, { emoji: '🪥', label: 'أغسل أسناني|Brush teeth' }, { emoji: '🍳', label: 'الفطار|Breakfast' },
  { emoji: '🏫', label: 'المدرسة|School' }, { emoji: '🍽️', label: 'الغداء|Lunch' }, { emoji: '🧩', label: 'وقت اللعب|Play time' },
  { emoji: '🛁', label: 'الحمام|Bath' }, { emoji: '😴', label: 'النوم|Sleep' },
]
// labels may be "arabic|english" (defaults) or a parent's own words
const label = (s: string, lang: 'ar' | 'en') => (s.includes('|') ? s.split('|')[lang === 'ar' ? 0 : 1] : s)
const CARDS = ['📚 واجب|Homework', '🧩 لعب|Play', '🍎 أكل|Snack', '🛁 حمام|Bath', '📺 شاشة|Screen', '🏃 حديقة|Park', '🧹 ترتيب|Tidy up', '🎨 رسم|Drawing', '🪥 أسنان|Teeth', '😴 نوم|Sleep']

export function KidTool({ name, child, say, onSaved }: { name: string; child: Child; say: (t: string) => void; onSaved: () => void }) {
  if (name === 'day') return <MyDay child={child} say={say} />
  if (name === 'firstthen') return <FirstThen say={say} />
  if (name === 'timer') return <Timer sound={child.settings.sound !== false} say={say} />
  if (name === 'calm') return <Calm say={say} calm={child.settings.motion === false} />
  if (name === 'feelings') return <Feelings child={child} say={say} />
  if (name === 'tokens') return <Tokens child={child} say={say} onSaved={onSaved} />
  return null
}

function MyDay({ child, say }: { child: Child; say: (t: string) => void }) {
  const { l, lang } = useI18n()
  const steps = child.settings.schedule?.length ? child.settings.schedule : DEFAULT_DAY
  const key = `amal.day.${child.id}.${new Date().toDateString()}`
  const [done, setDone] = useState<number[]>(() => JSON.parse(localStorage.getItem(key) ?? '[]'))
  const next = steps.findIndex((_, i) => !done.includes(i))
  function tick(i: number) {
    const d = done.includes(i) ? done.filter((x) => x !== i) : [...done, i]
    setDone(d)
    localStorage.setItem(key, JSON.stringify(d))
    if (!done.includes(i)) say(l('أحسنت!', 'Well done!'))
  }
  return (
    <div className="tool">
      <h1>📅 {l('يومي', 'My day')}</h1>
      <ol className="schedule">
        {steps.map((s, i) => (
          <li key={i} className={`${done.includes(i) ? 'done' : ''}${i === next ? ' now' : ''}`}>
            <button type="button" onClick={() => tick(i)} aria-pressed={done.includes(i)}>
              <span className="big-emoji" aria-hidden="true">{s.emoji}</span>
              <span>{label(s.label, lang)}</span>
              {i === next && <span className="badge">{l('الآن', 'Now')}</span>}
              {done.includes(i) && <span className="tick">✔</span>}
            </button>
          </li>
        ))}
      </ol>
    </div>
  )
}

function FirstThen({ say }: { say: (t: string) => void }) {
  const { l, lang } = useI18n()
  const [first, setFirst] = useState(CARDS[0])
  const [then, setThen] = useState(CARDS[1])
  const show = (c: string) => { const [e, ...w] = c.split(' '); return { e, w: label(w.join(' '), lang) } }
  const f = show(first)
  const t = show(then)
  return (
    <div className="tool">
      <h1>1️⃣ {l('أولاً… ثم…', 'First… then…')}</h1>
      <div className="first-then">
        <button type="button" className="ft-card" onClick={() => say(l(`أولاً ${f.w}`, `First ${f.w}`))}><small>{l('أولاً', 'First')}</small><span className="big-emoji huge">{f.e}</span><strong>{f.w}</strong></button>
        <span className="ft-arrow" aria-hidden="true">{lang === 'ar' ? '⬅' : '➡'}</span>
        <button type="button" className="ft-card then" onClick={() => say(l(`ثم ${t.w}`, `Then ${t.w}`))}><small>{l('ثم', 'Then')}</small><span className="big-emoji huge">{t.e}</span><strong>{t.w}</strong></button>
      </div>
      <details className="grownup">
        <summary>{l('لولي الأمر: غيّر البطاقات', 'Grown-ups: change the cards')}</summary>
        <label>{l('أولاً', 'First')} <select value={first} onChange={(e) => setFirst(e.target.value)}>{CARDS.map((c) => <option key={c} value={c}>{show(c).e} {show(c).w}</option>)}</select></label>
        <label>{l('ثم', 'Then')} <select value={then} onChange={(e) => setThen(e.target.value)}>{CARDS.map((c) => <option key={c} value={c}>{show(c).e} {show(c).w}</option>)}</select></label>
      </details>
    </div>
  )
}

function Timer({ sound, say }: { sound: boolean; say: (t: string) => void }) {
  const { l } = useI18n()
  const [total, setTotal] = useState(0)
  const [end, setEnd] = useState(0)
  const [now, setNow] = useState(() => Date.now())
  const left = Math.max(0, end - now)
  useEffect(() => {
    if (!end) return
    const t = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(t)
  }, [end])
  useEffect(() => {
    if (end && left === 0) {
      setEnd(0)
      say(l('انتهى الوقت!', "Time's up!"))
      if (sound) [523.25, 659.25, 783.99].forEach((f, i) => tone(f, 400, i * 0.25))
    }
  }, [left, end]) // eslint-disable-line react-hooks/exhaustive-deps
  const start = (min: number) => { setTotal(min * 60000); setNow(Date.now()); setEnd(Date.now() + min * 60000) }
  const pct = total ? (left / total) * 100 : 0
  return (
    <div className="tool">
      <h1>⏲️ {l('المؤقت', 'Timer')}</h1>
      <div className="vtimer" style={{ ['--p' as string]: `${pct}%` }} role="timer" aria-label={l(`متبقٍ ${Math.ceil(left / 60000)} دقيقة`, `${Math.ceil(left / 60000)} minutes left`)}>
        <span>{end ? `${Math.floor(left / 60000)}:${String(Math.floor((left % 60000) / 1000)).padStart(2, '0')}` : total ? '🎉' : '⏲️'}</span>
      </div>
      <div className="form-actions center">
        {[1, 2, 5, 10, 15].map((m) => <button key={m} type="button" className="secondary big" onClick={() => start(m)}>{m} {l('د', 'min')}</button>)}
        {end > 0 && <button type="button" className="link" onClick={() => { setEnd(0); setTotal(0) }}>⏹ {l('إيقاف', 'Stop')}</button>}
      </div>
    </div>
  )
}

function Calm({ say, calm }: { say: (t: string) => void; calm: boolean }) {
  const { l } = useI18n()
  const [phase, setPhase] = useState(0)
  const [on, setOn] = useState(false)
  const phases = [l('شهيق ببطء…', 'Breathe in slowly…'), l('احبس قليلاً…', 'Hold…'), l('زفير ببطء…', 'Breathe out slowly…')]
  useEffect(() => {
    if (!on) return
    say(phases[phase])
    const t = setTimeout(() => setPhase((phase + 1) % 3), 4000)
    return () => clearTimeout(t)
  }, [on, phase]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="tool calm-corner">
      <h1>🌬️ {l('ركن الهدوء', 'Calm corner')}</h1>
      <div className={`breath p${phase}${on && !calm ? ' on' : ''}`} aria-live="polite"><Mascot mood="calm" size={110} /><p>{on ? phases[phase] : l('اضغط ابدأ ونتنفس معاً', "Press start and let's breathe together")}</p></div>
      <button type="button" className="primary big" onClick={() => { setOn(!on); setPhase(0) }}>{on ? `⏸ ${l('توقف', 'Pause')}` : `▶ ${l('ابدأ', 'Start')}`}</button>
      <h2>{l('أفكار تساعدني', 'Ideas that help me')}</h2>
      <ul className="kid-tiles small">
        {[['🤗', 'أعانق شيئاً طرياً', 'Hug something soft'], ['🎧', 'أضع سماعة', 'Put on headphones'], ['💧', 'أشرب ماء', 'Drink water'], ['🤲', 'أضغط يديّ معاً', 'Press my hands together'], ['🖍️', 'أرسم', 'Draw'], ['🙋', 'أطلب مساعدة', 'Ask for help']].map(([e, ar, en]) => (
          <li key={e}><button type="button" className="kid-tile" onClick={() => say(l(ar, en))}><span className="big-emoji" aria-hidden="true">{e}</span><span>{l(ar, en)}</span></button></li>
        ))}
      </ul>
    </div>
  )
}

const FEELINGS: [string, string, string][] = [['😀', 'سعيد', 'happy'], ['😌', 'هادئ', 'calm'], ['😢', 'حزين', 'sad'], ['😠', 'غاضب', 'angry'], ['😨', 'خائف', 'scared'], ['😴', 'تعبان', 'tired']]
function Feelings({ child, say }: { child: Child; say: (t: string) => void }) {
  const { l } = useI18n()
  const [chosen, setChosen] = useState<string | null>(null)
  const a = useAction()
  async function choose([e, ar, en]: [string, string, string]) {
    setChosen(e)
    say(l(`أنت تشعر أنك ${ar}. شكراً لأنك أخبرتني.`, `You feel ${en}. Thank you for telling me.`))
    // saved for the parent's notes; the note is the feeling only, never free text from the child
    await a.run(() => supabase.from('parent_observations').insert({ child_id: child.id, kind: 'note', note: `${e} ${l('تسجيل المشاعر', 'Feelings check-in')}: ${l(ar, en)}` }))
  }
  return (
    <div className="tool">
      <h1>💜 {l('كيف تشعر الآن؟', 'How do you feel now?')}</h1>
      <div className="choices feelings">
        {FEELINGS.map((f) => (
          <button key={f[0]} type="button" className={`choice${chosen === f[0] ? ' right' : ''}`} onClick={() => choose(f)}>
            <span className="big-emoji">{f[0]}</span><span className="word">{l(f[1], f[2])}</span>
          </button>
        ))}
      </div>
      <Msg error={a.error} />
      {chosen && ['😢', '😠', '😨'].includes(chosen) && (
        <p className="kid-note">{l('هل تريد أن نذهب إلى ركن الهدوء؟', 'Would you like to go to the calm corner?')} <a href={`#/kids/${child.id}/tool-calm`} className="button secondary">🌬️ {l('ركن الهدوء', 'Calm corner')}</a></p>
      )}
    </div>
  )
}

function Tokens({ child, say, onSaved }: { child: Child; say: (t: string) => void; onSaved: () => void }) {
  const { l } = useI18n()
  const t = child.settings.tokens
  const a = useAction()
  if (!t) return <div className="tool"><h1>🪙 {l('لوحة المكافأة', 'Reward board')}</h1><p className="kid-note">{l('اطلب من ولي أمرك تجهيز لوحة المكافأة من صفحة «الأدوات».', 'Ask a grown-up to set up the reward board on the Tools page.')}</p></div>
  async function setCount(count: number) {
    if (count === t!.goal) say(l(`رائع! ربحت: ${t!.reward}`, `Amazing! You earned: ${t!.reward}`))
    if (await a.run(() => supabase.from('child_profiles').update({ settings: { ...child.settings, tokens: { ...t!, count } } }).eq('id', child.id))) onSaved()
  }
  const full = t.count >= t.goal
  return (
    <div className="tool">
      <h1>🪙 {l('لوحة المكافأة', 'Reward board')}</h1>
      <p className="kid-note">{l(`اجمع ${t.goal} نجوم لتحصل على: `, `Collect ${t.goal} stars to get: `)}<strong>{t.reward}</strong></p>
      <div className="tokens" aria-label={l(`${t.count} من ${t.goal}`, `${t.count} of ${t.goal}`)}>
        {Array.from({ length: t.goal }, (_, i) => <span key={i} className={i < t.count ? 'got' : ''} aria-hidden="true">{i < t.count ? '⭐' : '◯'}</span>)}
      </div>
      {full && <p className="celebrate-line">🎉 {l('أحسنت! حان وقت المكافأة!', 'Well done! Reward time!')}</p>}
      <Msg error={a.error} />
      <div className="form-actions center grownup">
        {!full && <button type="button" className="primary big" disabled={a.busy} onClick={() => setCount(t.count + 1)}>+ ⭐ {l('أضف نجمة (ولي الأمر)', 'Add a star (grown-up)')}</button>}
        {t.count > 0 && <button type="button" className="secondary" disabled={a.busy} onClick={() => setCount(0)}>🔄 {l('ابدأ من جديد', 'Start again')}</button>}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- parent setup (child page "Tools" tab)
export function ToolsSetup({ child, onSaved }: { child: Child; onSaved: () => void }) {
  const { l, lang } = useI18n()
  const a = useAction()
  const [day, setDay] = useState(child.settings.schedule?.length ? child.settings.schedule : DEFAULT_DAY.map((s) => ({ ...s, label: label(s.label, lang) })))
  const [emoji, setEmoji] = useState('⭐')
  const [text, setText] = useState('')
  const [goal, setGoal] = useState(child.settings.tokens?.goal ?? 5)
  const [reward, setReward] = useState(child.settings.tokens?.reward ?? '')
  const save = (patch: Partial<Settings>) =>
    a.run(() => supabase.from('child_profiles').update({ settings: { ...child.settings, ...patch } }).eq('id', child.id), l('تم الحفظ.', 'Saved.')).then((ok) => ok && onSaved())
  const move = (i: number, d: number) => { const x = [...day]; [x[i], x[i + d]] = [x[i + d], x[i]]; setDay(x) }
  function add(e: FormEvent) {
    e.preventDefault()
    if (!text.trim() || day.length >= 15) return
    setDay([...day, { emoji: emoji.trim().slice(0, 4) || '⭐', label: text.trim().slice(0, 40) }])
    setText('')
  }
  return (
    <div className="grid2">
      <section className="card">
        <h2>📅 {l('جدول اليوم المصوّر', 'Picture schedule for the day')}</h2>
        <p className="muted">{l('يظهر لطفلك في وضع الطفل تحت «يومي». الجدول المرئي يساعد على التوقع ويقلل القلق.', 'Shows in kids mode under "My day". A visual schedule makes the day predictable and reduces worry.')}</p>
        <ol className="plain editor">
          {day.map((s, i) => (
            <li key={i}>
              <span aria-hidden="true">{s.emoji}</span> {label(s.label, lang)}
              <span className="row-actions">
                <button type="button" className="link" disabled={i === 0} onClick={() => move(i, -1)} aria-label={l('لأعلى', 'Move up')}>▲</button>
                <button type="button" className="link" disabled={i === day.length - 1} onClick={() => move(i, 1)} aria-label={l('لأسفل', 'Move down')}>▼</button>
                <button type="button" className="link" onClick={() => setDay(day.filter((_, k) => k !== i))} aria-label={l('احذف', 'Remove')}>✖</button>
              </span>
            </li>
          ))}
        </ol>
        <form className="inline-form" onSubmit={add}>
          <input aria-label={l('رمز تعبيري', 'Emoji')} value={emoji} onChange={(e) => setEmoji(e.target.value)} className="emoji-input" maxLength={4} />
          <input aria-label={l('الخطوة', 'Step')} placeholder={l('مثال: الواجب', 'e.g. Homework')} value={text} onChange={(e) => setText(e.target.value)} maxLength={40} />
          <button type="submit" className="secondary">+ {l('أضف', 'Add')}</button>
        </form>
        <div className="form-actions"><button type="button" className="primary" disabled={a.busy} onClick={() => save({ schedule: day })}>{l('احفظ الجدول', 'Save schedule')}</button></div>
      </section>
      <section className="card">
        <h2>🪙 {l('لوحة المكافأة (اقتصاد الرموز)', 'Reward board (token economy)')}</h2>
        <p className="muted">{l('أضف نجمة عند كل سلوك جيد. عند اكتمال العدد يحصل طفلك على المكافأة التي اخترتها.', 'Add a star for each good behaviour. When the board is full, your child gets the reward you chose.')}</p>
        <label>{l('عدد النجوم المطلوب', 'Stars needed')}
          <select value={goal} onChange={(e) => setGoal(Number(e.target.value))}>{[3, 4, 5, 6, 8, 10].map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
        <label>{l('المكافأة', 'Reward')}<input value={reward} onChange={(e) => setReward(e.target.value)} maxLength={60} placeholder={l('مثال: نزهة في الحديقة', 'e.g. A trip to the park')} /></label>
        <div className="form-actions">
          <button type="button" className="primary" disabled={a.busy || !reward.trim()} onClick={() => save({ tokens: { goal, reward: reward.trim(), count: Math.min(child.settings.tokens?.count ?? 0, goal) } })}>{l('احفظ اللوحة', 'Save board')}</button>
          {child.settings.tokens && <button type="button" className="link" disabled={a.busy} onClick={() => save({ tokens: undefined })}>{l('إيقاف اللوحة', 'Turn off the board')}</button>}
        </div>
        {child.settings.tokens && <p>{l('الآن:', 'Now:')} {'⭐'.repeat(child.settings.tokens.count)}{'◯'.repeat(Math.max(0, child.settings.tokens.goal - child.settings.tokens.count))}</p>}
      </section>
      <Msg error={a.error} ok={a.ok} />
    </div>
  )
}
