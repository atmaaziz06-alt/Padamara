-- ============================================================================
-- PADAMARA Seed Data (supabase/seed.sql) — Toko Kelontong & Kebutuhan Harian
-- ============================================================================
-- 1. PROMOTE AN ADMIN USER (optional if creating your own admin):
--    update public.profiles
--    set role = 'admin'
--    where id = (select id from auth.users where email = 'admin@padamara.id');
--
-- 2. DEMO DATA SEED:
--    Run this entire script in Supabase SQL Editor after migrations 0001-0006.
--    All image URLs match src/config/media.ts.
--    Password for all seeded demo accounts: Padamara123!
-- ============================================================================

create extension if not exists "pgcrypto";

insert into public.app_settings (id, base_delivery_fee, per_km_fee, commission_percent, service_fee)
values (1, 5000, 2000, 10.00, 1500)
on conflict (id) do nothing;

do $$
declare
  v_pw text := crypt('Padamara123!', gen_salt('bf'));
  v_admin_id uuid := '10000000-0000-0000-0000-000000000001';
  v_cust1_id uuid := '20000000-0000-0000-0000-000000000001';
  v_cust2_id uuid := '20000000-0000-0000-0000-000000000002';
  v_drv1_id  uuid := '30000000-0000-0000-0000-000000000001';
  v_drv2_id  uuid := '30000000-0000-0000-0000-000000000002';

  v_m1_owner uuid := '40000000-0000-0000-0000-000000000001';
  v_m2_owner uuid := '40000000-0000-0000-0000-000000000002';
  v_m3_owner uuid := '40000000-0000-0000-0000-000000000003';
  v_m4_owner uuid := '40000000-0000-0000-0000-000000000004';
  v_m5_owner uuid := '40000000-0000-0000-0000-000000000005';
  v_m6_owner uuid := '40000000-0000-0000-0000-000000000006';
  v_m7_owner uuid := '40000000-0000-0000-0000-000000000007';
  v_m8_owner uuid := '40000000-0000-0000-0000-000000000008';

  v_m1_id uuid := '50000000-0000-0000-0000-000000000001';
  v_m2_id uuid := '50000000-0000-0000-0000-000000000002';
  v_m3_id uuid := '50000000-0000-0000-0000-000000000003';
  v_m4_id uuid := '50000000-0000-0000-0000-000000000004';
  v_m5_id uuid := '50000000-0000-0000-0000-000000000005';
  v_m6_id uuid := '50000000-0000-0000-0000-000000000006';
  v_m7_id uuid := '50000000-0000-0000-0000-000000000007';
  v_m8_id uuid := '50000000-0000-0000-0000-000000000008';

  v_cat uuid;
  v_ord1 uuid := '60000000-0000-0000-0000-000000000001';
  v_ord2 uuid := '60000000-0000-0000-0000-000000000002';
begin
  -- Upsert demo auth.users with non-null GoTrue token fields
  insert into auth.users (
    id, instance_id, aud, role, email, encrypted_password,
    email_confirmed_at, confirmation_token, recovery_token,
    email_change_token_new, email_change,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at
  )
  values
    (v_admin_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'admin@padamara.id', v_pw, now(), '', '', '', '', '{"provider":"email","providers":["email"]}', '{"full_name":"Admin Padamara"}', now(), now()),
    (v_cust1_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'nadia@mahasiswa.id', v_pw, now(), '', '', '', '', '{"provider":"email","providers":["email"]}', '{"full_name":"Nadia Kusuma","phone":"081234560001"}', now(), now()),
    (v_cust2_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'bima@mahasiswa.id', v_pw, now(), '', '', '', '', '{"provider":"email","providers":["email"]}', '{"full_name":"Bima Pratama","phone":"081234560002"}', now(), now()),
    (v_drv1_id,  '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'dimas.driver@mahasiswa.id', v_pw, now(), '', '', '', '', '{"provider":"email","providers":["email"]}', '{"full_name":"Dimas Saputra","phone":"081234560011"}', now(), now()),
    (v_drv2_id,  '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'farhan.driver@mahasiswa.id', v_pw, now(), '', '', '', '', '{"provider":"email","providers":["email"]}', '{"full_name":"Farhan Hakim","phone":"081234560012"}', now(), now()),
    (v_m1_owner, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'kelontong@padamara.id', v_pw, now(), '', '', '', '', '{"provider":"email","providers":["email"]}', '{"full_name":"Ibu Sari","phone":"081234560101"}', now(), now()),
    (v_m2_owner, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'sembako@padamara.id', v_pw, now(), '', '', '', '', '{"provider":"email","providers":["email"]}', '{"full_name":"Pak Budi","phone":"081234560102"}', now(), now()),
    (v_m3_owner, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'kios@padamara.id', v_pw, now(), '', '', '', '', '{"provider":"email","providers":["email"]}', '{"full_name":"Mas Joko","phone":"081234560103"}', now(), now()),
    (v_m4_owner, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'murahjaya@padamara.id', v_pw, now(), '', '', '', '', '{"provider":"email","providers":["email"]}', '{"full_name":"Bu Rini","phone":"081234560104"}', now(), now()),
    (v_m5_owner, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'ningsih@padamara.id', v_pw, now(), '', '', '', '', '{"provider":"email","providers":["email"]}', '{"full_name":"Bu Ningsih","phone":"081234560105"}', now(), now()),
    (v_m6_owner, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'minimart@padamara.id', v_pw, now(), '', '', '', '', '{"provider":"email","providers":["email"]}', '{"full_name":"Raka Asrama","phone":"081234560106"}', now(), now()),
    (v_m7_owner, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'snack@padamara.id', v_pw, now(), '', '', '', '', '{"provider":"email","providers":["email"]}', '{"full_name":"Dinda Kios","phone":"081234560107"}', now(), now()),
    (v_m8_owner, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'kos@padamara.id', v_pw, now(), '', '', '', '', '{"provider":"email","providers":["email"]}', '{"full_name":"Bang Hendra","phone":"081234560108"}', now(), now())
  on conflict (id) do update set
    email = excluded.email,
    encrypted_password = excluded.encrypted_password,
    email_confirmed_at = coalesce(auth.users.email_confirmed_at, now()),
    confirmation_token = '',
    recovery_token = '',
    email_change_token_new = '',
    email_change = '',
    raw_app_meta_data = excluded.raw_app_meta_data,
    raw_user_meta_data = excluded.raw_user_meta_data,
    updated_at = now();

  -- Ensure auth.identities rows exist so GoTrue signInWithPassword works cleanly
  insert into auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  )
  select
    gen_random_uuid(),
    u.id,
    jsonb_build_object(
      'sub', u.id::text,
      'email', u.email,
      'email_verified', true,
      'phone_verified', false
    ),
    'email',
    u.id::text,
    now(),
    now(),
    now()
  from auth.users u
  where u.id in (
    v_admin_id, v_cust1_id, v_cust2_id, v_drv1_id, v_drv2_id,
    v_m1_owner, v_m2_owner, v_m3_owner, v_m4_owner, v_m5_owner, v_m6_owner, v_m7_owner, v_m8_owner
  )
  on conflict (provider_id, provider) do update set
    identity_data = excluded.identity_data,
    updated_at = now();

  -- Ensure profiles exist and have matching roles
  insert into public.profiles (id, full_name, username, phone, role)
  values
    (v_admin_id, 'Admin Padamara', 'admin_padamara', '081234560000', 'admin'),
    (v_cust1_id, 'Nadia Kusuma', 'nadia_kusuma', '081234560001', 'customer'),
    (v_cust2_id, 'Bima Pratama', 'bima_pratama', '081234560002', 'customer'),
    (v_drv1_id,  'Dimas Saputra', 'dimas_driver', '081234560011', 'driver'),
    (v_drv2_id,  'Farhan Hakim', 'farhan_driver', '081234560012', 'driver'),
    (v_m1_owner, 'Ibu Sari', 'ibu_sari', '081234560101', 'merchant'),
    (v_m2_owner, 'Pak Budi', 'pak_budi', '081234560102', 'merchant'),
    (v_m3_owner, 'Mas Joko', 'mas_joko', '081234560103', 'merchant'),
    (v_m4_owner, 'Bu Rini', 'bu_rini', '081234560104', 'merchant'),
    (v_m5_owner, 'Bu Ningsih', 'bu_ningsih', '081234560105', 'merchant'),
    (v_m6_owner, 'Raka Asrama', 'raka_asrama', '081234560106', 'merchant'),
    (v_m7_owner, 'Dinda Kios', 'dinda_kios', '081234560107', 'merchant'),
    (v_m8_owner, 'Bang Hendra', 'bang_hendra', '081234560108', 'merchant')
  on conflict (id) do update set
    role = excluded.role,
    full_name = excluded.full_name,
    username = coalesce(public.profiles.username, excluded.username),
    phone = coalesce(public.profiles.phone, excluded.phone);

  insert into public.addresses (user_id, label, address, lat, lng, notes, is_default)
  values (v_cust1_id, 'Kos Putri Melati', 'Jl. Kampus Utama Gang 3 No. 12', -6.3621, 106.8245, 'Titip di depan gerbang hijau', true)
  on conflict do nothing;

  insert into public.drivers (id, student_id, university, ktm_url, is_verified, is_online, current_lat, current_lng, rating_avg, rating_count)
  values
    (v_drv1_id, '210678912', 'Universitas Padamara', '30000000-0000-0000-0000-000000000001/ktm-demo.jpg', true, true, -6.3610, 106.8260, 4.95, 28),
    (v_drv2_id, '220681234', 'Universitas Padamara', '30000000-0000-0000-0000-000000000002/ktm-demo.jpg', false, false, null, null, 0.00, 0)
  on conflict (id) do nothing;

  -- 8 Verified Toko Kelontong (matching src/config/media.ts)
  insert into public.merchants (id, owner_id, name, slug, description, address, lat, lng, logo_url, cover_url, category, is_open, is_verified, rating_avg, rating_count)
  values
    (v_m1_id, v_m1_owner, 'Toko Kelontong Padamara', 'toko-kelontong-padamara', 'Toko kelontong lengkap menyediakan beras, minyak, telur, mie instan, dan kebutuhan harian mahasiswa.', 'Jl. Kampus Pusat Blok A No. 2', -6.3602, 106.8270, 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=300&q=80&auto=format&fit=crop', 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=900&q=80&auto=format&fit=crop', 'sembako', true, true, 4.90, 214),
    (v_m2_id, v_m2_owner, 'Warung Sembako Berkah', 'warung-sembako-berkah', 'Sembako harga grosir, minyak goreng, gula pasir, bumbu dapur, dan air galon.', 'Jl. Margonda Kampus No. 14', -6.3592, 106.8285, 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=300&q=80&auto=format&fit=crop', 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=900&q=80&auto=format&fit=crop', 'sembako', true, true, 4.80, 342),
    (v_m3_id, v_m3_owner, 'Kios Harian Kampus', 'kios-harian-kampus', 'Snack warung, kopi sachet renceng, mie instan, dan minuman dingin siap antar.', 'Gerbang Barat Kampus No. 7', -6.3635, 106.8230, 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?w=300&q=80&auto=format&fit=crop', 'https://images.unsplash.com/photo-1534723452862-4c874018d66d?w=900&q=80&auto=format&fit=crop', 'camilan', true, true, 4.75, 158),
    (v_m4_id, v_m4_owner, 'Toko Kelontong Murah Jaya', 'toko-murah-jaya', 'Bumbu dapur lengkap, kecap, saus, deterjen, dan kebutuhan rumah tangga kos.', 'Teras Gerbang Timur No. 5', -6.3612, 106.8278, 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=300&q=80&auto=format&fit=crop', 'https://images.unsplash.com/photo-1588964895597-cfccd6e2dbf9?w=900&q=80&auto=format&fit=crop', 'dapur-bumbu', true, true, 4.92, 186),
    (v_m5_id, v_m5_owner, 'Warung Kelontong Bu Ningsih', 'kelontong-bu-ningsih', 'Roti tawar, selai, telur ayam segar, teh celup, dan kebutuhan sarapan.', 'Kantin Timur Blok C', -6.3588, 106.8255, 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=300&q=80&auto=format&fit=crop', 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=900&q=80&auto=format&fit=crop', 'roti-sarapan', true, true, 4.82, 112),
    (v_m6_id, v_m6_owner, 'Minimart Asrama Mahasiswa', 'minimart-asrama', 'Sabun mandi, sampo, pasta gigi, tisu, susu UHT, dan alat tulis mahasiswa.', 'Area Asrama Mahasiswa No. 3', -6.3648, 106.8215, 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=300&q=80&auto=format&fit=crop', 'https://images.unsplash.com/photo-1601599561213-832382fd07ba?w=900&q=80&auto=format&fit=crop', 'sabun-mandi', true, true, 4.85, 95),
    (v_m7_id, v_m7_owner, 'Kios Snack & Minuman Dingin', 'kios-snack-minuman', 'Air mineral botolan, teh melati dingin, keripik kentang, dan biskuit.', 'Ruko Kukusan No. 9', -6.3622, 106.8290, 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=300&q=80&auto=format&fit=crop', 'https://images.unsplash.com/photo-1580913428735-bd3c269d6a82?w=900&q=80&auto=format&fit=crop', 'minuman', true, true, 4.90, 74),
    (v_m8_id, v_m8_owner, 'Toko Kebutuhan Kos & Kebersihan', 'toko-kebutuhan-kos', 'Deterjen cair, pewangi pakaian, tisu wajah, dan paket ATK kuliah.', 'Gerbang Selatan No. 11', -6.3655, 106.8262, 'https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?w=300&q=80&auto=format&fit=crop', 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=900&q=80&auto=format&fit=crop', 'kebersihan', true, true, 4.78, 130)
  on conflict (id) do update set
    name = excluded.name,
    slug = excluded.slug,
    description = excluded.description,
    address = excluded.address,
    logo_url = excluded.logo_url,
    cover_url = excluded.cover_url,
    category = excluded.category,
    is_verified = true;

  if not exists (select 1 from public.menu_items limit 1) then
    insert into public.menu_categories (merchant_id, name, sort_order) values (v_m1_id, 'Sembako Utama', 1) returning id into v_cat;
    insert into public.menu_items (merchant_id, category_id, name, description, price, image_url, approval_status, reviewed_by, reviewed_at) values
      (v_m1_id, v_cat, 'Beras Pulen Premium 5 kg', 'Beras putih pulen bersih tanpa pemutih, kemasan karung 5 kg.', 74000, 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=800&q=80&auto=format&fit=crop', 'approved', v_admin_id, now()),
      (v_m1_id, v_cat, 'Minyak Goreng Pouch 1 Liter', 'Minyak goreng kelapa sawit jernih 2x penyaringan kemasan 1L.', 18500, 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=800&q=80&auto=format&fit=crop', 'approved', v_admin_id, now()),
      (v_m1_id, v_cat, 'Telur Ayam Negeri Segar 1 kg', 'Telur ayam negeri pilihan segar isi 15–16 butir per kg.', 29000, 'https://images.unsplash.com/photo-1506976785307-8732e854ad03?w=800&q=80&auto=format&fit=crop', 'approved', v_admin_id, now()),
      (v_m1_id, v_cat, 'Gula Pasir Kristal Putih 1 kg', 'Gula pasir tebu asli kemasan higienis 1 kg.', 17500, 'https://images.unsplash.com/photo-1581441363689-1f3c3c414635?w=800&q=80&auto=format&fit=crop', 'approved', v_admin_id, now()),
      (v_m1_id, v_cat, 'Paket Mie Instan Goreng (5 pcs)', 'Paket hemat 5 bungkus mie instan goreng favorit anak kos.', 17500, 'https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?w=800&q=80&auto=format&fit=crop', 'approved', v_admin_id, now()),
      (v_m1_id, v_cat, 'Tepung Terigu Serbaguna 1 kg', 'Produk baru menunggu persetujuan admin: tepung terigu protein sedang.', 14000, 'https://images.unsplash.com/photo-1627485937980-221c88ac04f9?w=800&q=80&auto=format&fit=crop', 'pending', null, null);

    insert into public.menu_categories (merchant_id, name, sort_order) values (v_m2_id, 'Bahan Dapur & Galon', 1) returning id into v_cat;
    insert into public.menu_items (merchant_id, category_id, name, description, price, image_url, approval_status, reviewed_by, reviewed_at) values
      (v_m2_id, v_cat, 'Minyak Goreng Kemasan 2 Liter', 'Minyak goreng jernih kemasan hemat 2 liter.', 36000, 'https://images.unsplash.com/photo-1620706857370-e1b9770e8bb1?w=800&q=80&auto=format&fit=crop', 'approved', v_admin_id, now()),
      (v_m2_id, v_cat, 'Air Mineral Galon 19 Liter', 'Isi ulang/tukar galon air mineral segar untuk kebutuhan kos.', 22000, 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=800&q=80&auto=format&fit=crop', 'approved', v_admin_id, now()),
      (v_m2_id, v_cat, 'Kecap Manis Kedelai Hitam 275ml', 'Kecap manis kental gurih dari kedelai hitam pilihan.', 16500, 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=800&q=80&auto=format&fit=crop', 'approved', v_admin_id, now()),
      (v_m2_id, v_cat, 'Saus Sambal Ekstra Pedas 335ml', 'Saus sambal botol cocok untuk gorengan dan mie instan.', 15500, 'https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?w=800&q=80&auto=format&fit=crop', 'pending', null, null);

    insert into public.menu_categories (merchant_id, name, sort_order) values (v_m3_id, 'Snack & Seduhan', 1) returning id into v_cat;
    insert into public.menu_items (merchant_id, category_id, name, description, price, image_url, approval_status, reviewed_by, reviewed_at) values
      (v_m3_id, v_cat, 'Kopi Susu Sachet (1 Renceng)', '10 sachet kopi susu gula aren praktis tinggal seduh.', 16000, 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=800&q=80&auto=format&fit=crop', 'approved', v_admin_id, now()),
      (v_m3_id, v_cat, 'Keripik Kentang Renyah 68g', 'Keripik kentang rasa rumput laut teman belajar malam.', 11500, 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=800&q=80&auto=format&fit=crop', 'approved', v_admin_id, now()),
      (v_m3_id, v_cat, 'Biskuit Cokelat Krim', 'Biskuit renyah berlapis krim cokelat kemasan keluarga.', 12000, 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=800&q=80&auto=format&fit=crop', 'approved', v_admin_id, now());

    insert into public.menu_categories (merchant_id, name, sort_order) values (v_m6_id, 'Kebutuhan Kos & Mandi', 1) returning id into v_cat;
    insert into public.menu_items (merchant_id, category_id, name, description, price, image_url, approval_status, reviewed_by, reviewed_at) values
      (v_m6_id, v_cat, 'Sabun Mandi Cair Refill 450ml', 'Sabun mandi cair lembut dengan aroma alami menyegarkan.', 24500, 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&q=80&auto=format&fit=crop', 'approved', v_admin_id, now()),
      (v_m6_id, v_cat, 'Susu UHT Full Cream 1 Liter', 'Susu UHT segar kemasan 1 liter untuk stok kulkas kos.', 19500, 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=800&q=80&auto=format&fit=crop', 'approved', v_admin_id, now()),
      (v_m6_id, v_cat, 'Deterjen Cair Konsentrat 750ml', 'Deterjen cair wangi tahan lama, lembut di tangan.', 21000, 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=800&q=80&auto=format&fit=crop', 'approved', v_admin_id, now()),
      (v_m6_id, v_cat, 'Buku Tulis Kampus + Pulpen Gel', 'Paket 3 buku tulis garis + 2 pulpen gel tinta hitam.', 15000, 'https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?w=800&q=80&auto=format&fit=crop', 'approved', v_admin_id, now());
  end if;

  insert into public.orders (
    id, order_number, customer_id, merchant_id, driver_id, status,
    subtotal, delivery_fee, service_fee, total,
    delivery_label, delivery_address, delivery_lat, delivery_lng,
    payment_method, payment_status, paid_at, accepted_at, preparing_at, ready_at
  )
  values
    (v_ord1, 'PDM-DEMO0001', v_cust1_id, v_m1_id, null, 'ready', 47500, 5000, 1500, 54000, 'Kos Putri Melati', 'Jl. Kampus Utama Gang 3 No. 12', -6.3621, 106.8245, 'qris', 'paid', now() - interval '16 minutes', now() - interval '15 minutes', now() - interval '10 minutes', now() - interval '2 minutes'),
    (v_ord2, 'PDM-DEMO0002', v_cust2_id, v_m2_id, v_drv1_id, 'delivered', 58000, 5000, 1500, 64500, 'Asrama Putra Blok B', 'Jl. Kampus Utara No. 8', -6.3614, 106.8276, 'ewallet', 'paid', now() - interval '2 hours', now() - interval '2 hours', now() - interval '110 minutes', now() - interval '95 minutes')
  on conflict (id) do nothing;
end $$;
