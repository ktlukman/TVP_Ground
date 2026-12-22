-- Per-day, per-hour overrides for ground slot availability.
-- Missing rows for a future hour are treated as available by the RPC below.
create table public.ground_availability (
  slot_date date not null,
  start_hour smallint not null check (start_hour between 6 and 23),
  status text not null default 'available' check (status in ('available', 'booked', 'maintenance', 'unavailable')),
  note text check (note is null or char_length(note) <= 200),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (slot_date, start_hour)
);

alter table public.ground_availability enable row level security;

revoke all on table public.ground_availability from anon, authenticated;
grant select on table public.ground_availability to anon, authenticated;
grant all on table public.ground_availability to service_role;

create policy "Anyone can view ground slot availability"
  on public.ground_availability
  for select
  to anon, authenticated
  using (true);

create or replace function public.set_ground_availability_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke all on function public.set_ground_availability_updated_at() from public, anon, authenticated;

create trigger ground_availability_set_updated_at
  before update on public.ground_availability
  for each row
  execute function public.set_ground_availability_updated_at();

-- Returns all 18 hourly slots (6:00 AM - midnight IST) for today, marking
-- already-started hours as past and defaulting unconfigured hours to available.
create or replace function public.get_today_ground_availability()
returns table (
  slot_date date,
  start_hour smallint,
  status text
)
language sql
stable
security invoker
set search_path = ''
as $$
  with clock as (
    select
      (timezone('Asia/Kolkata', now()))::date as today,
      (timezone('Asia/Kolkata', now()))::time as local_time
  )
  select
    c.today as slot_date,
    s.start_hour::smallint as start_hour,
    case
      when make_time(s.start_hour, 0, 0) <= c.local_time then 'past'
      else coalesce(ga.status, 'available')
    end as status
  from clock c
  cross join generate_series(6, 23) as s(start_hour)
  left join public.ground_availability ga
    on ga.slot_date = c.today and ga.start_hour = s.start_hour
  order by s.start_hour;
$$;

revoke all on function public.get_today_ground_availability() from public;
grant execute on function public.get_today_ground_availability() to anon, authenticated;

-- Sample availability rows so the landing page demonstrates live slot states.
-- Remove these rows once real bookings / blocks are managed.
insert into public.ground_availability (slot_date, start_hour, status, note)
values
  (timezone('Asia/Kolkata', now())::date, 19, 'booked', 'Sample booking'),
  (timezone('Asia/Kolkata', now())::date, 20, 'booked', 'Sample booking'),
  (timezone('Asia/Kolkata', now())::date, 21, 'maintenance', 'Sample maintenance block'),
  (timezone('Asia/Kolkata', now())::date + 1, 6, 'booked', 'Sample booking'),
  (timezone('Asia/Kolkata', now())::date + 1, 8, 'booked', 'Sample booking'),
  (timezone('Asia/Kolkata', now())::date + 1, 11, 'maintenance', 'Sample maintenance block'),
  (timezone('Asia/Kolkata', now())::date + 1, 13, 'unavailable', 'Sample unavailable block'),
  (timezone('Asia/Kolkata', now())::date + 1, 16, 'booked', 'Sample booking'),
  (timezone('Asia/Kolkata', now())::date + 1, 17, 'booked', 'Sample booking'),
  (timezone('Asia/Kolkata', now())::date + 1, 19, 'booked', 'Sample booking')
on conflict (slot_date, start_hour) do nothing;
