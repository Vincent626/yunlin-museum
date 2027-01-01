import { corsHeaders, corsPreflight, json } from './_lib/auth.js';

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
    note: '斗六 ⇄ 高鐵雲林站 ⇄ 虎尾 ⇄ 北港朝天宮',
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

async function fetchBikeStations(headers) {
  const cache = typeof caches !== 'undefined' ? caches.default : null;
  const key = new Request('https://tdx-bike-static.internal/yunlin-v1');
  if (cache) {
    const hit = await cache.match(key);
    if (hit) {
      const parsed = await hit.json().catch(() => null);
      if (Array.isArray(parsed)) return parsed;
    }
  }
  const res = await fetchTdx(
    'https://tdx.transportdata.tw/api/basic/v2/Bike/Station/City/YunlinCounty?%24format=JSON',
    headers
  );
  const list = res.ok ? await res.json().catch(() => []) : [];
  const safe = Array.isArray(list) ? list : [];
  if (cache && safe.length > 0) {
    await cache.put(
      key,
      new Response(JSON.stringify(safe), {
        headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=43200' }
      })
    );
  }
  return safe;
}

async function fetchBusStaticData(headers) {
  const cache = typeof caches !== 'undefined' ? caches.default : null;
  const staticKey = new Request('https://tdx-bus-static.internal/yunlin-v3');
  if (cache) {
    const hit = await cache.match(staticKey);
    if (hit) {
      const parsed = await hit.json().catch(() => null);
      if (parsed && Array.isArray(parsed.stopOfRoute) && parsed.stopOfRoute.length > 0) return parsed;
    }
  }

  const filter = encodeURIComponent(
    "RouteName/Zh_tw eq '201' or RouteName/Zh_tw eq 'Y01' or RouteName/Zh_tw eq 'Y02'"
  );
  const stopsRes = await fetchTdx(
    `https://tdx.transportdata.tw/api/basic/v2/Bus/StopOfRoute/City/YunlinCounty?%24filter=${filter}&%24format=JSON`,
    headers
  ).catch(() => null);
  await sleep(160);
  const schedRes = await fetchTdx(
    `https://tdx.transportdata.tw/api/basic/v2/Bus/Schedule/City/YunlinCounty?%24filter=${filter}&%24format=JSON`,
    headers
  ).catch(() => null);

  const stopOfRoute = stopsRes && stopsRes.ok ? await stopsRes.json().catch(() => []) : [];
  const schedule = schedRes && schedRes.ok ? await schedRes.json().catch(() => []) : [];
  const bundle = {
    stopOfRoute: Array.isArray(stopOfRoute) ? stopOfRoute : [],
    schedule: Array.isArray(schedule) ? schedule : []
  };

  if (cache && bundle.stopOfRoute.length > 0) {
    await cache.put(
      staticKey,
      new Response(JSON.stringify(bundle), {
        headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=21600' }
      })
    );
  }
  return bundle;
}

function formatBusEta(stop) {
  if (!stop) return null;
  const status = Number(stop.StopStatus);
  if (status === 0 && stop.EstimateTime != null) {
    const mins = Math.max(0, Math.round(Number(stop.EstimateTime) / 60));
    return {
      stopName: stop.StopName?.Zh_tw || '',
      mins,
      statusText: mins <= 1 ? '即將進站' : `約 ${mins} 分鐘`,
      status: 'live'
    };
  }
  const map = { 1: '尚未發車', 2: '交管不停靠', 3: '末班車已過', 4: '今日未營運' };
  return {
    stopName: stop.StopName?.Zh_tw || '',
    mins: null,
    statusText: map[status] || '暫無動態',
    status: 'idle'
  };
}

function findNextScheduledDeparture(scheduleList, routeId, direction, stopName, nowHHMM) {
  const matching = scheduleList.filter(
    (s) => s.RouteName?.Zh_tw === routeId && Number(s.Direction) === Number(direction)
  );
  const times = [];
  for (const routeSched of matching) {
    const timetables = Array.isArray(routeSched.Timetables) ? routeSched.Timetables : [];
    for (const tt of timetables) {
      const stopTimes = Array.isArray(tt.StopTimes) ? tt.StopTimes : [];
      const st =
        stopTimes.find((x) => (x.StopName?.Zh_tw || '') === stopName) ||
        stopTimes[0];
      const dep = String(st?.DepartureTime || st?.ArrivalTime || '').slice(0, 5);
      if (dep && dep >= nowHHMM) times.push(dep);
    }
  }
  times.sort();
  return times[0] || null;
}

function buildRouteDirections(routeId, stopOfRouteList, etaList, scheduleList, nowHHMM) {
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

      const etaInfo = formatBusEta(etaMatch || (s.StopStatus != null ? s : null));
      let nextSchedule = null;
      if (!etaInfo || etaInfo.status !== 'live') {
        nextSchedule = findNextScheduledDeparture(scheduleList, routeId, dir, sName, nowHHMM);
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
        statusText: etaInfo?.statusText || '暫無動態',
        nextSchedule,
        realmHint: matchStopRealmHint(sName)
      };
    });

    directions[dir] = {
      label: meta.dirLabels[dir] || (dir === 0 ? '去程' : '返程'),
      stops
    };
  });

  return {
    id: routeId,
    name: meta.name,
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
      { id: 'Y02', name: '台灣好行 Y02 北港虎尾線', operator: '台西客運', next: null }
    ],
    busRoutes: {},
    thsr: {
      stationName: '高鐵雲林站',
      north: [],
      south: []
    }
  };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchTdx(url, headers) {
  const delays = [400, 900];
  let res = await fetch(url, { headers });
  for (let i = 0; i < delays.length && res.status === 429; i++) {
    const jitter = Math.floor(Math.random() * 150);
    await sleep(delays[i] + jitter);
    res = await fetch(url, { headers });
  }
  return res;
}

async function fetchJsonCached(cacheKeyUrl, tdxUrl, headers, ttlSeconds, isValid) {
  const cache = typeof caches !== 'undefined' ? caches.default : null;
  const key = new Request(cacheKeyUrl);
  if (cache) {
    const hit = await cache.match(key);
    if (hit) {
      const parsed = await hit.json().catch(() => null);
      if (parsed && (!isValid || isValid(parsed))) {
        return { ok: true, status: 200, cached: true, data: parsed };
      }
    }
  }
  const res = await fetchTdx(tdxUrl, headers).catch(() => null);
  if (!res || !res.ok) {
    return { ok: false, status: res?.status || 0, cached: false, data: null };
  }
  const data = await res.json().catch(() => null);
  if (cache && data && (!isValid || isValid(data))) {
    await cache.put(
      key,
      new Response(JSON.stringify(data), {
        headers: { 'content-type': 'application/json', 'cache-control': `public, max-age=${ttlSeconds}` }
      })
    );
  }
  return { ok: true, status: res.status, cached: false, data };
}

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const rawStation = (url.searchParams.get('station') || 'douliu').toLowerCase();
  const stationKey = TRA_STATIONS[rawStation] ? rawStation : 'douliu';

  const cache = typeof caches !== 'undefined' ? caches.default : null;
  const edgeCacheKey = new Request(`https://transit-cache.internal/v9?station=${stationKey}`);
  if (cache) {
    const cachedRes = await cache.match(edgeCacheKey);
    if (cachedRes) return cachedRes;
  }

  const token = await getTdxToken(env);
  if (!token) {
    return json(buildFallbackPayload(stationKey), 200, TRANSIT_CORS);
  }

  const headers = { authorization: `Bearer ${token}` };
  const traInfo = TRA_STATIONS[stationKey];
  const nowHHMM = getTaipeiNowHHMM();
  const today = getTaipeiDate();

  try {
    // Batch 1: Bus live ETA + Bus live GPS (max 2 concurrent live requests)
    const [busRes, busGpsRes] = await Promise.allSettled([
      fetchTdx(
        `https://tdx.transportdata.tw/api/basic/v2/Bus/EstimatedTimeOfArrival/City/YunlinCounty?%24filter=RouteName%2FZh_tw%20eq%20'201'%20or%20RouteName%2FZh_tw%20eq%20'Y01'%20or%20RouteName%2FZh_tw%20eq%20'Y02'&%24format=JSON`,
        headers
      ),
      fetchTdx(
        `https://tdx.transportdata.tw/api/basic/v2/Bus/RealTimeByFrequency/City/YunlinCounty?%24filter=RouteName%2FZh_tw%20eq%20'201'%20or%20RouteName%2FZh_tw%20eq%20'Y01'%20or%20RouteName%2FZh_tw%20eq%20'Y02'&%24format=JSON`,
        headers
      )
    ]);

    await sleep(220);

    // Batch 2: TRA LiveBoard + YouBike Availability
    const [traLiveRes, bikeAvailRes] = await Promise.allSettled([
      fetchTdx(
        `https://tdx.transportdata.tw/api/basic/v3/Rail/TRA/StationLiveBoard/Station/${traInfo.id}?%24format=JSON`,
        headers
      ),
      fetchTdx(
        'https://tdx.transportdata.tw/api/basic/v2/Bike/Availability/City/YunlinCounty?%24format=JSON',
        headers
      )
    ]);

    await sleep(220);

    // Batch 3: Daily timetables & static metadata (edge-cached 1h–12h so mostly 0 TDX calls)
    const [traDayBundle, thsrBundle, busStatic, bikeStations] = await Promise.allSettled([
      fetchJsonCached(
        `https://tdx-tra-day.internal/v2?station=${traInfo.id}&date=${today}`,
        `https://tdx.transportdata.tw/api/basic/v3/Rail/TRA/DailyStationTimetable/Today/Station/${traInfo.id}?%24format=JSON`,
        headers,
        3600,
        (d) => Array.isArray(d?.StationTimetables) && d.StationTimetables.length > 0
      ),
      fetchJsonCached(
        `https://tdx-thsr-day.internal/v1?date=${today}`,
        `https://tdx.transportdata.tw/api/basic/v2/Rail/THSR/DailyTimetable/Station/${THSR_YUNLIN_ID}/${today}?%24format=JSON`,
        headers,
        3600,
        (d) => Array.isArray(d) && d.length > 0
      ),
      fetchBusStaticData(headers),
      fetchBikeStations(headers)
    ]);

    // 1. Parse TRA (prefer LiveBoard delays, supplement with DailyTimetable upcoming)
    const liveTrains = [];
    if (traLiveRes.status === 'fulfilled' && traLiveRes.value.ok) {
      const d = await traLiveRes.value.json().catch(() => ({}));
      if (Array.isArray(d.StationLiveBoards)) {
        d.StationLiveBoards.forEach((t) => {
          liveTrains.push({
            trainNo: t.TrainNo,
            type: t.TrainTypeName?.Zh_tw || '列車',
            dest: t.EndingStationName?.Zh_tw || '',
            direction: t.Direction, // 0 = 順行(北上), 1 = 逆行(南下)
            time: String(t.ScheduleDepartureTime || '').slice(0, 5),
            delay: Number(t.DelayTime || 0),
            live: true
          });
        });
      }
    }

    if (traDayBundle.status === 'fulfilled' && traDayBundle.value?.ok && traDayBundle.value.data) {
      const d = traDayBundle.value.data;
      const stGroups = Array.isArray(d.StationTimetables) ? d.StationTimetables : [];
      const seen = new Set(liveTrains.map((x) => x.trainNo));
      stGroups.forEach((grp) => {
        const grpDir = grp.Direction;
        const rows = Array.isArray(grp.TimeTables) ? grp.TimeTables : [];
        rows.forEach((item) => {
          if (Number(item.SuspendedFlag || 0) !== 0) return;
          const dep = String(item.DepartureTime || item.ArrivalTime || '').slice(0, 5);
          if (!dep || dep < nowHHMM || seen.has(item.TrainNo)) return;
          liveTrains.push({
            trainNo: item.TrainNo,
            type: item.TrainTypeName?.Zh_tw || '列車',
            dest: item.DestinationStationName?.Zh_tw || item.EndingStationName?.Zh_tw || item.TripHeadsign || '',
            direction: item.Direction ?? grpDir,
            time: dep,
            delay: 0,
            live: false
          });
        });
      });
    }

    liveTrains.sort((a, b) => a.time.localeCompare(b.time));
    const traNorth = liveTrains.filter((t) => t.direction === 0).slice(0, 3);
    const traSouth = liveTrains.filter((t) => t.direction === 1).slice(0, 3);

    // 2. Parse Bus (201, Y01, Y02) summary + full ordered real stops
    let bus201ToDouliu = null;
    let bus201ToThsr = null;
    let y01Next = null;
    let y02Next = null;
    const etaStops = busRes.status === 'fulfilled' && busRes.value.ok ? await busRes.value.json().catch(() => []) : [];
    const safeEta = Array.isArray(etaStops) ? etaStops : [];
    const staticBundle = busStatic.status === 'fulfilled' ? busStatic.value : { stopOfRoute: [], schedule: [] };

    if (safeEta.length > 0) {
      const r201 = safeEta.filter((s) => s.RouteName?.Zh_tw === '201');
      const thsrOrigin = r201.find((s) => s.Direction === 0 && (s.StopName?.Zh_tw || '').includes('高鐵雲林'));
      const douliuFromThsr = r201.find((s) => s.Direction === 0 && (s.StopName?.Zh_tw || '').includes('斗六火車站'));
      const douliuToThsr = r201.find((s) => s.Direction === 1 && (s.StopName?.Zh_tw || '').includes('斗六火車站'));
      bus201ToDouliu = formatBusEta(thsrOrigin || douliuFromThsr);
      bus201ToThsr = formatBusEta(douliuToThsr);

      const y01Stops = safeEta.filter((s) => s.RouteName?.Zh_tw === 'Y01');
      const y01Pick =
        y01Stops.find((s) => s.StopStatus === 0 && s.EstimateTime != null) ||
        y01Stops.find((s) => (s.StopName?.Zh_tw || '').includes('斗六')) ||
        y01Stops[0];
      y01Next = formatBusEta(y01Pick);

      const y02Stops = safeEta.filter((s) => s.RouteName?.Zh_tw === 'Y02');
      const y02Pick =
        y02Stops.find((s) => s.StopStatus === 0 && s.EstimateTime != null) ||
        y02Stops.find((s) => (s.StopName?.Zh_tw || '').includes('高鐵') || (s.StopName?.Zh_tw || '').includes('斗六')) ||
        y02Stops[0];
      y02Next = formatBusEta(y02Pick);
    }

    const gpsRaw = busGpsRes.status === 'fulfilled' && busGpsRes.value.ok ? await busGpsRes.value.json().catch(() => []) : [];
    const safeGps = Array.isArray(gpsRaw) ? gpsRaw : [];
    const activeBusesByRoute = (routeId) =>
      safeGps
        .filter((b) => b.RouteName?.Zh_tw === routeId && Number(b.DutyStatus) !== 2)
        .map((b) => ({
          plateNumb: b.PlateNumb || '',
          direction: Number(b.Direction || 0),
          lat: b.BusPosition?.PositionLat ?? null,
          lon: b.BusPosition?.PositionLon ?? null,
          speed: Number(b.Speed || 0)
        }));

    const busRoutes = {
      '201': {
        ...buildRouteDirections('201', staticBundle.stopOfRoute, safeEta, staticBundle.schedule, nowHHMM),
        activeBuses: activeBusesByRoute('201')
      },
      Y01: {
        ...buildRouteDirections('Y01', staticBundle.stopOfRoute, safeEta, staticBundle.schedule, nowHHMM),
        activeBuses: activeBusesByRoute('Y01')
      },
      Y02: {
        ...buildRouteDirections('Y02', staticBundle.stopOfRoute, safeEta, staticBundle.schedule, nowHHMM),
        activeBuses: activeBusesByRoute('Y02')
      }
    };

    // 3. Parse THSR Yunlin
    const thsrNorth = [];
    const thsrSouth = [];
    if (thsrBundle.status === 'fulfilled' && thsrBundle.value?.ok && thsrBundle.value.data) {
      const list = thsrBundle.value.data;
      if (Array.isArray(list)) {
        list
          .filter((t) => String(t.DepartureTime || '').slice(0, 5) >= nowHHMM)
          .sort((a, b) => String(a.DepartureTime).localeCompare(String(b.DepartureTime)))
          .forEach((t) => {
            const item = {
              trainNo: t.TrainNo,
              dest: t.EndingStationName?.Zh_tw || '',
              time: String(t.DepartureTime || '').slice(0, 5)
            };
            if (t.Direction === 1 && thsrNorth.length < 3) thsrNorth.push(item);
            if (t.Direction === 0 && thsrSouth.length < 3) thsrSouth.push(item);
          });
      }
    }

    // 4. Parse YouBike 2.0 Yunlin
    const rawBikeStations = bikeStations.status === 'fulfilled' && Array.isArray(bikeStations.value) ? bikeStations.value : [];
    const rawBikeAvail =
      bikeAvailRes.status === 'fulfilled' && bikeAvailRes.value.ok
        ? await bikeAvailRes.value.json().catch(() => [])
        : [];
    const availByUid = Object.fromEntries(
      (Array.isArray(rawBikeAvail) ? rawBikeAvail : []).map((a) => [a.StationUID, a])
    );
    const youbike = rawBikeStations
      .map((st) => {
        const av = availByUid[st.StationUID];
        return {
          uid: st.StationUID,
          name: (st.StationName?.Zh_tw || '').replace(/^YouBike2\.0_/, ''),
          lat: st.StationPosition?.PositionLat ?? null,
          lon: st.StationPosition?.PositionLon ?? null,
          rent: av?.AvailableRentBikes ?? null,
          return: av?.AvailableReturnBikes ?? null,
          status: av?.ServiceStatus ?? 1
        };
      })
      .filter((x) => x.name && x.lat != null && x.lon != null);

    const diagnostics = {
      busEta: busRes.status === 'fulfilled' ? busRes.value.status : 0,
      busGps: busGpsRes.status === 'fulfilled' ? busGpsRes.value.status : 0,
      traLive: traLiveRes.status === 'fulfilled' ? traLiveRes.value.status : 0,
      traDay: traDayBundle.status === 'fulfilled' ? traDayBundle.value.status : 0,
      thsr: thsrBundle.status === 'fulfilled' ? thsrBundle.value.status : 0,
      bikeAvail: bikeAvailRes.status === 'fulfilled' ? bikeAvailRes.value.status : 0
    };

    const allCoreOk = diagnostics.busEta === 200 && diagnostics.traLive === 200 && diagnostics.thsr === 200;

    const payload = {
      ok: true,
      source: 'tdx_live',
      updatedAt: new Date().toISOString(),
      nowHHMM,
      diagnostics,
      station: { key: stationKey, ...traInfo },
      tra: {
        stationName: traInfo.name,
        north: traNorth,
        south: traSouth
      },
      bus201: {
        route: '201 高鐵快捷公車（統聯客運）',
        note: '高鐵雲林站 ⇄ 臺鐵斗六火車站 ⇄ 雲科大（適用雲林 TPASS）',
        toDouliu: bus201ToDouliu,
        toThsr: bus201ToThsr
      },
      shuttles: [
        { id: 'Y01', name: '台灣好行 Y01 斗六古坑線', operator: '嘉義客運', next: y01Next },
        { id: 'Y02', name: '台灣好行 Y02 北港虎尾線', operator: '台西客運', next: y02Next }
      ],
      busRoutes,
      youbike,
      thsr: {
        stationName: '高鐵雲林站',
        north: thsrNorth,
        south: thsrSouth
      }
    };

    const out = json(
      payload,
      200,
      { 'cache-control': allCoreOk ? 'public, max-age=45' : 'no-store', ...TRANSIT_CORS }
    );
    if (cache && allCoreOk) {
      await cache.put(edgeCacheKey, out.clone());
    }
    return out;
  } catch {
    return json(buildFallbackPayload(stationKey), 200, TRANSIT_CORS);
  }
}
