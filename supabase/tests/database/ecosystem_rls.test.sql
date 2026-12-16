-- Role boundaries across the ecosystem: parents, caregivers, professionals, admins, anon.
begin;
create extension if not exists pgtap with schema extensions;
select plan(37);

-- A parent, B other parent, C admin, D professional, E caregiver
insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-000000000000', 'a@test.local'),
  ('bbbbbbbb-0000-0000-0000-000000000000', 'b@test.local'),
  ('cccccccc-0000-0000-0000-000000000000', 'c@test.local'),
  ('dddddddd-0000-0000-0000-000000000000', 'd@test.local'),
  ('eeeeeeee-0000-0000-0000-000000000000', 'e@test.local');
insert into public.user_roles values ('cccccccc-0000-0000-0000-000000000000', 'admin');
create temp table ids (k text primary key, v text);
grant all on ids to authenticated;

set local role authenticated;

-- ---------- parent A: child data
set local request.jwt.claims = '{"sub":"aaaaaaaa-0000-0000-0000-000000000000"}';
select lives_ok($$ insert into public.child_profiles (id, display_name, date_of_birth, parental_consent)
                   values ('c1000000-0000-0000-0000-000000000000', 'Kid', '2019-01-01', true) $$, 'A adds a child');
select lives_ok($$ insert into public.child_progress (child_id, content_id, stars, seconds)
                   values ('c1000000-0000-0000-0000-000000000000', 'emotions-match', 3, 60) $$, 'A records progress');
select lives_ok($$ insert into public.parent_observations (child_id, kind, note)
                   values ('c1000000-0000-0000-0000-000000000000', 'enjoyed', 'loved it') $$, 'A records an observation');
select lives_ok($$ insert into public.assessments (child_id, answers) values ('c1000000-0000-0000-0000-000000000000', '{"c1":"usually"}') $$,
  'A saves a questionnaire');
select ok((select count(*) from public.learning_content where status = 'published') >= 20, 'members see the published catalogue');
select throws_ok($$ insert into public.learning_content (id, kind, category, title_ar, title_en) values ('x-test', 'story', 'social', 'x', 'x') $$,
  '42501', null, 'a parent cannot publish content');
select throws_ok($$ insert into public.user_roles values ('aaaaaaaa-0000-0000-0000-000000000000', 'admin') $$,
  '42501', null, 'a parent cannot make themselves admin');
select throws_ok($$ select public.admin_stats() $$, '42501', null, 'a parent cannot read admin stats');

-- ---------- parent B sees none of it
set local request.jwt.claims = '{"sub":"bbbbbbbb-0000-0000-0000-000000000000"}';
select is((select count(*)::int from public.child_progress) + (select count(*)::int from public.parent_observations)
          + (select count(*)::int from public.assessments), 0, 'B sees no progress, observations or questionnaires of A');
select throws_ok($$ insert into public.child_progress (child_id, content_id, stars, seconds)
                    values ('c1000000-0000-0000-0000-000000000000', 'emotions-match', 3, 60) $$,
  '42501', null, 'B cannot write progress for A''s child');

-- ---------- professional D applies; verification is admin-only
set local request.jwt.claims = '{"sub":"dddddddd-0000-0000-0000-000000000000"}';
select throws_ok($$ insert into public.professionals (full_name, profession, governorate, status) values ('Dr D', 'speech', 'cairo', 'verified') $$,
  '42501', null, 'a professional cannot self-verify');
select lives_ok($$ insert into public.professionals (full_name, profession, governorate) values ('Dr D', 'speech', 'cairo') $$, 'D applies');
select is((select status from public.professionals), 'pending', 'new application is pending');
select throws_ok($$ select public.review_professional((select id from public.professionals), 'verified') $$,
  '42501', null, 'D cannot approve themselves');

set local request.jwt.claims = '{"sub":"aaaaaaaa-0000-0000-0000-000000000000"}';
select is((select count(*)::int from public.professionals), 0, 'pending professionals are not listed');

set local request.jwt.claims = '{"sub":"cccccccc-0000-0000-0000-000000000000"}';
select lives_ok($$ select public.review_professional((select id from public.professionals where user_id = 'dddddddd-0000-0000-0000-000000000000'), 'verified', 'license checked') $$,
  'admin verifies D');
select is((select count(*)::int from public.audit_logs where action = 'review:verified'), 1, 'verification is in the audit log');

set local request.jwt.claims = '{"sub":"dddddddd-0000-0000-0000-000000000000"}';
update public.professionals set specialization = 'changed';
select is((select status from public.professionals), 'pending', 'editing a verified profile sends it back to review');
set local request.jwt.claims = '{"sub":"cccccccc-0000-0000-0000-000000000000"}';
select public.review_professional((select id from public.professionals where user_id = 'dddddddd-0000-0000-0000-000000000000'), 'verified');

-- ---------- access to the child only after the parent grants it
set local request.jwt.claims = '{"sub":"dddddddd-0000-0000-0000-000000000000"}';
select is((select count(*)::int from public.child_profiles), 0, 'D cannot see A''s child before a grant');

set local request.jwt.claims = '{"sub":"aaaaaaaa-0000-0000-0000-000000000000"}';
select lives_ok($$ insert into public.child_access_grants (child_id, professional_id)
                   values ('c1000000-0000-0000-0000-000000000000', (select id from public.professionals where user_id = 'dddddddd-0000-0000-0000-000000000000')) $$,
  'A grants D access');

set local request.jwt.claims = '{"sub":"dddddddd-0000-0000-0000-000000000000"}';
select is((select count(*)::int from public.child_profiles), 1, 'D sees the child after the grant');
select lives_ok($$ insert into public.assignments (child_id, professional_id, title)
                   values ('c1000000-0000-0000-0000-000000000000', (select id from public.professionals), 'Practice greetings') $$,
  'D assigns homework');

set local request.jwt.claims = '{"sub":"bbbbbbbb-0000-0000-0000-000000000000"}';
select is((select count(*)::int from public.assignments), 0, 'B cannot see the assignment');

-- ---------- caregiver by invite code
set local request.jwt.claims = '{"sub":"aaaaaaaa-0000-0000-0000-000000000000"}';
insert into ids values ('code', public.create_child_invite('c1000000-0000-0000-0000-000000000000'));
set local request.jwt.claims = '{"sub":"eeeeeeee-0000-0000-0000-000000000000"}';
select is((select count(*)::int from public.child_profiles), 0, 'E sees nothing before redeeming');
select lives_ok($$ select public.redeem_child_invite((select v from ids where k = 'code')) $$, 'E redeems the invite');
select is((select count(*)::int from public.child_progress), 1, 'caregiver E sees the child''s progress');
set local request.jwt.claims = '{"sub":"bbbbbbbb-0000-0000-0000-000000000000"}';
select throws_ok($$ select public.redeem_child_invite((select v from ids where k = 'code')) $$, 'P0002', null, 'a used code cannot be reused');

-- ---------- messaging and appointments
set local request.jwt.claims = '{"sub":"aaaaaaaa-0000-0000-0000-000000000000"}';
insert into public.conversations (professional_id) values ((select id from public.professionals));
insert into public.messages (conversation_id, body) values ((select id from public.conversations), 'Hello doctor');
insert into public.appointments (professional_id, starts_at) values ((select id from public.professionals), now() + interval '2 days');
insert into ids values ('appt', (select id::text from public.appointments));

set local request.jwt.claims = '{"sub":"dddddddd-0000-0000-0000-000000000000"}';
select is((select count(*)::int from public.notifications where kind = 'message'), 1, 'D is notified in-app about the message');
select lives_ok($$ select public.appointment_action((select v::uuid from ids where k = 'appt'), 'confirm') $$, 'D confirms the appointment');

set local request.jwt.claims = '{"sub":"bbbbbbbb-0000-0000-0000-000000000000"}';
select is((select count(*)::int from public.messages), 0, 'B cannot read the conversation');
select throws_ok($$ select public.appointment_action((select v::uuid from ids where k = 'appt'), 'cancel') $$,
  '42501', null, 'B cannot touch someone else''s appointment');

-- ---------- community: blocking and moderation
set local request.jwt.claims = '{"sub":"aaaaaaaa-0000-0000-0000-000000000000"}';
insert into public.community_posts (group_id, body) values ('autism-egypt', 'Tips for mornings?');
set local request.jwt.claims = '{"sub":"bbbbbbbb-0000-0000-0000-000000000000"}';
insert into public.blocks (blocked_id) values ('aaaaaaaa-0000-0000-0000-000000000000');
select is((select count(*)::int from public.community_posts), 0, 'blocked authors disappear from the feed');
delete from public.blocks;
insert into public.moderation_reports (post_id, reason) values ((select id from public.community_posts), 'test report');

set local request.jwt.claims = '{"sub":"cccccccc-0000-0000-0000-000000000000"}';
select lives_ok($$ select public.resolve_report((select id from public.moderation_reports), true) $$, 'admin hides the reported post');
set local request.jwt.claims = '{"sub":"eeeeeeee-0000-0000-0000-000000000000"}';
select is((select count(*)::int from public.community_posts), 0, 'hidden posts are gone for other members');
set local request.jwt.claims = '{"sub":"aaaaaaaa-0000-0000-0000-000000000000"}';
select is((select count(*)::int from public.community_posts), 1, 'the author still sees their hidden post');

-- ---------- anonymous visitors get nothing
reset role;
set local role anon;
select throws_ok($$ select * from public.community_posts $$, '42501', null, 'anon cannot read the community');
select throws_ok($$ select * from public.professionals $$, '42501', null, 'anon cannot read the directory');

select * from finish();
rollback;
