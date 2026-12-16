import type { Content, PlanItem, Progress } from './lib.ts'
import { QUESTIONS } from './data.ts'

export type Answers = Record<string, string>
export type Profile = { practice: string[]; strengths: string[] }

const POINTS: Record<string, number> = { usually: 2, sometimes: 1, not_yet: 0 } // "unsure" is ignored

// Educational planning only: areas to practise and strengths. No totals, percentages or severity.
export function scoreAssessment(answers: Answers): Profile {
  const per: Record<string, number[]> = {}
  for (const q of QUESTIONS) {
    const p = POINTS[answers[q.id]]
    if (p !== undefined) (per[q.area] ??= []).push(p)
  }
  const practice: string[] = []
  const strengths: string[] = []
  for (const [area, pts] of Object.entries(per)) {
    const avg = pts.reduce((a, b) => a + b, 0) / pts.length
    if (avg <= 1) practice.push(area)
    else if (avg >= 1.5) strengths.push(area)
  }
  return { practice, strengths }
}

const hash01 = (s: string) => {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return (h >>> 0) / 4294967296
}

export type PlanInput = {
  content: Content[]
  age: number
  level: number
  profile: Profile
  interests: string[]
  progress: Progress[]
  needs?: string[] // support needs the parent chose (autism, adhd, down, speech, learning)
  seed: string // the week, so each week varies but a week's plan is stable
}

// Two activities a day for 7 days. Each item carries the reason it was chosen.
export function buildPlan({ content, age, level, profile, interests, progress, needs = [], seed }: PlanInput): PlanItem[] {
  const playable = content.filter((c) => c.status === 'published' && c.kind !== 'worksheet' && c.kind !== 'video')
  let pool = playable.filter((c) => age >= c.min_age && age <= c.max_age)
  if (pool.length < 4) pool = playable
  if (!pool.length) return []

  const done: Record<string, number> = {}
  const lastStars: Record<string, number> = {}
  for (const p of [...progress].sort((a, b) => a.completed_at.localeCompare(b.completed_at))) {
    done[p.content_id] = (done[p.content_id] ?? 0) + 1
    lastStars[p.content_id] = p.stars
  }

  const scored = pool
    .map((c) => {
      const practice = c.skills.find((s) => profile.practice.includes(s))
      const interest = c.skills.find((s) => interests.includes(s))
      const strength = c.skills.find((s) => profile.strengths.includes(s))
      const fits = (c.needs ?? []).find((n) => needs.includes(n))
      const retry = lastStars[c.id] !== undefined && lastStars[c.id] < 2
      const fit = c.difficulty === level ? 1 : c.difficulty < level ? 0.5 : -1
      const score =
        (practice ? 3 : 0) + (fits ? 2 : 0) + (interest ? 2 : 0) + (strength ? 1 : 0) + (retry ? 1 : 0) + fit -
        Math.min(done[c.id] ?? 0, 6) * 0.25 + hash01(seed + c.id) * 0.01
      const reason = practice
        ? `practice:${practice}`
        : fits
          ? `fits:${fits}`
          : retry
          ? 'retry'
          : interest
            ? `interest:${interest}`
            : strength
              ? `strength:${strength}`
              : done[c.id]
                ? 'variety'
                : 'new'
      return { id: c.id, score, reason }
    })
    .sort((a, b) => b.score - a.score)

  const top = scored.slice(0, 8)
  const perDay = top.length >= 2 ? 2 : 1
  const items: PlanItem[] = []
  for (let day = 0; day < 7; day++)
    for (let slot = 0; slot < perDay; slot++) {
      const pick = top[(day * perDay + slot) % top.length]
      items.push({ day, content_id: pick.id, reason: pick.reason, approved: false })
    }
  return items
}

const localDay = (iso: string) => {
  const d = new Date(iso)
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
}

export function rewards(progress: Progress[], content: Content[], today = new Date()) {
  const stars = progress.reduce((a, p) => a + p.stars, 0)
  const seconds = progress.reduce((a, p) => a + p.seconds, 0)
  const days = new Set(progress.map((p) => localDay(p.completed_at)))
  let streak = 0
  const d = new Date(today)
  if (!days.has(localDay(d.toISOString()))) d.setDate(d.getDate() - 1) // today not played yet: streak can still be alive
  while (days.has(localDay(d.toISOString()))) {
    streak++
    d.setDate(d.getDate() - 1)
  }
  const byId = new Map(content.map((c) => [c.id, c.category]))
  const categories = new Set(progress.map((p) => byId.get(p.content_id)).filter(Boolean))
  const badges = [
    progress.length >= 1 && 'first',
    stars >= 10 && 'stars10',
    stars >= 50 && 'stars50',
    streak >= 3 && 'streak3',
    categories.size >= 6 && 'explorer',
    progress.length >= 25 && 'activities25',
  ].filter((b): b is string => typeof b === 'string')
  return { stars, points: progress.length * 10 + stars * 5, minutes: Math.round(seconds / 60), streak, badges }
}
