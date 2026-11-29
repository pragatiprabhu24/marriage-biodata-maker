# VivahCraft — Multilingual Marriage Biodata Maker

```
frontend/         React + TypeScript + Vite + Tailwind (the website)
backend/          Node + Express + TypeScript (REST API)
packages/shared/  languages, template catalog, pricing — used by both
```

## How to run

Requirements: Node 20+ and pnpm 9 (`npm i -g pnpm`).

```bash
pnpm install                # once, from the repo root

# terminal 1 - backend (http://localhost:4000)
cp backend/.env.example backend/.env      # optional, defaults work
pnpm dev:backend

# terminal 2 - frontend (http://localhost:5173)
pnpm dev:frontend
```

Open http://localhost:5173. The frontend proxies `/api` to the backend.
Check the API: http://localhost:4000/api/health

Checks: `pnpm typecheck`, `pnpm lint`, `pnpm build`.

## Status

**Phase 1 (done):** marketing site, design system, 9-language UI, 3 working biodata templates, pricing, FAQ, legal pages, login/register forms.
Backend currently serves only read-only endpoints: `/api/health`, `/api/templates`, `/api/templates/:id`, `/api/plans`, `/api/languages`, with Helmet, CORS and rate limiting.

Honest notes:
- Login/Register forms call `/api/auth/*`, which isn't built yet (Phase 4), so they show "not available yet".
- 7 of 10 templates are marked "Coming soon".
- Non-English translations cover nav, hero and biodata labels; the rest falls back to English and needs native review.
- Privacy/Terms are draft text needing legal review.

**Next: Phase 2** — biodata editor (step form, autosave, live preview, photo crop).
