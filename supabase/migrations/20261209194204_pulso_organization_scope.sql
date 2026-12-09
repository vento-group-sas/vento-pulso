-- E02.7: local organization identity, Core-ready authority boundary.
-- Proposal only; no Core connection, remote credentials, or multi-tenant authorization.
begin;
create table pulso.organization_scope (
 singleton boolean primary key default true check(singleton),
 organization_id uuid not null unique default gen_random_uuid(),
 core_organization_id uuid unique,
 site_identity_authority text not null default 'local' check(site_identity_authority in ('local','core')),
 check(site_identity_authority <> 'core' or core_organization_id is not null)
);
insert into pulso.organization_scope(singleton) values(true);
alter table pulso.organization_scope enable row level security;
revoke all on pulso.organization_scope from public,anon,authenticated,service_role;
-- Existing local IDs and all references remain unchanged. Mappings are private,
-- not user-editable or evidence of authorization; a verified connector is future work.
create table pulso.core_site_links (
 site_id uuid primary key references pulso.sites(id) on delete restrict,
 core_organization_id uuid not null references pulso.organization_scope(core_organization_id) on delete restrict,
 core_site_id uuid not null,
 linked_at timestamptz not null default now(),
 unique(core_organization_id,core_site_id)
);
alter table pulso.core_site_links enable row level security;
revoke all on pulso.core_site_links from public,anon,authenticated,service_role;
create function pulso_private.can_manage_site_identity() returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select 1 from pulso.organization_scope where singleton and site_identity_authority='local')
 and pulso_private.current_staff_identity_valid()
 and exists(select 1 from auth.sessions where user_id=auth.uid() and id::text=auth.jwt()->>'session_id' and (not_after is null or not_after>now()))
 and exists(select 1 from pulso.staff_global_roles where user_id=auth.uid() and is_active and role='owner');
$$;
create function public.pulso_can_manage_site_identity() returns boolean
language sql stable security invoker set search_path='' as $$ select pulso_private.can_manage_site_identity(); $$;
revoke all on function pulso_private.can_manage_site_identity(),public.pulso_can_manage_site_identity() from public,anon,authenticated,service_role;
grant execute on function pulso_private.can_manage_site_identity(),public.pulso_can_manage_site_identity() to authenticated;
create or replace function pulso_private.save_site_details(p_site uuid,p_expected_revision integer,p_request uuid,p_name text,p_type text,p_address text,p_latitude numeric,p_longitude numeric) returns uuid language plpgsql security definer set search_path='' as $$
declare actor uuid; previous pulso.sites%rowtype; saved pulso.sites%rowtype; new_id uuid;
begin
 lock table pulso.staff_global_roles in share row exclusive mode;
 actor := pulso_private.require_site_manager();
 perform 1 from pulso.organization_scope where singleton for share;
 if not pulso_private.can_manage_site_identity() then raise exception 'site_identity_readonly' using errcode='42501'; end if;
 p_name := btrim(p_name); p_type := nullif(btrim(p_type),''); p_address := nullif(btrim(p_address),'');
 if p_name is null or length(p_name) not between 1 and 120 or length(p_type)>80 or length(p_address)>300
 or (p_latitude is null)<>(p_longitude is null) or p_latitude not between -90 and 90 or p_longitude not between -180 and 180
 then raise exception 'site_invalid' using errcode='22023'; end if;
 if p_site is null then
  if p_request is null or p_expected_revision is not null then raise exception 'site_invalid' using errcode='22023'; end if;
  select * into previous from pulso.sites where creation_request_id=p_request;
  if found then
   if previous.archived_at is null and previous.revision=1 and row(previous.name,previous.type,previous.address,previous.latitude,previous.longitude) is not distinct from row(p_name,p_type,p_address,p_latitude,p_longitude) then return previous.id; end if;
   raise exception 'site_changed' using errcode='22023';
  end if;
  new_id:=gen_random_uuid();
  insert into pulso.sites(id,code,name,type,address,latitude,longitude,is_active,creation_request_id)
  values(new_id,'site_'||substr(replace(new_id::text,'-',''),1,27),p_name,p_type,p_address,p_latitude,p_longitude,false,p_request) returning * into saved;
 else
  if p_request is not null or p_expected_revision is null then raise exception 'site_invalid' using errcode='22023'; end if;
  select * into previous from pulso.sites where id=p_site and archived_at is null for update;
  if not found or previous.revision is distinct from p_expected_revision then raise exception 'site_changed' using errcode='22023'; end if;
  if row(previous.name,previous.type,previous.address,previous.latitude,previous.longitude) is not distinct from row(p_name,p_type,p_address,p_latitude,p_longitude) then return previous.id; end if;
  update pulso.sites set name=p_name,type=p_type,address=p_address,latitude=p_latitude,longitude=p_longitude,revision=revision+1 where id=p_site returning * into saved;
 end if;
 insert into pulso.audit_events(actor_user_id,site_id,action,resource_type,resource_id,metadata)
 values(actor,saved.id,case when p_site is null then 'site.created' else 'site.updated' end,'site',saved.id,
 jsonb_build_object('before',case when p_site is null then null else to_jsonb(previous)-'creation_request_id' end,'after',to_jsonb(saved)-'creation_request_id'));
 return saved.id;
end;$$;

notify pgrst,'reload schema';
commit;

