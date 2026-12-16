-- The AMAL demo ecosystem: roles, profiles, learning, community, directories, admin.
-- Every table has RLS. This project does not auto-expose tables, so every grant below is deliberate.

-- ---------------------------------------------------------------- roles and helpers
create table public.user_roles (
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in ('admin', 'moderator', 'content_creator')),
  primary key (user_id, role)
);
alter table public.user_roles enable row level security;
grant select on public.user_roles to authenticated;
create policy "users read own roles" on public.user_roles
  for select to authenticated using (user_id = (select auth.uid()));

create function public.has_role(r text) returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.user_roles where user_id = (select auth.uid()) and role = r) $$;

create function public.is_moderator() returns boolean
language sql stable security definer set search_path = ''
as $$ select public.has_role('admin') or public.has_role('moderator') $$;

create function public.is_my_child(c uuid) returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.child_profiles where id = c and parent_id = (select auth.uid())) $$;

create domain public.governorate as text check (value in (
  'cairo', 'giza', 'alexandria', 'qalyubia', 'sharqia', 'dakahlia', 'gharbia', 'monufia', 'beheira',
  'kafr_el_sheikh', 'damietta', 'port_said', 'ismailia', 'suez', 'north_sinai', 'south_sinai', 'red_sea',
  'faiyum', 'beni_suef', 'minya', 'asyut', 'sohag', 'qena', 'luxor', 'aswan', 'new_valley', 'matrouh'));

-- ---------------------------------------------------------------- profiles (display name only)
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '' check (char_length(display_name) <= 60),
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;
create policy "members read display names" on public.profiles for select to authenticated using (true);
create policy "users rename themselves" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, left(trim(coalesce(new.raw_user_meta_data ->> 'display_name', '')), 60));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();
insert into public.profiles (id) select id from auth.users on conflict do nothing;

-- ---------------------------------------------------------------- child settings + private emergency card
alter table public.child_profiles
  add column settings jsonb not null default '{"sound": true, "motion": true, "big_text": false, "level": 1}'
    check (jsonb_typeof(settings) = 'object' and pg_column_size(settings) < 2000),
  add column emergency_info text check (char_length(emergency_info) <= 2000);

-- ---------------------------------------------------------------- educational needs questionnaire (not a diagnosis)
create table public.assessments (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.child_profiles (id) on delete cascade,
  answers jsonb not null check (jsonb_typeof(answers) = 'object' and pg_column_size(answers) < 20000),
  pathways text[] not null default '{}' check (pathways <@ array['autism', 'adhd', 'down', 'speech']),
  interests text[] not null default '{}' check (cardinality(interests) <= 20),
  created_at timestamptz not null default now()
);
create index on public.assessments (child_id, created_at desc);

-- ---------------------------------------------------------------- learning content with review workflow
create table public.learning_content (
  id text primary key check (id ~ '^[a-z0-9-]{3,60}$'),
  kind text not null check (kind in ('game', 'story', 'routine', 'activity', 'video', 'worksheet', 'flashcards', 'quiz')),
  category text not null check (category in ('language', 'math', 'social', 'motor', 'daily_living', 'cognitive')),
  skills text[] not null default '{}' check (cardinality(skills) <= 12),
  title_ar text not null check (char_length(title_ar) between 1 and 120),
  title_en text not null check (char_length(title_en) between 1 and 120),
  objective_ar text not null default '' check (char_length(objective_ar) <= 500),
  objective_en text not null default '' check (char_length(objective_en) <= 500),
  body_ar text not null default '' check (char_length(body_ar) <= 8000),
  body_en text not null default '' check (char_length(body_en) <= 8000),
  emoji text not null default '⭐' check (char_length(emoji) <= 8),
  min_age int not null default 3 check (min_age between 0 and 18),
  max_age int not null default 12 check (max_age between 0 and 18 and max_age >= min_age),
  difficulty int not null default 1 check (difficulty between 1 and 3),
  duration_min int not null default 5 check (duration_min between 1 and 120),
  accessibility text[] not null default '{}' check (cardinality(accessibility) <= 10),
  media_path text check (char_length(media_path) <= 300),
  status text not null default 'in_review' check (status in ('in_review', 'published', 'rejected')),
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.learning_content enable row level security;
grant select on public.learning_content to authenticated;
grant insert (id, kind, category, skills, title_ar, title_en, objective_ar, objective_en, body_ar, body_en,
  emoji, min_age, max_age, difficulty, duration_min, accessibility, media_path) on public.learning_content to authenticated;
create policy "read published, own or all if admin" on public.learning_content for select to authenticated
  using (status = 'published' or created_by = (select auth.uid()) or public.has_role('admin'));
create policy "creators submit for review" on public.learning_content for insert to authenticated
  with check ((public.has_role('content_creator') or public.has_role('admin')) and created_by = (select auth.uid()));

-- ---------------------------------------------------------------- per-child learning data (parent only)
create table public.child_progress (
  id bigint generated always as identity primary key,
  child_id uuid not null references public.child_profiles (id) on delete cascade,
  content_id text not null references public.learning_content (id),
  stars int not null check (stars between 0 and 3),
  seconds int not null check (seconds between 0 and 7200),
  completed_at timestamptz not null default now()
);
create index on public.child_progress (child_id, completed_at desc);

create table public.parent_observations (
  id bigint generated always as identity primary key,
  child_id uuid not null references public.child_profiles (id) on delete cascade,
  kind text not null check (kind in ('enjoyed', 'difficult', 'communication', 'change', 'note')),
  note text not null check (char_length(trim(note)) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index on public.parent_observations (child_id, created_at desc);

create table public.weekly_plans (
  child_id uuid not null references public.child_profiles (id) on delete cascade,
  week_start date not null,
  items jsonb not null check (jsonb_typeof(items) = 'array' and pg_column_size(items) < 20000),
  updated_at timestamptz not null default now(),
  primary key (child_id, week_start)
);

create table public.board_cards (
  id bigint generated always as identity primary key,
  child_id uuid not null references public.child_profiles (id) on delete cascade,
  emoji text not null check (char_length(emoji) between 1 and 8),
  label text not null check (char_length(trim(label)) between 1 and 40),
  created_at timestamptz not null default now()
);

do $$
declare t text;
begin
  foreach t in array array['assessments', 'child_progress', 'parent_observations', 'weekly_plans', 'board_cards'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('grant select, insert, delete on public.%I to authenticated', t);
    execute format('create policy "parent reads own child rows" on public.%I for select to authenticated using (public.is_my_child(child_id))', t);
    execute format('create policy "parent adds own child rows" on public.%I for insert to authenticated with check (public.is_my_child(child_id))', t);
    execute format('create policy "parent deletes own child rows" on public.%I for delete to authenticated using (public.is_my_child(child_id))', t);
  end loop;
end $$;
-- upsert rewrites every column it sends; the policy keeps the row on the parent's own child
grant update on public.weekly_plans to authenticated;
create policy "parent updates own child plan" on public.weekly_plans for update to authenticated
  using (public.is_my_child(child_id)) with check (public.is_my_child(child_id));

-- ---------------------------------------------------------------- community (members only, moderated)
create table public.community_groups (
  id text primary key,
  name_ar text not null,
  name_en text not null,
  description_ar text not null default '',
  description_en text not null default '',
  emoji text not null default '💬',
  sort int not null default 0
);
alter table public.community_groups enable row level security;
grant select on public.community_groups to authenticated;
create policy "members read groups" on public.community_groups for select to authenticated using (true);

insert into public.community_groups (id, name_ar, name_en, description_ar, description_en, emoji, sort) values
  ('autism-egypt', 'أسر أطفال التوحد - مصر', 'Autism Parents Egypt', 'تجارب ونصائح يومية بين الأسر.', 'Everyday experiences and tips between families.', '🧩', 1),
  ('adhd-egypt', 'أسر أطفال فرط الحركة وتشتت الانتباه - مصر', 'ADHD Parents Egypt', 'الروتين والتركيز والدعم.', 'Routines, focus and support.', '⚡', 2),
  ('down-syndrome', 'أسر متلازمة داون', 'Down Syndrome Families', 'نكبر ونتعلم معاً.', 'Growing and learning together.', '💛', 3),
  ('speech-language', 'دعم النطق واللغة', 'Speech and Language Support', 'أفكار للتواصل في البيت.', 'Ideas for communication at home.', '🗣️', 4),
  ('inclusive-education', 'التعليم الدامج', 'Inclusive Education', 'المدارس والدمج والحقوق.', 'Schools, inclusion and rights.', '🏫', 5),
  ('early-intervention', 'التدخل المبكر', 'Early Intervention', 'البدايات المبكرة تفرق.', 'Early starts make a difference.', '🌱', 6),
  ('young-children', 'آباء الأطفال الصغار', 'Parents of Young Children', 'من الميلاد حتى 6 سنوات.', 'Birth to 6 years.', '🧸', 7),
  ('teenagers', 'آباء المراهقين', 'Parents of Teenagers', 'الاستقلالية والمستقبل.', 'Independence and the future.', '🎒', 8);

create table public.community_posts (
  id uuid primary key default gen_random_uuid(),
  group_id text not null references public.community_groups (id),
  author_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  body text not null check (char_length(trim(body)) between 1 and 4000),
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.community_posts (group_id, created_at desc);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.community_posts (id) on delete cascade,
  author_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  body text not null check (char_length(trim(body)) between 1 and 2000),
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.comments (post_id, created_at);

do $$
declare t text;
begin
  foreach t in array array['community_posts', 'comments'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('grant select, delete on public.%I to authenticated', t);
    execute format('create policy "members read visible, own, or all if moderator" on public.%I for select to authenticated using (not hidden or author_id = (select auth.uid()) or public.is_moderator())', t);
    execute format('create policy "members post as themselves" on public.%I for insert to authenticated with check (author_id = (select auth.uid()))', t);
    execute format('create policy "authors or moderators delete" on public.%I for delete to authenticated using (author_id = (select auth.uid()) or public.is_moderator())', t);
  end loop;
end $$;
grant insert (group_id, body) on public.community_posts to authenticated;
grant insert (post_id, body) on public.comments to authenticated;

create table public.reactions (
  post_id uuid not null references public.community_posts (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  primary key (post_id, user_id)
);
create table public.saved_posts (
  post_id uuid not null references public.community_posts (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  primary key (post_id, user_id)
);
alter table public.reactions enable row level security;
alter table public.saved_posts enable row level security;
grant select, delete on public.reactions, public.saved_posts to authenticated;
grant insert (post_id) on public.reactions, public.saved_posts to authenticated;
create policy "members see likes" on public.reactions for select to authenticated using (true);
create policy "members like as themselves" on public.reactions for insert to authenticated with check (user_id = (select auth.uid()));
create policy "members unlike own" on public.reactions for delete to authenticated using (user_id = (select auth.uid()));
create policy "users see own saved" on public.saved_posts for select to authenticated using (user_id = (select auth.uid()));
create policy "users save as themselves" on public.saved_posts for insert to authenticated with check (user_id = (select auth.uid()));
create policy "users unsave own" on public.saved_posts for delete to authenticated using (user_id = (select auth.uid()));

create table public.moderation_reports (
  id bigint generated always as identity primary key,
  post_id uuid references public.community_posts (id) on delete cascade,
  comment_id uuid references public.comments (id) on delete cascade,
  reporter_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  reason text not null check (char_length(trim(reason)) between 1 and 500),
  status text not null default 'open' check (status in ('open', 'resolved')),
  created_at timestamptz not null default now(),
  check (post_id is not null or comment_id is not null)
);
alter table public.moderation_reports enable row level security;
grant select on public.moderation_reports to authenticated;
grant insert (post_id, comment_id, reason) on public.moderation_reports to authenticated;
create policy "reporters and moderators read reports" on public.moderation_reports for select to authenticated
  using (reporter_id = (select auth.uid()) or public.is_moderator());
create policy "members report as themselves" on public.moderation_reports for insert to authenticated
  with check (reporter_id = (select auth.uid()));

-- ---------------------------------------------------------------- professionals directory with verification
create table public.professionals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique default auth.uid() references auth.users (id) on delete cascade,
  full_name text not null check (char_length(trim(full_name)) between 1 and 120),
  profession text not null check (profession in ('pediatrician', 'developmental', 'speech', 'occupational',
    'psychologist', 'behavioral', 'special_ed', 'physio', 'other')),
  specialization text not null default '' check (char_length(specialization) <= 200),
  qualifications text not null default '' check (char_length(qualifications) <= 2000),
  license_number text not null default '' check (char_length(license_number) <= 100),
  experience_years int check (experience_years between 0 and 70),
  workplace text not null default '' check (char_length(workplace) <= 200),
  governorate public.governorate not null,
  city text not null default '' check (char_length(city) <= 100),
  services text not null default '' check (char_length(services) <= 2000),
  age_groups text not null default '' check (char_length(age_groups) <= 200),
  online boolean not null default false,
  in_person boolean not null default true,
  contact text not null default '' check (char_length(contact) <= 200),
  availability text not null default '' check (char_length(availability) <= 300),
  fee_min int check (fee_min between 0 and 100000),
  fee_max int check (fee_max between 0 and 100000 and fee_max >= coalesce(fee_min, 0)),
  status text not null default 'pending' check (status in ('pending', 'needs_info', 'verified', 'rejected', 'suspended')),
  status_note text not null default '' check (char_length(status_note) <= 1000),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.professionals enable row level security;
grant select on public.professionals to authenticated;
grant insert (full_name, profession, specialization, qualifications, license_number, experience_years, workplace,
  governorate, city, services, age_groups, online, in_person, contact, availability, fee_min, fee_max) on public.professionals to authenticated;
grant update (full_name, profession, specialization, qualifications, license_number, experience_years, workplace,
  governorate, city, services, age_groups, online, in_person, contact, availability, fee_min, fee_max) on public.professionals to authenticated;
create policy "verified are public to members; own and admin see all" on public.professionals for select to authenticated
  using (status = 'verified' or user_id = (select auth.uid()) or public.has_role('admin'));
create policy "apply as yourself" on public.professionals for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "edit own application" on public.professionals for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Editing a verified (or rejected) profile sends it back for review; suspension sticks.
create function public.professional_needs_review() returns trigger
language plpgsql set search_path = ''
as $$
begin
  if new.status = old.status and old.status in ('verified', 'rejected', 'needs_info')
     and (new.full_name, new.profession, new.specialization, new.qualifications, new.license_number,
          new.experience_years, new.workplace, new.governorate, new.city, new.services, new.age_groups,
          new.online, new.in_person, new.contact, new.availability, new.fee_min, new.fee_max)
       is distinct from
         (old.full_name, old.profession, old.specialization, old.qualifications, old.license_number,
          old.experience_years, old.workplace, old.governorate, old.city, old.services, old.age_groups,
          old.online, old.in_person, old.contact, old.availability, old.fee_min, old.fee_max) then
    new.status := 'pending';
  end if;
  return new;
end $$;
create trigger professional_needs_review before update on public.professionals
  for each row execute function public.professional_needs_review();

-- Credential documents: private bucket, one folder per user, admins can read for review.
insert into storage.buckets (id, name, public) values ('credentials', 'credentials', false) on conflict (id) do nothing;
create policy "upload own credential files" on storage.objects for insert to authenticated
  with check (bucket_id = 'credentials' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "owners and admins read credential files" on storage.objects for select to authenticated
  using (bucket_id = 'credentials' and ((storage.foldername(name))[1] = (select auth.uid())::text or public.has_role('admin')));
create policy "delete own credential files" on storage.objects for delete to authenticated
  using (bucket_id = 'credentials' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- ---------------------------------------------------------------- schools and centers directory
create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  submitted_by uuid default auth.uid() references auth.users (id) on delete set null,
  kind text not null check (kind in ('inclusive_school', 'special_school', 'speech_center', 'ot_center',
    'rehab_center', 'early_intervention', 'support_center')),
  name text not null check (char_length(trim(name)) between 1 and 200),
  governorate public.governorate not null,
  city text not null default '' check (char_length(city) <= 100),
  address text not null default '' check (char_length(address) <= 300),
  phone text not null default '' check (char_length(phone) <= 60),
  website text not null default '' check (website = '' or website ~ '^https?://[^ ]{3,200}$'),
  services text not null default '' check (char_length(services) <= 2000),
  age_groups text not null default '' check (char_length(age_groups) <= 200),
  supported_needs text not null default '' check (char_length(supported_needs) <= 1000),
  admission text not null default '' check (char_length(admission) <= 1000),
  hours text not null default '' check (char_length(hours) <= 200),
  facilities text not null default '' check (char_length(facilities) <= 1000),
  accessibility text not null default '' check (char_length(accessibility) <= 1000),
  status text not null default 'pending' check (status in ('pending', 'verified', 'rejected')),
  status_note text not null default '' check (char_length(status_note) <= 1000),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.organizations enable row level security;
grant select on public.organizations to authenticated;
grant insert (kind, name, governorate, city, address, phone, website, services, age_groups, supported_needs,
  admission, hours, facilities, accessibility) on public.organizations to authenticated;
create policy "verified are public to members; submitter and admin see all" on public.organizations for select to authenticated
  using (status = 'verified' or submitted_by = (select auth.uid()) or public.has_role('admin'));
create policy "submit as yourself" on public.organizations for insert to authenticated
  with check (submitted_by = (select auth.uid()));

-- ---------------------------------------------------------------- audit log + admin actions
create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users (id) on delete set null,
  action text not null,
  target_type text not null,
  target_id text not null,
  details jsonb not null default '{}',
  created_at timestamptz not null default now()
);
alter table public.audit_logs enable row level security;
grant select on public.audit_logs to authenticated;
create policy "admins read audit log" on public.audit_logs for select to authenticated using (public.has_role('admin'));

create function public.require_role(r text) returns void
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not (public.has_role(r) or public.has_role('admin')) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
end $$;

create function public.review_professional(p_id uuid, p_status text, p_note text default '') returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform public.require_role('admin');
  if p_status not in ('pending', 'needs_info', 'verified', 'rejected', 'suspended') then
    raise exception 'invalid status' using errcode = '22023';
  end if;
  update public.professionals set status = p_status, status_note = coalesce(p_note, ''), reviewed_at = now() where id = p_id;
  if not found then raise exception 'not found' using errcode = 'P0002'; end if;
  insert into public.audit_logs (actor_id, action, target_type, target_id, details)
  values (auth.uid(), 'review:' || p_status, 'professional', p_id::text, jsonb_build_object('note', p_note));
end $$;

create function public.review_organization(p_id uuid, p_status text, p_note text default '') returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform public.require_role('admin');
  if p_status not in ('pending', 'verified', 'rejected') then
    raise exception 'invalid status' using errcode = '22023';
  end if;
  update public.organizations set status = p_status, status_note = coalesce(p_note, ''), reviewed_at = now() where id = p_id;
  if not found then raise exception 'not found' using errcode = 'P0002'; end if;
  insert into public.audit_logs (actor_id, action, target_type, target_id, details)
  values (auth.uid(), 'review:' || p_status, 'organization', p_id::text, jsonb_build_object('note', p_note));
end $$;

create function public.review_content(p_id text, p_status text) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform public.require_role('admin');
  if p_status not in ('in_review', 'published', 'rejected') then
    raise exception 'invalid status' using errcode = '22023';
  end if;
  update public.learning_content set status = p_status where id = p_id;
  if not found then raise exception 'not found' using errcode = 'P0002'; end if;
  insert into public.audit_logs (actor_id, action, target_type, target_id)
  values (auth.uid(), 'review:' || p_status, 'content', p_id);
end $$;

create function public.resolve_report(p_id bigint, p_hide boolean) returns void
language plpgsql security definer set search_path = ''
as $$
declare r public.moderation_reports;
begin
  perform public.require_role('moderator');
  update public.moderation_reports set status = 'resolved' where id = p_id returning * into r;
  if not found then raise exception 'not found' using errcode = 'P0002'; end if;
  if p_hide then
    update public.community_posts set hidden = true where id = r.post_id and r.comment_id is null;
    update public.comments set hidden = true where id = r.comment_id;
  end if;
  insert into public.audit_logs (actor_id, action, target_type, target_id, details)
  values (auth.uid(), case when p_hide then 'moderation:hide' else 'moderation:dismiss' end, 'report', p_id::text,
          jsonb_build_object('post_id', r.post_id, 'comment_id', r.comment_id));
end $$;

create function public.admin_stats() returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
begin
  perform public.require_role('admin');
  return jsonb_build_object(
    'families', (select count(*) from public.profiles),
    'children', (select count(*) from public.child_profiles),
    'assessments', (select count(*) from public.assessments),
    'activities_7d', (select count(*) from public.child_progress where completed_at > now() - interval '7 days'),
    'active_families_7d', (select count(distinct c.parent_id) from public.child_progress p
                             join public.child_profiles c on c.id = p.child_id
                            where p.completed_at > now() - interval '7 days'),
    'posts', (select count(*) from public.community_posts),
    'open_reports', (select count(*) from public.moderation_reports where status = 'open'),
    'pending_professionals', (select count(*) from public.professionals where status in ('pending', 'needs_info')),
    'verified_professionals', (select count(*) from public.professionals where status = 'verified'),
    'pending_organizations', (select count(*) from public.organizations where status = 'pending'),
    'content_in_review', (select count(*) from public.learning_content where status = 'in_review'));
end $$;

-- Self-service account deletion; every row of the user's cascades from auth.users.
create function public.delete_my_account() returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null then raise exception 'not signed in' using errcode = '42501'; end if;
  delete from auth.users where id = auth.uid();
end $$;

-- ---------------------------------------------------------------- function privileges: nothing for anon
revoke all on function public.has_role(text), public.is_moderator(), public.is_my_child(uuid), public.require_role(text),
  public.review_professional(uuid, text, text), public.review_organization(uuid, text, text),
  public.review_content(text, text), public.resolve_report(bigint, boolean), public.admin_stats(),
  public.delete_my_account(), public.handle_new_user(), public.professional_needs_review() from public, anon;
grant execute on function public.has_role(text), public.is_moderator(), public.is_my_child(uuid), public.require_role(text),
  public.review_professional(uuid, text, text), public.review_organization(uuid, text, text),
  public.review_content(text, text), public.resolve_report(bigint, boolean), public.admin_stats(),
  public.delete_my_account() to authenticated;
revoke all on function public.handle_new_user(), public.professional_needs_review() from authenticated;
