-- Goals, suspensions, organisation claims, assignment evidence, and the needs-tagged catalogue.
begin;
create extension if not exists pgtap with schema extensions;
select plan(26);

-- A parent, B other parent / place manager, C admin, D professional
insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-000000000000', 'a@test.local'),
  ('bbbbbbbb-0000-0000-0000-000000000000', 'b@test.local'),
  ('cccccccc-0000-0000-0000-000000000000', 'c@test.local'),
  ('dddddddd-0000-0000-0000-000000000000', 'd@test.local');
insert into public.user_roles values ('cccccccc-0000-0000-0000-000000000000', 'admin');
-- fixtures written as the owner, so the tests below only exercise the API roles
insert into public.child_profiles (id, parent_id, display_name, date_of_birth, parental_consent)
values ('c1000000-0000-0000-0000-000000000000', 'aaaaaaaa-0000-0000-0000-000000000000', 'Kid', '2019-01-01', true);
insert into public.professionals (id, user_id, full_name, profession, governorate, status)
values ('d1000000-0000-0000-0000-000000000000', 'dddddddd-0000-0000-0000-000000000000', 'Dr D', 'psychiatrist', 'cairo', 'verified');
insert into public.assignments (id, child_id, professional_id, title)
values ('a1000000-0000-0000-0000-000000000000', 'c1000000-0000-0000-0000-000000000000', 'd1000000-0000-0000-0000-000000000000', 'Practise greetings');
insert into public.organizations (id, kind, name, governorate, status)
values ('01000000-0000-0000-0000-000000000000', 'speech_center', 'Test Centre', 'cairo', 'verified');

set local role authenticated;

-- ---------- goals belong to the family
set local request.jwt.claims = '{"sub":"aaaaaaaa-0000-0000-0000-000000000000"}';
select lives_ok($$ insert into public.child_goals (child_id, title, area) values ('c1000000-0000-0000-0000-000000000000', 'Asks for water', 'communication') $$,
  'A adds a goal for their child');
select lives_ok($$ update public.child_goals set status = 'achieved', achieved_at = now() $$, 'A marks the goal achieved');
select throws_ok($$ update public.child_goals set title = 'changed' $$, '42501', null, 'goal titles are not editable after creation');

set local request.jwt.claims = '{"sub":"bbbbbbbb-0000-0000-0000-000000000000"}';
select is((select count(*)::int from public.child_goals), 0, 'B cannot see A''s goals');
select throws_ok($$ insert into public.child_goals (child_id, title) values ('c1000000-0000-0000-0000-000000000000', 'x') $$,
  '42501', null, 'B cannot add goals to A''s child');

-- ---------- assignment evidence must be the family's own upload
set local request.jwt.claims = '{"sub":"aaaaaaaa-0000-0000-0000-000000000000"}';
select throws_ok($$ select public.complete_assignment('a1000000-0000-0000-0000-000000000000', 'done', 'bbbbbbbb-0000-0000-0000-000000000000/1-x.jpg') $$,
  '42501', null, 'A cannot attach someone else''s file as evidence');
select lives_ok($$ select public.complete_assignment('a1000000-0000-0000-0000-000000000000', 'done', 'aaaaaaaa-0000-0000-0000-000000000000/1-x.jpg') $$,
  'A completes the assignment with their own file');
select lives_ok($$ select public.complete_assignment('a1000000-0000-0000-0000-000000000000', 'done again') $$, 'evidence stays optional');
set local request.jwt.claims = '{"sub":"bbbbbbbb-0000-0000-0000-000000000000"}';
select throws_ok($$ select public.complete_assignment('a1000000-0000-0000-0000-000000000000', 'x') $$, '42501', null, 'B cannot complete A''s assignment');

-- ---------- suspensions: admin only, block posting, can be lifted
select throws_ok($$ select public.set_suspension('aaaaaaaa-0000-0000-0000-000000000000', 'spam', 7) $$, '42501', null, 'a member cannot suspend anyone');
set local request.jwt.claims = '{"sub":"cccccccc-0000-0000-0000-000000000000"}';
select throws_ok($$ select public.set_suspension('cccccccc-0000-0000-0000-000000000000', 'x', 1) $$, '22023', null, 'an admin cannot suspend themselves');
select lives_ok($$ select public.set_suspension('bbbbbbbb-0000-0000-0000-000000000000', 'spam', 7) $$, 'admin suspends B for 7 days');
set local request.jwt.claims = '{"sub":"bbbbbbbb-0000-0000-0000-000000000000"}';
select is((select count(*)::int from public.user_suspensions), 1, 'B can see their own suspension');
select throws_ok($$ insert into public.community_posts (group_id, body) values ('autism-egypt', 'hello') $$, '42501', null, 'a suspended member cannot post');
select throws_ok($$ insert into public.org_claims (org_id, job_title) values ('01000000-0000-0000-0000-000000000000', 'Manager') $$,
  '42501', null, 'a suspended member cannot claim a place');
set local request.jwt.claims = '{"sub":"aaaaaaaa-0000-0000-0000-000000000000"}';
select is((select count(*)::int from public.user_suspensions), 0, 'other members cannot see suspensions');
set local request.jwt.claims = '{"sub":"cccccccc-0000-0000-0000-000000000000"}';
select lives_ok($$ select public.set_suspension('bbbbbbbb-0000-0000-0000-000000000000', '', 0) $$, 'admin lifts the suspension');
set local request.jwt.claims = '{"sub":"bbbbbbbb-0000-0000-0000-000000000000"}';
select lives_ok($$ insert into public.community_posts (group_id, body) values ('autism-egypt', 'hello') $$, 'B can post again');

-- ---------- organisation claims: only an approved manager edits, and never the status
select lives_ok($$ insert into public.org_claims (org_id, job_title) values ('01000000-0000-0000-0000-000000000000', 'Manager') $$, 'B asks to manage the centre');
update public.organizations set phone = '0100';
select isnt((select phone from public.organizations where id = '01000000-0000-0000-0000-000000000000'), '0100', 'B cannot edit before approval');
select throws_ok($$ select public.review_claim((select id from public.org_claims), true) $$, '42501', null, 'B cannot approve their own claim');
set local request.jwt.claims = '{"sub":"cccccccc-0000-0000-0000-000000000000"}';
select lives_ok($$ select public.review_claim((select id from public.org_claims), true) $$, 'admin approves the claim');
set local request.jwt.claims = '{"sub":"bbbbbbbb-0000-0000-0000-000000000000"}';
update public.organizations set phone = '0101';
select is((select phone from public.organizations where id = '01000000-0000-0000-0000-000000000000'), '0101', 'the approved manager edits contact details');
select throws_ok($$ update public.organizations set status = 'verified' $$, '42501', null, 'a manager cannot change verification status');

-- ---------- catalogue: original programmes tagged by need
select ok((select count(*) from public.learning_content where status = 'published') >= 80, 'the catalogue has at least 80 published activities');
select is((select count(distinct kind)::int from public.learning_content
            where status = 'published' and kind in ('animated', 'song', 'lesson', 'speech', 'puzzle', 'game')), 6,
  'videos, songs, lessons, speech practice, puzzles and games are all published');

select * from finish();
rollback;
