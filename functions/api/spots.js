import { corsHeaders, corsPreflight, json } from './_lib/auth.js';
import { rateLimited } from './_lib/rateLimit.js';

const SPOTS_CORS = corsHeaders('GET, POST, OPTIONS');

export function onRequestOptions() {
  return corsPreflight('GET, POST, OPTIONS');
}

function cleanStr(str, maxLen) {
  const cleaned = String(str || '')
    .replace(/[\uE000-\uF8FF\uFFFD\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .trim();
  return [...cleaned].slice(0, maxLen).join('');
}

export async function onRequestGet({ env }) {
  try {
    const [appsRes, mapRes] = await Promise.all([
      env.DB.prepare(
        "SELECT id, town_id, name, address, hours, perk, description, civic_tag, lat, lng FROM spot_applications WHERE status = 'approved' AND lat IS NOT NULL AND lng IS NOT NULL ORDER BY updated_at DESC"
      ).all(),
      env.DB.prepare(
        'SELECT id, town_id, kind, symbol, name, description, walk, hours, perk, address, lat, lng, is_hidden, updated_at FROM map_spots ORDER BY updated_at DESC'
      ).all()
    ]);
    return json(
      {
        spots: appsRes?.results || [],
        mapSpots: mapRes?.results || []
      },
      200,
      SPOTS_CORS
    );
  } catch {
    return json({ spots: [], mapSpots: [] }, 200, SPOTS_CORS);
  }
}

export async function onRequestPost({ request, env }) {
  const body = await request.json().catch(() => ({}));
  const townId = cleanStr(body.townId, 24);
  const name = cleanStr(body.name, 40);
  const address = cleanStr(body.address, 100);
  const hours = cleanStr(body.hours, 40);
  const perk = cleanStr(body.perk, 80);
  const description = cleanStr(body.description, 120);
  const contact = cleanStr(body.contact, 60);
  const civicTag = body.civicTag ? 1 : 0;

  if (!townId || !name || !address) {
    return json({ error: 'missing_required_fields' }, 400, SPOTS_CORS);
  }

  const limited = await rateLimited('spot', request, env, SPOTS_CORS);
  if (limited) return limited;

  const now = Date.now();
  const res = await env.DB.prepare(
    `INSERT INTO spot_applications
      (town_id, name, address, hours, perk, description, contact, civic_tag, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)`
  )
    .bind(townId, name, address, hours, perk, description, contact, civicTag, now, now)
    .run();

  return json({ ok: true, id: res?.meta?.last_row_id || now }, 200, SPOTS_CORS);
}
