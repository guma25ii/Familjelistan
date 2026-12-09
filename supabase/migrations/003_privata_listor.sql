-- =====================================================================
-- Familjelistan: privata listor
-- Kör hela filen en gång i Supabase: SQL Editor -> New query -> Run.
--
-- owner_id tom   = listan delas med hela hushållet (som förut)
-- owner_id ifylld = bara den personen ser listan och dess saker,
--                   inte ens hushållets admin.
-- =====================================================================

alter table public.lists
  add column owner_id uuid references auth.users (id) on delete cascade;

-- Bara vanliga listor kan vara privata, projektens listor delas alltid.
alter table public.lists
  add constraint private_only_standalone check (owner_id is null or project_id is null);


-- Listor: medlem i hushållet OCH listan är delad eller din egen.
-- "with check" gör också att man inte kan skapa en privat lista åt någon annan.
drop policy "Medlemmar hanterar listor" on public.lists;
create policy "Medlemmar hanterar listor" on public.lists
  for all to authenticated
  using (
    public.is_member(household_id)
    and (owner_id is null or owner_id = (select auth.uid()))
  )
  with check (
    public.is_member(household_id)
    and (owner_id is null or owner_id = (select auth.uid()))
  );

-- Saker: du ser bara saker i listor som du själv får se.
-- Underfrågan mot lists går genom listornas RLS-regel ovan,
-- så andras privata listor räknas som om de inte fanns.
drop policy "Medlemmar hanterar saker" on public.items;
create policy "Medlemmar hanterar saker" on public.items
  for all to authenticated
  using (
    public.is_member(household_id)
    and exists (select 1 from public.lists l where l.id = list_id)
  )
  with check (
    public.is_member(household_id)
    and exists (select 1 from public.lists l where l.id = list_id)
  );


-- En delad lista får inte göras privat i efterhand. Annars skulle vem som
-- helst kunna "ta" en gemensam lista och gömma den för de andra.
-- (Åt andra hållet går bra: ägaren kan dela sin privata lista.)
create function public.prevent_making_shared_list_private()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  if old.owner_id is null and new.owner_id is not null then
    raise exception 'En delad lista kan inte göras privat.';
  end if;
  return new;
end;
$$;

create trigger lists_keep_shared
  before update of owner_id on public.lists
  for each row execute function public.prevent_making_shared_list_private();
