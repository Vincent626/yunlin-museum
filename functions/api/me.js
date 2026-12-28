import { json, verifySession, isAdminLineId } from './_lib/auth.js';

function safeParse(str, fallback = {}) {
  try {
    return str ? JSON.parse(str) : fallback;
  } catch {
    return fallback;
  }
}

export async function onRequestGet({ request, env }) {
  const session = await verifySession(request, env.SESSION_SECRET);
  if (!session) {
    return json({ loggedIn: false });
  }

  const row = await env.DB.prepare(
    'SELECT line_id, display_name, picture_url, serial, card_json, realms_json, towns_json, vouchers_json FROM users WHERE line_id = ?'
  )
    .bind(session.sub)
    .first();

  if (!row) {
    return json({ loggedIn: false });
  }

  return json({
    loggedIn: true,
    user: {
      lineId: row.line_id,
      displayName: row.display_name,
      pictureUrl: row.picture_url,
      serial: row.serial,
      isAdmin: isAdminLineId(row.line_id, env),
      card: safeParse(row.card_json, {}),
      realmsDone: safeParse(row.realms_json, {}),
      townsDone: safeParse(row.towns_json, {}),
      vouchers: safeParse(row.vouchers_json, {})
    }
  });
}
