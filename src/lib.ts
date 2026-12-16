import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from './supabase.ts'

// ---------------------------------------------------------------- language: every string is written as an (ar, en) pair
export type Lang = 'ar' | 'en'
export type L = (ar: string, en: string) => string
export const I18n = createContext<{ lang: Lang; l: L }>({ lang: 'ar', l: (ar) => ar })
export const useI18n = () => useContext(I18n)
export type Bi = { ar: string; en: string }
export const pick = (lang: Lang, ar: string, en: string) => (lang === 'ar' ? ar : en)

export type AppError = { code?: string; message: string }

const KNOWN_ERRORS: Record<string, [string, string]> = {
  invalid_credentials: ['البريد الإلكتروني أو كلمة المرور غير صحيحة.', 'Wrong email or password.'],
  user_already_exists: ['هذا البريد مسجّل بالفعل. سجّل الدخول.', 'This email is already registered. Sign in instead.'],
  weak_password: ['كلمة المرور ضعيفة. اختر كلمة أطول.', 'That password is too weak. Choose a longer one.'],
  over_request_rate_limit: ['طلبات كثيرة. انتظر قليلاً ثم حاول مرة أخرى.', 'Too many requests. Wait a little and try again.'],
  anonymous_provider_disabled: ['الدخول كضيف غير مفعّل حالياً.', 'Guest access is not enabled right now.'],
  '42501': ['ليس لديك صلاحية لهذا الإجراء.', "You don't have permission to do that."],
  '23505': ['هذا موجود بالفعل.', 'This already exists.'],
  '23514': ['بعض البيانات غير صحيحة. راجعها وحاول مرة أخرى.', 'Some of the data is not valid. Check it and try again.'],
  P0002: ['غير موجود أو انتهت صلاحيته.', 'Not found or expired.'],
  '22023': ['هذا الإجراء غير متاح الآن.', "That action isn't available right now."],
}

export function errorText(l: L, e: AppError) {
  const k = e.code ? KNOWN_ERRORS[e.code] : undefined
  return k ? l(k[0], k[1]) : `${l('حدث خطأ. حاول مرة أخرى.', 'Something went wrong. Please try again.')} (${e.message})`
}

// ---------------------------------------------------------------- data loading
type Res<T> = { data: T | null; error: AppError | null }

// No generated DB types: rows are typed by the caller (to-one joins arrive as objects at runtime).
export function useLoad<T>(fn: () => PromiseLike<{ data: unknown; error: AppError | null }>, deps: unknown[]) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<AppError | null>(null)
  const [loaded, setLoaded] = useState(false)
  const [tick, setTick] = useState(0)
  useEffect(() => {
    let live = true
    fn().then(({ data, error }) => {
      if (!live) return
      setError(error)
      if (!error) setData(data as T)
      setLoaded(true)
    })
    return () => {
      live = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick])
  return { data, error, loaded, reload: () => setTick((t) => t + 1), setData }
}

// ---------------------------------------------------------------- hash routing (#/a/b/c)
export function useRoute(): string[] {
  const [hash, setHash] = useState(window.location.hash)
  useEffect(() => {
    const f = () => {
      setHash(window.location.hash)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  }, [])
  // Supabase auth links put tokens in the hash; those are not routes
  if (hash.includes('access_token=') || hash.includes('error=')) return []
  return hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent)
}
export const go = (path: string) => {
  window.location.hash = '#/' + path
}

// ---------------------------------------------------------------- speech (text-to-speech in the browser, nothing leaves the device)
export function speak(text: string, lang: Lang) {
  if (!('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = lang === 'ar' ? 'ar-EG' : 'en-US'
  u.rate = 0.9
  window.speechSynthesis.speak(u)
}

// ---------------------------------------------------------------- shared row types
export type Settings = {
  sound: boolean; motion: boolean; big_text: boolean; level: 1 | 2 | 3
  rewards?: boolean // stars and celebrations (parent control)
  needs?: string[] // support focus chosen by the parent
  avatar?: string
  favorites?: string[]
  schedule?: { emoji: string; label: string }[]
  tokens?: { goal: number; reward: string; count: number }
}
export const DEFAULT_SETTINGS: Settings = { sound: true, motion: true, big_text: false, level: 1, rewards: true }

export type Child = {
  id: string
  parent_id: string
  display_name: string
  date_of_birth: string
  preferred_language: Lang
  interests: string | null
  support_needs: string | null
  communication_notes: string | null
  goals: string | null
  settings: Settings
  emergency_info: string | null
}
export const CHILD_COLUMNS =
  'id, parent_id, display_name, date_of_birth, preferred_language, interests, support_needs, communication_notes, goals, settings, emergency_info'

export type Content = {
  id: string
  kind: 'game' | 'puzzle' | 'story' | 'animated' | 'song' | 'lesson' | 'speech' | 'routine' | 'activity' | 'video' | 'worksheet' | 'flashcards' | 'quiz'
  category: 'language' | 'math' | 'social' | 'motor' | 'daily_living' | 'cognitive'
  skills: string[]
  emoji: string
  title_ar: string
  title_en: string
  objective_ar: string
  objective_en: string
  body_ar: string
  body_en: string
  min_age: number
  max_age: number
  difficulty: number
  duration_min: number
  accessibility: string[]
  media_path: string | null
  status: 'in_review' | 'published' | 'rejected'
  created_by: string | null
  needs: string[]
}

export type Progress = { id?: number; child_id: string; content_id: string; stars: number; seconds: number; completed_at: string }
export type PlanItem = { day: number; content_id: string; reason: string; approved: boolean }

// Week starts on Saturday, as on most Egyptian calendars. Local date, YYYY-MM-DD.
export function weekStart(d = new Date()): string {
  const s = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 1) % 7))
  return `${s.getFullYear()}-${String(s.getMonth() + 1).padStart(2, '0')}-${String(s.getDate()).padStart(2, '0')}`
}
export const dayIndex = (d = new Date()) => (d.getDay() + 1) % 7 // 0 = Saturday

export const fmtDate = (iso: string, lang: Lang, withTime = false) =>
  new Date(iso).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  })

// ---------------------------------------------------------------- offline: cached catalogue + queued progress
const CONTENT_KEY = 'amal.content'
const QUEUE_KEY = 'amal.progressQueue'

export async function loadContent(): Promise<Res<Content[]>> {
  const res = await supabase.from('learning_content').select('*').eq('status', 'published').order('category')
  if (!res.error) {
    localStorage.setItem(CONTENT_KEY, JSON.stringify(res.data))
    return { data: res.data as Content[], error: null }
  }
  const cached = localStorage.getItem(CONTENT_KEY)
  return cached ? { data: JSON.parse(cached) as Content[], error: null } : { data: null, error: res.error }
}

const offline = (e: AppError | null) => !navigator.onLine || (e !== null && /fetch|network/i.test(e.message))

// shortcut: the queue lives in this browser's localStorage; a cleared browser loses unsynced plays
export async function recordProgress(row: Omit<Progress, 'id' | 'completed_at'>): Promise<'saved' | 'queued' | AppError> {
  const full = { ...row, completed_at: new Date().toISOString() }
  const { error } = await supabase.from('child_progress').insert(full)
  if (!error) return 'saved'
  if (offline(error)) {
    const q = JSON.parse(localStorage.getItem(QUEUE_KEY) ?? '[]')
    localStorage.setItem(QUEUE_KEY, JSON.stringify([...q, full]))
    return 'queued'
  }
  return error
}

export async function flushProgressQueue() {
  const q = JSON.parse(localStorage.getItem(QUEUE_KEY) ?? '[]') as Progress[]
  if (!q.length) return
  const { error } = await supabase.from('child_progress').insert(q)
  if (!error) localStorage.removeItem(QUEUE_KEY)
}

export { ageInYears } from './age.ts'
import { ageInYears as age } from './age.ts'
export function ageInYearsLabel(dob: string, lang: Lang) {
  const n = age(dob)
  if (lang === 'en') return n === 1 ? '1 year old' : `${n} years old`
  return n === 1 ? 'سنة واحدة' : n === 2 ? 'سنتان' : n >= 3 && n <= 10 ? `${n} سنوات` : `${n} سنة`
}
