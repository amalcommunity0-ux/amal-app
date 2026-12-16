-- Tenant isolation: a parent sees and changes only their own children; anon sees nothing.
begin;
create extension if not exists pgtap with schema extensions;
select plan(11);

insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'parent-a@test.local'),
  ('22222222-2222-2222-2222-222222222222', 'parent-b@test.local');

-- act as parent A
set local role authenticated;
set local request.jwt.claims = '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}';

select lives_ok(
  $$ insert into public.child_profiles (display_name, date_of_birth, parental_consent) values ('Child A', '2019-05-01', true) $$,
  'parent can add own child');
select is((select count(*)::int from public.child_profiles), 1, 'parent sees own child');
select is((select parent_id::text from public.child_profiles), '11111111-1111-1111-1111-111111111111', 'parent_id defaults to the signed-in parent');
select throws_ok(
  $$ insert into public.child_profiles (parent_id, display_name, date_of_birth, parental_consent) values ('22222222-2222-2222-2222-222222222222', 'X', '2019-05-01', true) $$,
  '42501', null, 'cannot add a child under another parent');
select throws_ok(
  $$ insert into public.child_profiles (display_name, date_of_birth) values ('No consent', '2019-05-01') $$,
  '23502', null, 'consent is required');
select throws_ok(
  $$ insert into public.child_profiles (display_name, date_of_birth, parental_consent) values ('Future', current_date + 1, true) $$,
  '23514', null, 'birth date cannot be in the future');
select throws_ok(
  $$ update public.child_profiles set parent_id = '22222222-2222-2222-2222-222222222222' $$,
  '42501', null, 'cannot hand a child to another parent');

-- act as parent B
set local request.jwt.claims = '{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated"}';

select is((select count(*)::int from public.child_profiles), 0, 'other parent sees no children');
select is_empty($$ update public.child_profiles set display_name = 'hacked' returning id $$, 'other parent cannot update');
select is_empty($$ delete from public.child_profiles returning id $$, 'other parent cannot delete');

-- anonymous visitor
reset role;
set local role anon;
select throws_ok($$ select * from public.child_profiles $$, '42501', null, 'anon has no access');

select * from finish();
rollback;
