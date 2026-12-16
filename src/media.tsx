import { useEffect, useRef, useState } from 'react'
import { useI18n } from './lib.ts'
import { noteHz, shuffle, starsFor, tone } from './engine.tsx'
import { Mascot } from './Mascot.tsx'

type Say = (t: string) => void
const BEAT = 420 // ms per note in songs

// ---------------------------------------------------------------- animated, narrated educational video made of scenes
export function Watch({ scenes, onFinish, say }: { scenes: string[][]; onFinish: () => void; say: Say }) {
  const { l } = useI18n()
  const [i, setI] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [ended, setEnded] = useState(false)
  const [emojis, caption, motion = 'in'] = scenes[Math.min(i, scenes.length - 1)]

  useEffect(() => {
    if (!playing || ended) return
    say(caption)
    // long enough for the narration to finish, never rushed
    const t = setTimeout(() => (i + 1 < scenes.length ? setI(i + 1) : setEnded(true)), Math.max(3500, caption.length * 85 + 1200))
    return () => clearTimeout(t)
  }, [i, playing, ended]) // eslint-disable-line react-hooks/exhaustive-deps

  const go = (k: number) => { setEnded(false); setI(Math.max(0, Math.min(scenes.length - 1, k))) }
  return (
    <div className="watch">
      <div className="screen" aria-live="polite">
        {ended ? (
          <div className="scene"><Mascot mood="cheer" size={120} /><p className="caption">{l('النهاية! 🎉', 'The end! 🎉')}</p></div>
        ) : (
          <div className="scene" key={i}>
            <span className={`scene-art m-${motion}`} aria-hidden="true">{emojis}</span>
            <p className="caption">{caption}</p>
          </div>
        )}
        <div className="progress" aria-hidden="true"><span className="fill" style={{ ['--w' as string]: `${((ended ? scenes.length : i + 1) / scenes.length) * 100}%` }} /></div>
      </div>
      <div className="controls" dir="ltr">
        <button type="button" className="secondary" onClick={() => go(i - 1)} aria-label={l('السابق', 'Previous')}>⏮</button>
        <button type="button" className="primary" onClick={() => { if (ended) { go(0); setPlaying(true) } else setPlaying(!playing) }} aria-label={playing && !ended ? l('إيقاف مؤقت', 'Pause') : l('تشغيل', 'Play')}>
          {ended ? '🔁' : playing ? '⏸' : '▶'}
        </button>
        <button type="button" className="secondary" onClick={() => (i + 1 < scenes.length ? go(i + 1) : setEnded(true))} aria-label={l('التالي', 'Next')}>⏭</button>
        <button type="button" className="secondary" onClick={() => say(caption)} aria-label={l('اسمع مرة أخرى', 'Hear again')}>🔊</button>
      </div>
      {ended && <button type="button" className="primary big" onClick={onFinish}>✔ {l('شاهدت الفيديو', 'I watched it')}</button>}
    </div>
  )
}

// ---------------------------------------------------------------- sing-along: melody played in the browser, lyrics highlighted
export function Song({ lines, onFinish, say, sound = true }: { lines: string[][]; onFinish: () => void; say: Say; sound?: boolean }) {
  const { l } = useI18n()
  const [line, setLine] = useState(-1)
  const [words, setWords] = useState(false)
  const stop = useRef(false)

  async function play() {
    stop.current = false
    for (let k = 0; k < lines.length && !stop.current; k++) {
      setLine(k)
      const [, lyric, notes = ''] = lines[k]
      if (words) { say(lyric); await new Promise((r) => setTimeout(r, Math.max(1500, lyric.length * 80))) }
      let at = 0
      for (const n of notes.split(/\s+/).filter(Boolean)) {
        const [name, len = '1'] = n.split(':')
        const ms = BEAT * Number(len)
        if (name !== '-' && sound) tone(noteHz(name), ms * 0.95, at / 1000)
        at += ms
      }
      await new Promise((r) => setTimeout(r, Math.max(at, 1600) + 250))
    }
    if (!stop.current) setLine(lines.length)
  }
  useEffect(() => () => { stop.current = true }, [])

  return (
    <div className="song">
      <Mascot mood="sing" size={90} />
      <ol className="lyrics">
        {lines.map(([e, lyric], k) => <li key={k} className={k === line ? 'now' : k < line ? 'sung' : ''}><span aria-hidden="true">{e}</span> {lyric}</li>)}
      </ol>
      {!sound && <p className="muted">{l('الصوت مغلق من الإعدادات: غنّوا معاً بالكلمات.', 'Sound is off in settings: sing the words together.')}</p>}
      <div className="form-actions center">
        <button type="button" className="primary big" onClick={() => { stop.current = true; setTimeout(play, 50) }}>▶ {line >= 0 ? l('غنّ مرة أخرى', 'Sing again') : l('لنغنِّ!', "Let's sing!")}</button>
        <label className="check"><input type="checkbox" checked={words} onChange={(e) => setWords(e.target.checked)} /> 🗣️ {l('اقرأ الكلمات قبل اللحن', 'Read the words before the tune')}</label>
      </div>
      {line >= lines.length && <button type="button" className="primary" onClick={onFinish}>🎉 {l('غنّيت!', 'I sang it!')}</button>}
    </div>
  )
}

// ---------------------------------------------------------------- interactive lesson: learn a little, then try a question
export function Lesson({ steps, onFinish, say }: { steps: string[][]; onFinish: (stars: number) => void; say: Say }) {
  const { l } = useI18n()
  const [i, setI] = useState(0)
  const [misses, setMisses] = useState(0)
  const [wrong, setWrong] = useState<string | null>(null)
  const [right, setRight] = useState(false)
  const [kind, emoji, text, ...answers] = steps[i]
  const [opts] = useState(() => steps.map((s) => (s[0] === 'ask' ? shuffle(s.slice(3)) : [])))
  useEffect(() => { say(text) }, [i]) // eslint-disable-line react-hooks/exhaustive-deps

  const next = () => { setWrong(null); setRight(false); if (i + 1 < steps.length) setI(i + 1); else onFinish(starsFor(misses)) }
  function choose(a: string) {
    if (right) return
    if (a !== answers[0]) { setWrong(a); setMisses(misses + 1); say(l('حاول مرة أخرى', 'Try again')); return }
    setRight(true)
    say(l('أحسنت!', 'Well done!'))
    setTimeout(next, 900)
  }

  return (
    <div className="game">
      <p className="round">{i + 1} / {steps.length}</p>
      <div className="prompt"><span className="big-emoji" aria-hidden="true">{emoji}</span><p className="prompt-text">{text}</p></div>
      <button type="button" className="link" onClick={() => say(text)}>🔊 {l('اسمع', 'Listen')}</button>
      {kind === 'ask' ? (
        <div className="choices">
          {opts[i].map((a) => (
            <button key={a} type="button" className={`choice${wrong === a ? ' wrong' : ''}${right && a === answers[0] ? ' right' : ''}`} onClick={() => choose(a)}>
              <span className={/\p{Extended_Pictographic}/u.test(a) ? 'big-emoji' : 'word'}>{a}</span>
            </button>
          ))}
        </div>
      ) : (
        <button type="button" className="primary big" onClick={next}>{l('فهمت ← التالي', 'Got it → next')}</button>
      )}
      <p role="status" className="feedback">{right ? l('أحسنت! 🎉', 'Well done! 🎉') : wrong ? l('حاول مرة أخرى 💪', 'Try again 💪') : ''}</p>
    </div>
  )
}

// ---------------------------------------------------------------- "say it with me": hear a word, try to say it, a grown-up taps how it went
export function SayIt({ words, onFinish, say }: { words: string[][]; onFinish: (stars: number) => void; say: Say }) {
  const { l } = useI18n()
  const [i, setI] = useState(0)
  const [said, setSaid] = useState(0)
  const [tried, setTried] = useState(0)
  const [emoji, word, tip] = words[i]
  useEffect(() => { say(word) }, [i]) // eslint-disable-line react-hooks/exhaustive-deps

  function next(result: 'said' | 'tried' | 'skip') {
    const s = said + (result === 'said' ? 1 : 0)
    const t = tried + (result === 'tried' ? 1 : 0)
    setSaid(s)
    setTried(t)
    if (result !== 'skip') say(result === 'said' ? l('رائع!', 'Brilliant!') : l('محاولة جميلة!', 'Lovely try!'))
    if (i + 1 < words.length) setTimeout(() => setI(i + 1), 700)
    else onFinish(1 + (s + t >= words.length / 2 ? 1 : 0) + (s >= words.length / 2 ? 1 : 0))
  }

  return (
    <div className="game sayit">
      <p className="round">{i + 1} / {words.length}</p>
      <div className="prompt">
        <span className="big-emoji huge" aria-hidden="true">{emoji}</span>
        <p className="say-word">{word}</p>
      </div>
      <button type="button" className="secondary big" onClick={() => say(word)}>🔊 {l('اسمع الكلمة', 'Hear the word')}</button>
      <p className="your-turn">🗣️ {l('دورك! قلها معي.', 'Your turn! Say it with me.')}</p>
      <div className="choices">
        <button type="button" className="choice right-ish" onClick={() => next('said')}><span className="word">👍 {l('قالها!', 'Said it!')}</span></button>
        <button type="button" className="choice" onClick={() => next('tried')}><span className="word">🙂 {l('حاول', 'Tried')}</span></button>
        <button type="button" className="choice" onClick={() => next('skip')}><span className="word">⏭ {l('بعدين', 'Later')}</span></button>
      </div>
      {tip && <p className="tip">💡 {l('لولي الأمر:', 'For grown-ups:')} {tip}</p>}
    </div>
  )
}
