# أمل · AMAL

Inclusive learning and family support for children in Egypt. Arabic first, English second.

## Status: Milestone 1 (foundation)

Working now:

- Parent sign-up, sign-in, sign-out and password reset (Supabase Auth, email + password).
- Child profiles: add, edit, delete, with explicit parental consent on creation.
- Arabic (RTL) and English (LTR), switchable without losing what you typed.
- Each parent sees only their own children. This is enforced in the database with Row Level Security, not just in the UI, and it is tested in CI.

## Architecture

| Part | Choice |
|------|--------|
| Frontend | React + TypeScript + Vite, plain CSS (no UI library) |
| Backend | Supabase project on the amalcommunity0-ux account (`guslxxsilwsqdimcgswx`, eu-west-1): Postgres, Auth, RLS |
| Hosting | Cloudflare Worker serving static assets (`wrangler.jsonc`), security headers in `public/_headers` |
| CI/CD | GitHub Actions (`.github/workflows/ci.yml`) |

The browser only ever holds the Supabase **publishable** key. Every row is protected by RLS. No service-role key exists anywhere in this repo or in CI.

## Decisions

- **One table so far** (`child_profiles`, owned by `parent_id`). Caregivers and professionals will need a `child_guardians` / consent-grant table. It gets added when those features are built, not before.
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

## Roadmap

1. ~~Foundation, auth, child profiles~~ (this milestone)
2. Parent educational-needs questionnaire (no diagnosis, no severity scores)
3. Content model + admin review workflow, then the first kids activities
4. Weekly plan suggestions with "why this activity" explanations, parent-approved
5. Progress tracking, observations, PDF reports
6. Professionals: verification workflow first, directory second (no unverified "verified" badges)
7. Messaging/appointments with parent-granted access
8. Community with moderation
9. AI assistance (no child-identifying data to external providers)

A legal review of Egypt's Personal Data Protection Law (151/2020) for children's data is needed before public launch.
