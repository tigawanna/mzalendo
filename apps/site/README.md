# Mzalendo — site (`apps/site`)

TanStack Router app for **Mzalendo**, the Kenyan civic education platform: public exploration of counties, constituencies, and wards, optional **Google** sign-in for crowdsourced blurbs and edit proposals, and geolocation-assisted “which ward am I in?” flows as the backend supports them.

## Run

From the **monorepo root** (use Vite+ per root [AGENTS.md](../../AGENTS.md)):

```bash
vp install
vp dev
```

Site-specific Vite config lives in `vite.config.ts` here. Product and system design: root [VISION.md](../../VISION.md) and [ARCHITECTURE.md](../../ARCHITECTURE.md).
