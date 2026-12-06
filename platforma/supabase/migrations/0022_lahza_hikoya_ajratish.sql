-- Lahzalar (Stories) va oddiy lahza-postlarni ajratish.
-- hikoya = true  → faqat bosh sahifadagi "Lahzalar" qatorida (24 soat) ko‘rinadi;
-- hikoya = false → faqat asosiy lentada (post) ko‘rinadi. Mavjud yozuvlar post bo‘lib qoladi.
alter table public.lahzalar add column if not exists hikoya boolean not null default false;
alter table public.lahzalar drop constraint if exists lahza_hikoya_repost_emas;
alter table public.lahzalar
  add constraint lahza_hikoya_repost_emas check (not hikoya or asl_id is null);
create index if not exists lahzalar_hikoya_idx on public.lahzalar (yaratilgan desc) where hikoya;
