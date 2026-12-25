import { createHash, randomBytes, randomInt, timingSafeEqual } from 'node:crypto'
import { sql } from './db.js'
import { DAYS_AHEAD, DISHES, TABLES, TIMES } from '../shared.js'
const fail = (status, message) => { throw Object.assign(new Error(message), { status }) }, sha = (t) => createHash('sha256').update(t).digest('hex')
const need = (v, max, message) => { const t = typeof v === 'string' ? v.trim().slice(0, max) : ''; return t || fail(400, message) }
const phone = (v) => { const p = need(v, 20, 'Enter your phone number.').replace(/[\s()-]/g, ''); return /^\+?\d{10,13}$/.test(p) ? p : fail(400, 'Enter a phone number with at least 10 digits.') }
// The visitor's own calendar day can be a day either side of the server's
const day = (v, back = 1) => { const t = Date.parse(v + 'T00:00:00Z'); if (!/^\d{4}-\d\d-\d\d$/.test(v) || Number.isNaN(t)) fail(400, 'Choose a day.'); const n = (t - Date.now()) / 864e5; return n < -1 - back || n > DAYS_AHEAD + 1 ? fail(400, `Choose a day in the next ${DAYS_AHEAD} days.`) : v }
const who = (req) => req.headers['x-real-ip'] || req.socket?.remoteAddress || 'unknown'
async function limit(name, key, max) { const k = sha(name + ':' + key); await sql(`delete from sushi_attempts where at < now() - interval '15 minutes'`); await sql('insert into sushi_attempts (key) values ($1)', [k]); const [{ n }] = await sql('select count(*)::int as n from sushi_attempts where key = $1', [k]); if (n > max) fail(429, 'Too many tries. Please wait 15 minutes.') }
const secret = () => { const p = process.env.ADMIN_PASSWORD || ''; return p.length >= 12 ? p : fail(503, 'The staff page is off. Add an ADMIN_PASSWORD of at least 12 characters in the server settings.') }
const token = (req) => /(?:^|;\s*)sushi_staff=([a-f0-9]{64})/.exec(req.headers.cookie || '')?.[1]
async function staff(req) { const t = token(req), [a] = t ? await sql('select 1 from sushi_admins where token = $1 and pass = $2 and expires > now()', [sha(t), sha(secret())]) : []; if (!a) fail(401, 'Please sign in first.') }
const cookie = (req, res, v, age) => res.setHeader('Set-Cookie', `sushi_staff=${v}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${age}${process.env.VERCEL ? '; Secure' : ''}`)
const COLS = `id, code, to_char(day, 'YYYY-MM-DD') as day, time, table_id as table, people, name, phone, plates, status`
const routes = {
  'GET health': async () => { await sql('select 1'); return { ok: true } },
  'GET taken': async (req, res, b, q) => ({ taken: (await sql(`select table_id as t, time from sushi_bookings where day = $1 and status <> 'cancelled'`, [day(q.get('day') || '')])).map((r) => `${r.time}/${r.t}`) }),
  'POST book': async (req, res, b) => {
    await limit('book', who(req), 12)
    const t = TABLES.find((x) => x.id === b.table) || fail(400, 'Choose a table.'), d = day(b.day), time = TIMES.includes(b.time) ? b.time : fail(400, 'Choose a time.')
    if (!Number.isInteger(b.people) || b.people < 1 || b.people > t.seats) fail(400, `${t.name} seats up to ${t.seats}.`)
    const name = need(b.name, 40, 'Enter your name.'), tel = phone(b.phone), plates = (Array.isArray(b.plates) ? b.plates : []).filter((p) => DISHES.some((x) => x.id === p)).slice(0, 12)
    const code = Array.from({ length: 6 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[randomInt(31)]).join('')
    try { const [r] = await sql(`insert into sushi_bookings (code, day, time, table_id, people, name, phone, plates) values ($1,$2,$3,$4,$5,$6,$7,$8::text::jsonb) returning ${COLS}`, [code, d, time, t.id, b.people, name, tel, JSON.stringify(plates)]); return { booking: r } } catch (e) { if (e.code === '23505') fail(409, 'Someone just took that table. Please choose another one.'); throw e }
  },
  'POST cancel': async (req, res, b) => { await limit('cancel', who(req), 12); const [r] = await sql(`update sushi_bookings set status = 'cancelled' where code = $1 and phone = $2 and status = 'booked' returning code`, [need(b.code, 6, 'Enter your code.').toUpperCase(), phone(b.phone)]); return r ? { ok: true } : fail(404, 'No booking matches that code and phone number.') },
  'POST staff/login': async (req, res, b) => { await limit('staff', who(req), 8); const p = typeof b.password === 'string' ? b.password : ''; if (!timingSafeEqual(Buffer.from(sha(p)), Buffer.from(sha(secret())))) fail(401, 'That password is not right.'); const t = randomBytes(32).toString('hex'); await sql('delete from sushi_admins where expires < now()'); await sql(`insert into sushi_admins values ($1, $2, now() + interval '12 hours')`, [sha(t), sha(secret())]); cookie(req, res, t, 43200); return { ok: true } },
  'POST staff/logout': async (req, res) => { const t = token(req); if (t) await sql('delete from sushi_admins where token = $1', [sha(t)]); cookie(req, res, '', 0); return { ok: true } },
  'GET staff/day': async (req, res, b, q) => { await staff(req); return { bookings: await sql(`select ${COLS} from sushi_bookings where day = $1 order by time, table_id`, [day(q.get('day') || '', 400)]) } },
  'POST staff/status': async (req, res, b) => { await staff(req); if (!['booked', 'arrived', 'cancelled'].includes(b.status)) fail(400, 'Unknown status.'); if (!/^[0-9a-f-]{36}$/.test(b.id)) fail(400, 'Not found.'); try { const [r] = await sql(`update sushi_bookings set status = $2 where id = $1 returning ${COLS}`, [b.id, b.status]); return r ? { booking: r } : fail(404, 'Not found.') } catch (e) { if (e.code === '23505') fail(409, 'That table has been booked again since.'); throw e } },
}
export default async function handler(req, res) {
  const send = (s, v) => { res.statusCode = s; res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(v)) }
  try {
    const url = new URL(req.url, 'http://x'), path = (url.searchParams.get('path') || url.pathname.replace(/^\/api\/?/, '')).replace(/\/$/, ''), run = routes[`${req.method} ${path}`]
    if (!run) return send(404, { error: 'Not found.' })
    if (req.method === 'POST') { const o = req.headers.origin; if (!/^application\/json/.test(req.headers['content-type'] || '') || (o && new URL(o).host !== (req.headers['x-forwarded-host'] || req.headers.host))) return send(403, { error: 'Not allowed.' }) }
    let b = req.body; if (typeof b === 'string') b = JSON.parse(b || '{}'); send(200, await run(req, res, b && typeof b === 'object' ? b : {}, url.searchParams))
  } catch (e) { if (!e.status) console.error(e); send(e.status || 500, { error: e.status ? e.message : 'Something went wrong. Please try again.' }) }
}
