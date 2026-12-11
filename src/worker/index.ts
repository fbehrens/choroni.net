// Worker entry: booking API + static site (Astro build in ./dist via the ASSETS binding).
import { adminEmail, type AuthEnv } from './auth';
import { groupCode, guestMail, send, type Mail } from './email';
import {
  closedNights, deposit, freeRooms, langs, newCode, price, rangeError,
  type Booking, type BookingData, type Lang, type Room,
} from './logic';

type Env = AuthEnv & {
  ASSETS: Fetcher;
  DB: D1Database;
  EMAIL?: SendEmail;
  MAIL_MODE?: string;        // "stub" = don't send; return emails in the API response (shown as popup)
  MAIL_FROM?: string;        // sender, on a domain onboarded to Cloudflare Email Sending
  MAIL_REPLY_TO?: string;
  RECEPTION_EMAIL?: string;  // gets a copy of every new request
  TURNSTILE_SECRET?: string;
};

class HttpError extends Error {
  constructor(public status: number, message: string, public extra: Record<string, unknown> = {}) { super(message); }
}
const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

let dataCache: BookingData | undefined;
async function loadData(env: Env): Promise<BookingData> {
  if (dataCache) return dataCache;
  const res = await env.ASSETS.fetch(new Request('https://assets.local/booking-data.json'));
  if (!res.ok) throw new Error('booking-data.json missing – run astro build');
  dataCache = await res.json<BookingData>();
  return dataCache;
}

const roomById = (data: BookingData, id: unknown): Room => {
  const r = data.rooms.find((x) => x.id === id);
  if (!r) throw new HttpError(400, 'unknown room');
  return r;
};

async function confirmedOverlapping(env: Env, checkIn: string, checkOut: string, exceptCode = '') {
  const { results } = await env.DB.prepare(
    `SELECT room, rooms, check_in, check_out FROM bookings
     WHERE status = 'confirmed' AND check_in < ?2 AND check_out > ?1 AND code != ?3`,
  ).bind(checkIn, checkOut, exceptCode).all<Pick<Booking, 'room' | 'rooms' | 'check_in' | 'check_out'>>();
  return results;
}

async function getBooking(env: Env, code: string): Promise<Booking> {
  const b = await env.DB.prepare('SELECT * FROM bookings WHERE code = ?').bind(code).first<Booking>();
  if (!b) throw new HttpError(404, 'booking not found');
  return b;
}

/** Sends mails in the background, or – in stub mode – returns them for the response. */
function deliver(env: Env, ctx: ExecutionContext, mails: Mail[]): { mails?: Mail[] } {
  mails = mails.filter((m) => m.to);
  if (env.MAIL_MODE === 'stub') return { mails };
  ctx.waitUntil(Promise.all(mails.map((m) => send(env, m))));
  return {};
}

const str = (v: unknown, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const int = (v: unknown, def: number) => (Number.isInteger(Number(v)) && v !== '' && v != null ? Number(v) : def);
const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);

// ---------- public ----------

async function availability(env: Env, url: URL) {
  const from = url.searchParams.get('from'), to = url.searchParams.get('to');
  const lang = (langs.includes(url.searchParams.get('lang') as Lang) ? url.searchParams.get('lang') : 'en') as Lang;
  const err = rangeError(from, to);
  if (err) throw new HttpError(400, err);
  const data = await loadData(env);
  const closed = closedNights(data, from!, to!);
  const booked = await confirmedOverlapping(env, from!, to!);
  const rooms = data.rooms.map((r) => {
    const total = price(data, r, from!, to!);
    return {
      id: r.id, house: r.house, guests: r.guests, label: r.label[lang], qty: r.qty,
      free: closed.length || total == null ? 0 : freeRooms(r, booked, from!, to!),
      total, deposit: total == null ? null : deposit(data, total),
    };
  });
  return { from, to, closed, depositPercent: data.depositPercent, rooms };
}

async function verifyTurnstile(env: Env, token: string, ip: string | null) {
  if (!env.TURNSTILE_SECRET) return;
  const body = new FormData();
  body.append('secret', env.TURNSTILE_SECRET);
  body.append('response', token);
  if (ip) body.append('remoteip', ip);
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
  const out = await res.json<{ success: boolean }>();
  if (!out.success) throw new HttpError(400, 'captcha failed');
}

async function insert(env: Env, b: Omit<Booking, 'code' | 'created_at' | 'updated_at'>): Promise<Booking> {
  for (let i = 0; i < 5; i++) {
    const code = newCode();
    try {
      await env.DB.prepare(
        `INSERT INTO bookings (code, room, rooms, check_in, check_out, name, email, phone, lang, total, deposit, status, note, updated_by)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      ).bind(code, b.room, b.rooms, b.check_in, b.check_out, b.name, b.email, b.phone, b.lang, b.total, b.deposit, b.status, b.note, b.updated_by).run();
      return getBooking(env, code);
    } catch (e) {
      if (!String(e).includes('UNIQUE')) throw e;
    }
  }
  throw new Error('could not generate a unique code');
}

/** Inserts several bookings atomically; with more than one they share a base code (ABC123-1, ABC123-2, …). */
async function insertGroup(env: Env, items: Omit<Booking, 'code' | 'created_at' | 'updated_at'>[]): Promise<Booking[]> {
  if (items.length === 1) return [await insert(env, items[0])];
  for (let i = 0; i < 5; i++) {
    const base = newCode();
    const codes = items.map((_, n) => `${base}-${n + 1}`);
    try {
      await env.DB.batch(items.map((b, n) => env.DB.prepare(
        `INSERT INTO bookings (code, room, rooms, check_in, check_out, name, email, phone, lang, total, deposit, status, note, updated_by)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      ).bind(codes[n], b.room, b.rooms, b.check_in, b.check_out, b.name, b.email, b.phone, b.lang, b.total, b.deposit, b.status, b.note, b.updated_by)));
      return Promise.all(codes.map((c) => getBooking(env, c)));
    } catch (e) {
      if (!String(e).includes('UNIQUE')) throw e;
    }
  }
  throw new Error('could not generate a unique code');
}

async function requestBooking(env: Env, req: Request, ctx: ExecutionContext) {
  const body = await req.json<Record<string, unknown>>().catch(() => ({}) as Record<string, unknown>);
  const { from, to } = body;
  const err = rangeError(from, to);
  if (err) throw new HttpError(400, err);
  const checkIn = from as string, checkOut = to as string;
  const name = str(body.name, 100), email = str(body.email, 200).toLowerCase(), phone = str(body.phone, 40);
  const lang = (langs.includes(body.lang as Lang) ? body.lang : 'en') as Lang;
  if (!name) throw new HttpError(400, 'name required');
  if (!isEmail(email)) throw new HttpError(400, 'invalid email');
  if (!phone) throw new HttpError(400, 'phone required');
  // items: [{ room, rooms }]; legacy single { room, rooms } still accepted.
  const raw = Array.isArray(body.items) ? body.items as Record<string, unknown>[] : [{ room: body.room, rooms: body.rooms }];
  if (!raw.length || raw.length > 20) throw new HttpError(400, 'no rooms selected');
  await verifyTurnstile(env, str(body.turnstile, 4096), req.headers.get('CF-Connecting-IP'));

  const data = await loadData(env);
  if (closedNights(data, checkIn, checkOut).length) throw new HttpError(409, 'closed');
  const booked = await confirmedOverlapping(env, checkIn, checkOut);
  const seen = new Set<string>();
  const items = raw.map((it) => {
    const room = roomById(data, it?.room);
    if (seen.has(room.id)) throw new HttpError(400, 'duplicate room');
    seen.add(room.id);
    const rooms = int(it?.rooms, 1);
    const total = price(data, room, checkIn, checkOut, rooms);
    if (total == null) throw new HttpError(409, 'not bookable');
    if (rooms < 1 || rooms > freeRooms(room, booked, checkIn, checkOut)) throw new HttpError(409, 'not available');
    return {
      room: room.id, rooms, check_in: checkIn, check_out: checkOut, name, email, phone, lang,
      total, deposit: deposit(data, total), status: 'requested' as const, note: '', updated_by: 'guest',
    };
  });

  const bs = await insertGroup(env, items);
  const mail = guestMail('requested', bs, data);
  const code = groupCode(bs);
  const out = deliver(env, ctx, [mail, { ...mail, to: env.RECEPTION_EMAIL ?? '', subject: `[Nueva solicitud] ${code} ${name}` }]);
  const total = bs.reduce((s, b) => s + b.total, 0), dep = bs.reduce((s, b) => s + b.deposit, 0);
  return { code, total, deposit: dep, depositPercent: data.depositPercent, holdHours: data.holdHours, ...out };
}

// ---------- admin ----------

async function listBookings(env: Env, url: URL) {
  const status = url.searchParams.get('status') || 'confirmed';
  const from = url.searchParams.get('from') || '0000-00-00';
  const q = `%${(url.searchParams.get('q') || '').trim()}%`;
  const order = status === 'requested' ? 'created_at DESC' : 'check_in ASC';
  const { results } = await env.DB.prepare(
    `SELECT * FROM bookings WHERE status = ?1 AND check_out >= ?2
       AND (code LIKE ?3 OR name LIKE ?3 OR email LIKE ?3 OR phone LIKE ?3)
     ORDER BY ${order} LIMIT 500`,
  ).bind(status, from, q).all<Booking>();
  return results;
}

/** Validates and normalises admin input for create/update. */
async function adminFields(env: Env, body: Record<string, unknown>, base?: Booking) {
  const data = await loadData(env);
  const merged = { ...base, ...body } as Record<string, unknown>;
  const err = rangeError(merged.check_in, merged.check_out, { allowPast: true });
  if (err) throw new HttpError(400, err);
  const room = roomById(data, merged.room);
  const rooms = int(merged.rooms, 1);
  if (rooms < 1 || rooms > room.qty) throw new HttpError(400, `rooms must be 1–${room.qty}`);
  const name = str(merged.name, 100);
  if (!name) throw new HttpError(400, 'name required');
  const email = str(merged.email, 200).toLowerCase();
  if (email && !isEmail(email)) throw new HttpError(400, 'invalid email');
  const checkIn = merged.check_in as string, checkOut = merged.check_out as string;
  // Price: explicit value wins; otherwise recalculate when dates/room changed (or on create).
  const changed = !base || base.room !== room.id || base.rooms !== rooms || base.check_in !== checkIn || base.check_out !== checkOut;
  const calc = price(data, room, checkIn, checkOut, rooms);
  const total = body.total !== undefined && body.total !== '' ? int(body.total, 0) : changed ? (calc ?? 0) : base!.total;
  const dep = body.deposit !== undefined && body.deposit !== '' ? int(body.deposit, 0) : base ? base.deposit : deposit(data, total);
  return {
    data, room, rooms, check_in: checkIn, check_out: checkOut, name, email,
    phone: str(merged.phone, 40), lang: (langs.includes(merged.lang as Lang) ? merged.lang : 'es') as Lang,
    note: str(merged.note, 1000), total, deposit: dep,
  };
}

async function assertFree(env: Env, room: Room, rooms: number, checkIn: string, checkOut: string, exceptCode: string, force: unknown) {
  if (force) return;
  const free = freeRooms(room, await confirmedOverlapping(env, checkIn, checkOut, exceptCode), checkIn, checkOut);
  if (rooms > free) throw new HttpError(409, `Solo quedan ${free} libre(s) de este tipo en estas fechas`, { free, canForce: true });
}

async function admin(env: Env, req: Request, url: URL, who: string, ctx: ExecutionContext) {
  const path = url.pathname.replace(/^\/api\/admin/, '');
  const body = req.method === 'GET' ? {} : await req.json<Record<string, unknown>>().catch(() => ({}) as Record<string, unknown>);

  if (path === '/me') return { email: who };
  if (path === '/bookings' && req.method === 'GET') return listBookings(env, url);
  if (path === '/bookings' && req.method === 'POST') {
    const f = await adminFields(env, body);
    await assertFree(env, f.room, f.rooms, f.check_in, f.check_out, '', body.force);
    const b = await insert(env, {
      room: f.room.id, rooms: f.rooms, check_in: f.check_in, check_out: f.check_out, name: f.name, email: f.email,
      phone: f.phone, lang: f.lang, total: f.total, deposit: f.deposit, status: 'confirmed', note: f.note, updated_by: who,
    });
    return { ...b, ...deliver(env, ctx, body.notify ? [guestMail('confirmed', b, f.data)] : []) };
  }

  const m = path.match(/^\/bookings\/([A-Z0-9-]+)(\/confirm|\/cancel)?$/);
  if (!m) throw new HttpError(404, 'not found');
  const b = await getBooking(env, m[1]);

  if (m[2] === '/confirm' && req.method === 'POST') {
    if (b.status === 'confirmed') throw new HttpError(409, 'ya está confirmada');
    const data = await loadData(env);
    await assertFree(env, roomById(data, b.room), b.rooms, b.check_in, b.check_out, b.code, body.force);
    const note = [b.note, str(body.note, 500)].filter(Boolean).join(' · ');
    await env.DB.prepare(`UPDATE bookings SET status='confirmed', note=?, updated_at=datetime('now'), updated_by=? WHERE code=?`)
      .bind(note, who, b.code).run();
    const nb = await getBooking(env, b.code);
    return { ...nb, ...deliver(env, ctx, [guestMail('confirmed', nb, data)]) };
  }
  if (m[2] === '/cancel' && req.method === 'POST') {
    await env.DB.prepare(`UPDATE bookings SET status='cancelled', updated_at=datetime('now'), updated_by=? WHERE code=?`).bind(who, b.code).run();
    return getBooking(env, b.code);
  }
  if (!m[2] && req.method === 'PATCH') {
    const f = await adminFields(env, body, b);
    if (b.status === 'confirmed') await assertFree(env, f.room, f.rooms, f.check_in, f.check_out, b.code, body.force);
    await env.DB.prepare(
      `UPDATE bookings SET room=?, rooms=?, check_in=?, check_out=?, name=?, email=?, phone=?, lang=?, total=?, deposit=?, note=?,
         updated_at=datetime('now'), updated_by=? WHERE code=?`,
    ).bind(f.room.id, f.rooms, f.check_in, f.check_out, f.name, f.email, f.phone, f.lang, f.total, f.deposit, f.note, who, b.code).run();
    return getBooking(env, b.code);
  }
  if (!m[2] && req.method === 'GET') return b;
  throw new HttpError(405, 'method not allowed');
}

// ---------- entry ----------

export default {
  async fetch(req, env, ctx): Promise<Response> {
    const url = new URL(req.url);
    try {
      if (url.pathname === '/api/availability' && req.method === 'GET') return json(await availability(env, url));
      if (url.pathname === '/api/bookings' && req.method === 'POST') return json(await requestBooking(env, req, ctx), 201);
      if (url.pathname.startsWith('/api/admin/')) {
        const who = await adminEmail(req, env);
        if (!who) throw new HttpError(401, 'login required');
        return json(await admin(env, req, url, who, ctx));
      }
      if (url.pathname.startsWith('/api/')) throw new HttpError(404, 'not found');
      return env.ASSETS.fetch(req);
    } catch (e) {
      if (e instanceof HttpError) return json({ error: e.message, ...e.extra }, e.status);
      console.error(e);
      return json({ error: 'internal error' }, 500);
    }
  },

  /** Hourly: expire unpaid requests and tell the guest. */
  async scheduled(_event, env) {
    const data = await loadData(env);
    const { results } = await env.DB.prepare(
      `UPDATE bookings SET status='expired', updated_at=datetime('now'), updated_by='cron'
       WHERE status='requested' AND created_at < datetime('now', ?) RETURNING *`,
    ).bind(`-${data.holdHours} hours`).all<Booking>();
    const groups = new Map<string, Booking[]>();
    for (const b of results) groups.set(b.code.split('-')[0], [...(groups.get(b.code.split('-')[0]) ?? []), b]);
    for (const bs of groups.values()) {
      const mail = guestMail('expired', bs, data);
      if (env.MAIL_MODE === 'stub') console.log(`[mail stub] to=${mail.to} subject=${mail.subject}`);
      else await send(env, mail);
    }
  },
} satisfies ExportedHandler<Env>;
