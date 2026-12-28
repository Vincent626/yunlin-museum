import { json, verifySession, isAdminLineId } from '../_lib/auth.js';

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

  const { results } = await env.DB.prepare(
    `SELECT id, town_id, name, address, hours, perk, description, contact, civic_tag, lat, lng, status, created_at, updated_at
     FROM spot_applications
     ORDER BY CASE status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END, created_at DESC`
  ).all();

  return json({ applications: results || [] });
}

export async function onRequestPost({ request, env }) {
  const admin = await requireAdmin(request, env);
  if (!admin) {
    return json({ error: 'forbidden' }, 403);
  }

  const body = await request.json().catch(() => ({}));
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
