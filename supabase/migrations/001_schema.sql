
-- StockPilot schema
create extension if not exists "pgcrypto";

create type public.user_role as enum ('admin','manager','staff');
create type public.purchase_status as enum ('draft','confirmed','cancelled');
create type public.sale_status as enum ('draft','confirmed','cancelled');
create type public.payment_status as enum ('unpaid','partial','paid');
create type public.movement_type as enum ('in','out','adjustment','transfer_in','transfer_out');
create type public.warehouse_status as enum ('active','inactive');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  role public.user_role not null default 'staff',
  created_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  created_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  sku text not null unique,
  category_id uuid references public.categories(id) on delete restrict,
  description text,
  unit_price numeric(12,2) not null default 0 check (unit_price >= 0),
  reorder_level integer not null default 5 check (reorder_level >= 0),
  expiry_date date,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create index products_category_idx on public.products(category_id);
create index products_name_idx on public.products using gin (to_tsvector('english', name));

create table public.suppliers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact_person text,
  email text,
  phone text,
  address text,
  city text,
  created_at timestamptz not null default now()
);

create table public.warehouses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  location text not null,
  manager_name text,
  contact_number text,
  status public.warehouse_status not null default 'active',
  created_at timestamptz not null default now()
);

create table public.warehouse_stock (
  warehouse_id uuid not null references public.warehouses(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  quantity integer not null default 0 check (quantity >= 0),
  updated_at timestamptz not null default now(),
  primary key (warehouse_id, product_id)
);

create table public.purchases (
  id uuid primary key default gen_random_uuid(),
  supplier_id uuid not null references public.suppliers(id) on delete restrict,
  warehouse_id uuid not null references public.warehouses(id) on delete restrict,
  purchase_date date not null default current_date,
  total_amount numeric(14,2) not null default 0 check (total_amount >= 0),
  status public.purchase_status not null default 'draft',
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.purchase_items (
  id uuid primary key default gen_random_uuid(),
  purchase_id uuid not null references public.purchases(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete restrict,
  quantity integer not null check (quantity > 0),
  unit_price numeric(12,2) not null check (unit_price >= 0),
  subtotal numeric(14,2) generated always as (quantity * unit_price) stored,
  unique (purchase_id, product_id)
);

create table public.sales (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_contact text,
  warehouse_id uuid not null references public.warehouses(id) on delete restrict,
  sale_date date not null default current_date,
  subtotal numeric(14,2) not null default 0 check (subtotal >= 0),
  discount numeric(14,2) not null default 0 check (discount >= 0),
  total_amount numeric(14,2) not null default 0 check (total_amount >= 0),
  payment_status public.payment_status not null default 'unpaid',
  status public.sale_status not null default 'draft',
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  check (discount <= subtotal)
);

create table public.sale_items (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references public.sales(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete restrict,
  quantity integer not null check (quantity > 0),
  unit_price numeric(12,2) not null check (unit_price >= 0),
  subtotal numeric(14,2) generated always as (quantity * unit_price) stored,
  unique (sale_id, product_id)
);

create table public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete restrict,
  warehouse_id uuid not null references public.warehouses(id) on delete restrict,
  movement_type public.movement_type not null,
  quantity integer not null check (quantity <> 0),
  reference_type text,
  reference_id uuid,
  reason text,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);
create index movements_product_idx on public.stock_movements(product_id, created_at desc);
create index movements_warehouse_idx on public.stock_movements(warehouse_id, created_at desc);

create table public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id),
  action text not null,
  entity_type text,
  entity_id uuid,
  details jsonb,
  created_at timestamptz not null default now()
);

-- user profile trigger
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''), 'staff');
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- helpers for RLS (avoid recursive profile lookups)
create or replace function public.current_role()
returns public.user_role language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.can_manage_inventory()
returns boolean language sql stable as $$
  select public.current_role() in ('admin','manager');
$$;

-- confirm purchase atomically
create or replace function public.confirm_purchase(p_purchase_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare v_warehouse uuid; v_status public.purchase_status;
begin
  if not public.can_manage_inventory() then raise exception 'Not authorized'; end if;
  select warehouse_id, status into v_warehouse, v_status from public.purchases where id = p_purchase_id for update;
  if v_warehouse is null then raise exception 'Purchase not found'; end if;
  if v_status <> 'draft' then raise exception 'Only draft purchases can be confirmed'; end if;
  if not exists (select 1 from public.purchase_items where purchase_id = p_purchase_id) then
    raise exception 'Purchase has no items';
  end if;

  insert into public.warehouse_stock (warehouse_id, product_id, quantity)
  select v_warehouse, product_id, quantity from public.purchase_items where purchase_id = p_purchase_id
  on conflict (warehouse_id, product_id) do update set quantity = public.warehouse_stock.quantity + excluded.quantity, updated_at = now();

  insert into public.stock_movements (product_id, warehouse_id, movement_type, quantity, reference_type, reference_id, created_by)
  select product_id, v_warehouse, 'in', quantity, 'purchase', p_purchase_id, auth.uid()
  from public.purchase_items where purchase_id = p_purchase_id;

  update public.purchases set status = 'confirmed' where id = p_purchase_id;
  insert into public.activity_logs(user_id, action, entity_type, entity_id)
  values (auth.uid(), 'purchase.confirmed', 'purchase', p_purchase_id);
end $$;

-- confirm sale atomically with stock check
create or replace function public.confirm_sale(p_sale_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare v_warehouse uuid; v_status public.sale_status; r record;
begin
  if not public.can_manage_inventory() then raise exception 'Not authorized'; end if;
  select warehouse_id, status into v_warehouse, v_status from public.sales where id = p_sale_id for update;
  if v_warehouse is null then raise exception 'Sale not found'; end if;
  if v_status <> 'draft' then raise exception 'Only draft sales can be confirmed'; end if;

  for r in select product_id, quantity from public.sale_items where sale_id = p_sale_id loop
    if coalesce((select quantity from public.warehouse_stock where warehouse_id = v_warehouse and product_id = r.product_id),0) < r.quantity then
      raise exception 'Insufficient stock for product %', r.product_id;
    end if;
  end loop;

  update public.warehouse_stock ws set quantity = ws.quantity - si.quantity, updated_at = now()
  from public.sale_items si where si.sale_id = p_sale_id and ws.warehouse_id = v_warehouse and ws.product_id = si.product_id;

  insert into public.stock_movements (product_id, warehouse_id, movement_type, quantity, reference_type, reference_id, created_by)
  select product_id, v_warehouse, 'out', quantity, 'sale', p_sale_id, auth.uid()
  from public.sale_items where sale_id = p_sale_id;

  update public.sales set status = 'confirmed' where id = p_sale_id;
  insert into public.activity_logs(user_id, action, entity_type, entity_id)
  values (auth.uid(), 'sale.confirmed', 'sale', p_sale_id);
end $$;

-- stock adjustment
create or replace function public.adjust_stock(p_product uuid, p_warehouse uuid, p_delta integer, p_reason text)
returns void language plpgsql security definer set search_path = public as $$
declare v_qty integer;
begin
  if public.current_role() is null then raise exception 'Not authorized'; end if;
  if p_delta = 0 then raise exception 'Adjustment cannot be zero'; end if;
  insert into public.warehouse_stock(warehouse_id, product_id, quantity) values (p_warehouse,p_product,0)
  on conflict do nothing;
  select quantity into v_qty from public.warehouse_stock where warehouse_id=p_warehouse and product_id=p_product for update;
  if v_qty + p_delta < 0 then raise exception 'Stock cannot become negative'; end if;
  update public.warehouse_stock set quantity = quantity + p_delta, updated_at=now() where warehouse_id=p_warehouse and product_id=p_product;
  insert into public.stock_movements(product_id,warehouse_id,movement_type,quantity,reference_type,reason,created_by)
  values (p_product,p_warehouse,'adjustment',p_delta,'adjustment',p_reason,auth.uid());
end $$;

-- transfer
create or replace function public.transfer_stock(p_product uuid, p_from uuid, p_to uuid, p_qty integer)
returns void language plpgsql security definer set search_path = public as $$
declare v_qty integer;
begin
  if public.current_role() is null then raise exception 'Not authorized'; end if;
  if p_qty <= 0 then raise exception 'Quantity must be positive'; end if;
  if p_from = p_to then raise exception 'Warehouses must differ'; end if;
  select quantity into v_qty from public.warehouse_stock where warehouse_id=p_from and product_id=p_product for update;
  if coalesce(v_qty,0) < p_qty then raise exception 'Insufficient stock'; end if;
  update public.warehouse_stock set quantity = quantity - p_qty, updated_at=now() where warehouse_id=p_from and product_id=p_product;
  insert into public.warehouse_stock(warehouse_id,product_id,quantity) values (p_to,p_product,p_qty)
  on conflict (warehouse_id,product_id) do update set quantity=public.warehouse_stock.quantity+excluded.quantity, updated_at=now();
  insert into public.stock_movements(product_id,warehouse_id,movement_type,quantity,reference_type,created_by) values
   (p_product,p_from,'transfer_out',p_qty,'transfer',auth.uid()),
   (p_product,p_to,'transfer_in',p_qty,'transfer',auth.uid());
  insert into public.activity_logs(user_id,action,entity_type,entity_id) values (auth.uid(),'stock.transferred','product',p_product);
end $$;

-- totals recompute triggers for draft items
create or replace function public.recalc_purchase_total() returns trigger language plpgsql as $$
begin
 update public.purchases p set total_amount = coalesce((select sum(subtotal) from public.purchase_items where purchase_id=p.id),0) where p.id=coalesce(new.purchase_id,old.purchase_id);
 return null;
end $$;
create trigger purchase_items_total after insert or update or delete on public.purchase_items for each row execute function public.recalc_purchase_total();

create or replace function public.recalc_sale_total() returns trigger language plpgsql as $$
begin
 update public.sales s set subtotal=coalesce((select sum(subtotal) from public.sale_items where sale_id=s.id),0),
 total_amount=greatest(0,coalesce((select sum(subtotal) from public.sale_items where sale_id=s.id),0)-s.discount)
 where s.id=coalesce(new.sale_id,old.sale_id);
 return null;
end $$;
create trigger sale_items_total after insert or update or delete on public.sale_items for each row execute function public.recalc_sale_total();

-- RLS
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.suppliers enable row level security;
alter table public.warehouses enable row level security;
alter table public.warehouse_stock enable row level security;
alter table public.purchases enable row level security;
alter table public.purchase_items enable row level security;
alter table public.sales enable row level security;
alter table public.sale_items enable row level security;
alter table public.stock_movements enable row level security;
alter table public.activity_logs enable row level security;

create policy "profiles read authenticated" on public.profiles for select to authenticated using (true);
create policy "profiles self update" on public.profiles for update to authenticated using (id=auth.uid()) with check (id=auth.uid() and role=public.current_role());
create policy "admin manage profiles" on public.profiles for all to authenticated using (public.current_role()='admin') with check (public.current_role()='admin');

create policy "read categories" on public.categories for select to authenticated using (true);
create policy "manage categories" on public.categories for all to authenticated using (public.can_manage_inventory()) with check (public.can_manage_inventory());
create policy "read products" on public.products for select to authenticated using (true);
create policy "manage products" on public.products for all to authenticated using (public.can_manage_inventory()) with check (public.can_manage_inventory());
create policy "read suppliers" on public.suppliers for select to authenticated using (true);
create policy "manage suppliers" on public.suppliers for all to authenticated using (public.can_manage_inventory()) with check (public.can_manage_inventory());
create policy "read warehouses" on public.warehouses for select to authenticated using (true);
create policy "manage warehouses" on public.warehouses for all to authenticated using (public.can_manage_inventory()) with check (public.can_manage_inventory());
create policy "read stock" on public.warehouse_stock for select to authenticated using (true);
create policy "manage stock" on public.warehouse_stock for all to authenticated using (public.can_manage_inventory()) with check (public.can_manage_inventory());
create policy "read purchases" on public.purchases for select to authenticated using (true);
create policy "manage purchases" on public.purchases for all to authenticated using (public.can_manage_inventory()) with check (public.can_manage_inventory());
create policy "read purchase items" on public.purchase_items for select to authenticated using (true);
create policy "manage purchase items" on public.purchase_items for all to authenticated using (public.can_manage_inventory()) with check (public.can_manage_inventory());
create policy "read sales" on public.sales for select to authenticated using (true);
create policy "manage sales" on public.sales for all to authenticated using (public.can_manage_inventory()) with check (public.can_manage_inventory());
create policy "read sale items" on public.sale_items for select to authenticated using (true);
create policy "manage sale items" on public.sale_items for all to authenticated using (public.can_manage_inventory()) with check (public.can_manage_inventory());
create policy "read movements" on public.stock_movements for select to authenticated using (true);
create policy "insert movements" on public.stock_movements for insert to authenticated with check (public.can_manage_inventory());
create policy "read logs" on public.activity_logs for select to authenticated using (public.can_manage_inventory());
create policy "insert logs" on public.activity_logs for insert to authenticated with check (true);

create table public.app_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);
alter table public.app_settings enable row level security;
create policy "read settings" on public.app_settings for select to authenticated using (true);
create policy "admin settings" on public.app_settings for all to authenticated using (public.current_role()='admin') with check (public.current_role()='admin');
insert into public.app_settings(key,value) values
('company_name','StockPilot Hardware'),('currency','PKR'),('address','Saddar, Karachi'),('low_stock_notify','true');
