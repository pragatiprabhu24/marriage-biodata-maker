# Deploying VivahCraft for free

| Part | Service | Free plan notes |
|---|---|---|
| Website (frontend) | **Vercel** | Static site; forwards `/api/*` to the backend so login cookies stay first-party |
| API (backend) | **Render** | Sleeps after ~15 min without visitors; the next request takes 30–60 s |
| Database | **Neon** (Postgres) | ~0.5 GB storage; wakes up automatically |
| Photos | **Cloudflare R2** or **Supabase Storage** (S3-compatible) | R2: 10 GB, needs a card on file. Supabase: 1 GB, no card, pauses after a week without activity |
| Email (optional) | **Brevo** SMTP | ~300 emails/day; needed for "forgot password" |

Free-plan limits change from time to time; check each provider's pricing page. Dashboard labels below may differ slightly.

**Order matters:** database → photo storage → backend (Render) → frontend (Vercel) → final settings.
Pick your names first; this guide assumes the Render service is `vivahcraft-api` and the Vercel project is `vivahcraft`.

---

## 0. Push the code to GitHub
Render and Vercel deploy from the `main` branch of your GitHub repository, so commit and push your changes first.
Never commit `backend/.env` (it is git-ignored).

## 1. Database: Neon
1. Sign up at neon.tech → **Create project** → region **AWS Asia Pacific (Singapore)** → Postgres 16 or newer.
2. Open **Connect** (Dashboard → Connection details):
   - Turn **Connection pooling ON** and copy the string → this is `DATABASE_URL`. Add `&pgbouncer=true&connect_timeout=15` to the end.
   - Turn **Connection pooling OFF** and copy the string → this is `DIRECT_URL`. Add `&connect_timeout=15` to the end.
3. For local development, create a second branch: **Branches → New branch → `dev`**, and copy its two strings the same way (used in step 7).

The tables are created automatically by Render's build (`prisma migrate deploy`).

## 2. Photo storage (pick one)

**Option A: Cloudflare R2** (recommended if you can add a card; 10 GB free, no egress fees)
1. Cloudflare dashboard → **R2** → **Create bucket** → name `vivahcraft-photos` (leave it private).
2. R2 → **Manage API tokens** → **Create API token** → permission **Object Read & Write**, limited to that bucket.
3. Note: `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, and the endpoint `https://<ACCOUNT_ID>.r2.cloudflarestorage.com` (`S3_ENDPOINT`). Use `S3_REGION=auto`.

**Option B: Supabase Storage** (no card)
1. supabase.com → **New project** (region Mumbai or Singapore).
2. **Storage → New bucket** → `vivahcraft-photos`, **Public bucket OFF**.
3. **Project Settings → Storage → S3 Connection**: enable it, copy the **Endpoint** (`S3_ENDPOINT`) and **Region** (`S3_REGION`, e.g. `ap-south-1`), then **New access key** for `S3_ACCESS_KEY_ID` / `S3_SECRET_ACCESS_KEY`.

Keep `S3_FORCE_PATH_STYLE=true` for both.

## 3. Backend: Render
1. render.com → **New → Blueprint** → connect GitHub → choose this repository. Render reads `render.yaml`.
2. Fill in the values it asks for:

| Variable | Value |
|---|---|
| `DATABASE_URL` | Neon pooled string (step 1) |
| `DIRECT_URL` | Neon direct string (step 1) |
| `APP_URL` | `https://vivahcraft.vercel.app` (your Vercel URL; fix later if different) |
| `CORS_ORIGIN` | same as `APP_URL` |
| `S3_BUCKET` | `vivahcraft-photos` |
| `S3_ENDPOINT`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | from step 2 (`S3_REGION` defaults to `auto`; change it for Supabase) |
| `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | optional, see step 6; leave empty for now |

`JWT_SECRET` is generated automatically. `TRUST_PROXY=2` is preset for the Vercel → Render path.
3. **Apply**. The first build installs, creates the tables and starts the API.
4. Check `https://vivahcraft-api.onrender.com/api/health` shows `"status":"ok"`.
   If Render gave the service a different URL, edit `frontend/vercel.json` (the `/api/:path*` destination) to match, then commit and push.

If the build fails at `corepack enable`, change the Build Command in Render to:
`npm i -g pnpm@9.15.9 && pnpm install --frozen-lockfile --filter "@vivahcraft/backend..." && cd backend && npm run db:deploy`

## 4. Frontend: Vercel
1. vercel.com → **Add New → Project** → import this repository.
2. **Root Directory: `frontend`**. Framework preset: **Vite** (build `pnpm build`, output `dist` are detected).
3. **Deploy**. Your site is at `https://<project>.vercel.app`.
4. If that URL differs from what you entered in step 3, update `APP_URL` and `CORS_ORIGIN` in Render (**Environment**), and Render redeploys.

## 5. Check everything works
1. Open `https://<your-site>/api/health`. The `yourIp` value must equal your real public IP (search "what is my IP").
   - If it shows a different address, rate limiting would treat all visitors as one person: change `TRUST_PROXY` in Render (try `3`, then `1`) until it matches.
2. Create an account, fill in a biodata, upload a photo, refresh: everything should still be there.
3. Log out and in again; open the site on your phone.

## 6. Optional: email (forgot password)
Without SMTP, production cannot send password-reset emails.
Brevo (brevo.com) → **SMTP & API** → **SMTP**: `SMTP_HOST=smtp-relay.brevo.com`, `SMTP_PORT=587`, `SMTP_USER` = your SMTP login, `SMTP_PASS` = an SMTP key.
Add a verified sender under **Senders**, and set `MAIL_FROM="VivahCraft <that-address>"`.

**Google sign-in (optional):** in Google Cloud Console add the redirect URI `https://<your-site>/api/auth/google/callback`, then set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and `GOOGLE_REDIRECT_URI` (same URI) in Render.

## 7. Local development after this change
The app now uses Postgres everywhere. In `backend/.env`:
```
DATABASE_URL=<Neon dev branch, pooled, + &pgbouncer=true&connect_timeout=15>
DIRECT_URL=<Neon dev branch, direct, + &connect_timeout=15>
```
Leave `S3_BUCKET` empty locally (photos go to `backend/uploads/`). Then:
```bash
pnpm --filter @vivahcraft/backend db:deploy   # create/update tables
pnpm dev:backend
pnpm dev:frontend
```

## Changing the database schema later
Edit `backend/prisma/schema.prisma`, then create a migration against your **dev** branch:
```bash
cd backend && npx prisma migrate dev --name describe_the_change
```
Commit the new folder in `prisma/migrations/`. Render applies it on the next deploy.

## Free-plan behaviour to expect
- After ~15 minutes without visitors the API sleeps; the next page load waits 30–60 s. A paid Render instance (or an uptime pinger) removes this.
- Render's disk is wiped on every deploy. That is why the database and photos live elsewhere.
