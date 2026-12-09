-- =====================================================================
-- Testar RLS och databasfunktionerna. Kör i Supabase: SQL Editor -> Run.
-- Testet låtsas vara två användare:
--   "du"         = det första kontot i Authentication -> Users
--   "främlingen" = ett påhittat konto som inte är med i ditt hushåll
-- Allt testdata tas bort i slutet. Resultatet visas som en tabell.
-- =====================================================================

create temp table test_results (nr serial, test text, ok boolean);
grant all on test_results to authenticated;
grant usage on sequence test_results_nr_seq to authenticated;

do $$
declare
  v_me       uuid := (select id from auth.users order by created_at limit 1);
  v_stranger uuid := gen_random_uuid();
  v_hh       uuid;
  v_list     uuid;
  v_n        int;
begin
  if v_me is null then
    raise exception 'Skapa ett konto i appen först.';
  end if;

  -- Som "du": skapa hushåll, projekt, lista och en sak.
  perform set_config('request.jwt.claims',
    json_build_object('sub', v_me, 'user_metadata', json_build_object('display_name', 'Testperson'))::text, true);
  set local role authenticated;

  -- Om du redan har ett hushåll används det i stället.
  select household_id into v_hh from public.household_members where user_id = v_me;
  if v_hh is null then
    v_hh := public.create_household('Testhushåll');
  end if;

  perform public.create_project('Testprojekt');
  select count(*) into v_n from public.lists l join public.projects p on p.id = l.project_id
    where p.name = 'Testprojekt';
  insert into test_results (test, ok) values ('Nytt projekt får två listor', v_n = 2);

  insert into public.lists (household_id, name, type)
    values (v_hh, 'Testlista', 'shopping') returning id into v_list;
  insert into public.items (list_id, household_id, text) values (v_list, v_hh, 'Testsak');
  insert into test_results (test, ok) values ('Du kan skapa lista och sak', true);

  -- Som "främlingen": ska inte se eller kunna ändra något.
  perform set_config('request.jwt.claims', json_build_object('sub', v_stranger)::text, true);

  select count(*) into v_n from public.lists where id = v_list;
  insert into test_results (test, ok) values ('Främlingen ser inte din lista', v_n = 0);

  select count(*) into v_n from public.items where list_id = v_list;
  insert into test_results (test, ok) values ('Främlingen ser inte dina saker', v_n = 0);

  update public.items set text = 'Hackad!' where list_id = v_list;
  get diagnostics v_n = row_count;
  insert into test_results (test, ok) values ('Främlingen kan inte ändra dina saker', v_n = 0);

  begin
    insert into public.items (list_id, household_id, text) values (v_list, v_hh, 'Intrång');
    insert into test_results (test, ok) values ('Främlingen kan inte lägga till saker', false);
  exception when others then
    insert into test_results (test, ok) values ('Främlingen kan inte lägga till saker', true);
  end;

  begin
    perform public.approve_member(v_me);
    insert into test_results (test, ok) values ('Främlingen kan inte godkänna medlemmar', false);
  exception when others then
    insert into test_results (test, ok) values ('Främlingen kan inte godkänna medlemmar', true);
  end;

  -- Städa bort testdatat som administratör igen.
  reset role;
  delete from public.projects where household_id = v_hh and name = 'Testprojekt';
  delete from public.lists where id = v_list;
  delete from public.households where id = v_hh and name = 'Testhushåll';
end;
$$;

select nr, test, case when ok then 'OK' else 'FEL' end as resultat
from test_results order by nr;
