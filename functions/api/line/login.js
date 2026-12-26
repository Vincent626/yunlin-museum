export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const redirectUri = `${url.origin}/api/line/callback`;
  const state = crypto.randomUUID();
  const returnTab = url.searchParams.get('tab') || 'pass';

  const authUrl = new URL('https://access.line.me/oauth2/v2.1/authorize');
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('client_id', env.LINE_CHANNEL_ID);
  authUrl.searchParams.set('redirect_uri', redirectUri);
  authUrl.searchParams.set('state', state);
  authUrl.searchParams.set('scope', 'profile openid');

  const headers = new Headers({ Location: authUrl.toString() });
  headers.append(
    'Set-Cookie',
    `yl_oauth_state=${encodeURIComponent(`${state}|${returnTab}`)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=600`
  );
  return new Response(null, { status: 302, headers });
}
