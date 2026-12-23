-- Booking reference numbers for newly confirmed bookings.
create sequence if not exists public.booking_reference_seq start with 1064;

-- Atomically validates a slot and creates a 1-hour booking for the signed-in
-- user. Serializes bookings per date, checks the availability view (overrides,
-- existing bookings, and past slots), and returns the created booking.
create or replace function public.create_ground_booking(
  p_slot_date date,
  p_start_hour smallint
)
returns table (
  id uuid,
  booking_code text,
  slot_date date,
  start_hour smallint,
  duration_hours smallint,
  status text
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_status text;
  v_code text;
  v_seq bigint;
begin
  if v_user_id is null then
    raise exception using errcode = '42501', message = 'AUTH_REQUIRED';
  end if;

  if p_slot_date is null
    or p_start_hour is null
    or p_start_hour < 6
    or p_start_hour > 23 then
    raise exception using errcode = '22023', message = 'INVALID_SLOT';
  end if;

  perform pg_advisory_xact_lock(
    hashtext('ground_booking:' || p_slot_date::text)::bigint
  );

  select g.status
    into v_status
  from public.get_ground_availability_for_date(p_slot_date) g
  where g.start_hour = p_start_hour;

  if v_status is null then
    raise exception using errcode = '22023', message = 'INVALID_SLOT';
  end if;

  if v_status = 'past' then
    raise exception using errcode = 'P0001', message = 'SLOT_IN_PAST';
  end if;

  if v_status <> 'available' then
    raise exception using errcode = 'P0001', message = 'SLOT_UNAVAILABLE';
  end if;

  loop
    v_seq := nextval('public.booking_reference_seq');
    v_code := 'TGP-'
      || to_char(p_slot_date, 'YYYY')
      || '-'
      || lpad((v_seq % 10000)::text, 4, '0');
    exit when not exists (
      select 1
      from public.bookings b
      where b.booking_code = v_code
    );
  end loop;

  return query
  insert into public.bookings as b (
    user_id,
    booking_code,
    slot_date,
    start_hour,
    duration_hours,
    status
  )
  values (
    v_user_id,
    v_code,
    p_slot_date,
    p_start_hour,
    1,
    'upcoming'
  )
  returning
    b.id,
    b.booking_code,
    b.slot_date,
    b.start_hour,
    b.duration_hours,
    b.status;
end;
$$;

revoke all on function public.create_ground_booking(date, smallint) from public;
grant execute on function public.create_ground_booking(date, smallint)
  to authenticated, service_role;

revoke all on sequence public.booking_reference_seq from public, anon, authenticated;
grant usage, select on sequence public.booking_reference_seq to service_role;
