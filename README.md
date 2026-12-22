# Duty Station Scoreboard

Phone-first guide to U.S. Army duty stations for military families. Installation facts are sourced; family scores appear only after approved reviews.

## Stack

- Next.js App Router, TypeScript, Tailwind CSS
- Postgres via `pg` (`DATABASE_URL`)
- Resend for newsletter audience adds and sponsor inquiry mail

## Local setup

```bash
cp .env.example .env.local
npm install
npm run dev
```

The site builds and renders from `src/data/stations.ts` when `DATABASE_URL` is unset. Attach Postgres to enable reviews, analytics, signups, and sponsors. Schema creation and station seeding run automatically through `ensureSchema()`.

## Scripts

- `npm run dev` — local server
- `npm run build` — production build
- `npx tsc --noEmit` — typecheck

## Admin API

Send `Authorization: Bearer $ADMIN_TOKEN` or `x-admin-token: $ADMIN_TOKEN`.

- `GET /api/admin/queue`
- `POST /api/admin/approve` `{ "id": 1, "action": "approve" | "reject" }`
- `GET /api/admin/stats`
- `GET /api/admin/searches`
- `GET /api/admin/sponsors`
- `POST /api/admin/sponsors`
- `GET /api/admin/newsletter-preview`
