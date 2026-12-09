-- E02.6: adapted Pass site management; local base roles until capability engine.
begin;
alter table pulso.sites add column address text not null default '', add column city text not null default '', add column revision integer not null default 1 check(revision>0);
create function pulso_private.list_sites() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not public.pulso_can_manage_sites() or not exists(select 1 from auth.sessions where user_id=auth.uid() and id::text=auth.jwt()->>'session_id') then raise exception 'site_denied' using errcode='42501'; end if;
 return coalesce((select jsonb_agg(to_jsonb(s) order by s.name,s.id) from pulso.sites s where archived_at is null),'[]'::jsonb);
end;$$;
create function pulso_private.save_site(p_id uuid,p_revision integer,p_code text,p_name text,p_address text,p_city text,p_active boolean) returns uuid language plpgsql security definer set search_path='' as $$
declare old_site pulso.sites%rowtype; new_site pulso.sites%rowtype;
begin
 lock table pulso.staff_global_roles in share row exclusive mode;
 lock table pulso.staff_site_roles in share row exclusive mode;
 if not public.pulso_can_manage_sites() or not exists(select 1 from auth.sessions where user_id=auth.uid() and id::text=auth.jwt()->>'session_id') then raise exception 'site_denied' using errcode='42501'; end if;
 if p_code is null or p_code !~ '^[A-Z0-9_-]{2,32}$' or p_name is null or length(btrim(p_name)) not between 1 and 120 or p_address is null or length(p_address)>250 or p_city is null or length(p_city)>120 or p_active is null then raise exception 'site_invalid' using errcode='22023'; end if;
 if p_id is null then
  if p_revision is not null or p_active then raise exception 'site_invalid' using errcode='22023'; end if;
  insert into pulso.sites(code,name,address,city,is_active) values(p_code,btrim(p_name),btrim(p_address),btrim(p_city),false) returning * into new_site;
 else
  select * into old_site from pulso.sites where id=p_id and archived_at is null for update;
  if not found or old_site.revision is distinct from p_revision then raise exception 'site_changed' using errcode='22023'; end if;
  if old_site.code<>p_code then raise exception 'site_code_immutable' using errcode='22023'; end if;
  if not p_active and exists(select 1 from pulso.staff_site_roles where site_id=p_id and is_active) then raise exception 'site_active_assignments' using errcode='22023'; end if;
  update pulso.sites set name=btrim(p_name),address=btrim(p_address),city=btrim(p_city),is_active=p_active,revision=revision+1 where id=p_id returning * into new_site;
 end if;
 insert into pulso.audit_events(actor_user_id,site_id,action,resource_type,resource_id,metadata) values(auth.uid(),new_site.id,'site.saved','site',new_site.id,jsonb_build_object('before',case when p_id is null then null else to_jsonb(old_site) end,'after',to_jsonb(new_site)));
 return new_site.id;
end;$$;
create function public.pulso_list_sites() returns jsonb language sql stable security invoker set search_path='' as $$ select pulso_private.list_sites(); $$;
create function public.pulso_save_site(p_id uuid,p_revision integer,p_code text,p_name text,p_address text,p_city text,p_active boolean) returns uuid language sql security invoker set search_path='' as $$ select pulso_private.save_site(p_id,p_revision,p_code,p_name,p_address,p_city,p_active); $$;
revoke all on function pulso_private.list_sites(),public.pulso_list_sites(),pulso_private.save_site(uuid,integer,text,text,text,text,boolean),public.pulso_save_site(uuid,integer,text,text,text,text,boolean) from public,anon,authenticated,service_role;
grant execute on function pulso_private.list_sites(),public.pulso_list_sites(),pulso_private.save_site(uuid,integer,text,text,text,text,boolean),public.pulso_save_site(uuid,integer,text,text,text,text,boolean) to authenticated;
notify pgrst,'reload schema';
commit;
