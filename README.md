# StockPilot

Full-stack inventory management for a computer hardware store.

## Stack
React + TypeScript, Vite, Tailwind CSS, Supabase (PostgreSQL, Auth, RLS), Recharts, Lucide.

## Setup
1. Create a Supabase project.
2. Open SQL Editor and run `supabase/migrations/001_schema.sql`, then `002_seed.sql`.
3. Copy `.env.example` to `.env` and add your project URL and anon key.
4. `npm install && npm run dev`
5. Register the first user, then in SQL set that profile role to `admin`:
   `update public.profiles set role='admin' where id='YOUR_USER_ID';`

## Modules
Dashboard, Products, Categories, Suppliers, Warehouses, Stock, Purchases, Sales, Reports, Users, Settings.

All stock mutations run through PostgreSQL functions in a single transaction. RLS enforces roles on the server.
