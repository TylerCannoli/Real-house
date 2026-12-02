# RealHouse

A clear, shared view of every home deal. Agents track deadlines, documents and
people; buyers and sellers see the same live progress, so buying or selling a
home never feels mysterious. AI only assists. A real person is always the one
helping.

v1 focuses on Arkansas residential resale.

## Run it locally

Needs Node 20 or newer.

```bash
cp .env.example .env
npm install
npm run setup     # creates the SQLite database and loads sample deals
npm run dev       # http://localhost:3000
```

There's no sign-in yet. Every request acts as the sample agent, Taylor Brooks.
Sample dates are relative to the day you seed, so run `npm run db:reset` to
refresh them.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the app with hot reload |
| `npm test` | Unit tests (deadline math, who-can-see-what rules) |
| `npm run lint` | Type check |
| `npm run build` | Production build |
| `npm run db:reset` | Wipe the database and reload sample data |

## How it's built

- **Next.js 15** (App Router, server components) with **TypeScript**
- **Prisma** for the database. SQLite locally; switch the `provider` in
  `prisma/schema.prisma` to `postgresql` for production (Vercel + Neon,
  Railway or Render all work).
- Plain CSS with colour tokens in `src/app/globals.css`. Navy and teal are
  placeholders until the brand is finalised.

```
prisma/schema.prisma        Data model
prisma/seed.ts              Sample deals around Northwest Arkansas
src/lib/templates/          Arkansas deadline templates (data, editable)
src/lib/visibility.ts       Who can see what on a shared deal (with tests)
src/lib/queries.ts          Page data, always filtered for the viewer
src/app/page.tsx            Agent home: overdue, today, this week, deal cards
src/components/DealPanel    The half-screen deal panel
```

## The model in one paragraph

A **deal** is one property and one contract. It can have a **buyer side**, a
**listing side**, or both, each with its own agent. Dates, steps, stage and the
document checklist are shared with everyone on the deal. Each agent's
commission and notes live on their side and nobody else sees them. Buyers and
sellers join with the deal code and belong to their agent's side; a file a
client uploads goes to their own agent first, who decides whether to share it.
Messages are posted to the deal and also go out by email.

## Known placeholders

- **Arkansas day counts are unconfirmed.** The offsets in
  `src/lib/templates/arkansas.ts` are placeholders until a working Arkansas
  agent checks them against the current contract form. The app labels template
  dates as "Proposed" until an agent confirms them.
- Dates use the server's time zone. Set `TZ=America/Chicago` when deploying.
