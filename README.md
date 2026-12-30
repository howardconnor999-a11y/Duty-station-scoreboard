# Duty Station Scoreboard

Phone-first guide to U.S. Army duty stations for military families. Installation facts are sourced; family scores appear only after approved reviews.

## Stack

- Next.js App Router, TypeScript, Tailwind CSS
- Postgres via `pg` (`DATABASE_URL`, Neon pooled host)
- Resend for newsletter audience adds and sponsor inquiry mail

## Local setup

```bash
cp .env.example .env.local
npm install
npm run dev
```

The site builds and renders from `src/data/stations.ts` when `DATABASE_URL` is unset. Attach Postgres to enable reviews, analytics, signups, and sponsors. Schema creation and station seeding run automatically through `ensureSchema()`.

Use Neon’s pooled connection string (`-pooler` host) in `DATABASE_URL`. The app keeps one `pg` pool per warm Vercel instance, closes idle clients before Fluid suspends that instance, and caches the active sponsor for the site banner so most page views skip Postgres. Admin sponsor saves invalidate that cache.

Families can leave a 30-second star rating at `/rate` (optional `?station=<slug>`). Quick ratings use the same moderation queue as full reviews.

The free printable PCS checklist PDF is served at `/pcs-pack-out-hand-carry-checklist.pdf`. Rebuild it from the one-page print layout with `./scripts/generate-pcs-checklist-pdf.sh`.

## Scripts

- `npm run dev` — local server
- `npm run build` — production build
- `npx tsc --noEmit` — typecheck
- `npm run test:db-retry` — transient Postgres read-retry checks
- `npm run test:pageviews` — built-in pageview bot/health-check filters

## Admin API

Send `Authorization: Bearer $ADMIN_TOKEN` or `x-admin-token: $ADMIN_TOKEN`.

- `GET /api/admin/queue` — pending items include `kind` and `label` (`Quick rating`, `Full review`, or `Station suggestion`)
- `POST /api/admin/approve` `{ "id": 1, "action": "approve" | "reject" }`
- `GET /api/admin/stats`
- `GET /api/admin/searches`
- `GET /api/admin/sponsors`
- `POST /api/admin/sponsors`
- `GET /api/admin/newsletter-preview`
- `GET /api/admin/questions`
- `POST /api/admin/questions` `{ "id": 1, "type": "question" | "answer", "action": "approve" | "reject" }`
- `PATCH /api/admin/questions/[id]` `{ "type": "question" | "answer", "action": "approve" | "reject" }`

Public Family Q&A posts go to `POST /api/questions` and `POST /api/questions/[id]/answers`. Emails stay private and never appear on station pages.
