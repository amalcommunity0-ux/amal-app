import { useEffect, useRef, useState, type ReactNode } from 'react'
import { supabase } from './supabase.ts'
import { CHILD_COLUMNS, ageInYears, speak, dayIndex, go, loadContent, pick, recordProgress, useI18n, useLoad, weekStart, type Child, type Content, type PlanItem, type Progress } from './lib.ts'
import { rewards } from './plan.ts'
import { BADGES, KINDS, NEEDS, NEED_EMOJI } from './data.ts'
import { useMe } from './me.ts'
import { Board } from './Board.tsx'
import { Player } from './player.tsx'
import { Mascot } from './Mascot.tsx'
import { KidTool, TOOLS } from './Tools.tsx'
import { Loading, Msg, Stars } from './ui.tsx'

const AVATARS = ['🦁', '🐼', '🐰', '🦊', '🐢', '🦄', '🐬', '🚀', '⚽', '🌸', '🦖', '🐱']
// content that suits this child: their age (one year either side) and, when the parent chose needs, made for one of them or for everyone
export const fitsChild = (x: Content, age: number, needs: string[]) =>
  age >= x.min_age - 1 && age <= x.max_age + 1 && (!needs.length || !(x.needs ?? []).length || (x.needs ?? []).some((n) => needs.includes(n)))

// Kids mode: big buttons, few words, read-aloud, no ads, no links out, no chat. A grown-up leaves via a long press.
export function Kids({ childId, contentId, langButton }: { childId: string; contentId?: string; langButton: ReactNode }) {
  const { l, lang } = useI18n()
  const child = useLoad<Child>(() => supabase.from('child_profiles').select(CHILD_COLUMNS).eq('id', childId).single(), [childId])
  const content = useLoad<Content[]>(loadContent, [])
  const plan = useLoad<{ items: PlanItem[] } | null>(() => supabase.from('weekly_plans').select('items').eq('child_id', childId).eq('week_start', weekStart()).maybeSingle(), [childId])
  const progress = useLoad<Progress[]>(() => supabase.from('child_progress').select('*').eq('child_id', childId), [childId])

  if (child.error) return <main><Msg error={child.error} /></main>
  if (!child.data || !content.data || !plan.loaded) return <main><Loading /></main>
  const c = child.data
  const s = c.settings
  const say = (t: string) => s.sound !== false && speak(t, lang)
  const cls = `kids${s.big_text ? ' big-text' : ''}${s.motion === false ? ' calm' : ''}`
  const byId = new Map(content.data.map((x) => [x.id, x]))
  const showRewards = s.rewards !== false

  let body: ReactNode
  if (contentId === 'board') body = <Board child={c} kid />
  else if (contentId?.startsWith('tool-')) body = <KidTool name={contentId.slice(5)} child={c} say={say} onSaved={child.reload} />
  else if (contentId) {
    const item = byId.get(contentId)
    body = item ? <Play child={c} item={item} say={say} onDone={progress.reload} showRewards={showRewards} home={`#/kids/${c.id}`} sound={s.sound !== false} /> : <p>{l('غير موجود', 'Not found')}</p>
  } else {
    const today = (plan.data?.items ?? []).filter((i) => i.day === dayIndex() && i.approved).map((i) => byId.get(i.content_id)).filter((x): x is Content => !!x)
    const r = rewards(progress.data ?? [], content.data)
    const doneToday = new Set((progress.data ?? []).filter((p) => new Date(p.completed_at).toDateString() === new Date().toDateString()).map((p) => p.content_id))
    body = <KidHome child={c} content={content.data} today={today} doneToday={doneToday} r={r} showRewards={showRewards} onSaved={child.reload} />
  }

  return (
    <div className={cls}>
      <header className="kids-bar">
        {contentId ? <a href={`#/kids/${c.id}`} className="kid-back" aria-label={l('رجوع', 'Back')}>🏠</a> : <img src="/amal-logo.jpg" alt="Amal" className="logo-img" width="90" height="54" />}
        <div className="kids-bar-end">
          {langButton}
          <ExitButton onExit={() => go(`child/${c.id}/plan`)} />
        </div>
      </header>
      <main>{body}</main>
    </div>
  )
}

// Hold for 2 seconds so a young child does not leave kids mode by accident.
function ExitButton({ onExit }: { onExit: () => void }) {
  const { l } = useI18n()
  const t = useRef<number | undefined>(undefined)
  const [holding, setHolding] = useState(false)
  const start = () => { setHolding(true); t.current = window.setTimeout(onExit, 2000) }
  const stop = () => { setHolding(false); window.clearTimeout(t.current) }
  return (
    <button type="button" className={`exit${holding ? ' holding' : ''}`} onPointerDown={start} onPointerUp={stop} onPointerLeave={stop}
      onKeyDown={(e) => e.key === 'Enter' && e.shiftKey && onExit()}
      aria-label={l('خروج ولي الأمر: اضغط مطولاً، أو Shift مع Enter', 'Grown-up exit: press and hold, or Shift + Enter')}>
      🔒 {l('اضغط مطولاً للخروج', 'Hold to exit')}
    </button>
  )
}

// child is null in the open kids zone: same activities, nothing saved
function Play({ child, item, say, onDone, showRewards, home, sound }: {
  child: Child | null; item: Content; say: (t: string) => void; onDone: () => void; showRewards: boolean; home: string; sound: boolean
}) {
  const { l, lang } = useI18n()
  const [started] = useState(() => Date.now())
  const [result, setResult] = useState<{ stars: number; saved: string } | null>(null)
  const [round, setRound] = useState(0)
  const [level, setLevel] = useState<1 | 2 | 3>(child?.settings.level ?? 1)
  const levelled = item.kind === 'game' || item.kind === 'puzzle'

  useEffect(() => {
    say(pick(lang, item.title_ar, item.title_en))
  }, [item.id]) // eslint-disable-line react-hooks/exhaustive-deps

  async function finish(stars: number) {
    say(l('أحسنت! عمل رائع', 'Well done! Great work'))
    if (!child) return setResult({ stars, saved: 'none' })
    const seconds = Math.min(7200, Math.round((Date.now() - started) / 1000))
    const r = await recordProgress({ child_id: child.id, content_id: item.id, stars, seconds })
    setResult({ stars, saved: typeof r === 'string' ? r : 'error' })
    onDone()
  }

  if (result)
    return (
      <div className="celebrate" role="status">
        <div className="confetti" aria-hidden="true">{'🎉⭐🎈✨🌟'.split('').filter((x) => x.trim()).map((e, i) => <span key={i}>{e}</span>)}</div>
        <Mascot mood="cheer" size={110} />
        <h1>{l('أحسنت!', 'Well done!')}</h1>
        {showRewards && <p className="big"><Stars n={result.stars} /></p>}
        <p>{l('كل محاولة تجعلك أقوى 💪', 'Every try makes you stronger 💪')}</p>
        {result.saved === 'queued' && <p className="muted">{l('أنت بدون إنترنت؛ سنحفظ النجوم عند عودة الاتصال.', "You're offline; we'll save your stars when you're back online.")}</p>}
        {result.saved === 'error' && <p className="msg error">{l('لم نتمكن من حفظ النتيجة.', "We couldn't save the result.")}</p>}
        <div className="form-actions center">
          <button type="button" className="secondary big" onClick={() => { setResult(null); setRound(round + 1) }}>🔁 {l('مرة أخرى', 'Again')}</button>
          {levelled && level < 3 && result.stars === 3 && <button type="button" className="secondary big" onClick={() => { setLevel((level + 1) as 2 | 3); setResult(null); setRound(round + 1) }}>⬆ {l('المستوى التالي', 'Next level')}</button>}
          <a href={home} className="button primary big">🏠 {l('ألعاب أخرى', 'More games')}</a>
        </div>
      </div>
    )

  return (
    <div className="play">
      <h1><span aria-hidden="true">{item.emoji}</span> {pick(lang, item.title_ar, item.title_en)}</h1>
      {levelled && (
        <div className="levels" role="group" aria-label={l('المستوى', 'Level')}>
          {([1, 2, 3] as const).map((n) => (
            <button key={n} type="button" className={level === n ? 'on' : ''} aria-pressed={level === n} onClick={() => { setLevel(n); setRound(round + 1) }}>
              {'⭐'.repeat(n)} <span>{[l('سهل', 'Easy'), l('متوسط', 'Medium'), l('تحدٍّ', 'Challenge')][n - 1]}</span>
            </button>
          ))}
        </div>
      )}
      <Player key={`${round}-${level}`} content={item} level={level} onFinish={finish} say={say} sound={sound} />
    </div>
  )
}

function KidHome({ child: c, content, today, doneToday, r, showRewards, onSaved }: {
  child: Child; content: Content[]; today: Content[]; doneToday: Set<string>; r: ReturnType<typeof rewards>; showRewards: boolean; onSaved: () => void
}) {
  const { l, lang } = useI18n()
  const s = c.settings
  const [kind, setKind] = useState('all')
  const [forMe, setForMe] = useState(true)
  const [picking, setPicking] = useState(false)
  const age = ageInYears(c.date_of_birth)
  const favs = s.favorites ?? []
  const save = (patch: Partial<Child['settings']>) => supabase.from('child_profiles').update({ settings: { ...s, ...patch } }).eq('id', c.id).then(({ error }) => !error && onSaved())
  const toggleFav = (id: string) => save({ favorites: favs.includes(id) ? favs.filter((x) => x !== id) : [...favs, id].slice(-30) })
  const library = content.filter((x) => x.kind !== 'worksheet' && (!forMe || fitsChild(x, age, s.needs ?? [])) && (kind === 'all' || x.kind === kind))
  const kinds = KINDS.filter(([k]) => k !== 'worksheet' && content.some((x) => x.kind === k))
  const tile = (x: Content, done = false) => (
    <li key={x.id} className="tile-wrap">
      <a href={`#/kids/${c.id}/${x.id}`} className={`kid-tile k-${x.kind}${done ? ' done' : ''}`}>
        <span className="big-emoji" aria-hidden="true">{x.emoji}</span><span>{pick(lang, x.title_ar, x.title_en)}</span>
        <small className="kind-tag">{l(...(KINDS.find(([k]) => k === x.kind) ?? ['', '', '']).slice(1) as [string, string])}</small>
        {done && <span className="tick">✔</span>}
      </a>
      <button type="button" className={`fav${favs.includes(x.id) ? ' on' : ''}`} onClick={() => toggleFav(x.id)} aria-pressed={favs.includes(x.id)}
        aria-label={favs.includes(x.id) ? l('أزل من المفضلة', 'Remove from favourites') : l('أضف للمفضلة', 'Add to favourites')}>{favs.includes(x.id) ? '💜' : '🤍'}</button>
    </li>
  )
  return (
    <>
      <div className="kid-hello">
        <button type="button" className="avatar-btn" onClick={() => setPicking(!picking)} aria-label={l('غيّر صورتي', 'Change my picture')} aria-expanded={picking}>
          {s.avatar ? <span className="big-emoji">{s.avatar}</span> : <Mascot mood="wave" size={64} />}
        </button>
        <div>
          <h1>{l(`أهلاً ${c.display_name}!`, `Hi ${c.display_name}!`)} 👋</h1>
          {showRewards && <p className="kid-stars"><span aria-hidden="true">⭐</span> {r.stars} · <span aria-hidden="true">🔥</span> {r.streak}</p>}
        </div>
      </div>
      {picking && (
        <ul className="avatar-pick">
          {AVATARS.map((a) => <li key={a}><button type="button" className={s.avatar === a ? 'on' : ''} onClick={() => { save({ avatar: a }); setPicking(false) }} aria-label={a}>{a}</button></li>)}
        </ul>
      )}

      <h2>{l('أنشطة اليوم', "Today's activities")}</h2>
      {today.length === 0 ? (
        <p className="kid-note">{l('اطلب من ولي أمرك تجهيز خطة اليوم، أو اختر أي نشاط بالأسفل.', 'Ask a grown-up to set up today’s plan, or pick anything below.')}</p>
      ) : (
        <>
          <div className="journey" aria-label={l(`أنهيت ${today.filter((x) => doneToday.has(x.id)).length} من ${today.length}`, `Done ${today.filter((x) => doneToday.has(x.id)).length} of ${today.length}`)}>
            {today.map((x, i) => <span key={i} className={doneToday.has(x.id) ? 'step done' : 'step'} aria-hidden="true">{doneToday.has(x.id) ? '⭐' : x.emoji}</span>)}
            <span className="step goal" aria-hidden="true">🏆</span>
          </div>
          <ul className="kid-tiles today">{today.map((x) => tile(x, doneToday.has(x.id)))}</ul>
        </>
      )}

      <h2>{l('أدواتي', 'My tools')}</h2>
      <ul className="kid-tiles tools">
        <li><a href={`#/kids/${c.id}/board`} className="kid-tile board-tile"><span className="big-emoji" aria-hidden="true">🗣️</span><span>{l('لوحة الكلام', 'Talk board')}</span></a></li>
        {TOOLS.map(([k, e, ar, en]) => <li key={k}><a href={`#/kids/${c.id}/tool-${k}`} className="kid-tile tool-tile"><span className="big-emoji" aria-hidden="true">{e}</span><span>{l(ar, en)}</span></a></li>)}
      </ul>

      {favs.length > 0 && (
        <>
          <h2>💜 {l('المفضلة', 'My favourites')}</h2>
          <ul className="kid-tiles small">{favs.map((id) => content.find((x) => x.id === id)).filter((x): x is Content => !!x).map((x) => tile(x))}</ul>
        </>
      )}

      <h2>{l('العب وتعلّم', 'Play and learn')}</h2>
      <div className="kind-tabs" role="group" aria-label={l('النوع', 'Type')}>
        <button type="button" className={forMe ? 'on' : ''} aria-pressed={forMe} onClick={() => setForMe(!forMe)}>🎯 {l('مناسب لي', 'For me')}</button>
        <button type="button" className={kind === 'all' ? 'on' : ''} aria-pressed={kind === 'all'} onClick={() => setKind('all')}>{l('الكل', 'All')}</button>
        {kinds.map(([k, ar, en]) => <button key={k} type="button" className={kind === k ? 'on' : ''} aria-pressed={kind === k} onClick={() => setKind(k)}>{l(ar, en)}</button>)}
      </div>
      {library.length === 0 ? <p className="kid-note">{l('لا يوجد هنا شيء بعد. جرّب «الكل».', 'Nothing here yet. Try "All".')}</p> : <ul className="kid-tiles small">{library.map((x) => tile(x))}</ul>}

      {showRewards && (
        <>
          <h2>{l('إنجازاتي', 'My badges')}</h2>
          <ul className="badges">
            {BADGES.filter((b) => r.badges.includes(b.id)).map((b) => <li key={b.id} className="earned"><span className="big-emoji" aria-hidden="true">{b.emoji}</span><span>{l(b.ar, b.en)}</span></li>)}
            {r.badges.length === 0 && <li className="kid-note">{l('العب لتحصل على أول شارة!', 'Play to earn your first badge!')}</li>}
          </ul>
        </>
      )}
    </>
  )
}

// ---------------------------------------------------------------- open kids zone
const AGES: [string, string, number, number][] = [['🐣', '٢–٤', 2, 4], ['🚲', '٥–٧', 5, 7], ['🚀', '٨–١٢', 8, 12]]
const DOORS: [string, string, string, string, string[]][] = [
  ['videos', '🎬', 'فيديوهات', 'Videos', ['animated', 'video']],
  ['games', '🎮', 'ألعاب', 'Games', ['game']],
  ['puzzles', '🧩', 'ألغاز', 'Puzzles', ['puzzle']],
  ['songs', '🎵', 'أغاني', 'Songs', ['song']],
  ['stories', '📖', 'قصص', 'Stories', ['story']],
  ['talk', '🗣️', 'نتكلم ونتعلم', 'Talk and learn', ['speech', 'lesson', 'flashcards', 'quiz']],
  ['life', '🪥', 'يومي', 'My day', ['routine', 'activity']],
]

// Where any child goes straight to videos, games and puzzles: pick an age, pick a door, play. Nothing is saved here;
// a child profile (kids mode) adds the plan, stars and progress.
export function PlayZone({ door, contentId, langButton }: { door?: string; contentId?: string; langButton: ReactNode }) {
  const { l, lang } = useI18n()
  const me = useMe()
  const content = useLoad<Content[]>(loadContent, [])
  const kids = useLoad<{ id: string; display_name: string }[]>(() => supabase.from('child_profiles').select('id, display_name').eq('parent_id', me.id).order('created_at'), [me.id])
  const [age, setAge] = useState(() => localStorage.getItem('play-age') ?? '')
  const [need, setNeed] = useState(() => localStorage.getItem('play-need') ?? '')
  const [sound, setSound] = useState(() => localStorage.getItem('play-sound') !== 'off')
  const keep = (k: string, v: string) => localStorage.setItem(k, v)
  const say = (t: string) => { if (sound) speak(t, lang) }
  const band = AGES.find(([, , lo]) => String(lo) === age)
  const d = DOORS.find(([k]) => k === door)
  const fits = (x: Content) => !!band && x.min_age <= band[3] && x.max_age >= band[2] && (!need || !(x.needs ?? []).length || (x.needs ?? []).includes(need))
  const back = contentId && d ? `#/play/${d[0]}` : door ? '#/play' : null

  let body: ReactNode
  if (content.error) body = <Msg error={content.error} />
  else if (!content.data) body = <Loading />
  else if (contentId) {
    const item = content.data.find((x) => x.id === contentId)
    body = item ? <Play child={null} item={item} say={say} onDone={() => {}} showRewards home={back ?? '#/play'} sound={sound} /> : <p>{l('غير موجود', 'Not found')}</p>
  } else if (!band) {
    body = (
      <>
        <div className="zone-hello"><Mascot mood="wave" size={80} /><h1>{l('أهلاً! كم عمرك؟', 'Hi! How old are you?')}</h1></div>
        <ul className="age-pick">
          {AGES.map(([e, ar, lo, hi]) => (
            <li key={lo}><button type="button" className="age-card" onClick={() => { keep('play-age', String(lo)); setAge(String(lo)); say(l('يلا نلعب!', "Let's play!")) }}>
              <span className="big-emoji" aria-hidden="true">{e}</span>{lang === 'ar' ? ar : `${lo}–${hi}`}<small>{l('سنوات', 'years')}</small>
            </button></li>
          ))}
        </ul>
      </>
    )
  } else if (d) {
    const items = content.data.filter((x) => d[4].includes(x.kind) && fits(x))
    body = (
      <>
        <h1><span aria-hidden="true">{d[1]}</span> {l(d[2], d[3])}</h1>
        {items.length === 0 ? <p className="kid-note">{l('لا يوجد شيء هنا لهذا العمر بعد. جرّب باباً آخر.', 'Nothing here for this age yet. Try another door.')}</p> : (
          <ul className="kid-tiles small">
            {items.map((x) => (
              <li key={x.id} className="tile-wrap">
                <a href={`#/play/${d[0]}/${x.id}`} className={`kid-tile k-${x.kind}`}>
                  <span className="big-emoji" aria-hidden="true">{x.emoji}</span><span>{pick(lang, x.title_ar, x.title_en)}</span>
                  {(x.kind === 'game' || x.kind === 'puzzle') && <small className="kind-tag">{l('٣ مستويات', '3 levels')}</small>}
                </a>
              </li>
            ))}
          </ul>
        )}
      </>
    )
  } else {
    const setNeedKeep = (k: string) => { keep('play-need', k); setNeed(k) }
    body = (
      <>
        <div className="zone-hello">
          <Mascot mood="happy" size={80} />
          <div>
            <h1>{l('يلا نلعب ونتعلم!', "Let's play and learn!")}</h1>
            <div className="chips"><button type="button" onClick={() => { keep('play-age', ''); setAge('') }}>{band[0]} {lang === 'ar' ? `عمري ${band[1]}` : `Age ${band[2]}–${band[3]}`} ✏️</button></div>
          </div>
        </div>
        <ul className="doors">
          {DOORS.map(([k, e, ar, en, kinds]) => {
            const n = content.data!.filter((x) => kinds.includes(x.kind) && fits(x)).length
            return n > 0 && (
              <li key={k}><a href={`#/play/${k}`} className={`door ${k}`}><span className="big-emoji" aria-hidden="true">{e}</span>{l(ar, en)}<small>{l(`${n} نشاط`, `${n} activities`)}</small></a></li>
            )
          })}
        </ul>
        <section className="card grown-ups">
          <h2>{l('لولي الأمر', 'For grown-ups')}</h2>
          <p>{l('اعرض الأنشطة المصممة لاحتياج طفلك:', "Show activities designed for your child's needs:")}</p>
          <div className="chips" role="group" aria-label={l('الاحتياج', 'Need')}>
            <button type="button" className={need === '' ? 'on' : ''} aria-pressed={need === ''} onClick={() => setNeedKeep('')}>🌈 {l('للجميع', 'Everyone')}</button>
            {NEEDS.map(([k, ar, en]) => <button key={k} type="button" className={need === k ? 'on' : ''} aria-pressed={need === k} onClick={() => setNeedKeep(k)}>{NEED_EMOJI[k]} {l(ar, en)}</button>)}
          </div>
          {kids.data?.length ? (
            <p>{l('لحفظ النجوم والتقدم، العب من ملف طفلك: ', "To save stars and progress, play from your child's profile: ")}
              {kids.data.map((k) => <a key={k.id} href={`#/kids/${k.id}`} className="button secondary">{k.display_name}</a>)}</p>
          ) : (
            <p className="muted">{l('هنا لا نحفظ شيئاً. لخطة أسبوعية وحفظ النجوم، ', 'Nothing is saved here. For a weekly plan and saved stars, ')}<a href="#/child-new">{l('أضف ملف طفلك', "add your child's profile")}</a>.</p>
          )}
        </section>
      </>
    )
  }

  return (
    <div className="kids">
      <header className="kids-bar">
        {back ? <a href={back} className="kid-back" aria-label={l('رجوع', 'Back')}>{lang === 'ar' ? '➡️' : '⬅️'}</a> : <img src="/amal-logo.jpg" alt="Amal" className="logo-img" width="90" height="54" />}
        <div className="kids-bar-end">
          <button type="button" className="sound-btn" aria-pressed={sound} aria-label={l('الصوت', 'Sound')}
            onClick={() => { keep('play-sound', sound ? 'off' : 'on'); setSound(!sound) }}>{sound ? '🔊' : '🔇'}</button>
          {langButton}
          <ExitButton onExit={() => go('')} />
        </div>
      </header>
      <main>{body}</main>
    </div>
  )
}
