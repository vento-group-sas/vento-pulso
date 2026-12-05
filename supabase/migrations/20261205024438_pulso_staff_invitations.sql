-- Adapted from Pass 1d3c84a326f8699522ead1a7cc76a89eed379ef2
-- access/actions.ts and invitations.ts. Unlike Pass, keep audit private and
-- serialize attempt reservation in SQL. No roles are assigned by invitation.
begin;
create table pulso.staff_invitations (
 id uuid primary key default gen_random_uuid(),
 actor_user_id uuid references auth.users(id) on delete set null,
 email text not null check (email=lower(btrim(email)) and length(email) between 3 and 320),
 status text not null default 'reserved' check(status in ('reserved','accepted_by_auth','existing_account','uncertain')),
 auth_user_id uuid,
 created_at timestamptz not null default now(),
 resolved_at timestamptz,
 check ((status='reserved')=(resolved_at is null)),
 check ((status='accepted_by_auth')=(auth_user_id is not null))
);
create index staff_invite_actor_time_idx on pulso.staff_invitations(actor_user_id,created_at desc);
create index staff_invite_email_time_idx on pulso.staff_invitations(email,created_at desc);
alter table pulso.staff_invitations enable row level security;
revoke all on pulso.staff_invitations from public,anon,authenticated,service_role;

create function pulso_private.assert_invitation_manager()
returns uuid language plpgsql stable security definer set search_path='' as $$
declare actor uuid:=auth.uid();
begin
 if actor is null or not pulso_private.current_staff_identity_valid()
  or not exists(select 1 from auth.sessions s where s.user_id=actor and s.id::text=auth.jwt()->>'session_id' and (s.not_after is null or s.not_after>now()))
  or not exists(select 1 from pulso.staff_global_roles r where r.user_id=actor and r.is_active and r.role in ('owner','admin'))
 then raise exception 'pulso_invite_denied' using errcode='42501'; end if;
 return actor;
end; $$;

create function pulso_private.reserve_staff_invitation(p_email text)
returns uuid language plpgsql volatile security definer set search_path='' as $$
declare actor uuid; address text:=lower(btrim(p_email)); attempt uuid;
begin
 -- Same global-role lock order as access mutations, then invitation lock.
 lock table pulso.staff_global_roles in share mode;
 actor:=pulso_private.assert_invitation_manager();
 if address is null or length(address)>320 or address !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'
 then raise exception 'pulso_invite_invalid' using errcode='22023'; end if;
 lock table pulso.staff_invitations in share row exclusive mode;
 if exists(select 1 from auth.users u where lower(u.email)=address)
 then raise exception 'pulso_invite_exists' using errcode='22023'; end if;
 if exists(select 1 from pulso.staff_invitations i where i.email=address)
 then raise exception 'pulso_invite_review' using errcode='22023'; end if;
 if (select count(*) from pulso.staff_invitations i where i.actor_user_id=actor and i.created_at>=now()-interval '1 hour')>=20
 or (select count(*) from pulso.staff_invitations i where i.created_at>=now()-interval '1 hour')>=40
 then raise exception 'pulso_invite_limit' using errcode='22023'; end if;
 insert into pulso.staff_invitations(actor_user_id,email) values(actor,address) returning id into attempt;
 insert into pulso.audit_events(actor_user_id,action,resource_type,resource_id)
 values(actor,'staff.invite.requested','staff_invitation',attempt);
 return attempt;
end; $$;

create function pulso_private.finish_staff_invitation(p_attempt uuid,p_status text,p_user uuid)
returns boolean language plpgsql volatile security definer set search_path='' as $$
declare attempt pulso.staff_invitations%rowtype;
begin
 -- Only the server secret client can execute this function. Never expose to staff.
 if p_status is null or p_status not in ('accepted_by_auth','existing_account','uncertain')
 or (p_status='accepted_by_auth') is distinct from (p_user is not null)
 then raise exception 'pulso_invite_invalid' using errcode='22023'; end if;
 select * into attempt from pulso.staff_invitations where id=p_attempt for update;
 if not found then return false;end if;
 if attempt.status<>'reserved' then
  return attempt.status=p_status and attempt.auth_user_id is not distinct from p_user;
 end if;
 if p_status='accepted_by_auth' and not exists(select 1 from auth.users u where u.id=p_user and lower(u.email)=attempt.email)
 then raise exception 'pulso_invite_identity_mismatch' using errcode='22023'; end if;
 update pulso.staff_invitations set status=p_status,auth_user_id=p_user,resolved_at=now() where id=p_attempt;
 insert into pulso.audit_events(actor_user_id,action,resource_type,resource_id,metadata)
 values(attempt.actor_user_id,'staff.invite.'||p_status,'staff_invitation',p_attempt,jsonb_build_object('auth_user_id',p_user));
 return true;
end; $$;

create function pulso_private.list_staff_invitations()
returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 perform pulso_private.assert_invitation_manager();
 return (select coalesce(jsonb_agg(to_jsonb(x) order by x.created_at desc),'[]'::jsonb) from (
  select i.id,i.email,i.created_at,
    case when u.email_confirmed_at is not null and lower(u.email)=i.email then 'confirmed'
    when i.status='accepted_by_auth' and (u.id is null or lower(u.email) is distinct from i.email) then 'uncertain'
    else i.status end as status
  from pulso.staff_invitations i
  left join auth.users u on u.id=i.auth_user_id
  order by i.created_at desc limit 100
 ) x);
end; $$;

create function public.pulso_reserve_staff_invitation(p_email text)
returns uuid language sql volatile security invoker set search_path='' as $$ select pulso_private.reserve_staff_invitation(p_email); $$;
create function public.pulso_finish_staff_invitation(p_attempt uuid,p_status text,p_user uuid)
returns boolean language sql volatile security invoker set search_path='' as $$ select pulso_private.finish_staff_invitation(p_attempt,p_status,p_user); $$;
create function public.pulso_list_staff_invitations()
returns jsonb language sql stable security invoker set search_path='' as $$ select pulso_private.list_staff_invitations(); $$;

revoke all on function pulso_private.assert_invitation_manager(),pulso_private.reserve_staff_invitation(text),pulso_private.finish_staff_invitation(uuid,text,uuid),pulso_private.list_staff_invitations(),public.pulso_reserve_staff_invitation(text),public.pulso_finish_staff_invitation(uuid,text,uuid),public.pulso_list_staff_invitations() from public,anon,authenticated,service_role;
grant execute on function pulso_private.reserve_staff_invitation(text),pulso_private.list_staff_invitations(),public.pulso_reserve_staff_invitation(text),public.pulso_list_staff_invitations() to authenticated;
grant usage on schema pulso_private to service_role;
grant execute on function pulso_private.finish_staff_invitation(uuid,text,uuid),public.pulso_finish_staff_invitation(uuid,text,uuid) to service_role;
notify pgrst,'reload schema';
commit;
