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
  Flag
} from 'lucide-react';

// Real WGS84 coordinates in central Douliu
const DOULIU_BOUNDS = {
  minLat: 23.7035,
  maxLat: 23.714,
  minLng: 120.538,
  maxLng: 120.5505
};

const DOULIU_SPOTS = [
  {
    id: 'station',
    kind: 'transit',
    symbol: '站',
    name: '台鐵斗六車站（起點）',
    subtitle: '無車族首發集合點',
    desc: '出站即達太平老街生活圈，步行 5 分鐘串聯老街、新興宮與行啟紀念館。',
    walk: '起點 0 分鐘',
    query: '斗六火車站',
    lat: 23.7117,
    lng: 120.5411
  },
  {
    id: 'taiping',
    kind: 'quest',
    symbol: '！',
    name: '太平老街',
    subtitle: '巴洛克立面街區・花燈主線任務',
    desc: '全長 600 公尺的日治時期洋樓街區，走近老街即可感應並挑戰「點亮 10 盞花燈」。',
    walk: '步行約 5 分鐘',
    query: '雲林縣斗六市太平老街',
    lat: 23.7089,
    lng: 120.5435
  },
  {
    id: 'xinxing',
    kind: 'quest',
    symbol: '！',
    name: '斗六新興宮（開基媽祖）',
    subtitle: '百年信仰中心・祈福故事點',
    desc: '太平老街核心廟宇，守護斗六三百年的地方信仰，適合帶長輩順遊參拜祈福。',
    walk: '步行約 6 分鐘',
    query: '斗六新興宮',
    lat: 23.7076,
    lng: 120.5438
  },
  {
    id: 'xingqi',
    kind: 'quest',
    symbol: '！',
    name: '行啟紀念館',
    subtitle: '紅磚歷史建築・文化展演點',
    desc: '1927 年興建的紅磚洋風建築，假日經常舉辦文創市集與地方展演。',
    walk: '步行約 9 分鐘',
    query: '斗六行啟紀念館',
    lat: 23.7066,
    lng: 120.5476
  },
  {
    id: 'yunzhong',
    kind: 'shop',
    symbol: '？',
    name: '雲中街文創聚落（咖啡小舖）',
    subtitle: '參與店家・日式木造宿舍群',
    desc: '舊警察宿舍群改建的咖啡與選物聚落，可在樹蔭下喝一杯古坑／斗六手沖咖啡。',
    walk: '步行約 11 分鐘',
    query: '斗六雲中街生活聚落',
    lat: 23.7058,
    lng: 120.5469
  },
  {
    id: 'farmers',
    kind: 'shop',
    symbol: '？',
    name: '斗六市農會（兌換站）',
    subtitle: '參與店家・斗六文旦體驗禮',
    desc: '完成「點亮太平老街 10 盞花燈」後，憑 QR 券於合作農會櫃檯互動兌換文旦體驗禮。',
    walk: '步行約 8 分鐘',
    query: '雲林縣斗六市農會',
    lat: 23.7071,
    lng: 120.5408
  }
];

function projectTo2D(lat, lng) {
  const nx = (lng - DOULIU_BOUNDS.minLng) / (DOULIU_BOUNDS.maxLng - DOULIU_BOUNDS.minLng);
  const ny = (DOULIU_BOUNDS.maxLat - lat) / (DOULIU_BOUNDS.maxLat - DOULIU_BOUNDS.minLat);
  const cx = Math.max(0, Math.min(1, nx));
  const cy = Math.max(0, Math.min(1, ny));
  return {
    x: Math.round(75 + cx * 390),
    y: Math.round(55 + cy * 185),
    inBounds: nx >= -0.15 && nx <= 1.15 && ny >= -0.15 && ny <= 1.15
  };
}

function projectTo25D(lat, lng) {
  const nx = Math.max(0, Math.min(1, (lng - DOULIU_BOUNDS.minLng) / (DOULIU_BOUNDS.maxLng - DOULIU_BOUNDS.minLng)));
  const ny = Math.max(0, Math.min(1, (DOULIU_BOUNDS.maxLat - lat) / (DOULIU_BOUNDS.maxLat - DOULIU_BOUNDS.minLat)));
  // Isometric diamond projection centered at (275, 148)
  const isoX = 275 + (nx - ny) * 185;
  const isoY = 62 + (nx + ny) * 92;
  return { x: Math.round(isoX), y: Math.round(isoY) };
}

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

function compassDirection(lat1, lng1, lat2, lng2) {
  const toRad = (d) => (d * Math.PI) / 180;
  const toDeg = (r) => (r * 180) / Math.PI;
  const dLng = toRad(lng2 - lng1);
  const y = Math.sin(dLng) * Math.cos(toRad(lat2));
  const x =
    Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
    Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(dLng);
  const deg = (toDeg(Math.atan2(y, x)) + 360) % 360;
  const dirs = ['北', '東北', '東', '東南', '南', '西南', '西', '西北'];
  return dirs[Math.round(deg / 45) % 8];
}

function formatDistance(meters) {
  if (meters < 1000) return `${Math.round(meters)} 公尺`;
  return `${(meters / 1000).toFixed(1)} 公里`;
}

export default function TownMicroMap({ townName, onJumpToMission }) {
  const [mode, setMode] = useState('2.5d'); // '2.5d' | '2d'
  const [selectedId, setSelectedId] = useState('taiping');
  const [gpsStatus, setGpsStatus] = useState('idle'); // 'idle' | 'watching' | 'denied' | 'unsupported'
  const [userPos, setUserPos] = useState(null); // { lat, lng, accuracy, simulated }
  const watchIdRef = useRef(null);

  const selected = DOULIU_SPOTS.find((s) => s.id === selectedId) || DOULIU_SPOTS[1];
  const is25d = mode === '2.5d';

  useEffect(() => {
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
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        setUserPos({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: Math.round(pos.coords.accuracy || 0),
          simulated: false
        });
      },
      () => {
        setGpsStatus('denied');
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 12000 }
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

  function toggleDemoWalk() {
    if (userPos?.simulated) {
      setUserPos(null);
      setGpsStatus('idle');
      return;
    }
    if (watchIdRef.current != null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    // Place simulated player ~65m away from the currently selected spot
    setGpsStatus('watching');
    setUserPos({
      lat: selected.lat + 0.0005,
      lng: selected.lng - 0.0004,
      accuracy: 8,
      simulated: true
    });
  }

  const distanceInfo = useMemo(() => {
    if (!userPos) return null;
    const meters = haversineMeters(userPos.lat, userPos.lng, selected.lat, selected.lng);
    const dir = compassDirection(userPos.lat, userPos.lng, selected.lat, selected.lng);
    const walkMins = Math.max(1, Math.round(meters / 72));
    const arrived = meters <= 120;
    const nearby = meters <= 800;
    return { meters, dir, walkMins, arrived, nearby };
  }, [userPos, selected]);

  const userProjected = useMemo(() => {
    if (!userPos) return null;
    const p2d = projectTo2D(userPos.lat, userPos.lng);
    const p25d = projectTo25D(userPos.lat, userPos.lng);
    return { p2d, p25d, inBounds: p2d.inBounds };
  }, [userPos]);

  const station25d = projectTo25D(DOULIU_SPOTS[0].lat, DOULIU_SPOTS[0].lng);
  const taiping25d = projectTo25D(DOULIU_SPOTS[1].lat, DOULIU_SPOTS[1].lng);
  const xinxing25d = projectTo25D(DOULIU_SPOTS[2].lat, DOULIU_SPOTS[2].lng);
  const xingqi25d = projectTo25D(DOULIU_SPOTS[3].lat, DOULIU_SPOTS[3].lng);
  const yunzhong25d = projectTo25D(DOULIU_SPOTS[4].lat, DOULIU_SPOTS[4].lng);
  const farmers25d = projectTo25D(DOULIU_SPOTS[5].lat, DOULIU_SPOTS[5].lng);

  const station2d = projectTo2D(DOULIU_SPOTS[0].lat, DOULIU_SPOTS[0].lng);
  const taiping2d = projectTo2D(DOULIU_SPOTS[1].lat, DOULIU_SPOTS[1].lng);
  const xinxing2d = projectTo2D(DOULIU_SPOTS[2].lat, DOULIU_SPOTS[2].lng);
  const xingqi2d = projectTo2D(DOULIU_SPOTS[3].lat, DOULIU_SPOTS[3].lng);
  const yunzhong2d = projectTo2D(DOULIU_SPOTS[4].lat, DOULIU_SPOTS[4].lng);
  const farmers2d = projectTo2D(DOULIU_SPOTS[5].lat, DOULIU_SPOTS[5].lng);

  return (
    <div className="mb-4 rounded-2xl border border-[#DCE5E3] bg-[#F8FBFA] p-3.5 sm:p-4">
      {/* Header & Mode Switch */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-black text-[#085A53]">
            <Sparkles className="h-3.5 w-3.5 text-[#E79A2E]" />
            {townName}・大地遊戲雷達地圖（2.5D ↔ 2D）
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
            <Compass className="h-3.5 w-3.5" /> 2.5D 探索
          </button>
          <button
            type="button"
            onClick={() => setMode('2d')}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-black transition cursor-pointer ${
              !is25d ? 'bg-[#085A53] text-white shadow-xs' : 'text-[#5A6B69] hover:text-[#085A53]'
            }`}
          >
            <Map className="h-3.5 w-3.5" /> 2D 導航
          </button>
        </div>
      </div>

      {/* Persona-style GPS Field-Game HUD */}
      <div className="mb-3 rounded-xl bg-[#0F201E] text-white px-3 py-2.5 flex flex-wrap items-center justify-between gap-2 border-l-4 border-[#E79A2E]">
        <div className="min-w-0 flex-1">
          {!userPos ? (
            <div className="flex items-center gap-2 text-xs">
              <Radio className="h-4 w-4 text-[#E79A2E] shrink-0" />
              <span className="font-bold text-[#D5E2DF]">
                {gpsStatus === 'watching'
                  ? '正在搜尋手機 GPS 訊號…'
                  : gpsStatus === 'denied'
                  ? '無法取得定位權限（請在瀏覽器開啟定位，或點右側模擬測試）'
                  : gpsStatus === 'unsupported'
                  ? '此瀏覽器不支援 GPS 定位'
                  : '開啟 GPS 後可即時計算「離目標還有多遠」與現場解鎖！'}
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
                {distanceInfo?.arrived ? '已抵達任務範圍' : userPos.simulated ? '模擬現場雷達' : 'GPS 即時追蹤中'}
              </span>
              <span className="text-xs font-black text-white">
                距離「{selected.name.replace(/（.*?）/g, '')}」還有{' '}
                <span className="text-[#E79A2E]">{formatDistance(distanceInfo.meters)}</span>
              </span>
              <span className="text-[11px] font-bold text-[#B8CCC8] inline-flex items-center gap-1">
                <Footprints className="h-3 w-3" />
                往{distanceInfo.dir}方
                {distanceInfo.nearby ? `・步行約 ${distanceInfo.walkMins} 分鐘` : '・建議搭乘火車/好行前往'}
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {gpsStatus === 'watching' && !userPos?.simulated ? (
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
          <button
            type="button"
            onClick={toggleDemoWalk}
            className="inline-flex items-center gap-1 rounded-lg border border-white/25 bg-white/10 px-2 py-1 text-[11px] font-bold text-[#D5E2DF] hover:bg-white/20 transition cursor-pointer"
            title="不在斗六現場時可模擬靠近目標的大地遊戲效果"
          >
            {userPos?.simulated ? '結束模擬' : '模擬靠近'}
          </button>
        </div>
      </div>

      {/* Interactive Map Canvas */}
      <div className="relative overflow-hidden rounded-2xl border border-[#DCE5E3] bg-gradient-to-b from-[#EAF5F1] to-[#F6FAF8] mb-3">
        <svg viewBox="0 0 540 280" className="w-full h-auto block select-none" aria-label={`${townName}雙視角探索地圖`}>
          <defs>
            <filter id="townShadow" x="-15%" y="-15%" width="130%" height="140%">
              <feDropShadow dx="0" dy="6" stdDeviation="4" floodColor="#085A53" floodOpacity="0.16" />
            </filter>
          </defs>

          {is25d ? (
            /* 2.5D Isometric Pokemon/Persona-style Town Board */
            <g>
              <polygon
                points="275,54 472,148 275,248 78,148"
                fill="#12703C"
                opacity="0.14"
                transform="translate(0, 14)"
              />
              <polygon
                points="275,54 472,148 275,248 78,148"
                fill="#E3F2EC"
                stroke="#8BB7AA"
                strokeWidth="2.5"
                filter="url(#townShadow)"
              />
              <path
                d={`M${station25d.x},${station25d.y} L${taiping25d.x},${taiping25d.y} L${xingqi25d.x},${xingqi25d.y} L${yunzhong25d.x},${yunzhong25d.y} M${taiping25d.x},${taiping25d.y} L${xinxing25d.x},${xinxing25d.y} L${farmers25d.x},${farmers25d.y}`}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="11"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={`M${station25d.x},${station25d.y} L${taiping25d.x},${taiping25d.y} L${xingqi25d.x},${xingqi25d.y} L${yunzhong25d.x},${yunzhong25d.y} M${taiping25d.x},${taiping25d.y} L${xinxing25d.x},${xinxing25d.y} L${farmers25d.x},${farmers25d.y}`}
                fill="none"
                stroke="#E79A2E"
                strokeWidth="2.5"
                strokeDasharray="6 6"
                strokeLinecap="round"
              />
            </g>
          ) : (
            /* 2D Clean Navigation Schematic */
            <g>
              <rect x="0" y="0" width="540" height="280" fill="#F4F8F7" />
              <g stroke="#E1ECE9" strokeWidth="1">
                <line x1="0" y1="70" x2="540" y2="70" />
                <line x1="0" y1="140" x2="540" y2="140" />
                <line x1="0" y1="210" x2="540" y2="210" />
                <line x1="135" y1="0" x2="135" y2="280" />
                <line x1="270" y1="0" x2="270" y2="280" />
                <line x1="405" y1="0" x2="405" y2="280" />
              </g>
              <path
                d={`M${station2d.x},${station2d.y} L${taiping2d.x},${taiping2d.y} L${xingqi2d.x},${xingqi2d.y} L${yunzhong2d.x},${yunzhong2d.y} M${taiping2d.x},${taiping2d.y} L${xinxing2d.x},${xinxing2d.y} L${farmers2d.x},${farmers2d.y}`}
                fill="none"
                stroke="#085A53"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.72"
              />
            </g>
          )}

          {/* Line from user GPS to selected target when in bounds */}
          {userProjected?.inBounds && (
            <line
              x1={is25d ? userProjected.p25d.x : userProjected.p2d.x}
              y1={is25d ? userProjected.p25d.y : userProjected.p2d.y}
              x2={is25d ? projectTo25D(selected.lat, selected.lng).x : projectTo2D(selected.lat, selected.lng).x}
              y2={is25d ? projectTo25D(selected.lat, selected.lng).y : projectTo2D(selected.lat, selected.lng).y}
              stroke="#E79A2E"
              strokeWidth="2.5"
              strokeDasharray="4 4"
            />
          )}

          {/* Interactive Nodes */}
          {DOULIU_SPOTS.map((spot) => {
            const pt = is25d ? projectTo25D(spot.lat, spot.lng) : projectTo2D(spot.lat, spot.lng);
            const active = spot.id === selected.id;
            const isQuest = spot.kind === 'quest';
            const isShop = spot.kind === 'shop';
            const badgeFill = isQuest ? '#D94E28' : isShop ? '#12703C' : '#085A53';

            return (
              <g
                key={spot.id}
                transform={`translate(${pt.x}, ${pt.y})`}
                onClick={() => setSelectedId(spot.id)}
                className="cursor-pointer"
              >
                <ellipse
                  cx="0"
                  cy="6"
                  rx={active ? 18 : 13}
                  ry={active ? 9 : 6}
                  fill={active ? '#E79A2E' : badgeFill}
                  opacity={active ? 0.38 : 0.2}
                />

                {is25d ? (
                  <g transform={active ? 'translate(0, -6)' : 'translate(0, -2)'}>
                    <rect
                      x="-14"
                      y="-30"
                      width="28"
                      height="26"
                      rx="10"
                      fill={badgeFill}
                      stroke="#FFFFFF"
                      strokeWidth={active ? 3 : 2}
                    />
                    <polygon points="-5,-5 5,-5 0,2" fill={badgeFill} />
                    <text x="0" y="-12" textAnchor="middle" fontSize="14" fontWeight="900" fill="#FFFFFF">
                      {spot.symbol}
                    </text>
                  </g>
                ) : (
                  <g>
                    <circle
                      cx="0"
                      cy="0"
                      r={active ? 15 : 12}
                      fill={badgeFill}
                      stroke="#FFFFFF"
                      strokeWidth={active ? 3 : 2}
                    />
                    <text x="0" y="5" textAnchor="middle" fontSize="13" fontWeight="900" fill="#FFFFFF">
                      {spot.symbol}
                    </text>
                  </g>
                )}

                <g transform={`translate(0, ${is25d ? 20 : 25})`}>
                  <rect
                    x="-44"
                    y="-10"
                    width="88"
                    height="18"
                    rx="9"
                    fill={active ? '#085A53' : '#FFFFFF'}
                    stroke={active ? '#E79A2E' : '#DCE5E3'}
                    strokeWidth="1.5"
                  />
                  <text
                    x="0"
                    y="2.5"
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="800"
                    fill={active ? '#FFFFFF' : '#16201F'}
                  >
                    {spot.name.replace(/（.*?）/g, '')}
                  </text>
                </g>
              </g>
            );
          })}

          {/* Live GPS / Little Nut Player Marker */}
          {(() => {
            const p = userProjected?.inBounds
              ? is25d
                ? userProjected.p25d
                : userProjected.p2d
              : is25d
              ? { x: station25d.x - 28, y: station25d.y - 8 }
              : { x: station2d.x - 26, y: station2d.y - 12 };
            return (
              <g transform={`translate(${p.x}, ${p.y})`}>
                {userProjected?.inBounds && (
                  <circle cx="0" cy="0" r="22" fill="#E79A2E" opacity="0.25">
                    <animate attributeName="r" values="14;26;14" dur="1.8s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.35;0.05;0.35" dur="1.8s" repeatCount="indefinite" />
                  </circle>
                )}
                <circle cx="0" cy="0" r="14" fill="#FEF5E6" stroke="#E79A2E" strokeWidth="2.5" />
                <image
                  href="/yunlin-peanut-head.png"
                  x="-12"
                  y="-12"
                  width="24"
                  height="24"
                  clipPath="circle(12px at 12px 12px)"
                />
              </g>
            );
          })()}
        </svg>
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
          </div>
          <div className="text-sm font-black text-[#16201F]">{selected.name}</div>
          <p className="text-xs text-[#5A6B69] leading-relaxed mt-0.5">{selected.desc}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {selected.kind !== 'transit' && onJumpToMission && (
            <button
              type="button"
              onClick={onJumpToMission}
              className="inline-flex items-center gap-1 rounded-xl bg-[#E79A2E] px-3 py-2 text-xs font-black text-white hover:bg-[#C97D16] transition cursor-pointer"
            >
              <ArrowDown className="h-3.5 w-3.5" />
              {distanceInfo?.arrived ? '現場解鎖任務' : '前往任務'}
            </button>
          )}
          <a
            href={`https://www.google.com/maps/dir/?api=1${
              userPos && !userPos.simulated ? `&origin=${userPos.lat},${userPos.lng}` : ''
            }&destination=${selected.lat},${selected.lng}&travelmode=walking`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-xl border border-[#DCE5E3] bg-[#F5F7F6] px-3 py-2 text-xs font-extrabold text-[#085A53] hover:bg-[#E9F3F1] transition"
          >
            <Navigation className="h-3.5 w-3.5" /> 導航
          </a>
        </div>
      </div>
    </div>
  );
}
