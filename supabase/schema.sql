create table if not exists categories (
  id text primary key,
  name text not null,
  sort_order integer not null default 0
);

create table if not exists extras (
  id text primary key,
  name text not null,
  price numeric(10, 2) not null default 0
);

create table if not exists menu_items (
  id text primary key,
  category_id text not null references categories(id) on delete cascade,
  name text not null,
  price numeric(10, 2) not null default 0
);

create table if not exists menu_item_extras (
  menu_item_id text not null references menu_items(id) on delete cascade,
  extra_id text not null references extras(id) on delete cascade,
  primary key (menu_item_id, extra_id)
);

create table if not exists dining_tables (
  id text primary key,
  number integer not null unique,
  seats integer not null default 4
);

create table if not exists team_members (
  id text primary key,
  name text not null,
  role text not null
);

create table if not exists orders (
  id text primary key,
  number integer not null unique,
  table_id text references dining_tables(id) on delete set null,
  table_label text not null default '',
  guest_name text not null default '',
  clients integer not null default 1,
  status text not null default 'open',
  created_at timestamptz not null default now(),
  closed_at timestamptz,
  payment_method text
);

create table if not exists order_items (
  id text primary key,
  order_id text not null references orders(id) on delete cascade,
  menu_item_id text not null,
  name text not null,
  unit_price numeric(10, 2) not null default 0,
  quantity integer not null default 1,
  notes text not null default '',
  extras jsonb not null default '[]'::jsonb
);

create sequence if not exists orders_number_seq;

select setval(
  'orders_number_seq',
  coalesce((select max(number) from orders), 0) + 1,
  false
);

create or replace function next_order_number()
returns integer
language sql
as $$
  select nextval('orders_number_seq')::integer;
$$;

alter table categories enable row level security;
alter table extras enable row level security;
alter table menu_items enable row level security;
alter table menu_item_extras enable row level security;
alter table dining_tables enable row level security;
alter table team_members enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'categories',
    'extras',
    'menu_items',
    'menu_item_extras',
    'dining_tables',
    'team_members',
    'orders',
    'order_items'
  ]
  loop
    execute format('drop policy if exists %I on %I', table_name || '_all', table_name);
    execute format(
      'create policy %I on %I for all to anon, authenticated using (true) with check (true)',
      table_name || '_all',
      table_name
    );
  end loop;
end $$;

grant usage on schema public to anon, authenticated;
grant all on all tables in schema public to anon, authenticated;
grant usage, select on sequence orders_number_seq to anon, authenticated;
grant execute on function next_order_number() to anon, authenticated;
