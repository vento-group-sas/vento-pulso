-- Read-only assertions after installing the new migration in isolated DEV.
do $$
begin
 if has_function_privilege('anon','public.pulso_list_sites()','EXECUTE')
 or has_function_privilege('service_role','public.pulso_save_site_details(uuid,integer,uuid,text,text,text,numeric,numeric)','EXECUTE')
 or has_function_privilege('authenticated','pulso_private.require_site_manager()','EXECUTE')
 or has_table_privilege('authenticated','pulso.sites','INSERT')
 or has_table_privilege('authenticated','pulso.sites','UPDATE')
 or not has_function_privilege('authenticated','public.pulso_set_site_activation(uuid,integer,boolean)','EXECUTE')
 then raise exception 'Unexpected site authorization'; end if;
end $$;
