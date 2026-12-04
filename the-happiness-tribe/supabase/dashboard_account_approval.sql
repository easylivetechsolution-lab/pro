alter table public.profiles
  add column if not exists dashboard_access_status text not null default 'not_requested';

alter table public.profiles
  drop constraint if exists profiles_dashboard_access_status_check;
alter table public.profiles
  add constraint profiles_dashboard_access_status_check
  check (dashboard_access_status in ('not_requested', 'pending', 'approved', 'denied'));

update public.profiles
set dashboard_access_status = case
  when auth_user_id is null then 'not_requested'
  when role = 'admin' then 'approved'
  else 'pending'
end
where dashboard_access_status = 'not_requested';

create or replace function public.handle_new_tribe_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text;
begin
  v_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    split_part(new.email, '@', 1)
  );
  insert into public.profiles (
    auth_user_id, full_name, email, role, dashboard_access_status, newsletter_subscribed
  )
  values (new.id, left(v_name, 100), lower(new.email), 'member', 'pending', false)
  on conflict (email) do update
    set auth_user_id = excluded.auth_user_id,
        dashboard_access_status = 'pending',
        full_name = case when profiles.full_name = '' then excluded.full_name else profiles.full_name end
    where profiles.auth_user_id is null;
  return new;
end;
$$;

drop policy if exists "Profile owner can update own profile" on public.profiles;
revoke all on function public.handle_new_tribe_auth_user() from public, anon, authenticated;
