import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NO_CAR_TRIPS } from '../src/data/transitTrips.js';
import { TOWNS_20 } from '../src/data/yunlin.js';

test('each trip runs in time order and leaves a later bus back as a fallback', () => {
  for (const trip of NO_CAR_TRIPS) {
    for (const id of trip.townIds) assert.ok(TOWNS_20.some((t) => t.id === id), id);
    for (const { steps, last } of Object.values(trip.days)) {
      const times = [...steps.map((s) => s.time), last.time];
      assert.ok(times.every((t) => /^\d\d:\d\d$/.test(t)));
      assert.deepEqual(times, [...new Set(times)].sort());
    }
  }
});
