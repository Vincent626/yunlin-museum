import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { chooseFaction, loadFaction, lockFaction, taipeiToday } from '../src/utils/faction.js';
import { createCheerQueue } from '../src/utils/cheerQueue.js';

let store;
beforeEach(() => {
  store = new Map();
  globalThis.localStorage = {
    getItem: (k) => store.get(k) ?? null,
    setItem: (k, v) => store.set(k, String(v))
  };
});

test('no faction is assigned until the player picks one, and scoring locks it for the day', () => {
  assert.deepEqual(loadFaction(), { realmId: null, locked: false });
  assert.equal(lockFaction().locked, false);
  assert.equal(chooseFaction('hai').realmId, 'hai');
  assert.equal(chooseFaction('miao').realmId, 'miao');
  assert.deepEqual(lockFaction(), { realmId: 'miao', locked: true });
  assert.equal(chooseFaction('hai').realmId, 'miao');
});

test('the lock expires the next day but the faction is remembered', () => {
  chooseFaction('xi');
  lockFaction();
  store.set('yunlin_my_faction_lock_v1', JSON.stringify({ date: '2000-01-01', realmId: 'xi' }));
  assert.deepEqual(loadFaction(), { realmId: 'xi', locked: false });
  assert.match(taipeiToday(), /^\d{4}-\d{2}-\d{2}$/);
});

test('displayed score never goes down, batches are sequential, and every tap is sent once', async () => {
  let server = 100;
  let active = 0;
  const sent = [];
  let score = server;
  const shown = [];
  const queue = createCheerQueue({
    send: async (b) => {
      assert.equal(++active, 1);
      sent.push(b);
      await new Promise((r) => setTimeout(r, 15));
      active--;
      server += b.taps;
      return server;
    },
    onSettled: (r) => {
      if (r != null) score = r;
    },
    onChange: () => shown.push(score + queue.pending('tian'))
  });
  for (let i = 0; i < 70; i++) {
    queue.add('tian');
    if (i % 5 === 0) await new Promise((r) => setTimeout(r, 2));
  }
  await queue.flush();
  while (queue.pending('tian') > 0) {
    await new Promise((r) => setTimeout(r, 20));
    await queue.flush();
  }
  assert.equal(sent.reduce((n, b) => n + b.taps, 0), 70);
  assert.ok(sent.every((b) => b.taps <= 25));
  for (let i = 1; i < shown.length; i++) assert.ok(shown[i] >= shown[i - 1]);
  assert.equal(shown.at(-1), 170);
});

test('with storage blocked, the choice and lock still hold for the visit', () => {
  globalThis.localStorage = {
    getItem: () => null,
    setItem: () => {
      throw new Error('blocked');
    }
  };
  chooseFaction('yun');
  lockFaction();
  assert.equal(chooseFaction('lin').realmId, 'yun');
});
