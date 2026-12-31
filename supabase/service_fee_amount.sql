alter table orders
  add column if not exists service_fee_amount numeric(10, 2);
