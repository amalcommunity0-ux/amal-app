-- New tables are not exposed to the Data API automatically; grant exactly what parents need (RLS still filters rows).
grant select, insert, update, delete on public.child_profiles to authenticated;
