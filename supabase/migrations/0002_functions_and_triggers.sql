-- ============================================================================
-- 0002_functions_and_triggers.sql
-- Security Helpers, Profile Auto-Creation, Product Approval Workflow,
-- Role Protection, Order State Machine & Rating Triggers
-- ============================================================================

-- Helper: Check if current authenticated user is an active admin
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
      and is_suspended = false
  );
$$;

-- Helper: Auto-update updated_at timestamp
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger trg_merchants_updated_at
  before update on public.merchants
  for each row execute function public.set_updated_at();

create trigger trg_menu_items_updated_at
  before update on public.menu_items
  for each row execute function public.set_updated_at();

create trigger trg_drivers_updated_at
  before update on public.drivers
  for each row execute function public.set_updated_at();

create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

create trigger trg_app_settings_updated_at
  before update on public.app_settings
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 1. Auto-create profile on auth.users insert (always defaults to 'customer')
-- ----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, phone, avatar_url, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(coalesce(new.email, ''), '@', 1)),
    new.raw_user_meta_data ->> 'phone',
    new.raw_user_meta_data ->> 'avatar_url',
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 2. Prevent users from changing their own role or suspension flag
-- ----------------------------------------------------------------------------
create or replace function public.guard_profile_sensitive_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Allow postgres/service_role (auth.uid() is null) or active admins
  if auth.uid() is not null and not public.is_admin() then
    if new.role is distinct from old.role then
      raise exception 'Anda tidak diizinkan mengubah peran akun sendiri.';
    end if;
    if new.is_suspended is distinct from old.is_suspended then
      raise exception 'Anda tidak diizinkan mengubah status penangguhan akun.';
    end if;
  end if;
  return new;
end;
$$;

create trigger trg_guard_profile_sensitive_columns
  before update on public.profiles
  for each row execute function public.guard_profile_sensitive_columns();

-- ----------------------------------------------------------------------------
-- 3. Prevent merchants & drivers from self-verifying
-- ----------------------------------------------------------------------------
create or replace function public.guard_merchant_verification()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.is_verified is distinct from old.is_verified
      or new.rejection_reason is distinct from old.rejection_reason
      or new.reviewed_by is distinct from old.reviewed_by
      or new.reviewed_at is distinct from old.reviewed_at
      or new.rating_avg is distinct from old.rating_avg
      or new.rating_count is distinct from old.rating_count
    then
      raise exception 'Hanya admin yang dapat mengubah status verifikasi atau rating toko.';
    end if;
  elsif auth.uid() is not null and public.is_admin() then
    if new.is_verified is distinct from old.is_verified
      or new.rejection_reason is distinct from old.rejection_reason
    then
      if new.is_verified = false and new.rejection_reason is not null and length(trim(new.rejection_reason)) < 10 then
        raise exception 'Alasan penolakan minimal 10 karakter.';
      end if;
      new.reviewed_by := auth.uid();
      new.reviewed_at := now();
    end if;
  end if;
  return new;
end;
$$;

create trigger trg_guard_merchant_verification
  before update on public.merchants
  for each row execute function public.guard_merchant_verification();

create or replace function public.guard_driver_verification()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.is_verified is distinct from old.is_verified
      or new.rejection_reason is distinct from old.rejection_reason
      or new.reviewed_by is distinct from old.reviewed_by
      or new.reviewed_at is distinct from old.reviewed_at
      or new.rating_avg is distinct from old.rating_avg
      or new.rating_count is distinct from old.rating_count
    then
      raise exception 'Hanya admin yang dapat mengubah status verifikasi atau rating driver.';
    end if;

    if new.is_online = true and old.is_verified = false then
      raise exception 'Akun driver harus diverifikasi admin sebelum dapat online.';
    end if;
  elsif auth.uid() is not null and public.is_admin() then
    if new.is_verified is distinct from old.is_verified
      or new.rejection_reason is distinct from old.rejection_reason
    then
      if new.is_verified = false and new.rejection_reason is not null and length(trim(new.rejection_reason)) < 10 then
        raise exception 'Alasan penolakan minimal 10 karakter.';
      end if;
      new.reviewed_by := auth.uid();
      new.reviewed_at := now();
    end if;
  end if;
  return new;
end;
$$;

create trigger trg_guard_driver_verification
  before update on public.drivers
  for each row execute function public.guard_driver_verification();

-- ----------------------------------------------------------------------------
-- 4. Product Approval Workflow (CORE REQUIREMENT)
-- ----------------------------------------------------------------------------
create or replace function public.enforce_menu_item_approval()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Admin review flow
  if auth.uid() is not null and public.is_admin() then
    if new.approval_status is distinct from old.approval_status then
      if new.approval_status = 'rejected' then
        if new.rejection_reason is null or length(trim(new.rejection_reason)) < 10 then
          raise exception 'Alasan penolakan produk wajib diisi minimal 10 karakter.';
        end if;
      elsif new.approval_status = 'approved' then
        new.rejection_reason := null;
      end if;
      new.reviewed_by := auth.uid();
      new.reviewed_at := now();
    end if;
    return new;
  end if;

  -- Non-admin (merchant) update flow
  if auth.uid() is not null then
    -- Non-admins cannot directly alter review columns
    if new.approval_status is distinct from old.approval_status
      or new.rejection_reason is distinct from old.rejection_reason
      or new.reviewed_by is distinct from old.reviewed_by
      or new.reviewed_at is distinct from old.reviewed_at
    then
      raise exception 'Status persetujuan produk hanya dapat diubah oleh admin.';
    end if;

    -- Editing name, price, description, or image_url resets status to 'pending'
    -- Toggling is_available (stock) does NOT trigger re-approval.
    if new.name is distinct from old.name
      or new.price is distinct from old.price
      or new.description is distinct from old.description
      or new.image_url is distinct from old.image_url
    then
      new.approval_status := 'pending';
      new.rejection_reason := null;
      new.reviewed_by := null;
      new.reviewed_at := null;
    end if;
  end if;

  return new;
end;
$$;

create trigger trg_enforce_menu_item_approval
  before update on public.menu_items
  for each row execute function public.enforce_menu_item_approval();

-- Notify merchant when admin approves or rejects a product
create or replace function public.notify_menu_item_approval()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_owner_id uuid;
begin
  if new.approval_status is distinct from old.approval_status
     and new.approval_status in ('approved', 'rejected')
  then
    select owner_id into v_owner_id
    from public.merchants
    where id = new.merchant_id;

    if v_owner_id is not null then
      insert into public.notifications (user_id, title, body, link)
      values (
        v_owner_id,
        case
          when new.approval_status = 'approved' then 'Menu Disetujui: ' || new.name
          else 'Menu Ditolak: ' || new.name
        end,
        case
          when new.approval_status = 'approved' then
            'Produk "' || new.name || '" telah disetujui admin dan kini tampil di aplikasi pelanggan.'
          else
            'Produk "' || new.name || '" ditolak admin. Alasan: ' || coalesce(new.rejection_reason, '-')
        end,
        '/merchant/menu'
      );
    end if;
  end if;
  return new;
end;
$$;

create trigger trg_notify_menu_item_approval
  after update on public.menu_items
  for each row execute function public.notify_menu_item_approval();

-- Notify merchant/driver on verification update
create or replace function public.notify_merchant_verification()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.is_verified = true and old.is_verified = false then
    insert into public.notifications (user_id, title, body, link)
    values (
      new.owner_id,
      'Toko Terverifikasi!',
      'Selamat! Toko "' || new.name || '" telah diverifikasi admin. Anda kini dapat menambahkan menu.',
      '/merchant/menu'
    );
  elsif new.is_verified = false and new.rejection_reason is distinct from old.rejection_reason and new.rejection_reason is not null then
    insert into public.notifications (user_id, title, body, link)
    values (
      new.owner_id,
      'Verifikasi Toko Perlu Perbaikan',
      'Catatan admin: ' || new.rejection_reason,
      '/merchant'
    );
  end if;
  return new;
end;
$$;

create trigger trg_notify_merchant_verification
  after update on public.merchants
  for each row execute function public.notify_merchant_verification();

create or replace function public.notify_driver_verification()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.is_verified = true and old.is_verified = false then
    insert into public.notifications (user_id, title, body, link)
    values (
      new.id,
      'Akun Driver Terverifikasi!',
      'KTM Anda telah diverifikasi admin. Anda kini bisa aktif Online dan menerima pesanan kampus.',
      '/driver'
    );
  elsif new.is_verified = false and new.rejection_reason is distinct from old.rejection_reason and new.rejection_reason is not null then
    insert into public.notifications (user_id, title, body, link)
    values (
      new.id,
      'Verifikasi Driver Perlu Perbaikan',
      'Catatan admin: ' || new.rejection_reason,
      '/driver'
    );
  end if;
  return new;
end;
$$;

create trigger trg_notify_driver_verification
  after update on public.drivers
  for each row execute function public.notify_driver_verification();

-- ----------------------------------------------------------------------------
-- 5. Order Status State Machine & Side Effects
-- ----------------------------------------------------------------------------
create or replace function public.enforce_order_status_transition()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role public.user_role;
  v_allowed boolean := false;
begin
  if new.status is not distinct from old.status then
    return new;
  end if;

  -- Service role / RPC bypasses role check after validating state transition
  if auth.uid() is not null then
    select role into v_role from public.profiles where id = auth.uid();
  else
    v_role := 'admin';
  end if;

  if v_role = 'admin' then
    v_allowed := true;
  elsif v_role = 'customer' then
    if old.status in ('pending_payment', 'paid') and new.status = 'cancelled' then
      v_allowed := true;
      new.cancelled_by := auth.uid();
    end if;
  elsif v_role = 'merchant' then
    if (old.status in ('pending_payment', 'paid') and new.status in ('accepted', 'cancelled'))
       or (old.status = 'accepted' and new.status = 'preparing')
       or (old.status = 'preparing' and new.status = 'ready')
    then
      v_allowed := true;
      if new.status = 'cancelled' then
        new.cancelled_by := auth.uid();
      end if;
    end if;
  elsif v_role = 'driver' then
    if (old.status = 'ready' and new.status = 'driver_assigned' and new.driver_id = auth.uid())
       or (old.status = 'driver_assigned' and new.status = 'picked_up' and old.driver_id = auth.uid())
       or (old.status = 'picked_up' and new.status = 'delivered' and old.driver_id = auth.uid())
    then
      v_allowed := true;
    end if;
  end if;

  if not v_allowed then
    raise exception 'Perubahan status pesanan dari % ke % tidak diizinkan.', old.status, new.status;
  end if;

  -- Stamp corresponding status timestamp
  case new.status
    when 'paid' then new.paid_at := coalesce(new.paid_at, now());
    when 'accepted' then new.accepted_at := coalesce(new.accepted_at, now());
    when 'preparing' then new.preparing_at := coalesce(new.preparing_at, now());
    when 'ready' then new.ready_at := coalesce(new.ready_at, now());
    when 'driver_assigned' then new.driver_assigned_at := coalesce(new.driver_assigned_at, now());
    when 'picked_up' then new.picked_up_at := coalesce(new.picked_up_at, now());
    when 'delivered' then
      new.delivered_at := coalesce(new.delivered_at, now());
      if new.payment_method = 'cod' then
        new.payment_status := 'paid';
      end if;
    when 'cancelled' then new.cancelled_at := coalesce(new.cancelled_at, now());
    else null;
  end case;

  return new;
end;
$$;

create trigger trg_enforce_order_status_transition
  before update on public.orders
  for each row execute function public.enforce_order_status_transition();

create or replace function public.handle_order_status_side_effects()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_commission_pct numeric(5, 2);
  v_commission_amt integer;
  v_driver_net integer;
begin
  if tg_op = 'INSERT' then
    insert into public.order_status_history (order_id, status, changed_by, note)
    values (new.id, new.status, coalesce(auth.uid(), new.customer_id), 'Pesanan dibuat');
    return new;
  end if;

  if new.status is distinct from old.status then
    insert into public.order_status_history (order_id, status, changed_by, note)
    values (
      new.id,
      new.status,
      auth.uid(),
      case when new.status = 'cancelled' then new.cancel_reason else null end
    );

    -- On delivered: credit driver_earnings (delivery_fee minus commission)
    if new.status = 'delivered' and new.driver_id is not null then
      select commission_percent into v_commission_pct from public.app_settings where id = 1;
      v_commission_pct := coalesce(v_commission_pct, 10.00);
      v_commission_amt := round(new.delivery_fee * v_commission_pct / 100.0)::integer;
      v_driver_net := greatest(0, new.delivery_fee - v_commission_amt);

      insert into public.driver_earnings (driver_id, order_id, amount, commission_amount)
      values (new.driver_id, new.id, v_driver_net, v_commission_amt)
      on conflict (order_id) do nothing;
    end if;

    -- Notify customer of major status updates
    if new.status in ('accepted', 'preparing', 'ready', 'driver_assigned', 'picked_up', 'delivered', 'cancelled') then
      insert into public.notifications (user_id, title, body, link)
      values (
        new.customer_id,
        'Update Pesanan ' || new.order_number,
        case new.status
          when 'accepted' then 'Pesanan Anda telah diterima oleh toko.'
          when 'preparing' then 'Pesanan Anda sedang disiapkan oleh toko.'
          when 'ready' then 'Pesanan siap diambil driver mahasiswa.'
          when 'driver_assigned' then 'Driver mahasiswa sedang menuju toko.'
          when 'picked_up' then 'Pesanan sedang diantar menuju lokasi Anda.'
          when 'delivered' then 'Pesanan telah sampai! Yuk beri ulasan untuk toko & driver.'
          when 'cancelled' then 'Pesanan dibatalkan. ' || coalesce(new.cancel_reason, '')
          else 'Status pesanan diperbarui.'
        end,
        '/orders/' || new.id::text
      );
    end if;
  end if;

  return new;
end;
$$;

create trigger trg_handle_order_status_side_effects
  after insert or update on public.orders
  for each row execute function public.handle_order_status_side_effects();

-- ----------------------------------------------------------------------------
-- 6. Recalculate Merchant & Driver Ratings on Review Insert/Update
-- ----------------------------------------------------------------------------
create or replace function public.recalculate_ratings()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.merchants
  set
    rating_avg = coalesce((
      select round(avg(merchant_rating)::numeric, 2)
      from public.reviews
      where merchant_id = new.merchant_id and is_hidden = false
    ), 0.00),
    rating_count = (
      select count(*)::integer
      from public.reviews
      where merchant_id = new.merchant_id and is_hidden = false
    )
  where id = new.merchant_id;

  if new.driver_id is not null then
    update public.drivers
    set
      rating_avg = coalesce((
        select round(avg(driver_rating)::numeric, 2)
        from public.reviews
        where driver_id = new.driver_id and driver_rating is not null and is_hidden = false
      ), 0.00),
      rating_count = (
        select count(*)::integer
        from public.reviews
        where driver_id = new.driver_id and driver_rating is not null and is_hidden = false
      )
    where id = new.driver_id;
  end if;

  return new;
end;
$$;

create trigger trg_recalculate_ratings
  after insert or update on public.reviews
  for each row execute function public.recalculate_ratings();

