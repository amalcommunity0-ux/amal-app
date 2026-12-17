import { useI18n } from './lib.ts'
import { NEEDS, NEED_EMOJI } from './data.ts'
import { Mascot } from './Mascot.tsx'
import { GuestButton } from './Intro.tsx'
import { SketchScene } from './Sketch.tsx'

// Public information pages: programmes by need, professionals, schools, "who should I see?", FAQ.
// Everything here describes AMAL's own content and services; nothing names a real clinician or school.

type T = [string, string]
type Program = { focus: T; inside: [string, string, string][]; tips: T[]; ages: string }
export const PROGRAMS: Record<string, Program> = {
  autism: {
    focus: ['التواصل، توقّع ما سيحدث، تنظيم الحواس، وفهم المواقف الاجتماعية.', 'Communication, knowing what comes next, sensory regulation and understanding social situations.'],
    ages: '2–12',
    inside: [
      ['📖', 'قصص اجتماعية: قص الشعر، الأصوات العالية، تغيّر الخطة، حفلة عيد ميلاد، المدرسة الجديدة', 'Social stories: haircut, loud sounds, plans changing, a birthday party, a new school'],
      ['🎬', 'فيديوهات نمذجة: التحية، طلب استراحة، زيارة الطبيب، المشاعر الكبيرة', 'Video modelling: saying hello, asking for a break, visiting the doctor, big feelings'],
      ['📅', 'جدول مصوّر و«أولاً ثم» ومؤقت مرئي', 'Picture schedule, first–then board and a visual timer'],
      ['🗣️', 'لوحة تواصل بالصور تنطق الكلمات', 'A picture communication board that speaks'],
      ['🌬️', 'ركن الهدوء وأنشطة تنظيم حسي', 'Calm corner and sensory regulation activities'],
      ['🧩', 'بازل، طابق الظل، ذاكرة، وتصنيف', 'Jigsaws, shadow matching, memory and sorting'],
    ],
    tips: [
      ['استخدم الصور قبل الكلام، وجهّز طفلك قبل أي تغيير.', 'Use pictures before words, and prepare your child before any change.'],
      ['ابدأ من اهتمامات طفلك؛ هي أقوى دافع للتعلم.', "Start from your child's interests; they are the strongest motivation."],
      ['جلسات قصيرة وهادئة مع استراحات حسية.', 'Short, calm sessions with sensory breaks.'],
    ],
  },
  adhd: {
    focus: ['الانتباه، التحكم في الاندفاع، التخطيط، وتنظيم الوقت والحركة.', 'Attention, impulse control, planning, and organising time and movement.'],
    ages: '4–12',
    inside: [
      ['🚦', 'فيديو «قف، فكّر، افعل» واختبار «ماذا تفعل؟»', '"Stop, think, do" video and the "What would you do?" quiz'],
      ['⭐', 'لعبة اصطد النجمة لتدريب التحكم في الاندفاع', 'Catch the star: an impulse-control game'],
      ['🟢', 'تتبّع الألوان لتقوية الذاكرة العاملة', 'Follow the colours: working memory'],
      ['🌀', 'المتاهة للتخطيط والتركيز', 'Mazes for planning and focus'],
      ['🤸', 'استراحات حركة ولعبة «القائد يقول»', 'Movement breaks and "The leader says"'],
      ['🪙', 'لوحة مكافأة، مؤقت، وروتين الواجب والحقيبة', 'Reward board, timer, homework and school-bag routines'],
    ],
    tips: [
      ['مهام قصيرة وتعليمة واحدة في كل مرة.', 'Short tasks and one instruction at a time.'],
      ['امدح فوراً وبشكل محدد: «أحسنت لأنك انتظرت دورك».', 'Praise straight away and specifically: "Well done for waiting your turn."'],
      ['الحركة تساعد على التركيز؛ خطط لاستراحات.', 'Movement helps focus; plan breaks.'],
    ],
  },
  down: {
    focus: ['النطق واللغة، المهارات الحركية الدقيقة، الاستقلالية في الحياة اليومية، والأرقام الأولى.', 'Speech and language, fine motor skills, independence in daily life and early numbers.'],
    ages: '2–12',
    inside: [
      ['🗣️', 'كلماتي الأولى وأصوات الحيوانات مع نصائح لولي الأمر', 'First words and animal sounds, with tips for grown-ups'],
      ['🤟', 'إشارات بسيطة تدعم الكلام', 'Simple gestures that support speech'],
      ['🎬', 'فيديوهات: غسل اليدين، الأكل وحدي، العد مع الحيوانات', 'Videos: handwashing, eating by myself, counting animals'],
      ['✍️', 'تتبّع الأشكال والأرقام ولعب بالصلصال', 'Tracing shapes and numbers, and play-dough'],
      ['🎵', 'أغاني العد وغسل اليدين', 'Counting and handwashing songs'],
      ['🐘', 'درس كبير وصغير وبطاقات الكلمات', 'Big-and-small lesson and word cards'],
    ],
    tips: [
      ['التعلم البصري نقطة قوة: استخدم الصور والإشارات.', 'Visual learning is a strength: use pictures and signs.'],
      ['التكرار الممتع يبني المهارة خطوة بخطوة.', 'Fun repetition builds skills step by step.'],
      ['احتفل بكل خطوة صغيرة.', 'Celebrate every small step.'],
    ],
  },
  speech: {
    focus: ['الأصوات، الكلمات الأولى، المفردات، وبناء الجمل.', 'Sounds, first words, vocabulary and building sentences.'],
    ages: '2–10',
    inside: [
      ['🗣️', 'تدريب «قلها معي»: كلمات أولى، أفعال، كلمات المشاعر', '"Say it with me": first words, action words, feelings words'],
      ['👄', 'تمارين الفم الممتعة', 'Fun mouth exercises'],
      ['🃏', 'بطاقات: حيوانات، أكل، أفعال، أماكن', 'Cards: animals, food, actions, places'],
      ['🎵', 'أغاني بسيطة للتحية والمشاعر', 'Simple songs for greetings and feelings'],
      ['👂', 'اسمع واختر، وأصوات الحروف', 'Listen-and-find and letter sounds'],
    ],
    tips: [
      ['تحدث عمّا يفعله طفلك الآن بكلمات قليلة.', 'Talk about what your child is doing, in few words.'],
      ['انتظر بصبر ليتكلم؛ الصمت يعطيه فرصة.', 'Wait patiently; silence gives them a chance to talk.'],
      ['وسّع كلامه: إذا قال «كرة» قل «كرة حمراء».', 'Expand: if they say "ball", say "red ball".'],
    ],
  },
  learning: {
    focus: ['القراءة والكتابة والحساب بطرق متعددة الحواس.', 'Reading, writing and maths through multi-sensory practice.'],
    ages: '4–12',
    inside: [
      ['🔡', 'فيديو أصدقاء الحروف ولعبة أصوات الحروف', 'Letter friends video and letter-sounds game'],
      ['✍️', 'تتبّع الحروف والأرقام', 'Tracing letters and numbers'],
      ['👏', 'درس تصفيق المقاطع', 'Clapping syllables lesson'],
      ['🕒', 'دروس الساعة والفلوس وأيام الأسبوع', 'Lessons on the clock, money and days of the week'],
      ['🧮', 'مسائل قصيرة وجمع وطرح', 'Story sums, adding and taking away'],
    ],
    tips: [
      ['تدريب قصير كل يوم أفضل من جلسة طويلة.', 'A little practice every day beats one long session.'],
      ['امدح المجهود وليس النتيجة فقط.', 'Praise effort, not only results.'],
      ['تحدث مع المدرسة عن تسهيلات مثل وقت إضافي.', 'Talk to the school about accommodations such as extra time.'],
    ],
  },
}

export function SiteNav() {
  const { l } = useI18n()
  return (
    <nav className="mainnav site" aria-label={l('قائمة الموقع', 'Site menu')}>
      <a href="#/">🏠 {l('الرئيسية', 'Home')}</a>
      <a href="#/play">🎈 {l('ركن الأطفال', 'Kids corner')}</a>
      <a href="#/for-parents">👨‍👩‍👧 {l('لأولياء الأمور', 'For parents')}</a>
      <a href="#/programs">🧩 {l('البرامج', 'Programmes')}</a>
      <a href="#/for-pros">🩺 {l('للأطباء والمتخصصين', 'For doctors & specialists')}</a>
      <a href="#/for-schools">🏫 {l('للمدارس والمراكز', 'For schools & centres')}</a>
      <a href="#/guide">🧭 {l('من أستشير؟', 'Who should I see?')}</a>
      <a href="#/faq">❓ {l('أسئلة شائعة', 'FAQ')}</a>
    </nav>
  )
}

export function SitePage({ page, sub, signedIn }: { page: string; sub?: string; signedIn: boolean }) {
  return (
    <div className="site-page">
      {page === 'for-parents' && <ForParents signedIn={signedIn} />}
      {page === 'programs' && <Programs need={sub} />}
      {page === 'for-pros' && <ForPros />}
      {page === 'for-schools' && <ForSchools />}
      {page === 'guide' && <Guide />}
      {page === 'faq' && <Faq />}
      {!signedIn && <JoinBand />}
    </div>
  )
}

function ForParents({ signedIn }: { signedIn: boolean }) {
  const { l } = useI18n()
  const cards: [string, string, string, string, string, string][] = [
    ['🧒', 'ملف لكل طفل', 'A profile for each child', 'الاسم والعمر والاهتمامات وما يساعده، والاحتياجات التي تريد التركيز عليها. خاص بك وحدك.', 'Name, age, interests, what helps, and the needs you want to focus on. Private to you.', '#/child-new'],
    ['📝', 'خطة أسبوعية', 'A weekly plan', 'أسئلة بسيطة عن التواصل والحركة والحياة اليومية، ثم نشاطان يومياً مع سبب كل نشاط. ليس تشخيصاً.', 'Simple questions about communication, movement and daily life, then two activities a day with the reason for each. Not a diagnosis.', '#/child-new'],
    ['🎈', 'ركن الأطفال', 'Kids corner', 'فيديوهات وألعاب وألغاز وأغاني وقصص بأعمار ومستويات مختلفة، مصممة للتوحد وفرط الحركة وداون والنطق والتعلم.', 'Videos, games, puzzles, songs and stories by age and level, designed for autism, ADHD, Down syndrome, speech and learning.', '#/play'],
    ['📈', 'متابعة وتقارير', 'Progress and reports', 'ما أنجزه طفلك، الوقت، الأهداف، ملاحظاتك، وتقرير قابل للطباعة كـ PDF.', 'What your child did, time spent, goals, your notes, and a report you can print as PDF.', '#/'],
    ['🩺', 'دكاترة وأخصائيين', 'Doctors and specialists', 'رسائل ومواعيد وواجبات منزلية، ولا يرى المتخصص طفلك إلا بإذنك.', 'Messages, appointments and home assignments; a specialist only sees your child with your permission.', '#/pros'],
    ['🏫', 'مدارس ومراكز', 'Schools and centres', 'دليل بالمحافظة والنوع، مع توضيح ما تم التحقق منه وما جاء من مصادر عامة.', 'A directory by governorate and type that shows what is verified and what comes from public sources.', '#/places'],
    ['💬', 'أهالي بيسألوا ويساعدوا بعض', 'Parents helping each other', 'مجموعات للتوحد وفرط الحركة وداون والتخاطب والدمج، مع إشراف وحماية لخصوصية الأطفال.', "Groups for autism, ADHD, Down syndrome, speech and inclusion, moderated and protecting children's privacy.", '#/community'],
    ['🆘', 'بطاقة طوارئ ولوحة تواصل', 'Emergency card and talk board', 'بطاقة خاصة بمعلومات التواصل والدعم، ولوحة صور تنطق الكلمات لطفلك.', "A private card with communication and support information, and a picture board that speaks your child's words.", '#/child-new'],
  ]
  return (
    <>
      <header className="section-head page-head center">
        <SketchScene label={l('رسم لأسرة تحت قوس قزح', 'A drawing of a family under a rainbow')} />
        <h1>👨‍👩‍👧 {l('لأولياء الأمور', 'For parents')}</h1>
        <p className="lead">{l('كل ما تحتاجه لطفلك في مكان واحد، بالعربي وبخطوات صغيرة.', 'Everything you need for your child in one place, in Arabic and in small steps.')}</p>
      </header>
      <div className="grid4 inside-grid">
        {cards.map(([e, ar, en, dar, den, href]) => (
          <article key={en} className="card inside-card"><span className="feature-emoji" aria-hidden="true">{e}</span><h3>{l(ar, en)}</h3><p>{l(dar, den)}</p>
            {signedIn && <a href={href}>{l('افتح ←', 'Open →')}</a>}</article>
        ))}
      </div>
    </>
  )
}

function JoinBand() {
  const { l } = useI18n()
  return (
    <section className="intro-section promise">
      <h2>{l('جرّب كل شيء الآن', 'Try everything now')}</h2>
      <div className="cta"><GuestButton /><a href="#/signup" className="button secondary big">{l('إنشاء حساب', 'Create an account')}</a></div>
    </section>
  )
}

function Programs({ need }: { need?: string }) {
  const { l } = useI18n()
  const p = need ? PROGRAMS[need] : undefined
  const opt = NEEDS.find(([k]) => k === need)
  if (!p || !opt)
    return (
      <>
        <header className="section-head page-head"><h1>🧩 {l('برامج أمل حسب الاحتياج', "AMAL's programmes by need")}</h1>
          <p className="lead">{l('لكل احتياج مجموعة فيديوهات وألعاب وألغاز وقصص وأدوات مصممة له، بأعمار ومستويات مختلفة. ليست تشخيصاً ولا علاجاً، بل تعلّم يومي ممتع يكمل عمل المتخصصين.', 'Each need has its own set of videos, games, puzzles, stories and tools, across ages and levels. Not a diagnosis or treatment: joyful daily learning that complements specialists.')}</p></header>
        <div className="program-grid">
          {NEEDS.map(([k, ar, en]) => (
            <a key={k} href={`#/programs/${k}`} className={`card program p-${k}`}>
              <span className="feature-emoji" aria-hidden="true">{NEED_EMOJI[k]}</span>
              <h2>{l(ar, en)}</h2>
              <p>{l(...PROGRAMS[k].focus)}</p>
              <span className="muted small">{l('الأعمار', 'Ages')} {PROGRAMS[k].ages} · {l('٣ مستويات', '3 levels')}</span>
            </a>
          ))}
        </div>
        <section className="intro-section">
          <h2>{l('أعمار ومستويات', 'Ages and levels')}</h2>
          <div className="grid3">
            <article className="card"><h3>👶 {l('من ٢ إلى ٥ سنوات', 'Ages 2 to 5')}</h3><p>{l('كلمات أولى، أصوات، ألوان وأشكال، عدّ حتى ٥، روتين مصوّر، أغاني.', 'First words, sounds, colours and shapes, counting to 5, picture routines, songs.')}</p></article>
            <article className="card"><h3>🧒 {l('من ٦ إلى ٨ سنوات', 'Ages 6 to 8')}</h3><p>{l('حروف وتتبّع، جمع وطرح، قصص اجتماعية، ألغاز ومتاهات، فهم المشاعر.', 'Letters and tracing, adding and taking away, social stories, puzzles and mazes, understanding feelings.')}</p></article>
            <article className="card"><h3>👦 {l('من ٩ إلى ١٢ سنة', 'Ages 9 to 12')}</h3><p>{l('الساعة والفلوس، تنظيم الواجب، قف-فكّر-افعل، مسائل قصيرة، صداقات.', 'Clock and money, organising homework, stop-think-do, story sums, friendships.')}</p></article>
          </div>
          <p className="muted">{l('كل لعبة ولغز لها ثلاثة مستويات: ⭐ سهل، ⭐⭐ متوسط، ⭐⭐⭐ تحدٍّ. ينتقل الطفل للمستوى التالي عندما ينجح بثلاث نجوم.', 'Every game and puzzle has three levels: ⭐ easy, ⭐⭐ medium, ⭐⭐⭐ challenge. Children move up when they earn three stars.')}</p>
        </section>
      </>
    )
  return (
    <>
      <p><a href="#/programs">← {l('كل البرامج', 'All programmes')}</a></p>
      <header className="page-head program-head">
        <span className="feature-emoji" aria-hidden="true">{NEED_EMOJI[need!]}</span>
        <div><h1>{l(opt[1], opt[2])}</h1><p className="lead">{l(...p.focus)}</p><p className="muted">{l('الأعمار', 'Ages')} {p.ages} · {l('٣ مستويات لكل لعبة', '3 levels in every game')}</p></div>
      </header>
      <section className="intro-section">
        <h2>{l('ماذا يجد طفلك في أمل؟', 'What your child finds in AMAL')}</h2>
        <ul className="inside">{p.inside.map(([e, ar, en]) => <li key={en} className="card"><span className="big-emoji" aria-hidden="true">{e}</span><span>{l(ar, en)}</span></li>)}</ul>
      </section>
      <section className="intro-section">
        <h2>💡 {l('نصائح للأسرة', 'Tips for families')}</h2>
        <ul className="tips">{p.tips.map((t) => <li key={t[1]}>{l(...t)}</li>)}</ul>
      </section>
      <p className="msg info">{l('أمل لا يشخّص ولا يعالج. إذا كان لديك قلق بشأن نمو طفلك، تحدث مع طبيب الأطفال أو متخصص. ', "AMAL doesn't diagnose or treat. If you're worried about your child's development, talk to a paediatrician or specialist. ")}<a href="#/guide">{l('من أستشير؟', 'Who should I see?')}</a></p>
    </>
  )
}

function ForPros() {
  const { l } = useI18n()
  const who: T[] = [['أطباء الأطفال وطب نمو الطفل', 'Paediatricians and developmental doctors'], ['أطباء الطب النفسي للأطفال', 'Child psychiatrists'], ['أخصائيو التخاطب', 'Speech and language therapists'], ['أخصائيو العلاج الوظيفي', 'Occupational therapists'], ['أخصائيو العلاج الطبيعي', 'Physiotherapists'], ['الأخصائيون النفسيون وتعديل السلوك', 'Psychologists and behaviour specialists'], ['معلمو التربية الخاصة', 'Special education teachers']]
  return (
    <>
      <header className="section-head page-head"><h1>🩺 {l('للأطباء والمتخصصين', 'For doctors and specialists')}</h1>
        <p className="lead">{l('تابع أطفالك بين الجلسات، بإذن الأسرة فقط.', 'Follow the children you support between sessions, only with the family’s permission.')}</p></header>
      <div className="grid2">
        <section className="card"><h2>{l('من يمكنه الانضمام؟', 'Who can join?')}</h2><ul className="tips">{who.map((w) => <li key={w[1]}>{l(...w)}</li>)}</ul></section>
        <section className="card"><h2>{l('ماذا تحصل عليه؟', 'What you get')}</h2>
          <ul className="tips">
            <li>{l('ملف موثّق في الدليل مع شارة «موثّق» وتاريخ صلاحية التوثيق', 'A verified directory profile with a "verified" badge and expiry date')}</li>
            <li>{l('طلبات مواعيد وجلسات أونلاين ورسائل آمنة', 'Appointment requests, online sessions and secure messages')}</li>
            <li>{l('واجبات منزلية للطفل مع صور أو فيديو من الأسرة', 'Home assignments with photos or video back from the family')}</li>
            <li>{l('رؤية تقدم الطفل وأهدافه وملاحظات الأسرة عندما تمنحك الأسرة إذناً', "See the child's progress, goals and family notes when the family grants access")}</li>
            <li>{l('استوديو لنشر محتوى تعليمي أصلي بعد المراجعة', 'A studio to publish original learning content after review')}</li>
          </ul></section>
      </div>
      <section className="intro-section">
        <h2>{l('كيف يتم التوثيق؟', 'How verification works')}</h2>
        <ol className="steps">
          <li><span className="step-n">1</span><div><strong>{l('أنشئ حساباً', 'Create an account')}</strong><p>{l('ثم افتح «انضم كمتخصص».', 'Then open "Join as a professional".')}</p></div></li>
          <li><span className="step-n">2</span><div><strong>{l('أرسل بياناتك وشهاداتك', 'Send your details and credentials')}</strong><p>{l('الشهادات تُحفظ في مساحة خاصة ولا يراها إلا فريق المراجعة.', 'Credentials are stored privately and only the review team can see them.')}</p></div></li>
          <li><span className="step-n">3</span><div><strong>{l('مراجعة يدوية', 'Manual review')}</strong><p>{l('لا يظهر أي ملف في الدليل قبل التحقق منه.', 'No profile appears in the directory before it is checked.')}</p></div></li>
        </ol>
      </section>
    </>
  )
}

function ForSchools() {
  const { l } = useI18n()
  return (
    <>
      <header className="section-head page-head"><h1>🏫 {l('للمدارس والمراكز', 'For schools and centres')}</h1>
        <p className="lead">{l('ساعد الأسر على إيجادك، وتابع التعلم بين المدرسة والبيت.', 'Help families find you, and connect learning between school and home.')}</p></header>
      <div className="grid3">
        <article className="card feature schools"><span className="feature-emoji" aria-hidden="true">📍</span><h3>{l('أضف مكانك للدليل', 'Add your place to the directory')}</h3><p>{l('مدارس دامجة، مراكز تخاطب وتأهيل، أندية ومساحات صديقة للأطفال. يظهر المكان بعد التحقق.', 'Inclusive schools, speech and rehabilitation centres, clubs and child-friendly spaces. Listed after verification.')}</p></article>
        <article className="card feature pros"><span className="feature-emoji" aria-hidden="true">🔑</span><h3>{l('أدِر صفحتك', 'Manage your page')}</h3><p>{l('اطلب إدارة صفحة مؤسستك، وبعد الموافقة حدّث الخدمات والأعمار ووسائل التواصل.', "Request to manage your organisation's page; once approved, update services, ages and contact details.")}</p></article>
        <article className="card feature kids"><span className="feature-emoji" aria-hidden="true">🎤</span><h3>{l('فعاليات وورش', 'Events and workshops')}</h3><p>{l('شارك فعالياتك وورش أولياء الأمور في تقويم أمل.', "Share your events and parent workshops on AMAL's calendar.")}</p></article>
      </div>
      <section className="intro-section">
        <h2>{l('للمعلمين', 'For teachers')}</h2>
        <ul className="tips">
          <li>{l('قصص اجتماعية وجداول مصوّرة جاهزة للطباعة والاستخدام في الفصل', 'Social stories and picture schedules ready to print and use in class')}</li>
          <li>{l('أوراق عمل قابلة للطباعة لتتبّع الخطوط والمشاعر', 'Printable worksheets for line tracing and feelings')}</li>
          <li>{l('مكتبة موارد عن الدمج في المدرسة والتسهيلات', 'A resource library on inclusion at school and accommodations')}</li>
        </ul>
      </section>
    </>
  )
}

function Guide() {
  const { l } = useI18n()
  const rows: [string, T, T][] = [
    ['🗣️', ['تأخر الكلام، صعوبة نطق الأصوات، أو التلعثم', 'Late talking, unclear sounds or stammering'], ['أخصائي تخاطب (نطق ولغة)', 'Speech and language therapist']],
    ['🧩', ['صعوبة في التواصل الاجتماعي أو سلوكيات متكررة', 'Social communication difficulties or repetitive behaviours'], ['طبيب أطفال متخصص في النمو أو طبيب نفسي للأطفال', 'Developmental paediatrician or child psychiatrist']],
    ['⚡', ['صعوبة كبيرة في الانتباه أو حركة زائدة تؤثر على المدرسة', 'Big attention difficulties or over-activity affecting school'], ['طبيب أطفال أو طبيب نفسي للأطفال، مع المدرسة', 'Paediatrician or child psychiatrist, together with the school']],
    ['✋', ['صعوبة في الإمساك بالقلم أو اللبس أو حساسية للأصوات والملمس', 'Trouble holding a pencil, dressing, or sensitivity to sounds and textures'], ['أخصائي علاج وظيفي', 'Occupational therapist']],
    ['🚶', ['تأخر الجلوس أو المشي أو ضعف التوازن', 'Late sitting or walking, or poor balance'], ['طبيب أطفال وأخصائي علاج طبيعي', 'Paediatrician and physiotherapist']],
    ['📚', ['صعوبة مستمرة في القراءة أو الكتابة أو الحساب', 'Ongoing difficulty with reading, writing or maths'], ['أخصائي نفسي تربوي أو معلم تربية خاصة', 'Educational psychologist or special education teacher']],
    ['💜', ['قلق، نوبات غضب شديدة، أو تغيّر مفاجئ في المزاج', 'Anxiety, intense meltdowns or sudden mood changes'], ['أخصائي نفسي للأطفال', 'Child psychologist']],
  ]
  return (
    <>
      <header className="section-head page-head"><h1>🧭 {l('من أستشير؟', 'Who should I see?')}</h1>
        <p className="lead">{l('دليل عام لمساعدتك على معرفة نوع المتخصص المناسب لسؤالك. ليس تشخيصاً.', 'A general guide to the kind of specialist that fits your question. It is not a diagnosis.')}</p></header>
      <p className="msg warn">{l('ابدأ دائماً بطبيب الأطفال، فهو يوجّهك. وفي أي حالة طارئة اتصل بالإسعاف 123.', 'Always start with your paediatrician, who can refer you. In an emergency call an ambulance on 123.')}</p>
      <p className="msg">📞 {l('خط نجدة الطفل 16000 (المجلس القومي للطفولة والأمومة): مجاني، ٢٤ ساعة، هاتف وواتساب.', 'Child Helpline 16000 (National Council for Childhood and Motherhood): free, 24/7, by phone and WhatsApp.')}{' '}
        <a href="https://childhelplineinternational.org/egypt-child-helpline-egypt/" target="_blank" rel="noopener noreferrer">{l('المصدر', 'Source')}</a></p>
      <table className="guide">
        <thead><tr><th scope="col">{l('إذا لاحظت…', 'If you notice…')}</th><th scope="col">{l('قد يساعدك', 'It may help to see')}</th></tr></thead>
        <tbody>{rows.map(([e, a, b]) => <tr key={a[1]}><td><span aria-hidden="true">{e}</span> {l(...a)}</td><td><strong>{l(...b)}</strong></td></tr>)}</tbody>
      </table>
      <p>{l('ابحث عن متخصصين موثّقين في ', 'Find verified specialists in ')}<a href="#/pros">{l('دليل المتخصصين', 'the professionals directory')}</a>{l(' (بعد تسجيل الدخول).', ' (after signing in).')}</p>
    </>
  )
}

function Faq() {
  const { l } = useI18n()
  const qs: [T, T][] = [
    [['هل أمل مجاني؟', 'Is AMAL free?'], ['نعم، هذه نسخة تجريبية مجانية بالكامل.', 'Yes, this is a completely free demo.']],
    [['هل يشخّص أمل طفلي؟', 'Does AMAL diagnose my child?'], ['لا. أمل لا يشخّص ولا يعالج ولا يعطي درجات طبية. الاستبيان يساعد فقط في اختيار الأنشطة.', "No. AMAL doesn't diagnose, treat or give clinical scores. The questionnaire only helps choose activities."]],
    [['لأي عمر؟', 'Which ages?'], ['من ٢ إلى ١٢ سنة، ولكل لعبة ٣ مستويات.', 'From 2 to 12, and every game has 3 levels.']],
    [['هل أحتاج بريداً إلكترونياً؟', 'Do I need an email address?'], ['لا. يمكنك التجربة كضيف على هذا الجهاز. أنشئ حساباً إذا أردت الدخول من أجهزة أخرى.', 'No. You can try it as a guest on this device. Create an account if you want to sign in from other devices.']],
    [['هل بيانات طفلي آمنة؟', "Is my child's data safe?"], ['ملف الطفل لا يراه غيرك، إلا من تمنحه إذناً بنفسك. يمكنك تنزيل بياناتك أو حذفها في أي وقت.', "Only you can see your child's profile, plus anyone you grant access to yourself. You can download or delete your data at any time."]],
    [['كيف يتم توثيق الأطباء والمراكز؟', 'How are doctors and centres verified?'], ['يراجع فريق أمل الشهادات يدوياً، ولا يظهر في الدليل إلا الموثّقون مع تاريخ انتهاء التوثيق.', 'The AMAL team reviews credentials by hand; only verified listings appear, with a verification expiry date.']],
    [['هل يعمل بدون إنترنت؟', 'Does it work offline?'], ['الأنشطة التي فُتحت من قبل تعمل بدون إنترنت، وتُحفظ النجوم عند عودة الاتصال.', 'Activities you opened before work offline, and stars are saved when you are back online.']],
    [['هل المحتوى أصلي؟', 'Is the content original?'], ['نعم. كل الفيديوهات والألعاب والأغاني والقصص صُممت خصيصاً لأمل.', 'Yes. All videos, games, songs and stories were made for AMAL.']],
  ]
  return (
    <>
      <header className="section-head page-head"><h1>❓ {l('أسئلة شائعة', 'Frequently asked questions')}</h1></header>
      <div className="faq">{qs.map(([q, a]) => <details key={q[1]} className="card"><summary>{l(...q)}</summary><p>{l(...a)}</p></details>)}</div>
      <div className="center"><Mascot mood="wave" size={100} /></div>
    </>
  )
}
