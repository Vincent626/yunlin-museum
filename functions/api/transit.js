import { corsHeaders, corsPreflight, json } from './_lib/auth.js';
import { HOUR, MIN, isPending, loadSnapshots, pruneDatedSnapshots, refreshDueFeeds } from './_lib/transitStore.js';

const TRANSIT_CORS = corsHeaders('GET, OPTIONS');

export function onRequestOptions() {
  return corsPreflight('GET, OPTIONS');
}

const TRA_STATIONS = {
  linnei: { id: '3450', name: '林內車站' },
  shiliu: { id: '3460', name: '石榴車站' },
  douliu: { id: '3470', name: '斗六車站' },
  dounan: { id: '3480', name: '斗南車站' },
  shigui: { id: '3490', name: '石龜車站' }
};

const THSR_YUNLIN_ID = '1047';

const BUS_ROUTES_META = {
  '201': {
    id: '201',
    name: '201 高鐵快捷公車',
    operator: '統聯客運',
    note: '高鐵雲林站 ⇄ 臺鐵斗六火車站 ⇄ 雲科大（適用雲林 TPASS）',
    dirLabels: { 0: '往 斗六／雲科大', 1: '往 高鐵雲林站' }
  },
  Y01: {
    id: 'Y01',
    name: '台灣好行 Y01 斗六古坑線',
    operator: '嘉義客運',
    note: '斗六火車站 ⇄ 綠色隧道 ⇄ 劍湖山 ⇄ 華山咖啡大街',
    dirLabels: { 0: '去程（往 華山）', 1: '返程（往 斗六）' }
  },
  Y02: {
    id: 'Y02',
    name: '台灣好行 Y02 北港虎尾線',
    operator: '台西客運',
    // Kept (empty) so the game's API contract does not change.
    discontinued: true,
    note: '已於 2027-01-01 停駛',
    dirLabels: { 0: '去程（往 北港）', 1: '返程（往 斗六／高鐵）' }
  }
};

// Map real bus stop keywords to 6 Realms & 20 Towns so riders can jump straight to missions
const STOP_REALM_HINTS = [
  { keywords: ['高鐵雲林', '雲林高鐵'], realmId: 'tian', townId: 'huwei', label: '田境・高鐵門戶' },
  { keywords: ['持法媽祖', '頂溪', '布袋戲', '虎尾', '糖廠', '農博', '毛巾'], realmId: 'tian', townId: 'huwei', label: '田境・虎尾任務' },
  { keywords: ['斗六火車站', '斗六車站', '斗六轉運', '雲林科技大學', '雲科大', '行啟', '太平老街'], realmId: 'lin', townId: 'douliu', label: '林境・斗六任務' },
  { keywords: ['綠色隧道', '古坑', '劍湖山', '華山', '荷苞', '草嶺'], realmId: 'yun', townId: 'gukeng', label: '雲境・古坑任務' },
  { keywords: ['北港', '朝天宮'], realmId: 'miao', townId: 'beigang', label: '廟境・北港任務' },
  { keywords: ['西螺'], realmId: 'xi', townId: 'xiluo', label: '溪境・西螺任務' },
  { keywords: ['三條崙', '四湖', '海清宮', '台西', '口湖', '麥寮'], realmId: 'hai', townId: 'sihu', label: '海境・海線任務' },
  { keywords: ['斗南', '他里霧'], realmId: 'tian', townId: 'dounan', label: '田境・斗南任務' },
  { keywords: ['林內'], realmId: 'yun', townId: 'linnei', label: '雲境・林內任務' },
  { keywords: ['土庫'], realmId: 'tian', townId: 'tuku', label: '田境・土庫任務' },
  { keywords: ['元長'], realmId: 'tian', townId: 'yuanchang', label: '田境・元長任務' }
];

function matchStopRealmHint(stopName = '') {
  for (const h of STOP_REALM_HINTS) {
    if (h.keywords.some((kw) => stopName.includes(kw))) {
      return { realmId: h.realmId, townId: h.townId, label: h.label };
    }
  }
  return null;
}

function getTaipeiNowHHMM() {
  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Taipei',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
  return fmt.format(new Date()); // "HH:MM"
}

function getTaipeiDate() {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Taipei',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
  return fmt.format(new Date()); // "YYYY-MM-DD"
}

async function getTdxToken(env) {
  const clientId = env.TDX_CLIENT_ID;
  const clientSecret = env.TDX_CLIENT_SECRET;
  if (!clientId || !clientSecret) return null;

  const cache = typeof caches !== 'undefined' ? caches.default : null;
  const cacheKey = new Request('https://tdx-token.internal/v1');
  if (cache) {
    const cached = await cache.match(cacheKey);
    if (cached) {
      const data = await cached.json().catch(() => null);
      if (data?.access_token) return data.access_token;
    }
  }

  const res = await fetch(
    'https://tdx.transportdata.tw/auth/realms/TDXConnect/protocol/openid-connect/token',
    {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: clientId,
        client_secret: clientSecret
      })
    }
  );
  if (!res.ok) return null;
  const data = await res.json().catch(() => null);
  if (!data?.access_token) return null;

  if (cache) {
    const ttl = Math.max(300, Math.min(43200, Number(data.expires_in || 43200) - 600));
    await cache.put(
      cacheKey,
      new Response(JSON.stringify({ access_token: data.access_token }), {
        headers: {
          'content-type': 'application/json',
          'cache-control': `public, max-age=${ttl}`
        }
      })
    );
  }
  return data.access_token;
}

// ageSec: seconds since the ETA snapshot was fetched, so countdowns stay honest between refreshes.
export function formatBusEta(stop, ageSec = 0) {
  if (!stop) return null;
  const stopName = stop.StopName?.Zh_tw || '';
  const status = Number(stop.StopStatus);
  if (status === 0 && stop.EstimateTime != null) {
    const remaining = Number(stop.EstimateTime) - ageSec;
    if (remaining < -60) return { stopName, mins: null, statusText: '更新中', status: 'idle' };
    const mins = Math.max(0, Math.round(remaining / 60));
    return { stopName, mins, statusText: mins <= 1 ? '即將進站' : `約 ${mins} 分鐘`, status: 'live' };
  }
  const map = { 1: '尚未發車', 2: '交管不停靠', 3: '末班車已過', 4: '今日未營運' };
  return { stopName, mins: null, statusText: map[status] || '暫無動態', status: 'idle' };
}

// stop: { uid, name } for that stop's own time, or null for the route's first stop.
// Returns null when the timetable does not list the stop (never borrows another stop's time).
export function findNextScheduledDeparture(schedule, routeId, direction, stop, nowHHMM, weekday) {
  const times = [];
  for (const sched of schedule) {
    if (sched.route !== routeId || sched.dir !== Number(direction)) continue;
    for (const trip of sched.trips) {
      if (trip.days && !trip.days.includes(weekday)) continue;
      const hit = stop
        ? trip.stops.find((x) => (stop.uid && x[0] === stop.uid) || x[1] === stop.name)
        : trip.stops[0];
      if (hit?.[2] && hit[2] >= nowHHMM) times.push(hit[2]);
    }
  }
  return times.sort()[0] || null;
}

function buildRouteDirections(routeId, stopOfRouteList, etaList, etaAgeSec, scheduleList, nowHHMM, weekday) {
  const meta = BUS_ROUTES_META[routeId];
  const etaForRoute = etaList.filter((e) => e.RouteName?.Zh_tw === routeId);
  const routeDefs = stopOfRouteList.filter((r) => r.RouteName?.Zh_tw === routeId);

  const directions = {};
  [0, 1].forEach((dir) => {
    const def = routeDefs.find((r) => Number(r.Direction) === dir);
    const rawStops = Array.isArray(def?.Stops)
      ? [...def.Stops].sort((a, b) => Number(a.StopSequence) - Number(b.StopSequence))
      : [];

    // Fallback to ETA list if StopOfRoute wasn't returned for this direction
    const sourceStops =
      rawStops.length > 0
        ? rawStops
        : etaForRoute
            .filter((e) => Number(e.Direction) === dir)
            .sort((a, b) => Number(a.StopSequence || 0) - Number(b.StopSequence || 0));

    const stops = sourceStops.map((s, idx) => {
      const sName = s.StopName?.Zh_tw || '';
      const etaMatch =
        etaForRoute.find((e) => Number(e.Direction) === dir && s.StopUID && e.StopUID === s.StopUID) ||
        etaForRoute.find((e) => Number(e.Direction) === dir && (e.StopName?.Zh_tw || '') === sName);

      const etaInfo = formatBusEta(etaMatch || (s.StopStatus != null ? s : null), etaAgeSec);
      let nextSchedule = null;
      if (!etaInfo || etaInfo.status !== 'live') {
        nextSchedule = findNextScheduledDeparture(
          scheduleList,
          routeId,
          dir,
          { uid: s.StopUID, name: sName },
          nowHHMM,
          weekday
        );
      }

      const lat = s.StopPosition?.PositionLat ?? null;
      const lon = s.StopPosition?.PositionLon ?? null;

      return {
        seq: Number(s.StopSequence || idx + 1),
        stopUid: s.StopUID || `${routeId}-${dir}-${idx}`,
        name: sName,
        lat,
        lon,
        mins: etaInfo?.mins ?? null,
        status: etaInfo?.status || 'idle',
        statusText: etaInfo?.statusText || (nextSchedule ? '時刻表' : '暫無動態'),
        nextSchedule,
        realmHint: matchStopRealmHint(sName)
      };
    });

    directions[dir] = {
      label: meta.dirLabels[dir] || (dir === 0 ? '去程' : '返程'),
      nextDeparture: findNextScheduledDeparture(scheduleList, routeId, dir, null, nowHHMM, weekday),
      stops
    };
  });

  return {
    id: routeId,
    name: meta.name,
    discontinued: Boolean(meta.discontinued),
    operator: meta.operator,
    note: meta.note,
    directions
  };
}

function buildFallbackPayload(stationKey) {
  const st = TRA_STATIONS[stationKey] || TRA_STATIONS.douliu;
  return {
    ok: true,
    source: 'schedule_ref',
    updatedAt: new Date().toISOString(),
    station: { key: stationKey, ...st },
    tra: {
      stationName: st.name,
      north: [],
      south: [],
      note: '可點擊右側開啟臺鐵即時到離站動態'
    },
    bus201: {
      route: '201 高鐵快捷公車（統聯客運）',
      note: '高鐵雲林站 ⇄ 臺鐵斗六火車站 ⇄ 雲科大（約 25–40 分鐘一班，適用雲林 TPASS）',
      toDouliu: null,
      toThsr: null
    },
    shuttles: [
      { id: 'Y01', name: '台灣好行 Y01 斗六古坑線', operator: '嘉義客運', next: null },
      { id: 'Y02', name: '台灣好行 Y02 北港虎尾線', operator: '台西客運', discontinued: true, next: null }
    ],
    busRoutes: {},
    thsr: {
      stationName: '高鐵雲林站',
      north: [],
      south: []
    },
    pending: false,
    freshness: { bus: null, tra: null, bike: null }
  };
}

const TDX = 'https://tdx.transportdata.tw/api/basic';
const ROUTE_FILTER = encodeURIComponent(
  Object.keys(BUS_ROUTES_META)
    .filter((id) => !BUS_ROUTES_META[id].discontinued)
    .map((id) => `RouteName/Zh_tw eq '${id}'`)
    .join(' or ')
);
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// Live data older than this is not shown as live; the page falls back to timetables.
const MAX_STALE = { eta: 5 * MIN, gps: 3 * MIN, tra: 10 * MIN, bike: 30 * MIN };
const TRA_SINGLE_TTL = 45_000;
const FIRST_LOAD_WAIT = 5000;

const hhmm = (v) => String(v || '').slice(0, 5);
const toMinutes = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));

async function getTdx(path, token) {
  const res = await fetch(`${TDX}${path}`, {
    headers: { authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(6000)
  });
  if (!res.ok) {
    if (res.status === 401 && typeof caches !== 'undefined') {
      await caches.default.delete(new Request('https://tdx-token.internal/v1'));
    }
    return { status: res.status, body: null };
  }
  return { status: res.status, body: await res.json().catch(() => null) };
}

// Loader for feeds that must not be replaced by an empty list.
function listFeed(key, ttl, path, pick, { allowEmpty = false } = {}) {
  return {
    key,
    ttl,
    load: async (getToken) => {
      const { status, body } = await getTdx(path, await getToken());
      if (!body) return { status: status === 200 ? 0 : status };
      const data = pick(body);
      return Array.isArray(data) && (allowEmpty || data.length > 0) ? { data } : { status: 200 };
    }
  };
}

const asList = (body) => (Array.isArray(body) ? body : null);

export function trimSchedule(body) {
  return asList(body)?.map((s) => ({
    route: s.RouteName?.Zh_tw || '',
    dir: Number(s.Direction),
    trips: (s.Timetables || []).map((t) => ({
      days: t.ServiceDay ? WEEKDAYS.flatMap((d, i) => (Number(t.ServiceDay[d]) ? [i] : [])) : null,
      stops: [...(t.StopTimes || [])]
        .sort((a, b) => Number(a.StopSequence || 0) - Number(b.StopSequence || 0))
        .map((x) => [x.StopUID || '', x.StopName?.Zh_tw || '', hhmm(x.DepartureTime || x.ArrivalTime)])
    }))
  }));
}

function trimTraDay(body) {
  return asList(body?.StationTimetables)?.flatMap((grp) =>
    (grp.TimeTables || [])
      .filter((t) => Number(t.SuspendedFlag || 0) === 0)
      .map((t) => ({
        trainNo: t.TrainNo,
        type: t.TrainTypeName?.Zh_tw || '列車',
        dest: t.DestinationStationName?.Zh_tw || t.EndingStationName?.Zh_tw || t.TripHeadsign || '',
        direction: Number(t.Direction ?? grp.Direction),
        time: hhmm(t.DepartureTime || t.ArrivalTime)
      }))
      .filter((t) => t.time)
  );
}

function trimTraLive(t) {
  return {
    trainNo: t.TrainNo,
    type: t.TrainTypeName?.Zh_tw || '列車',
    dest: t.EndingStationName?.Zh_tw || '',
    direction: Number(t.Direction), // 0 = 順行(北上), 1 = 逆行(南下)
    time: hhmm(t.ScheduleDepartureTime),
    delay: Number(t.DelayTime || 0)
  };
}

// One call covers every Yunlin station. If TDX rejects the combined query, remember that
// and refresh the least recently updated station each time instead.
function traLiveFeed(prev) {
  const ids = Object.values(TRA_STATIONS).map((s) => s.id);
  const single = prev?.mode === 'single';
  return {
    key: 'tra-live',
    ttl: single ? TRA_SINGLE_TTL : 2 * MIN,
    load: async (getToken) => {
      const token = await getToken();
      const at = Date.now();
      if (single) {
        const id = [...ids].sort((a, b) => (prev.stations[a]?.at || 0) - (prev.stations[b]?.at || 0))[0];
        const { status, body } = await getTdx(`/v3/Rail/TRA/StationLiveBoard/Station/${id}?%24format=JSON`, token);
        const rows = asList(body?.StationLiveBoards);
        if (!rows) return { status: status === 200 ? 0 : status };
        return { data: { mode: 'single', stations: { ...prev.stations, [id]: { at, rows: rows.map(trimTraLive) } } } };
      }
      const filter = encodeURIComponent(ids.map((id) => `StationID eq '${id}'`).join(' or '));
      const { status, body } = await getTdx(
        `/v3/Rail/TRA/StationLiveBoard?%24filter=${filter}&%24format=JSON`,
        token
      );
      if (status === 400 || status === 404) return { data: { mode: 'single', stations: {} }, at: 0 };
      const rows = asList(body?.StationLiveBoards);
      if (!rows) return { status: status === 200 ? 0 : status };
      const stations = Object.fromEntries(
        ids.map((id) => [id, { at, rows: rows.filter((r) => r.StationID === id).map(trimTraLive) }])
      );
      return { data: { mode: 'batch', stations } };
    }
  };
}

function buildFeeds(stationKey, today, snaps) {
  const traDay = (key) =>
    listFeed(
      `tra-day:${key}:${today}`,
      24 * HOUR,
      `/v3/Rail/TRA/DailyStationTimetable/Today/Station/${TRA_STATIONS[key].id}?%24format=JSON`,
      trimTraDay
    );
  const bus = (name, query = '') => `/v2/Bus/${name}/City/YunlinCounty?%24filter=${ROUTE_FILTER}${query}&%24format=JSON`;
  return [
    traDay(stationKey),
    listFeed('bus-stops', 12 * HOUR, bus('StopOfRoute'), (b) =>
      asList(b)?.map((r) => ({
        RouteName: { Zh_tw: r.RouteName?.Zh_tw },
        Direction: r.Direction,
        Stops: (r.Stops || []).map((x) => ({
          StopUID: x.StopUID,
          StopName: { Zh_tw: x.StopName?.Zh_tw },
          StopSequence: x.StopSequence,
          StopPosition: x.StopPosition
        }))
      }))
    ),
    listFeed(
      'bus-eta',
      MIN,
      bus('EstimatedTimeOfArrival'),
      (b) =>
        asList(b)?.map((e) => ({
          RouteName: { Zh_tw: e.RouteName?.Zh_tw },
          Direction: e.Direction,
          StopUID: e.StopUID,
          StopName: { Zh_tw: e.StopName?.Zh_tw },
          StopSequence: e.StopSequence,
          StopStatus: e.StopStatus,
          EstimateTime: e.EstimateTime
        })),
      { allowEmpty: true }
    ),
    traLiveFeed(snaps['tra-live']?.data),
    listFeed(
      `thsr:${today}`,
      6 * HOUR,
      `/v2/Rail/THSR/DailyTimetable/Station/${THSR_YUNLIN_ID}/${today}?%24format=JSON`,
      (b) =>
        asList(b)?.map((t) => ({
          trainNo: t.TrainNo,
          dest: t.EndingStationName?.Zh_tw || '',
          direction: Number(t.Direction),
          time: hhmm(t.DepartureTime)
        }))
    ),
    listFeed(
      'bus-gps',
      MIN,
      bus('RealTimeByFrequency'),
      (b) =>
        asList(b)
          ?.filter((x) => Number(x.DutyStatus) !== 2)
          .map((x) => ({
            route: x.RouteName?.Zh_tw,
            plateNumb: x.PlateNumb || '',
            direction: Number(x.Direction || 0),
            lat: x.BusPosition?.PositionLat ?? null,
            lon: x.BusPosition?.PositionLon ?? null,
            speed: Number(x.Speed || 0)
          })),
      { allowEmpty: true }
    ),
    ...Object.keys(TRA_STATIONS)
      .filter((k) => k !== stationKey)
      .map(traDay),
    listFeed('bus-schedule', 12 * HOUR, bus('Schedule'), trimSchedule),
    listFeed('bike-static', 24 * HOUR, '/v2/Bike/Station/City/YunlinCounty?%24format=JSON', (b) =>
      asList(b)
        ?.map((st) => ({
          uid: st.StationUID,
          name: (st.StationName?.Zh_tw || '').replace(/^YouBike2\.0_/, ''),
          lat: st.StationPosition?.PositionLat ?? null,
          lon: st.StationPosition?.PositionLon ?? null
        }))
        .filter((x) => x.name && x.lat != null && x.lon != null)
    ),
    listFeed('bike-avail', 3 * MIN, '/v2/Bike/Availability/City/YunlinCounty?%24format=JSON', (b) =>
      asList(b)?.map((a) => [
        a.StationUID,
        a.AvailableRentBikes ?? null,
        a.AvailableReturnBikes ?? null,
        a.ServiceStatus ?? 1
      ])
    )
  ];
}

export function buildTraBoard(liveRows, dayRows, nowHHMM) {
  const now = toMinutes(nowHHMM);
  // Signed minutes from now, so a 23:58 train is 5 minutes ago (not 23 hours ahead) at 00:03.
  const offset = (t) => ((toMinutes(t) - now + 2160) % 1440) - 720;
  const seen = new Set(liveRows.map((t) => t.trainNo));
  const trains = [
    ...liveRows
      .filter((t) => t.time)
      .map((t) => ({ ...t, live: true, in: offset(t.time) }))
      .filter((t) => t.in + t.delay >= -1),
    ...dayRows
      .filter((t) => t.time >= nowHHMM && !seen.has(t.trainNo))
      .map((t) => ({ ...t, delay: 0, live: false, in: toMinutes(t.time) - now }))
  ].sort((a, b) => a.in - b.in);
  const pick = (dir) =>
    trains
      .filter((t) => t.direction === dir)
      .slice(0, 3)
      .map(({ in: _in, ...t }) => t);
  return { north: pick(0), south: pick(1) };
}

export function buildPayload(stationKey, snaps, { now, nowHHMM, today }) {
  const weekday = new Date(`${today}T00:00:00Z`).getUTCDay();
  const dataOf = (key) => snaps[key]?.data || [];
  const fresh = (key, maxAge) => Boolean(snaps[key]?.data) && now - snaps[key].at <= maxAge;

  const traSnap = snaps['tra-live']?.data?.stations || {};
  const traByStation = {};
  for (const [key, st] of Object.entries(TRA_STATIONS)) {
    const live = traSnap[st.id];
    const isLive = Boolean(live) && now - live.at <= MAX_STALE.tra;
    const dayKey = `tra-day:${key}:${today}`;
    traByStation[key] = {
      stationName: st.name,
      ready: isLive || Boolean(snaps[dayKey]?.data),
      updatedAt: isLive ? new Date(live.at).toISOString() : null,
      ...buildTraBoard(isLive ? live.rows : [], dataOf(dayKey), nowHHMM)
    };
  }

  const busLive = fresh('bus-eta', MAX_STALE.eta);
  const eta = busLive ? dataOf('bus-eta') : [];
  const etaAge = busLive ? Math.round((now - snaps['bus-eta'].at) / 1000) : 0;
  const gps = fresh('bus-gps', MAX_STALE.gps) ? dataOf('bus-gps') : [];
  const busRoutes = Object.fromEntries(
    Object.keys(BUS_ROUTES_META).map((id) => [
      id,
      {
        ...buildRouteDirections(id, dataOf('bus-stops'), eta, etaAge, dataOf('bus-schedule'), nowHHMM, weekday),
        activeBuses: gps.filter((b) => b.route === id).map(({ route: _route, ...b }) => b)
      }
    ])
  );

  const nameOf = (s) => s.StopName?.Zh_tw || '';
  const etaOf = (id) => eta.filter((s) => s.RouteName?.Zh_tw === id);
  const find201 = (dir, name) => etaOf('201').find((s) => Number(s.Direction) === dir && nameOf(s).includes(name));
  const shuttleNext = (id, names) => {
    const stops = etaOf(id);
    return formatBusEta(
      stops.find((s) => Number(s.StopStatus) === 0 && s.EstimateTime != null) ||
        stops.find((s) => names.some((n) => nameOf(s).includes(n))) ||
        stops[0],
      etaAge
    );
  };

  const thsr = dataOf(`thsr:${today}`)
    .filter((t) => t.time >= nowHHMM)
    .sort((a, b) => a.time.localeCompare(b.time));
  const thsrOf = (dir) =>
    thsr
      .filter((t) => t.direction === dir)
      .slice(0, 3)
      .map(({ trainNo, dest, time }) => ({ trainNo, dest, time }));

  const bikeLive = fresh('bike-avail', MAX_STALE.bike);
  const avail = new Map((bikeLive ? dataOf('bike-avail') : []).map((a) => [a[0], a]));
  const youbike = dataOf('bike-static').map((st) => {
    const a = avail.get(st.uid);
    return { ...st, rent: a?.[1] ?? null, return: a?.[2] ?? null, status: a?.[3] ?? 1 };
  });

  const iso = (key) => new Date(snaps[key].at).toISOString();
  const freshness = {
    bus: busLive ? iso('bus-eta') : null,
    tra: traByStation[stationKey].updatedAt,
    bike: bikeLive ? iso('bike-avail') : null
  };
  const { stationName, north, south } = traByStation[stationKey];

  return {
    ok: true,
    source: freshness.bus || freshness.tra ? 'tdx_live' : 'schedule_ref',
    updatedAt: new Date(now).toISOString(),
    nowHHMM,
    freshness,
    station: { key: stationKey, ...TRA_STATIONS[stationKey] },
    tra: { stationName, north, south },
    traByStation,
    bus201: {
      route: '201 高鐵快捷公車（統聯客運）',
      note: '高鐵雲林站 ⇄ 臺鐵斗六火車站 ⇄ 雲科大（適用雲林 TPASS）',
      toDouliu: formatBusEta(find201(0, '高鐵雲林') || find201(0, '斗六火車站'), etaAge),
      toThsr: formatBusEta(find201(1, '斗六火車站'), etaAge)
    },
    shuttles: [
      { id: 'Y01', name: '台灣好行 Y01 斗六古坑線', operator: '嘉義客運', next: shuttleNext('Y01', ['斗六']) },
      { id: 'Y02', name: '台灣好行 Y02 北港虎尾線', operator: '台西客運', discontinued: true, next: null }
    ],
    busRoutes,
    youbike,
    thsr: { stationName: '高鐵雲林站', north: thsrOf(1), south: thsrOf(0) }
  };
}

// Without these the page has little to show, so the first visitor waits for the refresh.
function needsWait(snaps, now, feeds) {
  const tooOld = (key, maxAge) => !snaps[key]?.data || now - snaps[key].at > maxAge;
  return !snaps[feeds[0].key]?.data || tooOld('bus-eta', MAX_STALE.eta) || tooOld('tra-live', MAX_STALE.tra);
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const rawStation = (new URL(request.url).searchParams.get('station') || 'douliu').toLowerCase();
  const stationKey = Object.hasOwn(TRA_STATIONS, rawStation) ? rawStation : 'douliu';

  const cache = typeof caches !== 'undefined' ? caches.default : null;
  const edgeCacheKey = new Request(`https://transit-cache.internal/v11?station=${stationKey}`);
  const cachedRes = await cache?.match(edgeCacheKey);
  if (cachedRes) return cachedRes;

  try {
    const db = env.DB;
    const today = getTaipeiDate();
    let snaps = await loadSnapshots(db);
    let tokenPromise = null;
    const getToken = async () => {
      tokenPromise ||= getTdxToken(env);
      const token = await tokenPromise;
      if (!token) throw new Error('tdx_token_unavailable');
      return token;
    };
    const feeds = buildFeeds(stationKey, today, snaps).map((f) => ({ ...f, load: () => f.load(getToken) }));

    const canRefresh = Boolean(env.TDX_CLIENT_ID && env.TDX_CLIENT_SECRET);
    if (canRefresh) {
      const job = refreshDueFeeds({ db, env, feeds, snaps }).then(async (statuses) => {
        if (statuses[`thsr:${today}`] === 200) await pruneDatedSnapshots(db, today);
      });
      const settled = job.catch(() => {});
      context.waitUntil(settled);
      if (needsWait(snaps, Date.now(), feeds)) {
        await Promise.race([settled, new Promise((r) => setTimeout(r, FIRST_LOAD_WAIT))]);
        snaps = await loadSnapshots(db);
      }
    }

    const payload = buildPayload(stationKey, snaps, { now: Date.now(), nowHHMM: getTaipeiNowHHMM(), today });
    // Tells the page that some feeds have never loaded yet and to check back soon.
    payload.pending = canRefresh && feeds.some((f) => isPending(f, snaps[f.key], Date.now()));

    const res = json(payload, 200, {
      ...TRANSIT_CORS,
      'cache-control': payload.pending ? 'no-store' : 'public, max-age=15'
    });
    if (cache && !payload.pending) await cache.put(edgeCacheKey, res.clone());
    return res;
  } catch {
    return json(buildFallbackPayload(stationKey), 200, TRANSIT_CORS);
  }
}
