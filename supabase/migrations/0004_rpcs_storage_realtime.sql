-- ============================================================================
-- 0004_rpcs_storage_realtime.sql
-- Order Creation RPC, Atomic Driver Claim RPC, Storage Buckets, & Realtime
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Haversine Distance Helper (kilometers)
-- ----------------------------------------------------------------------------
create or replace function public.haversine_km(
  lat1 double precision,
  lng1 double precision,
  lat2 double precision,
  lng2 double precision
)
returns double precision
language sql
immutable
as $$
  select 6371.0 * 2.0 * asin(
    sqrt(
      power(sin(radians((lat2 - lat1) / 2.0)), 2) +
      cos(radians(lat1)) * cos(radians(lat2)) *
      power(sin(radians((lng2 - lng1) / 2.0)), 2)
    )
  );
$$;

-- ----------------------------------------------------------------------------
-- 2. Server-Validated Order Creation RPC
-- Recalculates all item prices & delivery fees strictly on the server.
-- ----------------------------------------------------------------------------
create or replace function public.create_order(
  p_merchant_id uuid,
  p_items jsonb,
  p_delivery_label text,
  p_delivery_address text,
  p_delivery_lat double precision,
  p_delivery_lng double precision,
  p_delivery_notes text default null,
  p_payment_method public.payment_method default 'cod',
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
  v_initial_status public.order_status;
begin
  if v_customer_id is null then
    raise exception 'Silakan masuk terlebih dahulu untuk membuat pesanan.';
  end if;

  if exists (select 1 from public.profiles where id = v_customer_id and is_suspended = true) then
    raise exception 'Akun Anda sedang ditangguhkan.';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Keranjang pesanan tidak boleh kosong.';
  end if;

  select * into v_merchant
  from public.merchants
  where id = p_merchant_id;

  if not found then
    raise exception 'Toko tidak ditemukan.';
  end if;

  if v_merchant.is_verified = false then
    raise exception 'Toko belum terverifikasi.';
  end if;

  if v_merchant.is_open = false then
    raise exception 'Maaf, toko sedang tutup saat ini.';
  end if;

  -- Validate every item belongs to merchant, is approved & available, sum subtotal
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

    if not found then
      raise exception 'Salah satu menu tidak ditemukan di toko ini.';
    end if;

    if v_menu.approval_status <> 'approved' or v_menu.is_available = false then
      raise exception 'Menu "%" sedang tidak tersedia.', v_menu.name;
    end if;

    v_subtotal := v_subtotal + (v_menu.price * v_qty);
  end loop;

  select * into v_settings from public.app_settings where id = 1;
  v_distance_km := public.haversine_km(v_merchant.lat, v_merchant.lng, p_delivery_lat, p_delivery_lng);
  v_delivery_fee := coalesce(v_settings.base_delivery_fee, 5000)
    + (ceil(greatest(0, v_distance_km - 1.0))::integer * coalesce(v_settings.per_km_fee, 2000));
  v_service_fee := coalesce(v_settings.service_fee, 1500);
  v_total := v_subtotal + v_delivery_fee + v_service_fee;

  v_initial_status := case when p_payment_method = 'cod' then 'pending_payment' else 'pending_payment' end;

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
    notes
  )
  values (
    v_customer_id,
    p_merchant_id,
    v_initial_status,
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
    'pending',
    p_notes
  )
  returning id into v_order_id;

  -- Insert order_items snapshots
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

  -- Notify merchant of new order
  insert into public.notifications (user_id, title, body, link)
  values (
    v_merchant.owner_id,
    'Pesanan Baru Masuk!',
    'Ada pesanan baru senilai Rp ' || to_char(v_total, 'FM999G999G999') || '. Segera konfirmasi.',
    '/merchant/orders'
  );

  return v_order_id;
end;
$$;

grant execute on function public.create_order(
  uuid, jsonb, text, text, double precision, double precision, text, public.payment_method, text
) to authenticated;

-- ----------------------------------------------------------------------------
-- 3. Atomic Driver Order Claim RPC
-- ----------------------------------------------------------------------------
create or replace function public.claim_order(p_order_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_driver_id uuid := auth.uid();
  v_driver record;
  v_updated_id uuid;
begin
  if v_driver_id is null then
    return jsonb_build_object('success', false, 'message', 'Silakan masuk sebagai driver terlebih dahulu.');
  end if;

  select * into v_driver from public.drivers where id = v_driver_id;
  if not found or v_driver.is_verified = false then
    return jsonb_build_object('success', false, 'message', 'Akun driver Anda belum terverifikasi admin.');
  end if;

  if v_driver.is_online = false then
    return jsonb_build_object('success', false, 'message', 'Aktifkan status Online sebelum mengambil pesanan.');
  end if;

  if exists (
    select 1 from public.orders
    where driver_id = v_driver_id
      and status in ('driver_assigned', 'picked_up')
  ) then
    return jsonb_build_object('success', false, 'message', 'Selesaikan pengantaran aktif Anda terlebih dahulu.');
  end if;

  update public.orders
  set
    driver_id = v_driver_id,
    status = 'driver_assigned',
    driver_assigned_at = now()
  where id = p_order_id
    and driver_id is null
    and status = 'ready'
  returning id into v_updated_id;

  if v_updated_id is null then
    return jsonb_build_object('success', false, 'message', 'Pesanan sudah diambil driver lain');
  end if;

  return jsonb_build_object('success', true, 'order_id', v_updated_id, 'message', 'Pesanan berhasil diambil!');
end;
$$;

grant execute on function public.claim_order(uuid) to authenticated;

-- ----------------------------------------------------------------------------
-- 4. Storage Buckets & Policies
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('menu-images', 'menu-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('merchant-images', 'merchant-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('ktm', 'ktm', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- Public read for menu-images & merchant-images
create policy "storage_public_read_menu_merchant"
  on storage.objects for select
  using (bucket_id in ('menu-images', 'merchant-images'));

create policy "storage_merchant_upload_images"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id in ('menu-images', 'merchant-images')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "storage_merchant_update_delete_own_images"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id in ('menu-images', 'merchant-images')
    and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
  );

-- Private KTM bucket: owner & admin read only
create policy "storage_ktm_read_owner_or_admin"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'ktm'
    and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
  );

create policy "storage_ktm_upload_owner"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'ktm'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ----------------------------------------------------------------------------
-- 5. Enable Supabase Realtime on orders & notifications
-- ----------------------------------------------------------------------------
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'orders'
  ) then
    alter publication supabase_realtime add table public.orders;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'notifications'
  ) then
    alter publication supabase_realtime add table public.notifications;
  end if;
end $$;

