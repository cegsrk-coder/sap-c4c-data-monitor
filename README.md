# Data Load Monitor

A polished dashboard that shows live record counts from SAP Cloud for Customer (C4C) OData endpoints, refreshing every 5 minutes.

- **Individual Customers** count
- **Corporate Accounts** count
- **Combined total** of both
- Server-side fetch with HTTP Basic Auth (no SAP credentials in the browser)
- Shared-password gate for the dashboard itself
- Dark-first UI built with Next.js 15, Tailwind CSS, framer-motion, and lucide-react

## Endpoints monitored

```
GET ${SAP_BASE_URL}/sap/c4c/odata/v1/customer/IndividualCustomerCollection/$count
GET ${SAP_BASE_URL}/sap/c4c/odata/v1/customer/CorporateAccountCollection/$count
```

Both return a plain-text integer. The Next.js API route `/api/counts` calls them in parallel server-side, returns a small JSON payload, and SWR polls it every 5 minutes from the dashboard.

## Local setup

Requirements: **Node.js 20+** and npm.

```bash
# 1. Install dependencies
npm install

# 2. Create your local env file
cp .env.example .env.local

# 3. Edit .env.local and fill in:
#    SAP_BASE_URL              (already set to https://my355618.crm.ondemand.com)
#    SAP_USERNAME              your SAP C4C user
#    SAP_PASSWORD              your SAP C4C password
#    DASHBOARD_PASSWORD        any password you want users to type to view the dashboard
#    DASHBOARD_SESSION_SECRET  a long random string (see below)
#
# Generate a session secret:
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# 4. Run dev server
npm run dev
```

Open <http://localhost:3000>. You'll be redirected to `/login`. Enter `DASHBOARD_PASSWORD`. The dashboard then polls the SAP endpoints every 5 minutes.

## Production build

```bash
npm run build
npm start
```

## Deploy to Vercel

1. Push this directory to a GitHub/GitLab/Bitbucket repo. **Do not commit `.env.local`** — it's already in `.gitignore`.
2. In Vercel: **New Project → Import** the repo.
3. Under **Environment Variables**, add the same five keys from `.env.example` for the **Production** (and optionally **Preview**) environment.
4. Deploy. The first build creates the production app and starts serving.
5. After deploy, visit the URL → log in with `DASHBOARD_PASSWORD`.

> **Note on network reachability**: Vercel's serverless functions have outbound internet access, so they can call your public SAP C4C tenant URL. If your tenant is restricted by IP allow-list, host on an Accenture-internal VM instead and run `npm run build && npm start` behind your network gateway.

## Project structure

```
app/
  api/auth/route.ts     POST verifies dashboard password, sets signed cookie. DELETE = logout.
  api/counts/route.ts   GET fetches both OData endpoints in parallel.
  login/page.tsx        Password gate.
  page.tsx              Dashboard shell (server component, passes SAP host to client).
  layout.tsx            Root layout, fonts, theme bootstrap.
  globals.css           Tailwind + theme tokens + gradient utilities.
components/
  Dashboard.tsx         Client component: SWR polling, layout.
  CountCard.tsx         Per-object count card.
  TotalCard.tsx         Combined total card (emphasized).
  RefreshIndicator.tsx  Last-updated + countdown to next refresh.
  ThemeToggle.tsx       Light/dark toggle.
  AnimatedNumber.tsx    Count-up animation.
  LoginForm.tsx         Login form.
lib/
  env.ts                Typed env access; throws if any required var is missing.
  odata.ts              fetchCount() helper with Basic Auth, timeout, structured errors.
  auth.ts               HMAC-SHA256 signed session cookie (Web Crypto, edge-runtime safe).
  cn.ts                 Tailwind class merger (clsx + tailwind-merge).
middleware.ts           Gates every route except /login and /api/auth.
```

## How auth works

- `DASHBOARD_PASSWORD` is the shared password users type at `/login`.
- On success, the server signs a payload `<expiresAt>.<HMAC-SHA256>` with `DASHBOARD_SESSION_SECRET` and sets it as the `dlm_session` cookie (HttpOnly, SameSite=Lax, Secure in production, 7-day expiry).
- `middleware.ts` verifies the signature and expiry on every request. Invalid/missing → redirect to `/login` (or `401` for API routes).
- Only the server ever sees the SAP credentials. The client only ever calls `/api/counts` and gets JSON back.

## Adding a third object

1. Add the path to `ENDPOINTS` in `lib/odata.ts`.
2. In `app/api/counts/route.ts`, add it to the `Promise.all` and to the response body.
3. Drop another `<CountCard>` into `components/Dashboard.tsx`.
4. Update the total in `route.ts` to include the new count.

## Security notes (read me)

- The SAP password should be stored only in `.env.local` (dev) and Vercel's encrypted env vars (prod). Never commit it.
- If the credentials shared in the Claude Code chat were real, **rotate them**.
- The shared-password login is intended for trusted internal use. If you expose this dashboard publicly, switch to per-user auth (e.g. NextAuth) and add rate limiting on `/api/auth`.
