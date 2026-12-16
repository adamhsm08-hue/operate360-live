# Operate360 TM Ops Platform — SPEC

Multi-tenant UK Traffic Management operational platform for street works jobs, gang scheduling, depot picking lists, and TMP360 Pro plan integration.

## Stack

- Next.js 15 (App Router), TypeScript, Tailwind CSS
- Prisma ORM + PostgreSQL
- Clerk Auth

## Core modules

1. **Job Management** — UK utility/highway jobs: postcodes, NSG USRN, start/end dates, road speed limits.
2. **TMP360 Pro Integration**
   - Deep-link: **Launch TMP360 Pro** on every Job Details page (`externalJobId`, postcode, job reference).
   - Webhook: `POST /api/webhooks/tmp360` — HMAC-verified; upserts `TmPlan`; replaces `PickingItem`s from `equipmentSchedule`.
3. **Depot Picking & Van Load Lists** — Live checkable lists on Job Details plus printable depot/van pages.
4. **Gang & Operative Dispatch** — Assign Lantra M1–M7 qualified operatives and vehicles.

## TM plan status badges

| Status | Colour |
| --- | --- |
| `NO_PLAN` | Grey |
| `DRAFT` | Amber |
| `APPROVED` | Green |
| `REVISION_REQUIRED` | Red |

## How to run this setup immediately

This repository already contains the scaffold. From the repo root:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Without `DATABASE_URL` or Clerk keys the app runs in **sample/demo mode** with seeded East Anglia TM jobs.

### Cursor Composer prompt (if extending)

> Implement the Prisma schema, TMP360 service, and webhook route, then build the Job Details UI page with a "Launch TMP360 Pro" button and a live Depot Picking List component.

### Fresh greenfield (optional)

If starting a new empty folder instead of this repo:

1. `npx create-next-app@latest tm-ops-platform --typescript --tailwind --app`
2. Paste this `SPEC.md` into the project root and open Composer.
3. Use the prompt above.

## Environment

See `.env.example`:

- `DATABASE_URL`
- `CLERK_PUBLISHABLE_KEY` / `CLERK_SECRET_KEY`
- `TMP360_BASE_URL` / `TMP360_API_KEY` / `TMP360_WEBHOOK_SECRET`

## Key paths

| Path | Role |
| --- | --- |
| `prisma/schema.prisma` | Job, TmPlan, PickingItem, Gang, Operative, Vehicle |
| `src/services/tmp360.ts` | Deep-link + HMAC verify |
| `src/app/api/webhooks/tmp360/route.ts` | Signed webhook receiver |
| `src/app/jobs/[id]/page.tsx` | Job Details + Launch TMP360 Pro + live picking list |
