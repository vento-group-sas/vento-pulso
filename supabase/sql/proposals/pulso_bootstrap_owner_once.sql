-- Manual one-time DEV bootstrap, NOT a migration or a public RPC.
-- Run only in the new, verified Pulso DEV project AFTER the core access
-- migration and metadata assertions pass. Never in Pass or Vento OS.
-- Create the account through Supabase Auth first, with confirmed email.
-- Replace the placeholder below locally with the Auth user's UUID.
-- Do not commit a filled-in copy or include a password in SQL.
begin;
do $bootstrap$
declare
  target uuid := 'REPLACE_WITH_AUTH_USER_UUID';
begin
  -- No app clients may run this as authenticated or anon.
  if current_user <> 'postgres' then
    raise exception 'Bootstrap requires the database administrator';
  end if;
  lock table pulso.staff_global_roles in share row exclusive mode;
  -- Strictly first install only, not a recovery mechanism or reassignment.
  if exists (select 1 from pulso.staff_global_roles) then
    raise exception 'Bootstrap refused: global roles already exist';
  end if;
  perform 1 from auth.users u
  where u.id = target
    and u.email is not null
    and u.email_confirmed_at is not null
    and (u.banned_until is null or u.banned_until <= now())
    and not coalesce(u.is_anonymous, false)
  for update;
  if not found then
    raise exception 'Bootstrap refused: target is not an eligible Auth account';
  end if;
  insert into pulso.staff_global_roles(user_id, role, is_active)
  values (target, 'owner', true);
  insert into pulso.audit_events(actor_user_id, action, resource_type, resource_id, metadata)
  values (null, 'staff.owner.bootstrap', 'staff_global_role', target,
    jsonb_build_object('role', 'owner', 'method', 'database_administrator', 'initial_install', true));
end;
$bootstrap$;
commit;
