import { json, verifySession } from './_lib/auth.js';

function safeParse(str, fallback = {}) {
  try {
    return str ? JSON.parse(str) : fallback;
  } catch {
    return fallback;
  }
}

function mergeVouchers(serverMap, clientMap) {
  const out = { ...serverMap };
  for (const [townId, cv] of Object.entries(clientMap || {})) {
    const sv = out[townId];
    if (!sv) {
      out[townId] = cv;
    } else if (sv.status === 'redeemed') {
      // Never allow downgrading an already redeemed voucher
      out[townId] = sv;
    } else if (cv?.status === 'redeemed') {
      out[townId] = cv;
    }
  }
  return out;
}

function mergeTowns(serverMap, clientMap) {
  const out = { ...serverMap };
  for (const [townId, ct] of Object.entries(clientMap || {})) {
    const st = out[townId];
    if (!st) {
      out[townId] = ct;
    } else if (st?.tier === 'gold') {
      // Never allow downgrading a gold (in-person) badge to silver
      out[townId] = { ...ct, ...st, tier: 'gold' };
    } else if (ct?.tier === 'gold') {
      out[townId] = { ...st, ...ct, tier: 'gold' };
    } else {
      out[townId] = { ...st, ...ct };
    }
  }
  return out;
}

// The card saved last wins, so an old device (or one without a card) cannot undo newer edits.
function mergeCard(serverCard, clientCard) {
  if (!clientCard || (serverCard.updatedAt || 0) > (clientCard.updatedAt || 0)) return serverCard;
  return { ...serverCard, ...clientCard };
}

export async function onRequestPost({ request, env }) {
  const session = await verifySession(request, env.SESSION_SECRET);
  if (!session) {
    return json({ error: 'unauthorized' }, 401);
  }

  const body = await request.json().catch(() => ({}));
  const row = await env.DB.prepare(
    'SELECT serial, card_json, realms_json, towns_json, vouchers_json FROM users WHERE line_id = ?'
  )
    .bind(session.sub)
    .first();

  if (!row) {
    return json({ error: 'not_found' }, 404);
  }

  const serverCard = safeParse(row.card_json, {});
  const serverRealms = safeParse(row.realms_json, {});
  const serverTowns = safeParse(row.towns_json, {});
  const serverVouchers = safeParse(row.vouchers_json, {});

  const mergedRealms = { ...serverRealms, ...(body.realmsDone || {}) };
  const mergedTowns = mergeTowns(serverTowns, body.townsDone || {});
  const mergedVouchers = mergeVouchers(serverVouchers, body.vouchers || {});
  const mergedCard = {
    ...mergeCard(serverCard, body.card),
    serial: row.serial // Authoritative server-issued serial number
  };

  const now = Date.now();
  await env.DB.prepare(
    `UPDATE users
     SET card_json = ?, realms_json = ?, towns_json = ?, vouchers_json = ?, updated_at = ?
     WHERE line_id = ?`
  )
    .bind(
      JSON.stringify(mergedCard),
      JSON.stringify(mergedRealms),
      JSON.stringify(mergedTowns),
      JSON.stringify(mergedVouchers),
      now,
      session.sub
    )
    .run();

  return json({
    ok: true,
    serial: row.serial,
    card: mergedCard,
    realmsDone: mergedRealms,
    townsDone: mergedTowns,
    vouchers: mergedVouchers
  });
}
