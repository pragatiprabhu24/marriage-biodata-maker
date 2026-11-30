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

# one-time backend setup (SQLite database, no install needed)
cp backend/.env.example backend/.env
#   then open backend/.env and set JWT_SECRET to 32+ random characters, e.g.
#   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
pnpm --filter @vivahcraft/backend db:push   # creates/updates backend/prisma/dev.db (re-run after schema changes)

# terminal 1 - backend (http://localhost:4000)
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

**Accounts:** Prisma + SQLite, bcrypt, HTTP-only `SameSite=Lax` session cookie (nothing in localStorage).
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

### Not built yet
- Biodata editor (personal/family/photo details), PDF download (buttons are disabled with an explanation), download counts.
- Razorpay payments: billing shows real (empty) payment records; upgrade buttons stay disabled until the payment API exists (see `TODO(payments)` in `backend/src/routes/billing.ts`).
- Email verification and email-address changes.
- Avatars are stored on local disk (`backend/uploads/`); move to S3 before deploying to multiple servers.

Honest notes:
- 7 of 10 templates are marked "Coming soon".
- Non-English translations cover nav, hero and biodata labels; the rest falls back to English and needs native review.
- Privacy/Terms are draft text needing legal review.

**Next: Phase 2** — biodata editor (step form, autosave, live preview, photo crop).
