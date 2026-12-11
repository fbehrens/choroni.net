// Reads the price CSVs at build time. Edit src/data/prices.csv to change prices.
import { parse } from 'csv-parse/sync';
import pricesCsv from './prices.csv?raw';
import labelsCsv from './price-labels.csv?raw';
import type { Lang } from '../i18n/ui';

export type Season = 'regular' | 'high' | 'pkg3' | 'pkg4' | 'pkg5';
export const seasons: Season[] = ['regular', 'high', 'pkg3', 'pkg4', 'pkg5'];

export type PriceRow = {
  id: string;
  house: 'hostal' | 'casanova' | 'all';
  type: 'room' | 'extra';
  qty: number | null;
  guests: number | null;
  label: Record<Lang, string>;
  price: Record<Season, number | null>;
};

const num = (v: string) => (v?.trim() === '' || v == null ? null : Number(v.trim()));

const records: Record<string, string>[] = parse(pricesCsv, { columns: true, skip_empty_lines: true, trim: true });

export const prices: PriceRow[] = records.map((r, i) => {
  const row: PriceRow = {
    id: r.id,
    house: r.house as PriceRow['house'],
    type: r.type as PriceRow['type'],
    qty: num(r.qty),
    guests: num(r.guests),
    label: { en: r.en, es: r.es || r.en, de: r.de || r.en },
    price: Object.fromEntries(seasons.map((s) => [s, num(r[s])])) as PriceRow['price'],
  };
  if (!['hostal', 'casanova', 'all'].includes(row.house)) throw new Error(`prices.csv line ${i + 2}: unknown house "${r.house}"`);
  if (!['room', 'extra'].includes(row.type)) throw new Error(`prices.csv line ${i + 2}: unknown type "${r.type}"`);
  for (const s of seasons) {
    const v = row.price[s];
    if (v !== null && Number.isNaN(v)) throw new Error(`prices.csv line ${i + 2}: "${s}" is not a number`);
  }
  return row;
});

const labelRecords: Record<string, string>[] = parse(labelsCsv, { columns: true, skip_empty_lines: true, trim: true });
const labels = Object.fromEntries(labelRecords.map((r) => [r.key, r]));

/** Label text from price-labels.csv; empty string if missing (so a row can be blanked to hide it). */
export const priceLabel = (key: string, lang: Lang): string => labels[key]?.[lang] || labels[key]?.en || '';

export const priceFor = (id: string) => prices.find((p) => p.id === id);
