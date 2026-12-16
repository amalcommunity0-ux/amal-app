import { useEffect, useState, type ReactNode } from 'react'
import { useI18n, type Lang } from './lib.ts'

// Shared game engine. Gentle feedback, no failure sounds; stars reward effort (fewer retries = more stars).
export type GameProps = { level: 1 | 2 | 3; onFinish: (stars: number) => void; say: (text: string) => void; sound?: boolean }

// Soft tones made in the browser (no audio files). Silent when the parent turned sound off.
let ctx: AudioContext | null = null
export function tone(freq: number, ms: number, when = 0) {
  ctx ??= new AudioContext()
  const t = ctx.currentTime + when
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = 'triangle'
  o.frequency.value = freq
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(0.25, t + 0.03)
  g.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000)
  o.connect(g).connect(ctx.destination)
  o.start(t)
  o.stop(t + ms / 1000 + 0.05)
}
const SEMI: Record<string, number> = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 }
// "C4", "F#4" -> Hz
export function noteHz(n: string) {
  const m = /^([A-G])(#?)(\d)$/.exec(n)
  if (!m) return 0
  return 440 * 2 ** ((SEMI[m[1]] + (m[2] ? 1 : 0) + 12 * (Number(m[3]) - 4)) / 12)
}

export const shuffle = <T,>(a: T[]) => {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}
export const sample = <T,>(a: T[], n: number) => shuffle(a).slice(0, n)
export const rand = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1))
export const starsFor = (misses: number) => (misses === 0 ? 3 : misses <= 2 ? 2 : 1)

// ---------------------------------------------------------------- "pick the right answer" engine
export type Choice = { key: string; view: ReactNode; label: string }
export type Round = { prompt: ReactNode; speakText: string; options: Choice[]; answer: string }

export function ChoiceGame({ make, onFinish, say }: { make: () => Round[] } & Omit<GameProps, 'level'>) {
  const { l } = useI18n()
  const [rounds] = useState(make)
  const [i, setI] = useState(0)
  const [misses, setMisses] = useState(0)
  const [wrong, setWrong] = useState<string | null>(null)
  const [right, setRight] = useState(false)
  const r = rounds[i]

  useEffect(() => {
    say(r.speakText)
  }, [i]) // eslint-disable-line react-hooks/exhaustive-deps

  function choose(key: string) {
    if (right) return
    if (key !== r.answer) {
      setWrong(key)
      setMisses((m) => m + 1)
      say(l('حاول مرة أخرى', 'Try again'))
      return
    }
    setRight(true)
    say(l('أحسنت!', 'Well done!'))
    setTimeout(() => {
      setRight(false)
      setWrong(null)
      if (i + 1 < rounds.length) setI(i + 1)
      else onFinish(starsFor(misses))
    }, 900)
  }

  return (
    <div className="game">
      <p className="round">{i + 1} / {rounds.length}</p>
      <div className="prompt">{r.prompt}</div>
      <button type="button" className="link" onClick={() => say(r.speakText)}>🔊 {l('اسمع السؤال', 'Hear the question')}</button>
      <div className="choices">
        {r.options.map((o) => (
          <button
            key={o.key}
            type="button"
            aria-label={o.label}
            className={`choice${wrong === o.key ? ' wrong' : ''}${right && o.key === r.answer ? ' right' : ''}`}
            onClick={() => choose(o.key)}
          >
            {o.view}
          </button>
        ))}
      </div>
      <p role="status" className="feedback">{right ? l('أحسنت! 🎉', 'Well done! 🎉') : wrong ? l('حاول مرة أخرى 💪', 'Try again 💪') : ''}</p>
    </div>
  )
}

export const options = <T,>(answer: T, pool: T[], level: number, keyOf: (t: T) => string) =>
  shuffle([answer, ...sample(pool.filter((p) => keyOf(p) !== keyOf(answer)), level)])

// ---------------------------------------------------------------- word data
export type W = { emoji: string; word: string; letter: string }
export const WORDS: Record<Lang, W[]> = {
  ar: [
    ['أ', '🐰', 'أرنب'], ['ب', '🦆', 'بطة'], ['ت', '🍎', 'تفاحة'], ['ج', '🐪', 'جمل'], ['ح', '🐴', 'حصان'], ['خ', '🐑', 'خروف'],
    ['د', '🐻', 'دب'], ['ز', '🦒', 'زرافة'], ['س', '🐟', 'سمكة'], ['ش', '☀️', 'شمس'], ['ف', '🐘', 'فيل'], ['ق', '🐱', 'قطة'],
    ['ك', '🍰', 'كعكة'], ['م', '🍌', 'موز'], ['ن', '🐝', 'نحلة'], ['و', '🌹', 'وردة'],
  ].map(([letter, emoji, word]) => ({ letter, emoji, word })),
  en: [
    ['A', '🍎', 'apple'], ['B', '⚽', 'ball'], ['C', '🐱', 'cat'], ['D', '🐶', 'dog'], ['E', '🐘', 'elephant'], ['F', '🐟', 'fish'],
    ['G', '🍇', 'grapes'], ['H', '🏠', 'house'], ['K', '🪁', 'kite'], ['L', '🦁', 'lion'], ['M', '🌙', 'moon'], ['S', '☀️', 'sun'],
    ['T', '🌳', 'tree'], ['Z', '🦓', 'zebra'],
  ].map(([letter, emoji, word]) => ({ letter, emoji, word })),
}

// ---------------------------------------------------------------- put things in order (routines, sentences)
export type Step = { key: string; view: ReactNode; label: string }
export function Sequence({ rounds, prompt, onFinish, say }: { rounds: Step[][]; prompt: string } & Omit<GameProps, 'level'>) {
  const { l } = useI18n()
  const [r, setR] = useState(0)
  const [placed, setPlaced] = useState<Step[]>([])
  const [shuffled, setShuffled] = useState(() => shuffle(rounds[0]))
  const [misses, setMisses] = useState(0)
  const [wrong, setWrong] = useState<string | null>(null)
  const steps = rounds[r]

  function tap(s: Step) {
    if (s.key !== steps[placed.length].key) {
      setWrong(s.key)
      setMisses((m) => m + 1)
      say(l('حاول مرة أخرى', 'Try again'))
      return
    }
    setWrong(null)
    const next = [...placed, s]
    setPlaced(next)
    say(s.label)
    if (next.length === steps.length) {
      setTimeout(() => {
        if (r + 1 < rounds.length) {
          setR(r + 1)
          setPlaced([])
          setShuffled(shuffle(rounds[r + 1]))
        } else onFinish(starsFor(misses))
      }, 1000)
    }
  }

  return (
    <div className="game">
      <p className="prompt-text">{prompt}</p>
      <ol className="placed" aria-label={l('ما رتبته', 'Your order')}>
        {steps.map((s, i) => <li key={s.key} className={placed[i] ? 'filled' : ''}>{placed[i] ? placed[i].view : i + 1}</li>)}
      </ol>
      <div className="choices">
        {shuffled.filter((s) => !placed.includes(s)).map((s) => (
          <button key={s.key} type="button" className={`choice${wrong === s.key ? ' wrong' : ''}`} onClick={() => tap(s)} aria-label={s.label}>{s.view}</button>
        ))}
      </div>
      <p role="status" className="feedback">{wrong ? l('ليست هذه الخطوة التالية، جرّب غيرها 💪', 'Not the next one, try another 💪') : ''}</p>
    </div>
  )
}

