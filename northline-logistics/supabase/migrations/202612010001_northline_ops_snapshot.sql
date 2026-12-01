create table if not exists public.northline_ops_state (
  id text primary key check (id = 'singleton'),
  snapshot jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.northline_ops_state enable row level security;
revoke all on table public.northline_ops_state from anon, authenticated;
grant select on table public.northline_ops_state to service_role;

create or replace function public.northline_save_ops_snapshot(p_snapshot jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.northline_ops_state (id, snapshot, updated_at)
  values ('singleton', p_snapshot, now())
  on conflict (id) do update
    set snapshot = excluded.snapshot,
        updated_at = excluded.updated_at;
end;
$$;

revoke all on function public.northline_save_ops_snapshot(jsonb) from public, anon, authenticated;
grant execute on function public.northline_save_ops_snapshot(jsonb) to service_role;
