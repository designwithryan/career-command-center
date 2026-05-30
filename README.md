# Career Command Center

Ryan's personal job search platform. Three modules:
1. **Interview Prep** — daily voice practice with AI coaching
2. **Job Board** — daily discovery + AI-customized CV & cover letters
3. **Pipeline Tracker** — Kanban from discovery to offer, Gmail-integrated

## Run Locally

```bash
npm install
npx prisma migrate dev
npm run seed       # imports 112 questions from your markdown files
npm run dev        # http://localhost:3000
```

Copy `.env.example` to `.env` and fill in your API keys.

## Deploy to Vercel (one-time setup)

1. Go to [vercel.com/new](https://vercel.com/new)
2. Import the `career-command-center` repo from GitHub
3. Add environment variables:
   - `DATABASE_URL` — Neon Postgres connection string (free at [neon.tech](https://neon.tech))
   - `ANTHROPIC_API_KEY` — your Claude API key
4. Click Deploy — all future pushes to `main` auto-deploy

## Full spec & user stories

`/Users/ryan-mac/.claude/plans/i-ve-created-a-portfolio-generic-hinton.md`
