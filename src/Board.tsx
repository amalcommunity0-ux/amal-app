import { useState, type FormEvent } from 'react'
import { supabase } from './supabase.ts'
import { speak, useI18n, useLoad, type Child } from './lib.ts'
import { BOARD } from './data.ts'
import { Msg, useAction } from './ui.tsx'

type Card = { id: number; emoji: string; label: string }

// Picture communication board: tap a card, it is spoken aloud and added to a sentence strip. Speech stays on the device.
export function Board({ child, kid }: { child: Child; kid?: boolean }) {
  const { l, lang } = useI18n()
  const custom = useLoad<Card[]>(() => supabase.from('board_cards').select('id, emoji, label').eq('child_id', child.id).order('created_at'), [child.id])
  const [strip, setStrip] = useState<string[]>([])
  const [emoji, setEmoji] = useState('')
  const [label, setLabel] = useState('')
  const a = useAction()
  const voice = child.settings.sound !== false
  const say = (t: string) => voice && speak(t, lang)

  const cards = [...BOARD.map((c) => ({ key: c.en, emoji: c.emoji, label: lang === 'ar' ? c.ar : c.en })), ...(custom.data ?? []).map((c) => ({ key: `c${c.id}`, emoji: c.emoji, label: c.label, id: c.id }))]

  async function add(e: FormEvent) {
    e.preventDefault()
    if (await a.run(() => supabase.from('board_cards').insert({ child_id: child.id, emoji: emoji.trim() || '⭐', label: label.trim() }))) {
      setEmoji('')
      setLabel('')
      custom.reload()
    }
  }

  return (
    <div className="board-wrap">
      <div className="strip" aria-live="polite">
        <span className="strip-text">{strip.join(' ') || <span className="muted">{l('اضغط على الصور لتكوين جملة', 'Tap pictures to make a sentence')}</span>}</span>
        <button type="button" className="secondary" disabled={!strip.length} onClick={() => say(strip.join(' '))}>🔊 {l('قل الجملة', 'Say it')}</button>
        <button type="button" className="link" disabled={!strip.length} onClick={() => setStrip(strip.slice(0, -1))} aria-label={l('احذف آخر كلمة', 'Remove last word')}>⌫</button>
        <button type="button" className="link" disabled={!strip.length} onClick={() => setStrip([])}>{l('امسح', 'Clear')}</button>
      </div>
      <ul className="board">
        {cards.map((c) => (
          <li key={c.key}>
            <button type="button" className="board-card" onClick={() => { say(c.label); setStrip([...strip, c.label]) }}>
              <span className="big-emoji" aria-hidden="true">{c.emoji}</span>
              <span>{c.label}</span>
            </button>
            {!kid && 'id' in c && (
              <button type="button" className="link small" onClick={async () => { await supabase.from('board_cards').delete().eq('id', c.id); custom.reload() }} aria-label={l(`احذف ${c.label}`, `Delete ${c.label}`)}>✖</button>
            )}
          </li>
        ))}
      </ul>
      {!kid && (
        <form className="card inline-form no-print" onSubmit={add}>
          <strong>{l('أضف بطاقة خاصة بطفلك', 'Add a card for your child')}</strong>
          <input className="emoji-input" maxLength={8} value={emoji} onChange={(e) => setEmoji(e.target.value)} aria-label={l('رمز تعبيري', 'Emoji')} placeholder="🍉" />
          <input required maxLength={40} value={label} onChange={(e) => setLabel(e.target.value)} aria-label={l('الكلمة', 'Word')} placeholder={l('مثلاً: بطيخ', 'e.g. Watermelon')} />
          <button type="submit" className="primary" disabled={a.busy}>{l('أضف', 'Add')}</button>
          <Msg error={a.error} />
        </form>
      )}
    </div>
  )
}
