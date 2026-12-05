-- Run ONLY after applying the candidate in a disposable/authorized Pulso DEV.
-- Catalog assertions, no writes or real user data. Functional persona/negative
-- tests must follow in an authorized environment before admin acceptance.
do $$
declare t text; role_name text; f text;
begin
  foreach t in array array['sites','staff_global_roles','staff_site_roles','audit_events'] loop
    if not exists(select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='pulso' and c.relname=t and c.relrowsecurity) then
      raise exception 'Missing RLS: %',t;
    end if;
    foreach role_name in array array['anon','authenticated'] loop
      if has_table_privilege(role_name,format('pulso.%I',t),'INSERT,UPDATE,DELETE,TRUNCATE') then raise exception 'Unexpected mutation grant: % %',role_name,t; end if;
    end loop;
    if has_table_privilege('anon',format('pulso.%I',t),'SELECT') then raise exception 'Unexpected anon read: %',t; end if;
  end loop;
  foreach f in array array['public.pulso_admin_is_member()','public.pulso_can_manage_sites()'] loop
    if has_function_privilege('anon',f,'EXECUTE') or not has_function_privilege('authenticated',f,'EXECUTE') then raise exception 'Unexpected RPC grant: %',f; end if;
    if exists(select 1 from pg_proc where oid=to_regprocedure(f) and prosecdef) then raise exception 'RPC must be invoker: %',f; end if;
  end loop;
  if has_function_privilege('anon','pulso_private.current_staff_identity_valid()','EXECUTE') or not has_function_privilege('authenticated','pulso_private.current_staff_identity_valid()','EXECUTE') then raise exception 'Unexpected eligibility helper grant'; end if;
  if not exists (
    select 1 from pg_proc where oid=to_regprocedure('pulso_private.current_staff_identity_valid()') and prosecdef
      and 'search_path=""'=any(proconfig)
  ) then raise exception 'Eligibility helper must be definer with empty search_path'; end if;
  if has_schema_privilege('anon','pulso','USAGE') or has_schema_privilege('anon','pulso_private','USAGE') then raise exception 'Unexpected anon schema usage'; end if;
  if not has_schema_privilege('authenticated','pulso','USAGE') or not has_schema_privilege('authenticated','pulso_private','USAGE') then raise exception 'Missing invoker schema usage'; end if;
  if has_table_privilege('authenticated','pulso.audit_events','SELECT') then raise exception 'Unexpected audit read'; end if;
end;
$$;
