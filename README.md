# أمل · AMAL

Inclusive learning and family support for children in Egypt. Arabic first, English second.

## Status: demo (every module, guest sign-in)

Anyone can try it with **"Try AMAL now as a guest"**: no email and no phone number (Supabase anonymous sign-in). Email + password sign-up also works, without email confirmation (demo setting). Everything is in Arabic (RTL) and English (LTR), switchable on every page without losing what you typed.

| Area | What works |
|------|-----------|
| Website | Sketch intro redrawn from the AMAL film (pencil draws the family under the rainbow, then choices: child, parent, doctors, speech, community, schools), the "Amal" mascot and the 10-second intro video, a page for parents, programme pages per need (autism, ADHD, Down syndrome, speech, learning difficulties), ages and levels, pages for doctors/specialists and for schools/centres, "Who should I see?" guide, FAQ |
| Learning programmes | 91 original activities, each tagged with the needs it was designed for, an age range and a level: 12 narrated animated videos (video modelling), 5 songs with tunes played in the browser, 4 "say it with me" speech sets, 6 interactive lessons, 12 social stories, 8 picture routines, 8 activities with a grown-up, 5 flashcard sets, 4 quizzes, 3 worksheets, and 24 games and puzzles with 3 levels each (jigsaws, mazes, shadow match, odd one out, size order, what's missing, catch the star, follow the colours, tracing letters/numbers/shapes, letter sounds…) |
| Everyday tools | Picture schedule, first–then board, visual timer, calm corner with guided breathing, feelings check-in (saved to the parent's notes), token reward board |
| Children | Profiles with parental consent, parental controls (sound, motion, large text, difficulty), private emergency card |
| Questionnaire | 12 areas plus optional autism/ADHD/Down/speech questions; result is "areas to practise" and "strengths". No diagnosis, no scores |
| Weekly plan | 2 activities a day, each with its reason, preferring activities made for the needs the parent chose; parent approves, swaps, adds or removes; kids mode shows approved items only |
| Library and goals | Browse everything by need, age, type and area, preview, add to any day; family goals (working/achieved) visible to granted professionals |
| Kids corner | Open to any child with one tap (guest session): pick an age (2–4, 5–7, 8–12), then a door: videos, games, puzzles, songs, stories, talk and learn, my day; a grown-up can filter by need. Nothing is saved there; a child profile adds the plan and stars |
| Kids mode | Avatar, favourites, today's journey, tools, "For me" filter (age and needs), level picker with "next level" after three stars. Read-aloud, no time pressure, stars and badges (parent can turn them off), certificate, hold-to-exit, offline play with sync |
| Communication board | 18 picture cards plus custom ones, spoken aloud on the device, sentence strip |
| Progress | Stars, minutes, streak, per-area chart, parent observations, printable/PDF report |
| Family | Caregiver invite codes (no email), professional access grants (revocable, logged), consent history |
| Professionals | Doctors (paediatric, developmental, psychiatry, neurology), therapists and educators. Application with private credential upload, profile photo, admin verification with an expiry date, directory with filters, profile with fees and availability, messages (live), appointments (request/confirm/propose/accept/cancel/complete, meeting link, notes), reviews after a completed session, home assignments with parent completion, photo/video evidence and feedback |
| Schools & centers | Directory with filters and map search links, including hospital and university clinics; 7 real places researched from public sources, shown as "public source, not verified" with the source link; anyone can suggest a place, admins verify it; staff can ask to manage a verified page and edit its details once approved |
| Community | 8 groups, follow, posts with an optional photo or short video (poster confirms no child is identifiable), comments with replies, likes, save, report, block, moderator hiding, rules |
| Also | Events & webinars with registration, announcements, resource library with a sibling corner, notifications (live bell, per-type opt-out), home reminders and a getting-started checklist, two-step sign-in (authenticator app), data export (JSON), account deletion |
| Admin | Stats, verification queues (professionals, places, content, page claims), reports, events and announcements, roles, suspensions (block posting, messaging and appointments for a set time), audit log; content studio where creators tag content by need |

Every table has Row Level Security; the rules are tested in CI with pgTAP (`supabase/tests`).

### Not built, on purpose

- **AI features**: need a provider key, a privacy review, and a rule that no child-identifying data leaves the platform.
- **Payments, Google sign-in**: not needed for the demo.
- **Embedded maps**: places link to an OpenStreetMap search instead, so no third-party scripts run on our pages.
- **Named doctors and filmed videos**: individual doctors are not scraped from the web (privacy); they appear when they apply and an admin verifies them. University and hospital clinics are listed from public sources instead. Videos are animated scenes built in code, plus the owner's own intro video.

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
