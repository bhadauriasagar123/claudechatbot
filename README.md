# Claude Chatbot

**Portfolio-ready full-stack AI chat** — a streaming Next.js dashboard talking to an ASP.NET Core 9 API backed by PostgreSQL, with OpenAI chat completions, Clean Architecture, and demo data that seeds on startup.

![Stack](https://img.shields.io/badge/stack-Next.js%20%7C%20.NET%209%20%7C%20Postgres-6366f1?style=flat-square)

---

## Features

### Frontend (Next.js 16 · React 19 · Tailwind CSS v4)

- **App Router** with typed API layer (`api-client`, SSE streaming helper, Zustand stores).
- **Dashboard** — conversation sidebar, markdown-rendered messages, model picker, optimistic streaming UX.
- **Auth flows** — `/login`, `/register`, JWT persisted client-side (portfolio demo; swap to httpOnly cookies for hardened prod).
- **Landing page** — Vercel / Stripe / Linear-inspired typography, motion, and responsive layout.
- **Security headers** — CSP (environment-aware), `X-Frame-Options`, HSTS in production builds.

### Backend (ASP.NET Core 9)

- **Clean Architecture** — `Domain` → `Application` → `Infrastructure` → `Api`.
- **JWT + ASP.NET Identity** — register, login, `/api/auth/me`.
- **Conversations CRUD** — paged list, detail with message history.
- **Streaming chat** — `POST /api/chat/stream` returns Server-Sent Events (`ChatStreamChunk` JSON lines).
- **OpenAI integration** — configurable model, temperature, max output tokens, usage parsing, granular HTTP errors.
- **Rate limiting** — separate policies for auth endpoints, conversation writes, and concurrent SSE streams.
- **Response compression** — Brotli/Gzip **excluding** `text/event-stream`.
- **Health probes** — `/health/live` (process), `/health/ready` (Postgres connectivity).

### Data & demo

- **EF Core 9** migrations + PostgreSQL 16 (Docker Compose included).
- **`PortfolioDemo` seed** — idempotent; creates a demo user and **four example conversations** with realistic Markdown (tables, blockquotes, architecture explanation). Toggle via configuration (on by default in Development).

---

## Quick start

Detailed steps: **[SETUP.md](./SETUP.md)**.

```bash
# 1. Postgres
docker compose up -d postgres

# 2. Backend (from ./backend)
dotnet user-secrets set "Jwt:Key" "<64+ char random secret>"   # see SETUP.md
dotnet user-secrets set "OpenAi:ApiKey" "sk-..."
dotnet run --project src/ClaudeChatbot.Api

# 3. Frontend (from ./frontend)
cp .env.local.example .env.local
npm install && npm run dev
```

- API: `http://localhost:5080` (Swagger: `/swagger`)
- UI: `http://localhost:3000`

---

## Portfolio demo login

After the API boots against Postgres with **`PortfolioDemo:SeedOnStartup`** enabled (default in `appsettings.Development.json`):

| Field    | Value                 |
|----------|-----------------------|
| Email    | `demo@portfolio.demo` |
| Password | `DemoPass123`         |

Example seeded threads (sidebar):

1. **Portfolio demo · Welcome** — tour of the repo.
2. **Clean Architecture layers** — dependency rule explanation.
3. **Markdown & tables in chat** — GFM table sample.
4. **Elevator pitch · AI workspace** — product storytelling sample.

To surface credentials on `/login` and `/register`, add to `.env.local`:

```env
NEXT_PUBLIC_SHOW_PORTFOLIO_DEMO=true
```

---

## Screenshots

Add PNG or WebP captures under **`screenshots/`** for README embeds and recruiter decks. See **[screenshots/README.md](./screenshots/README.md)** for suggested filenames and capture checklist.

---

## Configuration highlights

| Key | Purpose |
|-----|---------|
| `ConnectionStrings:Postgres` | Npgsql connection string |
| `Jwt:*` | Signing key, issuer, audience, token lifetime |
| `OpenAi:*` | API key, default model, limits |
| `Cors:AllowedOrigins` | Must include your Next.js origin (e.g. `http://localhost:3000`) |
| `PortfolioDemo:SeedOnStartup` | When `true`, runs demo seed after DB is reachable |
| `NEXT_PUBLIC_API_URL` | Frontend → backend base URL |

---

## Repository layout

```
claudechatbot/
├── backend/           # .NET solution (Domain, Application, Infrastructure, Api)
├── frontend/          # Next.js app
├── docker-compose.yml       # Postgres 16 (local dev)
├── docker-compose.deploy.yml # Full stack (VPS / Docker demo)
├── DEPLOY.md                # Production go-live guide
├── SETUP.md           # Step-by-step local setup
├── screenshots/       # Your portfolio captures + checklist README
└── README.md          # This file
```

---

## License

Add a `LICENSE` file at the repo root if you plan to publish this portfolio project publicly.

---

## Going live (deploy)

This repo **cannot deploy itself** — you run deploy from **your** hosting account.

- **Step-by-step:** **[DEPLOY.md](./DEPLOY.md)** (Vercel + Railway-style split, Docker Compose on a VPS, env vars, CORS/CSP notes).
- **Docker:** `backend/Dockerfile`, `frontend/Dockerfile`, `docker-compose.deploy.yml`, `.env.deploy.example`.

Quick VPS smoke test:

```bash
cp .env.deploy.example .env.deploy
# set JWT_KEY (openssl rand -base64 48) and OPENAI_API_KEY
docker compose -f docker-compose.deploy.yml --env-file .env.deploy up --build
```

Then open `http://localhost:3000`.

Built as a **demonstration reference**: rotate secrets for anything public-facing.

"# chatbotclaude" 
