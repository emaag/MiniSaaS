# MiniSaaS Dashboard

A project management dashboard built with Next.js 16, Tailwind CSS 4, Prisma, PostgreSQL (Supabase) and NextAuth.js.

![The MiniSaaS dashboard with project totals, budget by status and a project table](docs/screenshot.png)

## Features

- List, filter, search, add and edit projects (status, deadline, assignee, budget)
- Sign-in with NextAuth.js
- Column sorting (click any header)
- Dashboard summary stat cards (total, active, on hold, completed, budget)
- Budget distribution bar chart by status
- Toast notifications on CRUD actions
- CSV export of project data
- Loading skeleton placeholders
- Delete confirmation dialog
- Server actions for secure cookie-based login

## Quick start

Run it locally or with Docker.

### Option 1: Local Development

**Prerequisites:** Node.js 20+, npm 9+, a [Supabase](https://supabase.com) account (free tier)

```console
git clone https://github.com/emaag/MiniSaaS.git
cd MiniSaaS
npm install
cp .env.example .env
# Edit .env with your Supabase connection strings (see docs/DETAILS.md)
npx prisma migrate dev --name init
npx prisma db seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and sign in with `admin@minisaas.com` / `password123`.

### Option 2: Docker

**Prerequisites:** Docker, Docker Compose, and a [Supabase](https://supabase.com) account (free tier)

```console
cp .env.example .env
# Edit .env with your Supabase connection strings (see docs/DETAILS.md)
docker compose up --build
```

The app starts at [http://localhost:3000](http://localhost:3000). If this is your first time running the app and the Supabase database is empty, run the migration and seed:

```console
docker compose exec app npx prisma migrate deploy
docker compose exec app npx tsx prisma/seed.ts
```

Sign in with `admin@minisaas.com` / `password123`.

No local Node.js or npm required — only Docker and a Supabase database connection. The container connects to the same remote PostgreSQL database used in local development.

> **Note:** If you previously ran the app locally on the same port, your browser may still have a valid session cookie and log you in automatically. If you already ran `prisma migrate` and `prisma db seed` during local development, the database is already set up and the Docker container will use it as-is.

## Tests

```console
npm test            # Run all 61 tests
npm run test:watch  # Watch mode for development
```

Tests cover:
- **Components:** StatusBadge, StatsBar, ProjectTable, SearchFilter, DeleteConfirm, Toast
- **Types:** Runtime validation of TypeScript interface shapes
- **API Validation:** Input validation rules, budget parsing, date handling

## More

[Details](docs/DETAILS.md): environment variables, design decisions, API, project structure and database schema.
