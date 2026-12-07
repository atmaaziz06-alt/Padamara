-- ============================================================================
-- 0003_rls_policies.sql
-- Complete Row Level Security Policies for All Tables
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.addresses enable row level security;
alter table public.merchants enable row level security;
alter table public.menu_categories enable row level security;
alter table public.menu_items enable row level security;
alter table public.drivers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_status_history enable row level security;
alter table public.reviews enable row level security;
alter table public.driver_earnings enable row level security;
alter table public.app_settings enable row level security;
alter table public.notifications enable row level security;

-- ----------------------------------------------------------------------------
-- 1. profiles
-- ----------------------------------------------------------------------------
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  using (id = auth.uid() or public.is_admin());

create policy "profiles_select_public_order_participants"
  on public.profiles for select
  using (
    exists (
      select 1 from public.orders o
      where (o.customer_id = auth.uid() and o.driver_id = profiles.id)
         or (o.driver_id = auth.uid() and o.customer_id = profiles.id)
         or (
           exists (select 1 from public.merchants m where m.id = o.merchant_id and m.owner_id = auth.uid())
           and (o.customer_id = profiles.id or o.driver_id = profiles.id)
         )
    )
  );

create policy "profiles_update_own_or_admin"
  on public.profiles for update
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

-- ----------------------------------------------------------------------------
-- 2. addresses
-- ----------------------------------------------------------------------------
create policy "addresses_all_own_or_admin"
  on public.addresses for all
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

-- ----------------------------------------------------------------------------
-- 3. merchants
-- ----------------------------------------------------------------------------
create policy "merchants_select_verified_or_owner_or_admin"
  on public.merchants for select
  using (is_verified = true or owner_id = auth.uid() or public.is_admin());

create policy "merchants_insert_owner_or_admin"
  on public.merchants for insert
  with check (
    (owner_id = auth.uid() and is_verified = false)
    or public.is_admin()
  );

create policy "merchants_update_owner_or_admin"
  on public.merchants for update
  using (owner_id = auth.uid() or public.is_admin())
  with check (owner_id = auth.uid() or public.is_admin());

create policy "merchants_delete_admin"
  on public.merchants for delete
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- 4. menu_categories
-- ----------------------------------------------------------------------------
create policy "menu_categories_select_public_or_owner_or_admin"
  on public.menu_categories for select
  using (
    exists (
      select 1 from public.merchants m
      where m.id = menu_categories.merchant_id
        and (m.is_verified = true or m.owner_id = auth.uid())
    )
    or public.is_admin()
  );

create policy "menu_categories_manage_verified_owner_or_admin"
  on public.menu_categories for all
  using (
    exists (
      select 1 from public.merchants m
      where m.id = menu_categories.merchant_id
        and m.owner_id = auth.uid()
        and m.is_verified = true
    )
    or public.is_admin()
  )
  with check (
    exists (
      select 1 from public.merchants m
      where m.id = menu_categories.merchant_id
        and m.owner_id = auth.uid()
        and m.is_verified = true
    )
    or public.is_admin()
  );

-- ----------------------------------------------------------------------------
-- 5. menu_items (Core Product Approval Enforcement)
-- ----------------------------------------------------------------------------
create policy "menu_items_select_approved_public"
  on public.menu_items for select
  using (
    (
      approval_status = 'approved'
      and is_available = true
      and exists (
        select 1 from public.merchants m
        where m.id = menu_items.merchant_id
          and m.is_verified = true
      )
    )
    or exists (
      select 1 from public.merchants m
      where m.id = menu_items.merchant_id
        and m.owner_id = auth.uid()
    )
    or public.is_admin()
  );

create policy "menu_items_insert_verified_merchant_pending_only"
  on public.menu_items for insert
  with check (
    (
      approval_status = 'pending'
      and rejection_reason is null
      and reviewed_by is null
      and reviewed_at is null
      and exists (
        select 1 from public.merchants m
        where m.id = menu_items.merchant_id
          and m.owner_id = auth.uid()
          and m.is_verified = true
      )
    )
    or public.is_admin()
  );

create policy "menu_items_update_owner_or_admin"
  on public.menu_items for update
  using (
    exists (
      select 1 from public.merchants m
      where m.id = menu_items.merchant_id
        and m.owner_id = auth.uid()
    )
    or public.is_admin()
  )
  with check (
    exists (
      select 1 from public.merchants m
      where m.id = menu_items.merchant_id
        and m.owner_id = auth.uid()
    )
    or public.is_admin()
  );

create policy "menu_items_delete_owner_or_admin"
  on public.menu_items for delete
  using (
    exists (
      select 1 from public.merchants m
      where m.id = menu_items.merchant_id
        and m.owner_id = auth.uid()
    )
    or public.is_admin()
  );

-- ----------------------------------------------------------------------------
-- 6. drivers
-- ----------------------------------------------------------------------------
create policy "drivers_select_own_or_admin_or_assigned_customer"
  on public.drivers for select
  using (
    id = auth.uid()
    or public.is_admin()
    or exists (
      select 1 from public.orders o
      where o.driver_id = drivers.id
        and (
          o.customer_id = auth.uid()
          or exists (
            select 1 from public.merchants m
            where m.id = o.merchant_id and m.owner_id = auth.uid()
          )
        )
    )
  );

create policy "drivers_insert_own_unverified_or_admin"
  on public.drivers for insert
  with check (
    (id = auth.uid() and is_verified = false and is_online = false)
    or public.is_admin()
  );

create policy "drivers_update_own_or_admin"
  on public.drivers for update
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

-- ----------------------------------------------------------------------------
-- 7. orders
-- ----------------------------------------------------------------------------
create policy "orders_select_customer"
  on public.orders for select
  using (customer_id = auth.uid());

create policy "orders_select_merchant"
  on public.orders for select
  using (
    exists (
      select 1 from public.merchants m
      where m.id = orders.merchant_id and m.owner_id = auth.uid()
    )
  );

create policy "orders_select_driver_assigned_or_ready_pool"
  on public.orders for select
  using (
    driver_id = auth.uid()
    or (
      status = 'ready'
      and driver_id is null
      and exists (
        select 1 from public.drivers d
        where d.id = auth.uid()
          and d.is_verified = true
          and d.is_online = true
      )
    )
  );

create policy "orders_select_admin"
  on public.orders for select
  using (public.is_admin());

-- Orders are created via create_order RPC (security definer), admin can also insert directly
create policy "orders_insert_admin"
  on public.orders for insert
  with check (public.is_admin());

create policy "orders_update_participants_or_admin"
  on public.orders for update
  using (
    customer_id = auth.uid()
    or driver_id = auth.uid()
    or exists (
      select 1 from public.merchants m
      where m.id = orders.merchant_id and m.owner_id = auth.uid()
    )
    or public.is_admin()
  )
  with check (
    customer_id = auth.uid()
    or driver_id = auth.uid()
    or exists (
      select 1 from public.merchants m
      where m.id = orders.merchant_id and m.owner_id = auth.uid()
    )
    or public.is_admin()
  );

-- ----------------------------------------------------------------------------
-- 8. order_items
-- ----------------------------------------------------------------------------
create policy "order_items_select_via_order"
  on public.order_items for select
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
        and (
          o.customer_id = auth.uid()
          or o.driver_id = auth.uid()
          or exists (select 1 from public.merchants m where m.id = o.merchant_id and m.owner_id = auth.uid())
          or (
            o.status = 'ready'
            and o.driver_id is null
            and exists (select 1 from public.drivers d where d.id = auth.uid() and d.is_verified = true and d.is_online = true)
          )
          or public.is_admin()
        )
    )
  );

create policy "order_items_admin_all"
  on public.order_items for all
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 9. order_status_history
-- ----------------------------------------------------------------------------
create policy "order_status_history_select_via_order"
  on public.order_status_history for select
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_status_history.order_id
        and (
          o.customer_id = auth.uid()
          or o.driver_id = auth.uid()
          or exists (select 1 from public.merchants m where m.id = o.merchant_id and m.owner_id = auth.uid())
          or public.is_admin()
        )
    )
  );

-- ----------------------------------------------------------------------------
-- 10. reviews
-- ----------------------------------------------------------------------------
create policy "reviews_select_visible_or_owner_or_admin"
  on public.reviews for select
  using (
    is_hidden = false
    or customer_id = auth.uid()
    or public.is_admin()
  );

create policy "reviews_insert_customer_own_delivered_order"
  on public.reviews for insert
  with check (
    customer_id = auth.uid()
    and exists (
      select 1 from public.orders o
      where o.id = reviews.order_id
        and o.customer_id = auth.uid()
        and o.merchant_id = reviews.merchant_id
        and o.status = 'delivered'
    )
  );

create policy "reviews_update_admin"
  on public.reviews for update
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 11. driver_earnings
-- ----------------------------------------------------------------------------
create policy "driver_earnings_select_own_or_admin"
  on public.driver_earnings for select
  using (driver_id = auth.uid() or public.is_admin());

-- ----------------------------------------------------------------------------
-- 12. app_settings
-- ----------------------------------------------------------------------------
create policy "app_settings_select_all"
  on public.app_settings for select
  using (true);

create policy "app_settings_update_admin"
  on public.app_settings for update
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 13. notifications
-- ----------------------------------------------------------------------------
create policy "notifications_select_own_or_admin"
  on public.notifications for select
  using (user_id = auth.uid() or public.is_admin());

create policy "notifications_update_own_or_admin"
  on public.notifications for update
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

create policy "notifications_insert_admin"
  on public.notifications for insert
  with check (public.is_admin());

