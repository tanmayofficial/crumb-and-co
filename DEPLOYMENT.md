# Crumb & Co. — Free Deployment & Owner Operations Guide

Deploy **Crumb & Co.** for **$0/month** using:
- **Supabase** (Free PostgreSQL database)
- **Render** (Free Node.js Express API)
- **Vercel** (Free React + Vite static storefront)

---

## 1. Set Up PostgreSQL on Supabase (Free Tier)

1. Create a free project at [supabase.com](https://supabase.com) and open **Connect** (top bar) → **Shared pooler** (port `6543`, IPv4-compatible for Render free tier).
2. Copy your connection string and replace `[YOUR-DATABASE-PASSWORD]` with your database password.
   - Example format:
     ```text
     postgresql://postgres.<project-ref>:[YOUR-DATABASE-PASSWORD]@<region>.pooler.supabase.com:6543/postgres
     ```
   - **Important:** If your password contains special characters (`@`, `#`, `/`, `?`, `%`, `:`, `&`), percent-encode them in the URI (for example, `@` → `%40`, `#` → `%23`).
3. Create the tables (`cakes`, `orders`, `order_items`) and seed all 10 eggless cakes using **either** method below (both are idempotent and safe to re-run):
   - **Option 1 — One-command setup (local terminal or Render Shell):**
     Set `DATABASE_URL` in your `.env` (or environment) and run:
     ```bash
     npm run db:setup
     ```
   - **Option 2 — Supabase SQL Editor (browser only):**
   1. Open **SQL Editor** → **New query**, paste `backend/db/supabase_schema.sql`, and click **Run**.
   2. Open **New query**, paste `backend/db/supabase_seed.sql`, and click **Run**.

> **How connection priority works:** Whenever `DATABASE_URL` is set (in `.env`, Render Environment Variables, or AI Studio Secrets), the backend automatically connects to Supabase over TLS on port `6543`. When `DATABASE_URL` is empty, it automatically falls back to AI Studio's built-in Cloud SQL (`SQL_*` variables).

---

## 2. Deploy the Express API on Render (Free Web Service)

1. Push this repository to GitHub.
2. Sign in to [render.com](https://render.com) → **New +** → **Web Service** → connect your GitHub repository.
3. Configure the service:
   - **Runtime**: `Node`
   - **Region**: `Singapore` (closest free region to India / Asia-Pacific)
   - **Build Command**: `npm install`
   - **Start Command**: `npm run start:server`
   - **Instance Type**: `Free`
4. Add these **Environment Variables** in Render:
   - `NODE_ENV` = `production`
   - `DATABASE_URL` = `<your Supabase Shared Pooler URI on port 6543>`
   - `CLIENT_ORIGIN` = `https://crumb-and-co-frontend.vercel.app` *(replace with your exact Vercel URL; comma-separate multiple origins)*
5. Click **Create Web Service**. Once live, open `https://<your-render-app>.onrender.com/api/health` and confirm it returns `{"status":"ok",...}`.

> **Free-tier note:** Render free Web Services sleep after 15 minutes of inactivity. The first request after sleep takes ~30–50 seconds to wake up, then subsequent requests are instant.

---

## 3. Deploy the React Storefront on Vercel (Free Hobby Tier)

1. Sign in to [vercel.com](https://vercel.com) → **Add New…** → **Project** → import the same GitHub repository.
2. Verify the project settings:
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Add this **Environment Variable** in Vercel:
   - `VITE_API_BASE_URL` = `https://<your-render-app>.onrender.com` *(no trailing slash)*
4. Click **Deploy**.
5. Copy your new Vercel URL (for example, `https://crumb-and-co.vercel.app`), return to **Render → Environment**, update `CLIENT_ORIGIN` to:
   ```text
   https://crumb-and-co.vercel.app
   ```
   and save (Render will redeploy automatically so CORS allows your live storefront).

---

## 4. Marking Orders "Ready" Without an Admin Dashboard (Option A)

Because there is no public status-update API route, customers can only create orders (`PENDING_PAYMENT`) and confirm UPI payment (`PROCESSING`). Only the bakery owner updates orders to `READY` directly inside Supabase.

### Option A1 — Visual Table Editor (No SQL Needed)
1. Open **Supabase → Table Editor → `orders`**.
2. Filter or sort by `created_at` descending to see incoming orders with `status = 'PROCESSING'`.
3. Click the `status` cell for an order (e.g. `CAKE-1001`), change it to `READY`, and save.
4. When the customer clicks **Refresh status** in **My Orders**, the card updates immediately to **Ready for Pickup** or **Ready for Delivery**.

### Option A2 — Quick SQL Queries (Supabase SQL Editor)
View all orders currently being baked:
```sql
SELECT order_code, customer_name, customer_phone, fulfillment_type, total_amount, note, created_at
FROM public.orders
WHERE status = 'PROCESSING'
ORDER BY created_at ASC;
```

Mark a specific order as ready:
```sql
UPDATE public.orders
SET status = 'READY'
WHERE order_code = 'CAKE-1001';
```

---

## 5. Running Locally

```bash
npm install
# Copy .env.example to .env and fill in either SQL_* variables or DATABASE_URL
npm run dev
```

Open `http://localhost:3000` for the unified storefront + Express API.
