import { json } from './_lib/auth.js';
import { rateLimited } from './_lib/rateLimit.js';

const REALM_IDS = ['yun', 'lin', 'xi', 'hai', 'tian', 'miao'];

const ALLIANCES = [
  { id: 'yundong', name: '雲東隊', subtitle: '山林・老城（6 鄉鎮）', realms: ['yun', 'lin'] },
  { id: 'yunzhong', name: '雲中隊', subtitle: '高鐵・平原・溪畔（7 鄉鎮）', realms: ['tian', 'xi'] },
  { id: 'yunxi', name: '雲西隊', subtitle: '海口・媽祖香路（7 鄉鎮）', realms: ['hai', 'miao'] }
];

function getTaipeiDate() {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Taipei',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
  return fmt.format(new Date());
}

async function ensureTables(db) {
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS realm_battle_scores (
        battle_date TEXT NOT NULL,
        realm_id TEXT NOT NULL,
        score INTEGER NOT NULL DEFAULT 0,
        cheers_count INTEGER NOT NULL DEFAULT 0,
        PRIMARY KEY (battle_date, realm_id)
      )`
    )
    .run();

  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS realm_battle_feed (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        battle_date TEXT NOT NULL,
        realm_id TEXT NOT NULL,
        points INTEGER NOT NULL,
        source_label TEXT NOT NULL,
        created_at TEXT NOT NULL
      )`
    )
    .run();
}

async function loadLeaderboard(db, date) {
  const [scoresRes, feedRes] = await Promise.all([
    db
      .prepare('SELECT realm_id, score, cheers_count FROM realm_battle_scores WHERE battle_date = ?')
      .bind(date)
      .all(),
    db
      .prepare(
        'SELECT id, realm_id, points, source_label, created_at FROM realm_battle_feed WHERE battle_date = ? ORDER BY id DESC LIMIT 6'
      )
      .bind(date)
      .all()
  ]);

  const byId = Object.fromEntries(
    (scoresRes?.results || []).map((r) => [
      r.realm_id,
      { score: Number(r.score || 0), cheersCount: Number(r.cheers_count || 0) }
    ])
  );

  const ranked = REALM_IDS.map((id) => ({
    realmId: id,
    score: byId[id]?.score || 0,
    cheersCount: byId[id]?.cheersCount || 0
  })).sort((a, b) => b.score - a.score || a.realmId.localeCompare(b.realmId));

  ranked.forEach((item, idx) => {
    item.rank = idx + 1;
    item.underdogBonus = idx >= 3; // Ranks 4-6 get 2x comeback buff
  });

  const alliances = ALLIANCES.map((a) => {
    const score = a.realms.reduce((s, rid) => s + (byId[rid]?.score || 0), 0);
    const cheersCount = a.realms.reduce((s, rid) => s + (byId[rid]?.cheersCount || 0), 0);
    return { ...a, score, cheersCount };
  })
    .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id))
    .map((a, idx) => ({
      ...a,
      rank: idx + 1,
      underdogBonus: idx === 2 // 3rd place alliance gets 2x comeback buff
    }));

  return {
    ok: true,
    date,
    totalScore: ranked.reduce((sum, r) => sum + r.score, 0),
    alliances,
    leaderboard: ranked,
    feed: feedRes?.results || []
  };
}

export async function onRequestGet({ env }) {
  const date = getTaipeiDate();
  if (!env.DB) {
    return json({
      ok: true,
      date,
      totalScore: 0,
      leaderboard: REALM_IDS.map((id, i) => ({
        realmId: id,
        score: 0,
        cheersCount: 0,
        rank: i + 1,
        underdogBonus: i >= 3
      })),
      feed: []
    });
  }

  try {
    await ensureTables(env.DB);
    const data = await loadLeaderboard(env.DB, date);
    return json(data, 200, { 'cache-control': 'no-store' });
  } catch {
    return json({ ok: false, date, leaderboard: [], feed: [] }, 500);
  }
}

export async function onRequestPost({ request, env }) {
  const date = getTaipeiDate();
  const body = await request.json().catch(() => ({}));
  const realmId = String(body.realmId || '').trim();
  if (!REALM_IDS.includes(realmId) || !env.DB) {
    return json({ ok: false, error: 'invalid_realm' }, 400);
  }

  const limited = await rateLimited('battle', request, env);
  if (limited) return limited;

  const rawDelta = Math.max(1, Math.min(25, Math.round(Number(body.delta || 1))));
  const rawTaps = Math.max(1, Math.min(25, Math.round(Number(body.taps || 1))));
  const sourceLabel = String(body.sourceLabel || '場外線上應援')
    .replace(/[\uE000-\uF8FF\uFFFD\u0000-\u001F]/g, '')
    .trim()
    .slice(0, 18) || '場外線上應援';

  try {
    await ensureTables(env.DB);
    const current = await loadLeaderboard(env.DB, date);
    const target = current.leaderboard.find((r) => r.realmId === realmId);
    const multiplier = target?.underdogBonus ? 2 : 1;
    const appliedPoints = rawDelta * multiplier;

    await env.DB.prepare(
      `INSERT INTO realm_battle_scores (battle_date, realm_id, score, cheers_count)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(battle_date, realm_id) DO UPDATE SET
         score = score + excluded.score,
         cheers_count = cheers_count + excluded.cheers_count`
    )
      .bind(date, realmId, appliedPoints, rawTaps)
      .run();

    await env.DB.prepare(
      'INSERT INTO realm_battle_feed (battle_date, realm_id, points, source_label, created_at) VALUES (?, ?, ?, ?, ?)'
    )
      .bind(date, realmId, appliedPoints, sourceLabel, new Date().toISOString())
      .run();

    const updated = await loadLeaderboard(env.DB, date);
    return json({ ...updated, appliedPoints, multiplier });
  } catch {
    return json({ ok: false }, 500);
  }
}
