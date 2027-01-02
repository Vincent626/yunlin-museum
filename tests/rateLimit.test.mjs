import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { LIMITS, networkOf } from '../functions/api/_lib/rateLimit.js';
import { onRequestPost as battle } from '../functions/api/realm-battle.js';
import { onRequestPost as issues } from '../functions/api/issues.js';
import { onRequestPost as blessings } from '../functions/api/blessings.js';
import { onRequestPost as spots } from '../functions/api/spots.js';
import { onRequestPost as image } from '../functions/api/pass-image.js';
import { onRequestPost as invite } from '../functions/api/lucky-invite.js';
import { createCheerQueue } from '../src/utils/cheerQueue.js';

const realNow = Date.now;
let clock;
let env;
let sqlite;

beforeEach(() => {
  clock = realNow();
  Date.now = () => clock;
  sqlite = new DatabaseSync(':memory:');
  sqlite.exec(readFileSync(new URL('../schema.sql', import.meta.url), 'utf8'));
  sqlite.exec('DROP TABLE rate_limits'); // the limiter creates it on first use
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a),
    first: async () => sqlite.prepare(sql).get(...args) ?? null,
    all: async () => ({ results: sqlite.prepare(sql).all(...args) }),
    run: async () => sqlite.prepare(sql).run(...args)
  });
  env = { DB: { prepare: (sql) => stmt(sql) }, SESSION_SECRET: 's' };
});
afterEach(() => {
  Date.now = realNow;
});

const call = (handler, body, ip = '1.2.3.4') =>
  handler({
    env,
    request: new Request('http://x/', { method: 'POST', headers: { 'cf-connecting-ip': ip }, body: JSON.stringify(body) })
  });

const CASES = [
  ['battle', battle, { realmId: 'hai', delta: 1, taps: 1 }],
  ['vote', issues, { issueId: 'transit-link', delta: 1 }],
  ['like', blessings, { action: 'like', id: 1 }],
  ['blessing', blessings, { text: '平安' }],
  ['spot', spots, { townId: 'huwei', name: '店', address: '路' }],
  ['image', image, { dataUrl: 'data:image/png;base64,AAAA' }],
  ['invite', invite, { inviterId: 'visitor-a', helperId: 'visitor-b' }]
];

for (const [bucket, handler, body] of CASES) {
  test(`${bucket}: allowed up to the limit, then 429 until the window resets`, async () => {
    const { max, windowMs } = LIMITS[bucket];
    for (let i = 0; i < max; i++) assert.notEqual((await call(handler, body)).status, 429);
    const blocked = await call(handler, body);
    assert.equal(blocked.status, 429);
    assert.ok(Number(blocked.headers.get('retry-after')) > 0);
    assert.notEqual((await call(handler, body, '5.6.7.8')).status, 429);
    clock += windowMs + 1;
    assert.notEqual((await call(handler, body)).status, 429);
  });
}

test('blocked calls write nothing, and no address is stored', async () => {
  for (let i = 0; i < 9; i++) await call(blessings, { text: '平安' });
  assert.equal(sqlite.prepare('SELECT COUNT(*) n FROM blessings').get().n, 5);
  assert.ok(!JSON.stringify(sqlite.prepare('SELECT * FROM rate_limits').all()).includes('1.2.3.4'));
  clock += 11 * 60000;
  await call(blessings, { text: '平安' }, '9.9.9.9');
  assert.equal(sqlite.prepare('SELECT COUNT(*) n FROM rate_limits').get().n, 1);
});

test('the spots 429 keeps its CORS headers', async () => {
  let r;
  for (let i = 0; i < 6; i++) r = await call(spots, { townId: 'huwei', name: '店', address: '路' });
  assert.equal(r.status, 429);
  assert.equal(r.headers.get('access-control-allow-origin'), '*');
});

test('a limiter failure lets visitors through', async () => {
  env.SESSION_SECRET = undefined;
  for (let i = 0; i < 8; i++) assert.equal((await call(blessings, { text: '平安' })).status, 200);
});

test('IPv6 addresses are grouped by /64', () => {
  assert.equal(networkOf('2001:db8:1:2:aaaa::1'), networkOf('2001:0db8:1:2:bbbb:0:0:9'));
  assert.notEqual(networkOf('2001:db8:1:2::1'), networkOf('2001:db8:1:3::1'));
});

test('taps refused by the server are kept and sent again', async () => {
  Date.now = realNow;
  let busy = true;
  let received = 0;
  const shown = [];
  const queue = createCheerQueue({
    send: async (b) => {
      if (busy) {
        busy = false;
        return { retryAfterMs: 40 };
      }
      received += b.taps;
      return { ok: true };
    },
    onSettled() {},
    onChange: () => shown.push(queue.pending('hai'))
  });
  for (let i = 0; i < 20; i++) queue.add('hai');
  await new Promise((r) => setTimeout(r, 15));
  assert.equal(queue.pending('hai'), 20);
  await new Promise((r) => setTimeout(r, 80));
  assert.equal(received, 20);
  assert.equal(queue.pending('hai'), 0);
});
