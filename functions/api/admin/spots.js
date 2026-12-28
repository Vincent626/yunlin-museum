import { json, verifySession, isAdminLineId } from '../_lib/auth.js';

const KIND_SYMBOLS = {
  transit: '站',
  quest: '！',
  shop: '？'
};

function cleanStr(str, maxLen) {
  const cleaned = String(str || '')
    .replace(/[\uE000-\uF8FF\uFFFD\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .trim();
  return [...cleaned].slice(0, maxLen).join('');
}

async function requireAdmin(request, env) {
  const session = await verifySession(request, env.SESSION_SECRET);
  if (!session || !isAdminLineId(session.sub, env)) {
    return null;
  }
  return session;
}

export async function onRequestGet({ request, env }) {
  const admin = await requireAdmin(request, env);
  if (!admin) {
    return json({ error: 'forbidden' }, 403);
  }

  const [appsRes, mapRes] = await Promise.all([
    env.DB.prepare(
      `SELECT id, town_id, name, address, hours, perk, description, contact, civic_tag, lat, lng, status, created_at, updated_at
       FROM spot_applications
       ORDER BY CASE status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END, created_at DESC`
    ).all(),
    env.DB.prepare(
      `SELECT id, town_id, kind, symbol, name, description, walk, hours, perk, address, lat, lng, is_hidden, updated_at
       FROM map_spots
       ORDER BY updated_at DESC`
    ).all()
  ]);

  return json({
    applications: appsRes?.results || [],
    mapSpots: mapRes?.results || []
  });
}

async function handleMapSpotAction(body, env) {
  const action = String(body.action || '');
  const now = Date.now();

  if (action === 'delete') {
    const id = cleanStr(body.id, 80);
    if (!id) return json({ error: 'invalid_id' }, 400);
    await env.DB.prepare('DELETE FROM map_spots WHERE id = ?').bind(id).run();
    return json({ ok: true, id });
  }

  if (action !== 'upsert') {
    return json({ error: 'invalid_action' }, 400);
  }

  const id = cleanStr(body.id, 80) || `custom-${now}`;
  const townId = cleanStr(body.townId, 24);
  const kind = KIND_SYMBOLS[body.kind] ? body.kind : 'shop';
  const symbol = KIND_SYMBOLS[kind];
  const name = cleanStr(body.name, 60);
  const description = cleanStr(body.description, 200);
  const walk = cleanStr(body.walk, 40);
  const hours = cleanStr(body.hours, 40);
  const perk = cleanStr(body.perk, 80);
  const address = cleanStr(body.address, 100);
  const lat = Number(body.lat);
  const lng = Number(body.lng);
  const isHidden = body.isHidden ? 1 : 0;

  if (!townId || !name || !Number.isFinite(lat) || !Number.isFinite(lng)) {
    return json({ error: 'missing_required_fields' }, 400);
  }

  await env.DB.prepare(
    `INSERT INTO map_spots
      (id, town_id, kind, symbol, name, description, walk, hours, perk, address, lat, lng, is_hidden, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
      town_id = excluded.town_id,
      kind = excluded.kind,
      symbol = excluded.symbol,
      name = excluded.name,
      description = excluded.description,
      walk = excluded.walk,
      hours = excluded.hours,
      perk = excluded.perk,
      address = excluded.address,
      lat = excluded.lat,
      lng = excluded.lng,
      is_hidden = excluded.is_hidden,
      updated_at = excluded.updated_at`
  )
    .bind(id, townId, kind, symbol, name, description, walk, hours, perk, address, lat, lng, isHidden, now)
    .run();

  return json({ ok: true, id });
}

export async function onRequestPost({ request, env }) {
  const admin = await requireAdmin(request, env);
  if (!admin) {
    return json({ error: 'forbidden' }, 403);
  }

  const body = await request.json().catch(() => ({}));
  if (body.scope === 'map_spot') {
    return handleMapSpotAction(body, env);
  }

  const id = Number(body.id);
  const action = String(body.action || '');
  if (!Number.isInteger(id) || id <= 0) {
    return json({ error: 'invalid_id' }, 400);
  }

  if (action === 'delete') {
    await env.DB.prepare('DELETE FROM spot_applications WHERE id = ?').bind(id).run();
    return json({ ok: true });
  }

  if (!['approve', 'reject', 'pending'].includes(action)) {
    return json({ error: 'invalid_action' }, 400);
  }

  const status = action === 'approve' ? 'approved' : action === 'reject' ? 'rejected' : 'pending';
  const rawLat = body.lat !== '' && body.lat != null ? Number(body.lat) : null;
  const rawLng = body.lng !== '' && body.lng != null ? Number(body.lng) : null;
  const lat = Number.isFinite(rawLat) ? rawLat : null;
  const lng = Number.isFinite(rawLng) ? rawLng : null;

  if (status === 'approved' && (lat == null || lng == null)) {
    return json({ error: 'coords_required' }, 400);
  }

  const now = Date.now();
  await env.DB.prepare(
    `UPDATE spot_applications
     SET status = ?,
         lat = COALESCE(?, lat),
         lng = COALESCE(?, lng),
         civic_tag = COALESCE(?, civic_tag),
         updated_at = ?
     WHERE id = ?`
  )
    .bind(
      status,
      lat,
      lng,
      typeof body.civicTag === 'boolean' ? (body.civicTag ? 1 : 0) : null,
      now,
      id
    )
    .run();

  return json({ ok: true, id, status });
}
