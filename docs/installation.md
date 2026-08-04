# Installation

## Prerequisites

- Node.js **20+**
- pnpm **9+**
- PostgreSQL **16+** (or use Docker)

## Manual install

```bash
git clone https://github.com/flowengine-ai/flowengine.git
cd flowengine
pnpm install
cp .env.example .env
```

Edit `.env`:

```env
DATABASE_URL="postgresql://flowengine:flowengine@localhost:5432/flowengine?schema=public"
OPENAI_API_KEY="sk-..."          # at least one AI provider
BETTER_AUTH_SECRET="<32+ random chars>"
```

Prepare the database:

```bash
pnpm db:generate
pnpm db:migrate        # applies the checked-in initial migration
pnpm db:seed
```

> Prefer `pnpm db:migrate` now that the project ships Prisma migrations. Use
> `prisma migrate deploy` for non-interactive production deploys.


Run:

```bash
pnpm dev
```

- Web: http://localhost:5173
- API: http://localhost:4000
- Health: http://localhost:4000/healthz

## Docker (local stack)

```bash
docker compose up -d
```

Starts `postgres`, `api`, and `web` with sane defaults. Set AI keys via env:

```bash
OPENAI_API_KEY=sk-... docker compose up -d
```

## Production

```bash
cp .env.example .env
# set POSTGRES_PASSWORD, BETTER_AUTH_SECRET, CORS_ORIGINS, AI keys
docker compose -f docker-compose.prod.yml up -d --build
```

### Vercel (web only)

- Import the repo, framework = Vite.
- Build command: `pnpm run build:web`
- Output: `apps/web/dist`
- Rewrite `/api/*` to your hosted API (see `vercel.json`).

### Railway (API + DB)

- `railway.json` is provided.
- Add a PostgreSQL plugin; set `DATABASE_URL`, `BETTER_AUTH_SECRET`, AI keys.
- Health check: `/healthz`.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `PrismaClientInitializationError` | Check `DATABASE_URL` and that Postgres is running |
| Port 5173/4000 in use | Change `PORT` in `.env`, or Vite `server.port` in `apps/web/vite.config.ts` |
| No AI provider error | Set `OPENAI_API_KEY` (or Anthropic/Gemini/DeepSeek/OpenRouter) |
| CORS error from web | Set `CORS_ORIGINS` on the API to include your web origin |
