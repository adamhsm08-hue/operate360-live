# Operate360 TM Ops Platform

Multi-tenant UK traffic management operations: street works jobs, TMP360 Pro plans, depot picking lists, and Lantra gang dispatch.

## Stack

- Next.js 15 App Router, TypeScript, Tailwind CSS
- Prisma + PostgreSQL
- Clerk authentication

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

If `DATABASE_URL` or Clerk keys are missing, Operate360 starts in **sample/demo mode** with seeded East Anglia TM jobs, gangs, and picking lists. Demo changes live in memory for the running process.

## Environment

Copy `.env.example` and set:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `CLERK_PUBLISHABLE_KEY` | Clerk publishable key |
| `CLERK_SECRET_KEY` | Clerk secret key |
| `TMP360_BASE_URL` | TMP360 Pro origin (default `https://tmp360pro.co.uk`) |
| `TMP360_API_KEY` | TMP360 API key |
| `TMP360_WEBHOOK_SECRET` | HMAC secret for `/api/webhooks/tmp360` |

Apply schema and seed:

```bash
npx prisma migrate deploy
npx tsx prisma/seed.ts
```

## TMP360 Pro

- Every job page has **Launch TMP360 Pro**, which deep-links with `externalJobId`, postcode, and job reference, plus a live depot picking list on the same page.
- Full product notes: [SPEC.md](./SPEC.md).
- Designer approval posts to `POST /api/webhooks/tmp360` with an HMAC-SHA256 signature.
- `plan.approved` upserts the TM plan and replaces picking items from `equipmentSchedule`.

## Modules

1. Job CRUD — UK postcode, NSG USRN, dates, speed limit, plan badges (`NO_PLAN`, `DRAFT`, `APPROVED`, `REVISION_REQUIRED`)
2. TMP360 deep-link and signed webhook
3. Printable depot picking and van-load lists
4. Gang dispatch with Lantra M1–M7 operatives and vehicles
