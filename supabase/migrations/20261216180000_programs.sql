-- Need-based programmes, more content types, goals, organisation claims, suspensions, photos and evidence uploads.

-- ---------------------------------------------------------------- content: who it is designed for, and new kinds
alter table public.learning_content
  add column needs text[] not null default '{}' check (needs <@ array['autism', 'adhd', 'down', 'speech', 'learning']);
grant insert (needs) on public.learning_content to authenticated;
alter table public.learning_content drop constraint learning_content_kind_check;
alter table public.learning_content add constraint learning_content_kind_check check (kind in
  ('game', 'puzzle', 'story', 'animated', 'song', 'lesson', 'speech', 'routine', 'activity', 'video', 'worksheet', 'flashcards', 'quiz'));

update public.learning_content set needs = v.needs from (values
  ('emotions-match', '{autism,down}'::text[]), ('counting-fun', '{down,learning}'), ('letters-pictures', '{learning,speech}'),
  ('shapes-colors', '{autism,down}'), ('memory-pairs', '{adhd,learning}'), ('patterns-next', '{autism,learning}'),
  ('sort-baskets', '{autism,down}'), ('handwash-steps', '{autism,down}'), ('math-add-subtract', '{learning,down}'),
  ('sentence-builder', '{speech,learning}'), ('listen-and-find', '{speech,adhd}'), ('story-taking-turns', '{autism,adhd}'),
  ('story-asking-help', '{autism,speech}'), ('story-my-body', '{autism,down}'), ('story-street-safety', '{adhd,down}'),
  ('routine-brushing-teeth', '{autism,down}'), ('routine-morning', '{autism,adhd}'), ('routine-getting-dressed', '{down,autism}'),
  ('routine-tidy-up', '{adhd}'), ('activity-animal-moves', '{adhd,down}'), ('activity-calm-breathing', '{autism,adhd}'),
  ('flashcards-feelings', '{autism,speech}'), ('quiz-safety', '{adhd,learning}'), ('worksheet-counting', '{learning,down}')
) as v(id, needs) where learning_content.id = v.id;

-- ---------------------------------------------------------------- more room in child settings (avatar, favourites, day schedule, token board)
alter table public.child_profiles drop constraint child_profiles_settings_check;
alter table public.child_profiles add constraint child_profiles_settings_check
  check (jsonb_typeof(settings) = 'object' and pg_column_size(settings) < 8000);

-- ---------------------------------------------------------------- individual goals with progress
create table public.child_goals (
  id bigint generated always as identity primary key,
  child_id uuid not null references public.child_profiles (id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 200),
  area text not null default '' check (char_length(area) <= 40),
  status text not null default 'working' check (status in ('working', 'achieved')),
  achieved_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.child_goals (child_id);
alter table public.child_goals enable row level security;
grant select, delete on public.child_goals to authenticated;
grant insert (child_id, title, area) on public.child_goals to authenticated;
grant update (status, achieved_at) on public.child_goals to authenticated;
create policy "family reads goals" on public.child_goals for select to authenticated
  using (public.is_my_child(child_id) or public.pro_can_access_child(child_id));
create policy "family adds goals" on public.child_goals for insert to authenticated with check (public.is_my_child(child_id));
create policy "family updates goals" on public.child_goals for update to authenticated
  using (public.is_my_child(child_id)) with check (public.is_my_child(child_id));
create policy "family deletes goals" on public.child_goals for delete to authenticated using (public.is_my_child(child_id));

-- ---------------------------------------------------------------- suspensions (no service role needed: checked in write policies)
create table public.user_suspensions (
  user_id uuid primary key references auth.users (id) on delete cascade,
  reason text not null default '' check (char_length(reason) <= 500),
  until timestamptz,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.user_suspensions enable row level security;
grant select on public.user_suspensions to authenticated;
create policy "own suspension and admins" on public.user_suspensions for select to authenticated
  using (user_id = (select auth.uid()) or public.has_role('admin'));

create function public.is_suspended() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.user_suspensions s where s.user_id = (select auth.uid()) and (s.until is null or s.until > now()))
$$;

create function public.set_suspension(p_user uuid, p_reason text, p_days int) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform public.require_role('admin');
  if p_user = auth.uid() then raise exception 'cannot suspend yourself' using errcode = '22023'; end if;
  if p_days = 0 then
    delete from public.user_suspensions where user_id = p_user;
  else
    insert into public.user_suspensions (user_id, reason, until, created_by)
    values (p_user, left(coalesce(p_reason, ''), 500), case when p_days is null then null else now() + make_interval(days => p_days) end, auth.uid())
    on conflict (user_id) do update set reason = excluded.reason, until = excluded.until, created_by = excluded.created_by, created_at = now();
  end if;
  insert into public.audit_logs (actor_id, action, target_type, target_id, details)
  values (auth.uid(), case when p_days = 0 then 'user:unsuspend' else 'user:suspend' end, 'user', p_user::text,
          jsonb_build_object('reason', p_reason, 'days', p_days));
end $$;

alter policy "members post as themselves" on public.community_posts
  with check (author_id = (select auth.uid()) and not public.is_suspended());
alter policy "members post as themselves" on public.comments
  with check (author_id = (select auth.uid()) and not public.is_suspended());
alter policy "participants send unless blocked" on public.messages
  with check (sender_id = (select auth.uid()) and public.conversation_role(conversation_id) is not null
              and not public.conversation_blocked(conversation_id) and not public.is_suspended());
alter policy "parents start with verified professionals" on public.conversations
  with check (parent_id = (select auth.uid()) and not public.is_suspended()
    and exists (select 1 from public.professionals p where p.id = professional_id and p.status = 'verified' and p.user_id <> (select auth.uid())));
alter policy "parents request with verified professionals" on public.appointments
  with check (parent_id = (select auth.uid()) and starts_at > now() and not public.is_suspended()
    and (child_id is null or public.is_my_child(child_id))
    and exists (select 1 from public.professionals p where p.id = professional_id and p.status = 'verified' and p.user_id <> (select auth.uid())));
alter policy "review after a completed appointment" on public.reviews
  with check (author_id = (select auth.uid()) and not public.is_suspended()
    and exists (select 1 from public.appointments a where a.parent_id = (select auth.uid())
                 and a.professional_id = reviews.professional_id and a.status = 'completed'));

-- ---------------------------------------------------------------- professionals: photo, verification expiry
alter table public.professionals
  add column photo_path text check (char_length(photo_path) <= 300),
  add column verified_until date;
grant insert (photo_path), update (photo_path) on public.professionals to authenticated;
alter table public.professionals drop constraint professionals_profession_check;
alter table public.professionals add constraint professionals_profession_check check (profession in ('pediatrician', 'developmental',
  'psychiatrist', 'neurologist', 'speech', 'occupational', 'psychologist', 'behavioral', 'special_ed', 'physio', 'other'));

drop function public.review_professional(uuid, text, text);
create function public.review_professional(p_id uuid, p_status text, p_note text default '', p_until date default null) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform public.require_role('admin');
  if p_status not in ('pending', 'needs_info', 'verified', 'rejected', 'suspended') then
    raise exception 'invalid status' using errcode = '22023';
  end if;
  update public.professionals
     set status = p_status, status_note = coalesce(p_note, ''), reviewed_at = now(),
         verified_until = case when p_status = 'verified' then p_until else null end
   where id = p_id;
  if not found then raise exception 'not found' using errcode = 'P0002'; end if;
  insert into public.audit_logs (actor_id, action, target_type, target_id, details)
  values (auth.uid(), 'review:' || p_status, 'professional', p_id::text, jsonb_build_object('note', p_note, 'until', p_until));
end $$;

insert into storage.buckets (id, name, public) values ('pro-photos', 'pro-photos', false) on conflict (id) do nothing;
create policy "professionals upload own photo" on storage.objects for insert to authenticated
  with check (bucket_id = 'pro-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "members see professional photos" on storage.objects for select to authenticated using (bucket_id = 'pro-photos');
create policy "professionals delete own photo" on storage.objects for delete to authenticated
  using (bucket_id = 'pro-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- ---------------------------------------------------------------- organisations: claim and manage a verified page
create table public.organization_managers (
  org_id uuid not null references public.organizations (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  primary key (org_id, user_id)
);
create table public.org_claims (
  id bigint generated always as identity primary key,
  org_id uuid not null references public.organizations (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  job_title text not null check (char_length(trim(job_title)) between 1 and 100),
  note text not null default '' check (char_length(note) <= 1000),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);
alter table public.organization_managers enable row level security;
alter table public.org_claims enable row level security;
grant select on public.organization_managers, public.org_claims to authenticated;
grant insert (org_id, job_title, note) on public.org_claims to authenticated;
create policy "managers and admins see managers" on public.organization_managers for select to authenticated
  using (user_id = (select auth.uid()) or public.has_role('admin'));
create policy "claimant and admins see claims" on public.org_claims for select to authenticated
  using (user_id = (select auth.uid()) or public.has_role('admin'));
create policy "claim as yourself" on public.org_claims for insert to authenticated
  with check (user_id = (select auth.uid()) and not public.is_suspended());

grant update (city, address, phone, website, services, age_groups, supported_needs, admission, hours, facilities, accessibility)
  on public.organizations to authenticated;
create policy "managers edit their organisation" on public.organizations for update to authenticated
  using (exists (select 1 from public.organization_managers m where m.org_id = organizations.id and m.user_id = (select auth.uid())))
  with check (exists (select 1 from public.organization_managers m where m.org_id = organizations.id and m.user_id = (select auth.uid())));

create function public.review_claim(p_id bigint, p_approve boolean) returns void
language plpgsql security definer set search_path = ''
as $$
declare c public.org_claims;
begin
  perform public.require_role('admin');
  update public.org_claims set status = case when p_approve then 'approved' else 'rejected' end
   where id = p_id and status = 'pending' returning * into c;
  if not found then raise exception 'not found' using errcode = 'P0002'; end if;
  if p_approve then
    insert into public.organization_managers (org_id, user_id) values (c.org_id, c.user_id) on conflict do nothing;
  end if;
  insert into public.audit_logs (actor_id, action, target_type, target_id, details)
  values (auth.uid(), case when p_approve then 'claim:approve' else 'claim:reject' end, 'organization', c.org_id::text,
          jsonb_build_object('user_id', c.user_id));
end $$;

-- ---------------------------------------------------------------- community: one permitted image or short video per post
alter table public.community_posts add column media_path text check (char_length(media_path) <= 300);
grant insert (media_path) on public.community_posts to authenticated;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('community-media', 'community-media', false, 20971520, array['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm'])
on conflict (id) do nothing;
create policy "members upload own community media" on storage.objects for insert to authenticated
  with check (bucket_id = 'community-media' and (storage.foldername(name))[1] = (select auth.uid())::text and not public.is_suspended());
create policy "members see media of visible posts" on storage.objects for select to authenticated
  using (bucket_id = 'community-media' and ((storage.foldername(name))[1] = (select auth.uid())::text
         or exists (select 1 from public.community_posts p where p.media_path = objects.name and (not p.hidden or public.is_moderator()))));
create policy "members delete own community media" on storage.objects for delete to authenticated
  using (bucket_id = 'community-media' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- ---------------------------------------------------------------- assignments: optional evidence file from the family
alter table public.assignments add column evidence_path text check (char_length(evidence_path) <= 300);
drop function public.complete_assignment(uuid, text);
create function public.complete_assignment(p_id uuid, p_note text, p_evidence text default null) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if p_evidence is not null and split_part(p_evidence, '/', 1) <> auth.uid()::text then
    raise exception 'evidence must be your own upload' using errcode = '42501';
  end if;
  update public.assignments set completed_at = now(), parent_note = left(coalesce(p_note, ''), 2000), evidence_path = p_evidence
   where id = p_id and public.is_my_child(child_id);
  if not found then raise exception 'not allowed' using errcode = '42501'; end if;
end $$;
insert into storage.buckets (id, name, public, file_size_limit) values ('evidence', 'evidence', false, 20971520) on conflict (id) do nothing;
create policy "families upload own evidence" on storage.objects for insert to authenticated
  with check (bucket_id = 'evidence' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "family and assigning professional see evidence" on storage.objects for select to authenticated
  using (bucket_id = 'evidence' and ((storage.foldername(name))[1] = (select auth.uid())::text
         or exists (select 1 from public.assignments a join public.professionals p on p.id = a.professional_id
                     where a.evidence_path = objects.name and (p.user_id = (select auth.uid()) or public.is_my_child(a.child_id)))));

-- ---------------------------------------------------------------- privileges
revoke all on function public.is_suspended(), public.set_suspension(uuid, text, int), public.review_claim(bigint, boolean),
  public.review_professional(uuid, text, text, date), public.complete_assignment(uuid, text, text) from public, anon;
grant execute on function public.is_suspended(), public.set_suspension(uuid, text, int), public.review_claim(bigint, boolean),
  public.review_professional(uuid, text, text, date), public.complete_assignment(uuid, text, text) to authenticated;
do $$
declare t text;
begin
  foreach t in array array['child_goals', 'user_suspensions', 'organization_managers', 'org_claims'] loop
    execute format('revoke all on public.%I from anon', t);
    execute format('revoke truncate, references, trigger on public.%I from authenticated', t);
  end loop;
end $$;
