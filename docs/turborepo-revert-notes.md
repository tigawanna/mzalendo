# Turborepo revert notes

The monorepo previously used **Turborepo** (`turbo`) for orchestrating `build`, `dev`, `check-types`, and root `lint`/`format` tasks. That was removed in favor of **Vite+** (`vp run`), which uses pnpm workspace dependency order and the same `package.json` scripts.

Use this document if you need to restore the Turborepo setup.

## 1. Root `package.json` (restore)

Add `turbo` to `devDependencies` and point scripts at `turbo run` again, for example:

```json
{
  "scripts": {
    "build": "turbo run build",
    "dev": "turbo run dev",
    "check-types": "turbo run check-types",
    "quality": "turbo run //#lint //#format",
    "quality:fix": "turbo run //#lint:fix //#format:fix"
  },
  "devDependencies": {
    "turbo": "^2.7.3"
  }
}
```

Keep existing `vp lint`, `vp fmt`, and `prepare` scripts as needed.

## 2. Restore `turbo.json` (root)

Create `turbo.json` with the last known configuration:

```json
{
  "$schema": "https://turborepo.com/schema.json",
  "ui": "tui",
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "inputs": ["$TURBO_DEFAULT$", ".env*"],
      "outputs": [".next/**", "!.next/cache/**"]
    },
    "//#lint": {},
    "//#lint:fix": {
      "cache": false
    },
    "//#format": {},
    "//#format:fix": {
      "cache": false
    },
    "//#quality": {
      "dependsOn": ["//#lint", "//#format"]
    },
    "//#quality:fix": {
      "dependsOn": ["//#lint:fix", "//#format:fix"],
      "cache": false
    },
    "check-types": {
      "dependsOn": ["^check-types"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    }
  }
}
```

Adjust `outputs` if you rely on Vite `dist/` outputs and want Turborepo caching for builds.

## 3. `@repo/ui` optional script

If you use Turborepo generators, restore in `packages/ui/package.json`:

```json
"generate:component": "turbo gen react-component"
```

## 4. Install and verify

```bash
vp install
pnpm exec turbo run build
```

## 5. Git ignore

`.gitignore` may still list `.turbo` (Turborepo cache). That is harmless while on Vite+ only.

## Vite+ equivalents (current setup)

| Former (Turborepo)                | Current (Vite+)                                         |
| --------------------------------- | ------------------------------------------------------- |
| `turbo run build`                 | `vp run -r build` (via root `pnpm run build`)           |
| `turbo run dev`                   | `vp run -r dev`                                         |
| `turbo run check-types`           | `vp run -r check-types`                                 |
| `turbo run //#lint` + `//#format` | `vp check` (root `quality`) or `vp lint .` + `vp fmt .` |
