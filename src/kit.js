import { useEffect, useRef } from 'react'
import { DISHES, TABLES } from '../shared.js'
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
export const iso = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const niceDay = (s) => new Date(s + 'T12:00:00').toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' })
let gl; export const has3D = () => { if (gl === undefined) try { const c = document.createElement('canvas').getContext('webgl2'); gl = !!c; c?.getExtension('WEBGL_lose_context')?.loseContext() } catch { gl = false } return gl }
// Where the page is, read once a frame by the 3D stage
const c01 = (v) => Math.min(1, Math.max(0, v))
export const scroll = { place: 'nigiri', hero: 0, parts: 0, belt: 0, read() {
  const g = (id) => document.getElementById(id)?.getBoundingClientRect(), vh = innerHeight, menu = g('menu'), belt = g('belt'), book = g('book'), parts = g('parts'); if (!menu) return
  const on = (r) => r.top < vh - 1 && r.bottom > 1; this.hero = c01(scrollY / vh); this.parts = c01(-parts.top / (parts.height - vh)); this.belt = c01((vh - belt.top) / (belt.height + vh)); this.place = on(belt) ? 'belt' : on(book) ? 'room' : menu.top > 0 ? 'nigiri' : 'none'
  const d = document.documentElement; if (d.dataset.place !== this.place) d.dataset.place = this.place; const h = g('host'), p = document.querySelector('.panel')?.getBoundingClientRect(), f = document.querySelector('footer')?.getBoundingClientRect(), tone = this.place === 'room' && innerWidth <= 960 && p.top < 76 ? 'hide' : (h.top < 40 && h.bottom > 40) || f?.top < 40 || (this.place === 'nigiri' && this.hero > 0.55) ? 'dark' : ''; if (d.dataset.tone !== tone) d.dataset.tone = tone; if (this.place === 'nigiri') d.style.setProperty('--go', this.hero.toFixed(3))
} }
// Things that drift at their own speed
export function useParallax() { const r = useRef(); useEffect(() => { if (calm) return; let id; const f = () => { r.current?.querySelectorAll('[data-drift]').forEach((n) => { const b = n.parentElement.getBoundingClientRect(); if (b.bottom > -300 && b.top < innerHeight + 300) n.style.translate = `0 ${((b.top + b.height / 2 - innerHeight / 2) * -n.dataset.drift * (innerWidth < 700 ? 0.35 : 1)).toFixed(1)}px` }); id = requestAnimationFrame(f) }; id = requestAnimationFrame(f); return () => cancelAnimationFrame(id) }, []); return r }

/* Talking to the server. With no server or database, bookings are kept in this browser instead */
const KEY = 'sushiman'; let own = []; try { own = JSON.parse(localStorage.getItem(KEY)) || [] } catch {} const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(own)) } catch {} }
const send = async (p, body) => { const r = await fetch('api/' + p, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : undefined), j = await r.json(); if (!r.ok) throw new Error(j.error); return j }
export const live = fetch('api/health').then(async (r) => r.ok && (await r.json()).ok === true).catch(() => false)
const fake = (day) => ['19:30/4', '19:30/1', '18:00/6', '21:00/7', '14:00/2'].filter((_, i) => (new Date(day).getDate() + i) % 3)
const wait = () => new Promise((r) => setTimeout(r, 350)), bad = (m) => { throw new Error(m) }
const local = {
  taken: async (day) => ({ taken: [...fake(day), ...own.filter((b) => b.day === day && b.status !== 'cancelled').map((b) => `${b.time}/${b.table}`)] }),
  book: async (b) => { await wait(); if (!b.name.trim()) bad('Enter your name.'); if (!/^\+?\d{10,13}$/.test(b.phone.replace(/[\s()-]/g, ''))) bad('Enter a phone number with at least 10 digits.'); if ((await local.taken(b.day)).taken.includes(`${b.time}/${b.table}`)) bad('Someone just took that table. Please choose another one.'); const n = { ...b, name: b.name.trim(), id: String(Date.now()), status: 'booked', code: Math.random().toString(36).slice(2, 8).toUpperCase().padEnd(6, 'X') }; own.push(n); keep(); return { booking: n } },
  cancel: async (b) => { await wait(); const f = own.find((x) => x.code === b.code.trim().toUpperCase() && x.phone.replace(/\D/g, '') === b.phone.replace(/\D/g, '') && x.status === 'booked') || bad('No booking matches that code and phone number.'); f.status = 'cancelled'; keep(); return { ok: true } },
  day: async (day) => ({ bookings: [...fake(day).map((s, i) => { const [time, t] = s.split('/'); return { id: 's' + i, day, time, table: +t, people: 2, name: 'Sample guest', phone: '9800000000', plates: DISHES.slice(i, i + 2).map((d) => d.id), status: 'booked', code: 'SAMPLE' } }), ...own.filter((b) => b.day === day)].sort((a, b) => a.time.localeCompare(b.time)) }),
  status: async (b) => { const f = own.find((x) => x.id === b.id); if (!f) bad('Sample bookings can\'t be changed.'); f.status = b.status; keep(); return { booking: f } },
}
const pick = (a, b) => async (...x) => ((await live) ? a(...x) : b(...x))
export const api = { taken: pick((d) => send('taken?day=' + d), local.taken), book: pick((b) => send('book', b), local.book), cancel: pick((b) => send('cancel', b), local.cancel), day: pick((d) => send('staff/day?day=' + d), local.day), status: pick((b) => send('staff/status', b), local.status), login: (password) => send('staff/login', { password }), logout: () => send('staff/logout', {}) }
export const tableOf = (id) => TABLES.find((t) => t.id === id)
export function calendar(b) { const s = b.day.replaceAll('-', '') + 'T' + b.time.replace(':', '') + '00', e = b.day.replaceAll('-', '') + 'T' + String(+b.time.slice(0, 2) + 1).padStart(2, '0') + b.time.slice(3) + '00', t = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Sushiman//EN', 'BEGIN:VEVENT', `UID:${b.code}@sushiman`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART:${s}`, `DTEND:${e}`, `SUMMARY:Sushiman, ${tableOf(b.table).name}`, `DESCRIPTION:Booking code ${b.code}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n'), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/calendar' })); a.download = 'sushiman.ics'; a.click() }
