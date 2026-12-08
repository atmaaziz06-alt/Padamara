-- ============================================================================
-- 0005_single_default_address.sql
-- Guarantee strictly ONE primary address (is_default = true) per customer
-- while allowing unlimited saved addresses.
-- ============================================================================

-- 1. Enforce at most one default address per user via partial unique index
create unique index if not exists idx_addresses_one_default_per_user
  on public.addresses (user_id)
  where is_default = true;

-- 2. Automatically unset previous default when inserting/updating a new default,
--    and automatically promote the first saved address to default.
create or replace function public.ensure_single_default_address()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_has_other_default boolean;
begin
  if new.is_default = true then
    update public.addresses
    set is_default = false
    where user_id = new.user_id
      and id is distinct from new.id
      and is_default = true;
  elsif tg_op = 'INSERT' then
    select exists (
      select 1
      from public.addresses
      where user_id = new.user_id
        and id is distinct from new.id
        and is_default = true
    ) into v_has_other_default;

    if not v_has_other_default then
      new.is_default := true;
    end if;
  elsif old.is_default = true and pg_trigger_depth() = 1 then
    select exists (
      select 1
      from public.addresses
      where user_id = new.user_id
        and id is distinct from new.id
        and is_default = true
    ) into v_has_other_default;

    if not v_has_other_default then
      new.is_default := true;
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_ensure_single_default_address on public.addresses;
create trigger trg_ensure_single_default_address
  before insert or update on public.addresses
  for each row execute function public.ensure_single_default_address();

-- 3. If the primary address is deleted, promote the latest remaining address
create or replace function public.promote_default_address_after_delete()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_next_id uuid;
begin
  if old.is_default = true then
    select id into v_next_id
    from public.addresses
    where user_id = old.user_id
    order by created_at desc
    limit 1;

    if v_next_id is not null then
      update public.addresses
      set is_default = true
      where id = v_next_id;
    end if;
  end if;

  return old;
end;
$$;

drop trigger if exists trg_promote_default_address_after_delete on public.addresses;
create trigger trg_promote_default_address_after_delete
  after delete on public.addresses
  for each row execute function public.promote_default_address_after_delete();

