// Pure booking logic (no I/O): dates, prices, availability.
export type Lang = 'en' | 'es' | 'de';
export const langs: Lang[] = ['en', 'es', 'de'];

export type Room = {
  id: string; house: string; qty: number; guests: number | null;
  label: Record<Lang, string>; regular: number | null; high: number | null;
};
export type PaymentMethod = { id: string; name: string; details: string; note: Record<Lang, string> };
export type BookingData = {
  rooms: Room[];
  seasons: { from: string; to: string; season: 'high' | 'closed' }[];
  depositPercent: number;
  holdHours: number;
  paymentMethods: PaymentMethod[];
};

export type Booking = {
  code: string; room: string; rooms: number; check_in: string; check_out: string;
  name: string; email: string; phone: string; lang: Lang;
  total: number; deposit: number; status: 'requested' | 'confirmed' | 'cancelled' | 'expired';
  note: string; created_at: string; updated_at: string; updated_by: string;
};

const DAY = 86_400_000;
export const isDate = (s: unknown): s is string =>
  typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && !Number.isNaN(Date.parse(s + 'T00:00:00Z'));
const addDays = (d: string, n: number) => new Date(Date.parse(d + 'T00:00:00Z') + n * DAY).toISOString().slice(0, 10);

/** Today in Venezuela (UTC-4). */
export const today = () => new Date(Date.now() - 4 * 3600_000).toISOString().slice(0, 10);

/** The nights of a stay: check_in … check_out - 1. */
export function nights(checkIn: string, checkOut: string): string[] {
  const out: string[] = [];
  for (let d = checkIn; d < checkOut; d = addDays(d, 1)) out.push(d);
  return out;
}

const seasonOf = (data: BookingData, night: string, s: 'high' | 'closed') =>
  data.seasons.some((r) => r.season === s && r.from <= night && night <= r.to);

/** Nights inside a "closed" range (no online booking). */
export const closedNights = (data: BookingData, checkIn: string, checkOut: string) =>
  nights(checkIn, checkOut).filter((n) => seasonOf(data, n, 'closed'));

/** Total price for `rooms` rooms, or null if a night has no price. */
export function price(data: BookingData, room: Room, checkIn: string, checkOut: string, rooms = 1): number | null {
  let total = 0;
  for (const n of nights(checkIn, checkOut)) {
    const p = seasonOf(data, n, 'high') ? (room.high ?? room.regular) : room.regular;
    if (p == null) return null;
    total += p;
  }
  return total * rooms;
}

export const deposit = (data: BookingData, total: number) => Math.ceil((total * data.depositPercent) / 100);

/** Free rooms of one type for the whole stay = qty minus the busiest night. */
export function freeRooms(room: Room, booked: Pick<Booking, 'room' | 'rooms' | 'check_in' | 'check_out'>[], checkIn: string, checkOut: string): number {
  let busiest = 0;
  for (const n of nights(checkIn, checkOut)) {
    const used = booked.filter((b) => b.room === room.id && b.check_in <= n && n < b.check_out).reduce((s, b) => s + b.rooms, 0);
    busiest = Math.max(busiest, used);
  }
  return Math.max(0, room.qty - busiest);
}

/** Validates a date range; returns an error string or null. */
export function rangeError(checkIn: unknown, checkOut: unknown, { allowPast = false } = {}): string | null {
  if (!isDate(checkIn) || !isDate(checkOut)) return 'invalid dates';
  if (checkOut <= checkIn) return 'check-out must be after check-in';
  if (nights(checkIn, checkOut).length > 60) return 'max. 60 nights';
  if (!allowPast && checkIn < today()) return 'check-in is in the past';
  return null;
}

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O/1/I
export function newCode(len = 6): string {
  const bytes = crypto.getRandomValues(new Uint8Array(len));
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join('');
}
