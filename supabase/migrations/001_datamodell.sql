-- =====================================================================
-- Familjelistan: datamodell, Row Level Security och databasfunktioner
-- Kör hela filen en gång i Supabase: SQL Editor -> New query -> Run.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. Tabeller
-- ---------------------------------------------------------------------

-- Ett hushåll, t.ex. "Familjen Andersson".
create table public.households (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(trim(name)) between 1 and 60),
  invite_code text not null unique,
  created_at  timestamptz not null default now()
);

-- Vem som hör till vilket hushåll. user_id är unikt: ett konto, ett hushåll.
create table public.household_members (
  household_id uuid not null references public.households (id) on delete cascade,
  user_id      uuid not null unique references auth.users (id) on delete cascade,
  display_name text not null,
  role         text not null default 'member' check (role in ('admin', 'member')),
  status       text not null default 'pending' check (status in ('pending', 'approved')),
  created_at   timestamptz not null default now(),
  primary key (household_id, user_id)
);

-- Projekt runt hemmet. completed_at är tom för aktiva projekt
-- och ifylld för klara projekt (de som ligger i arkivet).
create table public.projects (
  id           uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  name         text not null check (char_length(trim(name)) between 1 and 60),
  completed_at timestamptz,
  created_at   timestamptz not null default now(),
  -- Behövs för den sammansatta främmande nyckeln i lists (se nedan).
  unique (id, household_id)
);

-- Listor. project_id är tom för vanliga listor och ifylld för projektets listor.
create table public.lists (
  id           uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  project_id   uuid,
  name         text not null check (char_length(trim(name)) between 1 and 60),
  type         text not null check (type in ('shopping', 'todo')),
  created_at   timestamptz not null default now(),
  unique (id, household_id),
  -- Max en lista av varje typ per projekt.
  unique (project_id, type),
  -- Sammansatt nyckel: listan måste tillhöra samma hushåll som projektet.
  foreign key (project_id, household_id)
    references public.projects (id, household_id) on delete cascade
);

-- Saker i listor.
create table public.items (
  id           uuid primary key default gen_random_uuid(),
  list_id      uuid not null,
  household_id uuid not null,
  text         text not null check (char_length(trim(text)) between 1 and 200),
  is_done      boolean not null default false,
  created_at   timestamptz not null default now(),
  -- Saken måste tillhöra samma hushåll som listan.
  foreign key (list_id, household_id)
    references public.lists (id, household_id) on delete cascade
);

-- Index på kolumner vi ofta filtrerar på.
create index on public.projects (household_id);
create index on public.lists (household_id);
create index on public.lists (project_id);
create index on public.items (list_id);
create index on public.items (household_id);


-- ---------------------------------------------------------------------
-- 2. Hjälpfunktioner för RLS
-- "security definer" betyder att funktionen körs med ägarens rättigheter.
-- Det behövs för att kunna läsa household_members inifrån en RLS-regel
-- utan att regeln anropar sig själv i en oändlig loop.
-- ---------------------------------------------------------------------

-- Är den inloggade användaren godkänd medlem i hushållet?
create function public.is_member(hid uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.household_members
    where household_id = hid
      and user_id = (select auth.uid())
      and status = 'approved'
  );
$$;

-- Är den inloggade användaren admin i hushållet?
create function public.is_admin(hid uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.household_members
    where household_id = hid
      and user_id = (select auth.uid())
      and status = 'approved'
      and role = 'admin'
  );
$$;


-- ---------------------------------------------------------------------
-- 3. Row Level Security
-- När RLS är på släpps ingen rad igenom om inte en regel (policy) tillåter det.
-- ---------------------------------------------------------------------

alter table public.households        enable row level security;
alter table public.household_members enable row level security;
alter table public.projects          enable row level security;
alter table public.lists             enable row level security;
alter table public.items             enable row level security;

-- Hushåll: du ser ditt eget hushåll, även medan du väntar på godkännande.
create policy "Se sitt hushåll" on public.households
  for select to authenticated
  using (
    id in (select household_id from public.household_members where user_id = (select auth.uid()))
  );

-- Medlemmar: du ser alltid din egen rad (så appen kan visa "väntar"),
-- och godkända medlemmar ser alla i hushållet.
-- Ändringar sker bara via funktionerna längre ner.
create policy "Se medlemmar" on public.household_members
  for select to authenticated
  using (user_id = (select auth.uid()) or public.is_member(household_id));

-- Projekt, listor och saker: godkända medlemmar får göra allt i sitt hushåll.
-- "using" gäller rader man läser/ändrar/tar bort, "with check" nya/ändrade värden.
create policy "Medlemmar hanterar projekt" on public.projects
  for all to authenticated
  using (public.is_member(household_id))
  with check (public.is_member(household_id));

create policy "Medlemmar hanterar listor" on public.lists
  for all to authenticated
  using (public.is_member(household_id))
  with check (public.is_member(household_id));

create policy "Medlemmar hanterar saker" on public.items
  for all to authenticated
  using (public.is_member(household_id))
  with check (public.is_member(household_id));


-- ---------------------------------------------------------------------
-- 4. Databasfunktioner (anropas från appen med supabase.rpc(...))
-- Felmeddelandena är på svenska så att appen kan visa dem direkt.
-- ---------------------------------------------------------------------

-- Skapar ett hushåll och gör den inloggade användaren till admin.
create function public.create_household(p_name text)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid  uuid := auth.uid();
  v_code text;
  v_id   uuid;
begin
  if v_uid is null then
    raise exception 'Du måste vara inloggad.';
  end if;

  if exists (select 1 from public.household_members where user_id = v_uid) then
    raise exception 'Du är redan med i ett hushåll.';
  end if;

  -- Slumpa en kod på 6 tecken. Tecken som är lätta att blanda ihop (0/O, 1/I) är borttagna.
  loop
    select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', (floor(random() * 32) + 1)::int, 1), '')
      into v_code
      from generate_series(1, 6);
    exit when not exists (select 1 from public.households where invite_code = v_code);
  end loop;

  insert into public.households (name, invite_code)
    values (trim(p_name), v_code)
    returning id into v_id;

  insert into public.household_members (household_id, user_id, display_name, role, status)
    values (
      v_id,
      v_uid,
      coalesce(nullif(auth.jwt() -> 'user_metadata' ->> 'display_name', ''), auth.jwt() ->> 'email'),
      'admin',
      'approved'
    );

  return v_id;
end;
$$;

-- Ansöker om att gå med i ett hushåll med en inbjudningskod.
-- Man hamnar som "pending" tills en admin godkänner.
create function public.join_household(p_code text)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_id  uuid;
begin
  if v_uid is null then
    raise exception 'Du måste vara inloggad.';
  end if;

  if exists (select 1 from public.household_members where user_id = v_uid) then
    raise exception 'Du är redan med i ett hushåll.';
  end if;

  select id into v_id
    from public.households
    where invite_code = upper(trim(p_code));

  if v_id is null then
    raise exception 'Hittade inget hushåll med den koden.';
  end if;

  insert into public.household_members (household_id, user_id, display_name, role, status)
    values (
      v_id,
      v_uid,
      coalesce(nullif(auth.jwt() -> 'user_metadata' ->> 'display_name', ''), auth.jwt() ->> 'email'),
      'member',
      'pending'
    );

  return v_id;
end;
$$;

-- Admin godkänner en medlem som väntar.
create function public.approve_member(p_user_id uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  update public.household_members
    set status = 'approved'
    where user_id = p_user_id
      and public.is_admin(household_id);

  if not found then
    raise exception 'Du får inte godkänna den här personen.';
  end if;
end;
$$;

-- Admin tar bort en medlem (eller nekar någon som väntar).
-- Admin kan inte ta bort sig själv, så hushållet blir aldrig utan admin.
create function public.remove_member(p_user_id uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if p_user_id = auth.uid() then
    raise exception 'Du kan inte ta bort dig själv.';
  end if;

  delete from public.household_members
    where user_id = p_user_id
      and public.is_admin(household_id);

  if not found then
    raise exception 'Du får inte ta bort den här personen.';
  end if;
end;
$$;

-- Skapar ett projekt med en inköpslista och en att göra-lista i ett svep.
-- "security invoker" (standard): körs som användaren, så RLS gäller som vanligt.
create function public.create_project(p_name text)
returns uuid
language plpgsql security invoker set search_path = ''
as $$
declare
  v_household uuid;
  v_id        uuid;
begin
  select household_id into v_household
    from public.household_members
    where user_id = auth.uid() and status = 'approved';

  if v_household is null then
    raise exception 'Du är inte med i något hushåll än.';
  end if;

  insert into public.projects (household_id, name)
    values (v_household, trim(p_name))
    returning id into v_id;

  insert into public.lists (household_id, project_id, name, type)
    values
      (v_household, v_id, 'Inköpslista', 'shopping'),
      (v_household, v_id, 'Att göra', 'todo');

  return v_id;
end;
$$;


-- ---------------------------------------------------------------------
-- 5. Rättigheter (GRANT)
-- RLS bestämmer VILKA rader man ser. GRANT bestämmer om rollen alls får
-- röra tabellen. "authenticated" = inloggade, "anon" = ej inloggade.
-- ---------------------------------------------------------------------

grant usage on schema public to authenticated;

grant select on public.households, public.household_members to authenticated;
grant select, insert, update, delete on public.projects, public.lists, public.items to authenticated;

-- Funktioner får som standard anropas av alla. Vi begränsar till inloggade.
revoke execute on function
  public.is_member(uuid),
  public.is_admin(uuid),
  public.create_household(text),
  public.join_household(text),
  public.approve_member(uuid),
  public.remove_member(uuid),
  public.create_project(text)
from public, anon;

grant execute on function
  public.is_member(uuid),
  public.is_admin(uuid),
  public.create_household(text),
  public.join_household(text),
  public.approve_member(uuid),
  public.remove_member(uuid),
  public.create_project(text)
to authenticated;
