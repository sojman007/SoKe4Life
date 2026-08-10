# SoKe 4 Life

A wedding website for Sole &amp; Kemi with an invitation-only RSVP workflow
designed for a hard guest cap.

**SoKe 4 Life** is a React + Vite + TypeScript app backed by Supabase. Guests
can browse the public pages freely, but RSVP is gated behind an invitation
code. Responses land in a **pending** state that the couple reviews in a
private dashboard. Accepted RSVPs get a QR invitation card; family seat
allocations and the global guest cap are fully configuration-driven.

## Features

- **Public pages** — Home with live countdown, Our Story, Event details,
  Wedding Party, Photo gallery with lightbox, Travel &amp; Accommodation, and Registry
- **Invitation-code RSVP** — guests enter the code printed on their invite
- **Review workflow** — RSVPs start `pending`; the couple accepts or declines
- **Slot enforcement** — atomic Postgres checks prevent overbooking a family or
  the venue (max 400 guests by default)
- **QR invitation cards** — accepted guests get a QR code to present at the door;
  `/verify/:code` lets door staff confirm guests
- **Admin dashboard** — password-protected review queue, live capacity stats,
  per-family seat limits, and a global cap editor
- **Demo mode** — run the full RSVP + admin flow locally without a Supabase
  project (`VITE_RSVP_DEMO_MODE=true`)

## Stack

| Layer    | Choice                                    |
| -------- | ----------------------------------------- |
| Frontend | React 19, Vite 8, TypeScript, React Router 7 |
| Styling  | Hand-rolled CSS with an elegant floral theme |
| Backend  | Supabase (Postgres, Auth, RPC functions)  |
| QR       | `qrcode.react`                            |

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:5173.

### Previewing the RSVP + admin flows (no backend needed)

Create a `.env` file:

```bash
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_RSVP_DEMO_MODE=true
```

Then:

- `/rsvp` — enter any demo invitation code: `ADATEST`, `TUNTEST`, or `CHITEST`
- `/admin` — sign in with any email and password (demo mode skips auth)

The demo store is in-memory, so a guest RSVP you submit on `/rsvp` will show up
in the admin review queue.

## Connecting Supabase

1. Create a free project at https://supabase.com
2. Run the migrations in `supabase/migrations/` against the project's database
   (via the Supabase CLI, SQL editor, or dashboard)
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env`
4. In Supabase Auth, add the email/password login for you and your partner
5. In `supabase/migrations/0004_seed.sql`, replace the sample families and
   invitation codes with your real guest list (or generate codes with the
   script below)

### Generating invitation codes

```bash
# Give it a CSV of guests: family,guest
node scripts/generate-invites.mjs data/guests.csv > data/invites.sql
```

The script prints SQL you can paste into the Supabase SQL editor, and lets you
preview the codes before inserting.

## Configuration

Everything that changes the guest experience is in `src/config/site.ts`:
couple names, wedding date, venue, registry details, and the default guest cap.
The **live** family seat limits and global cap are edited from the admin
dashboard.

## Deploying

### Netlify

- Build command: `npm run build`
- Publish directory: `dist`
- Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as environment variables
- Add a redirect for SPA routing: `/* /index.html 200` (see `netlify.toml`)

### Vercel

- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Set the same environment variables

## Project structure

```
supabase/migrations/   SQL schema, RLS, RPC functions, seed data
src/config/site.ts     Site-wide configuration
src/lib/               Supabase client, types, RPC wrappers, demo store
src/components/        Layout, shared UI, RSVP card
src/pages/             Public pages, RSVP, verify, admin
```

## Scripts

| Command           | Description                        |
| ----------------- | ---------------------------------- |
| `npm run dev`     | Start the dev server               |
| `npm run build`   | Type-check and build for production |
| `npm run preview` | Preview the production build       |
| `npm run lint`    | Run oxlint                         |

## Security notes

- Guests only ever interact with RPC functions; table access is locked behind
  Row Level Security
- `accept_rsvp` runs `SELECT ... FOR UPDATE` so two concurrent reviews cannot
  over-allocate seats
- The admin dashboard requires Supabase authentication; only create accounts
  for the couple
