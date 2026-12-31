import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Map,
  Compass,
  Navigation,
  TrainFront,
  Sparkles,
  Store,
  Landmark,
  ArrowDown,
  LocateFixed,
  Radio,
  Footprints,
  Flag,
  ShieldAlert,
  Radar
} from 'lucide-react';
import { TOWN_SPOTS } from '../data/townSpots';
import { REALMS, TOWNS_20 } from '../data/yunlin';
import PokemonStyleMap from './PokemonStyleMap';

function haversineMeters(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function bearingDeg(lat1, lng1, lat2, lng2) {
  const toRad = (d) => (d * Math.PI) / 180;
  const toDeg = (r) => (r * 180) / Math.PI;
  const dLng = toRad(lng2 - lng1);
  const y = Math.sin(dLng) * Math.cos(toRad(lat2));
  const x =
    Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
    Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(dLng);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

function compassDirection(deg) {
  const dirs = ['北 ↑', '東北 ↗', '東 →', '東南 ↘', '南 ↓', '西南 ↙', '西 ←', '西北 ↖'];
  return dirs[Math.round(deg / 45) % 8];
}

function formatDistance(meters) {
  if (meters < 1000) return `${Math.round(meters)} 公尺`;
  return `${(meters / 1000).toFixed(1)} 公里`;
}

export default function TownMicroMap({ townId = 'douliu', townName, approvedSpots = [], mapSpots = [], onJumpToMission }) {
  const townNut = useMemo(() => {
    const t = TOWNS_20.find((x) => x.id === townId);
    const r = REALMS.find((x) => x.id === t?.realm);
    return r?.nut || { name: '小花生', img: '/nuts/peanut.png' };
  }, [townId]);

  const spots = useMemo(() => {
    const base = TOWN_SPOTS[townId] || TOWN_SPOTS.douliu;
    const townOverrides = (mapSpots || []).filter((m) => m.town_id === townId);
    const overrideById = Object.fromEntries(townOverrides.map((m) => [m.id, m]));
    const staticIds = new Set();

    const mergedBase = base
      .map((s) => {
        const overrideId = `${townId}:${s.id}`;
        staticIds.add(overrideId);
        const ov = overrideById[overrideId];
        if (!ov) return s;
        if (ov.is_hidden) return null;
        return {
          ...s,
          kind: ov.kind || s.kind,
          symbol: ov.symbol || s.symbol,
          name: ov.name || s.name,
          desc: ov.description || s.desc,
          walk: ov.walk || ov.address || s.walk,
          hours: ov.hours || s.hours,
          lat: Number(ov.lat),
          lng: Number(ov.lng)
        };
      })
      .filter(Boolean);

    const customFromDb = townOverrides
      .filter((m) => !staticIds.has(m.id) && !m.is_hidden && m.lat != null && m.lng != null)
      .map((m) => ({
        id: m.id,
        kind: m.kind || 'shop',
        symbol: m.symbol || '？',
        name: m.name,
        desc: [m.description, m.perk ? `旅人互動：${m.perk}` : ''].filter(Boolean).join('｜') || '官方新增據點',
        walk: m.walk || m.address || '合作據點',
        hours: m.hours || '依現場公告',
        lat: Number(m.lat),
        lng: Number(m.lng)
      }));

    const extra = (approvedSpots || [])
      .filter((s) => s.town_id === townId && s.lat != null && s.lng != null)
      .map((s) => ({
        id: `spot-${s.id}`,
        kind: 'shop',
        civicTag: Boolean(s.civic_tag),
        symbol: '？',
        name: s.name,
        civicName: s.name,
        desc: [s.description, s.perk ? `旅人互動：${s.perk}` : ''].filter(Boolean).join('｜') || '合作友善店家 SPOT',
        walk: s.address || '合作店家',
        hours: s.hours || '依門市公告',
        lat: Number(s.lat),
        lng: Number(s.lng)
      }));

    return [...mergedBase, ...customFromDb, ...extra];
  }, [townId, approvedSpots, mapSpots]);
  const [mode, setMode] = useState('2.5d'); // '2.5d' | '2d' | 'radar'
  const [scanFilter, setScanFilter] = useState('all'); // 'all' | 'quest' | 'shop'
  const [showCivicTags, setShowCivicTags] = useState(false);
  const [selectedId, setSelectedId] = useState(() => spots.find((s) => s.kind === 'quest')?.id || spots[0]?.id || '');
  const [gpsStatus, setGpsStatus] = useState('idle'); // 'idle' | 'watching' | 'denied' | 'unsupported'
  const [userPos, setUserPos] = useState(() => {
    try {
      const raw = window.sessionStorage.getItem('yunlin_last_gps_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.ts && Date.now() - parsed.ts < 180000 && parsed.lat && parsed.lng) {
          return {
            lat: parsed.lat,
            lng: parsed.lng,
            accuracy: parsed.accuracy || 50,
            speed: null,
            simulated: false
          };
        }
      }
    } catch {
      // ignore
    }
    return null;
  });
  const [heading, setHeading] = useState(null); // 0..360 deg from North
  const [followHeading, setFollowHeading] = useState(true);
  const [guidingId, setGuidingId] = useState(null);
  const [liveTransitHint, setLiveTransitHint] = useState('');
  const watchIdRef = useRef(null);
  const vibratedSpotsRef = useRef({});
  const selected = spots.find((s) => s.id === selectedId) || spots[0];

  useEffect(() => {
    if (selected?.kind !== 'transit') {
      setLiveTransitHint('');
      return;
    }
    const stKey = ['douliu', 'dounan', 'linnei'].includes(townId) ? townId : 'douliu';
    fetch(`/api/transit?station=${stKey}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d) return;
        const parts = [];
        if (d.bus201?.toThsr?.statusText) parts.push(`201往高鐵：${d.bus201.toThsr.statusText}`);
        if (d.tra?.north?.[0]) parts.push(`臺鐵北上：${d.tra.north[0].time}`);
        if (d.tra?.south?.[0]) parts.push(`臺鐵南下：${d.tra.south[0].time}`);
        if (d.thsr?.north?.[0]) parts.push(`高鐵北上：${d.thsr.north[0].time}`);
        if (parts.length > 0) setLiveTransitHint(parts.join(' ｜ '));
      })
      .catch(() => {});
  }, [selected?.id, selected?.kind, townId]);
  const is25d = mode === '2.5d';
  const isRadar = mode === 'radar';

  function handleChangeScanFilter(nextFilter) {
    setScanFilter(nextFilter);
    if (nextFilter !== 'all') {
      const firstMatch = spots.find((s) => s.kind === nextFilter);
      if (firstMatch && selected.kind !== nextFilter) {
        setSelectedId(firstMatch.id);
      }
    }
  }

  async function requestCompassPermissionIfNeeded() {
    try {
      if (
        typeof DeviceOrientationEvent !== 'undefined' &&
        typeof DeviceOrientationEvent.requestPermission === 'function'
      ) {
        const res = await DeviceOrientationEvent.requestPermission();
        return res === 'granted';
      }
      return true;
    } catch {
      return false;
    }
  }

  function handleGuideMe() {
    setGuidingId(selected.id);
    setFollowHeading(true);
    requestCompassPermissionIfNeeded();
    if (mode === '2d') {
      setMode('radar');
    }
    if (!userPos && gpsStatus !== 'watching') {
      startGps();
    }
  }

  useEffect(() => {
    const onOrientation = (ev) => {
      let deg = null;
      if (typeof ev.webkitCompassHeading === 'number') {
        deg = ev.webkitCompassHeading;
      } else if (ev.absolute && typeof ev.alpha === 'number') {
        deg = (360 - ev.alpha) % 360;
      } else if (typeof ev.alpha === 'number') {
        deg = (360 - ev.alpha) % 360;
      }
      if (deg != null && !Number.isNaN(deg)) {
        setHeading(Math.round(deg));
      }
    };
    window.addEventListener('deviceorientationabsolute', onOrientation, true);
    window.addEventListener('deviceorientation', onOrientation, true);
    return () => {
      window.removeEventListener('deviceorientationabsolute', onOrientation, true);
      window.removeEventListener('deviceorientation', onOrientation, true);
    };
  }, []);

  async function enableCompass() {
    const ok = await requestCompassPermissionIfNeeded();
    if (ok) {
      setFollowHeading((v) => !v);
    }
  }

  useEffect(() => {
    startGps();
    return () => {
      if (watchIdRef.current != null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  function startGps() {
    if (!navigator.geolocation) {
      setGpsStatus('unsupported');
      return;
    }
    if (watchIdRef.current != null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }
    setGpsStatus('watching');

    const savePos = (pos) => {
      const next = {
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        accuracy: Math.round(pos.coords.accuracy || 0),
        speed: typeof pos.coords.speed === 'number' ? pos.coords.speed : null,
        simulated: false
      };
      setUserPos(next);
      try {
        window.sessionStorage.setItem(
          'yunlin_last_gps_v1',
          JSON.stringify({ lat: next.lat, lng: next.lng, accuracy: next.accuracy, ts: Date.now() })
        );
      } catch {
        // ignore
      }
    };

    // Stage 1: Fast coarse fix (Wi-Fi / cell) so modal renders distance in <1s
    navigator.geolocation.getCurrentPosition(
      (pos) => savePos(pos),
      () => {},
      { enableHighAccuracy: false, maximumAge: 60000, timeout: 3500 }
    );

    // Stage 2: High-accuracy continuous watch in background
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => savePos(pos),
      (err) => {
        if (err?.code === 1) {
          setGpsStatus('denied');
        }
      },
      { enableHighAccuracy: true, maximumAge: 15000, timeout: 20000 }
    );
  }

  function stopGps() {
    if (watchIdRef.current != null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setGpsStatus('idle');
    setUserPos(null);
  }

  const distanceInfo = useMemo(() => {
    if (!userPos) return null;
    const meters = haversineMeters(userPos.lat, userPos.lng, selected.lat, selected.lng);
    const deg = bearingDeg(userPos.lat, userPos.lng, selected.lat, selected.lng);
    const dir = compassDirection(deg);
    const walkMins = Math.max(1, Math.round(meters / 72));
    const arrived = meters <= 120;
    const nearby = meters <= 800;
    // Progress bar: 100% when <= 120m, 0% when >= 1200m
    const heatPct = arrived ? 100 : Math.max(6, Math.min(95, Math.round((1 - (meters - 120) / 1080) * 100)));
    const movingFast = typeof userPos.speed === 'number' && userPos.speed > 3.3; // > ~12 km/h
    return { meters, deg, dir, walkMins, arrived, nearby, heatPct, movingFast };
  }, [userPos, selected]);

  // Vibrate once when entering the 120m checkpoint zone
  useEffect(() => {
    if (distanceInfo?.arrived && !vibratedSpotsRef.current[selected.id]) {
      vibratedSpotsRef.current[selected.id] = true;
      if (navigator.vibrate) {
        navigator.vibrate([80, 60, 120]);
      }
    }
  }, [distanceInfo?.arrived, selected.id]);

  // Radar center origin: real GPS if active, otherwise first spot of the town
  const radarOrigin = userPos ? { lat: userPos.lat, lng: userPos.lng } : { lat: spots[0].lat, lng: spots[0].lng };

  return (
    <div className="mb-4 rounded-2xl border border-[#DCE5E3] bg-[#F8FBFA] p-3.5 sm:p-4">
      {/* Header & Mode Switch */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-black text-[#085A53]">
            <Sparkles className="h-3.5 w-3.5 text-[#E79A2E]" />
            {townName}・堅果雷達尋寶趣（2.5D / 2D / 雷達）
          </div>
          <p className="text-[11px] font-bold text-[#5A6B69] mt-0.5">
            點擊 <span className="text-[#C94A29] font-black">！景點任務</span> 或{' '}
            <span className="text-[#12703C] font-black">？參與店家</span>，開啟 GPS 即時測距
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-[#E9F3F1] p-1 border border-[#DCE5E3]" role="group" aria-label="地圖視角切換">
          <button
            type="button"
            onClick={() => setMode('2.5d')}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-black transition cursor-pointer ${
              is25d ? 'bg-[#085A53] text-white shadow-xs' : 'text-[#5A6B69] hover:text-[#085A53]'
            }`}
          >
            <Compass className="h-3.5 w-3.5" /> 2.5D
          </button>
          <button
            type="button"
            onClick={() => setMode('2d')}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-black transition cursor-pointer ${
              mode === '2d' ? 'bg-[#085A53] text-white shadow-xs' : 'text-[#5A6B69] hover:text-[#085A53]'
            }`}
          >
            <Map className="h-3.5 w-3.5" /> 2D
          </button>
          <button
            type="button"
            onClick={() => setMode('radar')}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-black transition cursor-pointer ${
              isRadar ? 'bg-[#12703C] text-white shadow-xs' : 'text-[#5A6B69] hover:text-[#085A53]'
            }`}
          >
            <Radar className="h-3.5 w-3.5" /> 堅果雷達
          </button>
        </div>
      </div>

      {/* Category Scan Filter */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="分類掃描">
          <span className="text-[11px] font-black text-[#5A6B69] mr-0.5">分類掃描：</span>
          {[
            { id: 'all', label: '全部點位' },
            { id: 'quest', label: '！景點任務' },
            { id: 'shop', label: '？合作友善店家' }
          ].map((f) => {
            const active = scanFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => handleChangeScanFilter(f.id)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold border transition cursor-pointer ${
                  active
                    ? f.id === 'quest'
                      ? 'bg-[#D94E28] text-white border-[#D94E28]'
                      : f.id === 'shop'
                      ? 'bg-[#12703C] text-white border-[#12703C]'
                      : 'bg-[#085A53] text-white border-[#085A53]'
                    : 'bg-white text-[#5A6B69] border-[#DCE5E3] hover:border-[#085A53]'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Persona / Dragon Radar GPS Field-Game HUD */}
      <div className="mb-3 rounded-xl bg-[#0F201E] text-white px-3 py-2.5 space-y-2 border-l-4 border-[#E79A2E]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            {!userPos ? (
              <div className="flex items-center gap-2 text-xs">
                <Radio className="h-4 w-4 text-[#E79A2E] shrink-0" />
                <span className="font-bold text-[#D5E2DF]">
                  {gpsStatus === 'watching'
                    ? '正在搜尋手機 GPS 訊號…'
                    : gpsStatus === 'denied'
                    ? '未取得定位權限（請於瀏覽器允許位置權限後點右側重新開啟）'
                    : gpsStatus === 'unsupported'
                    ? '此瀏覽器不支援 GPS 定位'
                    : '開啟 GPS 後即時顯示「距離與方位」，到點自動震動提醒'}
                </span>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-black tracking-wider uppercase -skew-x-6 ${
                    distanceInfo?.arrived ? 'bg-[#5CBA2E] text-[#0F201E]' : 'bg-[#E79A2E] text-[#0F201E]'
                  }`}
                >
                  <Flag className="h-3 w-3" />
                  {distanceInfo?.arrived ? '已抵達定點！' : 'GPS 即時追蹤'}
                </span>
                <span className="text-sm font-black text-white">
                  往{distanceInfo.dir} 剩{' '}
                  <span className="text-[#E79A2E]">{formatDistance(distanceInfo.meters)}</span>
                </span>
                <span className="text-[11px] font-bold text-[#B8CCC8] inline-flex items-center gap-1">
                  <Footprints className="h-3 w-3" />
                  {distanceInfo.nearby ? `步行約 ${distanceInfo.walkMins} 分鐘` : '建議搭車前往'}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={enableCompass}
              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold transition cursor-pointer ${
                followHeading
                  ? 'bg-[#5CBA2E] text-[#0F201E] font-black'
                  : 'border border-white/25 bg-white/10 text-[#D5E2DF] hover:bg-white/20'
              }`}
              title="開啟手機陀螺儀，讓地圖隨您的面朝方向旋轉"
            >
              <Compass className="h-3.5 w-3.5" />
              {followHeading ? '朝向跟隨中' : '陀螺儀朝向'}
            </button>
            {gpsStatus === 'watching' ? (
              <button
                type="button"
                onClick={stopGps}
                className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-white/25 transition cursor-pointer"
              >
                關閉 GPS
              </button>
            ) : (
              <button
                type="button"
                onClick={startGps}
                className="inline-flex items-center gap-1 rounded-lg bg-[#E79A2E] px-2.5 py-1 text-[11px] font-black text-[#0F201E] hover:bg-[#F59A23] transition cursor-pointer"
              >
                <LocateFixed className="h-3.5 w-3.5" /> 開啟 GPS 定位
              </button>
            )}
          </div>
        </div>

        {/* Distance heat progress bar */}
        {distanceInfo && (
          <div className="space-y-1">
            <div className="h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  distanceInfo.arrived ? 'bg-[#5CBA2E]' : 'bg-[#E79A2E]'
                }`}
                style={{ width: `${distanceInfo.heatPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Speed safety warning & Privacy */}
        {distanceInfo?.movingFast ? (
          <div className="flex items-center gap-1.5 rounded-lg bg-[#B33A2B]/90 px-2.5 py-1 text-[11px] font-black text-white">
            <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
            偵測到移動速度較快，行車或騎車時請勿操作手機，停妥安全處再解任務！
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-semibold text-[#9BB3AE]">
            <span>安全第一：行走請留意路口車流，抵達 120 公尺安全區再操作。</span>
            <span>隱私保護：定位僅於本機算距離，不上傳伺服器。</span>
          </div>
        )}
      </div>

      {/* Interactive Map / Radar Canvas */}
      <div className="relative overflow-hidden rounded-2xl border border-[#DCE5E3] bg-gradient-to-b from-[#EAF5F1] to-[#F6FAF8] mb-3">
        {isRadar ? (
          /* Exploration Radar SVG View */
          <svg viewBox="0 0 540 280" className="w-full h-auto block select-none bg-[#09231B]" aria-label={`${townName}探索雷達`}>
            <defs>
              <radialGradient id="radarGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#1A6E4E" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#071B15" stopOpacity="0.95" />
              </radialGradient>
            </defs>
            <rect width="540" height="280" fill="url(#radarGlow)" />
            {/* Radar grid & concentric rings centered at (270, 140) */}
            <g stroke="#298A63" strokeWidth="1" opacity="0.45">
              <line x1="70" y1="140" x2="470" y2="140" />
              <line x1="270" y1="12" x2="270" y2="268" />
              <circle cx="270" cy="140" r="40" fill="none" />
              <circle cx="270" cy="140" r="80" fill="none" />
              <circle cx="270" cy="140" r="120" fill="none" />
            </g>
            {/* 120m safe arrival zone ring */}
            <circle cx="270" cy="140" r="24" fill="#5CBA2E" fillOpacity="0.12" stroke="#5CBA2E" strokeWidth="1.2" strokeDasharray="3 3" />

            {/* Radar sweep wedge */}
            <g transform="translate(270, 140)">
              <path d="M0,0 L0,-120 A120,120 0 0,1 85,-85 Z" fill="#5CBA2E" opacity="0.16">
                <animateTransform attributeName="transform" type="rotate" from="0 0 0" to="360 0 0" dur="4s" repeatCount="indefinite" />
              </path>
            </g>

            {/* Cardinal labels */}
            <text x="270" y="20" textAnchor="middle" fontSize="10" fontWeight="800" fill="#7AD3AE">N 北</text>
            <text x="270" y="272" textAnchor="middle" fontSize="10" fontWeight="800" fill="#7AD3AE">S 南</text>
            <text x="480" y="144" fontSize="10" fontWeight="800" fill="#7AD3AE">E 東</text>
            <text x="58" y="144" textAnchor="end" fontSize="10" fontWeight="800" fill="#7AD3AE">W 西</text>

            {/* Plot spots relative to radarOrigin */}
            {spots.filter((s) => scanFilter === 'all' || s.kind === scanFilter).map((spot) => {
              const meters = haversineMeters(radarOrigin.lat, radarOrigin.lng, spot.lat, spot.lng);
              const deg = bearingDeg(radarOrigin.lat, radarOrigin.lng, spot.lat, spot.lng);
              // Map 0..1000m onto radius 0..115px (clamped to radar edge if far away)
              const r = Math.min(114, Math.max(12, (meters / 1000) * 114));
              const rad = ((deg - 90) * Math.PI) / 180;
              const sx = 270 + Math.cos(rad) * r;
              const sy = 140 + Math.sin(rad) * r;
              const active = spot.id === selected.id;
              const dotColor = spot.kind === 'quest' ? '#FF9F1C' : spot.kind === 'shop' ? '#5CBA2E' : '#7AD3AE';

              return (
                <g
                  key={spot.id}
                  transform={`translate(${sx.toFixed(1)}, ${sy.toFixed(1)})`}
                  onClick={() => setSelectedId(spot.id)}
                  className="cursor-pointer"
                >
                  {active && (
                    <circle cx="0" cy="0" r="14" fill="none" stroke="#FF9F1C" strokeWidth="2">
                      <animate attributeName="r" values="9;17;9" dur="1.4s" repeatCount="indefinite" />
                      <animate attributeName="opacity" values="0.9;0.2;0.9" dur="1.4s" repeatCount="indefinite" />
                    </circle>
                  )}
                  <circle cx="0" cy="0" r={active ? 8 : 6} fill={dotColor} stroke="#FFFFFF" strokeWidth="1.5" />
                  <text
                    x="0"
                    y="3"
                    textAnchor="middle"
                    fontSize="8"
                    fontWeight="900"
                    fill="#09231B"
                  >
                    {spot.symbol}
                  </text>
                  <text
                    x="0"
                    y="17"
                    textAnchor="middle"
                    fontSize="9"
                    fontWeight="800"
                    fill={active ? '#FFE082' : '#D5F0E4'}
                  >
                    {spot.name.replace(/（.*?）/g, '')}
                  </text>
                </g>
              );
            })}

            {/* Center Player Arrow (rotates with gyroscope heading) */}
            <g transform={`translate(270, 140) rotate(${heading != null ? heading : 0})`}>
              <path d="M0,0 L-18,-36 A40,40 0 0,1 18,-36 Z" fill="#5CBA2E" opacity="0.22" />
              <polygon points="0,-9 7,7 0,3 -7,7" fill="#FF3B30" stroke="#FFFFFF" strokeWidth="1.5" />
            </g>
          </svg>
        ) : (
          /* Real-street 2.5D / 2D Map */
          <PokemonStyleMap
            spots={spots}
            selectedSpot={selected}
            scanFilter={scanFilter}
            mode={mode}
            userPos={userPos}
            heading={heading}
            playerAvatar={townNut.img}
            playerName={townNut.name}
            followHeading={followHeading}
            targetBearing={distanceInfo?.deg ?? null}
            onSelectSpot={setSelectedId}
          />
        )}
      </div>

      {/* Selected Spot Detail Card */}
      <div className="rounded-xl bg-white border border-[#DCE5E3] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 mb-1">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-black text-white ${
                selected.kind === 'quest'
                  ? 'bg-[#D94E28]'
                  : selected.kind === 'shop'
                  ? 'bg-[#12703C]'
                  : 'bg-[#085A53]'
              }`}
            >
              {selected.kind === 'quest' ? (
                <>
                  <Landmark className="h-3 w-3" /> ！景點任務
                </>
              ) : selected.kind === 'shop' ? (
                <>
                  <Store className="h-3 w-3" /> ？店家互動
                </>
              ) : (
                <>
                  <TrainFront className="h-3 w-3" /> 交通樞紐
                </>
              )}
            </span>
            <span className="text-[11px] font-bold text-[#5A6B69]">
              {distanceInfo ? `距離 ${formatDistance(distanceInfo.meters)}` : selected.walk}
            </span>
            <span className="text-[11px] font-semibold text-[#5A6B69]">・{selected.hours}</span>
          </div>
          <div className="text-sm font-black text-[#16201F]">
            {showCivicTags && selected.civicName ? selected.civicName : selected.name}
          </div>
          <p className="text-xs text-[#5A6B69] leading-relaxed mt-0.5">{selected.desc}</p>
          {selected.kind === 'transit' && liveTransitHint && (
            <div className="mt-1.5 inline-flex items-center gap-1 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] px-2.5 py-1 text-[11px] font-black text-[#1D4ED8]">
              <TrainFront className="h-3.5 w-3.5 shrink-0" />
              <span>{liveTransitHint}</span>
            </div>
          )}

          {guidingId === selected.id && (
            <div className="mt-2.5 flex items-center gap-2.5 rounded-xl bg-[#FEF5E6] border border-[#F2D29B] px-3 py-2">
              <img
                src={townNut.img}
                alt={`${townNut.name}陪走中`}
                className="h-9 w-9 rounded-full bg-white border border-[#E79A2E] shrink-0 object-contain"
              />
              <div className="text-xs leading-snug text-[#7A4704]">
                <span className="font-black text-[#085A53]">{townNut.name}陪走中：</span>
                {distanceInfo?.arrived
                  ? '耶！我們抵達定點囉～快點「現場解鎖任務」帶走好禮與勳章！'
                  : distanceInfo
                  ? `跟著我往「${distanceInfo.dir}」方向走，只剩 ${formatDistance(distanceInfo.meters)}（約 ${distanceInfo.walkMins} 分鐘）！`
                  : '我正在幫你鎖定 GPS 方向，請確認瀏覽器已允許定位權限～'}
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col items-stretch sm:items-end gap-1.5 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            {selected.kind !== 'transit' && (
              <button
                type="button"
                onClick={handleGuideMe}
                className={`inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-black text-white transition cursor-pointer ${
                  guidingId === selected.id
                    ? 'bg-[#12703C]'
                    : selected.kind === 'shop'
                    ? 'bg-[#12703C] hover:bg-[#0E572E]'
                    : 'bg-[#D94E28] hover:bg-[#B83D1B]'
                }`}
              >
                <LocateFixed className="h-3.5 w-3.5" />
                {guidingId === selected.id
                  ? '小堅果陪走中'
                  : selected.kind === 'shop'
                  ? '我找到合作店家，帶我去！'
                  : '我找到景點任務，帶我去！'}
              </button>
            )}
            {selected.kind !== 'transit' && distanceInfo?.arrived && onJumpToMission && (
              <button
                type="button"
                onClick={onJumpToMission}
                className="inline-flex items-center gap-1 rounded-xl bg-[#E79A2E] px-3 py-2 text-xs font-black text-white hover:bg-[#C97D16] transition cursor-pointer"
              >
                <ArrowDown className="h-3.5 w-3.5" /> 現場解鎖好禮
              </button>
            )}
          </div>
          <a
            href={`https://www.google.com/maps/dir/?api=1${
              userPos ? `&origin=${userPos.lat},${userPos.lng}` : ''
            }&destination=${selected.lat},${selected.lng}&travelmode=walking`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-end gap-1 text-[11px] font-bold text-[#5A6B69] hover:text-[#085A53] underline"
          >
            <Navigation className="h-3 w-3" /> 需要門牌街景？開外部地圖參考
          </a>
        </div>
      </div>
    </div>
  );
}
