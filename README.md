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

# one-time backend setup (Postgres: a free Neon "dev" branch, see DEPLOY.md step 1 and 7)
cp backend/.env.example backend/.env
#   then open backend/.env and set DATABASE_URL / DIRECT_URL, and JWT_SECRET to 32+ random characters, e.g.
#   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
pnpm --filter @vivahcraft/backend db:deploy   # creates/updates the tables (re-run after pulling schema changes)

# terminal 1 - backend (http://localhost:4000)
pnpm dev:backend

# terminal 2 - frontend (http://localhost:5173)
pnpm dev:frontend
```

Open http://localhost:5173. The frontend proxies `/api` to the backend.
Check the API: http://localhost:4000/api/health

Checks: `pnpm typecheck`, `pnpm lint`, `pnpm build`.

**Deploying for free (Vercel + Render + Neon + R2/Supabase):** see [DEPLOY.md](DEPLOY.md).

## Status

**Phase 1 (done):** marketing site, design system, 9-language UI, 3 working biodata templates, pricing, FAQ, legal pages, login/register forms.
Backend currently serves only read-only endpoints: `/api/health`, `/api/templates`, `/api/templates/:id`, `/api/plans`, `/api/languages`, with Helmet, CORS and rate limiting.

**Accounts:** Prisma + Postgres, bcrypt, HTTP-only `SameSite=Lax` session cookie (nothing in localStorage).
- Register (strength meter, terms acceptance), login (show/hide password), logout, "sign out other devices".
- Forgot / reset password: 30-minute single-use tokens stored hashed; responses never reveal whether an email exists.
- Google sign-in: shown only when `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set.
- Navbar avatar menu, `/dashboard`, `/biodata`, `/biodata/new`, `/biodata/:id`, `/account/settings`, `/account/billing`.
- Protected routes redirect to `/login` and return you to the page you asked for; signed-in users skip `/login` and `/register`.
- Settings: profile photo (JPG/PNG/WebP ≤ 2 MB, checked by file signature, served only to its owner), name, password, language preferences, delete all biodata, delete account (password + typed confirmation).

### Optional environment variables (`backend/.env`)
| Variable | Purpose |
| --- | --- |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | Send password-reset emails. **Without SMTP, in development the reset link is printed in the backend terminal.** |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` | Google sign-in. Register `GOOGLE_REDIRECT_URI` (default `http://localhost:5173/api/auth/google/callback`) in Google Cloud Console. |
| `APP_URL` | Frontend URL used in emails and OAuth redirects. |
| `CORS_ORIGIN` | Comma-separated allowed origins (any `localhost` port is allowed in development). |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Reserved for payments (not implemented yet). |

**Phase 2 — biodata editor (`/biodata/:id`):**
- 9 steps: Personal, Horoscope, Education & Career, Family, Partner expectations, Address & Contact, About, Photo, Design (title / language / template). The current step is kept in the URL (`?step=family`).
- Fields include first/middle/last name, gender, height, weight, blood group, complexion, diet, spectacles/lenses; birth time and place, rashi, nakshatra, charan, nadi, gan, manglik, gotra/devak; qualification and employment; parents (living/late), brothers and sisters (with married counts), mama, relatives' surnames, family property; partner preferences; up to 4 mobile numbers.
- Choices are stored as codes and printed in the biodata's language (rashi/nakshatra names in `frontend/src/i18n/astro.ts`). Biodata saved by the first editor version are converted automatically.
- Autosave about 0.8 s after you stop typing; one request at a time, newest value wins; shows Saving / Saved / Offline / Retry; pending changes are sent when you leave the page.
- The same validation rules run in the browser and the API (`packages/shared/src/biodata.ts`): real dates of birth, heights 4–7 ft, phone and email formats, length limits.
- Live A4 preview in the biodata's language. Empty fields are left out, and Horoscope, Contact, Partner expectations and the photo can each be hidden. Long biodata switch to two-column rows and shrink to fit one A4 page, with a warning when they still don't fit.
- Biodata photo: crop to portrait in the browser, stored privately (S3-compatible bucket in production, `backend/uploads/` locally), served only to the owner. Duplicating a biodata copies its photo; deleting all biodata or the account removes the photo files.
- On mobile, Edit and Preview are tabs.

### Not built yet
- PDF download (buttons are disabled with an explanation), download counts.
- Razorpay payments: billing shows real (empty) payment records; upgrade buttons stay disabled until the payment API exists (see `TODO(payments)` in `backend/src/routes/billing.ts`).
- Email verification and email-address changes.

Honest notes:
- 7 of 10 templates are marked "Coming soon".
- Non-English translations cover nav, hero and every label printed on a biodata; the rest of the interface falls back to English. All translations need native review.
- Privacy/Terms are draft text needing legal review.

Tests: `pnpm test` (shared validation rules, preview formatting, autosave behaviour).

**Next: Phase 3** — PDF download (Playwright) and download counts.
