-- Public requests are pending until payment, review, and calendar integrations complete.
alter table public.guest_applications
  alter column status set default 'pending',
  alter column calendar_synced set default false;
alter table public.opportunities alter column is_verified set default false;

drop policy if exists "Anyone can apply as guest" on public.guest_applications;
create policy "Anyone can apply as guest" on public.guest_applications
  for insert to anon, authenticated
  with check (
    status = 'pending' and calendar_synced = false
    and fee_usd = case slot_tier
      when 'community_free' then 0
      when 'featured_workshop' then 75
      when 'sponsored_spotlight' then 180
    end
    and payment_status = case slot_tier
      when 'community_free' then 'not_required'
      else 'pending'
    end
    and (event_id is null or exists (
      select 1 from public.events e
      where e.id = event_id and e.accepts_guest_speakers = true
    ))
  );

drop policy if exists "Anyone can submit opportunity" on public.opportunities;
create policy "Anyone can submit opportunity" on public.opportunities
  for insert to anon, authenticated with check (is_verified = false);

create or replace function public.register_event_rsvp(
  p_event_id uuid, p_name text, p_email text,
  p_subscribe boolean default true, p_notes text default ''
)
returns public.registrations
language plpgsql security definer set search_path = public
as $$
declare
  v_reg public.registrations;
  v_capacity integer;
  v_count integer;
begin
  if p_event_id is null
    or length(trim(coalesce(p_name, ''))) = 0
    or length(trim(coalesce(p_name, ''))) > 120
    or lower(trim(coalesce(p_email, ''))) !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
  then
    raise exception 'Please provide a valid name, email address, and event.' using errcode = '22023';
  end if;
  select capacity, rsvp_count into v_capacity, v_count
    from public.events where id = p_event_id for update;
  if not found then
    raise exception 'Selected event was not found.' using errcode = 'P0002';
  end if;
  if exists (
    select 1 from public.registrations
    where event_id = p_event_id and lower(attendee_email) = lower(trim(p_email))
  ) then
    raise exception 'This email is already registered for that session.' using errcode = '23505';
  end if;
  insert into public.registrations (
    event_id, attendee_name, attendee_email, subscribe_newsletter, notes, status
  ) values (
    p_event_id, trim(p_name), lower(trim(p_email)), coalesce(p_subscribe, true),
    left(coalesce(p_notes, ''), 400),
    case when v_count < v_capacity then 'confirmed' else 'waitlisted' end
  ) returning * into v_reg;
  if v_reg.status = 'confirmed' then
    update public.events set rsvp_count = rsvp_count + 1 where id = p_event_id;
  end if;
  if coalesce(p_subscribe, true) then
    insert into public.profiles (full_name, email, newsletter_subscribed)
    values (trim(p_name), lower(trim(p_email)), true)
    on conflict (email) do update set newsletter_subscribed = true;
  end if;
  return v_reg;
end;
$$;
revoke all on function public.register_event_rsvp(uuid, text, text, boolean, text) from public;
grant execute on function public.register_event_rsvp(uuid, text, text, boolean, text) to anon, authenticated;

create or replace function public.subscribe_tribe_newsletter(p_name text, p_email text, p_city text default 'Global Tribe')
returns integer language plpgsql security definer set search_path = public
as $$
declare v_count integer;
begin
  if length(trim(coalesce(p_name, ''))) = 0
    or length(trim(coalesce(p_name, ''))) > 100
    or lower(trim(coalesce(p_email, ''))) !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
  then
    raise exception 'Please provide a valid name and email address.' using errcode = '22023';
  end if;
  insert into public.profiles (full_name, email, city, newsletter_subscribed)
  values (trim(p_name), lower(trim(p_email)), coalesce(nullif(trim(p_city), ''), 'Global Tribe'), true)
  on conflict (email) do update set full_name = excluded.full_name, city = excluded.city, newsletter_subscribed = true;
  select count(*) into v_count from public.profiles where newsletter_subscribed = true;
  return v_count;
end;
$$;
revoke all on function public.subscribe_tribe_newsletter(text, text, text) from public;
grant execute on function public.subscribe_tribe_newsletter(text, text, text) to anon, authenticated;

create or replace function public.sign_tribe_dei_pledge(p_name text, p_email text, p_city text)
returns integer language plpgsql security definer set search_path = public
as $$
declare v_count integer;
begin
  if length(trim(coalesce(p_name, ''))) = 0
    or length(trim(coalesce(p_name, ''))) > 100
    or lower(trim(coalesce(p_email, ''))) !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
  then
    raise exception 'Please provide a valid name and email address.' using errcode = '22023';
  end if;
  insert into public.profiles (full_name, email, city, newsletter_subscribed, dei_pledge_signed)
  values (trim(p_name), lower(trim(p_email)), coalesce(nullif(trim(p_city), ''), 'Global Tribe'), true, true)
  on conflict (email) do update set full_name = excluded.full_name, city = excluded.city,
    newsletter_subscribed = true, dei_pledge_signed = true;
  select count(*) into v_count from public.profiles where dei_pledge_signed = true;
  return v_count;
end;
$$;
revoke all on function public.sign_tribe_dei_pledge(text, text, text) from public;
grant execute on function public.sign_tribe_dei_pledge(text, text, text) to anon, authenticated;
