-- Isolated fixture database: owner JWT/session already configured.
begin;
set local role authenticated;
do $$
begin
 if not public.pulso_can_manage_site_identity() then raise exception 'owner denied'; end if;
 perform public.pulso_save_site_details(null,null,gen_random_uuid(),'Scope fixture',null,null,null,null);
end $$;
reset role;
update pulso.staff_global_roles set role='admin' where user_id=auth.uid();
set local role authenticated;
do $$ begin
 if public.pulso_can_manage_site_identity() then raise exception 'admin allowed'; end if;
 begin perform public.pulso_save_site_details(null,null,gen_random_uuid(),'Denied',null,null,null,null);raise exception 'admin write allowed';exception when insufficient_privilege then null;end;
end $$;
reset role;
update pulso.staff_global_roles set role='owner' where user_id=auth.uid();
update pulso.organization_scope set core_organization_id=gen_random_uuid(),site_identity_authority='core';
set local role authenticated;
do $$ begin
 if public.pulso_can_manage_site_identity() then raise exception 'core override allowed'; end if;
 begin perform public.pulso_save_site_details(null,null,gen_random_uuid(),'Denied',null,null,null,null);raise exception 'core write allowed';exception when insufficient_privilege then null;end;
end $$;
reset role;
do $$ begin
 if has_table_privilege('authenticated','pulso.organization_scope','UPDATE') or has_table_privilege('authenticated','pulso.core_site_links','INSERT') or has_function_privilege('anon','public.pulso_can_manage_site_identity()','EXECUTE') then raise exception 'unexpected grant'; end if;
end $$;
rollback;
