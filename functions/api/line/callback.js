import { parseCookies, signSession } from '../_lib/auth.js';

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const error = url.searchParams.get('error');

  const cookies = parseCookies(request);
  const [expectedState, returnTab = 'pass'] = (cookies.yl_oauth_state || '').split('|');
  const fail = (reason) =>
    Response.redirect(`${url.origin}/?tab=${encodeURIComponent(returnTab)}&line=${reason}`, 302);

  if (error || !code || !state) {
    return fail('cancelled');
  }
  if (!expectedState || expectedState !== state) {
    return fail('state_error');
  }

  const redirectUri = `${url.origin}/api/line/callback`;
  const tokenRes = await fetch('https://api.line.me/oauth2/v2.1/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: redirectUri,
      client_id: env.LINE_CHANNEL_ID,
      client_secret: env.LINE_CHANNEL_SECRET
    })
  });

  if (!tokenRes.ok) {
    return fail('token_error');
  }
  const tokenData = await tokenRes.json();

  const profileRes = await fetch('https://api.line.me/v2/profile', {
    headers: { Authorization: `Bearer ${tokenData.access_token}` }
  });
  if (!profileRes.ok) {
    return fail('profile_error');
  }
  const profile = await profileRes.json();
  const lineId = profile.userId;
  const displayName = profile.displayName || '雲林旅人';
  const pictureUrl = profile.pictureUrl || '';
  const now = Date.now();

  let user = await env.DB.prepare('SELECT line_id, serial FROM users WHERE line_id = ?').bind(lineId).first();
  if (!user) {
    const counter = await env.DB.prepare(
      "UPDATE counters SET val = val + 1 WHERE name = 'pass_serial' RETURNING val"
    ).first();
    const seq = counter?.val || Math.floor(1 + Math.random() * 99999);
    const serial = `YL-${String(seq).padStart(5, '0')}`;
    const initialCard = JSON.stringify({ name: displayName, serial });
    await env.DB.prepare(
      `INSERT INTO users (line_id, display_name, picture_url, serial, card_json, realms_json, towns_json, vouchers_json, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, '{}', '{}', '{}', ?, ?)`
    )
      .bind(lineId, displayName, pictureUrl, serial, initialCard, now, now)
      .run();
  } else {
    await env.DB.prepare('UPDATE users SET display_name = ?, picture_url = ?, updated_at = ? WHERE line_id = ?')
      .bind(displayName, pictureUrl, now, lineId)
      .run();
  }

  const sessionToken = await signSession(
    { sub: lineId, exp: now + 30 * 24 * 60 * 60 * 1000 },
    env.SESSION_SECRET
  );

  const headers = new Headers({
    Location: `${url.origin}/?tab=${encodeURIComponent(returnTab)}&line=ok`
  });
  headers.append('Set-Cookie', 'yl_oauth_state=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0');
  headers.append(
    'Set-Cookie',
    `yl_session=${encodeURIComponent(sessionToken)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${30 * 24 * 60 * 60}`
  );
  return new Response(null, { status: 302, headers });
}
