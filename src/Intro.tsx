import { useState } from 'react'
import { supabase } from './supabase.ts'
import { useI18n } from './lib.ts'
import { Msg, useAction } from './ui.tsx'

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
  const [needs] = useState(() => [
    ['🧩', 'التوحد', 'Autism'],
    ['⚡', 'فرط الحركة وتشتت الانتباه', 'ADHD'],
    ['💛', 'متلازمة داون', 'Down syndrome'],
    ['🗣️', 'صعوبات النطق واللغة', 'Speech & language'],
    ['🌱', 'تأخر النمو', 'Developmental delays'],
    ['📖', 'صعوبات التعلم', 'Learning difficulties'],
  ])

  return (
    <main className="intro">
      <section className="intro-hero">
        <div className="bubbles" aria-hidden="true">
          <span className="b1" /><span className="b2" /><span className="b3" /><span className="b4" /><span className="b5" />
        </div>
        <img src="/amal-logo.jpg" alt="Amal" className="hero-logo" width="420" height="254" />
        <h1>{l('لكل طفل طريقة لينمو', 'Every child has a way to grow')}</h1>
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

      <section className="intro-section">
        <h2>{l('نرى الطفل قبل التشخيص', 'We see the child before the diagnosis')}</h2>
        <p className="muted">{l('أمل مصمم لدعم الأطفال مع:', 'AMAL is designed to support children with:')}</p>
        <ul className="chips">
          {needs.map(([e, ar, en]) => <li key={en}><span aria-hidden="true">{e}</span> {l(ar, en)}</li>)}
        </ul>
        <p>{l('…وأي احتياج تعليمي آخر. نبني على نقاط قوة طفلك واهتماماته، وليس على التصنيفات.', "…and any other learning need. We build on your child's strengths and interests, not on labels.")}</p>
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
          </article>
          <article className="card feature schools">
            <span className="feature-emoji" aria-hidden="true">🏫</span>
            <h3>{l('للمدارس والمراكز', 'Schools & centers')}</h3>
            <p>{l('دليل للمدارس الدامجة ومراكز التخاطب والتأهيل في كل محافظات مصر.', 'A directory of inclusive schools, speech and rehabilitation centers across Egypt.')}</p>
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
          <li><span aria-hidden="true">⏳</span> {l('بدون وقت محدد ولا أصوات خطأ', 'No timers and no "wrong" sounds')}</li>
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
