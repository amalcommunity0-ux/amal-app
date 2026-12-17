import { supabase } from './supabase.ts'
import { useI18n } from './lib.ts'
import { Msg, useAction } from './ui.tsx'
import { Mascot } from './Mascot.tsx'
import { NEEDS, NEED_EMOJI } from './data.ts'
import { PROGRAMS } from './Site.tsx'
import { SketchIntro } from './Sketch.tsx'

export function GuestButton({ className = 'primary big' }: { className?: string }) {
  const { l } = useI18n()
  const a = useAction()
  return (
    <>
      <button type="button" className={className} disabled={a.busy} onClick={() => a.run(() => supabase.auth.signInAnonymously())}>
        {a.busy ? l('لحظة…', 'One moment…') : l('جرّب أمل الآن كضيف', 'Try AMAL now as a guest')}
      </button>
      <Msg error={a.error} />
    </>
  )
}

export function Intro() {
  const { l } = useI18n()
  const inside: [string, string, string, string, string][] = [
    ['🎬', 'فيديوهات تعليمية', 'Learning videos', 'مشاهد متحركة مع راوٍ: التحية، المشاعر، غسل اليدين، العد.', 'Animated, narrated scenes: greetings, feelings, handwashing, counting.'],
    ['🎮', 'ألعاب بثلاثة مستويات', 'Games with 3 levels', 'مشاعر، عدّ، حروف، ذاكرة، انتباه وتحكم في الاندفاع.', 'Feelings, counting, letters, memory, attention and impulse control.'],
    ['🧩', 'ألغاز وبازل', 'Puzzles', 'بازل صور، متاهات جديدة كل مرة، طابق الظل، ما الناقص؟', "Jigsaws, a new maze every time, shadow match, what's missing?"],
    ['📖', 'قصص اجتماعية', 'Social stories', 'تهيئة لمواقف حقيقية: الطبيب، قص الشعر، المدرسة الجديدة.', 'Getting ready for real situations: the doctor, a haircut, a new school.'],
    ['🎵', 'أغاني', 'Songs', 'ألحان أصلية للتحية والعد والترتيب وغسل اليدين.', 'Original tunes for greetings, counting, tidying and handwashing.'],
    ['🗣️', 'تدريب النطق', 'Speech practice', '«قلها معي» مع نصائح لولي الأمر، ولوحة تواصل تنطق.', '"Say it with me" with tips for grown-ups, and a talking picture board.'],
    ['✍️', 'تتبّع وكتابة', 'Tracing and writing', 'تتبّع الحروف والأرقام والأشكال بالإصبع.', 'Trace letters, numbers and shapes with a finger.'],
    ['📅', 'أدوات يومية', 'Everyday tools', 'جدول مصوّر، أولاً-ثم، مؤقت، ركن الهدوء، لوحة مكافأة.', 'Picture schedule, first–then, timer, calm corner, reward board.'],
  ]

  return (
    <main className="intro">
      <SketchIntro />
      <section className="intro-hero">
        <div className="bubbles" aria-hidden="true">
          <span className="b1" /><span className="b2" /><span className="b3" /><span className="b4" /><span className="b5" />
        </div>
        <div className="hero-art">
          <img src="/amal-logo.jpg" alt="Amal" className="hero-logo" width="420" height="254" />
          <Mascot mood="wave" size={130} className="hero-mascot" />
        </div>
        <h2>{l('لكل طفل طريقة لينمو', 'Every child has a way to grow')}</h2>
        <p className="lead">
          {l(
            'أمل مساحة آمنة ومبهجة للأطفال بقدراتهم المختلفة وأسرهم في مصر: ألعاب وقصص تناسب طفلك، خطة أسبوعية بخطوات صغيرة، ومجتمع يفهمك.',
            'AMAL is a safe, joyful space for children of all abilities and their families in Egypt: games and stories that fit your child, a weekly plan in small steps, and a community that understands you.',
          )}
        </p>
        <div className="cta">
          <GuestButton />
          <a href="#/signup" className="button secondary big">{l('إنشاء حساب', 'Create an account')}</a>
          <a href="#/login" className="link">{l('لدي حساب', 'I have an account')}</a>
        </div>
        <p className="muted small">{l('بدون بريد إلكتروني أو رقم هاتف للتجربة.', 'No email or phone number needed to try it.')}</p>
      </section>

      <section className="intro-section intro-video">
        <video src="/amal-intro.mp4" controls preload="metadata" playsInline width="270" height="480" aria-label={l('فيديو تعريفي بأمل', 'AMAL intro video')} />
        <div>
          <h2>{l('تعرّف على أمل في ١٠ ثوانٍ', 'Meet AMAL in 10 seconds')}</h2>
          <p>{l('أمل يجمع الطفل والأسرة والمتخصص والمدرسة في مكان واحد آمن، بالعربية والإنجليزية.', 'AMAL brings the child, the family, the specialist and the school together in one safe place, in Arabic and English.')}</p>
        </div>
      </section>

      <section className="intro-section">
        <h2>{l('نرى الطفل قبل التشخيص', 'We see the child before the diagnosis')}</h2>
        <p className="muted">{l('برامج مصممة لكل احتياج، بأعمار ومستويات مختلفة:', 'Programmes designed for each need, across ages and levels:')}</p>
        <div className="program-grid">
          {NEEDS.map(([k, ar, en]) => (
            <a key={k} href={`#/programs/${k}`} className={`card program p-${k}`}>
              <span className="feature-emoji" aria-hidden="true">{NEED_EMOJI[k]}</span>
              <h3>{l(ar, en)}</h3>
              <p className="small">{l(...PROGRAMS[k].focus)}</p>
            </a>
          ))}
        </div>
        <p>{l('…وتأخر النمو وأي احتياج تعليمي آخر. نبني على نقاط قوة طفلك واهتماماته، وليس على التصنيفات.', "…plus developmental delays and any other learning need. We build on your child's strengths and interests, not on labels.")}</p>
      </section>

      <section className="intro-section">
        <h2>{l('ماذا يوجد داخل أمل؟', "What's inside AMAL?")}</h2>
        <div className="grid4 inside-grid">
          {inside.map(([e, ar, en, dar, den]) => (
            <article key={en} className="card inside-card"><span className="feature-emoji" aria-hidden="true">{e}</span><h3>{l(ar, en)}</h3><p>{l(dar, den)}</p></article>
          ))}
        </div>
        <p className="center"><span className="badge">{l('من ٢ إلى ١٢ سنة', 'Ages 2 to 12')}</span> <span className="badge">⭐ ⭐⭐ ⭐⭐⭐ {l('٣ مستويات', '3 levels')}</span> <span className="badge">{l('عربي وإنجليزي', 'Arabic and English')}</span> <a href="#/programs">{l('كل البرامج ←', 'All programmes →')}</a></p>
      </section>

      <section className="intro-section">
        <h2>{l('لمن أمل؟', 'Who is AMAL for?')}</h2>
        <div className="grid4">
          <article className="card feature kids">
            <span className="feature-emoji" aria-hidden="true">🧒</span>
            <h3>{l('للأطفال', 'Children')}</h3>
            <p>{l('ألعاب وقصص وجداول مصوّرة بخطوات صغيرة، ونجوم تشجيع بدون مقارنة.', 'Games, stories and picture schedules in small steps, with encouraging stars and no comparisons.')}</p>
          </article>
          <article className="card feature parents">
            <span className="feature-emoji" aria-hidden="true">👨‍👩‍👧</span>
            <h3>{l('للأسر', 'Families')}</h3>
            <p>{l('خطة أسبوعية توضح سبب كل نشاط، متابعة للتقدم، تقارير، ومجتمع آمن.', 'A weekly plan that explains every activity, progress tracking, reports and a safe community.')}</p>
          </article>
          <article className="card feature pros">
            <span className="feature-emoji" aria-hidden="true">🩺</span>
            <h3>{l('للمتخصصين', 'Professionals')}</h3>
            <p>{l('دليل موثّق، مواعيد، رسائل، وواجبات منزلية — فقط بإذن الأسرة.', 'A verified directory, appointments, messages and home assignments, only with the family’s permission.')}</p>
            <a href="#/for-pros">{l('للأطباء والمتخصصين ←', 'For doctors and specialists →')}</a>
          </article>
          <article className="card feature schools">
            <span className="feature-emoji" aria-hidden="true">🏫</span>
            <h3>{l('للمدارس والمراكز', 'Schools & centers')}</h3>
            <p>{l('دليل للمدارس الدامجة ومراكز التخاطب والتأهيل في كل محافظات مصر.', 'A directory of inclusive schools, speech and rehabilitation centers across Egypt.')}</p>
            <a href="#/for-schools">{l('للمدارس والمراكز ←', 'For schools and centres →')}</a>
          </article>
        </div>
      </section>

      <section className="intro-section">
        <h2>{l('كيف يعمل؟', 'How does it work?')}</h2>
        <ol className="steps">
          <li><span className="step-n">1</span><div><strong>{l('أنشئ ملف طفلك', "Create your child's profile")}</strong><p>{l('الاسم والعمر واهتماماته وما يساعده. الملف خاص بك وحدك.', 'Name, age, interests and what helps them. Only you can see it.')}</p></div></li>
          <li><span className="step-n">2</span><div><strong>{l('أجب عن أسئلة بسيطة', 'Answer a few simple questions')}</strong><p>{l('عن التواصل والحركة والحياة اليومية. هذا ليس اختباراً طبياً ولا يعطي تشخيصاً.', "About communication, movement and daily life. It's not a medical test and gives no diagnosis.")}</p></div></li>
          <li><span className="step-n">3</span><div><strong>{l('ابدأ الخطة الأسبوعية', 'Start the weekly plan')}</strong><p>{l('نشاطان في اليوم، مع سبب واضح لكل نشاط، وأنت توافق على كل شيء.', 'Two activities a day, each with a clear reason, and you approve everything.')}</p></div></li>
        </ol>
      </section>

      <section className="intro-section">
        <h2>{l('مريح للحواس', 'Gentle on the senses')}</h2>
        <ul className="calm-list">
          <li><span aria-hidden="true">🔇</span> {l('تحكم كامل في الصوت', 'Full control of sound')}</li>
          <li><span aria-hidden="true">🐢</span> {l('حركة هادئة أو بدون حركة', 'Calm motion, or none at all')}</li>
          <li><span aria-hidden="true">🔠</span> {l('خط كبير عند الحاجة', 'Large text when needed')}</li>
          <li><span aria-hidden="true">🗣️</span> {l('لوحة تواصل بالصور تنطق الكلمات', 'A picture board that speaks the words')}</li>
          <li><span aria-hidden="true">⏳</span> {l('بدون ضغط وقت ولا أصوات خطأ', 'No time pressure and no "wrong" sounds')}</li>
          <li><span aria-hidden="true">📴</span> {l('الأنشطة تعمل بدون إنترنت', 'Activities work offline')}</li>
        </ul>
      </section>

      <section className="intro-section promise">
        <h2>🔒 {l('وعدنا لك', 'Our promise')}</h2>
        <ul>
          <li>{l('بيانات طفلك خاصة ولا تُعرض للعامة أبداً.', "Your child's data is private and never shown publicly.")}</li>
          <li>{l('لا إعلانات، ولا استخدام لبيانات الأطفال في التسويق.', "No ads, and children's data is never used for marketing.")}</li>
          <li>{l('أمل لا يشخّص ولا يعالج؛ يساعدك في التعلم ويوجهك للمتخصصين.', "AMAL doesn't diagnose or treat; it helps with learning and points you to professionals.")}</li>
          <li>{l('يمكنك تنزيل بياناتك أو حذف حسابك في أي وقت.', 'You can download your data or delete your account at any time.')}</li>
        </ul>
        <div className="cta">
          <GuestButton />
        </div>
      </section>
    </main>
  )
}
