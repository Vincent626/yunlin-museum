import { json } from './_lib/auth.js';
import { rateLimited } from './_lib/rateLimit.js';

const VALID_ISSUES = new Set([
  'agri-value',
  'coast-resilience',
  'transit-link',
  'culture-craft',
  'mountain-eco',
  'youth-care'
]);

export async function onRequestGet({ env }) {
  try {
    const { results } = await env.DB.prepare('SELECT issue_id, count FROM issue_votes').all();
    const counts = {};
    for (const row of results || []) {
      counts[row.issue_id] = Number(row.count) || 0;
    }
    return json({ counts });
  } catch {
    return json({ counts: {} });
  }
}

export async function onRequestPost({ request, env }) {
  const body = await request.json().catch(() => ({}));
  const issueId = String(body.issueId || '').trim();
  const delta = body.delta === -1 ? -1 : 1;

  if (!VALID_ISSUES.has(issueId)) {
    return json({ error: 'invalid_issue' }, 400);
  }

  const limited = await rateLimited('vote', request, env);
  if (limited) return limited;

  const now = Date.now();
  await env.DB.prepare(
    `INSERT INTO issue_votes (issue_id, count, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(issue_id) DO UPDATE SET
       count = MAX(0, count + ?),
       updated_at = ?`
  )
    .bind(issueId, delta > 0 ? 1 : 0, now, delta, now)
    .run();

  const row = await env.DB.prepare('SELECT count FROM issue_votes WHERE issue_id = ?')
    .bind(issueId)
    .first();

  return json({
    ok: true,
    issueId,
    count: Number(row?.count) || 0
  });
}
