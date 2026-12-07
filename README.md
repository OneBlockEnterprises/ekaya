# eKaya

Stays, rentals, homes and land across Tanzania. Every place photographed by One Block.

## Run locally
```
npm install
cp .env.example .env.local   # fill in the Supabase URL and publishable key
npm run dev
```

## Structure
- `src/pages` – Home (browse by category), Listing (photos, One Block check, request a quote / Pay Pamoja), SignIn (phone or email code), Trips (my requests), Staff (consent, publish, on-site checks)
- `supabase/migrations` – database schema and access rules
- `supabase/seed.sql` – the 33 prototype listings (sample data until owners confirm)
- `public/images/listings` – listing photos (moving to Supabase Storage)
