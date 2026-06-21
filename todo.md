# Bucket Club Runs (BCR) — Project TODO

## Brand & Assets
- [x] Generate "BUCKET CLUB. / RUNS" wordmark (rendered as crisp CSS typography + image accent)
- [x] Generate BC monogram favicon
- [x] Generate mature Mo Buckets watermark (rabbit leaning on rim, snapback)
- [x] Generate cinematic court hero image (generic gym, no 2K imagery)
- [x] Set up dark cinematic theme (#0A0A0A black, BC blue/orange + gold/amber accents)
- [x] Configure favicon + page title

## Backend / Data Models
- [x] Schema: runs, squads, players, registrations (with QR), open_gym_bookings, champions
- [x] QR code generation (qrcode library) per registration
- [x] Admin password auth (BigbucketAC)
- [x] Payment status (staff-verified UNPAID -> PAID)
- [x] Verify logic: green / red (unpaid/already used/wrong day), ±24hr window, re-scan protection
- [x] Seed: 5 sample squads with W-L, 8 players, 1 past monthly champion
- [x] Crown the Month logic (archive + reset)

## Frontend Pages
- [x] HOME — cinematic hero, accent cards, value props, dual CTAs, King of the Hill framing
- [x] SCHEDULE — Tue/Fri run cards, live spot counts (30 cap), format strip
- [x] SQUADS — register squad (5, name, color stripe, captain), ranked by W-L %, solo queue
- [x] LEADERBOARD — Team + Individual tabs, monthly scoped, Hall of Champions
- [x] OPEN GYM — $50/hr booking, struck-through $65-70
- [x] FORMAT — full King of the Hill breakdown
- [x] RULES — numbered house rules, lowercase luxury style
- [x] ADMIN (/admin) — Door tab, Records tab, open gym statuses, Crown the Month
- [x] VERIFY (/verify) — QR scan page (green/red)
- [x] Booking/confirmation flow with downloadable QR

## Integration
- [x] Stripe payment link (placeholder BCR link in shared/bcr.ts — swap for live)
- [x] Email service placeholder (Resend, mobuckets@bucketclub.com)

## Gap fixes
- [x] Resend email placeholder module (sender mobuckets@bucketclub.com) wired into registration confirmation
- [x] Monthly leaderboard scope label (server-driven) surfaced on board
- [x] Live E2E within window confirmed valid (GREEN) + already_checked_in (RED)

## Final
- [x] Vitest tests (13 passing)
- [x] End-to-end test (register -> QR -> unpaid red -> paid -> valid green -> re-scan red)
- [ ] Deploy publicly
