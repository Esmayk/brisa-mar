create extension if not exists pgcrypto;

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique,
  name text not null,
  role text not null check (role in ('gerente', 'caixa', 'garcom', 'cozinha')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists staff_invites (
  token text primary key,
  username text not null,
  name text not null,
  role text not null check (role in ('gerente', 'caixa', 'garcom', 'cozinha')),
  created_by uuid references profiles(id) on delete set null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create unique index if not exists staff_invites_open_username
  on staff_invites (username)
  where used_at is null;

create or replace function public.has_staff_accounts()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists(select 1 from public.profiles);
$$;

create or replace function public.current_staff_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role
  from public.profiles
  where id = auth.uid()
    and active = true;
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_staff_role() is not null;
$$;

create or replace function public.is_manager()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_staff_role() = 'gerente';
$$;

create or replace function public.can_operate_orders()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_staff_role() in ('gerente', 'caixa', 'garcom');
$$;

create or replace function public.can_close_orders()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_staff_role() in ('gerente', 'caixa');
$$;

create or replace function public.handle_new_staff_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  staff_count integer;
  invite public.staff_invites%rowtype;
  next_username text;
  next_name text;
  next_role text;
begin
  next_username := lower(coalesce(new.raw_user_meta_data->>'username', ''));
  next_name := coalesce(new.raw_user_meta_data->>'name', next_username);
  next_role := coalesce(new.raw_user_meta_data->>'role', 'garcom');

  if next_username !~ '^[a-z0-9]+\.[a-z0-9]+$' then
    raise exception 'Usuário inválido';
  end if;

  select count(*) into staff_count from public.profiles;

  if staff_count = 0 then
    insert into public.profiles (id, username, name, role, active)
    values (new.id, next_username, next_name, 'gerente', true);
    return new;
  end if;

  select *
    into invite
  from public.staff_invites
  where token = coalesce(new.raw_user_meta_data->>'invite_token', '')
    and used_at is null
    and username = next_username
  for update;

  if not found then
    raise exception 'Cadastro não autorizado';
  end if;

  insert into public.profiles (id, username, name, role, active)
  values (new.id, invite.username, invite.name, invite.role, true);

  update public.staff_invites
     set used_at = now()
   where token = invite.token;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_staff_user();

create or replace function public.guard_profile_changes()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'UPDATE' then
    if old.id = auth.uid() and (new.role is distinct from old.role or new.active is distinct from old.active) then
      raise exception 'Você não pode alterar a própria função ou o próprio acesso';
    end if;

    if old.role = 'gerente' and old.active and (new.role <> 'gerente' or new.active = false) then
      if not exists (
        select 1 from public.profiles
        where role = 'gerente' and active = true and id <> old.id
      ) then
        raise exception 'Mantenha pelo menos um gerente ativo';
      end if;
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists profiles_guard on public.profiles;
create trigger profiles_guard
  before update on public.profiles
  for each row execute function public.guard_profile_changes();

create or replace function public.guard_order_close()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status = 'closed' and old.status is distinct from 'closed' then
    if not public.can_close_orders() then
      raise exception 'Somente caixa ou gerente pode fechar a conta';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists orders_guard_close on public.orders;
create trigger orders_guard_close
  before update on public.orders
  for each row execute function public.guard_order_close();

alter table profiles enable row level security;
alter table staff_invites enable row level security;

drop policy if exists categories_all on categories;
drop policy if exists extras_all on extras;
drop policy if exists menu_items_all on menu_items;
drop policy if exists menu_item_extras_all on menu_item_extras;
drop policy if exists dining_tables_all on dining_tables;
drop policy if exists team_members_all on team_members;
drop policy if exists orders_all on orders;
drop policy if exists order_items_all on order_items;

drop policy if exists profiles_select on profiles;
drop policy if exists profiles_update on profiles;
drop policy if exists invites_select on staff_invites;
drop policy if exists invites_insert on staff_invites;
drop policy if exists invites_delete on staff_invites;
drop policy if exists catalog_select on categories;
drop policy if exists extras_select on extras;
drop policy if exists items_select on menu_items;
drop policy if exists item_extras_select on menu_item_extras;
drop policy if exists tables_select on dining_tables;
drop policy if exists orders_select on orders;
drop policy if exists order_items_select on order_items;
drop policy if exists catalog_write on categories;
drop policy if exists extras_write on extras;
drop policy if exists items_write on menu_items;
drop policy if exists item_extras_write on menu_item_extras;
drop policy if exists tables_write on dining_tables;
drop policy if exists orders_insert on orders;
drop policy if exists orders_update on orders;
drop policy if exists order_items_write on order_items;
drop policy if exists settings_select on app_settings;
drop policy if exists settings_write on app_settings;

create policy profiles_select on profiles
  for select to authenticated
  using (public.is_staff());

create policy profiles_update on profiles
  for update to authenticated
  using (public.is_manager())
  with check (public.is_manager());

create policy invites_select on staff_invites
  for select to authenticated
  using (public.is_manager());

create policy invites_insert on staff_invites
  for insert to authenticated
  with check (public.is_manager());

create policy invites_delete on staff_invites
  for delete to authenticated
  using (public.is_manager());

create policy catalog_select on categories
  for select to authenticated using (public.is_staff());
create policy extras_select on extras
  for select to authenticated using (public.is_staff());
create policy items_select on menu_items
  for select to authenticated using (public.is_staff());
create policy item_extras_select on menu_item_extras
  for select to authenticated using (public.is_staff());
create policy tables_select on dining_tables
  for select to authenticated using (public.is_staff());
create policy orders_select on orders
  for select to authenticated using (public.is_staff());
create policy order_items_select on order_items
  for select to authenticated using (public.is_staff());

create policy catalog_write on categories
  for all to authenticated using (public.is_manager()) with check (public.is_manager());
create policy extras_write on extras
  for all to authenticated using (public.is_manager()) with check (public.is_manager());
create policy items_write on menu_items
  for all to authenticated using (public.is_manager()) with check (public.is_manager());
create policy item_extras_write on menu_item_extras
  for all to authenticated using (public.is_manager()) with check (public.is_manager());
create policy tables_write on dining_tables
  for all to authenticated using (public.is_manager()) with check (public.is_manager());

create policy orders_insert on orders
  for insert to authenticated with check (public.can_operate_orders());
create policy orders_update on orders
  for update to authenticated
  using (public.can_operate_orders())
  with check (public.can_operate_orders());

create policy order_items_write on order_items
  for all to authenticated
  using (public.can_operate_orders())
  with check (public.can_operate_orders());

create policy settings_select on app_settings
  for select to authenticated
  using (public.is_staff());

create policy settings_write on app_settings
  for all to authenticated
  using (public.is_manager())
  with check (public.is_manager());

revoke all on all tables in schema public from anon;
revoke all on all sequences in schema public from anon;
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant select, insert, update, delete on app_settings to authenticated;
revoke insert, update, delete on profiles from authenticated;
grant update on profiles to authenticated;
revoke all on staff_invites from anon;
grant usage, select on sequence orders_number_seq to authenticated;
grant execute on function next_order_number() to authenticated;
grant execute on function has_staff_accounts() to anon, authenticated;
grant execute on function current_staff_role() to authenticated;
grant execute on function is_staff() to authenticated;
grant execute on function is_manager() to authenticated;
grant execute on function can_operate_orders() to authenticated;
grant execute on function can_close_orders() to authenticated;

revoke execute on function next_order_number() from anon;
revoke all on table team_members from anon, authenticated;
