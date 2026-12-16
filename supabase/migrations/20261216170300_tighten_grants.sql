-- New tables inherit TRUNCATE, REFERENCES and TRIGGER for the API roles from the project's default privileges.
-- TRUNCATE ignores RLS. The Data API cannot issue it today; revoking keeps it that way if that ever changes.
do $$
declare t text;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('revoke all on public.%I from anon', t);
    execute format('revoke truncate, references, trigger on public.%I from authenticated', t);
  end loop;
end $$;
alter default privileges in schema public revoke truncate, references, trigger on tables from anon, authenticated;
