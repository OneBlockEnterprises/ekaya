-- eKaya initial schema (Supabase / Postgres)

create type listing_category as enum ('short-stay','long-term','buy-home','land');
create type price_period as enum ('night','month','sale');
create type user_role as enum ('guest','host','staff');
create type booking_status as enum ('requested','quoted','accepted','paid','checked_in','completed','cancelled','refunded');
create type check_result as enum ('pass','fail','na');

-- People (one row per auth user)
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text,
  phone text unique,
  role user_role not null default 'guest',
  bio text,
  created_at timestamptz not null default now()
);

create table listings (
  id text primary key,                       -- slug, e.g. 'paje-villas'
  host_id uuid references profiles,
  title text not null,
  category listing_category not null,
  location text not null,
  city text,
  lat double precision, lng double precision,
  price_tzs bigint,                          -- null = rate on request
  period price_period,
  bedrooms int, baths int, guests int,
  tagline text,
  description text,
  is_hotel boolean not null default false,
  featured boolean not null default false,
  featured_priority int,
  owner_consent boolean not null default false,   -- must be true before publishing
  published boolean not null default false,
  sample_data boolean not null default true,      -- prototype data until confirmed
  created_at timestamptz not null default now()
);

create table listing_photos (
  id bigserial primary key,
  listing_id text not null references listings on delete cascade,
  storage_path text not null,
  position int not null default 0,
  shot_by_one_block boolean not null default true,
  shot_on date
);

-- The on-site check: eKaya's core edge
create table verifications (
  id bigserial primary key,
  listing_id text not null references listings on delete cascade,
  inspector_id uuid references profiles,
  visited_on date not null,
  power_backup check_result, water check_result, wifi check_result,
  wifi_mbps numeric,
  notes text,
  created_at timestamptz not null default now()
);

create table bookings (
  id uuid primary key default gen_random_uuid(),
  listing_id text not null references listings,
  guest_id uuid not null references profiles,
  check_in date not null, check_out date,
  guests int,
  status booking_status not null default 'requested',
  quote_tzs bigint,
  group_payment boolean not null default false,   -- Pay Pamoja
  created_at timestamptz not null default now()
);

-- One row per payer (Pay Pamoja = several rows). Money is held by the licensed provider, never by eKaya.
create table payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings on delete cascade,
  payer_phone text not null,
  amount_tzs bigint not null,
  method text,                                    -- mpesa | mixx | airtel | card
  provider_ref text,
  status text not null default 'pending',         -- pending | succeeded | failed | refunded
  created_at timestamptz not null default now()
);

create table messages (
  id bigserial primary key,
  booking_id uuid references bookings on delete cascade,
  listing_id text references listings,
  sender_id uuid not null references profiles,
  recipient_id uuid not null references profiles,
  body text not null,
  created_at timestamptz not null default now()
);

create table saved_listings (
  user_id uuid references profiles on delete cascade,
  listing_id text references listings on delete cascade,
  primary key (user_id, listing_id)
);

-- Row level security
alter table profiles enable row level security;
alter table listings enable row level security;
alter table listing_photos enable row level security;
alter table verifications enable row level security;
alter table bookings enable row level security;
alter table payments enable row level security;
alter table messages enable row level security;
alter table saved_listings enable row level security;

create function is_staff() returns boolean language sql stable security definer as
$$ select exists(select 1 from profiles where id = auth.uid() and role = 'staff') $$;

create policy "own profile" on profiles for all using (id = auth.uid()) with check ((id = auth.uid() and role = 'guest') or is_staff());
create policy "public listings" on listings for select using (published or host_id = auth.uid() or is_staff());
create policy "staff manage listings" on listings for all using (is_staff()) with check (is_staff());
create policy "public photos" on listing_photos for select using (true);
create policy "staff photos" on listing_photos for all using (is_staff()) with check (is_staff());
create policy "public checks" on verifications for select using (true);
create policy "staff checks" on verifications for all using (is_staff()) with check (is_staff());
create policy "booking parties" on bookings for select using (
  guest_id = auth.uid() or is_staff() or exists(select 1 from listings l where l.id = listing_id and l.host_id = auth.uid()));
create policy "guest creates booking" on bookings for insert with check (guest_id = auth.uid());
create policy "booking payments" on payments for select using (
  exists(select 1 from bookings b where b.id = booking_id and (b.guest_id = auth.uid() or is_staff())));
create policy "message parties" on messages for select using (sender_id = auth.uid() or recipient_id = auth.uid() or is_staff());
create policy "send message" on messages for insert with check (sender_id = auth.uid());
create policy "own saved" on saved_listings for all using (user_id = auth.uid()) with check (user_id = auth.uid());
-- Payment rows are written only by server functions (service role), never by the browser.
