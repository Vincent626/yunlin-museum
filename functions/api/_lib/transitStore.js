// Shared TDX snapshots in D1. Visitors read snapshots; at most one request refreshes a feed,
// and all refreshes share one sliding 60s quota so station switching never costs TDX calls.

const MIN = 60_000;
const HOUR = 60 * MIN;
const QUOTA_WINDOW = MIN;
const LEASE_MS = 15_000;
const DEFAULT_MAX_PER_MIN = 4;

const CREATE_SQL = `CREATE TABLE IF NOT EXISTS transit_snapshots (
  key TEXT PRIMARY KEY,
  data TEXT,
  fetched_at INTEGER NOT NULL DEFAULT 0,
  lease_until INTEGER NOT NULL DEFAULT 0
)`;

async function withTable(db, run) {
  try {
    return await run();
  } catch (err) {
    if (!/no such table/i.test(String(err?.message || err))) throw err;
    await db.prepare(CREATE_SQL).run();
    return run();
  }
}

export async function loadSnapshots(db) {
  const { results } = await withTable(db, () =>
    db.prepare("SELECT key, data, fetched_at, lease_until FROM transit_snapshots WHERE key NOT LIKE 'quota:%'").all()
  );
  const out = {};
  for (const row of results || []) {
    let data = null;
    try {
      data = row.data ? JSON.parse(row.data) : null;
    } catch {
      data = null;
    }
    out[row.key] = { data, at: Number(row.fetched_at) || 0, leaseUntil: Number(row.lease_until) || 0 };
  }
  return out;
}

export function isDue(feed, snap, now) {
  if (snap?.leaseUntil > now) return false;
  return !snap?.data || now - snap.at >= feed.ttl;
}

// Feeds with no data first (in listed order), then the most overdue.
export function pickDueFeeds(feeds, snaps, now) {
  return feeds
    .map((feed, order) => {
      const snap = snaps[feed.key];
      const overdue = snap?.data ? (now - snap.at) / feed.ttl : Infinity;
      return { feed, order, overdue, due: isDue(feed, snap, now) };
    })
    .filter((x) => x.due)
    .sort((a, b) => (a.overdue === b.overdue ? a.order - b.order : b.overdue - a.overdue))
    .map((x) => x.feed);
}

async function claimFeed(db, feed, now) {
  const row = await db
    .prepare(
      `INSERT INTO transit_snapshots (key, data, fetched_at, lease_until) VALUES (?, NULL, 0, ?)
       ON CONFLICT(key) DO UPDATE SET lease_until = excluded.lease_until
       WHERE transit_snapshots.lease_until <= ?
         AND (transit_snapshots.data IS NULL OR transit_snapshots.fetched_at <= ?)
       RETURNING key`
    )
    .bind(feed.key, now + LEASE_MS, now, now - feed.ttl)
    .first();
  return Boolean(row);
}

async function setLease(db, key, until) {
  await db.prepare('UPDATE transit_snapshots SET lease_until = ? WHERE key = ?').bind(until, key).run();
}

export function maxPerMinute(env) {
  const n = Math.floor(Number(env?.TDX_MAX_PER_MIN));
  return n >= 1 && n <= 60 ? n : DEFAULT_MAX_PER_MIN;
}

async function prepareQuota(db, max) {
  await db.batch(
    Array.from({ length: max }, (_, i) =>
      db.prepare('INSERT OR IGNORE INTO transit_snapshots (key) VALUES (?)').bind(`quota:${i}`)
    )
  );
}

// Each slot can be used once per 60s, which gives a true sliding window.
async function takeQuota(db, max, now) {
  const row = await db
    .prepare(
      `UPDATE transit_snapshots SET fetched_at = ?
       WHERE key = (
         SELECT key FROM transit_snapshots
         WHERE key LIKE 'quota:%' AND CAST(substr(key, 7) AS INTEGER) < ? AND fetched_at <= ?
         ORDER BY fetched_at LIMIT 1
       ) RETURNING key`
    )
    .bind(now, max, now - QUOTA_WINDOW)
    .first();
  return Boolean(row);
}

async function pauseQuota(db, now) {
  await db.prepare("UPDATE transit_snapshots SET fetched_at = ? WHERE key LIKE 'quota:%'").bind(now).run();
}

// feed.load() resolves to { data } or { status }; a failed load never touches stored data.
async function refreshFeed(db, feed, now) {
  let result;
  try {
    result = await feed.load();
  } catch {
    result = { status: 0 };
  }
  if (result?.data) {
    await db
      .prepare('UPDATE transit_snapshots SET data = ?, fetched_at = ?, lease_until = 0 WHERE key = ?')
      .bind(JSON.stringify(result.data), result.at ?? now, feed.key)
      .run();
    return 200;
  }
  const status = result?.status ?? 0;
  // An OK response without usable rows will not fix itself quickly, so wait longer.
  await setLease(db, feed.key, now + (status === 200 || status === 404 ? 10 * MIN : MIN));
  if (status === 429) await pauseQuota(db, now);
  return status;
}

export async function refreshDueFeeds({ db, env, feeds, snaps, clock = Date.now }) {
  const due = pickDueFeeds(feeds, snaps, clock());
  if (due.length === 0) return {};
  const max = maxPerMinute(env);
  await prepareQuota(db, max);

  const statuses = {};
  for (let i = 0; i < due.length; i += 2) {
    const ready = [];
    let exhausted = false;
    for (const feed of due.slice(i, i + 2)) {
      if (!(await claimFeed(db, feed, clock()))) continue;
      if (!(await takeQuota(db, max, clock()))) {
        await setLease(db, feed.key, 0);
        exhausted = true;
        break;
      }
      ready.push(feed);
    }
    const codes = await Promise.all(ready.map((f) => refreshFeed(db, f, clock())));
    ready.forEach((f, idx) => {
      statuses[f.key] = codes[idx];
    });
    if (exhausted || codes.includes(429)) break;
  }
  return statuses;
}

export async function pruneDatedSnapshots(db, today) {
  await db
    .prepare(
      `DELETE FROM transit_snapshots
       WHERE (key LIKE 'tra-day:%' OR key LIKE 'thsr:%') AND key NOT LIKE ?`
    )
    .bind(`%:${today}`)
    .run();
}

// True while a feed has never loaded and is expected soon (not in a long back-off).
export function isPending(feed, snap, now) {
  return !snap?.data && !(snap?.leaseUntil > now + MIN);
}

export { MIN, HOUR };
