# choroni.aufb.de

Website for Hostal Nova Colonial & Casa Nova (Puerto Colombia, Choroní). Built with [Astro](https://astro.build), deployed to Cloudflare Workers via GitHub Actions on every push to `main`.

## Editing prices

Edit **`src/data/prices.csv`** (the GitHub web editor is fine) and commit to `main` – the site is rebuilt and live within ~1 minute.

| column | meaning |
|---|---|
| `id` | unique key; room cards on the house pages show the `regular` price of the matching id |
| `house` | `hostal`, `casanova` or `all` |
| `type` | `room` or `extra` |
| `qty` / `guests` | number of such rooms / persons (may be empty for extras) |
| `en`, `es`, `de` | description per language (`es`/`de` fall back to `en` if empty) |
| `regular`, `high` | price per night (US$) for regular / high season |
| `pkg3`, `pkg4`, `pkg5` | Christmas/New-Year package price for 3/4/5 nights |

Leave a price empty to show “–”; leave a whole column empty to hide that row from that table.

Headings, season dates and notices (e.g. “New Year fully booked”) are in **`src/data/price-labels.csv`**. Empty a text to hide that section/notice.

## Other content

- Texts (all 3 languages): `src/i18n/ui.ts`
- Gallery images: `public/images/`, listed in `src/data/galleries.ts`

## Local development

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # output in dist/
```

## Online booking

Guests pick dates on `/book` and request a room; the Worker (`src/worker/`) stores the request in D1 and emails a booking code plus payment instructions (25 % deposit, rest in cash on arrival). Receptionists log in with Google (Cloudflare Access) at `/admin`, match incoming payments by code and confirm; only confirmed bookings block rooms. Unpaid requests expire after 48 h (hourly cron).

| file | what |
|---|---|
| `src/data/booking.ts` | deposit %, hold time, Turnstile site key, **payment details** |
| `src/data/seasons.csv` | date ranges: `high` = high-season price, `closed` = no online booking (WhatsApp only) |
| `src/pages/[...lang]/book.astro` | guest booking page |
| `src/pages/admin/` | `/admin` pending payments, `/admin/bookings` confirmed bookings (create / edit / cancel) |
| `src/worker/` | API (`/api/availability`, `/api/bookings`, `/api/admin/*`), emails, cron |
| `migrations/` | D1 schema |

Room types and capacities come from `prices.csv` (`qty`); availability is per room type.

**Prototype mode:** `MAIL_MODE=stub` in `wrangler.jsonc` – no emails are sent; the API returns them and the pages show them as a popup. Payment details in `src/data/booking.ts` are fixtures. `DEV_ADMIN_EMAIL` is set, so `/admin` is open without login. To go live: remove `MAIL_MODE` and `DEV_ADMIN_EMAIL`, set up Access, enable the `send_email` binding, replace the fixtures.

### One-time setup

1. `npx wrangler d1 create choroni-bookings` → put the `database_id` into `wrangler.jsonc`.
2. Email: `npx wrangler email sending enable aufb.de`, set `MAIL_FROM` (and optionally `MAIL_REPLY_TO`, `RECEPTION_EMAIL`) in `wrangler.jsonc`.
3. Zero Trust → Settings → Authentication: add Google as login method. Access → Applications → Self-hosted: domain `choroni.aufb.de`, paths `admin` and `api/admin`, policy *Allow* with the receptionists' emails. Put the team domain and the app's *AUD tag* into `ACCESS_TEAM_DOMAIN` / `ACCESS_AUD`.
4. Optional Turnstile: create a widget, put the site key in `src/data/booking.ts`, `npx wrangler secret put TURNSTILE_SECRET`.
5. The GitHub `CLOUDFLARE_API_TOKEN` needs *D1 Edit* in addition to Workers permissions (CI applies migrations).

### Local development

```sh
npx wrangler d1 migrations apply choroni-bookings --local
npm run build && npx wrangler dev   # http://localhost:8787, /admin works without login via .dev.vars
```

**Fixtures:** `npm run fixtures` regenerates `fixtures/bookings.sql` (fake bookings, ~60 % occupancy from today to year end). Load it into production with the *Load fixtures* GitHub Action (manual run), or locally with `npx wrangler d1 execute choroni-bookings --local --file fixtures/bookings.sql`. It only replaces earlier fixture rows.

`.dev.vars` (not committed): `DEV_ADMIN_EMAIL=dev@localhost` bypasses Access; with `MAIL_FROM=` empty, emails are printed to the console.
