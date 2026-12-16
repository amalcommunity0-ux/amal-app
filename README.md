# أمل · AMAL

Inclusive learning and family support for children in Egypt. Arabic first, English second.

## Status: demo (every module, guest sign-in)

Anyone can try it with **"Try AMAL now as a guest"**: no email and no phone number (Supabase anonymous sign-in). Email + password sign-up also works, without email confirmation (demo setting). Everything is in Arabic (RTL) and English (LTR), switchable on every page without losing what you typed.

| Area | What works |
|------|-----------|
| Intro | Landing page for families of children with autism, ADHD, Down syndrome, speech and learning needs; logo theme |
| Children | Profiles with parental consent, parental controls (sound, motion, large text, difficulty), private emergency card |
| Questionnaire | 12 areas plus optional autism/ADHD/Down/speech questions; result is "areas to practise" and "strengths". No diagnosis, no scores |
| Weekly plan | 2 activities a day, each with its reason; parent approves, swaps, adds or removes; kids mode shows approved items only |
| Kids mode | 24 original activities: 11 games (emotions, counting, add/subtract, letters, listening, shapes & colours, patterns, memory, handwashing order, sentence builder, sorting), stories, visual routines, parent activities, flashcards, quiz, printable worksheet. Read-aloud, no timers, stars, streaks, badges, certificate, hold-to-exit, offline play with sync |
| Communication board | 18 picture cards plus custom ones, spoken aloud on the device, sentence strip |
| Progress | Stars, minutes, streak, per-area chart, parent observations, printable/PDF report |
| Family | Caregiver invite codes (no email), professional access grants (revocable, logged), consent history |
| Professionals | Application with private credential upload, admin verification, directory with filters, profile with fees and availability, messages (live), appointments (request/confirm/propose/accept/cancel/complete, meeting link, notes), reviews after a completed session, home assignments with parent completion and feedback |
| Schools & centers | Directory with filters; anyone can suggest a place, admins verify it |
| Community | 8 groups, follow, posts, comments with replies, likes, save, report, block, moderator hiding, rules |
| Also | Events & webinars with registration, announcements, resource library with a sibling corner, notifications (live bell, per-type opt-out), data export (JSON), account deletion |
| Admin | Stats, verification queues (professionals, places, content), reports, events and announcements, roles, audit log; content studio for content creators |

Every table has Row Level Security; the rules are tested in CI with pgTAP (`supabase/tests`).

### Not built, on purpose

- **AI features**: need a provider key, a privacy review, and a rule that no child-identifying data leaves the platform.
- **Payments, Google sign-in, maps, community photos/videos, professional profile photos, MFA screen**: not needed for the demo.
- **Suspending users** and **claiming an organization page**: need server-side admin code (service role), which this repo deliberately does not hold.

### Make yourself admin

Sign in once, set a display name in *My account*, then run (Supabase CLI, linked project):

```sh
supabase db query --linked "insert into public.user_roles select id, 'admin' from public.profiles where display_name = 'YOUR NAME'"
```

After that, admins grant roles (admin, moderator, content creator) from *Admin → Roles*.

## Architecture

| Part | Choice |
|------|--------|
| Frontend | React + TypeScript + Vite, plain CSS (no UI library) |
| Backend | Supabase project on the amalcommunity0-ux account (`guslxxsilwsqdimcgswx`, eu-west-1): Postgres, Auth, RLS |
| Hosting | Cloudflare Worker serving static assets (`wrangler.jsonc`), security headers in `public/_headers` |
| CI/CD | GitHub Actions (`.github/workflows/ci.yml`) |

The browser only ever holds the Supabase **publishable** key. Every row is protected by RLS. No service-role key exists anywhere in this repo or in CI.

## Decisions

- **Caregivers and professionals never get a copy of a child's data.** They get a row in `child_guardians` / `child_access_grants`, created by the parent, and RLS reads through it.
- **Plans are rules, not AI**: `src/plan.ts` (tested) ranks activities by the questionnaire, interests, age, difficulty and history, and writes down the reason for each.
- **Support needs are free text in the parent's words.** There's no diagnosis field and no scoring. AMAL is not a diagnostic tool.
- **File storage will use Supabase Storage** (private buckets + signed URLs), not Cloudflare R2, so that one permission system (RLS) covers both data and files.
- **System fonts** (Segoe UI / Noto Sans Arabic / SF Arabic). Loading Google Fonts would send every visitor's IP to Google.

## Run locally

```sh
npm install
# .env.local (git-ignored):
#   VITE_SUPABASE_URL=https://guslxxsilwsqdimcgswx.supabase.co
#   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
npm run dev
```

Checks: `npm run lint`, `npm test`, `npm run build`. The RLS tests (`supabase/tests`) need Docker: `supabase db start && supabase test db`.

## Pipeline

On every pull request and every push to `main`:

1. `npm audit` (production deps, high severity), lint, unit tests, build.
2. Fresh local Postgres with all migrations, then the RLS tenant-isolation tests.
3. Only if all pass: pull requests get a preview URL (`pr-<number>`), and `main` deploys to production, then the live URL is fetched to confirm it serves the app.

GitHub configuration it relies on:

- Variables: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `PRODUCTION_URL`
- Secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`

### Database migrations

Migrations live in `supabase/migrations`. CI tests them on a throwaway database but does **not** apply them to production. Apply each new one to production with `supabase link --project-ref guslxxsilwsqdimcgswx && supabase db push` after its PR is merged.

A legal review of Egypt's Personal Data Protection Law (151/2020) for children's data is needed before public launch.
