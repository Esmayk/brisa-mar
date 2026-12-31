alter table orders
  add column if not exists include_service_fee boolean not null default true;

update orders
set include_service_fee = false
where status = 'closed';

create table if not exists app_settings (
  id text primary key,
  service_fee_required boolean not null default false
);

insert into app_settings (id, service_fee_required)
values ('default', false)
on conflict (id) do nothing;

alter table app_settings enable row level security;

drop policy if exists settings_select on app_settings;
drop policy if exists settings_write on app_settings;

create policy settings_select on app_settings
  for select to authenticated
  using (public.is_staff());

create policy settings_write on app_settings
  for all to authenticated
  using (public.is_manager())
  with check (public.is_manager());

grant select, insert, update, delete on app_settings to authenticated;
