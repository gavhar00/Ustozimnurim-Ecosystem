-- Xabarlar: Telegram uslubidagi imkoniyatlar — javob berish (reply), tahrirlash, o‘chirish va reaksiyalar.
-- Eski funksiyalar (xabar_yubor) o‘zgarmaydi; yangilari alohida nom bilan qo‘shiladi.

alter table public.xabarlar
  add column if not exists javob_id uuid references public.xabarlar (id) on delete set null,
  add column if not exists tahrirlangan timestamptz,
  add column if not exists reaksiyalar jsonb not null default '{}'::jsonb;

-- Yangi xabar (ixtiyoriy: boshqa xabarga javob sifatida)
create or replace function public.xabar_yubor_v2(
  p_qabul uuid, p_matn text, p_fayl_url text default null, p_fayl_nomi text default null,
  p_fayl_turi text default null, p_fayl_hajmi integer default null, p_javob uuid default null
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  men uuid := auth.uid();
  matn text := nullif(btrim(coalesce(p_matn, '')), '');
  yangi uuid;
begin
  if men is null then raise exception 'kirish_kerak'; end if;
  if men = p_qabul then raise exception 'ozingizga_yozib_bolmaydi'; end if;
  if not public.xabar_boglanganmi(men, p_qabul) then raise exception 'boglanmagan'; end if;
  if matn is null and p_fayl_url is null then raise exception 'bosh_xabar'; end if;
  if matn is not null and char_length(matn) > 2000 then raise exception 'matn_uzun'; end if;
  if p_fayl_url is not null then
    if p_fayl_turi not in ('rasm','fayl')
       or p_fayl_url not like '%/storage/v1/object/public/xabar-fayllari/' || men::text || '/%'
       or p_fayl_url like '%..%' then
      raise exception 'fayl_notogri';
    end if;
  end if;
  -- Javob berilayotgan xabar shu suhbatga tegishli bo‘lishi shart
  if p_javob is not null and not exists (
    select 1 from public.xabarlar r
    where r.id = p_javob
      and ((r.yuboruvchi_id = men and r.qabul_qiluvchi_id = p_qabul)
        or (r.yuboruvchi_id = p_qabul and r.qabul_qiluvchi_id = men))
  ) then
    raise exception 'javob_notogri';
  end if;
  insert into public.xabarlar (yuboruvchi_id, qabul_qiluvchi_id, matn, fayl_url, fayl_nomi, fayl_turi, fayl_hajmi, javob_id)
  values (men, p_qabul, matn, p_fayl_url, left(p_fayl_nomi, 200), p_fayl_turi, p_fayl_hajmi, p_javob)
  returning id into yangi;
  return yangi;
end $$;

-- O‘z xabarini tahrirlash (faqat matn)
create or replace function public.xabar_tahrirla(p_id uuid, p_matn text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  men uuid := auth.uid();
  yangi_matn text := nullif(btrim(coalesce(p_matn, '')), '');
  x record;
begin
  if men is null then raise exception 'kirish_kerak'; end if;
  select yuboruvchi_id, fayl_url into x from public.xabarlar where id = p_id;
  if not found or x.yuboruvchi_id <> men then raise exception 'ruxsat_yoq'; end if;
  if yangi_matn is null and x.fayl_url is null then raise exception 'bosh_xabar'; end if;
  if yangi_matn is not null and char_length(yangi_matn) > 2000 then raise exception 'matn_uzun'; end if;
  update public.xabarlar set matn = yangi_matn, tahrirlangan = now() where id = p_id;
end $$;

-- O‘z xabarini ikkala tomonda ham o‘chirish
create or replace function public.xabar_ochir(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'kirish_kerak'; end if;
  delete from public.xabarlar where id = p_id and yuboruvchi_id = auth.uid();
end $$;

-- Reaksiya qo‘yish / olib tashlash (bir kishi — bitta reaksiya; bo‘sh matn — olib tashlash)
create or replace function public.xabar_reaksiya(p_id uuid, p_emoji text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  men uuid := auth.uid();
  x record;
  ruxsat text[] := array['👍','❤️','😂','🔥','🎉','😮','😢','🙏'];
begin
  if men is null then raise exception 'kirish_kerak'; end if;
  select yuboruvchi_id, qabul_qiluvchi_id, reaksiyalar into x from public.xabarlar where id = p_id;
  if not found or (x.yuboruvchi_id <> men and x.qabul_qiluvchi_id <> men) then raise exception 'ruxsat_yoq'; end if;
  if p_emoji is null or btrim(p_emoji) = '' or (x.reaksiyalar ->> men::text) = p_emoji then
    update public.xabarlar set reaksiyalar = reaksiyalar - men::text where id = p_id;
  else
    if not (p_emoji = any (ruxsat)) then raise exception 'emoji_notogri'; end if;
    update public.xabarlar set reaksiyalar = reaksiyalar || jsonb_build_object(men::text, p_emoji) where id = p_id;
  end if;
end $$;

-- Suhbat: javob (reply) ko‘rinishi, tahrir belgisi va reaksiyalar qo‘shildi
create or replace function public.xabar_suhbat(p_boshqa uuid, p_limit integer default 200) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  men uuid := auth.uid();
  boshqa jsonb;
  xabarlar jsonb;
  duellar jsonb;
begin
  if men is null then raise exception 'kirish_kerak'; end if;
  if not public.xabar_boglanganmi(men, p_boshqa) then raise exception 'boglanmagan'; end if;

  update public.xabarlar set oqilgan = now()
  where yuboruvchi_id = p_boshqa and qabul_qiluvchi_id = men and oqilgan is null;

  select jsonb_build_object('id', p.id, 'toliq_ism', p.toliq_ism, 'username', p.username,
           'avatar_url', p.avatar_url, 'oxirgi_faollik', p.oxirgi_faollik,
           'onlayn', coalesce(p.oxirgi_faollik > now() - interval '2 minutes', false))
    into boshqa from public.profillar p where p.id = p_boshqa;

  select coalesce(jsonb_agg(m order by m.yaratilgan), '[]'::jsonb) into xabarlar from (
    select x.id, x.yuboruvchi_id = men as men, x.matn, x.fayl_url, x.fayl_nomi, x.fayl_turi,
           x.fayl_hajmi, x.oqilgan, x.yaratilgan, x.javob_id, x.tahrirlangan,
           case when r.id is null then null else jsonb_build_object(
             'id', r.id, 'matn', left(r.matn, 140), 'fayl_turi', r.fayl_turi, 'fayl_nomi', r.fayl_nomi,
             'men', r.yuboruvchi_id = men) end as javob,
           jsonb_build_object(
             'men', x.reaksiyalar ->> men::text,
             'boshqa', x.reaksiyalar ->> p_boshqa::text) as reaksiya
    from public.xabarlar x
    left join public.xabarlar r on r.id = x.javob_id
    where (x.yuboruvchi_id = men and x.qabul_qiluvchi_id = p_boshqa)
       or (x.yuboruvchi_id = p_boshqa and x.qabul_qiluvchi_id = men)
    order by x.yaratilgan desc limit least(greatest(p_limit, 1), 500)
  ) m;

  select coalesce(jsonb_agg(d order by d.yaratilgan), '[]'::jsonb) into duellar from (
    select u.id, u.holat, u.yonalish, u.qiyinlik, u.chaqiruvchi_id = men as men_chaqirdim,
           u.galib_id, u.yaratilgan
    from public.duellar u
    where (u.chaqiruvchi_id = men and u.raqib_id = p_boshqa)
       or (u.chaqiruvchi_id = p_boshqa and u.raqib_id = men)
    order by u.yaratilgan desc limit 10
  ) d;

  return jsonb_build_object('boshqa', boshqa, 'xabarlar', xabarlar, 'duellar', duellar);
end $$;

revoke execute on function public.xabar_yubor_v2(uuid, text, text, text, text, integer, uuid) from public, anon;
revoke execute on function public.xabar_tahrirla(uuid, text) from public, anon;
revoke execute on function public.xabar_ochir(uuid) from public, anon;
revoke execute on function public.xabar_reaksiya(uuid, text) from public, anon;
grant execute on function public.xabar_yubor_v2(uuid, text, text, text, text, integer, uuid) to authenticated;
grant execute on function public.xabar_tahrirla(uuid, text) to authenticated;
grant execute on function public.xabar_ochir(uuid) to authenticated;
grant execute on function public.xabar_reaksiya(uuid, text) to authenticated;
