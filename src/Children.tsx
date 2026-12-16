import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from './supabase.ts'
import { ageInYears } from './age.ts'
import { errorText, type AppError, type Lang, type T } from './i18n.ts'

type Child = {
  id: string
  display_name: string
  date_of_birth: string
  preferred_language: Lang
  interests: string | null
  support_needs: string | null
  communication_notes: string | null
  goals: string | null
}

type Draft = Omit<Child, 'id'> & { id?: string }

const COLUMNS = 'id, display_name, date_of_birth, preferred_language, interests, support_needs, communication_notes, goals'
const blank: Draft = {
  display_name: '',
  date_of_birth: '',
  preferred_language: 'ar',
  interests: '',
  support_needs: '',
  communication_notes: '',
  goals: '',
}

export function Children({ t }: { t: T }) {
  const [children, setChildren] = useState<Child[] | null>(null)
  const [error, setError] = useState<AppError | null>(null)
  const [draft, setDraft] = useState<Draft | null>(null)
  const [saved, setSaved] = useState(false)

  async function load() {
    const { data, error } = await supabase.from('child_profiles').select(COLUMNS).order('created_at')
    if (error) setError(error)
    else setChildren(data)
  }

  useEffect(() => {
    load()
  }, [])

  async function remove(child: Child) {
    if (!window.confirm(t.confirmDelete)) return
    setError(null)
    setSaved(false)
    const { error } = await supabase.from('child_profiles').delete().eq('id', child.id)
    if (error) setError(error)
    else load()
  }

  if (draft) {
    return (
      <ChildForm
        t={t}
        initial={draft}
        onCancel={() => setDraft(null)}
        onSaved={() => {
          setDraft(null)
          setSaved(true)
          load()
        }}
      />
    )
  }

  return (
    <section>
      <div className="section-head">
        <div>
          <h1>{t.myChildren}</h1>
          <p className="muted">{t.privacyNote}</p>
        </div>
        <button
          type="button"
          className="primary"
          onClick={() => {
            setSaved(false)
            setDraft(blank)
          }}
        >
          {t.addChild}
        </button>
      </div>

      {error && <p className="msg error" role="alert">{errorText(t, error)}</p>}
      {saved && <p className="msg ok" role="status">{t.saved}</p>}

      {children === null ? (
        !error && <p role="status">{t.loading}</p>
      ) : children.length === 0 ? (
        <p className="card empty">{t.noChildren}</p>
      ) : (
        <ul className="children">
          {children.map((c) => (
            <li key={c.id} className="card child">
              <div className="avatar" aria-hidden="true">{c.display_name.trim().charAt(0)}</div>
              <div className="child-info">
                <h2>{c.display_name}</h2>
                <p className="muted">{t.ageYears(ageInYears(c.date_of_birth))}</p>
              </div>
              <div className="child-actions">
                <button
                  type="button"
                  className="secondary"
                  onClick={() => {
                    setSaved(false)
                    setDraft({ ...c })
                  }}
                  aria-label={`${t.editChild}: ${c.display_name}`}
                >
                  {t.editChild}
                </button>
                <button
                  type="button"
                  className="danger"
                  onClick={() => remove(c)}
                  aria-label={`${t.deleteChild}: ${c.display_name}`}
                >
                  {t.deleteChild}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function ChildForm({ t, initial, onCancel, onSaved }: { t: T; initial: Draft; onCancel: () => void; onSaved: () => void }) {
  const [draft, setDraft] = useState(initial)
  const [consent, setConsent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<AppError | null>(null)
  const isNew = !initial.id
  const [today] = useState(() => new Date().toISOString().slice(0, 10)) // UTC, matching the database's current_date check

  const set = (field: keyof Draft) => (e: { target: { value: string } }) => setDraft({ ...draft, [field]: e.target.value })

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const row = {
      display_name: draft.display_name.trim(),
      date_of_birth: draft.date_of_birth,
      preferred_language: draft.preferred_language,
      interests: draft.interests?.trim() || null,
      support_needs: draft.support_needs?.trim() || null,
      communication_notes: draft.communication_notes?.trim() || null,
      goals: draft.goals?.trim() || null,
    }
    const { error } = isNew
      ? await supabase.from('child_profiles').insert({ ...row, parental_consent: consent })
      : await supabase.from('child_profiles').update(row).eq('id', initial.id!)
    setBusy(false)
    if (error) setError(error)
    else onSaved()
  }

  const optional = <span className="muted"> ({t.optional})</span>

  return (
    <form className="card form" onSubmit={submit}>
      <h1>{isNew ? t.addChild : `${t.editChild}: ${initial.display_name}`}</h1>

      <label>
        {t.childName}
        <input required maxLength={50} value={draft.display_name} onChange={set('display_name')} />
      </label>
      <label>
        {t.dateOfBirth}
        <input type="date" required min="2000-01-02" max={today} value={draft.date_of_birth} onChange={set('date_of_birth')} />
      </label>
      <label>
        {t.childLanguage}
        <select value={draft.preferred_language} onChange={set('preferred_language')}>
          <option value="ar">العربية</option>
          <option value="en">English</option>
        </select>
      </label>
      <label>
        <span>{t.interests}{optional}</span>
        <textarea maxLength={1000} rows={2} value={draft.interests ?? ''} onChange={set('interests')} />
      </label>
      <label>
        <span>{t.supportNeeds}{optional}</span>
        <textarea
          maxLength={1000}
          rows={3}
          value={draft.support_needs ?? ''}
          onChange={set('support_needs')}
          aria-describedby="support-hint"
        />
        <small id="support-hint">{t.supportNeedsHint}</small>
      </label>
      <label>
        <span>{t.communication}{optional}</span>
        <textarea maxLength={1000} rows={2} value={draft.communication_notes ?? ''} onChange={set('communication_notes')} />
      </label>
      <label>
        <span>{t.goals}{optional}</span>
        <textarea maxLength={1000} rows={2} value={draft.goals ?? ''} onChange={set('goals')} />
      </label>

      {isNew && (
        <label className="consent">
          <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          <span>{t.consent}</span>
        </label>
      )}

      {error && <p className="msg error" role="alert">{errorText(t, error)}</p>}

      <div className="form-actions">
        <button type="submit" className="primary" disabled={busy}>{busy ? t.saving : t.save}</button>
        <button type="button" className="secondary" onClick={onCancel} disabled={busy}>{t.cancel}</button>
      </div>
    </form>
  )
}
