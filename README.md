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
