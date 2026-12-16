import { useEffect, useRef, useState, type ReactNode } from 'react'
import { supabase } from './supabase.ts'
import { CHILD_COLUMNS, dayIndex, go, loadContent, pick, recordProgress, speak, useI18n, useLoad, weekStart, type Child, type Content, type PlanItem, type Progress } from './lib.ts'
import { rewards } from './plan.ts'
import { BADGES } from './data.ts'
import { Board } from './Board.tsx'
import { Player } from './games.tsx'
import { Loading, Msg, Stars } from './ui.tsx'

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

  let body: ReactNode
  if (contentId === 'board') body = <Board child={c} kid />
  else if (contentId) {
    const item = byId.get(contentId)
    body = item ? <Play child={c} item={item} say={say} onDone={progress.reload} /> : <p>{l('غير موجود', 'Not found')}</p>
  } else {
    const today = (plan.data?.items ?? []).filter((i) => i.day === dayIndex() && i.approved).map((i) => byId.get(i.content_id)).filter((x): x is Content => !!x)
    const r = rewards(progress.data ?? [], content.data)
    const doneToday = new Set((progress.data ?? []).filter((p) => new Date(p.completed_at).toDateString() === new Date().toDateString()).map((p) => p.content_id))
    const all = content.data.filter((x) => x.kind !== 'worksheet')
    body = (
      <>
        <div className="kid-hello">
          <h1>{l(`أهلاً ${c.display_name}!`, `Hi ${c.display_name}!`)} 👋</h1>
          <p className="kid-stars"><span aria-hidden="true">⭐</span> {r.stars} · <span aria-hidden="true">🔥</span> {r.streak}</p>
        </div>
        <h2>{l('أنشطة اليوم', "Today's activities")}</h2>
        {today.length === 0 ? (
          <p className="kid-note">{l('اطلب من ولي أمرك تجهيز خطة اليوم، أو اختر أي لعبة بالأسفل.', 'Ask a grown-up to set up today’s plan, or pick any game below.')}</p>
        ) : (
          <ul className="kid-tiles today">
            {today.map((x, i) => (
              <li key={i}><a href={`#/kids/${c.id}/${x.id}`} className={`kid-tile${doneToday.has(x.id) ? ' done' : ''}`}>
                <span className="big-emoji" aria-hidden="true">{x.emoji}</span><span>{pick(lang, x.title_ar, x.title_en)}</span>{doneToday.has(x.id) && <span className="tick">✔</span>}
              </a></li>
            ))}
          </ul>
        )}
        <ul className="kid-tiles">
          <li><a href={`#/kids/${c.id}/board`} className="kid-tile board-tile"><span className="big-emoji" aria-hidden="true">🗣️</span><span>{l('لوحة الكلام', 'Talk board')}</span></a></li>
        </ul>
        <h2>{l('كل الألعاب والقصص', 'All games and stories')}</h2>
        <ul className="kid-tiles small">
          {all.map((x) => (
            <li key={x.id}><a href={`#/kids/${c.id}/${x.id}`} className="kid-tile"><span className="big-emoji" aria-hidden="true">{x.emoji}</span><span>{pick(lang, x.title_ar, x.title_en)}</span></a></li>
          ))}
        </ul>
        <h2>{l('إنجازاتي', 'My badges')}</h2>
        <ul className="badges">
          {BADGES.filter((b) => r.badges.includes(b.id)).map((b) => <li key={b.id} className="earned"><span className="big-emoji" aria-hidden="true">{b.emoji}</span><span>{l(b.ar, b.en)}</span></li>)}
          {r.badges.length === 0 && <li className="kid-note">{l('العب لتحصل على أول شارة!', 'Play to earn your first badge!')}</li>}
        </ul>
      </>
    )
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

function Play({ child, item, say, onDone }: { child: Child; item: Content; say: (t: string) => void; onDone: () => void }) {
  const { l, lang } = useI18n()
  const [started] = useState(() => Date.now())
  const [result, setResult] = useState<{ stars: number; saved: string } | null>(null)
  const [round, setRound] = useState(0)

  useEffect(() => {
    say(pick(lang, item.title_ar, item.title_en))
  }, [item.id]) // eslint-disable-line react-hooks/exhaustive-deps

  async function finish(stars: number) {
    say(l('أحسنت! عمل رائع', 'Well done! Great work'))
    const seconds = Math.min(7200, Math.round((Date.now() - started) / 1000))
    const r = await recordProgress({ child_id: child.id, content_id: item.id, stars, seconds })
    setResult({ stars, saved: typeof r === 'string' ? r : 'error' })
    onDone()
  }

  if (result)
    return (
      <div className="celebrate" role="status">
        <div className="confetti" aria-hidden="true">{'🎉⭐🎈✨🌟'.split('').filter((x) => x.trim()).map((e, i) => <span key={i}>{e}</span>)}</div>
        <h1>{l('أحسنت!', 'Well done!')}</h1>
        <p className="big"><Stars n={result.stars} /></p>
        <p>{l('كل محاولة تجعلك أقوى 💪', 'Every try makes you stronger 💪')}</p>
        {result.saved === 'queued' && <p className="muted">{l('أنت بدون إنترنت؛ سنحفظ النجوم عند عودة الاتصال.', "You're offline; we'll save your stars when you're back online.")}</p>}
        {result.saved === 'error' && <p className="msg error">{l('لم نتمكن من حفظ النتيجة.', "We couldn't save the result.")}</p>}
        <div className="form-actions center">
          <button type="button" className="secondary big" onClick={() => { setResult(null); setRound(round + 1) }}>🔁 {l('مرة أخرى', 'Again')}</button>
          <a href={`#/kids/${child.id}`} className="button primary big">🏠 {l('ألعاب أخرى', 'More games')}</a>
        </div>
      </div>
    )

  return (
    <div className="play">
      <h1><span aria-hidden="true">{item.emoji}</span> {pick(lang, item.title_ar, item.title_en)}</h1>
      <Player key={round} content={item} level={child.settings.level ?? 1} onFinish={finish} say={say} />
    </div>
  )
}
