# Mzalendo — Technical Architecture

## Overview

This monorepo builds **Mzalendo**, a **civic education platform for Kenya** (wards, constituencies, counties, country) with **PostGIS** for spatial data, **mostly public** read traffic, and **optional Google sign-in** for contributions. The codebase evolved from an earlier **food-discovery** template; domain modules and schemas should align with this document rather than kitchen/commerce models.

---

## Tech stack

### Frontend (`apps/site`)

- **TanStack Router** (and Start-style SSR where configured) — file-based routes, type-safe navigation.
- **Tailwind CSS + shadcn/ui** — UI.
- **Public-first pages** — SSR/SSG for discoverable civic content (wards, counties, educational pages).

### Backend (`apps/api`)

- **Hono** with **`@hono/node-server`** on **Node** — HTTP API (`tsx` for dev, compiled `tsc` output for production).
- **Better Auth** — sessions and OAuth; **Google as the primary (initially only) identity** for signed-in flows.
- **Drizzle ORM** — typed SQL.
- **PostgreSQL** with **PostGIS** — hierarchies and **point-in-polygon** / distance queries (ward boundary, bbox, or polygon). Optional **pgvector** only if we add semantic search later; not required for core civic MVP.

### Shared (`packages/`)

- **@repo/isomorphic** — shared types and utilities.
- **@repo/typescript-config** — shared TS configs.

---

## Authentication and authorization

### Design choices

- **No email/password** for end users in the first iteration; **Google OAuth** reduces bot churn and outsources much account abuse handling.
- **Anonymous users** can read almost everything.
- **Signed-in users** (Google) can submit **leader blurbs**, **votes**, and **data edit proposals**, subject to **rate limits**.
- **Platform admins** review proposals and moderate content; this is a **small, privileged** surface area compared to the old kitchen multi-tenant model.

### Better Auth — suggested plugins

| Plugin                     | Role in Mzalendo                |
| -------------------------- | ------------------------------- |
| Core + **Google** provider | Primary sign-in path            |
| `admin` (if used)          | Moderation dashboard, user bans |
| `bearer` / `openAPI`       | Optional API clients and docs   |

### Roles (illustrative)

```
user.role: "platformAdmin" | "user"
```

- **`user`** — default for anyone who signs in with Google; can contribute within limits.
- **`platformAdmin`** — moderation queue, approve/reject proposals, manage bans.

**Organizations / kitchens** from the template are **not** part of the civic MVP; remove or ignore those concepts in new code.

---

## Geographic model

### Hierarchy

```
Country (Kenya)
  └── County
        └── Constituency
              └── Ward
```

Each node should have stable **IDs**, **names**, **codes** where official codes exist, and **geometry**:

- Early: **bounding boxes** or simplified polygons acceptable for MVP spatial joins.
- Later: **accurate multipolygons**, map editing workflows, imports from official datasets.

### PostGIS usage

- Store boundaries as `GEOMETRY(MultiPolygon, 4326)` or `GEOGRAPHY` depending on query patterns; be consistent across layers.
- **Resolve user point → ward**: `ST_Contains(ward.geom, ST_SetSRID(ST_MakePoint(lng, lat), 4326))` (or geography equivalents with careful indexing).
- **Indexes**: GiST on geometry columns; consider **partial** indexes for published rows only.

### Seeding

- Initial load from **curated datasets** (CSV/GeoJSON/SQL) checked into tooling or applied via migrations + seed scripts.
- Version boundary snapshots where the electoral map changes across election cycles (future: temporal modeling).

---

## Database schema (application tables — conceptual)

Better Auth continues to own `user`, `session`, `account`, etc. Application tables are illustrative; names can be adjusted in implementation.

### Administrative geography

```
ward
  id, name, code (optional), constituency_id FK,
  bbox or geom (PostGIS), created_at, updated_at

constituency
  id, name, code (optional), county_id FK,
  geom / bbox, created_at, updated_at

county
  id, name, code (optional), country_id FK,
  geom / bbox, created_at, updated_at

country
  id, name, iso_code, geom (optional)
```

### Representation (elected roles)

Model offices and terms so MCA / MP / governor sit at the **correct geographic level**.

```
elected_office   -- e.g. MCA, MP, Governor
office_holder    -- person + office + area (ward_id | constituency_id | county_id) + term dates
```

Attach **external references** (official bios, Hansard links) when available for transparency.

### Crowdsourced blurbs and votes

```
leader_blurb
  id, office_holder_id (or scoped entity), author_user_id,
  body (varchar with strict max length, e.g. 240 chars),
  created_at, status (pending|published|rejected)

blurb_vote
  blurb_id, user_id, value (+1 / -1 if desired), created_at,
  UNIQUE (blurb_id, user_id)
```

Ranking: **score** = aggregate votes; **tie-break** by recency or moderation boost; surface **top N** on leader/ward views.

### Data edit proposals

```
data_edit_proposal
  id, proposer_user_id, target_type (ward|constituency|county|office_holder|...),
  target_id, payload JSON (structured diff or fields),
  status (pending|accepted|rejected), reviewer_id, reviewed_at, notes
```

Admins **accept** (apply change to canonical tables or trigger merge job) or **reject** (spam, unsourced, duplicate).

---

## Key queries (PostGIS)

### Which ward contains this point?

```sql
SELECT w.*
FROM ward w
WHERE ST_Contains(
  w.geom,
  ST_SetSRID(ST_MakePoint(:lng, :lat), 4326)
)
LIMIT 1;
```

### Ward with parent context

```sql
SELECT w.*, c.name AS constituency_name, co.name AS county_name
FROM ward w
JOIN constituency c ON c.id = w.constituency_id
JOIN county co ON co.id = c.county_id
WHERE w.id = :ward_id;
```

---

## API structure (sketch)

### Public (no auth)

- `GET /geo/counties`, `GET /geo/constituencies`, `GET /geo/wards` — list/filter/pagination.
- `GET /geo/wards/:id` — ward detail + parent links + published representative summary.
- `GET /geo/resolve?lat=&lng=` — resolve coordinates to ward (and parents), rate-limited by IP.
- `GET /leaders/...` — public read models for MCAs, MPs, governors as data exists.

### Authenticated (Google session)

- `POST /blurbs` — create blurb (body length validated; rate limit).
- `POST /blurbs/:id/vote` — vote (one per user per blurb or as designed).
- `POST /proposals` — submit data edit proposal (rate limit).

### Admin

- `GET /admin/proposals` — queue.
- `POST /admin/proposals/:id/accept` | `.../reject`.
- `GET /admin/blurbs` — moderation for pending/f flagged content.

---

## Frontend routes (sketch)

### Public

- `/` — landing and mission.
- `/explore` — browse counties / drill-down.
- `/ward/:slugOrId` — ward page, map placeholder, representatives, top blurbs.
- `/constituency/:id`, `/county/:id` — hierarchy pages.
- `/about`, `/privacy` — policies and data sourcing.

### Authenticated

- `/contribute` — blurbs and proposals entry points.
- `/me` — minimal profile (Google-linked).

### Admin

- `/admin/moderation` — proposals and flagged blurbs.

---

## Rate limiting and abuse

- **Per IP** for anonymous `resolve` and heavy list endpoints.
- **Per user** for blurbs, votes, and proposals (token bucket or fixed window).
- **Google account** raises the cost of throwaway abuse; combine with **device/session** heuristics if needed later.
- Log moderation actions for accountability.

---

## Backend patterns (unchanged direction)

### Module layout

Domain routes under `src/routes/` (and shared `src/lib/`, `src/db/`) with **Hono handlers → services/repositories** as the codebase grows; keep validation with **Zod** at boundaries.

### Infrastructure (optional layers)

Logging, Redis cache, S3-compatible storage, and mail remain valid patterns:

| Cache target               | TTL (example) | Key idea                                       |
| -------------------------- | ------------- | ---------------------------------------------- |
| Ward detail                | 5–15 min      | `['ward', id]`                                 |
| Resolve(lat,lng) quantized | 1–5 min       | bucket coordinates to reduce cache cardinality |
| County list                | 1 h           | `['counties']`                                 |

**Email** is optional for MVP (no magic-link login); use for **admin notifications** (new proposal) if desired.

### Error codes (examples)

Replace kitchen-specific codes with civic ones, e.g. `WARD_NOT_FOUND`, `OUTSIDE_KENYA`, `PROPOSAL_LIMIT`, `BLURB_TOO_LONG`, `FORBIDDEN`, `UNAUTHORIZED`.

---

## Environment variables

### Required (typical)

```env
NODE_ENV=development
PORT=4000
DATABASE_URL=postgresql://user:pass@host:5432/mzalendo?sslmode=require
BETTER_AUTH_SECRET=...
API_URL=http://localhost:4000
FRONTEND_URL=http://localhost:3000
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
```

### Database extensions

```sql
CREATE EXTENSION IF NOT EXISTS postgis;
-- CREATE EXTENSION IF NOT EXISTS vector;  -- only if semantic search is added
```

### Optional

```env
REDIS_URL=redis://localhost:6379
RATE_LIMIT_REDIS_URL=...   # if distinct from cache
MAIL_PROVIDER=console
EMAIL_FROM=Mzalendo <hello@mzalendo.app>
```

---

## Migration path from the old template

### Remove or stop extending

- Kitchen / menu / order / cuisine / customer-favorite models and routes.
- Organization-as-kitchen assumptions in authz.

### Add

- PostGIS-enabled migrations; geographic and representation tables.
- Public read APIs and resolver endpoint with rate limits.
- Google-only auth configuration for contributors; admin moderation routes.

### Keep

- Monorepo layout, Hono app in `apps/api`, Drizzle + Postgres, TanStack site app, shared packages, and infrastructure abstractions where they still fit.

---

## Next steps (engineering)

1. Enable **PostGIS** on the database and add **ward / constituency / county / country** tables with geometry.
2. Import **seed boundary data** (your files → migrations or seed script).
3. Implement **`/geo/resolve`** and **ward detail** read paths.
4. Configure **Better Auth** with **Google** only for contribution routes; strip email/password from UX.
5. Add **blurb + vote + proposal** tables and admin review flow with **rate limits**.
6. Iterate on **map** UX and polygon accuracy.

---

## Production notes

| Concern     | Suggestion                                                |
| ----------- | --------------------------------------------------------- |
| Database    | Neon, Supabase, RDS, or self-hosted Postgres with PostGIS |
| API hosting | Railway, Render, Fly.io, or any Node-capable host         |
| Frontend    | Vercel, Cloudflare Pages, or static + edge                |
| Cache       | Upstash Redis or managed Redis                            |

For licensing and attribution of boundary datasets, document sources in the product and in `VISION.md` companion pages as you ingest data.
