-- Candidate for a NEW migration, never edit already applied core_access.
-- Vento Pulso DEV: Supabase advisor 0028/0029 on platform-created
-- public.rls_auto_enable(). Verified return type event_trigger, postgres
-- owner, and existing enabled ensure_rls event trigger.
-- Restrict direct EXECUTE grants, preserve trigger and RLS automation.
begin;
do $guard$
begin
  if not exists (
    select 1 from pg_proc p
    join pg_namespace n on n.oid=p.pronamespace
    where n.nspname='public' and p.proname='rls_auto_enable'
      and p.pronargs=0 and p.prorettype='event_trigger'::regtype
      and pg_get_userbyid(p.proowner)='postgres'
      and p.prosecdef
      and exists (select 1 from pg_event_trigger e where e.evtfoid=p.oid
        and e.evtname='ensure_rls' and e.evtenabled='O'
        and e.evtevent='ddl_command_end')
  ) then
    raise exception 'Unexpected platform RLS trigger; inspect before proceeding';
  end if;
end;
$guard$;
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
do $check$
begin
  if has_function_privilege('anon','public.rls_auto_enable()','EXECUTE')
     or has_function_privilege('authenticated','public.rls_auto_enable()','EXECUTE') then
    raise exception 'Unexpected effective execution privileges';
  end if;
end;
$check$;
commit;
