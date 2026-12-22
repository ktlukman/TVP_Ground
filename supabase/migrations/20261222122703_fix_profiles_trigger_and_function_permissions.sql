-- Store the optional contact email from user metadata instead of the synthetic auth email,
-- and lock down trigger-function execute privileges.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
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
revoke all on function public.set_profiles_updated_at() from public, anon, authenticated;
