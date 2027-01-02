import { json } from './_lib/auth.js';
import { rateLimited } from './_lib/rateLimit.js';

export async function onRequestGet({ env }) {
  try {
    const { results } = await env.DB.prepare(
      'SELECT id, text, author, town, likes, pos_x, pos_y, tilt, created_at FROM blessings ORDER BY created_at DESC, id DESC LIMIT 40'
    ).all();
    return json({ blessings: results || [] });
  } catch {
    return json({ blessings: [] });
  }
}

function cleanInput(str, maxLen) {
  const cleaned = String(str || '')
    .replace(/[\uE000-\uF8FF\uFFFD\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .trim();
  return [...cleaned].slice(0, maxLen).join('');
}

export async function onRequestPost({ request, env }) {
  const body = await request.json().catch(() => ({}));
  const action = body.action || 'add';

  if (action === 'like') {
    const id = Number(body.id);
    if (!Number.isInteger(id) || id <= 0) {
      return json({ error: 'invalid_id' }, 400);
    }
    const limited = await rateLimited('like', request, env);
    if (limited) return limited;
    await env.DB.prepare('UPDATE blessings SET likes = likes + 1 WHERE id = ?').bind(id).run();
    const updated = await env.DB.prepare('SELECT id, likes FROM blessings WHERE id = ?').bind(id).first();
    if (!updated) return json({ error: 'not_found' }, 404);
    return json({ ok: true, id: updated.id, likes: updated.likes });
  }

  const text = cleanInput(body.text, 48);
  if (!text) {
    return json({ error: 'empty_text' }, 400);
  }
  const limited = await rateLimited('blessing', request, env);
  if (limited) return limited;

  const author = cleanInput(body.author || '雲林旅人', 16) || '雲林旅人';
  const town = cleanInput(body.town, 12);
  const rawX = Number(body.posX);
  const rawY = Number(body.posY);
  const rawTilt = Number(body.tilt);
  const posX = Number.isFinite(rawX) ? Math.max(6, Math.min(92, rawX)) : -1;
  const posY = Number.isFinite(rawY) ? Math.max(10, Math.min(84, rawY)) : -1;
  const tilt = Number.isFinite(rawTilt) ? Math.max(-8, Math.min(8, rawTilt)) : 0;
  const now = Date.now();

  const res = await env.DB.prepare(
    'INSERT INTO blessings (text, author, town, likes, pos_x, pos_y, tilt, created_at) VALUES (?, ?, ?, 1, ?, ?, ?, ?)'
  )
    .bind(text, author, town, posX, posY, tilt, now)
    .run();

  const id = res?.meta?.last_row_id || now;
  return json({
    ok: true,
    item: {
      id,
      text,
      author,
      town,
      likes: 1,
      pos_x: posX,
      pos_y: posY,
      tilt,
      created_at: now
    }
  });
}
