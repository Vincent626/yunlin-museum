import { json } from './_lib/auth.js';

const TRA_STATIONS = {
  linnei: { id: '3450', name: '林內車站' },
  shiliu: { id: '3460', name: '石榴車站' },
  douliu: { id: '3470', name: '斗六車站' },
  dounan: { id: '3480', name: '斗南車站' },
  shigui: { id: '3490', name: '石龜車站' }
};

const THSR_YUNLIN_ID = '1047';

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
    thsr: {
      stationName: '高鐵雲林站',
      north: [],
      south: []
    }
  };
}

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const rawStation = (url.searchParams.get('station') || 'douliu').toLowerCase();
  const stationKey = TRA_STATIONS[rawStation] ? rawStation : 'douliu';

  const cache = typeof caches !== 'undefined' ? caches.default : null;
  const edgeCacheKey = new Request(`https://transit-cache.internal/v1?station=${stationKey}`);
  if (cache) {
    const cachedRes = await cache.match(edgeCacheKey);
    if (cachedRes) return cachedRes;
  }

  const token = await getTdxToken(env);
  if (!token) {
    return json(buildFallbackPayload(stationKey));
  }

  const headers = { authorization: `Bearer ${token}` };
  const traInfo = TRA_STATIONS[stationKey];
  const nowHHMM = getTaipeiNowHHMM();
  const today = getTaipeiDate();

  try {
    const [traLiveRes, traDayRes, busRes, thsrRes] = await Promise.allSettled([
      fetch(
        `https://tdx.transportdata.tw/api/basic/v3/Rail/TRA/StationLiveBoard/Station/${traInfo.id}?%24format=JSON`,
        { headers }
      ),
      fetch(
        `https://tdx.transportdata.tw/api/basic/v3/Rail/TRA/DailyTrainTimetable/Station/${traInfo.id}/${today}?%24format=JSON`,
        { headers }
      ),
      fetch(
        `https://tdx.transportdata.tw/api/basic/v2/Bus/EstimatedTimeOfArrival/City/YunlinCounty?%24filter=RouteName%2FZh_tw%20eq%20'201'%20or%20RouteName%2FZh_tw%20eq%20'Y01'%20or%20RouteName%2FZh_tw%20eq%20'Y02'&%24format=JSON`,
        { headers }
      ),
      fetch(
        `https://tdx.transportdata.tw/api/basic/v2/Rail/THSR/DailyTimetable/Station/${THSR_YUNLIN_ID}/${today}?%24format=JSON`,
        { headers }
      )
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

    if (traDayRes.status === 'fulfilled' && traDayRes.value.ok) {
      const d = await traDayRes.value.json().catch(() => ({}));
      const list = Array.isArray(d.TrainTimetables) ? d.TrainTimetables : [];
      const seen = new Set(liveTrains.map((x) => x.trainNo));
      list.forEach((item) => {
        const info = item.TrainInfo || {};
        const st = item.StopTime || {};
        const dep = String(st.DepartureTime || '').slice(0, 5);
        if (!dep || dep < nowHHMM || seen.has(info.TrainNo)) return;
        liveTrains.push({
          trainNo: info.TrainNo,
          type: info.TrainTypeName?.Zh_tw || '列車',
          dest: info.EndingStationName?.Zh_tw || '',
          direction: info.Direction,
          time: dep,
          delay: 0,
          live: false
        });
      });
    }

    liveTrains.sort((a, b) => a.time.localeCompare(b.time));
    const traNorth = liveTrains.filter((t) => t.direction === 0).slice(0, 3);
    const traSouth = liveTrains.filter((t) => t.direction === 1).slice(0, 3);

    // 2. Parse Bus (201, Y01, Y02)
    let bus201ToDouliu = null;
    let bus201ToThsr = null;
    let y01Next = null;
    let y02Next = null;

    if (busRes.status === 'fulfilled' && busRes.value.ok) {
      const stops = await busRes.value.json().catch(() => []);
      if (Array.isArray(stops)) {
        const r201 = stops.filter((s) => s.RouteName?.Zh_tw === '201');
        // Direction 0: 高鐵雲林站 -> 斗六火車站 -> 雲科大
        const thsrOrigin = r201.find((s) => s.Direction === 0 && (s.StopName?.Zh_tw || '').includes('高鐵雲林'));
        const douliuFromThsr = r201.find((s) => s.Direction === 0 && (s.StopName?.Zh_tw || '').includes('斗六火車站'));
        // Direction 1: 雲科大 -> 斗六火車站 -> 高鐵雲林站
        const douliuToThsr = r201.find((s) => s.Direction === 1 && (s.StopName?.Zh_tw || '').includes('斗六火車站'));
        bus201ToDouliu = formatBusEta(thsrOrigin || douliuFromThsr);
        bus201ToThsr = formatBusEta(douliuToThsr);

        const y01Stops = stops.filter((s) => s.RouteName?.Zh_tw === 'Y01');
        const y01Pick =
          y01Stops.find((s) => s.StopStatus === 0 && s.EstimateTime != null) ||
          y01Stops.find((s) => (s.StopName?.Zh_tw || '').includes('斗六')) ||
          y01Stops[0];
        y01Next = formatBusEta(y01Pick);

        const y02Stops = stops.filter((s) => s.RouteName?.Zh_tw === 'Y02');
        const y02Pick =
          y02Stops.find((s) => s.StopStatus === 0 && s.EstimateTime != null) ||
          y02Stops.find((s) => (s.StopName?.Zh_tw || '').includes('高鐵') || (s.StopName?.Zh_tw || '').includes('斗六')) ||
          y02Stops[0];
        y02Next = formatBusEta(y02Pick);
      }
    }

    // 3. Parse THSR Yunlin
    const thsrNorth = [];
    const thsrSouth = [];
    if (thsrRes.status === 'fulfilled' && thsrRes.value.ok) {
      const list = await thsrRes.value.json().catch(() => []);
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
            if (t.Direction === 0 && thsrNorth.length < 3) thsrNorth.push(item);
            if (t.Direction === 1 && thsrSouth.length < 3) thsrSouth.push(item);
          });
      }
    }

    const payload = {
      ok: true,
      source: 'tdx_live',
      updatedAt: new Date().toISOString(),
      nowHHMM,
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
      thsr: {
        stationName: '高鐵雲林站',
        north: thsrNorth,
        south: thsrSouth
      }
    };

    const out = json(payload, 200, { 'cache-control': 'public, max-age=45' });
    if (cache) {
      await cache.put(edgeCacheKey, out.clone());
    }
    return out;
  } catch {
    return json(buildFallbackPayload(stationKey));
  }
}
