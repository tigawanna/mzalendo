# Mzalendo — Product Vision

## What we are building

Mzalendo is a **civic education platform for Kenyans**: a public, map-aware way to understand **where you are** in the administrative stack—**ward → constituency → county → country**—and **who represents you** at each level (MCA at ward, MP at constituency, governor at county). The product is seeded with authoritative geographic boundaries (including bounding boxes and, over time, full polygons) stored in **PostgreSQL with PostGIS**, so a visitor’s coordinates can resolve to a ward and drive relevant stats, history, and context.

Most of the experience is **readable without an account**. **Sign-in is optional** and used when someone contributes or votes. Authentication is **Google only** (no email/password): that pushes much abuse and identity friction to a provider that already enforces account quality, while we add **rate limits** and moderation on our side.

Beyond static reference data, the platform invites **crowdsourced nuance**: short, structured community blurbs about leaders (e.g. capped length so entries stay scannable), **upvotes** so the most endorsed perspectives surface first, and **proposed fixes** when boundary or biography data is wrong. **Admins** review proposals—accept, merge, or dismiss spam—so quality stays intentional as the dataset grows.

---

## The problem

Civic geography and representation are hard to navigate from scattered PDFs, Wikipedia fragments, and informal chat. Many Kenyans do not have a single place that answers: **which ward am I in?**, **who is my MCA?**, **what constituency am I in for the National Assembly?**, and **how do these layers relate on a map?** Official data exists but is not always packaged for everyday use; community knowledge is real but unstructured and easy to lose.

---

## Principles

1. **Public by default** — Browsing wards, boundaries (as we publish them), and representative roles should not require login.

2. **Location-aware, privacy-conscious** — Use the browser’s geolocation **with clear consent** to resolve ward and show local context; do not require precise location for read-only exploration (search and map picking remain alternatives).

3. **Google sign-in for contribution** — Writing blurbs, voting, or submitting edit proposals requires a signed-in identity via Google; combine with rate limits to limit noise and coordinated abuse.

4. **Tier-correct representation** — MCA ↔ ward, MP ↔ constituency, governor ↔ county; data models and UI should never blur those relationships.

5. **Crowdsource with guardrails** — Short blurbs + voting + moderator review + audit trail for accepted changes; reject or sandbox obvious spam.

6. **Progressive geographic fidelity** — Ship with usable boundaries (e.g. bounding boxes or simplified polygons), then refine shapes, maps, and visual boundary drawing as the product matures.

---

## Target users

| User                  | Needs                                                                                                        |
| --------------------- | ------------------------------------------------------------------------------------------------------------ |
| **Citizen / visitor** | Understand ward and representatives, compare areas, learn history and context without signing up.            |
| **Contributor**       | Add a concise take on a leader, vote on others’ takes, suggest corrections to bad data—after Google sign-in. |
| **Moderator / admin** | Review edit proposals and flagged content; approve or reject; keep the dataset trustworthy.                  |

---

## Core experiences (phased)

### Phase 1 — Foundation

- Seed **country → county → constituency → ward** with geometries suitable for **spatial queries** (PostGIS `GEOGRAPHY` / `GEOMETRY`, SRID 4326).
- **Public pages**: explore hierarchy, ward detail with parent constituency and county, representative slots (MCA / MP / governor) as data becomes available.
- **Optional geolocation**: resolve point → containing ward; show ward stats and copy where data exists.
- **Google-only auth** for any write path; **rate limiting** on submissions and votes.

### Phase 2 — Depth and trust

- **Leader blurbs**: short text (e.g. character cap), one or many per leader/scope as designed, **ranked by votes**.
- **Edit proposals**: structured suggestions (“fix boundary label”, “correct MP name”, etc.) → **admin queue** → accept / reject.
- **History**: MPs over time, notable votes or public activity where we can source and cite reliably (design for provenance).

### Phase 3 — Maps and refinement

- **Interactive map**: draw or refine boundaries, better visual hierarchy, compare wards.
- Richer analytics and exports for researchers and journalists (within privacy and licensing constraints).

---

## Success metrics (examples)

| Metric                                       | Why it matters                      |
| -------------------------------------------- | ----------------------------------- |
| Successful ward resolutions from coordinates | Core “where am I?” loop works.      |
| Return visits without login                  | Public value is real.               |
| Submissions per active contributor (bounded) | Healthy participation without spam. |
| Moderation queue time to decision            | Trust in crowdsourcing.             |
| Data correction acceptance rate              | Quality of community fixes.         |

---

## Non-goals (for now)

- Replacing IEBC or official government systems of record.
- Email/password authentication as a primary path.
- Anonymous voting or anonymous permanent attribution of sensitive claims without moderation.

---

## Promise

**Mzalendo** — Know your place in Kenya’s democracy: your ward, your representatives, and what your community thinks—grounded in geography, open to read, accountable when you contribute.
