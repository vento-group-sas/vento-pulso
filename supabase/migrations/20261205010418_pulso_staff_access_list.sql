-- Read-only access console, adapted from Pass 1d3c84a326f8699522ead1a7cc76a89eed379ef2.
-- Source: 20261119212130_pass_staff_access.sql, blob e9b4df03a74dcef901d9bcd3b7fbd3c983caea9c.
-- Only verified local owner/admin may read role assignments and associated email.
-- Private definer required for cross-user assignments and Auth email; exposed wrapper is invoker.
-- No invitations, role mutations or account creation here.
begin;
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
  'sites',coalesce((select jsonb_agg(jsonb_build_object('id',s.id,'name',s.name,'active',s.is_active and s.archived_at is null) order by s.name,s.id) from pulso.sites s),'[]'::jsonb),
  'assignments',coalesce((select jsonb_agg(to_jsonb(a) order by a.email nulls last,a.site_id nulls first,a.role,a.user_id) from (
   select r.user_id,u.email,null::uuid site_id,r.role,r.is_active from pulso.staff_global_roles r join auth.users u on u.id=r.user_id
   union all
   select r.user_id,u.email,r.site_id,r.role,r.is_active from pulso.staff_site_roles r join auth.users u on u.id=r.user_id
  ) a),'[]'::jsonb)
 );
end;$$;


create function public.pulso_list_staff_access()
returns jsonb language sql stable security invoker set search_path='' as $$
 select pulso_private.list_staff_access();
$$;
revoke all on function pulso_private.list_staff_access(), public.pulso_list_staff_access() from public,anon,authenticated,service_role;
grant execute on function pulso_private.list_staff_access(), public.pulso_list_staff_access() to authenticated;
notify pgrst, 'reload schema';
commit;
