-- Ground slot bookings owned by authenticated users.
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  booking_code text not null unique check (booking_code ~ '^TGP-[0-9]{4}-[0-9]{4}$'),
  slot_date date not null,
  start_hour smallint not null check (start_hour between 6 and 23),
  duration_hours smallint not null default 1 check (duration_hours between 1 and 18),
  status text not null default 'upcoming' check (status in ('upcoming', 'completed', 'cancelled')),
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (start_hour + duration_hours <= 24)
);

create index bookings_user_id_slot_date_idx
  on public.bookings (user_id, slot_date desc, start_hour desc);

alter table public.bookings enable row level security;

revoke all on table public.bookings from anon, authenticated;
grant select on table public.bookings to authenticated;
grant update (status, cancelled_at) on table public.bookings to authenticated;
grant all on table public.bookings to service_role;

create policy "Users can view their own bookings"
  on public.bookings
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can cancel their own upcoming bookings before the 12 hour cutoff"
  on public.bookings
  for update
  to authenticated
  using (
    (select auth.uid()) = user_id
    and status = 'upcoming'
    and (slot_date + make_interval(hours => start_hour))
      >= (timezone('Asia/Kolkata', now()) + interval '12 hours')
  )
  with check (
    (select auth.uid()) = user_id
    and status = 'cancelled'
  );

create or replace function public.set_bookings_updated_at()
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

revoke all on function public.set_bookings_updated_at() from public, anon, authenticated;

create trigger bookings_set_updated_at
  before update on public.bookings
  for each row
  execute function public.set_bookings_updated_at();

-- Sample dashboard bookings for the demo account. Remove these rows once the
-- booking flow manages real reservations. Dates are relative to migration day (IST).
do $$
declare
  v_user_id uuid;
  v_today date := timezone('Asia/Kolkata', now())::date;
  v_first_slot timestamp := date_trunc('hour', timezone('Asia/Kolkata', now())) + interval '1 hour';
  v_first_date date;
  v_first_hour smallint;
begin
  select id
    into v_user_id
  from public.profiles
  where lower(email) = 'dashboard.e2e@tvpg.app'
  limit 1;

  if v_user_id is null then
    return;
  end if;

  v_first_date := v_first_slot::date;

  if extract(hour from v_first_slot) < 6 then
    v_first_hour := 6;
  else
    v_first_hour := extract(hour from v_first_slot)::smallint;
  end if;

  insert into public.bookings (user_id, booking_code, slot_date, start_hour, duration_hours, status)
  values
    (v_user_id, 'TGP-' || to_char(v_first_date, 'YYYY') || '-1042', v_first_date, v_first_hour, 1, 'upcoming'),
    (v_user_id, 'TGP-' || to_char(v_today + 1, 'YYYY') || '-1058', v_today + 1, 7, 1, 'upcoming'),
    (v_user_id, 'TGP-' || to_char(v_today - 3, 'YYYY') || '-1019', v_today - 3, 17, 1, 'completed'),
    (v_user_id, 'TGP-' || to_char(v_today - 7, 'YYYY') || '-0994', v_today - 7, 7, 1, 'cancelled')
  on conflict (booking_code) do nothing;
end;
$$;
