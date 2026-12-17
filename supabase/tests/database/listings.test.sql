-- Places listed from public sources: members see them, nobody can list or relabel one through the API.
begin;
create extension if not exists pgtap with schema extensions;
select plan(4);

insert into auth.users (id, email) values ('aaaaaaaa-0000-0000-0000-000000000000', 'a@test.local');

set local role authenticated;
set local request.jwt.claims = '{"sub":"aaaaaaaa-0000-0000-0000-000000000000"}';
select ok((select count(*) from public.organizations where status = 'listed') >= 7, 'members see places listed from public sources');
select ok((select bool_and(source_url like 'https://%') from public.organizations where status = 'listed'), 'every listed place links to its source');
select throws_ok($$ insert into public.organizations (kind, name, governorate, status) values ('speech_center', 'X', 'cairo', 'listed') $$,
  '42501', null, 'a member cannot add a place as listed');

reset role;
set local role anon;
select throws_ok($$ select count(*) from public.organizations $$, '42501', null, 'signed-out visitors cannot read the directory');

select * from finish();
rollback;
