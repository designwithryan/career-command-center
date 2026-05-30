# Career Command Center — Agent Instructions

## What This Project Is
A personal job search platform for Ryan Mohammad (Design Lead, Berlin). Three modules:
1. **Interview Prep** (`/prep`) — daily voice practice with AI feedback, round-triggered company-specific prep
2. **Job Board** (`/jobs`) — daily discovery from EU job sources, AI match scoring, CV + cover letter customization
3. **Pipeline Tracker** (`/tracker`) — 7-column Kanban, Gmail integration, rejection tracking, PDF reports

**Full spec + user stories + acceptance criteria:**
`/Users/ryan-mac/.claude/plans/i-ve-created-a-portfolio-generic-hinton.md`

## Source Content (read-only — never delete or modify)
- `/Users/ryan-mac/Claude-cowork/About me/PORTFOLIO_INTERVIEW_QUESTIONS.md` — 1,076 lines of Q&A
- `/Users/ryan-mac/Claude-cowork/About me/DESIGN_LEADERSHIP_INTERVIEW_PREP.md` — 947 lines of prep
- `/Users/ryan-mac/Claude-cowork/About me/ABOUT_ME.md` — personal brand + target roles
- `/Users/ryan-mac/Claude-cowork/About me/unpacked_main_cv/` — English CV (DOCX XML)
- `/Users/ryan-mac/Claude-cowork/About me/unpacked_cv_de/` — German CV (DOCX XML)

## Architecture Rules (no changes without explicit user approval)
- **Framework**: Next.js App Router + TypeScript — no Pages Router
- **Database**: Prisma 7 + SQLite (local) / Neon Postgres (prod) — config in `prisma.config.ts`
- **AI**: Claude API only (`claude-opus-4-7`) — no other providers
- **Styling**: Tailwind CSS + shadcn/ui — no standalone CSS files unless unavoidable
- **State**: React Server Components by default; `useState`/`useContext` only for client-only state
- **Components**: Functional only, no class components

## Prisma 7 Notes (breaking change from v5/v6)
- `url` is NOT set in `schema.prisma` — it lives in `prisma.config.ts` datasource.url
- Client is generated to `lib/generated/prisma` — import from there, not `@prisma/client`
- Run `npx prisma migrate dev` to apply schema changes

## Coding Standards
- TypeScript strict mode — no `any` types
- All API routes return typed `NextResponse`
- All Claude API calls handle timeout + return graceful error to UI
- All async ops have loading + error states in UI
- No `console.log` in production code
- Comments only when WHY is non-obvious

## Definition of Done
Before marking any feature complete:
1. `npm run build` passes with zero errors
2. Tested at 390px mobile width (iPhone 15)
3. Empty state + error state both handled
4. AI responses validated for expected schema before rendering
5. Deployed to Vercel preview URL and smoke-tested

## Running Locally
```bash
npm install
npx prisma migrate dev
npm run seed        # imports questions from MD files
npm run dev         # http://localhost:3000
```

## Environment Variables
See `.env.example` for all required vars:
- `DATABASE_URL` — SQLite path or Neon connection string
- `ANTHROPIC_API_KEY` — Claude API key
- `GMAIL_CLIENT_ID` / `GMAIL_CLIENT_SECRET` — Google OAuth
- `ADZUNA_APP_ID` / `ADZUNA_API_KEY` — Adzuna job API
- `NEXTAUTH_SECRET` — NextAuth session secret

## Agent Coordination
**Building a feature:**
1. Read the relevant user story + acceptance criteria from the master plan
2. Check existing components in `/components/` before creating new ones
3. Reuse existing API routes — extend, don't duplicate
4. Run Definition of Done checklist before reporting complete

**Fixing a bug:**
1. Reproduce it first — describe exact steps
2. Find root cause before touching code
3. Fix only the root cause — no surrounding refactors
4. Verify against the relevant acceptance criteria

## Kanban Pipeline — 7 Columns
`Discovered → Preparing → Applied → Interviewing → Offer → Rejected → Withdrawn`

Interview rounds are tracked ON the card (round progress indicator), not as separate columns.
Round-triggered prep: when a round is scheduled, company-specific questions auto-appear in `/prep`.

## Current Build Phase
**Phase 1 — Scaffold + Interview Prep** (active)
- [x] Next.js scaffold + Tailwind + shadcn/ui
- [x] Prisma + SQLite database
- [ ] Import questions from MD files
- [ ] /prep browse page
- [ ] /prep/[id] practice page with voice recorder + AI feedback
- [ ] Deploy to Vercel + GitHub repo
