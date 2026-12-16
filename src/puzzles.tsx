import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useI18n } from './lib.ts'
import { makeMaze } from './maze.ts'
import { ChoiceGame, Sequence, WORDS, options, sample, shuffle, starsFor, tone, type GameProps } from './engine.tsx'

// Puzzles and attention/motor games. Every one has 3 levels; none punishes mistakes.

// ---------------------------------------------------------------- jigsaw: tap two pieces to swap them
function GardenScene() {
  return (
    <g>
      <rect width="300" height="300" fill="#E4F6FD" />
      <circle cx="60" cy="60" r="32" fill="#FFD54F" />
      <ellipse cx="200" cy="55" rx="45" ry="18" fill="#fff" /><ellipse cx="230" cy="45" rx="30" ry="16" fill="#fff" />
      <rect y="200" width="300" height="100" fill="#8BD17C" />
      <rect x="215" y="140" width="18" height="70" fill="#8D6E63" /><circle cx="224" cy="125" r="40" fill="#4CAF50" />
      <polygon points="40,200 90,150 140,200" fill="#F7A1CF" /><rect x="52" y="200" width="76" height="55" fill="#9D8CF2" />
      <rect x="80" y="220" width="20" height="35" fill="#5B48C2" />
      <circle cx="170" cy="250" r="10" fill="#F7A1CF" /><circle cx="250" cy="255" r="10" fill="#FFD54F" /><circle cx="200" cy="275" r="9" fill="#79D3F7" />
      <text x="150" y="120" fontSize="34">🦋</text><text x="255" y="290" fontSize="26">🐞</text><text x="15" y="290" fontSize="30">🌷</text>
    </g>
  )
}
function SeaScene() {
  return (
    <g>
      <rect width="300" height="300" fill="#E4F6FD" />
      <circle cx="240" cy="55" r="30" fill="#FFD54F" />
      <rect y="120" width="300" height="180" fill="#79D3F7" />
      <path d="M0 120 Q25 105 50 120 T100 120 T150 120 T200 120 T250 120 T300 120 V135 H0Z" fill="#4FC3F7" />
      <polygon points="60,110 140,110 125,130 75,130" fill="#8D6E63" /><polygon points="100,60 100,105 135,105" fill="#fff" /><rect x="98" y="58" width="4" height="52" fill="#5D4037" />
      <rect y="265" width="300" height="35" fill="#FFE0A3" />
      <text x="30" y="200" fontSize="34">🐠</text><text x="190" y="180" fontSize="44">🐳</text><text x="120" y="245" fontSize="30">🐙</text>
      <text x="240" y="292" fontSize="26">🐚</text><text x="20" y="292" fontSize="26">⭐</text><text x="150" y="40" fontSize="28">🕊️</text>
    </g>
  )
}

function Jigsaw({ level, onFinish, say, scene }: GameProps & { scene: 'garden' | 'sea' }) {
  const { l } = useI18n()
  const [cols, rows] = level === 1 ? [2, 2] : level === 2 ? [3, 2] : [3, 3]
  const n = cols * rows
  const [order, setOrder] = useState(() => {
    let o = shuffle([...Array(n).keys()])
    while (o.every((v, i) => v === i)) o = shuffle(o)
    return o
  })
  const [sel, setSel] = useState<number | null>(null)
  const [swaps, setSwaps] = useState(0)
  const Scene = scene === 'garden' ? GardenScene : SeaScene
  const w = 300 / cols
  const h = 300 / rows
  const solved = order.every((v, i) => v === i)

  function tap(i: number) {
    if (solved) return
    if (sel === null) return setSel(i)
    if (sel === i) return setSel(null)
    const o = [...order]
    ;[o[sel], o[i]] = [o[i], o[sel]]
    setOrder(o)
    setSel(null)
    setSwaps(swaps + 1)
    if (o[i] === i || o[sel] === sel) say(l('أحسنت!', 'Nice!'))
    if (o.every((v, k) => v === k)) setTimeout(() => onFinish(starsFor(Math.max(0, swaps + 1 - n) >> 1)), 700)
  }

  return (
    <div className="game">
      <p className="prompt-text">{l('اضغط قطعتين لتبديل مكانهما حتى تكتمل الصورة.', 'Tap two pieces to swap them until the picture is complete.')}</p>
      <div className="jigsaw-wrap" dir="ltr">
        <div className={`jigsaw cols-${cols}`}>
          {order.map((piece, i) => (
            <button key={i} type="button" className={`piece${sel === i ? ' selected' : ''}${piece === i ? ' placed-ok' : ''}`} onClick={() => tap(i)}
              aria-label={l(`قطعة ${i + 1}`, `Piece ${i + 1}`)} aria-pressed={sel === i}>
              <svg viewBox={`${(piece % cols) * w} ${Math.floor(piece / cols) * h} ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true"><Scene /></svg>
            </button>
          ))}
        </div>
        <div className="jigsaw-preview" aria-label={l('الصورة الكاملة', 'The full picture')}>
          <svg viewBox="0 0 300 300" aria-hidden="true"><Scene /></svg>
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- shadow match, odd one out, letter sounds (choice engine)
const SHADOWS = ['🐘', '🦒', '🐇', '🐢', '🦋', '🐟', '✈️', '🚲', '☂️', '🎸', '🍐', '🌵', '⭐', '🏠', '🔑', '🦆']
function ShadowMatch({ level, onFinish, say }: GameProps) {
  const { l } = useI18n()
  const make = () =>
    sample(SHADOWS, 5).map((e) => ({
      prompt: <span className="big-emoji silhouette" role="img" aria-label={l('ظل', 'A shadow')}>{e}</span>,
      speakText: l('أي صورة لها هذا الظل؟', 'Which picture has this shadow?'),
      options: options(e, SHADOWS, level, (x) => x).map((o) => ({ key: o, view: <span className="big-emoji">{o}</span>, label: o })),
      answer: e,
    }))
  return <ChoiceGame make={make} onFinish={onFinish} say={say} />
}

const GROUPS = [
  ['🍎', '🍌', '🍇', '🍓', '🍐', '🍊'], ['🐶', '🐱', '🐰', '🐻', '🦁', '🐸'], ['🚗', '🚌', '🚲', '✈️', '🚂', '🚤'],
  ['👕', '👖', '👗', '🧢', '🧦', '👟'], ['⚽', '🏀', '🎾', '🏐', '🏈', '🥎'], ['🌹', '🌻', '🌷', '🌼', '🌸', '💐'],
]
function OddOneOut({ level, onFinish, say }: GameProps) {
  const { l } = useI18n()
  const make = () =>
    Array.from({ length: 5 }, () => {
      const [a, b] = sample(GROUPS, 2)
      const odd = sample(b, 1)[0]
      const set = shuffle([...sample(a, level + 1), odd])
      return {
        prompt: <p className="prompt-text">{l('أي صورة مختلفة عن الباقي؟', 'Which picture is different?')}</p>,
        speakText: l('أي صورة مختلفة عن الباقي؟', 'Which picture is different?'),
        options: set.map((o) => ({ key: o, view: <span className="big-emoji">{o}</span>, label: o })),
        answer: odd,
      }
    })
  return <ChoiceGame make={make} onFinish={onFinish} say={say} />
}

function LetterSounds({ level, onFinish, say }: GameProps) {
  const { l, lang } = useI18n()
  const letters = WORDS[lang].map((w) => w.letter)
  const make = () =>
    sample(letters, 5).map((x) => ({
      prompt: <span className="big-emoji" aria-hidden="true">👂</span>,
      speakText: x,
      options: options(x, letters, level + 1, (y) => y).map((o) => ({ key: o, view: <span className="big-letter small">{o}</span>, label: o })),
      answer: x,
    }))
  return (
    <>
      <p className="muted center">{l('اسمع الحرف ثم اختره.', 'Listen to the letter, then pick it.')}</p>
      <ChoiceGame make={make} onFinish={onFinish} say={say} />
    </>
  )
}

// ---------------------------------------------------------------- order by size
function SizeOrder({ level, onFinish, say }: GameProps) {
  const { l } = useI18n()
  const n = level + 2
  const [rounds] = useState(() =>
    sample(['🐻', '🌳', '🎈', '🍎', '🐟', '🏠', '⭐'], 3).map((e) =>
      Array.from({ length: n }, (_, k) => ({ key: `${e}${k}`, label: String(k + 1), view: <span className={`size-${k + 6 - n}`} aria-hidden="true">{e}</span> })),
    ),
  )
  return <Sequence rounds={rounds} prompt={l('رتّب من الأصغر إلى الأكبر.', 'Order from smallest to biggest.')} onFinish={onFinish} say={say} />
}

// ---------------------------------------------------------------- what's missing (look as long as you like, then guess)
const MISSING_POOL = ['🍎', '🚗', '🐱', '⚽', '🌙', '🎈', '🧸', '🍌', '🐟', '🌻', '✏️', '🔔']
function WhatsMissing({ level, onFinish, say }: GameProps) {
  const { l } = useI18n()
  const make = () => {
    const set = sample(MISSING_POOL, level + 2)
    const gone = sample(set, 1)[0]
    return { set, gone, choices: shuffle([gone, ...sample(MISSING_POOL.filter((x) => !set.includes(x)), 2)]) }
  }
  const [round, setRound] = useState(0)
  const [r, setR] = useState(make)
  const [phase, setPhase] = useState<'look' | 'guess'>('look')
  const [misses, setMisses] = useState(0)
  const [wrong, setWrong] = useState<string | null>(null)
  useEffect(() => { say(phase === 'look' ? l('انظر جيداً وتذكّر.', 'Look carefully and remember.') : l('ما الذي اختفى؟', 'What is missing?')) }, [phase, round]) // eslint-disable-line react-hooks/exhaustive-deps

  function pick(x: string) {
    if (x !== r.gone) {
      setWrong(x)
      setMisses(misses + 1)
      return
    }
    say(l('أحسنت!', 'Well done!'))
    setWrong(null)
    if (round + 1 >= 4) return setTimeout(() => onFinish(starsFor(misses)), 600)
    setRound(round + 1)
    setR(make())
    setPhase('look')
  }

  return (
    <div className="game">
      <p className="round">{round + 1} / 4</p>
      <div className="prompt"><span className="emoji-row">{r.set.map((x) => (phase === 'guess' && x === r.gone ? '❓' : x)).join(' ')}</span></div>
      {phase === 'look' ? (
        <button type="button" className="primary big" onClick={() => setPhase('guess')}>👀 {l('تذكّرت، جاهز!', "I remember, I'm ready!")}</button>
      ) : (
        <div className="choices">
          {r.choices.map((x) => <button key={x} type="button" className={`choice${wrong === x ? ' wrong' : ''}`} onClick={() => pick(x)} aria-label={x}><span className="big-emoji">{x}</span></button>)}
        </div>
      )}
    </div>
  )
}

// ---------------------------------------------------------------- maze (new every time, always solvable)
function Maze({ level, onFinish, say }: GameProps) {
  const { l } = useI18n()
  const n = [4, 6, 8][level - 1]
  const [cells] = useState(() => makeMaze(n))
  const [pos, setPos] = useState(0)
  const [trail, setTrail] = useState(() => new Set([0]))
  const [bumps, setBumps] = useState(0)
  const done = pos === n * n - 1

  function move(dir: 't' | 'r' | 'b' | 'l') {
    if (done) return
    if (cells[pos][dir]) { setBumps(bumps + 1); return }
    const to = pos + (dir === 't' ? -n : dir === 'b' ? n : dir === 'l' ? -1 : 1)
    setPos(to)
    setTrail(new Set(trail).add(to))
    if (to === n * n - 1) { say(l('وصلت! أحسنت!', 'You made it! Well done!')); setTimeout(() => onFinish(starsFor(Math.floor(bumps / 3))), 800) }
  }
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const d = ({ ArrowUp: 't', ArrowDown: 'b', ArrowLeft: 'l', ArrowRight: 'r' } as Record<string, 't' | 'r' | 'b' | 'l'>)[e.key]
      if (d) { e.preventDefault(); move(d) }
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  })

  return (
    <div className="game">
      <p className="prompt-text">{l('أوصل الأرنب إلى الجزرة 🥕', 'Help the rabbit reach the carrot 🥕')}</p>
      <div className={`maze n-${n}`} dir="ltr" role="img" aria-label={l('متاهة', 'Maze')}>
        {cells.map((c, i) => (
          <div key={i} className={`mz${c.t ? ' wt' : ''}${c.r ? ' wr' : ''}${c.b ? ' wb' : ''}${c.l ? ' wl' : ''}${trail.has(i) ? ' trail' : ''}`}>
            {i === pos ? '🐰' : i === n * n - 1 ? '🥕' : ''}
          </div>
        ))}
      </div>
      <div className="pad" dir="ltr">
        <span /><button type="button" onClick={() => move('t')} aria-label={l('أعلى', 'Up')}>⬆️</button><span />
        <button type="button" onClick={() => move('l')} aria-label={l('يسار', 'Left')}>⬅️</button>
        <span />
        <button type="button" onClick={() => move('r')} aria-label={l('يمين', 'Right')}>➡️</button>
        <span /><button type="button" onClick={() => move('b')} aria-label={l('أسفل', 'Down')}>⬇️</button><span />
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- catch the star (go / no-go): tap the star, let the others pass
function CatchStar({ level, onFinish, say }: GameProps) {
  const { l } = useI18n()
  const [started, setStarted] = useState(false)
  const [items] = useState(() => shuffle([...Array(8).fill('⭐'), ...sample(['🌙', '☁️', '🌸', '🍎', '🎈', '🌙'], 6)]) as string[])
  const [i, setI] = useState(0)
  const [shown, setShown] = useState(true)
  const [msg, setMsg] = useState('')
  const right = useRef(0)
  const tapped = useRef(false)
  const showMs = [2800, 2100, 1600][level - 1]

  useEffect(() => {
    if (!started) return
    if (i >= items.length) {
      const pct = right.current / items.length
      onFinish(pct >= 0.9 ? 3 : pct >= 0.7 ? 2 : 1)
      return
    }
    tapped.current = false
    setShown(true)
    const hide = setTimeout(() => {
      if (!tapped.current && items[i] !== '⭐') right.current++ // waited correctly
      setShown(false)
    }, showMs)
    const next = setTimeout(() => setI(i + 1), showMs + 600)
    return () => { clearTimeout(hide); clearTimeout(next) }
  }, [started, i]) // eslint-disable-line react-hooks/exhaustive-deps

  function tap() {
    if (!shown || tapped.current || i >= items.length) return
    tapped.current = true
    if (items[i] === '⭐') { right.current++; setMsg(l('أمسكتها! ⭐', 'Got it! ⭐')); say(l('أحسنت', 'Nice')) }
    else setMsg(l('انتظر النجمة فقط 🙂', 'Wait for the star only 🙂'))
    setShown(false)
  }

  if (!started)
    return (
      <div className="game">
        <p className="prompt-text">{l('اضغط على النجمة ⭐ فقط. إذا ظهر شيء آخر، انتظر ولا تضغط.', 'Tap only the star ⭐. If something else appears, wait and do not tap.')}</p>
        <button type="button" className="primary big" onClick={() => { setStarted(true); say(l('استعد!', 'Get ready!')) }}>▶ {l('ابدأ', 'Start')}</button>
      </div>
    )
  return (
    <div className="game">
      <p className="round">{Math.min(i + 1, items.length)} / {items.length}</p>
      <button type="button" className="stage" onClick={tap} aria-label={l('اضغط إذا كانت نجمة', 'Tap if it is a star')}>
        <span className={`big-emoji huge${shown ? ' pop-in' : ''}`}>{shown && i < items.length ? items[i] : ''}</span>
      </button>
      <p role="status" className="feedback">{msg}</p>
    </div>
  )
}

// ---------------------------------------------------------------- follow the colours (working memory)
const PADS = [
  { key: 'red', ar: 'أحمر', en: 'red', hz: 329.63 }, { key: 'blue', ar: 'أزرق', en: 'blue', hz: 392 },
  { key: 'green', ar: 'أخضر', en: 'green', hz: 440 }, { key: 'yellow', ar: 'أصفر', en: 'yellow', hz: 523.25 },
]
function Simon({ level, onFinish, say, sound }: GameProps) {
  const { l } = useI18n()
  const target = [3, 4, 6][level - 1]
  const [seq] = useState(() => Array.from({ length: target }, () => Math.floor(Math.random() * 4)))
  const [len, setLen] = useState(2)
  const [lit, setLit] = useState<number | null>(null)
  const [playing, setPlaying] = useState(false)
  const [input, setInput] = useState<number[]>([])
  const [misses, setMisses] = useState(0)
  const [msg, setMsg] = useState('')

  async function play(n = len) {
    setPlaying(true)
    setInput([])
    for (let k = 0; k < n; k++) {
      await new Promise((r) => setTimeout(r, 350))
      setLit(seq[k])
      if (sound) tone(PADS[seq[k]].hz, 450)
      await new Promise((r) => setTimeout(r, 600))
      setLit(null)
    }
    setPlaying(false)
  }
  useEffect(() => { play() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  function press(p: number) {
    if (playing) return
    if (sound) tone(PADS[p].hz, 250)
    const next = [...input, p]
    if (seq[next.length - 1] !== p) {
      setMisses(misses + 1)
      setMsg(l('لنشاهد مرة أخرى 👀', "Let's watch again 👀"))
      setTimeout(() => play(), 700)
      return
    }
    setInput(next)
    if (next.length === len) {
      if (len === target) { say(l('ذاكرة رائعة!', 'Amazing memory!')); setTimeout(() => onFinish(starsFor(misses)), 600); return }
      setMsg(l('أحسنت! الآن واحد زيادة.', 'Well done! Now one more.'))
      setLen(len + 1)
      setTimeout(() => play(len + 1), 900)
    }
  }

  return (
    <div className="game">
      <p className="prompt-text">{playing ? l('شاهد الألوان…', 'Watch the colours…') : l('دورك! اضغط بنفس الترتيب.', 'Your turn! Press in the same order.')}</p>
      <p className="round">{l(`الطول: ${len} من ${target}`, `Length: ${len} of ${target}`)}</p>
      <div className="simon" dir="ltr">
        {PADS.map((p, k) => (
          <button key={p.key} type="button" className={`pad-${p.key}${lit === k ? ' lit' : ''}`} onClick={() => press(k)} disabled={playing} aria-label={l(p.ar, p.en)} />
        ))}
      </div>
      <button type="button" className="link" onClick={() => play()} disabled={playing}>🔁 {l('أعد العرض', 'Show again')}</button>
      <p role="status" className="feedback">{msg}</p>
    </div>
  )
}

// ---------------------------------------------------------------- tracing letters, numbers and shapes with a finger
const SHAPE_PATHS: Record<string, (c: CanvasRenderingContext2D) => void> = {
  line: (c) => { c.moveTo(50, 150); c.lineTo(250, 150) },
  zigzag: (c) => { c.moveTo(40, 190); [[90, 110], [140, 190], [190, 110], [250, 190]].forEach(([x, y]) => c.lineTo(x, y)) },
  wave: (c) => { c.moveTo(30, 150); c.bezierCurveTo(80, 60, 120, 240, 160, 150); c.bezierCurveTo(200, 60, 240, 240, 275, 150) },
  circle: (c) => { c.arc(150, 150, 95, 0, Math.PI * 2) },
  square: (c) => { c.rect(60, 60, 180, 180) },
  triangle: (c) => { c.moveTo(150, 45); c.lineTo(255, 245); c.lineTo(45, 245); c.closePath() },
}
const LETTERS = { ar: 'أ ب ت ث ج ح خ د ذ ر ز س ش ص ط ع ف ق ك ل م ن ه و ي'.split(' '), en: 'A B C D E F G H I J K L M N O P Q R S T U V W X Y Z'.split(' ') }
const DIGITS = { ar: '٠ ١ ٢ ٣ ٤ ٥ ٦ ٧ ٨ ٩'.split(' '), en: '0 1 2 3 4 5 6 7 8 9'.split(' ') }

function drawGuide(c: CanvasRenderingContext2D, item: string, width: number) {
  c.clearRect(0, 0, 300, 300)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  if (SHAPE_PATHS[item]) {
    c.beginPath()
    SHAPE_PATHS[item](c)
    c.lineWidth = width
    c.stroke()
  } else {
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = `700 230px 'Segoe UI', 'Noto Sans Arabic', Tahoma, sans-serif`
    c.fillText(item, 150, 160)
    if (width > 0) { c.lineWidth = width; c.strokeText(item, 150, 160) }
  }
}

function Trace({ level, onFinish, say, set }: GameProps & { set: 'letters' | 'numbers' | 'shapes' }) {
  const { l, lang } = useI18n()
  const pool = set === 'shapes' ? (level === 1 ? ['line', 'wave', 'circle'] : Object.keys(SHAPE_PATHS)) : set === 'numbers' ? DIGITS[lang] : LETTERS[lang]
  const [items] = useState(() => (set === 'shapes' ? pool.slice(0, level + 2) : sample(pool, level + 2)))
  const [k, setK] = useState(0)
  const [misses, setMisses] = useState(0)
  const [msg, setMsg] = useState('')
  const guide = useRef<HTMLCanvasElement>(null)
  const draw = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)
  const brush = [34, 28, 22][level - 1]
  const item = items[k]

  useEffect(() => {
    const g = guide.current!.getContext('2d')!
    g.fillStyle = '#E4DEF7'
    g.strokeStyle = '#E4DEF7'
    drawGuide(g, item, SHAPE_PATHS[item] ? 26 : 0)
    draw.current!.getContext('2d')!.clearRect(0, 0, 300, 300)
    setMsg('')
    say(SHAPE_PATHS[item] ? l('تتبّع الشكل بإصبعك', 'Trace the shape with your finger') : item)
  }, [k]) // eslint-disable-line react-hooks/exhaustive-deps

  const point = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    return [((e.clientX - r.left) / r.width) * 300, ((e.clientY - r.top) / r.height) * 300]
  }
  function down(e: React.PointerEvent<HTMLCanvasElement>) {
    drawing.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    const c = draw.current!.getContext('2d')!
    const [x, y] = point(e)
    c.strokeStyle = '#6C5AD6'
    c.lineWidth = brush
    c.lineCap = 'round'
    c.lineJoin = 'round'
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x + 0.1, y)
    c.stroke()
  }
  function moveP(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current) return
    const c = draw.current!.getContext('2d')!
    const [x, y] = point(e)
    c.lineTo(x, y)
    c.stroke()
  }
  function up() {
    if (!drawing.current) return
    drawing.current = false
    // coverage of the guide by the child's strokes, and how much was drawn far outside it
    const mask = document.createElement('canvas')
    mask.width = mask.height = 300
    const m = mask.getContext('2d')!
    drawGuide(m, item, SHAPE_PATHS[item] ? 26 : 0)
    const tol = document.createElement('canvas')
    tol.width = tol.height = 300
    const t = tol.getContext('2d')!
    drawGuide(t, item, (SHAPE_PATHS[item] ? 26 : 0) + brush * 1.6)
    const md = m.getImageData(0, 0, 300, 300).data
    const td = t.getImageData(0, 0, 300, 300).data
    const dd = draw.current!.getContext('2d')!.getImageData(0, 0, 300, 300).data
    let need = 0, got = 0, drawn = 0, outside = 0
    for (let y = 0; y < 300; y += 6)
      for (let x = 0; x < 300; x += 6) {
        const a = (y * 300 + x) * 4 + 3
        if (md[a] > 0) { need++; if (dd[a] > 0) got++ }
        if (dd[a] > 0) { drawn++; if (td[a] === 0) outside++ }
      }
    const coverage = need ? got / need : 0
    const neat = drawn ? 1 - outside / drawn : 0
    if (coverage >= [0.6, 0.7, 0.75][level - 1] && neat >= 0.6) {
      say(l('رائع!', 'Great!'))
      setMsg(l('رائع! ✨', 'Great! ✨'))
      setTimeout(() => (k + 1 < items.length ? setK(k + 1) : onFinish(starsFor(misses))), 800)
    } else setMsg(neat < 0.6 ? l('حاول أن تبقى على الخط 🙂', 'Try to stay on the line 🙂') : l('أكمل، أنت قريب! ✏️', 'Keep going, almost there! ✏️'))
  }

  return (
    <div className="game">
      <p className="round">{k + 1} / {items.length}</p>
      <div className="trace">
        <canvas ref={guide} width={300} height={300} aria-hidden="true" />
        <canvas ref={draw} width={300} height={300} onPointerDown={down} onPointerMove={moveP} onPointerUp={up} onPointerCancel={up}
          aria-label={l('مساحة التتبع: ارسم فوق الشكل بإصبعك', 'Tracing area: draw over the shape with your finger')} />
      </div>
      <div className="form-actions center">
        <button type="button" className="secondary" onClick={() => { draw.current!.getContext('2d')!.clearRect(0, 0, 300, 300); setMsg('') }}>🧽 {l('امسح', 'Clear')}</button>
        <button type="button" className="link" onClick={() => { setMisses(misses + 1); if (k + 1 < items.length) setK(k + 1); else onFinish(starsFor(misses + 1)) }}>{l('التالي', 'Next')} ⏭</button>
      </div>
      <p role="status" className="feedback">{msg}</p>
    </div>
  )
}

export const PUZZLES: Record<string, (p: GameProps) => ReactNode> = {
  'puzzle-jigsaw-garden': (p) => <Jigsaw {...p} scene="garden" />,
  'puzzle-jigsaw-sea': (p) => <Jigsaw {...p} scene="sea" />,
  'puzzle-shadow-match': (p) => <ShadowMatch {...p} />,
  'puzzle-odd-one-out': (p) => <OddOneOut {...p} />,
  'puzzle-maze': (p) => <Maze {...p} />,
  'puzzle-size-order': (p) => <SizeOrder {...p} />,
  'puzzle-whats-missing': (p) => <WhatsMissing {...p} />,
  'game-catch-star': (p) => <CatchStar {...p} />,
  'game-simon-colors': (p) => <Simon {...p} />,
  'game-trace-letters': (p) => <Trace {...p} set="letters" />,
  'game-trace-numbers': (p) => <Trace {...p} set="numbers" />,
  'game-trace-shapes': (p) => <Trace {...p} set="shapes" />,
  'game-letter-sounds': (p) => <LetterSounds {...p} />,
}
