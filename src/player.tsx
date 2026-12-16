import { useEffect, useState } from 'react'
import { supabase } from './supabase.ts'
import { useI18n, type Content } from './lib.ts'
import { ChoiceGame, shuffle, type GameProps } from './engine.tsx'
import { CORE_GAMES } from './games.tsx'
import { PUZZLES } from './puzzles.tsx'
import { Lesson, SayIt, Song, Watch } from './media.tsx'

const GAMES = { ...CORE_GAMES, ...PUZZLES }
export const hasEngine = (id: string) => id in GAMES
// ---------------------------------------------------------------- content players for every content type
export const lines = (body: string) => body.split('\n').map((x) => x.split('|').map((s) => s.trim())).filter((x) => x[0])

export function Player({ content, level, onFinish, say, sound = true }: { content: Content } & GameProps) {
  const { l, lang } = useI18n()
  const body = lang === 'ar' ? content.body_ar : content.body_en
  const game = GAMES[content.id]
  if ((content.kind === 'game' || content.kind === 'puzzle') && game) return <>{game({ level, onFinish, say, sound })}</>
  if (content.kind === 'animated') return <Watch scenes={lines(body)} onFinish={() => onFinish(3)} say={say} />
  if (content.kind === 'song') return <Song lines={lines(body)} onFinish={() => onFinish(3)} say={say} sound={sound} />
  if (content.kind === 'lesson') return <Lesson steps={lines(body)} onFinish={onFinish} say={say} />
  if (content.kind === 'speech') return <SayIt words={lines(body)} onFinish={onFinish} say={say} />
  if (content.kind === 'story') return <Pages pages={lines(body)} onFinish={() => onFinish(3)} say={say} />
  if (content.kind === 'flashcards') return <Flashcards cards={lines(body)} onFinish={() => onFinish(3)} say={say} />
  if (content.kind === 'quiz') {
    const qs = lines(body)
    const make = () =>
      qs.map(([emoji, q, ...answers]) => ({
        prompt: <div><span className="big-emoji" aria-hidden="true">{emoji}</span><p className="prompt-text">{q}</p></div>,
        speakText: q,
        options: shuffle(answers).map((a) => ({ key: a, view: <span className="word">{a}</span>, label: a })),
        answer: answers[0],
      }))
    return <ChoiceGame make={make} onFinish={onFinish} say={say} />
  }
  if (content.kind === 'worksheet')
    return (
      <div className="worksheet">
        <h2 className="print-only">{lang === 'ar' ? content.title_ar : content.title_en}</h2>
        <ol>{lines(body).map(([e, t], i) => <li key={i}><span className="big-emoji">{e}</span> {t}</li>)}</ol>
        <div className="no-print form-actions">
          <button type="button" className="secondary" onClick={() => window.print()}>🖨️ {l('اطبع', 'Print')}</button>
          <button type="button" className="primary" onClick={() => onFinish(3)}>{l('أنهينا الورقة', 'We finished it')}</button>
        </div>
      </div>
    )
  if (content.kind === 'video') return <Media path={content.media_path} onFinish={() => onFinish(3)} />
  // routine and activity: a checklist the child (or parent) ticks off
  return <Checklist steps={lines(body)} parentLed={content.kind === 'activity'} onFinish={() => onFinish(3)} say={say} />
}

function Pages({ pages, onFinish, say }: { pages: string[][]; onFinish: () => void; say: (t: string) => void }) {
  const { l } = useI18n()
  const [i, setI] = useState(0)
  const [emoji, text] = pages[i]
  useEffect(() => { say(text) }, [i]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="story">
      <span className="big-emoji" aria-hidden="true">{emoji}</span>
      <p className="story-text">{text}</p>
      <p className="muted">{i + 1} / {pages.length}</p>
      <div className="form-actions center">
        <button type="button" className="secondary" disabled={i === 0} onClick={() => setI(i - 1)}>{l('السابق', 'Back')}</button>
        <button type="button" className="link" onClick={() => say(text)}>🔊 {l('اقرأ لي', 'Read to me')}</button>
        {i + 1 < pages.length
          ? <button type="button" className="primary" onClick={() => setI(i + 1)}>{l('التالي', 'Next')}</button>
          : <button type="button" className="primary" onClick={onFinish}>{l('النهاية 🎉', 'The end 🎉')}</button>}
      </div>
    </div>
  )
}

function Flashcards({ cards, onFinish, say }: { cards: string[][]; onFinish: () => void; say: (t: string) => void }) {
  const { l } = useI18n()
  const [i, setI] = useState(0)
  const [back, setBack] = useState(false)
  const [emoji, front, sentence] = cards[i]
  return (
    <div className="story">
      <button type="button" className="flashcard" onClick={() => { setBack(!back); say(back ? front : sentence) }} aria-label={l('اقلب البطاقة', 'Flip the card')}>
        <span className="big-emoji" aria-hidden="true">{emoji}</span>
        <span className="story-text">{back ? sentence : front}</span>
      </button>
      <p className="muted">{l('اضغط على البطاقة لقلبها', 'Tap the card to flip it')} · {i + 1} / {cards.length}</p>
      <div className="form-actions center">
        {i + 1 < cards.length
          ? <button type="button" className="primary" onClick={() => { setI(i + 1); setBack(false); say(cards[i + 1][1]) }}>{l('البطاقة التالية', 'Next card')}</button>
          : <button type="button" className="primary" onClick={onFinish}>{l('أنهيت البطاقات 🎉', 'All done 🎉')}</button>}
      </div>
    </div>
  )
}

function Checklist({ steps, parentLed, onFinish, say }: { steps: string[][]; parentLed: boolean; onFinish: () => void; say: (t: string) => void }) {
  const { l } = useI18n()
  const [done, setDone] = useState<number[]>([])
  return (
    <div className="game">
      {parentLed && <p className="msg info">{l('نشاط مع ولي الأمر: اقرأ الخطوات وقوموا بها معاً.', 'With a parent: read the steps and do them together.')}</p>}
      <ol className="checklist">
        {steps.map(([e, t], i) => (
          <li key={i}>
            <label className={done.includes(i) ? 'done' : ''}>
              <input type="checkbox" checked={done.includes(i)}
                onChange={() => { setDone(done.includes(i) ? done.filter((x) => x !== i) : [...done, i]); if (!done.includes(i)) say(t) }} />
              <span className="big-emoji" aria-hidden="true">{e}</span>
              <span>{t}</span>
            </label>
          </li>
        ))}
      </ol>
      <button type="button" className="primary" disabled={done.length < steps.length} onClick={onFinish}>{l('خلّصنا! 🎉', 'We did it! 🎉')}</button>
    </div>
  )
}

function Media({ path, onFinish }: { path: string | null; onFinish: () => void }) {
  const { l } = useI18n()
  const [url, setUrl] = useState<string | null>(null)
  useEffect(() => {
    if (path) supabase.storage.from('content-media').createSignedUrl(path, 3600).then(({ data }) => setUrl(data?.signedUrl ?? null))
  }, [path])
  if (!path) return <p className="muted">{l('لا يوجد ملف لهذا المحتوى.', 'This item has no media file.')}</p>
  if (!url) return <p role="status" className="muted">{l('جارٍ التحميل…', 'Loading…')}</p>
  const audio = /\.(mp3|m4a|wav|ogg)$/i.test(path)
  return (
    <div className="story">
      {audio ? <audio controls src={url} onEnded={onFinish} /> : <video controls src={url} onEnded={onFinish} className="video" />}
      <button type="button" className="primary" onClick={onFinish}>{l('شاهدت', 'Watched it')}</button>
    </div>
  )
}
