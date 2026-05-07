# Claude Chatbot — Local setup

End-to-end run instructions for a fresh checkout. Tested on Windows / PowerShell.

**Production deployment:** see [`DEPLOY.md`](./DEPLOY.md) in the repo root (Vercel, Railway, Docker Compose).

## Prerequisites

| Tool | Version | Notes |
|------|---------|-------|
| **.NET SDK** | 9.0.x | `dotnet --version` should print `9.x` |
| **Node.js** | ≥ 20.x | `node --version` |
| **Docker Desktop** _or_ a local Postgres | Postgres 14+ | Easiest path: Docker. |
| **OpenAI API key** | — | Required only for the chat-streaming endpoint. |

## 1. Start Postgres

```powershell
# from the repo root
docker compose up -d postgres
```

This starts a Postgres 16 container on `localhost:5432` with credentials `postgres / postgres` and database `claudechatbot`. The data is persisted to a named volume.

> Don't have Docker? Install Postgres natively and create a `claudechatbot` database matching the connection string in `backend/src/ClaudeChatbot.Api/appsettings.json`.

## 2. Configure the backend

The backend reads `appsettings.json` + `appsettings.Development.json`. The two values you'll likely want to override locally are the JWT signing key and the OpenAI API key.

The cleanest place for secrets is **dotnet user-secrets** (per-developer, never committed):

```powershell
cd backend\src\ClaudeChatbot.Api
dotnet user-secrets set "Jwt:Key" "$(node -e 'console.log(require(""crypto"").randomBytes(48).toString(""base64""))')"
dotnet user-secrets set "OpenAi:ApiKey" "sk-..."
```

Alternatively, set environment variables (see `backend/.env.example`):

```powershell
$env:Jwt__Key = "..."
$env:OpenAi__ApiKey = "sk-..."
```

## 3. Run the backend

```powershell
cd backend
dotnet run --project src/ClaudeChatbot.Api
```

On first boot the API:

1. Loads `appsettings.json` + user-secrets + env vars.
2. **Auto-applies pending EF Core migrations** (Development only — see `Program.cs`).
3. Starts on `http://localhost:5080` with Swagger at `/swagger`.

A successful boot should log `Database migrations applied.` and `Now listening on: http://localhost:5080`.

When **`PortfolioDemo:SeedOnStartup`** is `true` (default in Development via `appsettings.Development.json`), the API also logs creation of the demo user and four seeded conversations once Postgres is reachable. Disable by setting `PortfolioDemo:SeedOnStartup` to `false`.

## 4. Run the frontend

```powershell
cd frontend
copy .env.local.example .env.local
npm install
npm run dev
```

Open http://localhost:3000 — the landing page renders, **Sign in / Get started** flow you to `/login` and `/register`, and a successful login lands you on `/dashboard`.

### Portfolio demo shortcut

Sign in with **`demo@portfolio.demo`** / **`DemoPass123`** (seeded user). To show those credentials on the auth forms, set `NEXT_PUBLIC_SHOW_PORTFOLIO_DEMO=true` in `frontend/.env.local` (see `.env.local.example`).

## 5. Smoke test

```powershell
# 5a. health
Invoke-RestMethod http://localhost:5080/health

# 5b. register
$body = @{ email = "you@example.com"; displayName = "You"; password = "supersecret" } | ConvertTo-Json
$resp = Invoke-RestMethod -Method Post -Uri http://localhost:5080/api/auth/register -ContentType 'application/json' -Body $body
$token = $resp.data.accessToken

# 5c. authenticated /me
Invoke-RestMethod -Uri http://localhost:5080/api/auth/me -Headers @{ Authorization = "Bearer $token" }

# 5d. browser flow:  http://localhost:3000  ->  Get started  ->  type a prompt
```

## Troubleshooting

| Symptom | Cause / Fix |
|---|---|
| Demo user missing | Ensure Postgres was up **before** the API first ran with `PortfolioDemo:SeedOnStartup` true. Restart API after DB is healthy, or delete DB volume and retry. |
| `Failed to connect to 127.0.0.1:5432` | Postgres not running. `docker compose up -d postgres`. |
| `Jwt:Key is not configured.` | Set `Jwt:Key` via user-secrets or env var (≥ 32 chars). |
| Chat replies error with `OpenAI API key is missing` | Set `OpenAi:ApiKey`. |
| CORS errors in the browser | Frontend must run on `http://localhost:3000` to match `Cors:AllowedOrigins`. Override `Cors:AllowedOrigins` in `appsettings.Development.json` if you change the port. |
| Stale frontend types after backend DTO change | Re-mirror DTOs in `frontend/src/types/`. |

## Project layout

```
claudechatbot/
├── backend/                 # ASP.NET Core 9 (Domain, Application, Infrastructure, Api)
├── frontend/                # Next.js 16 + TypeScript + Tailwind v4
├── docker-compose.yml       # Postgres 16
├── screenshots/             # Portfolio captures + checklist (`screenshots/README.md`)
├── README.md                # Feature overview & demo credentials
└── SETUP.md                 # this file
```
