-- ============================================================================
-- 0006_customer_profile_and_payments.sql
-- Non-empty customer username & profile avatar, avatars Storage bucket,
-- and QRIS / E-Wallet payment support in create_order RPC.
-- ============================================================================

-- 1. Add username & notification preference columns to profiles, ensure avatar_url non-empty
alter table public.profiles
  add column if not exists username text,
  add column if not exists notify_order_updates boolean not null default true,
  add column if not exists notify_promos boolean not null default true;

update public.profiles
set
  username = coalesce(
    nullif(trim(username), ''),
    lower(regexp_replace(coalesce(nullif(trim(full_name), ''), 'pelanggan'), '[^a-zA-Z0-9_]', '', 'g')) || '_' || substr(id::text, 1, 4)
  ),
  avatar_url = coalesce(
    nullif(trim(avatar_url), ''),
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&q=80&auto=format&fit=crop'
  )
where username is null or trim(username) = '' or avatar_url is null or trim(avatar_url) = '';

alter table public.profiles
  alter column avatar_url set default 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&q=80&auto=format&fit=crop';

alter table public.profiles
  drop constraint if exists chk_profiles_non_empty_username_avatar;

alter table public.profiles
  add constraint chk_profiles_non_empty_username_avatar
  check (
    (username is null or length(trim(username)) >= 3)
    and (avatar_url is not null and length(trim(avatar_url)) > 0)
  );

-- Update handle_new_user trigger so every newly registered user starts with a valid username & avatar
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text;
  v_base_user text;
begin
  v_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    split_part(coalesce(new.email, 'pelanggan'), '@', 1)
  );
  v_base_user := lower(regexp_replace(v_name, '[^a-zA-Z0-9_]', '', 'g'));
  if length(v_base_user) < 3 then
    v_base_user := 'user_' || substr(new.id::text, 1, 6);
  end if;

  insert into public.profiles (id, full_name, username, phone, avatar_url, role)
  values (
    new.id,
    v_name,
    v_base_user,
    new.raw_user_meta_data ->> 'phone',
    coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'avatar_url'), ''),
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&q=80&auto=format&fit=crop'
    ),
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- 2. Public avatars bucket for customer profile photo uploads
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists "storage_public_read_avatars" on storage.objects;
create policy "storage_public_read_avatars"
  on storage.objects for select
  using (bucket_id = 'avatars');

drop policy if exists "storage_authenticated_upload_own_avatar" on storage.objects;
create policy "storage_authenticated_upload_own_avatar"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- 3. Restrict customer create_order RPC strictly to QRIS and E-Wallet payments
create or replace function public.create_order(
  p_merchant_id uuid,
  p_items jsonb,
  p_delivery_label text,
  p_delivery_address text,
  p_delivery_lat double precision,
  p_delivery_lng double precision,
  p_delivery_notes text default null,
  p_payment_method public.payment_method default 'qris',
  p_notes text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_customer_id uuid := auth.uid();
  v_merchant record;
  v_settings record;
  v_item jsonb;
  v_menu record;
  v_qty integer;
  v_subtotal integer := 0;
  v_distance_km double precision;
  v_delivery_fee integer;
  v_service_fee integer;
  v_total integer;
  v_order_id uuid;
begin
  if v_customer_id is null then
    raise exception 'Silakan masuk sebagai Pelanggan terlebih dahulu.';
  end if;

  if p_payment_method not in ('qris', 'ewallet') then
    raise exception 'Pembayaran hanya dapat dilakukan melalui QRIS atau Transfer E-Wallet.';
  end if;

  if exists (select 1 from public.profiles where id = v_customer_id and is_suspended = true) then
    raise exception 'Akun Anda sedang ditangguhkan.';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Keranjang pesanan tidak boleh kosong.';
  end if;

  select * into v_merchant from public.merchants where id = p_merchant_id;
  if not found or v_merchant.is_verified = false then
    raise exception 'Toko tidak ditemukan atau belum terverifikasi.';
  end if;
  if v_merchant.is_open = false then
    raise exception 'Maaf, toko sedang tutup saat ini.';
  end if;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := coalesce((v_item ->> 'qty')::integer, 0);
    if v_qty <= 0 or v_qty > 99 then
      raise exception 'Jumlah item pesanan tidak valid.';
    end if;

    select * into v_menu
    from public.menu_items
    where id = (v_item ->> 'menu_item_id')::uuid
      and merchant_id = p_merchant_id;

    if not found or v_menu.approval_status <> 'approved' or v_menu.is_available = false then
      raise exception 'Salah satu produk tidak tersedia.';
    end if;

    v_subtotal := v_subtotal + (v_menu.price * v_qty);
  end loop;

  select * into v_settings from public.app_settings where id = 1;
  v_distance_km := public.haversine_km(v_merchant.lat, v_merchant.lng, p_delivery_lat, p_delivery_lng);
  v_delivery_fee := coalesce(v_settings.base_delivery_fee, 5000)
    + (ceil(greatest(0, v_distance_km - 1.0))::integer * coalesce(v_settings.per_km_fee, 2000));
  v_service_fee := coalesce(v_settings.service_fee, 1500);
  v_total := v_subtotal + v_delivery_fee + v_service_fee;

  insert into public.orders (
    customer_id,
    merchant_id,
    status,
    subtotal,
    delivery_fee,
    service_fee,
    total,
    delivery_label,
    delivery_address,
    delivery_lat,
    delivery_lng,
    delivery_notes,
    payment_method,
    payment_status,
    paid_at,
    notes
  )
  values (
    v_customer_id,
    p_merchant_id,
    'paid',
    v_subtotal,
    v_delivery_fee,
    v_service_fee,
    v_total,
    p_delivery_label,
    p_delivery_address,
    p_delivery_lat,
    p_delivery_lng,
    p_delivery_notes,
    p_payment_method,
    'paid',
    now(),
    p_notes
  )
  returning id into v_order_id;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    select * into v_menu
    from public.menu_items
    where id = (v_item ->> 'menu_item_id')::uuid
      and merchant_id = p_merchant_id;

    insert into public.order_items (order_id, menu_item_id, name, price, qty, notes)
    values (
      v_order_id,
      v_menu.id,
      v_menu.name,
      v_menu.price,
      (v_item ->> 'qty')::integer,
      nullif(trim(coalesce(v_item ->> 'notes', '')), '')
    );
  end loop;

  insert into public.notifications (user_id, title, body, link)
  values (
    v_merchant.owner_id,
    'Pesanan Baru Terbayar!',
    'Pesanan baru senilai Rp ' || to_char(v_total, 'FM999G999G999') || ' telah dibayar via ' || upper(p_payment_method::text) || '.',
    '/merchant/orders'
  );

  return v_order_id;
end;
$$;

