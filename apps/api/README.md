# Mzalendo API

Hono-based REST API running on Cloudflare Workers with D1 (SQLite) and BetterAuth.

## Prerequisites

- Node.js >= 18
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/)
- A Cloudflare account with a D1 database named `mzalendo`
- Google OAuth credentials from [Google Cloud Console](https://console.cloud.google.com/apis/credentials)

## Setup

### 1. Install dependencies

```sh
pnpm install
```

### 2. Configure environment variables

Copy the example file and fill in your values:

```sh
cp .dev.vars.example .dev.vars
```

| Variable | Description |
|---|---|
| `DATABASE_URL` | Postgres connection string (legacy, kept for Drizzle Kit) |
| `IS_DEV` | Set to `true` for local development |
| `BETTER_AUTH_SECRET` | 32+ character secret for signing tokens |
| `BETTER_AUTH_URL` | Base URL of the API (`http://localhost:8787` locally) |
| `GOOGLE_CLIENT_ID` | Google OAuth 2.0 client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth 2.0 client secret |

Set the Google OAuth redirect URI in Google Cloud Console to:

```
http://localhost:8787/api/auth/callback/google
```

### 3. Generate Cloudflare types

```sh
npx wrangler types --env-interface CloudflareBindings
```

### 4. Run BetterAuth migrations

Start the dev server, then create the auth tables in local D1:

```sh
npx wrangler dev
```

```sh
curl -X POST http://localhost:8787/api/auth/migrate \
  -H "x-migration-secret: <YOUR_BETTER_AUTH_SECRET>"
```

This creates the `user`, `session`, `account`, `verification`, and `jwks` tables.

### 5. Seed the D1 database

Import the seed file into local D1:

```sh
npx wrangler d1 execute mzalendo --local --file=d1-seed.sql
```

## Development

```sh
npx wrangler dev
```

The API is available at `http://localhost:8787`.

## API Routes

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/counties` | Public | List counties (paginated, searchable) |
| `GET` | `/api/counties/:id` | Public | County detail with geometry |
| `GET` | `/api/constituencies` | Public | List constituencies |
| `GET` | `/api/constituencies/:id` | Public | Constituency detail with geometry |
| `GET` | `/api/wards` | Public | List wards |
| `GET` | `/api/wards/:id` | Public | Ward detail with geometry |
| `GET` | `/api/parties` | Public | List parties |
| `GET` | `/api/parties/:id` | Public | Party detail |
| `GET` | `/api/governors` | Public | List governors |
| `GET` | `/api/governors/:id` | Public | Governor detail |
| `GET` | `/api/mps` | Public | List MPs |
| `GET` | `/api/mps/:id` | Public | MP detail |
| `GET` | `/api/mcas` | Public | List MCAs |
| `GET` | `/api/mcas/:id` | Public | MCA detail |
| `POST/PUT/DELETE` | `/api/{resource}` | Admin/Moderator | Write operations (role-gated) |
| `GET/POST` | `/api/auth/*` | Public | BetterAuth endpoints |
| `POST` | `/api/auth/migrate` | Secret | Run auth DB migrations |

### Query parameters (list endpoints)

| Param | Type | Default | Description |
|---|---|---|---|
| `page` | number | `1` | Page number |
| `perPage` | number | `30` | Items per page (max 100) |
| `sortOrder` | `asc` \| `desc` | `asc` | Sort direction |
| `q` | string | — | Search by name |

Some endpoints accept additional filters (`countyCode`, `constituencyCode`, `partyId`, `wardCode`, `active`).

## Authentication

Authentication is handled by [BetterAuth](https://better-auth.com) with:

- **Google OAuth** as the only sign-in method
- **JWT plugin** for token-based auth
- **Admin plugin** with three roles:

| Role | Permissions |
|---|---|
| `user` | Read-only access to all data tables |
| `moderator` | Read/write on all data tables |
| `admin` | Full access including user management |

Write endpoints (`POST`, `PUT`, `DELETE`) require `admin` or `moderator` role. Unauthenticated requests get `401`, insufficient role gets `403`.

## Production Deployment

### 1. Deploy the Worker

```sh
npx wrangler deploy
```

### 2. Set secrets

```sh
npx wrangler secret put BETTER_AUTH_SECRET
npx wrangler secret put BETTER_AUTH_URL
npx wrangler secret put GOOGLE_CLIENT_ID
npx wrangler secret put GOOGLE_CLIENT_SECRET
```

### 3. Run remote migrations

Seed the remote D1 database:

```sh
npx wrangler d1 execute mzalendo --remote --file=d1-seed.sql
```

Run BetterAuth migrations against production:

```sh
curl -X POST https://your-worker.workers.dev/api/auth/migrate \
  -H "x-migration-secret: <YOUR_PRODUCTION_SECRET>"
```

### 4. Update Google OAuth redirect URI

In Google Cloud Console, add the production callback:

```
https://your-worker.workers.dev/api/auth/callback/google
```
