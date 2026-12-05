-- Run after the access-list migration; no writes or user data.
do $$
begin
 if has_function_privilege('anon','public.pulso_list_staff_access()','EXECUTE')
 or has_function_privilege('anon','pulso_private.list_staff_access()','EXECUTE')
 or not has_function_privilege('authenticated','public.pulso_list_staff_access()','EXECUTE')
 or not has_function_privilege('authenticated','pulso_private.list_staff_access()','EXECUTE') then
  raise exception 'Unexpected staff listing grants';
 end if;
 if not exists(select 1 from pg_proc where oid=to_regprocedure('public.pulso_list_staff_access()') and not prosecdef and 'search_path=""'=any(proconfig)) then raise exception 'Expected invoker wrapper'; end if;
 if not exists(select 1 from pg_proc where oid=to_regprocedure('pulso_private.list_staff_access()') and prosecdef and 'search_path=""'=any(proconfig)) then raise exception 'Expected scoped private definer'; end if;
end;
$$;
