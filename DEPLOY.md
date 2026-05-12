# Deploying Claude Chatbot (go live)

I can’t log into hosting providers or publish under **your** domain from this chat — deployment always happens through **your** account (GitHub, Railway, Vercel, etc.).  
What follows is a concise path reviewers use for portfolio demos: **managed Postgres + API + frontend**.

---

## Prerequisites checklist

| Item | Why it matters |
|------|----------------|
| **Git repository** on GitHub/GitLab (public or private) | Most PaaS deploy from Git |
| **Strong `Jwt:Key`** | ≥ 32 random chars — never commit it |
| **`OpenAi:ApiKey`** | Chat streaming needs a real key |
| **HTTPS URLs** | Browser CSP & cookies expectations |

Generate a JWT secret locally:

```bash
openssl rand -base64 48
```

---

## Architecture options

### Option A — Split stack (recommended free tiers)

| Piece | Service examples | Notes |
|-------|-------------------|--------|
| **Database** | [Railway Postgres](https://railway.app/), [Neon](https://neon.tech/), [Supabase](https://supabase.com/) | Grab host, user, password, DB name, SSL mode |
| **API** | [Railway](https://railway.app/), [Render](https://render.com/), [Fly.io](https://fly.io/) | Dockerfile: `backend/Dockerfile` |
| **Frontend** | [Vercel](https://vercel.com/) | Connect Git repo → root `frontend` |

**Why split:** Vercel optimizes Next.js; Railway/Render run .NET + Postgres well.

#### 1) Deploy Postgres

Create a Postgres instance and copy connection details. Build an Npgsql connection string:

```text
Host=YOUR_HOST;Port=5432;Database=YOUR_DB;Username=YOUR_USER;Password=YOUR_PASSWORD;SSL Mode=Require;Trust Server Certificate=true
```

(Adjust SSL flags for your provider — internal Docker networks sometimes allow `SSL Mode=Prefer`.)

#### 2) Deploy API (Docker)

**Build context:** repository folder **`backend/`** (contains `Dockerfile`).

**Important environment variables:**

| Variable | Example |
|----------|---------|
| `ASPNETCORE_ENVIRONMENT` | `Production` |
| `ASPNETCORE_URLS` | `http://+:8080` (or `http://+:${PORT}` if the platform injects `PORT`) |
| `ConnectionStrings__Postgres` | _(Npgsql string above)_ |
| `Jwt__Key` | _(openssl output)_ |
| `Jwt__Issuer` | `claude-chatbot` |
| `Jwt__Audience` | `claude-chatbot-clients` |
| `OpenAi__ApiKey` | `sk-...` |
| `Cors__AllowedOrigins__0` | `https://your-app.vercel.app` |
| `Deployment__ApplyMigrationsOnStartup` | `true` *(first deploy / demos)* |
| `PortfolioDemo__SeedOnStartup` | `false` *(set `true` once if you want seeded demo login)* |
| `Swagger__EnableInProduction` | `false` *(optional `true` only for internal demos — exposes `/swagger`)* |

After deploy, open:

- `https://YOUR-API/health/live` → should return JSON `"healthy"`.
- `https://YOUR-API/health/ready` → healthy once Postgres is reachable.

#### 3) Deploy frontend (Vercel)

1. **New Project** → Import Git repo.
2. **Root directory:** `frontend`
3. **Framework:** Next.js (auto-detected)

**Environment variable (required):**

| Name | Value |
|------|-------|
| `NEXT_PUBLIC_API_URL` | `https://YOUR-API-HOST` — **no trailing slash** |

Redeploy when this changes — it is baked into the client bundle and CSP `connect-src`.

4. Go back to the API service and set **`Cors__AllowedOrigins__0`** (and additional indexed origins if needed) to your exact Vercel URL(s), e.g. `https://claude-chatbot.vercel.app`.

---

### Option B — Single VPS / Docker Compose

From the **repository root**:

```bash
cp .env.deploy.example .env.deploy
# Edit JWT_KEY, NEXT_PUBLIC_API_URL, FRONTEND_ORIGIN, OPENAI_API_KEY

docker compose -f docker-compose.deploy.yml --env-file .env.deploy up --build -d
```

- Site: `http://YOUR_SERVER_IP:3000`
- API: `http://YOUR_SERVER_IP:5080`

Put **Nginx** or **Caddy** in front with TLS termination + reverse proxy for production (not included here).

---

## Production knobs (already in code)

- **`Deployment:ApplyMigrationsOnStartup`** — EF migrations on boot (set `true` for managed demos; use a migration job later for strict prod).
- **`Swagger:EnableInProduction`** — optional public OpenAPI UI.
- **Forwarded headers** — enabled for reverse proxies (`UseForwardedHeaders`).
- **Serilog** — `appsettings.Production.json` logs to **console only** (container-friendly).

---

## Common failures

| Symptom | Fix |
|---------|-----|
| **`POST /api/auth/login` → 500 or 503** | Almost always **Postgres**: wrong/missing `ConnectionStrings__Postgres`, **SSL** not enabled (`;SSL Mode=Require;Trust Server Certificate=true` on Railway/public hosts), or **tables missing** — set `Deployment__ApplyMigrationsOnStartup=true` for the first deploy, redeploy, then check logs. Wrong email/password returns **401**, not 500. |
| Browser “blocked by CORS” | Add exact frontend origin to `Cors__AllowedOrigins__*` |
| CSP blocks fetch | Rebuild frontend with correct `NEXT_PUBLIC_API_URL` |
| `health/ready` unhealthy | DB connection string / firewall / SSL mode |
| Login works but chat errors | `OpenAi__ApiKey` missing or invalid |
| 502 behind proxy | Set `ASPNETCORE_URLS` to platform `PORT`; trust forwarded headers |

---

## Cost-aware summary

- **Vercel** hobby tier + **Railway** trial / low usage can host a **small-traffic demo** cheaply.
- Always **rotate keys** if you showed them in screenshots or streams.

---

Once URLs exist, add PNGs under [`screenshots/`](./screenshots/) and link them from [`README.md`](./README.md).
