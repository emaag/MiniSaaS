# MiniSaaS Dashboard

A full-stack project management dashboard built with Next.js, Tailwind CSS, Prisma, Supabase, and NextAuth.js.

## Live Demo

> **URL:** [https://minisaas.statichex.dev](https://minisaas.statichex.dev)
>
> **Login:** `admin@minisaas.com` / `password123`

## Tech Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| **Frontend** | Next.js 16 (App Router), React 19, Tailwind CSS 4 | App Router enables server/client component split for optimal performance; Tailwind provides utility-first styling without custom CSS overhead |
| **Backend** | Next.js API Routes (RESTful) | Co-located with frontend — single deployment unit, shared TypeScript types between client and server |
| **Database** | PostgreSQL via Supabase + Prisma ORM | Managed PostgreSQL with connection pooling; Prisma provides type-safe queries and migrations |
| **Auth** | NextAuth.js v5, Credentials provider, JWT sessions | Stateless JWT avoids session storage complexity; credentials provider keeps the demo self-contained (no OAuth setup) |
| **Testing** | Vitest, React Testing Library | 61 unit tests covering components, types, and API validation |
| **Containerization** | Docker + Docker Compose | Multi-stage build produces a ~100MB production image |

## Features

- **CRUD Operations:** Create, read, update, and delete projects
- **Search & Filter:** Case-insensitive server-side search by project name/description, filter by status (active, on hold, completed)
- **Column Sorting:** Click any table header to sort ascending/descending by name, status, deadline, assignee, or budget
- **Dashboard Stats:** Summary cards showing total projects, counts by status, and total budget
- **Budget Chart:** Horizontal bar chart showing budget distribution by status
- **Export CSV:** Download the current project list as a CSV file
- **Loading Skeletons:** Animated placeholder UI while data loads for polished perceived performance
- **Toast Notifications:** Visual feedback on create, update, and delete operations
- **Responsive Design:** Mobile-friendly table with horizontal scroll, stacked filter controls on small screens
- **Authentication:** JWT-based login with server-side session checks on protected routes and API endpoints
- **Data Seeding:** Seed data fetched from [JSONPlaceholder API](https://jsonplaceholder.typicode.com) — users from `/users`, projects derived from `/posts`
- **Supabase Integration:** Managed PostgreSQL with connection pooling via Supabase

## Quick Start

There are three ways to run the app. Each is fully independent.

### Option 1: Local Development

**Prerequisites:** Node.js 20+, npm 9+, a [Supabase](https://supabase.com) account (free tier)

```bash
git clone https://github.com/emaag/MiniSaaS.git
cd MiniSaaS
npm install
cp .env.example .env
# Edit .env with your Supabase connection strings (see Environment Variables below)
npx prisma migrate dev --name init
npx prisma db seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and sign in with `admin@minisaas.com` / `password123`.

### Option 2: Docker

**Prerequisites:** Docker, Docker Compose, and a configured `.env` file (see Environment Variables)

```bash
cp .env.example .env
# Edit .env with your Supabase connection strings
docker compose up --build
```

The app starts at [http://localhost:3000](http://localhost:3000). Sign in with `admin@minisaas.com` / `password123`.

No local Node.js or npm required — only Docker and a Supabase database connection.

> **Note:** If you previously ran the app locally on the same port, your browser may still have a valid session cookie and log you in automatically.

### Option 3: Live Demo

Visit [https://minisaas.statichex.dev](https://minisaas.statichex.dev) and log in with:
- **Email:** `admin@minisaas.com`
- **Password:** `password123`

## Architecture

```
Browser ──> Next.js Server Component (auth check) ──> Client Component (interactivity)
                    │
                    ├── /api/projects ──> Prisma ORM ──> PostgreSQL (Supabase)
                    ├── /api/users    ──> Prisma ORM ──> PostgreSQL (Supabase)
                    └── /api/auth/*   ──> NextAuth.js (JWT)
```

**Key architectural decisions:**

- **Server/Client Component Split:** The dashboard page is a server component that checks auth and redirects if needed, then renders a client component for interactive state (search, modals, table). This avoids client-side auth flicker and keeps the auth check server-side.
- **Server Actions for Login:** Login uses a Next.js server action instead of client-side `signIn()` from next-auth/react. This handles cookies natively server-side, avoiding CSRF and cross-origin issues.
- **Per-Route Auth:** Each API route independently checks `auth()` rather than relying on middleware, providing explicit security at the route level.
- **Prisma Singleton:** A global Prisma client instance prevents connection exhaustion during Next.js hot reloads in development.

## API Endpoints

All endpoints require authentication (JWT session cookie).

| Method | Endpoint | Description | Status Codes |
|--------|----------|-------------|--------------|
| GET | `/api/projects` | List projects (`?search=` and `?status=` query params) | 200, 401, 500 |
| POST | `/api/projects` | Create a new project | 201, 400, 401, 500 |
| GET | `/api/projects/:id` | Get a single project | 200, 401, 404, 500 |
| PUT | `/api/projects/:id` | Update a project (supports partial updates) | 200, 401, 500 |
| DELETE | `/api/projects/:id` | Delete a project | 200, 401, 500 |
| GET | `/api/users` | List all team members (for assignment dropdown) | 200, 401, 500 |

## Testing

```bash
npm test            # Run all 61 tests
npm run test:watch  # Watch mode for development
```

Tests cover:
- **Components:** StatusBadge, StatsBar, ProjectTable, SearchFilter, DeleteConfirm, Toast
- **Types:** Runtime validation of TypeScript interface shapes
- **API Validation:** Input validation rules, budget parsing, date handling

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | Supabase pooled connection string (port 6543) | `postgresql://postgres.[ref]:[pw]@aws-0-[region].pooler.supabase.com:6543/postgres?pgbouncer=true` |
| `DIRECT_URL` | Supabase session mode connection (port 5432, used for migrations) | `postgresql://postgres.[ref]:[pw]@aws-0-[region].pooler.supabase.com:5432/postgres` |
| `NEXTAUTH_SECRET` | Secret for JWT signing (use a random string in production) | — |
| `NEXTAUTH_URL` | Base URL of the application | `http://localhost:3000` |

To get your Supabase connection strings: create a project at [supabase.com](https://supabase.com), then go to **Connect** and find the connection URI. See `.env.example` for a ready-to-copy template.

## Project Structure

```
src/
├── app/
│   ├── api/                    # RESTful API routes
│   │   ├── auth/[...nextauth]/ # NextAuth.js catch-all handler
│   │   ├── projects/           # Project CRUD (route.ts + [id]/route.ts)
│   │   └── users/              # User list endpoint
│   ├── dashboard/
│   │   ├── page.tsx            # Server component — auth gate
│   │   └── dashboard-client.tsx # Client component — interactive UI
│   ├── login/
│   │   ├── page.tsx            # Login form (client component)
│   │   └── actions.ts          # Server action for authentication
│   ├── layout.tsx              # Root layout with Tailwind globals
│   └── page.tsx                # Entry redirect (/ → /dashboard or /login)
├── __tests__/                  # Unit tests (Vitest + React Testing Library)
├── components/
│   ├── BudgetChart.tsx         # Budget distribution bar chart by status
│   ├── DeleteConfirm.tsx       # Destructive action confirmation dialog
│   ├── ExportCSV.tsx           # CSV download for current project list
│   ├── Navbar.tsx              # App header with user email and sign out
│   ├── ProjectModal.tsx        # Dual-purpose add/edit form modal
│   ├── ProjectTable.tsx        # Sortable, responsive data table with actions
│   ├── SearchFilter.tsx        # Search input + status dropdown + add button
│   ├── StatsBar.tsx            # Dashboard summary stat cards
│   ├── StatusBadge.tsx         # Color-coded status pill (green/yellow/blue)
│   ├── TableSkeleton.tsx       # Loading skeleton placeholder for table
│   └── Toast.tsx               # Auto-dismissing notification toast
├── lib/
│   ├── auth.ts                 # NextAuth.js config (providers, callbacks, JWT)
│   └── prisma.ts               # Prisma client singleton (hot-reload safe)
└── types/
    └── index.ts                # Shared TypeScript interfaces
```

## Database Schema

| Model | Fields | Notes |
|-------|--------|-------|
| **User** | id (CUID), name, email (unique), password (bcrypt), createdAt | Serves as both auth subject and project assignee |
| **Project** | id (CUID), name, description, status, deadline, budget, assignedToId (FK), createdAt, updatedAt | Status is a string enum: `active`, `on_hold`, `completed` |

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm test` | Run unit tests (61 tests) |
| `npm run test:watch` | Run tests in watch mode |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:migrate` | Run database migrations |
| `npm run db:seed` | Seed the database |
| `npm run db:reset` | Reset and re-seed database |

## Known Limitations

- **Live site uses SQLite:** The shared hosting (Namecheap) blocks outbound PostgreSQL connections, so the live demo at `minisaas.statichex.dev` uses a local SQLite database. Local development and Docker use Supabase PostgreSQL. The app code is identical — only the Prisma datasource provider and connection string differ.
- **Supabase free tier:** Limited to 500MB storage and 2 concurrent connections. Sufficient for demo/review purposes.
- **No pagination:** The project list loads all records. Fine for the demo dataset (12 projects) but would need cursor-based pagination for larger datasets.
- **No password reset:** The auth system supports login only. A production system would add password reset, email verification, and account management.
