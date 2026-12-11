// Online booking settings. Shared by the booking page, the admin pages and the Worker
// (via the generated /booking-data.json).
import { parse } from 'csv-parse/sync';
import seasonsCsv from './seasons.csv?raw';
import type { Lang } from '../i18n/ui';

/** Share of the total paid in advance; the rest is paid in cash on arrival. */
export const depositPercent = 25;

/** Unpaid requests expire after this many hours. */
export const holdHours = 48;

/** Cloudflare Turnstile site key (public). Empty = no captcha. */
export const turnstileSiteKey = '';

export type PaymentMethod = { id: string; name: string; details: string; note: Record<Lang, string> };

// Shown on the booking page after a request and in the email.
// PROTOTYPE: fixture data – replace with the real accounts before going live.
export const paymentMethods: PaymentMethod[] = [
  {
    id: 'pagomovil', name: 'Pago Móvil',
    details: 'Banco de Venezuela (0102) · C.I. V-12.345.678 · Tel. 0412-000 0000',
    note: { en: 'In bolívares at the BCV rate of the day.', es: 'En bolívares a la tasa BCV del día.', de: 'In Bolívares zum BCV-Tageskurs.' },
  },
  {
    id: 'zelle', name: 'Zelle',
    details: 'pagos@example.com (Nova Choroni Demo)',
    note: { en: 'In US$.', es: 'En US$.', de: 'In US$.' },
  },
  {
    id: 'paypal', name: 'PayPal',
    details: 'paypal@example.com',
    note: { en: 'In US$.', es: 'En US$.', de: 'In US$.' },
  },
  {
    id: 'sepa', name: 'Banküberweisung (Deutschland)',
    details: 'Kontoinhaber: Max Mustermann · IBAN: DE02 1203 0000 0000 2020 51 · BIC: BYLADEM1001',
    note: { en: 'In EUR at the current exchange rate.', es: 'En EUR al cambio del día.', de: 'In EUR zum aktuellen Wechselkurs.' },
  },
];

export type SeasonRange = { from: string; to: string; season: 'high' | 'closed' };

/** Date ranges (inclusive) from seasons.csv. "high" = high-season price, "closed" = no online booking. */
export const seasonRanges: SeasonRange[] = (
  parse(seasonsCsv, { columns: true, skip_empty_lines: true, trim: true }) as Record<string, string>[]
).map((r, i) => {
  if (!/^\d{4}-\d\d-\d\d$/.test(r.from) || !/^\d{4}-\d\d-\d\d$/.test(r.to)) throw new Error(`seasons.csv line ${i + 2}: dates must be YYYY-MM-DD`);
  if (r.season !== 'high' && r.season !== 'closed') throw new Error(`seasons.csv line ${i + 2}: season must be "high" or "closed"`);
  return { from: r.from, to: r.to, season: r.season };
});
