begin;
select plan(2);
select is((select count(*)::int from information_schema.role_table_grants where table_schema = 'public' and grantee = 'anon'),
          0, 'signed-out visitors have no table privileges');
select is((select count(*)::int from information_schema.role_table_grants where table_schema = 'public' and grantee = 'authenticated'
            and privilege_type in ('TRUNCATE', 'REFERENCES', 'TRIGGER')),
          0, 'signed-in users cannot truncate, reference or add triggers (TRUNCATE ignores RLS)');
select * from finish();
rollback;
