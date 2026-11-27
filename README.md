# YourSchoolHolidays.com

Discover something amazing to do with your kids. A family activity discovery
platform for school holidays, weekends and everything in between — built as
a real parent + vendor + admin marketplace, not a demo.

## Stack

Next.js 16 (App Router, TypeScript, Turbopack) · Tailwind CSS v4 · Supabase
(Auth + Postgres, schema ready — see below) · MapLibre GL (OSM tiles, no API
key) · Server Actions for all mutations.

## Status: running without a live Supabase project

This build was done without a connected Supabase project (the org's two
free-tier project slots were already in use). Rather than fake the backend,
the data layer is built behind one seam:

- **`src/lib/data/*.ts`** — every page and server action calls these
  functions (`searchActivities`, `createActivity`, `toggleSaved`, etc). Today
  they read/write a real local file-backed store
  (`src/lib/server/jsonStore.ts`, persisted to `.data/dev-db.json`, gitignored)
  with real bcrypt-hashed passwords and signed session cookies
  (`src/lib/server/auth.ts`, `localAuth.ts`) — not a mock. Everything you can
  click actually works end to end: signup, onboarding, search/filter,
  save/favourite, vendor activity CRUD with an approval workflow, admin
  moderation.
- **`src/lib/supabase/*.ts`** — the real Supabase browser/server/middleware
  clients, ready to use once a project exists.
- **`supabase/migrations/`** — the full production schema + RLS policies
  (profiles, children, vendors, activities, categories, saved_activities,
  reviews, reports, analytics_events, etc).
- **`supabase/seed.sql`** — static lookup data (categories, city locations).

**To connect a real project:** create a Supabase project, apply the two
migrations in `supabase/migrations/`, run `supabase/seed.sql`, set
`NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` (see
`.env.example`), and swap the implementations inside `src/lib/data/*.ts` and
`src/lib/server/auth.ts` to call `supabase-js` instead of the local store.
The RLS policies already enforce the same ownership rules the local store
enforces in code (a parent only sees their own data, a vendor only edits
their own activities, only an admin can approve).

## Local development

```bash
npm install
npm run dev
```

Open http://localhost:3000. On first run, visit `/admin/setup` once to
create the first admin account (only available while no admin exists).

Demo/seed data: 17 vendors, 51+ activities across Sydney, Melbourne and
Brisbane — free and paid, indoor and outdoor, every category. Activity
photos are locally-generated placeholder images (`/api/placeholder`) so the
app never depends on an external image CDN being reachable.

## Scope decisions worth knowing about

- **Activities are hosted at the vendor's registered address.** Multi-venue
  support per vendor is a natural next step but wasn't built — the add
  activity wizard confirms the vendor's address rather than asking again.
- **Payments are not implemented.** Vendor plans (Free/Pro/Business) and
  booking commissions are modelled in the schema and shown in the UI, but
  billing is explicitly marked "Coming Soon" rather than faked.
- **AI features are a deterministic placeholder, not an LLM.** `src/lib/ai/service.ts`
  defines the abstraction (`findActivities`, and reserved shapes for
  `planDay` / `planHolidays`) and implements rule-based keyword parsing
  today, clearly labelled as such in the UI. Swapping in a real model later
  means implementing against the same function signatures.
- **`/free-school-holiday-activities/:city` and `/kids-activities/:city`**
  from the original URL list were intentionally not built as separate pages
  — they'd be near-duplicate content of `/school-holidays/:city`. Category
  landing pages (`/activities/:city/:category`) and city holiday pages
  (`/school-holidays/:city`) cover the same SEO intent without duplication.
- **Map tiles** use free OpenStreetMap raster tiles via MapLibre — fine for
  this traffic level, but swap for a paid tile provider before scaling up.

## Project structure

```
src/app/                 Routes (App Router). (site)/ = parent-facing pages
                         with the public header/footer; vendor/, admin/ have
                         their own dashboard shells and auth gates.
src/components/          ui/ (design system), layout/, activity/, vendor/, marketing/
src/lib/data/            Data access functions (the Supabase/local-store seam)
src/lib/server/          Local dev store, local auth, session handling
src/lib/supabase/        Real Supabase client setup (browser/server/middleware)
src/lib/ai/              AI service abstraction
supabase/migrations/     Schema + RLS
```
