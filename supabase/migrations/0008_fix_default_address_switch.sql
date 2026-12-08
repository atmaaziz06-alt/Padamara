-- Allow the default-address trigger to unset the old default during a switch.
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
