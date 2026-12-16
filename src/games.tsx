import { useState, type ReactNode } from 'react'
import { useI18n, type Lang } from './lib.ts'
import { ChoiceGame, Sequence, WORDS, options, rand, sample, shuffle, starsFor, type GameProps, type Step } from './engine.tsx'

// Original AMAL games, each with 3 levels.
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

export const CORE_GAMES: Record<string, (p: GameProps) => ReactNode> = {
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
