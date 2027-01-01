import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import {
  buildTraBoard,
  findNextScheduledDeparture,
  formatBusEta,
  onRequestGet,
  trimSchedule
} from '../functions/api/transit.js';
import { mergeTransit, viewForStation } from '../src/utils/transitView.js';

// Minimal D1 stand-in on real SQLite, so the lease and quota SQL is exercised for real.
function fakeD1() {
  const sqlite = new DatabaseSync(':memory:');
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a),
    first: async () => sqlite.prepare(sql).get(...args) ?? null,
    all: async () => ({ results: sqlite.prepare(sql).all(...args) }),
    run: async () => sqlite.prepare(sql).run(...args)
  });
  return { prepare: (sql) => stmt(sql), batch: (list) => Promise.all(list.map((s) => s.run())), sqlite };
}

const realFetch = globalThis.fetch;
const realNow = Date.now;
let clock;
let calls;
let mode;
let env;

const body = (path) => {
  const id = path.match(/Station\/(\d{4})\?/)?.[1];
  if (path.includes('DailyStationTimetable')) {
    return { StationTimetables: [0, 1].map((d) => ({ Direction: d, TimeTables: [{ TrainNo: `${id}-${d}`, DepartureTime: '23:59' }] })) };
  }
  if (path.includes('StationLiveBoard')) {
    const ids = id ? [id] : ['3470', '3480'];
    return { StationLiveBoards: ids.map((s) => ({ StationID: s, TrainNo: `L${s}`, Direction: 0, ScheduleDepartureTime: '12:10:00', DelayTime: 3 })) };
  }
  if (path.includes('THSR')) return [{ TrainNo: '800', Direction: 1, DepartureTime: '23:50' }];
  if (path.includes('StopOfRoute')) return [{ RouteName: { Zh_tw: '201' }, Direction: 0, Stops: [{ StopUID: 'A', StopName: { Zh_tw: '高鐵雲林站' }, StopSequence: 1 }] }];
  if (path.includes('EstimatedTime')) return [{ RouteName: { Zh_tw: '201' }, Direction: 0, StopUID: 'A', StopName: { Zh_tw: '高鐵雲林站' }, StopStatus: 0, EstimateTime: 600 }];
  if (path.includes('Bus/Schedule')) return [{ RouteName: { Zh_tw: '201' }, Direction: 0, Timetables: [{ StopTimes: [{ StopUID: 'A', DepartureTime: '23:30' }] }] }];
  if (path.includes('Bike/Station')) return [{ StationUID: 'B', StationName: { Zh_tw: 'YouBike2.0_斗六' }, StationPosition: { PositionLat: 1, PositionLon: 2 } }];
  if (path.includes('Bike/Availability')) return [{ StationUID: 'B', AvailableRentBikes: 5, AvailableReturnBikes: 6 }];
  return [];
};

beforeEach(() => {
  clock = Date.parse('2027-01-04T04:00:00Z'); // Monday 12:00 in Taipei
  Date.now = () => clock;
  const RealDate = Date;
  globalThis.Date = class extends RealDate {
    constructor(...a) {
      super(...(a.length ? a : [clock]));
    }
    static now() {
      return clock;
    }
  };
  globalThis.Date.restore = () => (globalThis.Date = RealDate);
  calls = [];
  mode = 'ok';
  env = { DB: fakeD1(), TDX_CLIENT_ID: 'x', TDX_CLIENT_SECRET: 'y' };
  globalThis.fetch = async (url) => {
    if (String(url).includes('openid-connect')) return Response.json({ access_token: 't' });
    const path = decodeURIComponent(String(url));
    calls.push(path);
    if (mode === '429') return new Response('', { status: 429 });
    if (mode === 'nobatch' && /StationLiveBoard\?/.test(path)) return new Response('', { status: 400 });
    return Response.json(body(path));
  };
});
afterEach(() => {
  globalThis.Date.restore();
  Date.now = realNow;
  globalThis.fetch = realFetch;
});

async function get(station = 'douliu') {
  const jobs = [];
  const res = await onRequestGet({
    request: new Request(`https://x/api/transit?station=${station}`),
    env,
    waitUntil: (p) => jobs.push(p)
  });
  await Promise.all(jobs);
  assert.equal(res.headers.get('access-control-allow-origin'), '*');
  return res.json();
}
async function warmUp() {
  for (let i = 0; i < 5; i++) {
    await get();
    clock += 61_000;
  }
  return get();
}

test('creates its table, then fills every feed within 5 minutes at no more than 4 calls a minute', async () => {
  const first = await get();
  assert.equal(calls.length, 4);
  assert.equal(first.pending, true);
  assert.equal(first.tra.north[0].trainNo, 'L3470');
  assert.equal(first.bus201.toDouliu.mins, 10);
  clock += 30_000;
  await get();
  assert.equal(calls.length, 4);
  clock += 31_000;
  const full = await warmUp();
  assert.equal(full.pending, false);
  for (const s of Object.values(full.traByStation)) assert.equal(s.ready, true);
  assert.equal(full.thsr.north[0].trainNo, '800');
  assert.equal(full.youbike[0].rent, 5);
});

test('switching stations costs no TDX calls and returns that station', async () => {
  await warmUp();
  const before = calls.length;
  for (const s of ['dounan', 'linnei', 'shiliu', 'shigui', 'douliu']) {
    const d = await get(s);
    assert.equal(d.station.key, s);
    assert.ok(d.tra.south[0].trainNo.startsWith(d.station.id));
  }
  assert.equal(calls.length, before);
});

test('concurrent visitors share one refresh', async () => {
  await warmUp();
  clock += 61_000;
  const before = calls.length;
  await Promise.all(Array.from({ length: 20 }, () => get()));
  const fresh = calls.slice(before);
  assert.ok(fresh.length <= 4);
  assert.equal(new Set(fresh).size, fresh.length);
});

test('steady polling stays within the quota in every 60s window', async () => {
  await warmUp();
  const at = [];
  for (let t = 0; t < 20 * 60; t += 10) {
    const before = calls.length;
    await get();
    for (let i = before; i < calls.length; i++) at.push(clock);
    clock += 10_000;
  }
  for (const t of at) assert.ok(at.filter((x) => x >= t && x < t + 60_000).length <= 4);
  assert.ok(at.length / 20 <= 3.2, `${at.length / 20} calls/min`);
});

test('on 429: no retry, old data stays with its real age, then falls back to the timetable', async () => {
  await warmUp();
  mode = '429';
  clock += 120_000;
  const before = calls.length;
  await get();
  assert.ok(calls.length - before <= 2);
  const old = await get();
  assert.equal(calls.length - before <= 2, true);
  assert.equal(old.source, 'tdx_live');
  assert.ok(clock - Date.parse(old.freshness.bus) >= 120_000);
  clock += 15 * 60_000;
  const d = await get();
  assert.equal(d.source, 'schedule_ref');
  assert.equal(d.freshness.tra, null);
  assert.equal(d.tra.south[0].live, false);
  assert.equal(d.busRoutes['201'].directions[0].stops[0].statusText, '時刻表');
  assert.equal(d.busRoutes['201'].directions[0].stops[0].nextSchedule, '23:30');
  assert.equal(d.busRoutes['201'].directions[0].nextDeparture, '23:30');
});

test('falls back to one station at a time if TDX rejects the combined live board query', async () => {
  mode = 'nobatch';
  for (let i = 0; i < 12; i++) {
    await get();
    clock += 50_000;
  }
  await get(); // refreshes the last station in the background
  const d = await get();
  for (const s of Object.values(d.traByStation)) assert.ok(s.updatedAt);
});

test('without credentials or a database it still answers', async () => {
  env = {};
  const d = await get('dounan');
  assert.equal(d.source, 'schedule_ref');
  assert.equal(d.station.key, 'dounan');
  assert.equal((await get('constructor')).station.key, 'douliu');
});

test('bus timetable honours the weekday and never borrows another stop', () => {
  const sched = trimSchedule([
    {
      RouteName: { Zh_tw: '201' },
      Direction: 0,
      Timetables: [
        { ServiceDay: { Sunday: 1 }, StopTimes: [{ StopUID: 'A', DepartureTime: '09:00' }] },
        { ServiceDay: { Monday: 1 }, StopTimes: [{ StopUID: 'A', DepartureTime: '10:00' }] }
      ]
    }
  ]);
  const next = (stop, day) => findNextScheduledDeparture(sched, '201', 0, stop, '08:00', day);
  assert.equal(next({ uid: 'A' }, 1), '10:00');
  assert.equal(next({ uid: 'A' }, 0), '09:00');
  assert.equal(next({ uid: 'B', name: '別站' }, 1), null);
  assert.equal(next(null, 1), '10:00');
});

test('ETA counts down with snapshot age; trains handle midnight and departed services', () => {
  const stop = { StopStatus: 0, EstimateTime: 600 };
  assert.equal(formatBusEta(stop, 240).mins, 6);
  assert.equal(formatBusEta(stop, 700).status, 'idle');
  const row = (trainNo, time, delay = 0) => ({ trainNo, time, delay, direction: 0 });
  const b = buildTraBoard([row('gone', '23:50'), row('late', '23:55', 15)], [{ trainNo: 'am', time: '05:00', direction: 0 }], '00:03');
  assert.deepEqual(b.north.map((t) => t.trainNo), ['late', 'am']);
});

test('page never shows another station, and keeps good data over a bare fallback', () => {
  const old = { station: { key: 'douliu' }, tra: { north: [1] } };
  assert.equal(viewForStation(old, 'dounan').tra, null);
  const good = { traByStation: { dounan: { north: [2], updatedAt: null } } };
  assert.deepEqual(viewForStation(good, 'dounan').tra.north, [2]);
  assert.equal(mergeTransit(good, old), good);
});
