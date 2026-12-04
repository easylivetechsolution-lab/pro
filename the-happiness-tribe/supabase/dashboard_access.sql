-- Run after schema.sql to enable the protected Happiness Tribe dashboard.
-- Dashboard authorization is enforced in Postgres as well as in the UI.

create or replace function public.is_tribe_admin()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1
    from public.profiles p
    where p.auth_user_id = auth.uid()
      and p.role = 'admin'
  );
$$;

grant execute on function public.is_tribe_admin() to authenticated;

-- Public newsletter / join forms may create member records only. They must
-- never be able to assign themselves a staff role or link an auth account.
drop policy if exists "Anyone can subscribe profile" on public.profiles;
create policy "Public can add member profiles" on public.profiles
  for insert with check (role = 'member' and auth_user_id is null);

drop policy if exists "Profile owner can read own profile" on public.profiles;
create policy "Profile owner can read own profile" on public.profiles
  for select to authenticated using (auth_user_id = auth.uid());

drop policy if exists "Dashboard admins can manage profiles" on public.profiles;
create policy "Dashboard admins can manage profiles" on public.profiles
  for all to authenticated
  using (public.is_tribe_admin())
  with check (public.is_tribe_admin());

-- Protect contact and registration details while allowing administrators to
-- read and manage operational records through authenticated dashboard access.
drop policy if exists "Dashboard admins manage registrations" on public.registrations;
create policy "Dashboard admins manage registrations" on public.registrations
  for all to authenticated
  using (public.is_tribe_admin())
  with check (public.is_tribe_admin());

drop policy if exists "Dashboard admins manage guest applications" on public.guest_applications;
create policy "Dashboard admins manage guest applications" on public.guest_applications
  for all to authenticated
  using (public.is_tribe_admin())
  with check (public.is_tribe_admin());

drop policy if exists "Dashboard admins manage events" on public.events;
create policy "Dashboard admins manage events" on public.events
  for all to authenticated
  using (public.is_tribe_admin())
  with check (public.is_tribe_admin());

drop policy if exists "Dashboard admins manage team" on public.team_members;
create policy "Dashboard admins manage team" on public.team_members
  for all to authenticated
  using (public.is_tribe_admin())
  with check (public.is_tribe_admin());

drop policy if exists "Dashboard admins manage episodes" on public.episodes;
create policy "Dashboard admins manage episodes" on public.episodes
  for all to authenticated
  using (public.is_tribe_admin())
  with check (public.is_tribe_admin());

drop policy if exists "Dashboard admins manage sessions" on public.sunday_sessions;
create policy "Dashboard admins manage sessions" on public.sunday_sessions
  for all to authenticated
  using (public.is_tribe_admin())
  with check (public.is_tribe_admin());

drop policy if exists "Dashboard admins manage articles" on public.articles;
create policy "Dashboard admins manage articles" on public.articles
  for all to authenticated
  using (public.is_tribe_admin())
  with check (public.is_tribe_admin());

drop policy if exists "Dashboard admins manage resources" on public.resources;
create policy "Dashboard admins manage resources" on public.resources
  for all to authenticated
  using (public.is_tribe_admin())
  with check (public.is_tribe_admin());

drop policy if exists "Dashboard admins manage newsletters" on public.newsletters;
create policy "Dashboard admins manage newsletters" on public.newsletters
  for all to authenticated
  using (public.is_tribe_admin())
  with check (public.is_tribe_admin());
