# Bucket Club Runs (BCR)

> **the game answers.**

A premium, dark-cinematic basketball open-runs booking platform for **The Alumni Center — Lexington, KY**. BCR is an adult-facing (20+) King of the Hill run series: two courts, winners stay on, losers rotate off, games to 21, monthly Belt up for grabs.

**Live site:** https://bucketruns-e4joqwxk.manus.space

---

## Stack

| Layer | Technology |
|---|---|
| Frontend | React 19 + Vite + Tailwind CSS 4 |
| Backend | Node.js + Express 4 + tRPC 11 |
| Database | MySQL / TiDB (Drizzle ORM) |
| Auth | Admin password gate (staff) + Manus OAuth (optional) |
| QR Codes | `qrcode` npm package |
| Email | Resend (placeholder — set `RESEND_API_KEY` to activate) |
| Payments | Stripe payment links (placeholder — swap in `shared/bcr.ts`) |
| Testing | Vitest (13 tests) |

---

## Features

- **Home** — Cinematic hero, King of the Hill framing, dual CTAs (Member / Drop-In)
- **Schedule** — Tuesday & Friday run cards with live 30-player spot counts and booking flow
- **Squads** — Register a team of 5 (name, color stripe, captain); solo queue option; ranked W-L% board
- **Leaderboard** — Team + Individual tabs, monthly-scoped, Hall of Champions archive
- **Open Gym** — $50/hr court rental booking (struck-through $65–70 standard rate)
- **Format** — Full King of the Hill breakdown (2 courts, winners stay, games to 21)
- **Rules** — House rules in lowercase luxury style
- **Admin Dashboard** (`/admin`) — Door check-in, Records management, Open Gym statuses, Crown the Month
- **Staff Verify** (`/verify`) — QR scan → green (paid + confirmed) or red (unpaid / already used / wrong day)
- **QR Booking Flow** — Unique QR per registration, downloadable PNG, ±24h validity window, re-scan protection

---

## Getting Started

### Prerequisites

- Node.js 22+
- pnpm 10+
- A MySQL-compatible database (TiDB Cloud free tier works)

### 1. Clone the repo

```bash
git clone https://github.com/dailabhausx/bucket-club-runs.git
cd bucket-club-runs
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Set up environment variables

Create a `.env` file in the project root (see [Environment Variables](#environment-variables) below):

```bash
cp .env.example .env
# Edit .env with your values
```

### 4. Run database migrations

```bash
pnpm drizzle-kit generate
# Then apply the generated SQL to your database
```

### 5. Seed sample data

Start the dev server, then hit the seed endpoint once:

```bash
curl -X POST http://localhost:3000/api/trpc/seed
```

This inserts 5 sample squads, 8 players, 2 upcoming runs (next Tue/Fri), and 1 past champion.

### 6. Start the development server

```bash
pnpm dev
```

The app runs at `http://localhost:3000`.

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | **Yes** | MySQL connection string, e.g. `mysql://user:pass@host:4000/dbname?ssl={"rejectUnauthorized":true}` |
| `JWT_SECRET` | **Yes** | Secret for session cookie signing |
| `BCR_ADMIN_PASSWORD` | No | Staff admin password (default: `BigbucketAC`) |
| `RESEND_API_KEY` | No | Resend API key to activate confirmation emails (sender: mobuckets@bucketclub.com). Without this, emails are logged but not sent. |
| `VITE_APP_ID` | No | Manus OAuth app ID (only needed if using Manus OAuth login) |
| `OAUTH_SERVER_URL` | No | Manus OAuth backend URL |
| `VITE_OAUTH_PORTAL_URL` | No | Manus login portal URL |

### Stripe Payment Links

Swap the placeholder links in `shared/bcr.ts`:

```ts
export const STRIPE_LINKS = {
  dropIn: "https://buy.stripe.com/YOUR_DROPIN_LINK",
  membership: "https://buy.stripe.com/YOUR_MEMBERSHIP_LINK",
  openGym: "https://buy.stripe.com/YOUR_OPENGYM_LINK",
} as const;
```

---

## Project Structure

```
bucket-club-runs/
├── client/                  # React frontend (Vite)
│   ├── src/
│   │   ├── pages/           # Route-level page components
│   │   │   ├── Home.tsx
│   │   │   ├── Schedule.tsx
│   │   │   ├── Squads.tsx
│   │   │   ├── Leaderboard.tsx
│   │   │   ├── OpenGym.tsx
│   │   │   ├── Format.tsx
│   │   │   ├── Rules.tsx
│   │   │   ├── Admin.tsx
│   │   │   └── Verify.tsx
│   │   ├── components/      # Reusable UI components
│   │   │   ├── SiteLayout.tsx
│   │   │   ├── Wordmark.tsx
│   │   │   ├── BookingDialog.tsx
│   │   │   └── ui/          # shadcn/ui components
│   │   ├── lib/
│   │   │   └── trpc.ts      # tRPC client binding
│   │   ├── App.tsx          # Routes
│   │   └── index.css        # Dark cinematic theme tokens
├── server/                  # Node.js + Express backend
│   ├── routers.ts           # tRPC procedures (all endpoints)
│   ├── db.ts                # Drizzle query helpers
│   ├── adminAuth.ts         # Staff password gate
│   ├── verify.ts            # QR verify logic (±24h, re-scan protection)
│   ├── qr.ts                # QR code generation
│   ├── email.ts             # Resend email placeholder
│   ├── seed.ts              # Sample data seeder
│   └── bcr.test.ts          # Vitest tests (13 tests)
├── drizzle/
│   └── schema.ts            # Database schema (squads, players, runs, registrations, openGymBookings, champions)
├── shared/
│   └── bcr.ts               # Shared constants (pricing, Stripe links, email sender)
└── package.json
```

---

## Admin Dashboard

Navigate to `/admin` and enter the staff password (default: `BigbucketAC`, override with `BCR_ADMIN_PASSWORD` env var).

**Door Tab** — Select a run night, see all registrations, mark players as Paid, check them in manually.

**Records Tab** — Adjust W-L records for squads and individual players.

**Open Gym Tab** — View and manage open gym booking statuses (Requested → Confirmed → Completed / Cancelled).

**Crown the Month** — Archives the current month's top squad (Belt) and top individual to the Hall of Champions, then resets all W-L records to 0-0.

---

## Staff Verify Page

Navigate to `/verify` (or scan a player's QR code — it links directly to this page with the token pre-filled).

- **GREEN** — Paid + confirmed + within ±24h of the run date. First scan marks the player checked in.
- **RED (unpaid)** — Collect payment, then mark PAID in the Admin dashboard.
- **RED (already checked in)** — Pass was already scanned. Re-scan protection is active.
- **RED (wrong day)** — Pass is outside the ±24h validity window.

---

## Game Format: King of the Hill

- Two courts running simultaneously
- 6 teams of 5 (30-player cap per night)
- Winners stay on court, losers rotate to the queue
- Games to 21 (first to score wins)
- W/L tracked per team AND per individual (separate leaderboards)
- Monthly reset — top team takes the Belt, top individual is recognized on the board

---

## Running Tests

```bash
pnpm test
```

13 tests covering: verify logic (all 4 states), QR generation, admin auth, token uniqueness, crown-month ranking.

---

## Brand

- **Background:** `#0A0A0A` noir
- **Gold/Amber:** `#C8A96E`
- **BC Blue:** `#2F6BFF`
- **BC Orange:** `#F2731C`
- **Display font:** Oswald (Google Fonts)
- **Body font:** Inter (Google Fonts)
- Adult-facing (20+). No "Rec" or "2K" language. King of the Hill format only.

---

## License

MIT — Bucket Club / The Alumni Center, Lexington KY.
