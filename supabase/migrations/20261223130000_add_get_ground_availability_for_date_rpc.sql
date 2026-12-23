-- Day availability for the date/slot picker. Returns all 18 hourly slots
-- (6:00 AM - midnight IST) for a date, marks past slots, joins configured
-- availability overrides, and blocks hours reserved by active bookings.
create or replace function public.get_ground_availability_for_date(p_slot_date date)
returns table (
  slot_date date,
  start_hour smallint,
  status text
)
language sql
stable
security definer
set search_path = ''
as $$
  with clock as (
    select
      (timezone('Asia/Kolkata', now()))::date as today,
      (timezone('Asia/Kolkata', now()))::time as local_time
  )
  select
    p_slot_date as slot_date,
    s.start_hour::smallint as start_hour,
    case
      when p_slot_date < c.today
        or (p_slot_date = c.today and make_time(s.start_hour, 0, 0) <= c.local_time)
        then 'past'
      when ga.status in ('maintenance', 'unavailable', 'booked') then ga.status
      when exists (
        select 1
        from public.bookings b
        where b.slot_date = p_slot_date
          and b.status in ('upcoming', 'completed')
          and s.start_hour >= b.start_hour
          and s.start_hour < b.start_hour + b.duration_hours
      ) then 'booked'
      else coalesce(ga.status, 'available')
    end as status
  from clock c
  cross join generate_series(6, 23) as s(start_hour)
  left join public.ground_availability ga
    on ga.slot_date = p_slot_date and ga.start_hour = s.start_hour
  order by s.start_hour;
$$;

revoke all on function public.get_ground_availability_for_date(date) from public;
grant execute on function public.get_ground_availability_for_date(date) to anon, authenticated, service_role;

-- Keep the landing page's today view consistent with the date picker.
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
  select *
  from public.get_ground_availability_for_date(
    (timezone('Asia/Kolkata', now()))::date
  );
$$;
