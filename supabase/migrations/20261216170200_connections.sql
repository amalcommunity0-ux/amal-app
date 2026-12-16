-- Caregivers, professional access, assignments, messaging, appointments, reviews,
-- in-app notifications, events, announcements, blocking, follows, replies, content media, role admin.
-- Nothing here sends email or SMS: every notification is in-app.

-- ---------------------------------------------------------------- caregivers (invite by code, no email)
create table public.child_guardians (
  child_id uuid not null references public.child_profiles (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (child_id, user_id)
);
alter table public.child_guardians enable row level security;
grant select, delete on public.child_guardians to authenticated;
create policy "parent and caregiver see link" on public.child_guardians for select to authenticated
  using (user_id = (select auth.uid()) or exists (select 1 from public.child_profiles c where c.id = child_id and c.parent_id = (select auth.uid())));
create policy "parent revokes, caregiver leaves" on public.child_guardians for delete to authenticated
  using (user_id = (select auth.uid()) or exists (select 1 from public.child_profiles c where c.id = child_id and c.parent_id = (select auth.uid())));

-- a caregiver gets the same day-to-day access as the parent; editing/deleting the profile stays with the parent
create or replace function public.is_my_child(c uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.child_profiles where id = c and parent_id = (select auth.uid()))
      or exists (select 1 from public.child_guardians where child_id = c and user_id = (select auth.uid()))
$$;
create policy "caregivers read child" on public.child_profiles for select to authenticated using (public.is_my_child(id));

create table public.child_invites (
  code text primary key,
  child_id uuid not null references public.child_profiles (id) on delete cascade,
  created_by uuid not null default auth.uid() references auth.users (id) on delete cascade,
  expires_at timestamptz not null default now() + interval '7 days',
  used_by uuid references auth.users (id) on delete set null,
  used_at timestamptz
);
alter table public.child_invites enable row level security;
grant select, delete on public.child_invites to authenticated;
create policy "parent sees own invites" on public.child_invites for select to authenticated using (created_by = (select auth.uid()));
create policy "parent deletes own invites" on public.child_invites for delete to authenticated using (created_by = (select auth.uid()));

create function public.create_child_invite(p_child uuid) returns text
language plpgsql security definer set search_path = ''
as $$
declare v_code text := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));
begin
  if not exists (select 1 from public.child_profiles where id = p_child and parent_id = auth.uid()) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  insert into public.child_invites (code, child_id) values (v_code, p_child);
  insert into public.audit_logs (actor_id, action, target_type, target_id) values (auth.uid(), 'consent:invite_caregiver', 'child', p_child::text);
  return v_code;
end $$;

create function public.redeem_child_invite(p_code text) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare v public.child_invites;
begin
  if auth.uid() is null then raise exception 'not signed in' using errcode = '42501'; end if;
  select * into v from public.child_invites
   where code = upper(trim(p_code)) and used_by is null and expires_at > now() for update;
  if not found then raise exception 'invalid or expired code' using errcode = 'P0002'; end if;
  if v.created_by = auth.uid() then raise exception 'cannot redeem own invite' using errcode = '22023'; end if;
  insert into public.child_guardians (child_id, user_id) values (v.child_id, auth.uid()) on conflict do nothing;
  update public.child_invites set used_by = auth.uid(), used_at = now() where code = v.code;
  insert into public.audit_logs (actor_id, action, target_type, target_id) values (auth.uid(), 'consent:caregiver_joined', 'child', v.child_id::text);
  return v.child_id;
end $$;

-- ---------------------------------------------------------------- professional access granted by the parent
create table public.child_access_grants (
  child_id uuid not null references public.child_profiles (id) on delete cascade,
  professional_id uuid not null references public.professionals (id) on delete cascade,
  granted_by uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (child_id, professional_id)
);
alter table public.child_access_grants enable row level security;
grant select, delete on public.child_access_grants to authenticated;
grant insert (child_id, professional_id) on public.child_access_grants to authenticated;
create policy "parent and professional see grant" on public.child_access_grants for select to authenticated
  using (exists (select 1 from public.child_profiles c where c.id = child_id and c.parent_id = (select auth.uid()))
      or exists (select 1 from public.professionals p where p.id = professional_id and p.user_id = (select auth.uid())));
create policy "parent grants to a verified professional" on public.child_access_grants for insert to authenticated
  with check (granted_by = (select auth.uid())
    and exists (select 1 from public.child_profiles c where c.id = child_id and c.parent_id = (select auth.uid()))
    and exists (select 1 from public.professionals p where p.id = professional_id and p.status = 'verified'));
create policy "parent revokes grant" on public.child_access_grants for delete to authenticated
  using (exists (select 1 from public.child_profiles c where c.id = child_id and c.parent_id = (select auth.uid())));

create function public.pro_can_access_child(c uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.child_access_grants g join public.professionals p on p.id = g.professional_id
                  where g.child_id = c and p.user_id = (select auth.uid()) and p.status = 'verified')
$$;
create policy "granted professionals read child" on public.child_profiles for select to authenticated
  using (public.pro_can_access_child(id));
create policy "granted professionals read progress" on public.child_progress for select to authenticated
  using (public.pro_can_access_child(child_id));

create function public.log_grant() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  -- a cascade from deleting the child (or the whole account) is not a revocation worth logging, and the actor may be gone
  if tg_op = 'DELETE' and not exists (select 1 from public.child_profiles where id = old.child_id) then return null; end if;
  insert into public.audit_logs (actor_id, action, target_type, target_id, details)
  values (auth.uid(), case when tg_op = 'INSERT' then 'consent:grant_professional' else 'consent:revoke_professional' end,
          'child', coalesce(new.child_id, old.child_id)::text,
          jsonb_build_object('professional_id', coalesce(new.professional_id, old.professional_id)));
  return null;
end $$;
create trigger log_grant after insert or delete on public.child_access_grants
  for each row execute function public.log_grant();

-- ---------------------------------------------------------------- assignments from professionals
create table public.assignments (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.child_profiles (id) on delete cascade,
  professional_id uuid not null references public.professionals (id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 200),
  description text not null default '' check (char_length(description) <= 2000),
  objective text not null default '' check (char_length(objective) <= 500),
  instructions text not null default '' check (char_length(instructions) <= 2000),
  resources text not null default '' check (char_length(resources) <= 1000),
  due_date date,
  completion_criteria text not null default '' check (char_length(completion_criteria) <= 500),
  parent_instructions text not null default '' check (char_length(parent_instructions) <= 1000),
  completed_at timestamptz,
  parent_note text not null default '' check (char_length(parent_note) <= 2000),
  feedback text not null default '' check (char_length(feedback) <= 2000),
  feedback_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.assignments enable row level security;
grant select on public.assignments to authenticated;
grant insert (child_id, professional_id, title, description, objective, instructions, resources, due_date,
  completion_criteria, parent_instructions) on public.assignments to authenticated;
create policy "family and author read assignments" on public.assignments for select to authenticated
  using (public.is_my_child(child_id)
      or exists (select 1 from public.professionals p where p.id = professional_id and p.user_id = (select auth.uid())));
create policy "granted professional assigns" on public.assignments for insert to authenticated
  with check (exists (select 1 from public.professionals p where p.id = professional_id and p.user_id = (select auth.uid()) and p.status = 'verified')
    and exists (select 1 from public.child_access_grants g where g.child_id = assignments.child_id and g.professional_id = assignments.professional_id));

create function public.complete_assignment(p_id uuid, p_note text) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  update public.assignments set completed_at = now(), parent_note = left(coalesce(p_note, ''), 2000)
   where id = p_id and public.is_my_child(child_id);
  if not found then raise exception 'not allowed' using errcode = '42501'; end if;
end $$;

create function public.assignment_feedback(p_id uuid, p_feedback text) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  update public.assignments a set feedback = left(coalesce(p_feedback, ''), 2000), feedback_at = now()
   where a.id = p_id and exists (select 1 from public.professionals p where p.id = a.professional_id and p.user_id = auth.uid());
  if not found then raise exception 'not allowed' using errcode = '42501'; end if;
end $$;

-- ---------------------------------------------------------------- blocking
create table public.blocks (
  blocker_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  blocked_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);
alter table public.blocks enable row level security;
grant select, delete on public.blocks to authenticated;
grant insert (blocked_id) on public.blocks to authenticated;
create policy "own blocks" on public.blocks for select to authenticated using (blocker_id = (select auth.uid()));
create policy "block as yourself" on public.blocks for insert to authenticated with check (blocker_id = (select auth.uid()));
create policy "unblock own" on public.blocks for delete to authenticated using (blocker_id = (select auth.uid()));

alter policy "members read visible, own, or all if moderator" on public.community_posts
  using ((not hidden or author_id = (select auth.uid()) or public.is_moderator())
         and not exists (select 1 from public.blocks b where b.blocker_id = (select auth.uid()) and b.blocked_id = author_id));
alter policy "members read visible, own, or all if moderator" on public.comments
  using ((not hidden or author_id = (select auth.uid()) or public.is_moderator())
         and not exists (select 1 from public.blocks b where b.blocker_id = (select auth.uid()) and b.blocked_id = author_id));

-- ---------------------------------------------------------------- community: replies and follows
alter table public.comments add column parent_id uuid references public.comments (id) on delete cascade;
grant insert (parent_id) on public.comments to authenticated;

create table public.group_follows (
  group_id text not null references public.community_groups (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  primary key (group_id, user_id)
);
alter table public.group_follows enable row level security;
grant select, delete on public.group_follows to authenticated;
grant insert (group_id) on public.group_follows to authenticated;
create policy "own follows" on public.group_follows for select to authenticated using (user_id = (select auth.uid()));
create policy "follow as yourself" on public.group_follows for insert to authenticated with check (user_id = (select auth.uid()));
create policy "unfollow own" on public.group_follows for delete to authenticated using (user_id = (select auth.uid()));

-- ---------------------------------------------------------------- messaging (parent starts, verified professionals only)
create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  professional_id uuid not null references public.professionals (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (parent_id, professional_id)
);
alter table public.conversations enable row level security;
grant select on public.conversations to authenticated;
grant insert (professional_id) on public.conversations to authenticated;

create function public.conversation_role(conv uuid) returns text
language sql stable security definer set search_path = ''
as $$
  select case when c.parent_id = (select auth.uid()) then 'parent'
              when p.user_id = (select auth.uid()) then 'professional' end
    from public.conversations c join public.professionals p on p.id = c.professional_id
   where c.id = conv
$$;

create function public.conversation_blocked(conv uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.conversations c join public.professionals p on p.id = c.professional_id
                   join public.blocks b on (b.blocker_id = c.parent_id and b.blocked_id = p.user_id)
                                        or (b.blocker_id = p.user_id and b.blocked_id = c.parent_id)
                  where c.id = conv)
$$;

create policy "participants read conversation" on public.conversations for select to authenticated
  using (public.conversation_role(id) is not null);
create policy "parents start with verified professionals" on public.conversations for insert to authenticated
  with check (parent_id = (select auth.uid())
    and exists (select 1 from public.professionals p where p.id = professional_id and p.status = 'verified' and p.user_id <> (select auth.uid())));

create table public.messages (
  id bigint generated always as identity primary key,
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  body text not null check (char_length(trim(body)) between 1 and 4000),
  created_at timestamptz not null default now()
);
create index on public.messages (conversation_id, created_at);
alter table public.messages enable row level security;
grant select on public.messages to authenticated;
grant insert (conversation_id, body) on public.messages to authenticated;
create policy "participants read messages" on public.messages for select to authenticated
  using (public.conversation_role(conversation_id) is not null);
create policy "participants send unless blocked" on public.messages for insert to authenticated
  with check (sender_id = (select auth.uid()) and public.conversation_role(conversation_id) is not null
              and not public.conversation_blocked(conversation_id));

-- ---------------------------------------------------------------- appointments
create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  professional_id uuid not null references public.professionals (id) on delete cascade,
  child_id uuid references public.child_profiles (id) on delete set null,
  starts_at timestamptz not null,
  mode text not null default 'online' check (mode in ('online', 'in_person')),
  note text not null default '' check (char_length(note) <= 1000),
  status text not null default 'requested' check (status in ('requested', 'confirmed', 'proposed', 'cancelled', 'completed')),
  proposed_at timestamptz,
  meeting_link text not null default '' check (meeting_link = '' or meeting_link ~ '^https://[^ ]{3,300}$'),
  session_notes text not null default '' check (char_length(session_notes) <= 4000),
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
alter table public.appointments enable row level security;
grant select on public.appointments to authenticated;
grant insert (professional_id, child_id, starts_at, mode, note) on public.appointments to authenticated;
create policy "parent and professional read appointment" on public.appointments for select to authenticated
  using (parent_id = (select auth.uid())
      or exists (select 1 from public.professionals p where p.id = professional_id and p.user_id = (select auth.uid())));
create policy "parents request with verified professionals" on public.appointments for insert to authenticated
  with check (parent_id = (select auth.uid()) and starts_at > now()
    and (child_id is null or public.is_my_child(child_id))
    and exists (select 1 from public.professionals p where p.id = professional_id and p.status = 'verified' and p.user_id <> (select auth.uid())));

-- p_action: confirm | propose | accept | cancel | complete | link
create function public.appointment_action(p_id uuid, p_action text, p_time timestamptz default null, p_text text default null) returns void
language plpgsql security definer set search_path = ''
as $$
declare a public.appointments; v_is_parent boolean; v_is_pro boolean;
begin
  select * into a from public.appointments where id = p_id for update;
  if not found then raise exception 'not found' using errcode = 'P0002'; end if;
  v_is_parent := a.parent_id = auth.uid();
  v_is_pro := exists (select 1 from public.professionals p where p.id = a.professional_id and p.user_id = auth.uid());
  if not (v_is_parent or v_is_pro) then raise exception 'not allowed' using errcode = '42501'; end if;

  if p_action = 'cancel' and a.status in ('requested', 'confirmed', 'proposed') then
    update public.appointments set status = 'cancelled', updated_at = now() where id = p_id;
  elsif p_action = 'confirm' and v_is_pro and a.status = 'requested' then
    update public.appointments set status = 'confirmed', updated_at = now() where id = p_id;
  elsif p_action = 'propose' and v_is_pro and a.status in ('requested', 'confirmed') and p_time > now() then
    update public.appointments set status = 'proposed', proposed_at = p_time, updated_at = now() where id = p_id;
  elsif p_action = 'propose' and v_is_parent and a.status in ('requested', 'confirmed') and p_time > now() then
    update public.appointments set status = 'requested', starts_at = p_time, proposed_at = null, updated_at = now() where id = p_id;
  elsif p_action = 'accept' and v_is_parent and a.status = 'proposed' then
    update public.appointments set status = 'confirmed', starts_at = a.proposed_at, proposed_at = null, updated_at = now() where id = p_id;
  elsif p_action = 'complete' and v_is_pro and a.status = 'confirmed' then
    update public.appointments set status = 'completed', session_notes = left(coalesce(p_text, ''), 4000), updated_at = now() where id = p_id;
  elsif p_action = 'link' and v_is_pro and a.status in ('requested', 'confirmed', 'proposed') then
    update public.appointments set meeting_link = coalesce(p_text, ''), updated_at = now() where id = p_id;
  else
    raise exception 'action not allowed now' using errcode = '22023';
  end if;
end $$;

-- ---------------------------------------------------------------- reviews: only after a completed appointment
create table public.reviews (
  professional_id uuid not null references public.professionals (id) on delete cascade,
  author_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  body text not null default '' check (char_length(body) <= 1000),
  created_at timestamptz not null default now(),
  primary key (professional_id, author_id)
);
alter table public.reviews enable row level security;
grant select, delete on public.reviews to authenticated;
grant insert (professional_id, rating, body) on public.reviews to authenticated;
create policy "members read reviews" on public.reviews for select to authenticated using (true);
create policy "review after a completed appointment" on public.reviews for insert to authenticated
  with check (author_id = (select auth.uid())
    and exists (select 1 from public.appointments a where a.parent_id = (select auth.uid())
                 and a.professional_id = reviews.professional_id and a.status = 'completed'));
create policy "delete own review" on public.reviews for delete to authenticated using (author_id = (select auth.uid()));

-- ---------------------------------------------------------------- in-app notifications with preferences
alter table public.profiles add column notify jsonb not null default '{}' check (jsonb_typeof(notify) = 'object' and pg_column_size(notify) < 1000);
grant update (notify) on public.profiles to authenticated;

create table public.notifications (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('message', 'appointment', 'assignment', 'reply', 'review')),
  payload jsonb not null default '{}',
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.notifications (user_id, created_at desc);
alter table public.notifications enable row level security;
grant select, delete on public.notifications to authenticated;
grant update (read_at) on public.notifications to authenticated;
create policy "own notifications" on public.notifications for select to authenticated using (user_id = (select auth.uid()));
create policy "mark own read" on public.notifications for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "clear own" on public.notifications for delete to authenticated using (user_id = (select auth.uid()));

create function public.notify(p_user uuid, p_kind text, p_payload jsonb) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if p_user is null or p_user = auth.uid() then return; end if;
  if coalesce((select (notify ->> p_kind)::boolean from public.profiles where id = p_user), true) then
    insert into public.notifications (user_id, kind, payload) values (p_user, p_kind, p_payload);
  end if;
end $$;

create function public.on_message() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare c public.conversations; v_pro uuid;
begin
  select * into c from public.conversations where id = new.conversation_id;
  select user_id into v_pro from public.professionals where id = c.professional_id;
  perform public.notify(c.parent_id, 'message', jsonb_build_object('conversation_id', c.id));
  perform public.notify(v_pro, 'message', jsonb_build_object('conversation_id', c.id));
  return null;
end $$;
create trigger on_message after insert on public.messages for each row execute function public.on_message();

create function public.on_appointment() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare v_pro uuid;
begin
  select user_id into v_pro from public.professionals where id = new.professional_id;
  perform public.notify(new.parent_id, 'appointment', jsonb_build_object('id', new.id, 'status', new.status));
  perform public.notify(v_pro, 'appointment', jsonb_build_object('id', new.id, 'status', new.status));
  return null;
end $$;
create trigger on_appointment after insert or update of status, starts_at, proposed_at on public.appointments
  for each row execute function public.on_appointment();

create function public.on_assignment() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare v_pro uuid; v_parent uuid;
begin
  select user_id into v_pro from public.professionals where id = new.professional_id;
  select parent_id into v_parent from public.child_profiles where id = new.child_id;
  perform public.notify(v_parent, 'assignment', jsonb_build_object('id', new.id, 'child_id', new.child_id));
  perform public.notify(v_pro, 'assignment', jsonb_build_object('id', new.id, 'child_id', new.child_id));
  return null;
end $$;
create trigger on_assignment after insert or update of completed_at, feedback on public.assignments
  for each row execute function public.on_assignment();

create function public.on_comment() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  perform public.notify((select author_id from public.community_posts where id = new.post_id), 'reply',
                        jsonb_build_object('post_id', new.post_id));
  if new.parent_id is not null then
    perform public.notify((select author_id from public.comments where id = new.parent_id), 'reply',
                          jsonb_build_object('post_id', new.post_id));
  end if;
  return null;
end $$;
create trigger on_comment after insert on public.comments for each row execute function public.on_comment();

-- ---------------------------------------------------------------- events, webinars and announcements (admins publish)
create table public.events (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('webinar', 'qa', 'workshop', 'online')),
  title_ar text not null check (char_length(title_ar) between 1 and 200),
  title_en text not null check (char_length(title_en) between 1 and 200),
  description_ar text not null default '' check (char_length(description_ar) <= 2000),
  description_en text not null default '' check (char_length(description_en) <= 2000),
  starts_at timestamptz not null,
  duration_min int not null default 60 check (duration_min between 10 and 600),
  link text not null default '' check (link = '' or link ~ '^https://[^ ]{3,300}$'),
  recording_url text not null default '' check (recording_url = '' or recording_url ~ '^https://[^ ]{3,300}$'),
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
create table public.event_registrations (
  event_id uuid not null references public.events (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (event_id, user_id)
);
create table public.announcements (
  id bigint generated always as identity primary key,
  title_ar text not null check (char_length(title_ar) between 1 and 200),
  title_en text not null check (char_length(title_en) between 1 and 200),
  body_ar text not null default '' check (char_length(body_ar) <= 2000),
  body_en text not null default '' check (char_length(body_en) <= 2000),
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.events enable row level security;
alter table public.event_registrations enable row level security;
alter table public.announcements enable row level security;
grant select, delete on public.events, public.announcements to authenticated;
grant insert (kind, title_ar, title_en, description_ar, description_en, starts_at, duration_min, link, recording_url) on public.events to authenticated;
grant update (link, recording_url) on public.events to authenticated;
grant insert (title_ar, title_en, body_ar, body_en) on public.announcements to authenticated;
create policy "members read events" on public.events for select to authenticated using (true);
create policy "admins add events" on public.events for insert to authenticated with check (public.has_role('admin'));
create policy "admins edit events" on public.events for update to authenticated using (public.has_role('admin')) with check (public.has_role('admin'));
create policy "admins delete events" on public.events for delete to authenticated using (public.has_role('admin'));
create policy "members read announcements" on public.announcements for select to authenticated using (true);
create policy "admins announce" on public.announcements for insert to authenticated with check (public.has_role('admin'));
create policy "admins delete announcements" on public.announcements for delete to authenticated using (public.has_role('admin'));
grant select, delete on public.event_registrations to authenticated;
grant insert (event_id) on public.event_registrations to authenticated;
create policy "own registrations, admins see all" on public.event_registrations for select to authenticated
  using (user_id = (select auth.uid()) or public.has_role('admin'));
create policy "register as yourself" on public.event_registrations for insert to authenticated with check (user_id = (select auth.uid()));
create policy "unregister own" on public.event_registrations for delete to authenticated using (user_id = (select auth.uid()));

insert into public.announcements (title_ar, title_en, body_ar, body_en) values
  ('أهلاً بكم في أمل', 'Welcome to AMAL',
   'هذه نسخة تجريبية. جرّبوا ملفات الأطفال والأنشطة والمجتمع، وشاركونا رأيكم.',
   'This is a demo version. Try child profiles, activities and the community, and tell us what you think.');

-- ---------------------------------------------------------------- content media (private bucket, signed URLs)
insert into storage.buckets (id, name, public) values ('content-media', 'content-media', false) on conflict (id) do nothing;
create policy "creators upload content media" on storage.objects for insert to authenticated
  with check (bucket_id = 'content-media' and (storage.foldername(name))[1] = (select auth.uid())::text
              and (public.has_role('content_creator') or public.has_role('admin')));
create policy "members read published content media" on storage.objects for select to authenticated
  using (bucket_id = 'content-media' and ((storage.foldername(name))[1] = (select auth.uid())::text or public.has_role('admin')
         or exists (select 1 from public.learning_content c where c.media_path = objects.name and c.status = 'published')));

-- ---------------------------------------------------------------- role administration and own activity history
create policy "admins read all roles" on public.user_roles for select to authenticated using (public.has_role('admin'));
create policy "users read own activity" on public.audit_logs for select to authenticated using (actor_id = (select auth.uid()));

create function public.set_user_role(p_user uuid, p_role text, p_on boolean) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform public.require_role('admin');
  if p_role not in ('admin', 'moderator', 'content_creator') then raise exception 'invalid role' using errcode = '22023'; end if;
  if p_user = auth.uid() and p_role = 'admin' and not p_on then raise exception 'cannot remove your own admin role' using errcode = '22023'; end if;
  if p_on then
    insert into public.user_roles (user_id, role) values (p_user, p_role) on conflict do nothing;
  else
    delete from public.user_roles where user_id = p_user and role = p_role;
  end if;
  insert into public.audit_logs (actor_id, action, target_type, target_id, details)
  values (auth.uid(), case when p_on then 'role:grant' else 'role:revoke' end, 'user', p_user::text, jsonb_build_object('role', p_role));
end $$;

create or replace function public.admin_stats() returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare v_storage bigint;
begin
  perform public.require_role('admin');
  begin
    select coalesce(sum((metadata ->> 'size')::bigint), 0) into v_storage from storage.objects;
  exception when others then v_storage := null;
  end;
  return jsonb_build_object(
    'families', (select count(*) from public.profiles),
    'children', (select count(*) from public.child_profiles),
    'assessments', (select count(*) from public.assessments),
    'activities_7d', (select count(*) from public.child_progress where completed_at > now() - interval '7 days'),
    'active_families_7d', (select count(distinct c.parent_id) from public.child_progress p
                             join public.child_profiles c on c.id = p.child_id
                            where p.completed_at > now() - interval '7 days'),
    'posts', (select count(*) from public.community_posts),
    'comments', (select count(*) from public.comments),
    'open_reports', (select count(*) from public.moderation_reports where status = 'open'),
    'pending_professionals', (select count(*) from public.professionals where status in ('pending', 'needs_info')),
    'verified_professionals', (select count(*) from public.professionals where status = 'verified'),
    'pending_organizations', (select count(*) from public.organizations where status = 'pending'),
    'content_in_review', (select count(*) from public.learning_content where status = 'in_review'),
    'appointments', (select count(*) from public.appointments),
    'messages', (select count(*) from public.messages),
    'event_registrations', (select count(*) from public.event_registrations),
    'storage_bytes', v_storage,
    'top_content', (select coalesce(jsonb_agg(t), '[]') from (
        select content_id, count(*) as plays from public.child_progress group by content_id order by plays desc limit 5) t));
end $$;

-- ---------------------------------------------------------------- function privileges
revoke all on function public.create_child_invite(uuid), public.redeem_child_invite(text), public.pro_can_access_child(uuid),
  public.complete_assignment(uuid, text), public.assignment_feedback(uuid, text), public.conversation_role(uuid),
  public.conversation_blocked(uuid), public.appointment_action(uuid, text, timestamptz, text), public.set_user_role(uuid, text, boolean),
  public.notify(uuid, text, jsonb), public.log_grant(), public.on_message(), public.on_appointment(), public.on_assignment(),
  public.on_comment() from public, anon;
grant execute on function public.create_child_invite(uuid), public.redeem_child_invite(text), public.pro_can_access_child(uuid),
  public.complete_assignment(uuid, text), public.assignment_feedback(uuid, text), public.conversation_role(uuid),
  public.conversation_blocked(uuid), public.appointment_action(uuid, text, timestamptz, text), public.set_user_role(uuid, text, boolean)
  to authenticated;
revoke all on function public.notify(uuid, text, jsonb), public.log_grant(), public.on_message(), public.on_appointment(),
  public.on_assignment(), public.on_comment() from authenticated;

-- ---------------------------------------------------------------- live updates for chat and the notification bell (RLS still applies)
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.messages, public.notifications;
  end if;
end $$;
