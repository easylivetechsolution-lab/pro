-- Give each Supabase Auth account a member profile. Existing admins can promote
-- approved profiles from CRM & Contacts; new accounts do not receive admin access.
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
  insert into public.profiles (auth_user_id, full_name, email, role, newsletter_subscribed)
  values (new.id, left(v_name, 100), lower(new.email), 'member', false)
  on conflict (email) do update
    set auth_user_id = excluded.auth_user_id,
        full_name = case when profiles.full_name = '' then excluded.full_name else profiles.full_name end
    where profiles.auth_user_id is null;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_tribe_profile on auth.users;
create trigger on_auth_user_created_tribe_profile
  after insert on auth.users
  for each row execute function public.handle_new_tribe_auth_user();

drop policy if exists "Profile owner can update own profile" on public.profiles;
create policy "Profile owner can update own profile" on public.profiles
  for update to authenticated
  using (auth_user_id = auth.uid())
  with check (auth_user_id = auth.uid() and role = 'member');

revoke all on function public.handle_new_tribe_auth_user() from public, anon, authenticated;
