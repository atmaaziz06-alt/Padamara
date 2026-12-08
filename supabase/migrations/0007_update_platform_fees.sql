-- Align existing installations with the current platform commission and fee.
alter table public.app_settings
  alter column commission_percent set default 5.00,
  alter column service_fee set default 500;

update public.app_settings
set commission_percent = 5.00,
    service_fee = 500
where id = 1;
