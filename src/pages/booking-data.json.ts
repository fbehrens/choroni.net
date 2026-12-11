// Static JSON consumed by the Worker (prices, seasons, payment methods) and the admin pages.
import { prices } from '../data/prices';
import { depositPercent, holdHours, paymentMethods, seasonRanges } from '../data/booking';

export function GET() {
  const rooms = prices
    .filter((p) => p.type === 'room' && p.qty)
    .map((p) => ({ id: p.id, house: p.house, qty: p.qty, guests: p.guests, label: p.label, regular: p.price.regular, high: p.price.high }));
  return new Response(JSON.stringify({ rooms, seasons: seasonRanges, depositPercent, holdHours, paymentMethods }));
}
