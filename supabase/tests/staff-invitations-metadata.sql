-- Run after migration; no writes or actual email.
do $$
declare f text;
begin
 foreach f in array array['public.pulso_reserve_staff_invitation(text)','public.pulso_list_staff_invitations()'] loop
  if to_regprocedure(f) is null or has_function_privilege('anon',f,'EXECUTE') or not has_function_privilege('authenticated',f,'EXECUTE') or has_function_privilege('service_role',f,'EXECUTE') then raise exception 'Unexpected actor grants: %',f;end if;
 end loop;
 foreach f in array array['public.pulso_finish_staff_invitation(uuid,text,uuid)','pulso_private.finish_staff_invitation(uuid,text,uuid)'] loop
  if to_regprocedure(f) is null or has_function_privilege('anon',f,'EXECUTE') or has_function_privilege('authenticated',f,'EXECUTE') or not has_function_privilege('service_role',f,'EXECUTE') then raise exception 'Unexpected finalizer grants: %',f;end if;
 end loop;
 if has_table_privilege('anon','pulso.staff_invitations','SELECT,INSERT,UPDATE,DELETE') or has_table_privilege('authenticated','pulso.staff_invitations','SELECT,INSERT,UPDATE,DELETE') then raise exception 'Unexpected direct invitation access';end if;
 if not exists(select 1 from pg_class where oid='pulso.staff_invitations'::regclass and relrowsecurity) then raise exception 'RLS required';end if;
end; $$;
