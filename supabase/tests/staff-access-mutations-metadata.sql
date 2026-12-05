-- Execute after applying migration. Catalog-only checks.
do $$
declare f text;
begin
 foreach f in array array['public.pulso_save_staff_access(uuid,text,uuid,text,boolean,boolean)','pulso_private.save_staff_access(uuid,text,uuid,text,boolean,boolean)'] loop
  if to_regprocedure(f) is null or has_function_privilege('anon',f,'EXECUTE') or not has_function_privilege('authenticated',f,'EXECUTE') then raise exception 'Unexpected grant: %',f;end if;
  if not exists(select 1 from pg_proc where oid=to_regprocedure(f) and 'search_path=""'=any(proconfig) and prosecdef=(f like 'pulso_private.%')) then raise exception 'Unexpected function security: %',f;end if;
 end loop;
 if has_table_privilege('authenticated','pulso.staff_global_roles','INSERT,UPDATE,DELETE') or has_table_privilege('authenticated','pulso.staff_site_roles','INSERT,UPDATE,DELETE') then raise exception 'Unexpected direct writes';end if;
end;
$$;
