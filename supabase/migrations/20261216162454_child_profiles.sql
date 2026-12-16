-- Each child profile belongs to exactly one parent: the signed-in user who created it.
create table public.child_profiles (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  display_name text not null check (char_length(trim(display_name)) between 1 and 50),
  date_of_birth date not null check (date_of_birth > date '2000-01-01' and date_of_birth <= current_date),
  preferred_language text not null default 'ar' check (preferred_language in ('ar', 'en')),
  interests text check (char_length(interests) <= 1000),
  support_needs text check (char_length(support_needs) <= 1000),
  communication_notes text check (char_length(communication_notes) <= 1000),
  goals text check (char_length(goals) <= 1000),
  -- no default: the parent must explicitly tick consent; created_at records when
  parental_consent boolean not null check (parental_consent),
  created_at timestamptz not null default now()
);

create index child_profiles_parent_id_idx on public.child_profiles (parent_id);

alter table public.child_profiles enable row level security;

-- anon never touches child data; truncate would bypass RLS, so nobody but the owner role gets it
revoke all on public.child_profiles from anon;
revoke truncate, references, trigger on public.child_profiles from authenticated;

create policy "parents read own children" on public.child_profiles
  for select to authenticated using (parent_id = (select auth.uid()));

create policy "parents add own children" on public.child_profiles
  for insert to authenticated with check (parent_id = (select auth.uid()));

create policy "parents update own children" on public.child_profiles
  for update to authenticated
  using (parent_id = (select auth.uid()))
  with check (parent_id = (select auth.uid()));

create policy "parents delete own children" on public.child_profiles
  for delete to authenticated using (parent_id = (select auth.uid()));
