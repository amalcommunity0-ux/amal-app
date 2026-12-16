import { useState, type FormEvent } from 'react'
import { supabase } from './supabase.ts'
import { DEFAULT_SETTINGS, go, useI18n, type Child, type Settings } from './lib.ts'
import { Msg, useAction } from './ui.tsx'
import { NEEDS, NEED_EMOJI } from './data.ts'

type Draft = Omit<Child, 'id' | 'parent_id' | 'emergency_info'>
const blank: Draft = {
  display_name: '', date_of_birth: '', preferred_language: 'ar', interests: '', support_needs: '',
  communication_notes: '', goals: '', settings: DEFAULT_SETTINGS,
}

// Add a child (no `child`) or edit one. Parental controls live here: sound, motion, text size, difficulty.
export function ChildForm({ child, onSaved }: { child?: Child; onSaved?: () => void }) {
  const { l } = useI18n()
  const [d, setD] = useState<Draft>(child ? { ...child, settings: { ...DEFAULT_SETTINGS, ...child.settings } } : blank)
  const [consent, setConsent] = useState(false)
  const [today] = useState(() => new Date().toISOString().slice(0, 10)) // UTC, like the database's current_date check
  const a = useAction()
  const set = (k: keyof Draft) => (e: { target: { value: string } }) => setD({ ...d, [k]: e.target.value })
  const setS = (s: Partial<Settings>) => setD({ ...d, settings: { ...d.settings, ...s } })

  async function submit(e: FormEvent) {
    e.preventDefault()
    const row = {
      display_name: d.display_name.trim(),
      date_of_birth: d.date_of_birth,
      preferred_language: d.preferred_language,
      interests: d.interests?.trim() || null,
      support_needs: d.support_needs?.trim() || null,
      communication_notes: d.communication_notes?.trim() || null,
      goals: d.goals?.trim() || null,
      settings: d.settings,
    }
    if (child) {
      if (await a.run(() => supabase.from('child_profiles').update(row).eq('id', child.id), l('تم الحفظ.', 'Saved.'))) onSaved?.()
    } else {
      let newId = ''
      const ok = await a.run(async () => {
        const res = await supabase.from('child_profiles').insert({ ...row, parental_consent: consent }).select('id').single()
        newId = res.data?.id ?? ''
        return res
      })
      if (ok) go(`child/${newId}/questionnaire`)
    }
  }

  async function remove() {
    if (!child || !window.confirm(l(`حذف ملف ${child.display_name} وكل بياناته نهائياً؟`, `Delete ${child.display_name}'s profile and all its data permanently?`))) return
    if (await a.run(() => supabase.from('child_profiles').delete().eq('id', child.id))) go('')
  }

  const opt = <span className="muted"> ({l('اختياري', 'optional')})</span>
  return (
    <form className="card form" onSubmit={submit}>
      <h1>{child ? l('ملف الطفل والإعدادات', 'Profile and settings') : l('إضافة طفل', 'Add a child')}</h1>
      <label>
        {l('اسم الطفل (كما تحب أن يظهر)', 'Child’s name (as you’d like it shown)')}
        <input required maxLength={50} value={d.display_name} onChange={set('display_name')} />
      </label>
      <label>
        {l('تاريخ الميلاد', 'Date of birth')}
        <input type="date" required min="2000-01-02" max={today} value={d.date_of_birth} onChange={set('date_of_birth')} />
      </label>
      <label>
        {l('لغة الطفل المفضلة', 'Preferred language')}
        <select value={d.preferred_language} onChange={set('preferred_language')}>
          <option value="ar">العربية</option>
          <option value="en">English</option>
        </select>
      </label>
      <label><span>{l('اهتماماته وأنشطته المفضلة', 'Interests and favourite activities')}{opt}</span>
        <textarea maxLength={1000} rows={2} value={d.interests ?? ''} onChange={set('interests')} /></label>
      <label><span>{l('ما الذي يساعد طفلك على التعلّم؟', 'What helps your child learn?')}{opt}</span>
        <textarea maxLength={1000} rows={3} value={d.support_needs ?? ''} onChange={set('support_needs')} aria-describedby="sn-hint" />
        <small id="sn-hint">{l('اكتب بكلماتك. لا نطلب تشخيصاً طبياً.', 'In your own words. We never ask for a medical diagnosis.')}</small></label>
      <label><span>{l('طريقة التواصل المفضلة', 'Preferred way of communicating')}{opt}</span>
        <textarea maxLength={1000} rows={2} value={d.communication_notes ?? ''} onChange={set('communication_notes')} /></label>
      <label><span>{l('أهداف تعليمية', 'Learning goals')}{opt}</span>
        <textarea maxLength={1000} rows={2} value={d.goals ?? ''} onChange={set('goals')} /></label>

      <fieldset className="settings">
        <legend>{l('ما الذي تريد أن نركّز عليه؟', 'What would you like us to focus on?')}{opt}</legend>
        <p className="muted small">{l('نقترح أنشطة مصممة لهذه الاحتياجات أولاً. ليس تشخيصاً، ويمكنك تغييره في أي وقت.', 'We suggest activities designed for these needs first. Not a diagnosis; change it any time.')}</p>
        <div className="checks">
          {NEEDS.map(([k, ar, en]) => (
            <label key={k} className="check"><input type="checkbox" checked={(d.settings.needs ?? []).includes(k)}
              onChange={(e) => setS({ needs: e.target.checked ? [...(d.settings.needs ?? []), k] : (d.settings.needs ?? []).filter((x) => x !== k) })} /> {NEED_EMOJI[k]} {l(ar, en)}</label>
          ))}
        </div>
      </fieldset>

      <fieldset className="settings">
        <legend>{l('إعدادات وضع الطفل (تحكم ولي الأمر)', 'Kids mode settings (parental controls)')}</legend>
        <label className="check"><input type="checkbox" checked={d.settings.sound} onChange={(e) => setS({ sound: e.target.checked })} /> 🔊 {l('الصوت والقراءة بصوت عالٍ', 'Sound and read-aloud')}</label>
        <label className="check"><input type="checkbox" checked={d.settings.motion} onChange={(e) => setS({ motion: e.target.checked })} /> ✨ {l('الحركات والاحتفالات', 'Animations and celebrations')}</label>
        <label className="check"><input type="checkbox" checked={d.settings.rewards !== false} onChange={(e) => setS({ rewards: e.target.checked })} /> ⭐ {l('النجوم والشارات', 'Stars and badges')}</label>
        <label className="check"><input type="checkbox" checked={d.settings.big_text} onChange={(e) => setS({ big_text: e.target.checked })} /> 🔠 {l('خط كبير', 'Large text')}</label>
        <label>
          {l('مستوى الصعوبة', 'Difficulty level')}
          <select value={d.settings.level} onChange={(e) => setS({ level: Number(e.target.value) as 1 | 2 | 3 })}>
            <option value={1}>{l('1 - سهل', '1 - Easy')}</option>
            <option value={2}>{l('2 - متوسط', '2 - Medium')}</option>
            <option value={3}>{l('3 - تحدٍّ', '3 - Challenge')}</option>
          </select>
        </label>
      </fieldset>

      {!child && (
        <label className="consent">
          <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          <span>{l('أنا ولي أمر هذا الطفل أو الوصي القانوني عليه، وأوافق على أن يحفظ أمل هذه المعلومات لتخصيص التعلّم. لن تُعرض بشكل علني.',
            "I am this child's parent or legal guardian, and I agree that AMAL may store this information to personalise learning. It is never shown publicly.")}</span>
        </label>
      )}
      <Msg error={a.error} ok={a.ok} />
      <div className="form-actions">
        <button type="submit" className="primary" disabled={a.busy}>{a.busy ? l('جارٍ الحفظ…', 'Saving…') : l('حفظ', 'Save')}</button>
        {!child && <a href="#/" className="button secondary">{l('إلغاء', 'Cancel')}</a>}
        {child && <button type="button" className="danger" onClick={remove} disabled={a.busy}>{l('حذف الملف', 'Delete profile')}</button>}
      </div>
    </form>
  )
}
