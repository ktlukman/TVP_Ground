-- Admin dashboard support: booking approval/cancellation metadata, admin RPCs,
-- and a singleton admin credentials table managed by the auth Edge Function.

create table if not exists public.admin_credentials (
  id smallint primary key default 1 check (id = 1),
  user_id uuid unique references auth.users (id) on delete set null,
  username text not null unique
    check (char_length(username) between 3 and 32 and username ~ '^[a-z0-9._-]+$'),
  auth_email text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.admin_credentials enable row level security;

revoke all on table public.admin_credentials from public, anon, authenticated;
grant all on table public.admin_credentials to service_role;

create or replace function public.set_admin_credentials_updated_at()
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

revoke all on function public.set_admin_credentials_updated_at() from public, anon, authenticated;

drop trigger if exists admin_credentials_set_updated_at on public.admin_credentials;

create trigger admin_credentials_set_updated_at
  before update on public.admin_credentials
  for each row
  execute function public.set_admin_credentials_updated_at();

-- Admin portal accounts are Supabase Auth users marked with role = admin.
-- They intentionally have no resident profile row.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if coalesce(new.raw_user_meta_data ->> 'role', '') = 'admin' then
    return new;
  end if;

  insert into public.profiles (id, full_name, mobile, email)
  values (
    new.id,
    btrim(coalesce(new.raw_user_meta_data ->> 'full_name', '')),
    coalesce(nullif(new.raw_user_meta_data ->> 'mobile', ''), nullif(new.phone, '')),
    lower(nullif(btrim(coalesce(new.raw_user_meta_data ->> 'email', '')), ''))
  );
  return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_credentials ac
    where ac.user_id = auth.uid()
  );
$$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated, service_role;

-- Track admin moderation on bookings. Existing rows are treated as approved;
-- new resident bookings start pending until an admin approves them.
alter table public.bookings
  add column if not exists approval_status text not null default 'approved'
    check (approval_status in ('pending', 'approved')),
  add column if not exists cancelled_by text
    check (cancelled_by in ('resident', 'admin')),
  add column if not exists cancellation_reason text
    check (cancellation_reason is null or char_length(cancellation_reason) <= 300);

alter table public.bookings
  alter column approval_status set default 'pending';

update public.bookings
  set cancelled_by = 'resident'
  where status = 'cancelled' and cancelled_by is null;

grant update (status, cancelled_at, cancelled_by) on public.bookings to authenticated;

drop policy if exists "Users can cancel their own upcoming bookings before the 12 hour cutoff"
  on public.bookings;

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
    and (cancelled_by is null or cancelled_by = 'resident')
  );

create or replace function public.admin_list_bookings()
returns table (
  id uuid,
  booking_code text,
  user_id uuid,
  full_name text,
  mobile text,
  email text,
  slot_date date,
  start_hour smallint,
  duration_hours smallint,
  status text,
  approval_status text,
  cancelled_by text,
  cancellation_reason text,
  created_at timestamptz,
  cancelled_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception using errcode = '42501', message = 'ADMIN_REQUIRED';
  end if;

  return query
  select
    b.id,
    b.booking_code,
    b.user_id,
    p.full_name,
    p.mobile,
    p.email,
    b.slot_date,
    b.start_hour,
    b.duration_hours,
    b.status,
    b.approval_status,
    b.cancelled_by,
    b.cancellation_reason,
    b.created_at,
    b.cancelled_at
  from public.bookings b
  left join public.profiles p on p.id = b.user_id
  order by b.created_at desc, b.booking_code desc;
end;
$$;

revoke all on function public.admin_list_bookings() from public, anon;
grant execute on function public.admin_list_bookings() to authenticated, service_role;

create or replace function public.admin_approve_booking(p_booking_id uuid)
returns table (
  id uuid,
  status text,
  approval_status text
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_status text;
  v_approval_status text;
begin
  if not public.is_admin() then
    raise exception using errcode = '42501', message = 'ADMIN_REQUIRED';
  end if;

  update public.bookings b
     set approval_status = 'approved'
   where b.id = p_booking_id
     and b.status = 'upcoming'
     and b.approval_status = 'pending'
  returning b.id, b.status, b.approval_status
    into v_id, v_status, v_approval_status;

  if not found then
    raise exception using errcode = 'P0001', message = 'BOOKING_NOT_PENDING';
  end if;

  return query select v_id, v_status, v_approval_status;
end;
$$;

revoke all on function public.admin_approve_booking(uuid) from public, anon;
grant execute on function public.admin_approve_booking(uuid) to authenticated, service_role;

create or replace function public.admin_cancel_booking(
  p_booking_id uuid,
  p_reason text default null
)
returns table (
  id uuid,
  status text,
  cancelled_at timestamptz,
  cancelled_by text,
  cancellation_reason text
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_status text;
  v_cancelled_at timestamptz;
  v_cancelled_by text;
  v_reason text;
  v_clean_reason text := nullif(btrim(coalesce(p_reason, '')), '');
begin
  if not public.is_admin() then
    raise exception using errcode = '42501', message = 'ADMIN_REQUIRED';
  end if;

  if v_clean_reason is not null and char_length(v_clean_reason) > 300 then
    raise exception using errcode = '22023', message = 'INVALID_REASON';
  end if;

  update public.bookings b
     set status = 'cancelled',
         cancelled_at = now(),
         cancelled_by = 'admin',
         cancellation_reason = v_clean_reason
   where b.id = p_booking_id
     and b.status = 'upcoming'
     and b.slot_date + make_interval(hours => b.start_hour) > timezone('Asia/Kolkata', now())
  returning b.id, b.status, b.cancelled_at, b.cancelled_by, b.cancellation_reason
    into v_id, v_status, v_cancelled_at, v_cancelled_by, v_reason;

  if not found then
    raise exception using errcode = 'P0001', message = 'BOOKING_NOT_CANCELLABLE';
  end if;

  return query select v_id, v_status, v_cancelled_at, v_cancelled_by, v_reason;
end;
$$;

revoke all on function public.admin_cancel_booking(uuid, text) from public, anon;
grant execute on function public.admin_cancel_booking(uuid, text) to authenticated, service_role;

create or replace function public.admin_block_maintenance_slot(
  p_slot_date date,
  p_start_hour smallint,
  p_note text default null
)
returns table (
  slot_date date,
  start_hour smallint,
  status text,
  note text
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_today date := (timezone('Asia/Kolkata', now()))::date;
  v_local_time time := (timezone('Asia/Kolkata', now()))::time;
  v_note text := nullif(btrim(coalesce(p_note, '')), '');
  v_date date;
  v_hour smallint;
  v_status text;
  v_saved_note text;
begin
  if not public.is_admin() then
    raise exception using errcode = '42501', message = 'ADMIN_REQUIRED';
  end if;

  if p_slot_date is null or p_start_hour is null or p_start_hour < 6 or p_start_hour > 23 then
    raise exception using errcode = '22023', message = 'INVALID_SLOT';
  end if;

  if p_slot_date < v_today
     or (p_slot_date = v_today and make_time(p_start_hour, 0, 0) <= v_local_time) then
    raise exception using errcode = 'P0001', message = 'SLOT_IN_PAST';
  end if;

  if v_note is not null and char_length(v_note) > 200 then
    raise exception using errcode = '22023', message = 'INVALID_NOTE';
  end if;

  if exists (
    select 1
    from public.bookings b
    where b.slot_date = p_slot_date
      and b.status = 'upcoming'
      and p_start_hour >= b.start_hour
      and p_start_hour < b.start_hour + b.duration_hours
  ) then
    raise exception using errcode = 'P0001', message = 'SLOT_BOOKED';
  end if;

  insert into public.ground_availability (slot_date, start_hour, status, note)
  values (p_slot_date, p_start_hour, 'maintenance', coalesce(v_note, 'Blocked by admin'))
  on conflict (slot_date, start_hour) do update
     set status = 'maintenance',
         note = coalesce(v_note, public.ground_availability.note)
  returning slot_date, start_hour, status, note
    into v_date, v_hour, v_status, v_saved_note;

  return query select v_date, v_hour, v_status, v_saved_note;
end;
$$;

revoke all on function public.admin_block_maintenance_slot(date, smallint, text) from public, anon;
grant execute on function public.admin_block_maintenance_slot(date, smallint, text)
  to authenticated, service_role;
