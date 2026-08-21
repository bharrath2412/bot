# Deploying ActionBot AI

Next.js 16 app + PostgreSQL (Drizzle ORM). It needs exactly **one** environment
variable: `DATABASE_URL`. The database schema is created automatically on
server start (see `src/instrumentation.ts`), so no migration step is required.

The app stores uploaded recordings under `public/uploads`. On container
platforms mount a **persistent volume** there so uploads survive restarts.

| Path | Effort | Best for |
| --- | --- | --- |
| Railway (recommended) | ~5 min, no CLI, no tokens | Fastest click-through deploy |
| Render | ~5 min, no CLI | Blueprint auto-provisions DB + disk |
| Fly.io | CLI or GitHub Actions | Global container hosting |
| Any VPS (Docker Compose) | `docker compose up -d` | Full control, fixed cost |
| Vercel + Neon | ~10 min | Serverless, but see caveats below |

---

## Option 1 — Railway (recommended)

1. Go to <https://railway.com> and log in with GitHub.
2. **New Project → Deploy from GitHub repo** → select `bharrath2412/bot`.
3. Railway auto-detects `railway.json` + `Dockerfile` and starts building.
4. In the project canvas, **right-click → Add → Database → PostgreSQL**.
   Railway injects `DATABASE_URL` automatically (both services need to be on
   the same project; the web service gets the variable wired up).
5. Add a **Volume**: select the web service → *Volumes* → mount path
   `/app/public/uploads`.
6. Generate a domain under the service *Networking* tab (or in *Settings*).

App health is exposed at `https://<your-app>.up.railway.app/api/health` — it
returns `{"ok":true}` when the database connection works.

## Option 2 — Render

1. Fork/import `bharrath2412/bot` into your GitHub account.
2. Go to <https://render.com> → **New → Blueprint** → select the repo.
3. Render reads `render.yaml` and creates:
   - `actionbot-web` (Docker web service, persistent 1 GB disk mounted at
     `/app/public/uploads`, healthcheck on `/api/health`)
   - `actionbot-db` (PostgreSQL, connection string auto-wired as
     `DATABASE_URL`).
4. Deploy and open the `onrender.com` URL.

## Option 3 — Fly.io

```bash
flyctl launch          # uses fly.toml in this repo
flyctl volumes create uploads --size 1
flyctl deploy
flyctl secrets set DATABASE_URL='postgresql://...'
```

You can also create a Fly Postgres: `flyctl postgres create` and use its
connection string. If you prefer a push-to-deploy setup, add the
`flyctl deploy` step to a GitHub Actions workflow and store `FLY_API_TOKEN`
as a repo secret.

## Option 4 — Any VPS / cloud VM with Docker Compose

```bash
# on the VM (AWS EC2, DigitalOcean, Hetzner, GCP, ...)
git clone https://github.com/bharrath2412/bot.git
cd bot
docker compose up -d --build
```

That starts both the app (port 3000) and PostgreSQL with persistent volumes.
Put a reverse proxy (Caddy/Nginx) or the cloud's load balancer in front of
port 3000 and add TLS.

## Option 5 — Vercel + Neon (serverless) — caveats

Next.js deploys to Vercel natively:

1. Import the repo at <https://vercel.com/new>.
2. Add a Postgres database (Neon is available in the Vercel Marketplace and
   as a standalone service) and set `DATABASE_URL` in the project's
   environment variables.

**Caveats on Vercel:**

- Vercel caps API-route request bodies at ~4.5 MB, so large video uploads
  will be rejected. Small recordings (< 4 MB) work fine.
- The filesystem is read-only/ephemeral, so uploads written to
  `public/uploads` disappear and are not shared between instances. For a
  production Vercel setup, move upload storage to object storage
  (Vercel Blob, S3/R2) or store the video bytes in Postgres.

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | yes | PostgreSQL connection string |

A local template is in `.env.example`; copy it to `.env.local` for local dev.

## Local development

```bash
cp .env.example .env.local   # adjust DATABASE_URL
npm install
npm run dev                  # http://localhost:3000
```

The schema is created automatically at startup. You can also sync the schema
manually with `npm run db:push` (uses `drizzle.config.ts` + `DATABASE_URL`).

## CI (GitHub Actions)

A ready-to-use workflow (typecheck, lint, production build) ships at
`.github/workflows.example/ci.yml`. To enable it, rename the folder to
`workflows` in a commit pushed with an account that has full repository
permissions (GitHub requires the `workflows` permission for those files).
