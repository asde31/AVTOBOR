-- AVTOBOR — схема базы данных (выполните в Supabase → SQL Editor)
-- -----------------------------------------------------------------

-- Профили пользователей (вход по номеру телефона)
create table if not exists public.profiles (
  id         uuid primary key default gen_random_uuid(),
  phone      text unique not null,
  name       text,
  created_at timestamptz default now()
);

-- Объявления
create table if not exists public.listings (
  id          uuid primary key default gen_random_uuid(),
  brand       text,
  model       text,
  year        text,
  mileage     text,
  price       text,
  description text,
  is_new      boolean default false,
  image_url   text,
  phone       text,          -- телефон продавца
  owner_name  text,          -- имя продавца
  created_at  timestamptz default now()
);

create index if not exists listings_created_idx on public.listings (created_at desc);

-- ------------------------------------------------------------------
-- Row Level Security (RLS)
-- Демо-политики: все могут читать и создавать. Удалять — все (MVP).
-- Для продакшена ужесточите (например, привязку к auth.uid()).
-- ------------------------------------------------------------------
alter table public.listings enable row level security;
alter table public.profiles enable row level security;

drop policy if exists "listings_select" on public.listings;
create policy "listings_select" on public.listings for select using (true);

drop policy if exists "listings_insert" on public.listings;
create policy "listings_insert" on public.listings for insert with check (true);

drop policy if exists "listings_delete" on public.listings;
create policy "listings_delete" on public.listings for delete using (true);

drop policy if exists "profiles_all" on public.profiles;
create policy "profiles_all" on public.profiles for all using (true) with check (true);

-- ------------------------------------------------------------------
-- Storage: создайте публичный bucket "photos"
-- (Storage → New bucket → name: photos → Public bucket ✔)
-- Затем разрешите загрузку/чтение:
-- ------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('photos', 'photos', true)
on conflict (id) do update set public = true;

drop policy if exists "photos_read" on storage.objects;
create policy "photos_read" on storage.objects for select
  using (bucket_id = 'photos');

drop policy if exists "photos_write" on storage.objects;
create policy "photos_write" on storage.objects for insert
  with check (bucket_id = 'photos');
