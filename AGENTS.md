<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

<!-- BEGIN:project-setup -->
# H1B Tracker — Project Setup & Deployment

## Project

- **Framework:** Next.js 16 (App Router) + React 19 + TypeScript
- **Location:** `/Users/dave/IdeaProjects/H1BTrackerProj/h1b-tracker`

---

## Local Development

**Start the dev server:**
```bash
npm run dev   # http://localhost:3000
```

**Dev database:** Local SQLite at `prisma/dev.db`
- `.env.local` overrides `DATABASE_URL` to `file:./dev.db` and clears `TURSO_AUTH_TOKEN`
- Production Turso is never touched during local development

**Prisma commands:**
```bash
npx prisma migrate dev     # run migrations locally
npx prisma generate        # regenerate client after schema changes
node prisma/seed.mjs       # seed the database
```

---

## Vercel — Already Configured

Do NOT re-run `vercel link` or `vercel login`. The project is already linked.

- **Vercel account:** `davend70-4917` (team: `lucy10`)
- **Project ID:** `prj_fb8lueOY59wDlo0aW96xgLWAGyw2`
- **Production URL:** https://h1b-tracker.vercel.app
- **Vercel CLI:** `/opt/homebrew/bin/vercel`

**Deploy to production:**
```bash
vercel --prod
```

---

## Database — Turso (Production)

Already connected. `DATABASE_URL` and `TURSO_AUTH_TOKEN` are set in the Vercel dashboard.

- **Adapter:** `@prisma/adapter-libsql` — Prisma v7 requires an explicit driver adapter (no `url` in `schema.prisma`)
- Connection logic is in `src/lib/prisma.ts`:
  - Relative `file:./...` paths → converted to absolute (local SQLite)
  - Non-empty `TURSO_AUTH_TOKEN` → passed to LibSQL adapter (Turso)
  - Empty token is intentionally ignored to avoid 401s locally

**To update Turso env vars on Vercel:**
```bash
vercel env add DATABASE_URL production
vercel env add TURSO_AUTH_TOKEN production
```

---

## Authentication — Google OAuth

- **Provider:** Google OAuth 2.0 via NextAuth/Auth.js v5 (`next-auth@5.0.0-beta.30`)
- **Session strategy:** JWT
- **Adapter:** `@auth/prisma-adapter`
- **Auth config:** `src/lib/auth.ts`

Required env vars:

| Variable | Local | Production |
|---|---|---|
| `AUTH_SECRET` | `.env` | Vercel dashboard |
| `GOOGLE_CLIENT_ID` | `.env` | Vercel dashboard |
| `GOOGLE_CLIENT_SECRET` | `.env` | Vercel dashboard |
| `AUTH_URL` | `http://localhost:3000` | `https://h1b-tracker.vercel.app` |

Google Cloud Console project already exists with OAuth credentials configured.

---

## Environment Files

| File | Purpose |
|---|---|
| `.env` | Base env — local dev defaults including Google OAuth creds. Never commit. |
| `.env.local` | Overrides for local — forces SQLite, clears Turso token. Never commit. |
| `.env.vercel.local` | Created by `vercel env pull`. Never commit. |

Next.js env priority (highest first): `.env.local` → `.env`

---

## Prisma Notes

- **Version:** Prisma 7 — uses `prisma.config.ts`, not inline `datasource url` in schema
- `prisma.config.ts` loads env via `dotenv/config` and always routes CLI to local SQLite
- Build script auto-runs `prisma generate`: `npm run build` = `prisma generate && next build`

---

## Key Source Files

| File | Purpose |
|---|---|
| `src/app/page.tsx` | Main page — tabs, data fetching, pull-to-refresh, 3s polling |
| `src/lib/prisma.ts` | Singleton Prisma client with LibSQL/Turso adapter |
| `src/lib/auth.ts` | NextAuth configuration |
| `src/lib/db/cases.ts` | All database access functions |
| `src/app/api/cases/route.ts` | GET (list) / POST (create) cases |
| `src/app/api/cases/[id]/route.ts` | PATCH / DELETE case by ID |
| `src/app/api/insights/route.ts` | Aggregated stats for dashboard |
| `src/types/index.ts` | All shared TypeScript types and enums |
| `prisma/schema.prisma` | Database schema |

---

## Git Branches

- `main` — primary branch, deploy with `vercel --prod`
- `claude/musing-lichterman` — leftover Claude worktree branch, safe to delete
<!-- END:project-setup -->
