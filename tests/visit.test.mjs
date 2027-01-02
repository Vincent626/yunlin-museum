import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { onRequestGet, onRequestPost } from '../functions/api/visit.js';
import { signSession } from '../functions/api/_lib/auth.js';
import { detectSource } from '../src/utils/visitSource.js';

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
  env = { DB: { prepare: (sql) => stmt(sql) }, SESSION_SECRET: 's', ADMIN_LINE_IDS: 'boss' };
});
const post = (body, headers = {}) =>
  onRequestPost({ env, request: new Request('http://x/', { method: 'POST', headers, body: JSON.stringify(body) }) });
const read = async (sub) => {
  const cookie = sub ? `yl_session=${encodeURIComponent(await signSession({ sub, exp: Date.now() + 60000 }, 's'))}` : '';
  return onRequestGet({ env, request: new Request('http://x/', { headers: { cookie } }) });
};

test('detects the channel', () => {
  const at = (o) => detectSource({ ownHost: 'yunlin-museum.pages.dev', ...o });
  assert.equal(at({ search: '?from=ig' }), 'ig');
  assert.equal(at({ search: '?utm_source=Instagram' }), 'ig');
  assert.equal(at({ search: '?from=constructor' }), 'direct');
  assert.equal(at({ referrer: 'https://l.instagram.com/' }), 'ig');
  assert.equal(at({ referrer: 'android-app://com.instagram.barcelona/' }), 'threads');
  assert.equal(at({ userAgent: 'Mozilla/5.0 (iPhone) Instagram 300.0' }), 'ig');
  assert.equal(at({ userAgent: 'Mozilla/5.0 Safari Line/14.1.0' }), 'line');
  assert.equal(at({ referrer: 'https://www.google.com.tw/' }), 'search');
  assert.equal(at({ referrer: 'https://l.facebook.com/' }), 'fb');
  assert.equal(at({ referrer: 'https://notinstagram.com/' }), 'other');
  assert.equal(at({ referrer: 'https://yunlin-museum.pages.dev/' }), 'direct');
  assert.equal(at({ search: '?spot=a', userAgent: 'Line/14' }), 'qr');
  assert.equal(at({ search: '?town=douliu' }), 'share');
  assert.equal(at({}), 'direct');
});

test('adds up visits and only shows them to an admin', async () => {
  await post({ source: 'ig', isNew: true });
  await post({ source: 'ig', isNew: false });
  await post({ source: 'direct', isNew: true });
  assert.equal((await read()).status, 403);
  assert.equal((await read('someone')).status, 403);
  const { rows, today } = await (await read('boss')).json();
  assert.deepEqual(rows.map((r) => [r.date, r.source, r.visits, r.newVisitors]), [[today, 'ig', 2, 1], [today, 'direct', 1, 1]]);
});

test('rejects unknown channels and stores nothing about the visitor', async () => {
  for (const body of [{ source: 'x' }, { source: 'toString' }, { source: ['ig'] }, null]) assert.equal((await post(body)).status, 400);
  await post({ source: 'ig', isNew: true }, { 'cf-connecting-ip': '1.2.3.4' });
  const cols = sqlite.prepare('PRAGMA table_info(visit_sources)').all().map((c) => c.name);
  assert.deepEqual(cols, ['visit_date', 'source', 'visits', 'new_visitors']);
});

test('one network cannot inflate the numbers without limit', async () => {
  const ip = { 'cf-connecting-ip': '1.2.3.4' };
  for (let i = 0; i < 60; i++) assert.equal((await post({ source: 'ig' }, ip)).status, 200);
  assert.equal((await post({ source: 'ig' }, ip)).status, 429);
});
