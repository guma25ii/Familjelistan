-- =====================================================================
-- Familjelistan: slå på realtid
-- Kör hela filen en gång i Supabase: SQL Editor -> New query -> Run.
--
-- Supabase Realtime lyssnar på en "publication" i Postgres som heter
-- supabase_realtime. Bara tabeller som läggs till här skickar ändringar
-- till appen. RLS gäller fortfarande: man får bara höra om rader man
-- har rätt att läsa.
-- =====================================================================

alter publication supabase_realtime
  add table public.household_members, public.projects, public.lists, public.items;
