import { useEffect, useState, type ReactNode } from 'react'
import { supabase } from './supabase.ts'
import { useI18n, type Content, type Lang } from './lib.ts'

// Original AMAL games. Gentle feedback, no timers, no failure sounds; stars reward effort (fewer retries = more stars).
type GameProps = { level: 1 | 2 | 3; onFinish: (stars: number) => void; say: (text: string) => void }

const shuffle = <T,>(a: T[]) => {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}
const sample = <T,>(a: T[], n: number) => shuffle(a).slice(0, n)
const rand = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1))
const starsFor = (misses: number) => (misses === 0 ? 3 : misses <= 2 ? 2 : 1)

// ---------------------------------------------------------------- "pick the right answer" engine
type Choice = { key: string; view: ReactNode; label: string }
type Round = { prompt: ReactNode; speakText: string; options: Choice[]; answer: string }

function ChoiceGame({ make, onFinish, say }: { make: () => Round[] } & Omit<GameProps, 'level'>) {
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

const options = <T,>(answer: T, pool: T[], level: number, keyOf: (t: T) => string) =>
  shuffle([answer, ...sample(pool.filter((p) => keyOf(p) !== keyOf(answer)), level)])

// ---------------------------------------------------------------- word data
type W = { emoji: string; word: string; letter: string }
const WORDS: Record<Lang, W[]> = {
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

function Emotions({ level, onFinish, say }: GameProps) {
  const { l } = useI18n()
  const faces = [['😀', 'سعيد', 'happy'], ['😢', 'حزين', 'sad'], ['😠', 'غاضب', 'angry'], ['😨', 'خائف', 'scared'], ['😮', 'متفاجئ', 'surprised'], ['😴', 'نعسان', 'sleepy']]
  const make = () =>
    sample(faces, 5).map((f) => ({
      prompt: <span className="big-emoji" role="img" aria-label={l('وجه', 'a face')}>{f[0]}</span>,
      speakText: l('كيف يشعر هذا الوجه؟', 'How does this face feel?'),
      options: options(f, faces, level, (x) => x[0]).map((o) => ({ key: o[0], view: <span className="word">{l(o[1], o[2])}</span>, label: l(o[1], o[2]) })),
      answer: f[0],
    }))
  return <ChoiceGame make={make} onFinish={onFinish} say={say} />
}

function Counting({ level, onFinish, say }: GameProps) {
  const { l } = useI18n()
  const max = [5, 7, 10][level - 1]
  const make = () =>
    Array.from({ length: 5 }, () => {
      const n = rand(1, max)
      const emoji = sample(['🍎', '⭐', '🐟', '🎈', '🌸', '🚗'], 1)[0]
      const nums = Array.from({ length: max }, (_, k) => k + 1)
      return {
        prompt: <span className="emoji-row" role="img" aria-label={String(n)}>{emoji.repeat(n)}</span>,
        speakText: l('كم عددها؟', 'How many are there?'),
        options: options(n, nums, level, String).map((o) => ({ key: String(o), view: <span className="number">{o}</span>, label: String(o) })),
        answer: String(n),
      }
    })
  return <ChoiceGame make={make} onFinish={onFinish} say={say} />
}

function AddSubtract({ level, onFinish, say }: GameProps) {
  const { l } = useI18n()
  const max = level === 1 ? 5 : 10
  const make = () =>
    Array.from({ length: 5 }, () => {
      const minus = level > 1 && Math.random() < 0.5
      const a = rand(minus ? 2 : 1, minus ? max : max - 1)
      const b = minus ? rand(1, a - 1) : rand(1, max - a)
      const ans = minus ? a - b : a + b
      const nums = Array.from({ length: max + 1 }, (_, k) => k)
      return {
        prompt: (
          <div>
            <span className="emoji-row" aria-hidden="true">{'🍎'.repeat(a)} {minus ? '➖' : '➕'} {'🍎'.repeat(b)}</span>
            <p className="equation" dir="ltr">{a} {minus ? '−' : '+'} {b} = ?</p>
          </div>
        ),
        speakText: minus ? l(`${a} ناقص ${b} يساوي كم؟`, `${a} take away ${b} is?`) : l(`${a} زائد ${b} يساوي كم؟`, `${a} plus ${b} is?`),
        options: options(ans, nums, level + 1, String).map((o) => ({ key: String(o), view: <span className="number">{o}</span>, label: String(o) })),
        answer: String(ans),
      }
    })
  return <ChoiceGame make={make} onFinish={onFinish} say={say} />
}

function Letters({ level, onFinish, say }: GameProps) {
  const { l, lang } = useI18n()
  const words = WORDS[lang]
  const make = () =>
    sample(words, 5).map((w) => ({
      prompt: <span className="big-letter">{w.letter}</span>,
      speakText: l(`أي صورة تبدأ بحرف ${w.letter}؟`, `Which picture starts with ${w.letter}?`),
      options: options(w, words, level, (x) => x.letter).map((o) => ({ key: o.letter, view: <span className="big-emoji">{o.emoji}</span>, label: o.word })),
      answer: w.letter,
    }))
  return <ChoiceGame make={make} onFinish={onFinish} say={say} />
}

function ListenFind({ level, onFinish, say }: GameProps) {
  const { l, lang } = useI18n()
  const words = WORDS[lang]
  const make = () =>
    sample(words, 5).map((w) => ({
      prompt: <span className="big-emoji" aria-hidden="true">👂</span>,
      speakText: w.word,
      options: options(w, words, level, (x) => x.word).map((o) => ({ key: o.word, view: <span className="big-emoji">{o.emoji}</span>, label: o.word })),
      answer: w.word,
    }))
  return (
    <>
      <p className="muted center">{l('اضغط «اسمع السؤال» ثم اختر الصورة.', 'Press “Hear the question”, then pick the picture.')}</p>
      <ChoiceGame make={make} onFinish={onFinish} say={say} />
    </>
  )
}

const SHAPES = [
  { key: 'circle', ar: 'الدائرة', en: 'circle', fem: true },
  { key: 'square', ar: 'المربع', en: 'square', fem: false },
  { key: 'triangle', ar: 'المثلث', en: 'triangle', fem: false },
  { key: 'star', ar: 'النجمة', en: 'star', fem: true },
]
const COLORS = [
  { key: 'red', m: 'الأحمر', f: 'الحمراء', en: 'red', hex: '#d93f3f' },
  { key: 'blue', m: 'الأزرق', f: 'الزرقاء', en: 'blue', hex: '#3e7fd8' },
  { key: 'yellow', m: 'الأصفر', f: 'الصفراء', en: 'yellow', hex: '#e9b824' },
  { key: 'green', m: 'الأخضر', f: 'الخضراء', en: 'green', hex: '#3b9b57' },
]
function ShapeSvg({ shape, color }: { shape: string; color: string }) {
  const body =
    shape === 'circle' ? <circle cx="40" cy="40" r="30" /> :
    shape === 'square' ? <rect x="12" y="12" width="56" height="56" rx="6" /> :
    shape === 'triangle' ? <polygon points="40,8 74,70 6,70" /> :
    <polygon points="40,6 49,30 75,30 54,46 62,72 40,56 18,72 26,46 5,30 31,30" />
  return <svg viewBox="0 0 80 80" width="72" height="72" fill={color} aria-hidden="true">{body}</svg>
}

function ShapesColors({ level, onFinish, say }: GameProps) {
  const { l } = useI18n()
  const make = () =>
    Array.from({ length: 5 }, () => {
      const s = sample(SHAPES, 1)[0]
      const c = sample(COLORS, 1)[0]
      const n = level + 1
      let opts: { s: (typeof SHAPES)[number]; c: (typeof COLORS)[number] }[]
      let text: string
      if (level === 1) {
        opts = shuffle([s, ...sample(SHAPES.filter((x) => x !== s), n - 1)]).map((x) => ({ s: x, c }))
        text = l(`اختر ${s.ar}`, `Find the ${s.en}`)
      } else if (level === 2) {
        opts = shuffle([c, ...sample(COLORS.filter((x) => x !== c), n - 1)]).map((x) => ({ s, c: x }))
        text = l(`اختر ${s.ar} ${s.fem ? c.f : c.m}`, `Find the ${c.en} ${s.en}`)
      } else {
        const others = SHAPES.flatMap((x) => COLORS.map((y) => ({ s: x, c: y }))).filter((o) => o.s !== s || o.c !== c)
        opts = shuffle([{ s, c }, ...sample(others, n - 1)])
        text = l(`اختر ${s.ar} ${s.fem ? c.f : c.m}`, `Find the ${c.en} ${s.en}`)
      }
      return {
        prompt: <p className="prompt-text">{text}</p>,
        speakText: text,
        options: opts.map((o) => ({ key: o.s.key + o.c.key, view: <ShapeSvg shape={o.s.key} color={o.c.hex} />, label: l(`${o.s.ar} ${o.s.fem ? o.c.f : o.c.m}`, `${o.c.en} ${o.s.en}`) })),
        answer: s.key + c.key,
      }
    })
  return <ChoiceGame make={make} onFinish={onFinish} say={say} />
}

function Patterns({ level, onFinish, say }: GameProps) {
  const { l } = useI18n()
  const sets = [['🔴', '🔵', '🟡'], ['🐶', '🐱', '🐰'], ['🍎', '🍌', '🍇'], ['⭐', '🌙', '☀️']]
  const shapes = level === 1 ? ['AB'] : level === 2 ? ['AAB', 'ABB'] : ['ABC', 'AABB']
  const make = () =>
    Array.from({ length: 5 }, () => {
      const set = sample(sets, 1)[0]
      const unit = sample(shapes, 1)[0].split('').map((ch) => set[ch.charCodeAt(0) - 65])
      const seq = Array.from({ length: unit.length * 2 + 1 }, (_, k) => unit[k % unit.length])
      const ans = seq.pop() as string
      return {
        prompt: <span className="emoji-row" dir="ltr" aria-hidden="true">{seq.join(' ')} ❓</span>,
        speakText: l('ما الذي يأتي بعد ذلك؟', 'What comes next?'),
        options: options(ans, set, 2, (x) => x).map((o) => ({ key: o, view: <span className="big-emoji">{o}</span>, label: o })),
        answer: ans,
      }
    })
  return <ChoiceGame make={make} onFinish={onFinish} say={say} />
}

// ---------------------------------------------------------------- memory pairs
function Memory({ level, onFinish, say }: GameProps) {
  const { l } = useI18n()
  const pairs = [3, 4, 6][level - 1]
  const [cards] = useState(() => shuffle(sample(['🐶', '🐱', '🦁', '🐸', '🐵', '🐼', '🦊', '🐢'], pairs).flatMap((e) => [e, e])))
  const [open, setOpen] = useState<number[]>([])
  const [done, setDone] = useState<Set<string>>(new Set())
  const [moves, setMoves] = useState(0)

  function flip(i: number) {
    if (open.length === 2 || open.includes(i) || done.has(cards[i])) return
    const next = [...open, i]
    setOpen(next)
    if (next.length < 2) return
    setMoves((m) => m + 1)
    if (cards[next[0]] === cards[next[1]]) {
      const d = new Set(done).add(cards[i])
      setDone(d)
      setOpen([])
      say(l('أحسنت!', 'Well done!'))
      if (d.size === pairs) setTimeout(() => onFinish(starsFor(Math.max(0, moves + 1 - pairs - 1))), 700)
    } else setTimeout(() => setOpen([]), 900)
  }

  return (
    <div className="game">
      <p className="muted center">{l('اقلب بطاقتين وابحث عن الصورتين المتشابهتين.', 'Turn two cards and find the matching pictures.')}</p>
      <div className={`memory grid-${pairs * 2}`}>
        {cards.map((e, i) => {
          const shown = open.includes(i) || done.has(e)
          return (
            <button key={i} type="button" className={`card-flip${shown ? ' shown' : ''}`} onClick={() => flip(i)}
              aria-label={shown ? e : l(`بطاقة ${i + 1}`, `Card ${i + 1}`)}>
              {shown ? e : '❔'}
            </button>
          )
        })}
      </div>
      <p className="muted center" role="status">{l(`محاولات: ${moves}`, `Turns: ${moves}`)}</p>
    </div>
  )
}

// ---------------------------------------------------------------- put things in order (routines, sentences)
type Step = { key: string; view: ReactNode; label: string }
function Sequence({ rounds, prompt, onFinish, say }: { rounds: Step[][]; prompt: string } & Omit<GameProps, 'level'>) {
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

function Handwash({ onFinish, say }: GameProps) {
  const { l } = useI18n()
  const steps: Step[] = [
    ['💧', 'بلّل يديك', 'Wet your hands'], ['🧼', 'ضع الصابون', 'Add soap'], ['👐', 'افرك يديك جيداً', 'Rub your hands well'],
    ['🚿', 'اشطف بالماء', 'Rinse with water'], ['🧻', 'جفّف يديك', 'Dry your hands'],
  ].map(([e, ar, en]) => ({ key: e, view: <span className="step"><span className="big-emoji">{e}</span><span>{l(ar, en)}</span></span>, label: l(ar, en) }))
  return <Sequence rounds={[steps]} prompt={l('رتّب خطوات غسل اليدين: ما أول خطوة؟', 'Put the handwashing steps in order: what comes first?')} onFinish={onFinish} say={say} />
}

function Sentences({ level, onFinish, say }: GameProps) {
  const { l, lang } = useI18n()
  const bank: Record<Lang, [string, string[]][]> = {
    ar: [['🍎', ['أنا', 'أحب', 'التفاح']], ['🐱', ['القطة', 'تشرب', 'اللبن']], ['⚽', ['أنا', 'ألعب', 'بالكرة']], ['📖', ['الولد', 'يقرأ', 'قصة', 'جميلة']], ['🌳', ['الطائر', 'يقف', 'على', 'الشجرة']]],
    en: [['🍎', ['I', 'like', 'apples']], ['🐱', ['The cat', 'drinks', 'milk']], ['⚽', ['I', 'play', 'with the ball']], ['📖', ['The boy', 'reads', 'a nice', 'story']], ['🌳', ['The bird', 'sits', 'in', 'the tree']]],
  }
  const pool = bank[lang].filter(([, w]) => (level === 3 ? true : w.length === 3))
  const [rounds] = useState(() =>
    sample(pool, 3).map(([emoji, words]) =>
      words.map((w, i) => ({ key: `${i}-${w}`, view: <span className="word">{i === 0 ? `${emoji} ${w}` : w}</span>, label: w })),
    ),
  )
  return <Sequence rounds={rounds} prompt={l('رتّب الكلمات لتكوين جملة.', 'Put the words in order to make a sentence.')} onFinish={onFinish} say={say} />
}

// ---------------------------------------------------------------- sort into baskets (tap, or drag with a mouse)
function Sort({ level, onFinish, say }: GameProps) {
  const { l } = useI18n()
  const groups = [
    { key: 'fruit', ar: 'فاكهة', en: 'Fruit', emoji: '🧺', items: ['🍎', '🍌', '🍇', '🍓'] },
    { key: 'animal', ar: 'حيوانات', en: 'Animals', emoji: '🏡', items: ['🐶', '🐱', '🐰', '🐟'] },
    { key: 'vehicle', ar: 'مواصلات', en: 'Vehicles', emoji: '🅿️', items: ['🚗', '🚌', '🚲', '✈️'] },
  ].slice(0, level === 3 ? 3 : 2)
  const perGroup = level === 1 ? 3 : 4
  const [items] = useState(() => shuffle(groups.flatMap((g) => sample(g.items, perGroup).map((e) => ({ e, g: g.key })))))
  const [left, setLeft] = useState(items)
  const [sel, setSel] = useState<string | null>(null)
  const [misses, setMisses] = useState(0)
  const [msg, setMsg] = useState('')

  function drop(groupKey: string, e = sel) {
    const it = left.find((x) => x.e === e)
    if (!it) return
    if (it.g !== groupKey) {
      setMisses((m) => m + 1)
      setMsg(l('ليست هنا، جرّب سلة أخرى 💪', 'Not here, try another basket 💪'))
      return
    }
    const rest = left.filter((x) => x !== it)
    setLeft(rest)
    setSel(null)
    setMsg(l('أحسنت!', 'Well done!'))
    say(l('أحسنت!', 'Well done!'))
    if (!rest.length) setTimeout(() => onFinish(starsFor(misses)), 700)
  }

  return (
    <div className="game">
      <p className="prompt-text">{l('اختر صورة ثم اختر السلة المناسبة.', 'Pick a picture, then pick the right basket.')}</p>
      <div className="choices">
        {left.map((it) => (
          <button key={it.e} type="button" draggable aria-pressed={sel === it.e} className={`choice${sel === it.e ? ' selected' : ''}`}
            onClick={() => setSel(it.e)} onDragStart={(ev) => ev.dataTransfer.setData('text/plain', it.e)}>
            <span className="big-emoji">{it.e}</span>
          </button>
        ))}
      </div>
      <div className="baskets">
        {groups.map((g) => (
          <button key={g.key} type="button" className="basket" onClick={() => drop(g.key)}
            onDragOver={(ev) => ev.preventDefault()} onDrop={(ev) => drop(g.key, ev.dataTransfer.getData('text/plain'))}>
            <span className="big-emoji">{g.emoji}</span>
            <span>{l(g.ar, g.en)}</span>
          </button>
        ))}
      </div>
      <p role="status" className="feedback">{msg}</p>
    </div>
  )
}

export const GAMES: Record<string, (p: GameProps) => ReactNode> = {
  'emotions-match': (p) => <Emotions {...p} />,
  'counting-fun': (p) => <Counting {...p} />,
  'math-add-subtract': (p) => <AddSubtract {...p} />,
  'letters-pictures': (p) => <Letters {...p} />,
  'listen-and-find': (p) => <ListenFind {...p} />,
  'shapes-colors': (p) => <ShapesColors {...p} />,
  'patterns-next': (p) => <Patterns {...p} />,
  'memory-pairs': (p) => <Memory {...p} />,
  'handwash-steps': (p) => <Handwash {...p} />,
  'sentence-builder': (p) => <Sentences {...p} />,
  'sort-baskets': (p) => <Sort {...p} />,
}

// ---------------------------------------------------------------- content players for every content type
const lines = (body: string) => body.split('\n').map((x) => x.split('|').map((s) => s.trim())).filter((x) => x[0])

export function Player({ content, level, onFinish, say }: { content: Content } & GameProps) {
  const { l, lang } = useI18n()
  const body = lang === 'ar' ? content.body_ar : content.body_en
  const game = GAMES[content.id]
  if (content.kind === 'game' && game) return <>{game({ level, onFinish, say })}</>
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
  useEffect(() => say(text), [i]) // eslint-disable-line react-hooks/exhaustive-deps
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
