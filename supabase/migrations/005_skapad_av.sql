-- =====================================================================
-- Familjelistan: vem som skapade listor, projekt och saker
-- Kör hela filen en gång i Supabase: SQL Editor -> New query -> Run.
--
-- Används för "Nytt"-pricken: appen visar bara en prick för sådant som
-- någon ANNAN har lagt till. Gamla rader får null och räknas aldrig som nya.
-- =====================================================================

alter table public.projects
  add column created_by uuid default auth.uid() references auth.users (id) on delete set null;

alter table public.lists
  add column created_by uuid default auth.uid() references auth.users (id) on delete set null;

alter table public.items
  add column created_by uuid default auth.uid() references auth.users (id) on delete set null;


-- Databasen fyller alltid i created_by själv, så att ingen kan låtsas att
-- någon annan har skapat något. Vid ändringar behålls det gamla värdet.
create function public.set_created_by()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    new.created_by := auth.uid();
  else
    new.created_by := old.created_by;
  end if;
  return new;
end;
$$;

create trigger projects_created_by
  before insert or update on public.projects
  for each row execute function public.set_created_by();

create trigger lists_created_by
  before insert or update on public.lists
  for each row execute function public.set_created_by();

create trigger items_created_by
  before insert or update on public.items
  for each row execute function public.set_created_by();
