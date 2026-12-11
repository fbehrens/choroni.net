// Shared helpers for the admin pages.
export type Booking = {
  code: string; room: string; rooms: number; check_in: string; check_out: string; name: string; email: string; phone: string;
  lang: string; total: number; deposit: number; status: string; note: string; created_at: string; updated_at: string; updated_by: string;
};
export type Room = { id: string; house: string; qty: number; guests: number | null; label: Record<string, string> };

export const esc = (s: unknown) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
export const today = () => new Date(Date.now() - 4 * 3600e3).toISOString().slice(0, 10);
export const nights = (b: Pick<Booking, 'check_in' | 'check_out'>) => Math.round((Date.parse(b.check_out) - Date.parse(b.check_in)) / 864e5);
export const fmtDate = (d: string) => new Date(d + 'T00:00:00Z').toLocaleDateString('es-VE', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

/** Calls the admin API. On 409 with canForce, asks and retries with force=true. */
export async function api<T = any>(method: string, path: string, body?: Record<string, unknown>): Promise<T | null> {
  const res = await fetch(`/api/admin${path}`, {
    method, headers: body ? { 'content-type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({ error: res.statusText }));
  if (res.status === 409 && data.canForce && body && !body.force) {
    return confirm(`${data.error}.\n\n¿Guardar de todos modos (sobreventa)?`) ? api(method, path, { ...body, force: true }) : null;
  }
  if (res.status === 401) { alert('Sesión vencida – recargue la página.'); return null; }
  if (!res.ok) { alert(`Error: ${data.error}`); return null; }
  return data;
}

let roomsCache: Room[] | undefined;
export async function rooms(): Promise<Room[]> {
  roomsCache ??= (await (await fetch('/booking-data.json')).json()).rooms;
  return roomsCache!;
}
export const roomLabel = (all: Room[], b: Pick<Booking, 'room' | 'rooms'>) => {
  const r = all.find((x) => x.id === b.room);
  return `${b.rooms > 1 ? b.rooms + ' × ' : ''}${r ? r.label.es : b.room}`;
};
export const house = (all: Room[], id: string) => ({ hostal: 'Hostal', casanova: 'Casa Nova' })[all.find((x) => x.id === id)?.house ?? ''] ?? '';

export async function showWho() {
  const me = await api<{ email: string }>('GET', '/me');
  if (me) document.getElementById('who')!.textContent = me.email;
}
