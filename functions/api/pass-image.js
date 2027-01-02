import { json } from './_lib/auth.js';
import { rateLimited } from './_lib/rateLimit.js';

function base64ToBytes(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

export async function onRequestPost({ request, env }) {
  const body = await request.json().catch(() => ({}));
  const dataUrl = String(body.dataUrl || '');
  const match = dataUrl.match(/^data:(image\/(?:jpeg|png));base64,([A-Za-z0-9+/=]+)$/);
  if (!match) {
    return json({ error: 'invalid_image' }, 400);
  }

  const mime = match[1];
  const base64 = match[2];
  if (base64.length > 900000) {
    return json({ error: 'image_too_large' }, 413);
  }
  const limited = await rateLimited('image', request, env);
  if (limited) return limited;

  const id = crypto.randomUUID().replace(/-/g, '').slice(0, 16);
  const now = Date.now();
  const cutoff = now - 60 * 60 * 1000; // keep for 1 hour

  await env.DB.prepare('DELETE FROM pass_images WHERE created_at < ?').bind(cutoff).run().catch(() => {});
  await env.DB.prepare('INSERT INTO pass_images (id, mime, data, created_at) VALUES (?, ?, ?, ?)')
    .bind(id, mime, base64, now)
    .run();

  return json({
    ok: true,
    id,
    url: `/api/pass-image?id=${id}`
  });
}

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const id = String(url.searchParams.get('id') || '').trim();
  const dl = url.searchParams.get('dl') === '1';

  if (!/^[A-Za-z0-9]{8,32}$/.test(id)) {
    return new Response('Not Found', { status: 404 });
  }

  const row = await env.DB.prepare('SELECT mime, data FROM pass_images WHERE id = ?').bind(id).first();
  if (!row) {
    return new Response('Expired or Not Found', { status: 404 });
  }

  const bytes = base64ToBytes(row.data);
  const ext = row.mime === 'image/png' ? 'png' : 'jpg';
  const disposition = dl
    ? `attachment; filename="yunlin-nut-pass.${ext}"`
    : `inline; filename="yunlin-nut-pass.${ext}"`;

  return new Response(bytes, {
    status: 200,
    headers: {
      'content-type': row.mime,
      'content-disposition': disposition,
      'cache-control': 'public, max-age=3600'
    }
  });
}
