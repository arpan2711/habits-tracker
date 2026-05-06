# Habit Journal

A tiny, personal habit tracker with a journaling layer. Tap to mark a day done, **press and hold any marker** to write a note about that day. Works on phone and desktop.

The data lives in two clean Postgres tables (`habits` and `entries`) so you can export everything to CSV at any point and walk away with your data.

## Stack

- **Next.js 14** (App Router, TypeScript) — UI + server actions
- **Tailwind CSS** — responsive styling
- **Supabase** — hosted Postgres + magic-link auth
- **Vercel** — hosting (free tier is plenty)

## Setup

### 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com), make a free project.
2. Once it's ready, open **SQL Editor → New query**.
3. Paste the contents of [`supabase/migrations/0001_initial.sql`](./supabase/migrations/0001_initial.sql) and click **Run**. This creates the two tables + RLS policies.
4. Open **Settings → API** and copy:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon` `public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 2. Local environment

```bash
cp .env.local.example .env.local
# fill in the values
```

Set `ALLOWED_EMAIL` to the email you'll log in with. Anyone else who somehow triggers a magic link will be signed out immediately by the auth callback.

### 3. Run it

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), enter your email, click the link in your inbox.

### 4. Deploy to Vercel

1. Push this repo to GitHub.
2. Go to [vercel.com](https://vercel.com), import the repo.
3. Add the four environment variables from `.env.local` in the Vercel project settings.
4. Deploy.
5. Back in Supabase: **Authentication → URL Configuration**, set your Vercel URL as the **Site URL** and add `https://YOUR-APP.vercel.app/auth/callback` to the redirect URLs allowlist.

## How it works

### Tap vs. press-and-hold

- **Tap a marker** → toggles the entry for that day on/off.
- **Press and hold (~450ms)** → opens the notes drawer for that day. If you save a note for a day you haven't marked complete, the day stays unmarked but the note is preserved.

### One color per habit

Each habit picks from a 10-color palette in [`lib/colors.ts`](./lib/colors.ts). Edit that file to swap the palette.

### Single-user auth

Magic-link login through Supabase. The server-side `auth/callback` route checks the signed-in email against `ALLOWED_EMAIL` and rejects anything else. RLS policies require *any* authenticated user, but in practice only your email can ever get a session.

If you want to add a partner/family later, just remove the `ALLOWED_EMAIL` check in `app/auth/callback/route.ts` and add a `user_id uuid references auth.users(id)` column to both tables.

## The database

Two tables. That's it.

### `habits`

| column       | type        | notes                          |
|--------------|-------------|--------------------------------|
| `id`         | uuid        | primary key                    |
| `name`       | text        | "Drink water", "Read", etc.    |
| `emoji`      | text        | one emoji shown next to name   |
| `color`      | text        | hex like `#F58A6E`             |
| `sort_order` | integer     | row order on the home page     |
| `created_at` | date        | when you added the habit       |
| `archived`   | boolean     | hidden from the UI when `true` |

### `entries`

| column       | type        | notes                                              |
|--------------|-------------|----------------------------------------------------|
| `id`         | uuid        | primary key                                        |
| `habit_id`   | uuid        | references `habits.id`, cascades on delete         |
| `date`       | date        | `YYYY-MM-DD` in your local timezone                |
| `completed`  | boolean     | `true` if you marked the day done                  |
| `notes`      | text        | your journal text for that (habit, day)            |
| `updated_at` | timestamptz | auto-touched on every update                       |

There is a `unique(habit_id, date)` so each day-per-habit has at most one row.

## Backing up your data

Two options, both give you portable files:

### Option A: Supabase dashboard

**Database → Tables → habits → Export → CSV**, same for `entries`. Two files, done.

### Option B: psql / SQL Editor

```sql
copy (select * from habits  order by created_at) to stdout with csv header;
copy (select * from entries order by date)       to stdout with csv header;
```

Either way you end up with two CSVs that any spreadsheet, SQLite, or future habit app can read.

## Project layout

```
habit-journal/
├── app/
│   ├── page.tsx              ← home, server-renders habits + entries
│   ├── actions.ts            ← server actions: toggle, saveNotes, createHabit
│   ├── login/page.tsx        ← magic-link form
│   └── auth/callback/route.ts← exchanges code, checks ALLOWED_EMAIL
├── components/
│   ├── HabitGrid.tsx         ← table layout, modal state
│   ├── HabitRow.tsx          ← one row per habit
│   ├── DayMarker.tsx         ← the dot. tap toggles, hold opens notes
│   ├── NotesModal.tsx        ← the journaling drawer
│   ├── AddHabitDialog.tsx    ← color/emoji picker
│   └── Header.tsx
├── lib/
│   ├── supabase/             ← client/server/middleware helpers
│   ├── types.ts
│   ├── colors.ts             ← palette
│   └── dates.ts              ← local-time YYYY-MM-DD helpers
├── supabase/migrations/0001_initial.sql
└── middleware.ts             ← redirects unauthenticated to /login
```

## License

MIT — do whatever you want with it.
