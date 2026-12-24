-- Demandes sans compte. À lancer une fois dans SQL Editor (ne touche à aucune donnée existante).
alter table public.bookings drop constraint if exists bookings_source_check;
alter table public.bookings add constraint bookings_source_check check (source in ('app','telephone','invite'));

create or replace function public.create_booking(p jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_mgr boolean := public.is_manager();
  v_id  uuid;
  v_ref text;
  v_pax jsonb := coalesce(p->'passengers','[]'::jsonb);
  v_n   int;
  v_ad  int; v_ch int; v_in int;
  v_dep date := (p->>'depart_on')::date;
  v_ret date := nullif(p->>'return_on','')::date;
  v_al  constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
begin
  -- Sans compte : limites contre les envois en masse
  if v_uid is null then
    if (select count(*) from public.bookings where source = 'invite' and created_at > now() - interval '1 hour') >= 30 then
      raise exception 'Trop de demandes en ce moment. Écrivez à l''agence sur WhatsApp.'; end if;
    if (select count(*) from public.bookings where source = 'invite' and contact_phone = left(trim(coalesce(p->>'contact_phone','')),40)
          and created_at > now() - interval '1 day') >= 3 then
      raise exception 'Vous avez déjà envoyé 3 demandes aujourd''hui. Écrivez à l''agence sur WhatsApp.'; end if;
  end if;
  if jsonb_typeof(v_pax) <> 'array' then raise exception 'Liste de passagers invalide.'; end if;
  v_n := jsonb_array_length(v_pax);
  if v_n < 1 or v_n > 9 then raise exception 'Une demande compte de 1 à 9 passagers.'; end if;
  if v_dep is null or v_dep < current_date - 1 then raise exception 'La date de départ est déjà passée.'; end if;
  if p->>'trip_type' = 'ar' and v_ret is null then raise exception 'Indiquez la date de retour.'; end if;
  if v_ret is not null and v_ret < v_dep then raise exception 'Le retour doit être après le départ.'; end if;
  if coalesce(trim(p->>'from_city'),'') = '' or coalesce(trim(p->>'to_city'),'') = '' then
    raise exception 'Indiquez la ville de départ et la destination.'; end if;
  if coalesce(trim(p->>'contact_name'),'') = '' or coalesce(trim(p->>'contact_phone'),'') = '' then
    raise exception 'Indiquez un nom et un téléphone.'; end if;
  if not v_mgr and (select count(*) from public.bookings
       where user_id = v_uid and created_at > now() - interval '1 day') >= 10 then
    raise exception 'Vous avez déjà envoyé 10 demandes aujourd''hui. Appelez l''agence.'; end if;

  select count(*) filter (where x->>'kind' = 'adulte'),
         count(*) filter (where x->>'kind' = 'enfant'),
         count(*) filter (where x->>'kind' = 'bebe')
    into v_ad, v_ch, v_in from jsonb_array_elements(v_pax) x;

  loop
    select 'GTT-' || string_agg(substr(v_al, 1 + floor(random()*length(v_al))::int, 1), '')
      into v_ref from generate_series(1,6);
    exit when not exists (select 1 from public.bookings where ref = v_ref);
  end loop;

  insert into public.bookings (ref, user_id, source, offer_id, trip_type, from_code, from_city,
      to_code, to_city, depart_on, return_on, flexible, cabin, adults, children, infants,
      contact_name, contact_phone, contact_email, note, unread_manager)
  values (v_ref,
      case when v_mgr then null else v_uid end,
      case when v_mgr then 'telephone' when v_uid is null then 'invite' else 'app' end,
      (select id from public.offers where id = nullif(p->>'offer_id','')::uuid),
      p->>'trip_type',
      left(coalesce(p->>'from_code',''),3), left(trim(p->>'from_city'),80),
      left(coalesce(p->>'to_code',''),3),   left(trim(p->>'to_city'),80),
      v_dep, case when p->>'trip_type' = 'ar' then v_ret end,
      coalesce((p->>'flexible')::boolean,false),
      coalesce(nullif(p->>'cabin',''),'eco'),
      v_ad, v_ch, v_in,
      left(trim(p->>'contact_name'),120), left(trim(p->>'contact_phone'),40),
      left(lower(trim(coalesce(p->>'contact_email',''))),160),
      left(coalesce(p->>'note',''),2000),
      not v_mgr)
  returning id into v_id;

  insert into public.passengers (booking_id, position, kind, full_name, birth_date, sex)
  select v_id, o::int, coalesce(x->>'kind','adulte'), left(coalesce(x->>'full_name',''),160),
         nullif(x->>'birth_date','')::date, coalesce(x->>'sex','')
    from jsonb_array_elements(v_pax) with ordinality t(x,o);
  return v_id;
end $$;

-- Demande sans compte : renvoie seulement le numéro de dossier, rien d'autre n'est lisible
create or replace function public.create_guest_booking(p jsonb) returns text
language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  if auth.uid() is not null then raise exception 'Vous êtes connecté : envoyez la demande depuis votre compte.'; end if;
  if coalesce(p->>'contact_phone','') !~ '^\+[0-9]{8,15}$' then raise exception 'Vérifiez le numéro de téléphone.'; end if;
  v_id := public.create_booking(p);
  return (select ref from public.bookings where id = v_id);
end $$;

revoke execute on function public.create_guest_booking(jsonb) from public;
grant execute on function public.create_guest_booking(jsonb) to anon;
