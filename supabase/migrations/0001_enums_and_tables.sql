-- ============================================================================
-- 0001_enums_and_tables.sql
-- PADAMARA Campus Food Delivery Platform — Core Enums & Schema
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- Enums
-- ----------------------------------------------------------------------------
create type public.user_role as enum (
  'customer',
  'merchant',
  'driver',
  'admin'
);

create type public.order_status as enum (
  'pending_payment',
  'paid',
  'accepted',
  'preparing',
  'ready',
  'driver_assigned',
  'picked_up',
  'delivered',
  'cancelled'
);

create type public.approval_status as enum (
  'pending',
  'approved',
  'rejected'
);

create type public.payment_method as enum (
  'cod',
  'qris',
  'ewallet',
  'va'
);

create type public.payment_status as enum (
  'pending',
  'paid',
  'failed',
  'refunded'
);

-- ----------------------------------------------------------------------------
-- 1. profiles
-- ----------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  phone text,
  avatar_url text,
  role public.user_role not null default 'customer',
  is_suspended boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_profiles_role on public.profiles (role);

-- ----------------------------------------------------------------------------
-- 2. addresses
-- ----------------------------------------------------------------------------
create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  label text not null,
  address text not null,
  lat double precision not null,
  lng double precision not null,
  notes text,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

create index idx_addresses_user_id on public.addresses (user_id);

-- ----------------------------------------------------------------------------
-- 3. merchants
-- ----------------------------------------------------------------------------
create table public.merchants (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references public.profiles (id) on delete cascade,
  name text not null,
  slug text not null unique,
  description text,
  address text not null,
  lat double precision not null default -6.3606,
  lng double precision not null default 106.8272,
  logo_url text,
  cover_url text,
  category text not null default 'nasi-lauk',
  opening_hours jsonb not null default '{
    "monday": {"open": "08:00", "close": "21:00", "closed": false},
    "tuesday": {"open": "08:00", "close": "21:00", "closed": false},
    "wednesday": {"open": "08:00", "close": "21:00", "closed": false},
    "thursday": {"open": "08:00", "close": "21:00", "closed": false},
    "friday": {"open": "08:00", "close": "21:00", "closed": false},
    "saturday": {"open": "09:00", "close": "21:00", "closed": false},
    "sunday": {"open": "09:00", "close": "20:00", "closed": false}
  }'::jsonb,
  is_open boolean not null default true,
  is_verified boolean not null default false,
  rejection_reason text,
  reviewed_by uuid references public.profiles (id) on delete set null,
  reviewed_at timestamptz,
  rating_avg numeric(3, 2) not null default 0.00,
  rating_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_merchants_verified_open on public.merchants (is_verified, is_open);
create index idx_merchants_category on public.merchants (category);

-- ----------------------------------------------------------------------------
-- 4. menu_categories
-- ----------------------------------------------------------------------------
create table public.menu_categories (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references public.merchants (id) on delete cascade,
  name text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index idx_menu_categories_merchant on public.menu_categories (merchant_id, sort_order);

-- ----------------------------------------------------------------------------
-- 5. menu_items
-- ----------------------------------------------------------------------------
create table public.menu_items (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references public.merchants (id) on delete cascade,
  category_id uuid references public.menu_categories (id) on delete set null,
  name text not null,
  description text,
  price integer not null check (price > 0),
  image_url text,
  is_available boolean not null default true,
  approval_status public.approval_status not null default 'pending',
  rejection_reason text,
  reviewed_by uuid references public.profiles (id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_menu_items_merchant on public.menu_items (merchant_id);
create index idx_menu_items_approval on public.menu_items (approval_status, is_available);

-- ----------------------------------------------------------------------------
-- 6. drivers
-- ----------------------------------------------------------------------------
create table public.drivers (
  id uuid primary key references public.profiles (id) on delete cascade,
  student_id text not null,
  university text not null,
  ktm_url text not null,
  is_verified boolean not null default false,
  rejection_reason text,
  reviewed_by uuid references public.profiles (id) on delete set null,
  reviewed_at timestamptz,
  is_online boolean not null default false,
  current_lat double precision,
  current_lng double precision,
  rating_avg numeric(3, 2) not null default 0.00,
  rating_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_drivers_verified_online on public.drivers (is_verified, is_online);

-- ----------------------------------------------------------------------------
-- 7. orders
-- ----------------------------------------------------------------------------
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique default ('PDM-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))),
  customer_id uuid not null references public.profiles (id) on delete restrict,
  merchant_id uuid not null references public.merchants (id) on delete restrict,
  driver_id uuid references public.drivers (id) on delete set null,
  status public.order_status not null default 'pending_payment',
  subtotal integer not null check (subtotal >= 0),
  delivery_fee integer not null check (delivery_fee >= 0),
  service_fee integer not null check (service_fee >= 0),
  total integer not null check (total >= 0),
  delivery_label text,
  delivery_address text not null,
  delivery_lat double precision not null,
  delivery_lng double precision not null,
  delivery_notes text,
  payment_method public.payment_method not null default 'cod',
  payment_status public.payment_status not null default 'pending',
  notes text,
  cancel_reason text,
  cancelled_by uuid references public.profiles (id) on delete set null,
  paid_at timestamptz,
  accepted_at timestamptz,
  preparing_at timestamptz,
  ready_at timestamptz,
  driver_assigned_at timestamptz,
  picked_up_at timestamptz,
  delivered_at timestamptz,
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_orders_customer on public.orders (customer_id, created_at desc);
create index idx_orders_merchant on public.orders (merchant_id, status, created_at desc);
create index idx_orders_driver on public.orders (driver_id, status);
create index idx_orders_ready_unassigned on public.orders (status) where status = 'ready' and driver_id is null;

-- ----------------------------------------------------------------------------
-- 8. order_items
-- ----------------------------------------------------------------------------
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  menu_item_id uuid references public.menu_items (id) on delete set null,
  name text not null,
  price integer not null check (price > 0),
  qty integer not null check (qty > 0),
  notes text,
  created_at timestamptz not null default now()
);

create index idx_order_items_order on public.order_items (order_id);

-- ----------------------------------------------------------------------------
-- 9. order_status_history
-- ----------------------------------------------------------------------------
create table public.order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  status public.order_status not null,
  changed_by uuid references public.profiles (id) on delete set null,
  note text,
  created_at timestamptz not null default now()
);

create index idx_order_status_history_order on public.order_status_history (order_id, created_at asc);

-- ----------------------------------------------------------------------------
-- 10. reviews
-- ----------------------------------------------------------------------------
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders (id) on delete cascade,
  customer_id uuid not null references public.profiles (id) on delete cascade,
  merchant_id uuid not null references public.merchants (id) on delete cascade,
  driver_id uuid references public.drivers (id) on delete set null,
  merchant_rating smallint not null check (merchant_rating between 1 and 5),
  driver_rating smallint check (driver_rating between 1 and 5),
  comment text,
  is_hidden boolean not null default false,
  created_at timestamptz not null default now()
);

create index idx_reviews_merchant on public.reviews (merchant_id, created_at desc);
create index idx_reviews_driver on public.reviews (driver_id);

-- ----------------------------------------------------------------------------
-- 11. driver_earnings
-- ----------------------------------------------------------------------------
create table public.driver_earnings (
  id uuid primary key default gen_random_uuid(),
  driver_id uuid not null references public.drivers (id) on delete cascade,
  order_id uuid not null unique references public.orders (id) on delete cascade,
  amount integer not null check (amount >= 0),
  commission_amount integer not null default 0 check (commission_amount >= 0),
  created_at timestamptz not null default now()
);

create index idx_driver_earnings_driver on public.driver_earnings (driver_id, created_at desc);

-- ----------------------------------------------------------------------------
-- 12. app_settings (singleton)
-- ----------------------------------------------------------------------------
create table public.app_settings (
  id integer primary key default 1 check (id = 1),
  base_delivery_fee integer not null default 5000 check (base_delivery_fee >= 0),
  per_km_fee integer not null default 2000 check (per_km_fee >= 0),
  commission_percent numeric(5, 2) not null default 10.00 check (commission_percent between 0 and 100),
  service_fee integer not null default 1500 check (service_fee >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.app_settings (id, base_delivery_fee, per_km_fee, commission_percent, service_fee)
values (1, 5000, 2000, 10.00, 1500)
on conflict (id) do nothing;

-- ----------------------------------------------------------------------------
-- 13. notifications
-- ----------------------------------------------------------------------------
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  body text not null,
  is_read boolean not null default false,
  link text,
  created_at timestamptz not null default now()
);

create index idx_notifications_user on public.notifications (user_id, is_read, created_at desc);

