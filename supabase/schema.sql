-- ============================================================
--  GLOBAL TRAVEL & TOURS : base de données Supabase
--  À coller en entier dans Supabase > SQL Editor > Run.
--  Le script peut être relancé sans effacer les données.
-- ============================================================

-- ---------- Tables ----------
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  role        text not null default 'client' check (role in ('client','gerant')),
  full_name   text not null default '',
  phone       text not null default '',
  city        text not null default '',
  email       text not null default '',
  created_at  timestamptz not null default now()
);

create table if not exists public.settings (
  id             int primary key default 1 check (id = 1),
  agency_name    text not null default 'Global Travel & Tours',
  phone          text not null default '',
  whatsapp       text not null default '',
  email          text not null default '',
  address        text not null default '',
  hours          text not null default '',
  permit         text not null default '',
  announcement   text not null default '',
  interac_email  text not null default '',
  momo_number    text not null default '',
  payment_notes  text not null default ''
);
-- Informations du papier à en-tête. Tout se modifie ensuite dans Réglages.
insert into public.settings (id, agency_name, whatsapp, address) values
  (1, 'Global Travel & Tours', '+225 07 07 63 82 01', 'Cocody, Angré Soleil 3, Abidjan, Côte d’Ivoire')
on conflict do nothing;

create table if not exists public.offers (
  id          uuid primary key default gen_random_uuid(),
  from_code   text not null default '',
  from_city   text not null,
  to_code     text not null default '',
  to_city     text not null,
  airline     text not null default '',
  trip_type   text not null default 'ar' check (trip_type in ('ar','as')),
  price       numeric(12,2) not null check (price > 0),
  currency    text not null default 'XOF' check (currency in ('CAD','XOF','EUR')),
  baggage     text not null default '',
  period      text not null default '',
  conditions  text not null default '',
  expires_on  date,
  featured    boolean not null default false,
  published   boolean not null default true,
  created_at  timestamptz not null default now()
);

create table if not exists public.posts (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  body         text not null default '',
  category     text not null default 'Info voyage',
  image_url    text not null default '',
  pinned       boolean not null default false,
  published    boolean not null default true,
  created_at   timestamptz not null default now()
);

create table if not exists public.bookings (
  id                  uuid primary key default gen_random_uuid(),
  ref                 text not null unique,
  user_id             uuid references auth.users(id) on delete set null,
  source              text not null default 'app' check (source in ('app','telephone','invite')),
  offer_id            uuid references public.offers(id) on delete set null,
  status              text not null default 'recue'
                      check (status in ('recue','proposee','acceptee','payee','emise','annulee')),
  trip_type           text not null check (trip_type in ('ar','as')),
  from_code           text not null default '',
  from_city           text not null,
  to_code             text not null default '',
  to_city             text not null,
  depart_on           date not null,
  return_on           date,
  flexible            boolean not null default false,
  cabin               text not null default 'eco' check (cabin in ('eco','premium','affaires')),
  adults              int not null default 1,
  children            int not null default 0,
  infants             int not null default 0,
  contact_name        text not null,
  contact_phone       text not null,
  contact_email       text not null default '',
  note                text not null default '',
  total               numeric(12,2),
  currency            text not null default 'XOF',
  payment_link        text not null default '' check (payment_link = '' or payment_link like 'https://%'),
  payment_method      text not null default '',
  payment_reference   text not null default '',
  payment_declared_at timestamptz,
  paid_at             timestamptz,
  unread_client       boolean not null default false,
  unread_manager      boolean not null default true,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  check (return_on is null or return_on >= depart_on)
);

create table if not exists public.passengers (
  id          uuid primary key default gen_random_uuid(),
  booking_id  uuid not null references public.bookings(id) on delete cascade,
  position    int not null default 0,
  kind        text not null default 'adulte' check (kind in ('adulte','enfant','bebe')),
  full_name   text not null default '',
  birth_date  date,
  sex         text not null default '' check (sex in ('','F','M','X'))
);

create table if not exists public.quotes (
  id           uuid primary key default gen_random_uuid(),
  booking_id   uuid not null references public.bookings(id) on delete cascade,
  airline      text not null,
  price        numeric(12,2) not null check (price > 0),
  currency     text not null default 'XOF' check (currency in ('CAD','XOF','EUR')),
  stops        text not null default '',
  outbound     text not null default '',
  inbound      text not null default '',
  baggage      text not null default '',
  conditions   text not null default '',
  valid_until  date,
  selected     boolean not null default false,
  created_at   timestamptz not null default now()
);

create table if not exists public.messages (
  id          uuid primary key default gen_random_uuid(),
  booking_id  uuid not null references public.bookings(id) on delete cascade,
  author_id   uuid default auth.uid() references auth.users(id) on delete set null,
  sender      text not null check (sender in ('client','gerant')),
  body        text not null check (length(trim(body)) between 1 and 4000),
  created_at  timestamptz not null default now()
);

create table if not exists public.documents (
  id          uuid primary key default gen_random_uuid(),
  booking_id  uuid not null references public.bookings(id) on delete cascade,
  name        text not null,
  path        text not null,
  created_at  timestamptz not null default now()
);

create table if not exists public.booking_events (
  id          bigint generated always as identity primary key,
  booking_id  uuid not null references public.bookings(id) on delete cascade,
  status      text not null,
  created_at  timestamptz not null default now()
);

-- Notes internes : jamais visibles par les clients
create table if not exists public.booking_notes (
  booking_id  uuid primary key references public.bookings(id) on delete cascade,
  body        text not null default '',
  updated_at  timestamptz not null default now()
);

create index if not exists bookings_user_idx     on public.bookings(user_id);
create index if not exists bookings_status_idx   on public.bookings(status, updated_at desc);
create index if not exists bookings_offer_idx    on public.bookings(offer_id);
create index if not exists passengers_booking_idx on public.passengers(booking_id);
create index if not exists quotes_booking_idx    on public.quotes(booking_id);
create index if not exists messages_booking_idx  on public.messages(booking_id, created_at);
create index if not exists documents_booking_idx on public.documents(booking_id);
create index if not exists events_booking_idx    on public.booking_events(booking_id);

-- ---------- Fonctions d'aide ----------
create or replace function public.is_manager() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'gerant');
$$;

create or replace function public.owns_booking(p_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.bookings where id = p_id and user_id = auth.uid());
$$;

-- Crée la fiche client à l'inscription
-- Numéros réservés pour devenir gérant dès la création du compte (une fois chacun)
create table if not exists public.gerants_prevus (phone text primary key);
alter table public.gerants_prevus enable row level security;

create or replace function public.on_signup() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_phone text := case when new.email ~ '^[0-9]{8,15}@tel\.' then '+' || split_part(new.email,'@',1) else '' end;
begin
  insert into public.profiles (id, full_name, phone, email, role)
  values (new.id,
          left(coalesce(new.raw_user_meta_data->>'full_name',''),120),
          v_phone,
          case when v_phone = '' then coalesce(new.email,'') else '' end,
          case when v_phone <> '' and exists (select 1 from public.gerants_prevus g where g.phone = v_phone)
               then 'gerant' else 'client' end)
  on conflict (id) do nothing;
  delete from public.gerants_prevus where v_phone <> '' and phone = v_phone;
  return new;
end $$;
drop trigger if exists gtt_signup on auth.users;
create trigger gtt_signup after insert on auth.users
  for each row execute function public.on_signup();

-- Horodatage et historique
create or replace function public.on_booking_change() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' then
    new.updated_at := now();
    if new.status is distinct from old.status then
      if new.status in ('payee','emise') and new.paid_at is null then new.paid_at := now(); end if;
      if new.status in ('recue','proposee','acceptee') then new.paid_at := null; end if;
      if public.is_manager() then new.unread_client := true; end if;
    end if;
  end if;
  return new;
end $$;
drop trigger if exists booking_before on public.bookings;
create trigger booking_before before update on public.bookings
  for each row execute function public.on_booking_change();

create or replace function public.log_booking_status() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' or new.status is distinct from old.status then
    insert into public.booking_events (booking_id, status) values (new.id, new.status);
  end if;
  return null;
end $$;
drop trigger if exists booking_after on public.bookings;
create trigger booking_after after insert or update on public.bookings
  for each row execute function public.log_booking_status();

create or replace function public.on_message() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.bookings set
    unread_manager = case when new.sender = 'client' then true else unread_manager end,
    unread_client  = case when new.sender = 'gerant' then true else unread_client end
  where id = new.booking_id;
  return null;
end $$;
drop trigger if exists message_after on public.messages;
create trigger message_after after insert on public.messages
  for each row execute function public.on_message();

create or replace function public.on_document() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.bookings set unread_client = true where id = new.booking_id;
  return null;
end $$;
drop trigger if exists document_after on public.documents;
create trigger document_after after insert on public.documents
  for each row execute function public.on_document();

-- Une proposition envoyée fait avancer le dossier
create or replace function public.on_quote() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.bookings
     set status = case when status = 'recue' then 'proposee' else status end,
         unread_client = true
   where id = new.booking_id;
  return null;
end $$;
drop trigger if exists quote_after on public.quotes;
create trigger quote_after after insert on public.quotes
  for each row execute function public.on_quote();

-- ---------- Actions ----------
-- Nouvelle demande. Client connecté : dossier à son nom.
-- Gérant : dossier saisi pour quelqu'un qui a appelé.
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

create or replace function public.accept_quote(p_quote uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare q public.quotes; b public.bookings;
begin
  select * into q from public.quotes where id = p_quote;
  if not found then raise exception 'Cette proposition n''existe plus.'; end if;
  select * into b from public.bookings where id = q.booking_id for update;
  if b.user_id is distinct from auth.uid() and not public.is_manager() then
    raise exception 'Ce dossier ne vous appartient pas.'; end if;
  if b.status not in ('recue','proposee','acceptee') then
    raise exception 'Ce dossier ne peut plus être modifié. Écrivez à l''agence.'; end if;
  if q.valid_until is not null and q.valid_until < current_date then
    raise exception 'Cette proposition a expiré. Demandez un nouveau prix.'; end if;
  update public.quotes set selected = (id = p_quote) where booking_id = b.id;
  update public.bookings set status = 'acceptee', total = q.price, currency = q.currency,
         payment_declared_at = null, unread_manager = true where id = b.id;
end $$;

create or replace function public.declare_payment(p_booking uuid, p_method text, p_reference text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.bookings set payment_method = left(coalesce(p_method,''),40),
         payment_reference = left(coalesce(p_reference,''),120),
         payment_declared_at = now(), unread_manager = true
   where id = p_booking and user_id = auth.uid() and status = 'acceptee';
  if not found then raise exception 'Ce dossier n''attend pas de paiement.'; end if;
end $$;

create or replace function public.cancel_booking(p_booking uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.bookings set status = 'annulee', unread_manager = true
   where id = p_booking and user_id = auth.uid()
     and status in ('recue','proposee','acceptee') and payment_declared_at is null;
  if not found then raise exception 'Ce dossier ne peut plus être annulé ici. Écrivez à l''agence.'; end if;
end $$;

create or replace function public.mark_read(p_booking uuid) returns void
language sql security definer set search_path = '' as $$
  update public.bookings set unread_client = false
   where id = p_booking and user_id = auth.uid() and unread_client;
$$;

-- Les numéros ne sont pas vérifiés par SMS : aucun dossier ne se relie tout seul à un compte.
-- Le gérant relie lui-même, après vérification sur WhatsApp.
drop function if exists public.claim_bookings();

-- Mot de passe oublié : le gérant en définit un nouveau pour un client (jamais pour un gérant)
create extension if not exists pgcrypto with schema extensions;
create or replace function public.reset_client_password(p_user uuid, p_password text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_manager() then raise exception 'Votre compte n''a pas accès à cette action.'; end if;
  if length(coalesce(p_password,'')) < 8 then raise exception 'Choisissez un mot de passe plus long.'; end if;
  if not exists (select 1 from public.profiles where id = p_user and role = 'client') then
    raise exception 'Ce compte client est introuvable.'; end if;
  update auth.users set encrypted_password = extensions.crypt(p_password, extensions.gen_salt('bf', 10)),
         updated_at = now() where id = p_user;
  delete from auth.sessions where user_id = p_user;
end $$;

-- ---------- Droits ----------
alter table public.profiles       enable row level security;
alter table public.settings       enable row level security;
alter table public.offers         enable row level security;
alter table public.posts          enable row level security;
alter table public.bookings       enable row level security;
alter table public.passengers     enable row level security;
alter table public.quotes         enable row level security;
alter table public.messages       enable row level security;
alter table public.documents      enable row level security;
alter table public.booking_events enable row level security;
alter table public.booking_notes  enable row level security;

revoke all on all tables in schema public from anon, authenticated;
grant select on public.settings, public.offers, public.posts to anon, authenticated;
grant select on public.profiles, public.bookings, public.passengers, public.quotes,
                public.messages, public.documents, public.booking_events to authenticated;
grant update (full_name, city) on public.profiles to authenticated;
grant update on public.settings to authenticated;
grant insert, update, delete on public.offers, public.posts to authenticated;
grant update, delete on public.bookings to authenticated;
grant insert, update, delete on public.passengers, public.quotes, public.documents to authenticated;
grant insert on public.messages to authenticated;
grant select, insert, update on public.booking_notes to authenticated;

do $$ declare r record; begin
  for r in select policyname, tablename from pg_policies where schemaname = 'public'
            and policyname like 'gtt_%' loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

create policy gtt_profiles_read   on public.profiles for select to authenticated using (id = (select auth.uid()) or (select public.is_manager()));
create policy gtt_profiles_update on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy gtt_settings_read   on public.settings for select to anon, authenticated using (true);
create policy gtt_settings_write  on public.settings for update to authenticated using ((select public.is_manager())) with check ((select public.is_manager()));
create policy gtt_offers_read_anon on public.offers for select to anon using (published);
create policy gtt_offers_read     on public.offers for select to authenticated using (published or (select public.is_manager()));
create policy gtt_offers_ins      on public.offers for insert to authenticated with check ((select public.is_manager()));
create policy gtt_offers_upd      on public.offers for update to authenticated using ((select public.is_manager())) with check ((select public.is_manager()));
create policy gtt_offers_del      on public.offers for delete to authenticated using ((select public.is_manager()));
create policy gtt_posts_read_anon on public.posts for select to anon using (published);
create policy gtt_posts_read      on public.posts for select to authenticated using (published or (select public.is_manager()));
create policy gtt_posts_ins       on public.posts for insert to authenticated with check ((select public.is_manager()));
create policy gtt_posts_upd       on public.posts for update to authenticated using ((select public.is_manager())) with check ((select public.is_manager()));
create policy gtt_posts_del       on public.posts for delete to authenticated using ((select public.is_manager()));
create policy gtt_bookings_read   on public.bookings for select to authenticated using (user_id = (select auth.uid()) or (select public.is_manager()));
create policy gtt_bookings_upd    on public.bookings for update to authenticated using ((select public.is_manager())) with check ((select public.is_manager()));
create policy gtt_bookings_del    on public.bookings for delete to authenticated using ((select public.is_manager()));

do $$ declare t text; begin
  foreach t in array array['passengers','quotes','messages','documents','booking_events'] loop
    execute format('create policy gtt_%1$s_read on public.%1$s for select to authenticated using ((select public.is_manager()) or public.owns_booking(booking_id))', t);
  end loop;
  foreach t in array array['passengers','quotes','documents','booking_notes'] loop
    execute format('create policy gtt_%1$s_mgr on public.%1$s for all to authenticated using ((select public.is_manager())) with check ((select public.is_manager()))', t);
  end loop;
end $$;
create policy gtt_messages_client on public.messages for insert to authenticated
  with check (sender = 'client' and author_id = (select auth.uid()) and public.owns_booking(booking_id));
create policy gtt_messages_mgr on public.messages for insert to authenticated
  with check (sender = 'gerant' and author_id = (select auth.uid()) and (select public.is_manager()));

-- Fonctions : accès explicite seulement
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.is_manager(), public.owns_booking(uuid), public.create_booking(jsonb),
  public.accept_quote(uuid), public.declare_payment(uuid,text,text), public.cancel_booking(uuid),
  public.mark_read(uuid), public.reset_client_password(uuid,text) to authenticated;
grant execute on function public.create_guest_booking(jsonb) to anon;

-- ---------- Fichiers ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('billets','billets',false,10485760,array['application/pdf','image/jpeg','image/png','image/webp']),
  ('images','images',true,5242880,array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

drop policy if exists gtt_billets_read on storage.objects;
drop policy if exists gtt_files_ins on storage.objects;
drop policy if exists gtt_files_upd on storage.objects;
drop policy if exists gtt_files_del on storage.objects;
create policy gtt_billets_read on storage.objects for select to authenticated using (
  bucket_id in ('billets','images') and ((select public.is_manager())
    or (bucket_id = 'billets' and exists (select 1 from public.bookings b
        where b.id::text = split_part(name,'/',1) and b.user_id = (select auth.uid())))));
create policy gtt_files_ins on storage.objects for insert to authenticated
  with check (bucket_id in ('billets','images') and (select public.is_manager()));
create policy gtt_files_upd on storage.objects for update to authenticated
  using (bucket_id in ('billets','images') and (select public.is_manager()));
create policy gtt_files_del on storage.objects for delete to authenticated
  using (bucket_id in ('billets','images') and (select public.is_manager()));

-- ---------- Temps réel ----------
do $$ declare t text; begin
  foreach t in array array['bookings','quotes','messages','documents','offers','posts','settings'] loop
    if not exists (select 1 from pg_publication_tables
        where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;
