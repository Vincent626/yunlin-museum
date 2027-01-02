import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { onRequestGet, onRequestPost } from '../functions/api/realm-battle.js';
import { signSession } from '../functions/api/_lib/auth.js';
import { adoptServerFaction, chooseFaction, loadFaction, lockFaction, taipeiToday } from '../src/utils/faction.js';

let env;
let sqlite;
beforeEach(() => {
  sqlite = new DatabaseSync(':memory:');
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a),
    first: async () => sqlite.prepare(sql).get(...args) ?? null,
    all: async () => ({ results: sqlite.prepare(sql).all(...args) }),
    run: async () => sqlite.prepare(sql).run(...args)
  });
  env = { DB: { prepare: (sql) => stmt(sql) }, SESSION_SECRET: 's' };
  const store = new Map();
  globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)) };
});

async function request(sub, body) {
  const headers = sub
    ? { cookie: `yl_session=${encodeURIComponent(await signSession({ sub, exp: Date.now() + 60000 }, 's'))}` }
    : {};
  return new Request('http://x/', body ? { method: 'POST', headers, body: JSON.stringify(body) } : { headers });
}
const cheer = async (sub, realmId) =>
  (await onRequestPost({ env, request: await request(sub, { realmId, delta: 2, taps: 2 }) })).json();
const view = async (sub) => (await onRequestGet({ env, request: await request(sub) })).json();
const cheers = (d, id) => d.leaderboard.find((r) => r.realmId === id).cheersCount;

test('a signed-in player keeps the first faction of the day on every device', async () => {
  assert.equal((await view('u1')).myRealmId, null);
  assert.equal((await cheer('u1', 'hai')).myRealmId, 'hai');
  const other = await cheer('u1', 'miao');
  assert.equal(other.myRealmId, 'hai');
  assert.equal(cheers(other, 'hai'), 4);
  assert.equal(cheers(other, 'miao'), 0);
  assert.equal((await view('u1')).myRealmId, 'hai');
  assert.equal((await cheer('u2', 'miao')).myRealmId, 'miao');
});

test('the lock ends with the day and old rows are cleared', async () => {
  await cheer('u1', 'hai');
  sqlite.exec("UPDATE battle_factions SET battle_date = '2000-01-01'");
  assert.equal((await view('u1')).myRealmId, null);
  assert.equal((await cheer('u1', 'miao')).myRealmId, 'miao');
  assert.equal(sqlite.prepare('SELECT COUNT(*) n FROM battle_factions').get().n, 1);
});

test('guests can still cheer and are not recorded', async () => {
  const d = await cheer(null, 'xi');
  assert.equal('myRealmId' in d, false);
  assert.equal(cheers(d, 'xi'), 2);
  assert.equal(sqlite.prepare('SELECT COUNT(*) n FROM battle_factions').get().n, 0);
});

test('the device takes over the server lock only for today', () => {
  const date = taipeiToday();
  assert.equal(adoptServerFaction({ myRealmId: 'hai', date: '2000-01-01' }), false);
  assert.equal(loadFaction().realmId, null);
  assert.equal(adoptServerFaction({ myRealmId: 'hai', date }), false);
  assert.deepEqual(loadFaction(), { realmId: 'hai', locked: true });
  globalThis.localStorage.setItem('yunlin_my_faction_lock_v1', 'null');
  chooseFaction('miao');
  lockFaction();
  assert.equal(adoptServerFaction({ myRealmId: 'hai', date }), true);
  assert.deepEqual(loadFaction(), { realmId: 'hai', locked: true });
});
