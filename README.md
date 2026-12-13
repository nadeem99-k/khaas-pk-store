# Khaas.pk — Storefront & Vercel Serverless Backend

Curated Pakistani fashion, heritage footwear, Multani pottery, Swat/Sindh textiles, and Hunza pantry store built with **React 19 + TypeScript + Vite 6** and **Vercel Serverless Functions (`/api/*`) + PostgreSQL (`pg`)**.

## Required Environment Variables (Vercel Project Settings)

Configure these in **Vercel → Settings → Environment Variables** (never commit real secrets or prefix server secrets with `VITE_`):

- `VITE_SITE_URL` — Canonical domain URL (`https://khaas.pk`)
- `DATABASE_URL` — PostgreSQL connection string (Neon, Vercel Postgres, or Supabase Postgres)
- `ADMIN_USERNAME` — Staff login username (default: `admin`)
- `ADMIN_PASSWORD_HASH` — Scrypt hash generated locally via `node scripts/hash-admin-password.mjs "<strong-password>"`
- `ADMIN_SESSION_SECRET` — Random 64-character hex string for HMAC `HttpOnly` session cookies
- Optional Manual Transfer / Analytics variables listed in `.env.example`

## Database Setup, Migrations & Backups

1. **Generate admin password hash & session secret:**
   ```bash
   node scripts/hash-admin-password.mjs "YourStrongStaffPassword!"
   ```
2. **Schema & seed:**
   - The schema SQL lives in [`db/schema.sql`](db/schema.sql) (`products`, `orders`, `order_items`, `promo_redemptions`, `reviews`, `inquiries`, `newsletter_subscribers`).
   - API endpoints automatically run idempotent `CREATE TABLE IF NOT EXISTS` statements and insert the 12 canonical SKUs on first request (`ensureSchema` in `api/_lib/db.js`). You can also apply the schema manually before traffic:
     ```bash
     psql "$DATABASE_URL" -f db/schema.sql
     ```
3. **Database Backups:**
   - Enable automated daily point-in-time snapshots in your Postgres provider (Neon / Supabase).
   - Take manual logical backups before schema updates:
     ```bash
     pg_dump "$DATABASE_URL" --no-owner --no-acl -f "backup-$(date +%F).sql"
     ```

## Local Build & Automated Verification

```bash
npm run build
node scripts/test-api-e2e.mjs
```
