-- E02.4. Adapted from Pass effective access guards (blob 5ace65c8dbf53b3eb5eec370bf501bf03f12438a).
-- Temporary base owner/admin capability rules; custom role engine not installed.
-- Only existing confirmed accounts can be assigned. No Auth account creation.
-- Existing user-ID toggle requires expected state; email assignment is explicit.
-- Keep both schemas unexposed and public wrapper SECURITY INVOKER.
begin;
CREATE OR REPLACE FUNCTION pulso_private.save_staff_access(p_user uuid, p_email text, p_site uuid, p_role text, p_active boolean, p_expected_active boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare actor uuid:=auth.uid(); actor_role text; target uuid; previous jsonb; changed jsonb; target_role text;
begin
 if actor is null then raise exception 'pulso_access_manager_required' using errcode='42501';end if;
 lock table pulso.staff_global_roles in share row exclusive mode;
 lock table pulso.staff_site_roles in share row exclusive mode;
 select role into actor_role from pulso.staff_global_roles where user_id=actor and is_active;
 if not pulso_private.current_staff_identity_valid() or not exists(select 1 from auth.sessions s where s.user_id=actor and s.id::text=auth.jwt()->>'session_id') or coalesce(actor_role,'') not in ('owner','admin') then raise exception 'pulso_access_manager_required' using errcode='42501';end if;
 if p_active is null or p_role is null or (p_user is null)= (nullif(btrim(p_email),'') is null) then
  raise exception 'pulso_access_invalid_input' using errcode='22023';end if;
 if p_site is null then
  if actor_role<>'owner' then raise exception 'pulso_access_owner_required' using errcode='42501';end if;
  if p_role not in ('owner','admin','support') then raise exception 'pulso_access_invalid_role' using errcode='22023';end if;
 else
  if p_role not in ('orders','cashier','waiter','delivery_manager','courier') then raise exception 'pulso_access_invalid_role' using errcode='22023';end if;
  if not exists(select 1 from pulso.sites s where s.id=p_site and ((s.is_active and s.archived_at is null) or not p_active)) then raise exception 'pulso_access_invalid_site' using errcode='22023';end if;
 end if;
 if p_user is not null then
  select id into target from auth.users where id=p_user and (not p_active or (email is not null and email_confirmed_at is not null and not coalesce(is_anonymous,false) and (banned_until is null or banned_until<=now())));
 else
  if length(btrim(p_email))>320 or not p_active then raise exception 'pulso_access_invalid_input' using errcode='22023';end if;
  select id into target from auth.users where lower(email)=lower(btrim(p_email)) and email_confirmed_at is not null and not coalesce(is_anonymous,false) and (banned_until is null or banned_until<=now());
 end if;
 if (p_user is not null and p_expected_active is null) or (p_user is null and p_expected_active is not null) then raise exception 'pulso_access_invalid_input' using errcode='22023'; end if;
 if target is null then raise exception 'pulso_access_account_unavailable' using errcode='22023';end if;
 if target=actor then raise exception 'pulso_access_no_self_change' using errcode='42501';end if;
 select role into target_role from pulso.staff_global_roles where user_id=target ;
 if actor_role='admin' and target_role in ('owner','admin') then raise exception 'pulso_access_owner_required' using errcode='42501';end if;
 if p_site is null then
  select to_jsonb(r) into previous from pulso.staff_global_roles r where r.user_id=target;
  if p_user is not null and (previous is null or previous->>'role'<>p_role or (previous->>'is_active')::boolean is distinct from p_expected_active) then raise exception 'pulso_access_assignment_changed' using errcode='22023';end if;
  if previous->>'role'='owner' and (previous->>'is_active')::boolean and (not p_active or p_role<>'owner') and not exists (
    select 1 from pulso.staff_global_roles r join auth.users u on u.id=r.user_id
    where r.user_id<>target and r.role='owner' and r.is_active and u.email is not null
      and u.email_confirmed_at is not null and not coalesce(u.is_anonymous,false)
      and (u.banned_until is null or u.banned_until<=now())
  ) then raise exception 'pulso_access_last_owner' using errcode='42501';end if;
  if p_active then
   insert into pulso.staff_global_roles as r(user_id,role,is_active) values(target,p_role,true)
   on conflict(user_id) do update set role=excluded.role,is_active=true
   where (r.role,r.is_active) is distinct from (excluded.role,true);
  else
   update pulso.staff_global_roles set is_active=false where user_id=target and role=p_role and is_active;
  end if;
  select to_jsonb(r) into changed from pulso.staff_global_roles r where r.user_id=target;
 else
  select to_jsonb(r) into previous from pulso.staff_site_roles r where r.user_id=target and r.site_id=p_site and r.role=p_role;
  if p_user is not null and (previous is null or (previous->>'is_active')::boolean is distinct from p_expected_active) then raise exception 'pulso_access_assignment_changed' using errcode='22023';end if;
  if p_active then
   insert into pulso.staff_site_roles as r(user_id,site_id,role,is_active) values(target,p_site,p_role,true)
   on conflict(user_id,site_id,role) do update set is_active=true where not r.is_active;
  else
   update pulso.staff_site_roles set is_active=false where user_id=target and site_id=p_site and role=p_role and is_active;
  end if;
  select to_jsonb(r) into changed from pulso.staff_site_roles r where r.user_id=target and r.site_id=p_site and r.role=p_role;
 end if;
 if previous is distinct from changed then
  insert into pulso.audit_events(actor_user_id,site_id,action,resource_type,resource_id,metadata)
  values(actor,p_site,'staff.access.changed','staff_access',target,jsonb_build_object('before',previous,'after',changed));
 end if;
 return changed;
end;$function$;

create function public.pulso_save_staff_access(p_user uuid,p_email text,p_site uuid,p_role text,p_active boolean,p_expected_active boolean)
returns jsonb language sql volatile security invoker set search_path='' as $$
 select pulso_private.save_staff_access(p_user,p_email,p_site,p_role,p_active,p_expected_active);
$$;
revoke all on function pulso_private.save_staff_access(uuid,text,uuid,text,boolean,boolean), public.pulso_save_staff_access(uuid,text,uuid,text,boolean,boolean) from public,anon,authenticated,service_role;
grant execute on function pulso_private.save_staff_access(uuid,text,uuid,text,boolean,boolean), public.pulso_save_staff_access(uuid,text,uuid,text,boolean,boolean) to authenticated;
create or replace function pulso_private.list_staff_access()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare actor_role text;
begin
 select role into actor_role from pulso.staff_global_roles where user_id=auth.uid() and is_active;
 if auth.uid() is null or not pulso_private.current_staff_identity_valid() or coalesce(actor_role,'') not in ('owner','admin') then
  raise exception 'pulso_access_manager_required' using errcode='42501';
 end if;
 return jsonb_build_object(
  'actor_role',actor_role,
  'can_assign',true,
  'can_revoke',true,
  'can_manage_global',actor_role='owner',
  'sites',coalesce((select jsonb_agg(jsonb_build_object('id',s.id,'name',s.name,'active',s.is_active and s.archived_at is null) order by s.name,s.id) from pulso.sites s),'[]'::jsonb),
  'assignments',coalesce((select jsonb_agg(to_jsonb(a) order by a.email nulls last,a.site_id nulls first,a.role,a.user_id) from (
   select r.user_id,u.email,null::uuid site_id,r.role,r.is_active from pulso.staff_global_roles r join auth.users u on u.id=r.user_id
   union all
   select r.user_id,u.email,r.site_id,r.role,r.is_active from pulso.staff_site_roles r join auth.users u on u.id=r.user_id
  ) a),'[]'::jsonb)
 );
end;$$;



-- Preserve and reassert listing ACL after replace.
revoke all on function pulso_private.list_staff_access(),public.pulso_list_staff_access() from public,anon,authenticated,service_role;
grant execute on function pulso_private.list_staff_access(),public.pulso_list_staff_access() to authenticated;
notify pgrst,'reload schema';
commit;
