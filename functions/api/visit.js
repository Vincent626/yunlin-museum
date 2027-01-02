// Daily visit totals per channel. No visitor id, address or page is stored.
import { json, verifySession, isAdminLineId } from './_lib/auth.js';
import { rateLimited } from './_lib/rateLimit.js';
import { VISIT_SOURCES } from '../../src/utils/visitSource.js';

const DAYS = 30;
const CREATE_SQL = `CREATE TABLE IF NOT EXISTS visit_sources (
  visit_date TEXT NOT NULL,
  source TEXT NOT NULL,
  visits INTEGER NOT NULL DEFAULT 0,
  new_visitors INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (visit_date, source)
)`;

const taipeiDate = (ms) => new Date(ms + 8 * 3600_000).toISOString().slice(0, 10);

async function withTable(env, run) {
  try {
    return await run();
  } catch (err) {
    if (!/no such table/i.test(String(err?.message || err))) throw err;
    await env.DB.prepare(CREATE_SQL).run();
    return run();
  }
}

export async function onRequestPost({ request, env }) {
  const body = await request.json().catch(() => null);
  const source = body?.source;
  if (typeof source !== 'string' || !Object.hasOwn(VISIT_SOURCES, source)) return json({ error: 'bad_source' }, 400);
  const limited = await rateLimited('visit', request, env);
  if (limited) return limited;
  await withTable(env, () =>
    env.DB.prepare(
      `INSERT INTO visit_sources (visit_date, source, visits, new_visitors) VALUES (?1, ?2, 1, ?3)
       ON CONFLICT(visit_date, source) DO UPDATE SET visits = visits + 1, new_visitors = new_visitors + ?3`
    )
      .bind(taipeiDate(Date.now()), source, body.isNew === true ? 1 : 0)
      .run()
  );
  return json({ ok: true });
}

export async function onRequestGet({ request, env }) {
  const session = await verifySession(request, env.SESSION_SECRET);
  if (!session || !isAdminLineId(session.sub, env)) return json({ error: 'forbidden' }, 403);
  const since = taipeiDate(Date.now() - (DAYS - 1) * 86400_000);
  const { results } = await withTable(env, () =>
    env.DB.prepare(
      `SELECT visit_date AS date, source, visits, new_visitors AS newVisitors
       FROM visit_sources WHERE visit_date >= ? ORDER BY visit_date DESC, visits DESC`
    )
      .bind(since)
      .all()
  );
  return json({ today: taipeiDate(Date.now()), rows: results || [] });
}
