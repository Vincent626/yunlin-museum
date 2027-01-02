// Fixed-window limits per network for the public write APIs. Visitors at an event may share
// one address, so limits are generous: they stop floods, not slow repeat voting.
import { json } from './auth.js';

const MIN = 60_000;
export const LIMITS = {
  battle: { max: 60, windowMs: MIN },
  vote: { max: 20, windowMs: MIN },
  like: { max: 20, windowMs: MIN },
  blessing: { max: 5, windowMs: 10 * MIN },
  spot: { max: 5, windowMs: 60 * MIN },
  image: { max: 30, windowMs: 10 * MIN },
  invite: { max: 20, windowMs: MIN },
  visit: { max: 60, windowMs: MIN }
};

const CREATE_SQL = `CREATE TABLE IF NOT EXISTS rate_limits (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  reset_at INTEGER NOT NULL
)`;

// One home or phone gets a whole IPv6 /64, so the rest of the address is ignored.
export function networkOf(ip) {
  if (!ip.includes(':')) return ip;
  const [head, tail] = ip.toLowerCase().split('::');
  const left = head ? head.split(':') : [];
  const right = tail ? tail.split(':') : [];
  const gap = tail === undefined ? 0 : Math.max(0, 8 - left.length - right.length);
  return [...left, ...Array(gap).fill('0'), ...right]
    .slice(0, 4)
    .map((part) => part.replace(/^0+(?=.)/, ''))
    .join(':');
}

// The address itself is never stored, only a keyed hash that is useless without the secret.
async function hashedKey(bucket, request, env) {
  const ip = request.headers.get('cf-connecting-ip');
  if (!ip || !env.SESSION_SECRET) return null;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(env.SESSION_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(`rate|${networkOf(ip)}`)));
  return `${bucket}:${[...sig.slice(0, 12)].map((b) => b.toString(16).padStart(2, '0')).join('')}`;
}

// Returns a 429 response when over the limit, or null to continue. A limiter failure never
// blocks a visitor.
export async function rateLimited(bucket, request, env, headers = {}) {
  const { max, windowMs } = LIMITS[bucket];
  const now = Date.now();
  let row;
  try {
    const key = await hashedKey(bucket, request, env);
    if (!key) return null;
    const hit = () =>
      env.DB.prepare(
        `INSERT INTO rate_limits (key, count, reset_at) VALUES (?1, 1, ?3)
         ON CONFLICT(key) DO UPDATE SET
           count = CASE WHEN reset_at <= ?2 THEN 1 ELSE count + 1 END,
           reset_at = CASE WHEN reset_at <= ?2 THEN ?3 ELSE reset_at END
         RETURNING count, reset_at`
      )
        .bind(key, now, now + windowMs)
        .first();
    try {
      row = await hit();
    } catch (err) {
      if (!/no such table/i.test(String(err?.message || err))) throw err;
      await env.DB.prepare(CREATE_SQL).run();
      row = await hit();
    }
    if (row.count === 1) {
      await env.DB.prepare('DELETE FROM rate_limits WHERE reset_at <= ?').bind(now).run();
    }
  } catch {
    return null;
  }
  if (row.count <= max) return null;
  const retryAfter = Math.max(1, Math.ceil((row.reset_at - now) / 1000));
  return json({ ok: false, error: 'rate_limited', retryAfter }, 429, { ...headers, 'retry-after': String(retryAfter) });
}
