-- E02.6: adapted Pass site management. Apply only through a new DEV migration.
begin;
alter table pulso.sites alter column is_active set default false,
 add column type text check(length(type)<=80),
 add column address text check(length(address)<=300),
 add column latitude numeric,
 add column longitude numeric,
 add column revision integer not null default 1 check(revision>0),
 add column creation_request_id uuid unique,
 add constraint sites_coordinates check ((latitude is null and longitude is null) or
 (latitude is not null and longitude is not null and latitude between -90 and 90 and longitude between -180 and 180));
create function pulso_private.require_site_manager() returns uuid language plpgsql stable security definer set search_path='' as $$
declare actor uuid := auth.uid();
begin
 if actor is null or not pulso_private.current_staff_identity_valid()
 or not exists(select 1 from auth.sessions where user_id=actor and id::text=auth.jwt()->>'session_id' and (not_after is null or not_after>now()))
 or not exists(select 1 from pulso.staff_global_roles where user_id=actor and is_active and role in ('owner','admin'))
 then raise exception 'site_denied' using errcode='42501'; end if;
 return actor;
end;$$;
create function pulso_private.list_sites() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 perform pulso_private.require_site_manager();
 return coalesce((select jsonb_agg(to_jsonb(s) order by s.name,s.id) from
 (select id,name,type,address,latitude,longitude,is_active,revision from pulso.sites where archived_at is null) s),'[]'::jsonb);
end;$$;
create function pulso_private.save_site_details(p_site uuid,p_expected_revision integer,p_request uuid,p_name text,p_type text,p_address text,p_latitude numeric,p_longitude numeric) returns uuid language plpgsql security definer set search_path='' as $$
declare actor uuid; previous pulso.sites%rowtype; saved pulso.sites%rowtype; new_id uuid;
begin
 lock table pulso.staff_global_roles in share row exclusive mode;
 actor := pulso_private.require_site_manager();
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
create function pulso_private.set_site_activation(p_site uuid,p_expected_revision integer,p_active boolean) returns uuid language plpgsql security definer set search_path='' as $$
declare actor uuid; previous pulso.sites%rowtype; saved pulso.sites%rowtype;
begin
 lock table pulso.staff_global_roles in share row exclusive mode;
 lock table pulso.staff_site_roles in share row exclusive mode;
 actor:=pulso_private.require_site_manager();
 if p_site is null or p_expected_revision is null or p_active is null then raise exception 'site_invalid' using errcode='22023'; end if;
 select * into previous from pulso.sites where id=p_site and archived_at is null for update;
 if not found or previous.revision is distinct from p_expected_revision then raise exception 'site_changed' using errcode='22023'; end if;
 if previous.is_active=p_active then return previous.id; end if;
 if not p_active and exists(select 1 from pulso.staff_site_roles where site_id=p_site and is_active) then raise exception 'site_active_assignments' using errcode='22023'; end if;
 update pulso.sites set is_active=p_active,revision=revision+1 where id=p_site returning * into saved;
 insert into pulso.audit_events(actor_user_id,site_id,action,resource_type,resource_id,metadata)
 values(actor,saved.id,case when p_active then 'site.activated' else 'site.deactivated' end,'site',saved.id,jsonb_build_object('before',to_jsonb(previous)-'creation_request_id','after',to_jsonb(saved)-'creation_request_id'));
 return saved.id;
end;$$;
create function public.pulso_list_sites() returns jsonb language sql stable security invoker set search_path='' as $$ select pulso_private.list_sites(); $$;
create function public.pulso_save_site_details(p_site uuid,p_expected_revision integer,p_request uuid,p_name text,p_type text,p_address text,p_latitude numeric,p_longitude numeric) returns uuid language sql security invoker set search_path='' as $$ select pulso_private.save_site_details(p_site,p_expected_revision,p_request,p_name,p_type,p_address,p_latitude,p_longitude); $$;
create function public.pulso_set_site_activation(p_site uuid,p_expected_revision integer,p_active boolean) returns uuid language sql security invoker set search_path='' as $$ select pulso_private.set_site_activation(p_site,p_expected_revision,p_active); $$;
revoke all on function pulso_private.require_site_manager() from public,anon,authenticated,service_role;
revoke all on function pulso_private.list_sites(),public.pulso_list_sites(),pulso_private.save_site_details(uuid,integer,uuid,text,text,text,numeric,numeric),public.pulso_save_site_details(uuid,integer,uuid,text,text,text,numeric,numeric),pulso_private.set_site_activation(uuid,integer,boolean),public.pulso_set_site_activation(uuid,integer,boolean) from public,anon,authenticated,service_role;
grant execute on function pulso_private.list_sites(),public.pulso_list_sites(),pulso_private.save_site_details(uuid,integer,uuid,text,text,text,numeric,numeric),public.pulso_save_site_details(uuid,integer,uuid,text,text,text,numeric,numeric),pulso_private.set_site_activation(uuid,integer,boolean),public.pulso_set_site_activation(uuid,integer,boolean) to authenticated;
notify pgrst,'reload schema';
commit;
