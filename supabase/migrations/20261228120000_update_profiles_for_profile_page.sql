-- Support editing the signed-in user's profile (full name and optional email)
-- from the User Profile screen. Keeps mobile and terms acceptance immutable.

revoke all on table public.profiles from anon, authenticated;
revoke all (id, full_name, mobile, email, terms_accepted_at, created_at, updated_at)
  on table public.profiles from anon, authenticated;

grant select on table public.profiles to authenticated;
grant update (full_name, email) on table public.profiles to authenticated;

drop policy if exists "Users can update their own full name" on public.profiles;
drop policy if exists "Users can update their own profile" on public.profiles;

create policy "Users can update their own profile"
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Normalize profile text before it is written so email lookups, uniqueness,
-- and display stay consistent regardless of how the client submits values.
create or replace function public.normalize_profile_fields()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.full_name := btrim(regexp_replace(new.full_name, '\s+', ' ', 'g'));
  new.email := nullif(lower(btrim(new.email)), '');
  return new;
end;
$$;

revoke all on function public.normalize_profile_fields() from public, anon, authenticated;

drop trigger if exists profiles_normalize_fields on public.profiles;

create trigger profiles_normalize_fields
  before insert or update on public.profiles
  for each row
  execute function public.normalize_profile_fields();

alter table public.profiles
  add constraint profiles_email_format_check
  check (
    email is null
    or (
      char_length(email) <= 254
      and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'
    )
  );
