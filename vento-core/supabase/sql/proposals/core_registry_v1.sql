-- Vento Core standalone database only. Never apply to Pulso, Pass or Shell.
-- Adapted from Shell AUTH-DB-036 and Pulso site management.
begin;
create schema vento_core;
create schema core_private;
revoke all on schema vento_core,core_private from public,anon,authenticated,service_role;
grant usage on schema core_private to authenticated,service_role;

create table vento_core.organizations(
 id uuid primary key default gen_random_uuid(),
 name text not null check(length(btrim(name)) between 1 and 120),
 provisioning_request uuid not null unique,
 initial_owner_id uuid not null,
 created_at timestamptz not null default now()
);
create table vento_core.memberships(
 organization_id uuid not null references vento_core.organizations(id) on delete restrict,
 user_id uuid not null references auth.users(id) on delete restrict,
 role text not null check(role in ('owner','admin','viewer')),
 active boolean not null default true,
 primary key(organization_id,user_id)
);
create table vento_core.sites(
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null references vento_core.organizations(id) on delete restrict,
 name text not null check(length(btrim(name)) between 1 and 120),
 type text check(length(type)<=80),
 address text check(length(address)<=300),
 latitude numeric,longitude numeric,
 revision integer not null default 1 check(revision>0),
 creation_request uuid not null,
 created_at timestamptz not null default now(),
 unique(organization_id,creation_request),
 check((latitude is null and longitude is null) or
 (latitude is not null and longitude is not null and latitude between -90 and 90 and longitude between -180 and 180))
);
create table vento_core.audit_events(
 id uuid primary key default gen_random_uuid(),
 organization_id uuid not null references vento_core.organizations(id) on delete restrict,
 actor_user_id uuid,
 action text not null,
 resource_id uuid not null,
 metadata jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now()
);
alter table vento_core.organizations enable row level security;
alter table vento_core.memberships enable row level security;
alter table vento_core.sites enable row level security;
alter table vento_core.audit_events enable row level security;
revoke all on all tables in schema vento_core from public,anon,authenticated,service_role;

-- Private eligibility and tenant scope; never trust user_metadata or supplied actor IDs.
create function core_private.require_member(p_org uuid,p_owner boolean) returns uuid
language plpgsql stable security definer set search_path='' as $$
declare actor uuid:=auth.uid();
begin
 if actor is null or not exists(select 1 from auth.users where id=actor and email_confirmed_at is not null and email is not null and not coalesce(is_anonymous,false) and (banned_until is null or banned_until<=now()))
 or not exists(select 1 from auth.sessions where user_id=actor and id::text=auth.jwt()->>'session_id' and (not_after is null or not_after>now()))
 or not exists(select 1 from vento_core.memberships where organization_id=p_org and user_id=actor and active and (not p_owner or role='owner'))
 then raise exception 'core_denied' using errcode='42501'; end if;
 return actor;
end $$;
-- Explicit operator provisioning; never accessible to a normal authenticated account.
create function core_private.provision_organization(p_request uuid,p_name text,p_owner uuid) returns uuid
language plpgsql security definer set search_path='' as $$
declare org vento_core.organizations%rowtype;
begin
 p_name:=btrim(p_name);
 if p_request is null or p_name is null or length(p_name) not between 1 and 120 or not exists(select 1 from auth.users where id=p_owner and email is not null and email_confirmed_at is not null and not coalesce(is_anonymous,false) and (banned_until is null or banned_until<=now())) then raise exception 'core_invalid' using errcode='22023';end if;
 lock table vento_core.organizations in share row exclusive mode;
 select * into org from vento_core.organizations where provisioning_request=p_request;
 if found then
  if org.name=p_name and org.initial_owner_id=p_owner then return org.id;end if;
  raise exception 'core_conflict' using errcode='22023';
 end if;
 insert into vento_core.organizations(name,provisioning_request,initial_owner_id) values(p_name,p_request,p_owner) returning * into org;
 insert into vento_core.memberships(organization_id,user_id,role) values(org.id,p_owner,'owner');
 insert into vento_core.audit_events(organization_id,action,resource_id,metadata) values(org.id,'organization.provisioned',org.id,jsonb_build_object('initial_owner_id',p_owner));
 return org.id;
end $$;
create function core_private.list_organizations() returns jsonb
language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('id',o.id,'name',o.name,'role',m.role) order by o.name,o.id),'[]'::jsonb)
 from vento_core.organizations o join vento_core.memberships m on m.organization_id=o.id
 where m.user_id=auth.uid() and m.active
 and exists(select 1 from auth.users where id=auth.uid() and email is not null and email_confirmed_at is not null and not coalesce(is_anonymous,false) and (banned_until is null or banned_until<=now()))
 and exists(select 1 from auth.sessions where user_id=auth.uid() and id::text=auth.jwt()->>'session_id' and (not_after is null or not_after>now()));
$$;
create function core_private.list_sites(p_org uuid) returns jsonb
language plpgsql stable security definer set search_path='' as $$
begin
 perform core_private.require_member(p_org,false);
 return coalesce((select jsonb_agg(to_jsonb(s) order by s.name,s.id) from
 (select id,organization_id,name,type,address,latitude,longitude,revision from vento_core.sites where organization_id=p_org) s),'[]'::jsonb);
end $$;
create function core_private.save_site(p_org uuid,p_site uuid,p_revision integer,p_request uuid,p_name text,p_type text,p_address text,p_latitude numeric,p_longitude numeric) returns uuid
language plpgsql security definer set search_path='' as $$
declare actor uuid; old_site vento_core.sites%rowtype; saved vento_core.sites%rowtype;
begin
 -- Serialize owner changes and writes within the organization, not across all tenants.
 perform 1 from vento_core.organizations where id=p_org for update;
 actor:=core_private.require_member(p_org,true);
 p_name:=btrim(p_name);p_type:=nullif(btrim(p_type),'');p_address:=nullif(btrim(p_address),'');
 if p_name is null or length(p_name) not between 1 and 120 or length(p_type)>80 or length(p_address)>300 or (p_latitude is null)<>(p_longitude is null) or p_latitude not between -90 and 90 or p_longitude not between -180 and 180 then raise exception 'core_invalid' using errcode='22023'; end if;
 if p_site is null then
  if p_request is null or p_revision is not null then raise exception 'core_invalid' using errcode='22023';end if;
  select * into old_site from vento_core.sites where organization_id=p_org and creation_request=p_request;
  if found then
   if old_site.revision=1 and row(old_site.name,old_site.type,old_site.address,old_site.latitude,old_site.longitude) is not distinct from row(p_name,p_type,p_address,p_latitude,p_longitude) then return old_site.id;end if;
   raise exception 'core_conflict' using errcode='22023';
  end if;
  insert into vento_core.sites(organization_id,creation_request,name,type,address,latitude,longitude) values(p_org,p_request,p_name,p_type,p_address,p_latitude,p_longitude) returning * into saved;
 else
  if p_request is not null or p_revision is null then raise exception 'core_invalid' using errcode='22023';end if;
  select * into old_site from vento_core.sites where organization_id=p_org and id=p_site for update;
  if not found or old_site.revision is distinct from p_revision then raise exception 'core_conflict' using errcode='22023';end if;
  if row(old_site.name,old_site.type,old_site.address,old_site.latitude,old_site.longitude) is not distinct from row(p_name,p_type,p_address,p_latitude,p_longitude) then return old_site.id;end if;
  update vento_core.sites set name=p_name,type=p_type,address=p_address,latitude=p_latitude,longitude=p_longitude,revision=revision+1 where organization_id=p_org and id=p_site returning * into saved;
 end if;
 insert into vento_core.audit_events(organization_id,actor_user_id,action,resource_id,metadata) values(p_org,actor,case when p_site is null then 'site.created' else 'site.updated' end,saved.id,jsonb_build_object('before',case when p_site is null then null else to_jsonb(old_site)-'creation_request' end,'after',to_jsonb(saved)-'creation_request'));
 return saved.id;
end $$;
create function public.core_provision_organization(p_request uuid,p_name text,p_owner uuid) returns uuid language sql security invoker set search_path='' as $$select core_private.provision_organization(p_request,p_name,p_owner)$$;
create function public.core_list_organizations() returns jsonb language sql stable security invoker set search_path='' as $$select core_private.list_organizations()$$;
create function public.core_list_sites(p_org uuid) returns jsonb language sql stable security invoker set search_path='' as $$select core_private.list_sites(p_org)$$;
create function public.core_save_site(p_org uuid,p_site uuid,p_revision integer,p_request uuid,p_name text,p_type text,p_address text,p_latitude numeric,p_longitude numeric) returns uuid language sql security invoker set search_path='' as $$select core_private.save_site(p_org,p_site,p_revision,p_request,p_name,p_type,p_address,p_latitude,p_longitude)$$;
revoke all on all functions in schema core_private from public,anon,authenticated,service_role;
revoke all on function public.core_provision_organization(uuid,text,uuid),public.core_list_organizations(),public.core_list_sites(uuid),public.core_save_site(uuid,uuid,integer,uuid,text,text,text,numeric,numeric) from public,anon,authenticated,service_role;
grant execute on function core_private.provision_organization(uuid,text,uuid),public.core_provision_organization(uuid,text,uuid) to service_role;
grant execute on function core_private.list_organizations(),core_private.list_sites(uuid),core_private.save_site(uuid,uuid,integer,uuid,text,text,text,numeric,numeric),public.core_list_organizations(),public.core_list_sites(uuid),public.core_save_site(uuid,uuid,integer,uuid,text,text,text,numeric,numeric) to authenticated;
notify pgrst,'reload schema';
commit;
