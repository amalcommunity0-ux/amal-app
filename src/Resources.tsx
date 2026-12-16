import { useState } from 'react'
import { useI18n } from './lib.ts'
import { RESOURCES } from './data.ts'
import { Page } from './ui.tsx'

const TOPICS: [string, string, string][] = [
  ['', 'الكل', 'All'], ['needs', 'فهم الاحتياجات', 'Understanding needs'], ['learning', 'التعلم في البيت', 'Learning at home'],
  ['communication', 'التواصل', 'Communication'], ['routines', 'الروتين اليومي', 'Daily routines'], ['school', 'المدرسة', 'School'],
  ['services', 'الخدمات', 'Services'], ['parents', 'دعم أولياء الأمور', 'Parent support'], ['siblings', 'ركن الإخوة', 'Sibling corner'],
]

export function Resources({ id }: { id?: string }) {
  const { l, lang } = useI18n()
  const [topic, setTopic] = useState('')
  const r = id ? RESOURCES.find((x) => x.id === id) : undefined
  if (r) {
    const t = r[lang]
    return (
      <article className="card article">
        <a href="#/resources" className="link">← {l('مكتبة الموارد', 'Resources')}</a>
        <h1><span aria-hidden="true">{r.emoji}</span> {t.title}</h1>
        {t.body.map((p, i) => <p key={i}>{p}</p>)}
        <p className="msg info">{l('هذه معلومات عامة للتوعية وليست نصيحة طبية.', 'This is general awareness information, not medical advice.')}</p>
      </article>
    )
  }
  const list = RESOURCES.filter((x) => !topic || x.topic === topic)
  return (
    <Page title={l('مكتبة الموارد', 'Resource library')} sub={l('مقالات قصيرة ومبسطة لأولياء الأمور والإخوة.', 'Short, simple articles for parents and siblings.')}>
      <div className="chip-checks" role="group" aria-label={l('الموضوع', 'Topic')}>
        {TOPICS.map(([k, ar, en]) => <button key={k} type="button" className={topic === k ? 'chip on' : 'chip'} aria-pressed={topic === k} onClick={() => setTopic(k)}>{l(ar, en)}</button>)}
      </div>
      <ul className="cards">
        {list.map((x) => (
          <li key={x.id} className="card quick-link"><a href={`#/resources/${x.id}`}><span className="big-emoji" aria-hidden="true">{x.emoji}</span> {x[lang].title}</a></li>
        ))}
      </ul>
    </Page>
  )
}
