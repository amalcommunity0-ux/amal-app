import { useEffect, useState } from 'react'
import { supabase } from './supabase.ts'
import { go, useI18n } from './lib.ts'
import { Msg, useAction } from './ui.tsx'

// The family under the rainbow from AMAL's intro film, drawn in code: pencil lines first, then colour.
// Each outline has pathLength=1 so CSS can draw it with one dash; .d1-.d4 stagger the strokes.
export function SketchScene({ label }: { label: string }) {
  const ink = { pathLength: 1, className: 's' }
  return (
    <svg viewBox="0 0 400 260" className="sketch" role="img" aria-label={label}>
      <defs>
        <filter id="amal-rough"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" /><feDisplacementMap in="SourceGraphic" scale="2.2" /></filter>
      </defs>
      <g className="bands">
        <path d="M30 240 A170 170 0 0 1 370 240" stroke="#a898ef" />
        <path d="M54 240 A146 146 0 0 1 346 240" stroke="#c9bdf7" />
        <path d="M78 240 A122 122 0 0 1 322 240" stroke="#9fdcf5" />
      </g>
      <g filter="url(#amal-rough)">
        <g className="d1">
          <path {...ink} d="M18 240 A182 182 0 0 1 382 240" fill="none" />
          <path {...ink} d="M90 240 A110 110 0 0 1 310 240" fill="none" />
          <path {...ink} d="M8 240 H392" fill="none" />
        </g>
        <g className="d2">
          {/* grown-up on the left */}
          <path {...ink} d="M80 240 L82 160 Q95 146 108 160 L110 240 Z" fill="#f6a8c6" />
          <circle {...ink} cx="95" cy="128" r="14" fill="#f5cfb0" />
          <path {...ink} d="M81 125 Q95 104 109 125 Q95 116 81 125 Z" fill="#3b375c" />
          <circle {...ink} cx="95" cy="106" r="6" fill="#3b375c" />
          {/* child in a wheelchair */}
          <path {...ink} d="M157 205 L158 184 Q168 174 179 184 L180 205 Z" fill="#8fd3f4" />
          <circle {...ink} cx="168" cy="165" r="11" fill="#f2c6a0" />
          <path {...ink} d="M157 162 Q168 146 179 162 Q168 156 157 162 Z" fill="#3b375c" />
          <path {...ink} d="M150 176 L152 208 L188 208 M180 205 L195 208 L196 228" fill="none" />
          <circle {...ink} cx="165" cy="222" r="17" fill="none" />
          <circle {...ink} cx="192" cy="234" r="5" fill="none" />
        </g>
        <g className="d3">
          {/* child in a dress */}
          <path {...ink} d="M218 240 L224 186 Q232 178 240 186 L246 240 Z" fill="#f9c0d6" />
          <circle {...ink} cx="232" cy="166" r="11" fill="#f5cfb0" />
          <path {...ink} d="M221 163 Q232 147 243 163 Q232 157 221 163 Z" fill="#7a4a35" />
          {/* grown-up on the right with a heart balloon */}
          <path {...ink} d="M284 240 L286 158 Q300 144 314 158 L316 240 Z" fill="#8f80e8" />
          <circle {...ink} cx="300" cy="124" r="15" fill="#b07650" />
          <path {...ink} d="M285 121 Q300 100 315 121 Q300 112 285 121 Z" fill="#2c2a44" />
          <path {...ink} d="M312 164 L334 122 Q340 102 348 82" fill="none" />
          <path {...ink} d="M348 82 C328 66 334 46 348 56 C362 46 368 66 348 82 Z" fill="#f59ac0" />
        </g>
        <g className="d4">
          {/* holding hands, smiles and sparkles */}
          <path {...ink} d="M108 178 Q132 190 157 192 M179 190 Q200 197 224 196 M240 194 Q262 186 286 176" fill="none" />
          <path {...ink} d="M90 132 Q95 137 100 132 M164 168 Q168 172 172 168 M228 169 Q232 173 236 169 M295 128 Q300 133 305 128" fill="none" />
          <path {...ink} d="M34 150 H46 M40 144 V156 M366 176 H378 M372 170 V182 M200 30 H208 M204 26 V34" fill="none" />
          <path {...ink} d="M58 118 C50 111 52 102 58 106 C64 102 66 111 58 118 Z" fill="#8fd3f4" />
        </g>
      </g>
      <g className="pencil" aria-hidden="true">
        <g transform="rotate(-32)">
          <path d="M0 0 L5 -12 L-5 -12 Z" fill="#f4d3a6" stroke="#4b4673" strokeWidth="1.5" />
          <rect x="-5" y="-60" width="10" height="48" rx="2" fill="#a898ef" stroke="#4b4673" strokeWidth="1.5" />
          <rect x="-5" y="-68" width="10" height="9" rx="2" fill="#f59ac0" stroke="#4b4673" strokeWidth="1.5" />
        </g>
      </g>
    </svg>
  )
}

// Landing intro: the sketch, AMAL's line from the film, then one choice per audience.
export function SketchIntro({ level = 1 }: { level?: 1 | 2 }) {
  const { l } = useI18n()
  const a = useAction()
  const [take, setTake] = useState(0)
  // opened in a background tab: the drawing would finish unseen, so draw it again when the tab is shown
  useEffect(() => {
    if (!document.hidden) return
    const shown = () => { if (!document.hidden) { setTake((t) => t + 1); document.removeEventListener('visibilitychange', shown) } }
    document.addEventListener('visibilitychange', shown)
    return () => document.removeEventListener('visibilitychange', shown)
  }, [])
  const Title = level === 1 ? 'h1' : 'h2'
  // children and the community need a session; a guest one is made on the spot, no email asked
  const enter = (route: string) =>
    a.run(async () => {
      go(route)
      const { data } = await supabase.auth.getSession()
      return data.session ? { error: null } : supabase.auth.signInAnonymously()
    })
  return (
    <section className="sketch-intro" key={take}>
      <Title className="sketch-title">
        {l('كل ولادنا.. مع بعض', 'All our children, together')}
        <svg viewBox="0 0 200 12" className="scribble" aria-hidden="true"><path pathLength={1} d="M4 8 Q50 2 100 7 T196 5" /></svg>
      </Title>
      <SketchScene label={l('رسم لأسرة تحت قوس قزح: أب وأم وطفل على كرسي متحرك وطفلة', 'A drawing of a family under a rainbow: two grown-ups, a child in a wheelchair and a girl')} />
      <p className="sketch-sub">{l('مجتمع واحد لذوي الهمم وأهاليهم', 'One community for children of determination and their families')}</p>
      <div className="pills" role="group" aria-label={l('من أنت؟', 'Who are you?')}>
        <button type="button" className="pill big p1 kid" disabled={a.busy} onClick={() => enter('play')}>
          <span className="pill-ic" aria-hidden="true">🎈</span><span className="pill-t">{l('أنا طفل — يلا نلعب!', "I'm a child — let's play!")}<small>{l('فيديوهات · ألعاب · ألغاز · أغاني', 'Videos · games · puzzles · songs')}</small></span>
        </button>
        <a href="#/for-parents" className="pill big p2 parent">
          <span className="pill-ic" aria-hidden="true">👨‍👩‍👧</span><span className="pill-t">{l('أنا ولي أمر', "I'm a parent")}<small>{l('خطة لطفلك ومتابعة وتقارير', 'A plan for your child, progress and reports')}</small></span>
        </a>
        <a href="#/for-pros" className="pill p3 pro"><span className="pill-ic" aria-hidden="true">➕</span><span className="pill-t">{l('دكاترة وأخصائيين', 'Doctors and specialists')}</span></a>
        <a href="#/programs" className="pill p4 speech"><span className="pill-ic" aria-hidden="true">💬</span><span className="pill-t">{l('تخاطب وتنمية مهارات', 'Speech and skills development')}</span></a>
        <button type="button" className="pill p5 community" disabled={a.busy} onClick={() => enter('community')}>
          <span className="pill-ic" aria-hidden="true">💜</span><span className="pill-t">{l('أهالي بيسألوا ويساعدوا بعض', 'Parents asking and helping each other')}</span>
        </button>
        <a href="#/for-schools" className="pill p6 school"><span className="pill-ic" aria-hidden="true">🏫</span><span className="pill-t">{l('مدارس ومراكز', 'Schools and centres')}</span></a>
      </div>
      <Msg error={a.error} />
      <button type="button" className="link replay" onClick={() => setTake(take + 1)}>↺ {l('ارسمها مرة أخرى', 'Draw it again')}</button>
    </section>
  )
}

// A signed-out child who lands on #/play: one big button, a guest session, straight in.
export function PlayGate() {
  const { l } = useI18n()
  const a = useAction()
  return (
    <main className="center play-gate">
      <SketchScene label={l('رسم لأسرة تحت قوس قزح', 'A drawing of a family under a rainbow')} />
      <h1>{l('يلا نلعب!', "Let's play!")}</h1>
      <p>{l('فيديوهات وألعاب وألغاز وأغاني لكل الأعمار، بدون تسجيل.', 'Videos, games, puzzles and songs for every age, no sign-up.')}</p>
      <button type="button" className="primary big" disabled={a.busy} onClick={() => a.run(() => supabase.auth.signInAnonymously())}>🎈 {l('ابدأ', 'Start')}</button>
      <Msg error={a.error} />
    </main>
  )
}
