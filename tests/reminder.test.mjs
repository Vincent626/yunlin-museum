import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkArrival } from '../src/utils/arrivalReminder.js';

const MIN = 60000;
const stop = { routeId: '201', dir: 0, stopUid: 'A' };

// Feeds one reading per minute (null = no live ETA) and returns the minutes that notified.
function run(readings) {
  let state = null;
  const hits = [];
  readings.forEach((mins, i) => {
    const entry = mins == null ? { status: 'idle', mins: null } : { status: 'live', mins };
    const r = checkArrival(state, stop, entry, i * MIN);
    state = r.state;
    if (r.notify) hits.push(i);
  });
  return hits;
}

test('one bus reminds once, even when its ETA wobbles or drops out briefly', () => {
  assert.deepEqual(run([5, 3, 2, 1, 0, 0]), [1]);
  assert.deepEqual(run([3, 4, 3, null, 2, 1]), [0]);
});

test('the next bus reminds again', () => {
  assert.deepEqual(run([2, 1, 0, 30, 15, 3, 2]), [0, 5]);
  assert.deepEqual(run([1, 0, ...Array(12).fill(null), 3, 2]), [0, 14]);
});

test('watching a different stop starts fresh', () => {
  const first = checkArrival(null, stop, { status: 'live', mins: 2 }, 0);
  const other = checkArrival(first.state, { ...stop, stopUid: 'B' }, { status: 'live', mins: 2 }, MIN);
  assert.equal(other.notify, true);
});
