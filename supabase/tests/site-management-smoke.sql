-- Run only against isolated test DB with fixture auth users and sessions.
-- The harness must supply an owner and an authenticated session via claims.
begin;
set local role authenticated;
do $$
declare s uuid; request uuid:=gen_random_uuid(); result jsonb;
begin
 s:=public.pulso_save_site_details(null,null,request,'Fixture site','Cafe',null,4,-74);
 if public.pulso_save_site_details(null,null,request,'Fixture site','Cafe',null,4,-74) <> s then raise exception 'duplicate'; end if;
 result:=public.pulso_list_sites();
 if not exists(select 1 from jsonb_array_elements(result) x where x->>'id'=s::text and x->>'is_active'='false' and x->>'revision'='1' and not x?'code' and not x?'creation_request_id') then raise exception 'invalid projection'; end if;
 perform public.pulso_save_site_details(s,1,null,'Fixture edited',null,null,null,null);
 begin perform public.pulso_set_site_activation(s,1,true); raise exception 'stale revision accepted'; exception when invalid_parameter_value then null; end;
 perform public.pulso_set_site_activation(s,2,true);
 perform public.pulso_set_site_activation(s,3,false);
 begin perform public.pulso_save_site_details(null,null,gen_random_uuid(),'Invalid',null,null,4,null); raise exception 'invalid coordinates accepted'; exception when invalid_parameter_value then null; end;
end $$;
rollback;
