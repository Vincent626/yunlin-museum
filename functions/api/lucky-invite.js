import { json } from './_lib/auth.js';
import { rateLimited } from './_lib/rateLimit.js';

function getTaipeiDate() {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Taipei',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
  return fmt.format(new Date());
}

function cleanId(val) {
  return String(val || '')
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, 48);
}

async function ensureTable(db) {
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS lucky_invites (
        inviter_id TEXT NOT NULL,
        helper_id TEXT NOT NULL,
        draw_date TEXT NOT NULL,
        created_at TEXT NOT NULL,
        PRIMARY KEY (inviter_id, helper_id, draw_date)
      )`
    )
    .run();
}

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const inviterId = cleanId(url.searchParams.get('inviterId'));
  const date = getTaipeiDate();
  if (!inviterId || !env.DB) {
    return json({ ok: true, date, count: 0, bonusDraws: 0 });
  }

  try {
    await ensureTable(env.DB);
    const row = await env.DB.prepare(
      'SELECT COUNT(*) AS cnt FROM lucky_invites WHERE inviter_id = ? AND draw_date = ?'
    )
      .bind(inviterId, date)
      .first();
    const count = Number(row?.cnt || 0);
    return json({ ok: true, date, count, bonusDraws: Math.min(3, count) });
  } catch {
    return json({ ok: true, date, count: 0, bonusDraws: 0 });
  }
}

export async function onRequestPost({ request, env }) {
  const body = await request.json().catch(() => ({}));
  const inviterId = cleanId(body.inviterId);
  const helperId = cleanId(body.helperId);
  const date = getTaipeiDate();

  if (!inviterId || !helperId || inviterId === helperId || !env.DB) {
    return json({ ok: false, counted: false, reason: 'invalid_ids' }, 400);
  }
  const limited = await rateLimited('invite', request, env);
  if (limited) return limited;

  try {
    await ensureTable(env.DB);
    const res = await env.DB.prepare(
      'INSERT OR IGNORE INTO lucky_invites (inviter_id, helper_id, draw_date, created_at) VALUES (?, ?, ?, ?)'
    )
      .bind(inviterId, helperId, date, new Date().toISOString())
      .run();

    const row = await env.DB.prepare(
      'SELECT COUNT(*) AS cnt FROM lucky_invites WHERE inviter_id = ? AND draw_date = ?'
    )
      .bind(inviterId, date)
      .first();
    const count = Number(row?.cnt || 0);

    return json({
      ok: true,
      date,
      counted: Number(res?.meta?.changes || 0) > 0,
      count,
      bonusDraws: Math.min(3, count)
    });
  } catch {
    return json({ ok: false, counted: false }, 500);
  }
}
