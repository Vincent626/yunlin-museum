import { test } from 'node:test';
import assert from 'node:assert/strict';
import { onRequestPost } from '../functions/api/sync.js';
import { signSession } from '../functions/api/_lib/auth.js';
import { isDraftWorthKeeping, planSignIn } from '../src/utils/accountSync.js';

const SECRET = 'test-secret';

async function sync(cloud, body) {
  const row = {
    serial: 'YL-00001',
    card_json: JSON.stringify(cloud.card || {}),
    realms_json: '{}',
    towns_json: JSON.stringify(cloud.townsDone || {}),
    vouchers_json: '{}'
  };
  const DB = { prepare: () => ({ bind: () => ({ first: async () => row, run: async () => ({}) }) }) };
  const token = await signSession({ sub: 'u1', exp: Date.now() + 60000 }, SECRET);
  const request = new Request('http://x/api/sync', {
    method: 'POST',
    headers: { cookie: `yl_session=${encodeURIComponent(token)}` },
    body: JSON.stringify(body)
  });
  return (await onRequestPost({ request, env: { DB, SESSION_SECRET: SECRET } })).json();
}

const cloudCard = { name: '小堅果', town: '虎尾鎮', updatedAt: 2000, serial: 'YL-00001' };

test('a device without a card does not overwrite the saved name', async () => {
  const fromOldApp = await sync({ card: cloudCard }, { card: { name: 'LINE Name' } });
  assert.equal(fromOldApp.card.name, '小堅果');
  assert.equal((await sync({ card: cloudCard }, { card: null })).card.name, '小堅果');
});

test('the most recently saved card wins', async () => {
  assert.equal((await sync({ card: cloudCard }, { card: { name: '舊', updatedAt: 1000 } })).card.name, '小堅果');
  const newer = await sync({ card: cloudCard }, { card: { name: '新', updatedAt: 3000, serial: '1234' } });
  assert.equal(newer.card.name, '新');
  assert.equal(newer.card.serial, 'YL-00001');
});

test('gold badges are never downgraded', async () => {
  const r = await sync({ townsDone: { huwei: { tier: 'gold' } } }, { townsDone: { huwei: { tier: 'silver' } } });
  assert.equal(r.townsDone.huwei.tier, 'gold');
});

const guest = { realmsDone: { hai: { at: 1 } }, townsDone: { taixi: { tier: 'silver' } }, vouchers: {}, card: { name: '訪客', serial: '4321', updatedAt: 9 } };

test('another account\'s data on a shared device is not taken over', () => {
  const empty = { realmsDone: {}, townsDone: {}, vouchers: {}, card: null };
  const user = { serial: 'YL-00002', card: { name: 'B' } };
  assert.deepEqual(planSignIn({ owner: 'YL-00001', local: guest, user }), empty);
  // Saved by the previous version, which did not record an owner.
  const old = { ...guest, card: { name: 'A', serial: 'YL-00001' } };
  assert.deepEqual(planSignIn({ owner: null, local: old, user }), empty);
});

test('guest progress joins the account, but a saved cloud card is kept', () => {
  const kept = planSignIn({ owner: null, local: guest, user: { serial: 'YL-00001', card: cloudCard } });
  assert.deepEqual(kept.townsDone, guest.townsDone);
  assert.equal(kept.card.name, '小堅果');
  const fresh = planSignIn({ owner: null, local: guest, user: { serial: 'YL-00001', card: { name: 'LINE' } } });
  assert.equal(fresh.card.name, '訪客');
});

test('the same account keeps its local edits', () => {
  const local = { ...guest, card: { name: '剛改的', serial: 'YL-00001', updatedAt: 3000 } };
  assert.deepEqual(planSignIn({ owner: 'YL-00001', local, user: { serial: 'YL-00001', card: cloudCard } }), local);
});

test('a card made just before signing in is kept, but never crosses accounts', () => {
  const user = { serial: 'YL-00001', card: cloudCard };
  const local = { realmsDone: {}, townsDone: {}, vouchers: {}, card: { name: '剛做好', serial: '1234', updatedAt: 9000 } };
  assert.equal(planSignIn({ owner: null, local, user, keepDraft: true }).card.name, '剛做好');
  assert.equal(planSignIn({ owner: null, local, user }).card.name, '小堅果');
  assert.equal(planSignIn({ owner: null, local: { ...local, card: null }, user, keepDraft: true }).card.name, '小堅果');
  assert.equal(planSignIn({ owner: 'YL-00002', local, user, keepDraft: true }).card, null);
});

test('an untouched card is not treated as a draft', () => {
  assert.equal(isDraftWorthKeeping({ name: '' }), false);
  assert.equal(isDraftWorthKeeping({ name: ' 雲林旅人 ' }), false);
  assert.equal(isDraftWorthKeeping({ name: '小明' }), true);
  assert.equal(isDraftWorthKeeping({ name: '', photoDataUrl: 'data:image/jpeg;base64,AA' }), true);
});
