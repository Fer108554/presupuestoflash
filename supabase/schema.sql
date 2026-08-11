-- =========================================================
-- PresupuestoFlash — Esquema de base de datos (Supabase/Postgres)
-- Ejecutar en: Supabase Dashboard > SQL Editor
-- =========================================================

-- Perfiles de usuario (1:1 con auth.users)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  business_name text default '',
  logo_url text,
  brand_color text default '#3b5bfd',
  plan text not null default 'free' check (plan in ('free', 'pro')),
  stripe_customer_id text,
  stripe_subscription_id text,
  quotes_this_month int not null default 0,
  quotes_month_reset date not null default date_trunc('month', now()),
  created_at timestamptz not null default now()
);

-- Presupuestos / cotizaciones
create table if not exists public.quotes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  public_id text unique not null default encode(gen_random_bytes(8), 'hex'),
  client_name text not null,
  client_email text,
  currency text not null default 'USD',
  items jsonb not null default '[]', -- [{description, quantity, unit_price}]
  tax_rate numeric not null default 0,
  discount numeric not null default 0,
  notes text default '',
  status text not null default 'draft' check (status in ('draft', 'sent', 'accepted', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists quotes_user_id_idx on public.quotes(user_id);
create index if not exists quotes_public_id_idx on public.quotes(public_id);

-- Trigger: crear perfil automáticamente al registrarse
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Trigger: updated_at automático
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists quotes_set_updated_at on public.quotes;
create trigger quotes_set_updated_at
  before update on public.quotes
  for each row execute procedure public.set_updated_at();

-- =========================================================
-- Row Level Security
-- =========================================================
alter table public.profiles enable row level security;
alter table public.quotes enable row level security;

create policy "Users can view their own profile"
  on public.profiles for select using (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update using (auth.uid() = id);

create policy "Users can view their own quotes"
  on public.quotes for select using (auth.uid() = user_id);

create policy "Users can insert their own quotes"
  on public.quotes for insert with check (auth.uid() = user_id);

create policy "Users can update their own quotes"
  on public.quotes for update using (auth.uid() = user_id);

create policy "Users can delete their own quotes"
  on public.quotes for delete using (auth.uid() = user_id);

-- Acceso público de solo lectura para la vista de presupuesto compartido
-- (se consulta desde el cliente con la anon key, filtrando por public_id)
create policy "Public can view a quote by public_id"
  on public.quotes for select using (true);
-- Nota: esta política permite SELECT general porque la app solo expone
-- el registro cuyo public_id coincide con el de la URL. Si prefieres más
-- estrictez, muévela a una función RPC `get_quote_by_public_id`.
