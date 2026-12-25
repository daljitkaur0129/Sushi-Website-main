// Postgres. Online it uses DATABASE_URL; server/dev.js plugs in a local one.
let query, ready
export function useDatabase(q) { query = q; ready = undefined }
// every table starts with sushi_, so one database can serve more than one project
const schema = [
  `create table if not exists sushi_bookings (id uuid primary key default gen_random_uuid(), code text unique not null, day date not null, time text not null, table_id int not null, people int not null, name text not null, phone text not null, plates jsonb not null default '[]', status text not null default 'booked', created timestamptz not null default now())`,
  `create unique index if not exists sushi_one_party on sushi_bookings (day, time, table_id) where status <> 'cancelled'`,
  `create table if not exists sushi_attempts (key text not null, at timestamptz not null default now())`,
  `create table if not exists sushi_admins (token text primary key, pass text not null, expires timestamptz not null)`,
]
async function open() {
  if (!query) {
    // Vercel can add a prefix to the name, e.g. SUSHI_DATABASE_URL
    const env = process.env, find = (end) => env[Object.keys(env).find((k) => k.endsWith('_' + end) && /^postgres(ql)?:/.test(env[k]))]
    const url = env.DATABASE_URL || env.POSTGRES_URL || find('DATABASE_URL') || find('POSTGRES_URL')
    if (!url) throw Object.assign(new Error('No database is connected'), { status: 503 })
    const { default: pg } = await import('pg'), pool = new pg.Pool({ connectionString: url, max: 3 })
    pool.on('error', (e) => console.error('database', e.message)); query = (t, v) => pool.query(t, v)
  }
  for (const s of schema) await query(s).catch((e) => { if (!['23505', '42P07'].includes(e.code)) throw e })
}
export async function sql(text, values = []) { ready ??= open().catch((e) => { ready = undefined; throw e }); await ready; return (await query(text, values)).rows }
