-- Isolated database only. Fixture users and sessions must already exist.
begin;
set local role service_role;
select set_config('core.test.org_a',public.core_provision_organization('10000000-0000-4000-8000-000000000001','Fixture A','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa')::text,true);
select set_config('core.test.org_b',public.core_provision_organization('10000000-0000-4000-8000-000000000002','Fixture B','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb')::text,true);
do $$begin
 if public.core_provision_organization('10000000-0000-4000-8000-000000000001','Fixture A','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa')::text<>current_setting('core.test.org_a') then raise exception 'duplicate org';end if;
end$$;
reset role;
select set_config('request.jwt.claim.sub','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',true);
select set_config('request.jwt.claims','{"session_id":"cccccccc-cccc-4ccc-8ccc-cccccccccccc"}',true);
set local role authenticated;
do $$
declare a uuid:=current_setting('core.test.org_a')::uuid; b uuid:=current_setting('core.test.org_b')::uuid; s uuid; req uuid:=gen_random_uuid();
begin
 if jsonb_array_length(public.core_list_organizations())<>1 then raise exception 'tenant list leak';end if;
 s:=public.core_save_site(a,null,null,req,'Fixture site',null,null,4,-74);
 if public.core_save_site(a,null,null,req,'Fixture site',null,null,4,-74)<>s then raise exception 'duplicate site';end if;
 perform public.core_save_site(a,s,1,null,'Updated',null,null,null,null);
 begin perform public.core_save_site(a,s,1,null,'Stale',null,null,null,null);raise exception 'stale accepted';exception when invalid_parameter_value then null;end;
 begin perform public.core_list_sites(b);raise exception 'cross-tenant read';exception when insufficient_privilege then null;end;
 begin perform public.core_save_site(b,null,null,req,'Forbidden',null,null,null,null);raise exception 'cross-tenant write';exception when insufficient_privilege then null;end;
 begin perform public.core_provision_organization(gen_random_uuid(),'Forbidden',auth.uid());raise exception 'unauthorized provisioning';exception when insufficient_privilege then null;end;
end$$;
reset role;
update vento_core.memberships set active=false where organization_id=current_setting('core.test.org_a')::uuid;
set local role authenticated;
do $$begin
 if jsonb_array_length(public.core_list_organizations())<>0 then raise exception 'revoked membership visible';end if;
 begin perform public.core_list_sites(current_setting('core.test.org_a')::uuid);raise exception 'revoked membership allowed';exception when insufficient_privilege then null;end;
end$$;
reset role;
do $$begin
 if has_table_privilege('authenticated','vento_core.sites','SELECT') or has_table_privilege('authenticated','vento_core.memberships','UPDATE') or has_function_privilege('anon','public.core_list_organizations()','EXECUTE') then raise exception 'unexpected grants';end if;
end$$;
rollback;
