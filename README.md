# Foreman Finance

Macro investment signal dashboard combining Ray Dalio's Big Cycle framework with Chris Camillo's social arbitrage method.

## Features

- **Macro Dashboard** — Dalio's 6 Forces scored weekly (1-10 gauges with color coding)
- **Signals** — Camillo social arbitrage signals with confidence tracking
- **Recommendations** — Top actionable ideas ranked by combined score
- **History** — All past signals and recommendations, filterable by week

## Deploy to Vercel

### Step 1: Create Supabase Tables

Go to your Supabase project → SQL Editor → run:

```sql
create table if not exists finance_cycle_scores (
  id text primary key,
  week text,
  force text,
  score int,
  notes text,
  "updatedAt" text
);

create table if not exists finance_signals (
  id text primary key,
  week text,
  type text,
  ticker text,
  signal text,
  confidence int,
  thesis text,
  "timeHorizon" text,
  status text,
  "addedAt" text
);

create table if not exists finance_recommendations (
  id text primary key,
  week text,
  rank int,
  title text,
  score float,
  lens text,
  thesis text,
  implementation text,
  risk text,
  "timeHorizon" text,
  "addedAt" text
);
```

### Step 2: Import repo to Vercel

1. Go to vercel.com → Add New Project
2. Import `jerikbledsoe/foreman-finance`
3. Add Environment Variables:
   ```
   GOOGLE_CLIENT_ID=<your-google-client-id>
   GOOGLE_CLIENT_SECRET=<your-google-client-secret>
   NEXTAUTH_SECRET=<your-nextauth-secret>
   NEXTAUTH_URL=https://your-vercel-url.vercel.app
   ```
   (Get these values from Foreman — he has them stored securely.)
4. Deploy

### Step 3: Seed Initial Data

After deploy, hit this URL once to seed the March 2026 data:
```
https://your-vercel-url.vercel.app/api/setup
```

### Step 4: Google OAuth Redirect URI

Add your Vercel URL to Google Cloud Console:
- Authorized redirect URIs: `https://your-vercel-url.vercel.app/api/auth/callback/google`

## Local Development

```bash
npm install
npm run dev
# App runs on localhost:3000
```

Seed locally:
```bash
node scripts/seed.js
# (requires tables to exist in Supabase first)
```

## Tech Stack

- Next.js 15 / React 19
- Tailwind CSS v4
- Supabase (database)
- NextAuth.js v4 (Google OAuth)
- Vercel (hosting)
