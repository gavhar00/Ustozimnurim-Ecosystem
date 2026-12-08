-- Admin paneli uchun: foydalanuvchining emaili, oxirgi kirishi va kirish usuli.
-- Parol hech qachon qaytarilmaydi (u faqat hash holida saqlanadi).
create or replace function public.admin_hisob_malumoti()
returns table (id uuid, email text, oxirgi_kirish timestamptz, usul text)
language sql
stable
security definer
set search_path = ''
as $$
  select u.id,
         u.email::text,
         u.last_sign_in_at,
         coalesce(u.raw_app_meta_data ->> 'provider', 'email')
  from auth.users u
  where public.admin_mi();
$$;

revoke all on function public.admin_hisob_malumoti() from public, anon;
grant execute on function public.admin_hisob_malumoti() to authenticated;
