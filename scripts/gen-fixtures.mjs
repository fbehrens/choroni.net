// Generates fixtures/bookings.sql: fake confirmed bookings (~60 % of room-nights) from today until end of year,
// plus a few pending requests. Re-running replaces earlier fixtures (updated_by = 'fixture').
// Usage: npm run build && node scripts/gen-fixtures.mjs [from] [to-exclusive] [occupancy]
import { readFileSync, writeFileSync } from 'node:fs';

const data = JSON.parse(readFileSync(new URL('../dist/booking-data.json', import.meta.url)));
const FROM = process.argv[2] ?? new Date(Date.now() - 4 * 3600e3).toISOString().slice(0, 10);
const END = process.argv[3] ?? `${Number(FROM.slice(0, 4)) + 1}-01-01`; // check-out exclusive
const TARGET = Number(process.argv[4] ?? 0.6);

// seeded PRNG (mulberry32) → reproducible output
let seed = 20261211;
const rnd = () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = (a) => a[Math.floor(rnd() * a.length)];
const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));

const DAY = 864e5;
const add = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * DAY).toISOString().slice(0, 10);
const diff = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / DAY);
const totalNights = diff(FROM, END);

const first = {
  es: ['María', 'José', 'Luis', 'Ana', 'Carlos', 'Gabriela', 'Andrés', 'Valentina', 'Daniel', 'Mariana', 'Alejandro', 'Daniela', 'Jesús', 'Andrea', 'Miguel', 'Carolina', 'Rafael', 'Isabel', 'Fernando', 'Paola'],
  de: ['Anna', 'Lukas', 'Sophie', 'Jonas', 'Laura', 'Felix', 'Julia', 'Maximilian', 'Lena', 'Paul', 'Hannah', 'Tobias', 'Katharina', 'Stefan', 'Claudia'],
  en: ['Emily', 'James', 'Olivia', 'Michael', 'Sarah', 'David', 'Emma', 'Daniel', 'Grace', 'Thomas', 'Chloe', 'Ryan'],
};
const last = {
  es: ['González', 'Rodríguez', 'Pérez', 'Hernández', 'García', 'Martínez', 'López', 'Sánchez', 'Ramírez', 'Díaz', 'Torres', 'Rojas', 'Mendoza', 'Silva', 'Castillo', 'Morales', 'Briceño', 'Uzcátegui'],
  de: ['Müller', 'Schmidt', 'Schneider', 'Fischer', 'Weber', 'Meyer', 'Wagner', 'Becker', 'Hoffmann', 'Koch', 'Richter', 'Wolf', 'Neumann'],
  en: ['Smith', 'Johnson', 'Brown', 'Taylor', 'Wilson', 'Davies', 'Clark', 'Walker', 'Hall', 'Young', 'King'],
};
const ascii = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ü/g, 'ue').toLowerCase();
function guest() {
  const lang = rnd() < 0.7 ? 'es' : rnd() < 0.6 ? 'de' : 'en';
  const f = pick(first[lang]), l = pick(last[lang]);
  const email = `${ascii(f)}.${ascii(l)}${rnd() < 0.4 ? int(1, 99) : ''}@${pick(['example.com', 'example.net', 'example.org'])}`;
  const phone = lang === 'es' ? `+58 4${pick(['12', '14', '16', '24'])} ${int(100, 999)} ${int(1000, 9999)}` : rnd() < 0.5 ? `+49 1${int(50, 79)} ${int(1000000, 9999999)}` : '';
  return { name: `${f} ${l}`, email, phone, lang };
}

const isHigh = (n) => data.seasons.some((s) => s.season === 'high' && s.from <= n && n <= s.to);
const price = (room, a, b) => { let t = 0; for (let n = a; n < b; n = add(n, 1)) t += isHigh(n) ? room.high ?? room.regular : room.regular; return t; };

const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const codes = new Set();
const code = () => { let c; do c = Array.from({ length: 6 }, () => pick(ALPHA)).join(''); while (codes.has(c)); codes.add(c); return c; };

// Fill each physical room's timeline with alternating gaps and stays (mean stay 3 n, mean gap 2 n ≈ 60 %).
const bookings = [];
let booked = 0, capacity = 0;
for (const room of data.rooms) {
  for (let unit = 0; unit < room.qty; unit++) {
    capacity += totalNights;
    let d = add(FROM, rnd() < TARGET ? 0 : int(0, 2)); // most rooms already occupied today
    while (d < END) {
      const len = Math.min(int(1, 5), diff(d, END));
      const out = add(d, len);
      bookings.push({ room, check_in: d, check_out: out });
      booked += len;
      const meanGap = (3 * (1 - TARGET)) / TARGET; // keeps stays:gaps at TARGET
      d = add(out, Math.round(rnd() * 2 * meanGap));
    }
  }
}

// Nudge to the target: drop random bookings while above it.
while (booked / capacity > TARGET + 0.005) {
  const i = Math.floor(rnd() * bookings.length);
  booked -= diff(bookings[i].check_in, bookings[i].check_out);
  bookings.splice(i, 1);
}

const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
const notes = ['', '', '', 'Zelle', 'Pago Móvil', 'PayPal', 'Überweisung', 'llega tarde', 'con mascota', 'aniversario'];
const rows = bookings.map((b) => {
  const g = guest(), total = price(b.room, b.check_in, b.check_out), dep = Math.ceil((total * data.depositPercent) / 100);
  return `(${[code(), b.room.id, 1, b.check_in, b.check_out, g.name, g.email, g.phone, g.lang, total, dep, 'confirmed', pick(notes), `datetime('now','-${int(3, 40)} days')`].map((v, i) => (i === 13 ? v : typeof v === 'number' ? v : q(v))).join(',')},'fixture')`;
});
// A few unpaid requests (created in the last day, so they show on /admin until the 48 h expiry).
for (let i = 0; i < 6; i++) {
  const room = pick(data.rooms), ci = add(FROM, int(1, 15)), co = add(ci, int(2, 4)), g = guest();
  const total = price(room, ci, co);
  rows.push(`(${[code(), room.id, 1, ci, co, g.name, g.email, g.phone, g.lang, total, Math.ceil((total * data.depositPercent) / 100), 'requested', ''].map((v) => (typeof v === 'number' ? v : q(v))).join(',')},datetime('now','-${int(1, 20)} hours'),'fixture')`);
}

const sql = `-- Generated by scripts/gen-fixtures.mjs (${FROM} → ${END}, occupancy ${(booked / capacity * 100).toFixed(1)} %). Fake data.
DELETE FROM bookings WHERE updated_by = 'fixture';
INSERT INTO bookings (code, room, rooms, check_in, check_out, name, email, phone, lang, total, deposit, status, note, created_at, updated_by) VALUES
${rows.join(',\n')};
`;
writeFileSync(new URL('../fixtures/bookings.sql', import.meta.url), sql);
console.log(`${bookings.length} confirmed + 6 requested, ${booked}/${capacity} room-nights = ${(booked / capacity * 100).toFixed(1)} %`);
