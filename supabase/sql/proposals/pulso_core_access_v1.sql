-- Vento Pulso | E02.2 | SQL candidate; NOT executed.
-- Only a new, explicitly authorized Pulso DEV database. Never Pass or Vento OS.
-- Generate the migration filename with the installed Supabase CLI before copying.
-- Source: Pass 9ab2a94bd5e6a9cd6932c7ad4d4af162c1e74490:
-- 20261116214112_pass_core_access.sql; 20261116234911_pass_admin_membership.sql;
-- 20261117024300_pass_site_configuration.sql; staff eligibility guard from
-- 20261119212130_pass_staff_access.sql. No customer profiles, points or test IDs.
-- Single organization's project, multiple sites, matching Pass's core shape.
-- Multi-organization SaaS isolation is not implied or implemented.
begin;

create schema pulso;
create schema pulso_private;
revoke all on schema pulso, pulso_private from public, anon, authenticated, service_role;
grant usage on schema pulso, pulso_private to authenticated;
-- Do not add these schemas to Data API exposed schemas.

create table pulso.sites (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (length(btrim(code)) between 2 and 32),
  name text not null check (length(btrim(name)) > 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  archived_at timestamptz,
  archived_by uuid,
  constraint sites_archive_state check (
    (archived_at is null and archived_by is null)
    or (archived_at is not null and archived_by is not null and not is_active)
  )
);
create table pulso.staff_global_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('owner','admin','support')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create table pulso.staff_site_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  site_id uuid not null references pulso.sites(id) on delete restrict,
  role text not null check (role in ('cashier','waiter','orders','delivery_manager','courier')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  primary key (user_id,site_id,role)
);
create index staff_site_roles_by_site_idx on pulso.staff_site_roles(site_id,role);
create index sites_archive_idx on pulso.sites(archived_at);

create table pulso.audit_events (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid references auth.users(id) on delete set null,
  site_id uuid references pulso.sites(id) on delete restrict,
  action text not null check(length(btrim(action)) > 0),
  resource_type text not null check(length(btrim(resource_type)) > 0),
  resource_id uuid,
  metadata jsonb not null default '{}'::jsonb check(jsonb_typeof(metadata) = 'object'),
  created_at timestamptz not null default now()
);
create index audit_events_site_created_idx on pulso.audit_events(site_id,created_at desc);

revoke all on all tables in schema pulso from public, anon, authenticated, service_role;
alter table pulso.sites enable row level security;
alter table pulso.staff_global_roles enable row level security;
alter table pulso.staff_site_roles enable row level security;
alter table pulso.audit_events enable row level security;

-- Private, self-only eligibility check. Auth schema is not readable by clients.
-- No caller-supplied user id or mutable user_metadata.
create function pulso_private.current_staff_identity_valid()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from auth.users u
    where u.id = (select auth.uid())
      and u.email is not null and u.email_confirmed_at is not null
      and (u.banned_until is null or u.banned_until <= now())
      and not coalesce(u.is_anonymous, false)
  );
$$;
revoke all on function pulso_private.current_staff_identity_valid() from public, anon, authenticated, service_role;
grant execute on function pulso_private.current_staff_identity_valid() to authenticated;

grant select on pulso.staff_global_roles,pulso.staff_site_roles,pulso.sites to authenticated;
create policy pulso_global_role_self_select on pulso.staff_global_roles
for select to authenticated
using (user_id = (select auth.uid()) and (select pulso_private.current_staff_identity_valid()));
create policy pulso_site_role_self_select on pulso.staff_site_roles
for select to authenticated
using (user_id = (select auth.uid()) and (select pulso_private.current_staff_identity_valid()));

-- Preserve Pass's SECURITY INVOKER membership and manager semantics.
create function public.pulso_admin_is_member()
returns boolean language sql stable security invoker set search_path = ''
as $$
  select coalesce((
    select r.is_active and r.role in ('owner','admin','support')
    from pulso.staff_global_roles r
    where r.user_id = (select auth.uid())
  ), false);
$$;
create function public.pulso_can_manage_sites()
returns boolean language sql stable security invoker set search_path = ''
as $$
  select exists (
    select 1 from pulso.staff_global_roles r
    where r.user_id = (select auth.uid()) and r.is_active and r.role in ('owner','admin')
  );
$$;
revoke all on function public.pulso_admin_is_member(),public.pulso_can_manage_sites() from public, anon, authenticated, service_role;
grant execute on function public.pulso_admin_is_member(),public.pulso_can_manage_sites() to authenticated;

-- Unlike Pass's public mobile catalog, Pulso is internal. No anonymous site access.
create policy pulso_sites_scoped_read on pulso.sites
for select to authenticated
using (
  archived_at is null and (
    (select public.pulso_can_manage_sites())
    or (is_active and exists (
      select 1 from pulso.staff_site_roles r
      where r.site_id = sites.id and r.user_id = (select auth.uid()) and r.is_active
    ))
  )
);

-- No grants for direct writes, no self-assignments, no seed accounts, no
-- automatic owner. Later named actions must enforce actor, scope, state,
-- last-owner protection, concurrency, session validity and audit.
notify pgrst, 'reload schema';
commit;
