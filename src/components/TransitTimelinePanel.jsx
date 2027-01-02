import { useState } from 'react';
import { Bus, TrainFront, Compass, Navigation, Sparkles, ArrowLeftRight, RefreshCw, Bell, BellRing, Gift, Coins, LocateFixed, ShieldCheck, Bike, ArrowDown, ArrowUp, MapPin } from 'lucide-react';
import { RAIL_STATIONS } from '../data/yunlin';
import { freshnessLabel } from '../utils/transitView';
import { adoptServerFaction, loadFaction, lockFaction } from '../utils/faction';

function haversineMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function formatDistance(meters) {
  if (meters < 1000) return `約 ${meters} 公尺`;
  return `約 ${(meters / 1000).toFixed(1)} 公里`;
}

const STOP_SUPPLY_KEY = 'yunlin_stop_supplies_v1';
const NUT_COINS_KEY = 'yunlin_nut_coins_v1';

function getTodayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function loadTodayStopSupplies() {
  const today = getTodayStr();
  try {
    const raw = JSON.parse(localStorage.getItem(STOP_SUPPLY_KEY) || '{}');
    if (raw?.date === today && Array.isArray(raw.stopUids)) return raw;
  } catch {
    // ignore
  }
  return { date: today, stopUids: [] };
}

function loadNutCoins() {
  try {
    return Math.max(0, Number(localStorage.getItem(NUT_COINS_KEY) || 0));
  } catch {
    return 0;
  }
}

// Only trains with live data may be called on time; the rest are timetable entries.
function TrainStatus({ train }) {
  const [text, tone] =
    train.delay > 0
      ? [`誤點 ${train.delay} 分`, 'text-[#B33A2B] bg-[#FEE2E2]']
      : train.live
        ? ['準點', 'text-[#12703C] bg-[#E4F4EA]']
        : ['時刻表', 'text-[#5A6B69] bg-[#EEF3F1]'];
  return <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded shrink-0 ${tone}`}>{text}</span>;
}

const BUS_TABS = [
  { id: '201', label: '201 高鐵快捷' },
  { id: 'Y01', label: 'Y01 斗六古坑' }
];

export default function TransitTimelinePanel({
  transit,
  loading,
  selectedStation,
  onSelectStation,
  onOpenTown,
  activeMode = 'rail',
  onChangeMode,
  busDir = 0,
  onChangeBusDir,
  onRefresh,
  watchedStop = null,
  onToggleWatchStop,
  onToast
}) {
  const [supplyState, setSupplyState] = useState(() => loadTodayStopSupplies());
  const [nutCoins, setNutCoins] = useState(() => loadNutCoins());
  const [locating, setLocating] = useState(false);
  const [nearestResult, setNearestResult] = useState(null);
  const [bikeFilter, setBikeFilter] = useState('');

  const youbikeList = transit?.youbike || [];

  const handleFindNearestStops = () => {
    if (!navigator.geolocation) {
      onToast?.('您的瀏覽器不支援 GPS 定位');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        let bestRail = null;
        for (const st of RAIL_STATIONS) {
          if (st.lat == null || st.lon == null) continue;
          const dist = haversineMeters(latitude, longitude, st.lat, st.lon);
          if (!bestRail || dist < bestRail.dist) bestRail = { ...st, dist };
        }

        let bestBus = null;
        for (const rid of ['201', 'Y01']) {
          const dirs = transit?.busRoutes?.[rid]?.directions || {};
          for (const dKey of ['0', '1']) {
            const stopsList = dirs[dKey]?.stops || [];
            for (const s of stopsList) {
              if (s.lat == null || s.lon == null) continue;
              const dist = haversineMeters(latitude, longitude, s.lat, s.lon);
              if (!bestBus || dist < bestBus.dist) {
                bestBus = {
                  routeId: rid,
                  dir: Number(dKey),
                  stop: s,
                  dist
                };
              }
            }
          }
        }
        setNearestResult({ rail: bestRail, bus: bestBus });
        setLocating(false);
        onToast?.('已完成本機定位比對（座標不上傳伺服器）', MapPin);
      },
      () => {
        setLocating(false);
        onToast?.('無法取得 GPS 定位，請確認瀏覽器定位權限');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleClaimStopSupply = (stop) => {
    const today = getTodayStr();
    const cur = supplyState.date === today ? supplyState : { date: today, stopUids: [] };
    if (cur.stopUids.includes(stop.stopUid)) {
      onToast?.(`「${stop.name}」今天已經領過補給囉！`);
      return;
    }
    if (cur.stopUids.length >= 5) {
      onToast?.('今日 5 個站牌補給額度已領完，明天 00:00 重置！');
      return;
    }

    if (!loadFaction().realmId) {
      onToast?.('請先選擇支持陣營，再回來領補給！');
      document.getElementById('battle-arena')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    const { realmId } = lockFaction();

    const nextSupply = { date: today, stopUids: [...cur.stopUids, stop.stopUid] };
    setSupplyState(nextSupply);
    try {
      localStorage.setItem(STOP_SUPPLY_KEY, JSON.stringify(nextSupply));
    } catch {
      // ignore
    }

    // Roll Nut Coin drop (zero-pay virtual coin; landmark stops have higher rate)
    const isLandmark = Boolean(stop.realmHint);
    const roll = Math.random();
    let coinDrop = 0;
    if (isLandmark) {
      if (roll < 0.1) coinDrop = 10;
      else if (roll < 0.75) coinDrop = 3 + Math.floor(Math.random() * 3); // 3~5
    } else if (roll < 0.4) {
      coinDrop = 1 + Math.floor(Math.random() * 3); // 1~3
    }

    if (coinDrop > 0) {
      const nextCoins = nutCoins + coinDrop;
      setNutCoins(nextCoins);
      try {
        localStorage.setItem(NUT_COINS_KEY, String(nextCoins));
      } catch {
        // ignore
      }
    }

    // Boost player's faction by +5 in D1 Realm Battle Arena
    fetch('/api/realm-battle', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        realmId,
        delta: 5,
        taps: 1,
        sourceLabel: `${stop.name}站補給`
      })
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && adoptServerFaction(d))
      .catch(() => {});

    if (coinDrop > 0) {
      onToast?.(`【${stop.name}】補給成功！陣營 +5 分，幸運掉落 +${coinDrop} 堅果幣！`, Coins);
    } else {
      onToast?.(`【${stop.name}】補給成功！陣營 +5 分（獲得元氣水補給，祝旅途平安）`, Gift);
    }
  };

  const busRoutes = transit?.busRoutes || {};
  const activeBusRoute = activeMode !== 'rail' ? busRoutes[activeMode] : null;
  const activeDirData = activeBusRoute?.directions?.[busDir] || activeBusRoute?.directions?.[0] || null;
  const stops = activeDirData?.stops || [];
  const activeBuses = (activeBusRoute?.activeBuses || []).filter((b) => b.direction === busDir);
  const allRouteBuses = activeBusRoute?.activeBuses || [];

  const isHsr = selectedStation?.type === 'hsr';
  const stationName = selectedStation?.name || '斗六站';
  const boardReady = isHsr ? Boolean(transit?.thsr) : Boolean(transit?.tra?.ready);
  const boardWaiting = !boardReady && (loading || transit?.pending);
  const officialRail = isHsr
    ? { label: '高鐵官網', href: 'https://www.thsrc.com.tw/' }
    : { label: '臺鐵官網', href: 'https://www.railway.gov.tw/' };
  const freshKey = activeMode === 'rail' ? 'tra' : activeMode === 'youbike' ? 'bike' : 'bus';
  const liveLabel = activeMode === 'rail' && isHsr ? null : freshnessLabel(transit?.freshness?.[freshKey]);
  const railNorth = isHsr ? transit?.thsr?.north || [] : transit?.tra?.north || [];
  const railSouth = isHsr ? transit?.thsr?.south || [] : transit?.tra?.south || [];

  return (
    <div className="pt-3 border-t border-[#E6ECEA] space-y-2.5">
      {/* Mode Switcher Tabs + TDX Live Badge */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onChangeMode?.('rail')}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold transition cursor-pointer ${
              activeMode === 'rail'
                ? 'bg-[#085A53] text-white shadow-xs'
                : 'bg-white border border-[#DCE5E3] text-[#354B48] hover:border-[#085A53]'
            }`}
          >
            <TrainFront className="h-3.5 w-3.5" />
            高鐵／台鐵 5 站
          </button>

          {BUS_TABS.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => {
                onChangeMode?.(b.id);
                onChangeBusDir?.(0);
              }}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold transition cursor-pointer ${
                activeMode === b.id
                  ? 'bg-[#0D9488] text-white shadow-xs'
                  : 'bg-white border border-[#DCE5E3] text-[#354B48] hover:border-[#0D9488]'
              }`}
            >
              <Bus className="h-3.5 w-3.5" />
              {b.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => onChangeMode?.('youbike')}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold transition cursor-pointer ${
              activeMode === 'youbike'
                ? 'bg-[#D97706] text-white shadow-xs'
                : 'bg-white border border-[#DCE5E3] text-[#354B48] hover:border-[#D97706]'
            }`}
          >
            <Bike className="h-3.5 w-3.5" />
            YouBike 2.0
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleFindNearestStops}
            disabled={locating}
            className="inline-flex items-center gap-1 rounded-full border border-[#F2D29B] bg-[#FFF8E7] px-2.5 py-0.5 text-[11px] font-extrabold text-[#9A5D12] hover:bg-[#FEF3C7] disabled:opacity-60 transition cursor-pointer"
            title="用本機 GPS 找出離你最近的車站與公車站牌"
          >
            <LocateFixed className={`h-3 w-3 ${locating ? 'animate-pulse' : ''}`} />
            {locating ? '定位中…' : '最近站牌'}
          </button>
          <button
            type="button"
            onClick={() => onRefresh?.()}
            disabled={loading}
            className="inline-flex items-center gap-1 rounded-full border border-[#DCE5E3] bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-[#354B48] hover:border-[#085A53] disabled:opacity-60 transition cursor-pointer"
            title="立即更新最新動態（系統每分鐘自動同步）"
          >
            <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} />
            更新
          </button>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-black ${
              liveLabel
                ? 'bg-[#E4F4EA] text-[#12703C]'
                : 'bg-[#FEF5E6] text-[#A85F00]'
            }`}
          >
            <Sparkles className="h-3 w-3" />
            {liveLabel || (loading || transit?.pending ? '同步中…' : '時刻表模式')}
          </span>
        </div>
      </div>

      {/* Nearest Stop GPS Result Card */}
      {nearestResult && (
        <div className="rounded-xl bg-[#FFFDF7] border border-[#F2D29B] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-black text-[#9A5D12]"><MapPin className="inline h-3.5 w-3.5 mr-1 align-[-2px]" aria-hidden="true" />離你最近：</span>
            {nearestResult.rail && (
              <button
                type="button"
                onClick={() => {
                  onSelectStation?.(nearestResult.rail);
                  onChangeMode?.('rail');
                }}
                className="rounded-lg bg-white border border-[#DCE5E3] px-2.5 py-1 font-bold text-[#1D4ED8] hover:border-[#1D4ED8] cursor-pointer"
              >
                {nearestResult.rail.name}（{formatDistance(nearestResult.rail.dist)}）
              </button>
            )}
            {nearestResult.bus && (
              <button
                type="button"
                onClick={() => {
                  onChangeMode?.(nearestResult.bus.routeId);
                  onChangeBusDir?.(nearestResult.bus.dir);
                }}
                className="rounded-lg bg-white border border-[#DCE5E3] px-2.5 py-1 font-bold text-[#085A53] hover:border-[#085A53] cursor-pointer"
              >
                {nearestResult.bus.routeId} {nearestResult.bus.stop.name}（{formatDistance(nearestResult.bus.dist)}｜{nearestResult.bus.stop.statusText}）
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setNearestResult(null)}
            className="text-[11px] font-bold text-[#5A6B69] hover:text-[#16201F] cursor-pointer"
          >
            收起
          </button>
        </div>
      )}

      {/* RAIL BOARD VIEW */}
      {activeMode === 'rail' && (
        <div className="space-y-2.5">
          {/* Quick Station Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {RAIL_STATIONS.map((st) => {
              const active = selectedStation?.id === st.id || (!selectedStation && st.id === 'tra-douliu');
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => onSelectStation?.(st)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition cursor-pointer ${
                    active
                      ? st.type === 'hsr'
                        ? 'bg-[#D97706] text-white'
                        : 'bg-[#1D4ED8] text-white'
                      : 'bg-white border border-[#DCE5E3] text-[#435654] hover:border-[#1D4ED8]'
                  }`}
                >
                  {st.name}
                </button>
              );
            })}
          </div>

          {/* Northbound / Southbound 3-Train Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl bg-white border border-[#DCE5E3] p-3">
              <div className="font-black text-[#085A53] mb-1.5 flex items-center justify-between">
                <span><ArrowUp className="inline h-3.5 w-3.5 mr-1 align-[-2px]" aria-hidden="true" />{isHsr ? '高鐵雲林・北上（往南港）' : `${stationName}・北上`}</span>
                <span className="text-[10px] font-bold text-[#5A6B69]">接下來班次</span>
              </div>
              {railNorth.length > 0 ? (
                <div className="space-y-1">
                  {railNorth.map((t) => (
                    <div
                      key={`n-${t.trainNo}-${t.time}`}
                      className="flex items-center justify-between rounded-lg bg-[#F5F9F8] px-2.5 py-1.5 font-bold text-[#16201F]"
                    >
                      <span>
                        <span className="text-[#1D4ED8] mr-1.5">{t.time}</span>
                        {t.type ? `${t.type} ` : ''}
                        {t.trainNo}
                        {t.dest ? ` 往${t.dest}` : ''}
                      </span>
                      <TrainStatus train={t} />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[11px] text-[#5A6B69]">{boardWaiting ? '班次載入中…' : '目前沒有可顯示的北上班次'}</p>
              )}
            </div>

            <div className="rounded-xl bg-white border border-[#DCE5E3] p-3">
              <div className="font-black text-[#085A53] mb-1.5 flex items-center justify-between">
                <span><ArrowDown className="inline h-3.5 w-3.5 mr-1 align-[-2px]" aria-hidden="true" />{isHsr ? '高鐵雲林・南下（往左營）' : `${stationName}・南下`}</span>
                <span className="text-[10px] font-bold text-[#5A6B69]">接下來班次</span>
              </div>
              {railSouth.length > 0 ? (
                <div className="space-y-1">
                  {railSouth.map((t) => (
                    <div
                      key={`s-${t.trainNo}-${t.time}`}
                      className="flex items-center justify-between rounded-lg bg-[#F5F9F8] px-2.5 py-1.5 font-bold text-[#16201F]"
                    >
                      <span>
                        <span className="text-[#1D4ED8] mr-1.5">{t.time}</span>
                        {t.type ? `${t.type} ` : ''}
                        {t.trainNo}
                        {t.dest ? ` 往${t.dest}` : ''}
                      </span>
                      <TrainStatus train={t} />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[11px] text-[#5A6B69]">{boardWaiting ? '班次載入中…' : '目前沒有可顯示的南下班次'}</p>
              )}
            </div>
          </div>
          {!liveLabel && !boardWaiting && (
            <p className="text-[11px] text-[#5A6B69]">
              目前顯示時刻表，實際到離站請以
              <a
                href={officialRail.href}
                target="_blank"
                rel="noopener noreferrer"
                className="mx-1 font-extrabold text-[#1D4ED8] underline"
              >
                {officialRail.label}
              </a>
              為準。
            </p>
          )}
        </div>
      )}

      {/* YOUBIKE 2.0 LIVE STATIONS VIEW */}
      {activeMode === 'youbike' && (
        <div className="rounded-xl bg-white border border-[#DCE5E3] p-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-black text-[#16201F]">
                <Bike className="inline h-3.5 w-3.5 mr-1 align-[-2px]" aria-hidden="true" />雲林 YouBike 2.0 即時可借／可還車位（共 {youbikeList.length} 站）
              </div>
              <p className="text-[11px] text-[#5A6B69]">
                支援斗六、虎尾、西螺、斗南等觀光站點最後一哩路接駁
              </p>
            </div>
            <input
              type="text"
              value={bikeFilter}
              onChange={(e) => setBikeFilter(e.target.value)}
              placeholder="搜尋站名（如：斗六、虎尾）"
              className="rounded-lg border border-[#DCE5E3] px-2.5 py-1 text-xs text-[#16201F] focus:border-[#085A53] focus:outline-none"
            />
          </div>

          {youbikeList.length > 0 ? (
            <div className="max-h-60 overflow-y-auto pr-1 divide-y divide-[#EEF3F1]">
              {youbikeList
                .filter((yb) => !bikeFilter.trim() || yb.name.includes(bikeFilter.trim()))
                .slice(0, 30)
                .map((yb) => (
                  <div key={yb.uid} className="py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 text-xs">
                    <span className="font-extrabold text-[#16201F] break-words sm:truncate">{yb.name}</span>
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <span className="rounded-lg bg-[#E4F4EA] px-2 py-0.5 text-[11px] font-extrabold text-[#12703C]">
                        可借 {yb.rent ?? '-'}
                      </span>
                      <span className="rounded-lg bg-[#EFF6FF] px-2 py-0.5 text-[11px] font-extrabold text-[#1D4ED8]">
                        可還 {yb.return ?? '-'}
                      </span>
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&destination=${yb.lat},${yb.lon}&travelmode=walking`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-0.5 rounded-lg border border-[#DCE5E3] px-2 py-0.5 text-[10px] font-bold text-[#354B48] hover:border-[#085A53]"
                      >
                        <Navigation className="h-3 w-3 text-[#E79A2E]" />
                        前往
                      </a>
                    </div>
                  </div>
                ))}
            </div>
          ) : (
            <p className="text-xs text-[#5A6B69] py-2">
              {loading ? '正在從 TDX 載入 YouBike 2.0 即時車位…' : '暫無 YouBike 站點資料'}
            </p>
          )}
        </div>
      )}

      {/* BUS REAL STOPS TIMELINE VIEW */}
      {activeMode !== 'rail' && activeMode !== 'youbike' && (
        <div className="rounded-xl bg-white border border-[#DCE5E3] p-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-black text-[#16201F]">
                {activeBusRoute?.name || activeMode}
                {activeBusRoute?.operator ? (
                  <span className="ml-1.5 text-[11px] font-semibold text-[#5A6B69]">
                    （{activeBusRoute.operator}）
                  </span>
                ) : null}
              </div>
              {activeBusRoute?.note && (
                <p className="text-[11px] text-[#5A6B69] mt-0.5">{activeBusRoute.note}</p>
              )}
            </div>

            <div className="inline-flex rounded-lg border border-[#DCE5E3] bg-[#F5F9F8] p-0.5">
              {[0, 1].map((dir) => {
                const label = activeBusRoute?.directions?.[dir]?.label || (dir === 0 ? '去程' : '返程');
                const active = busDir === dir;
                return (
                  <button
                    key={dir}
                    type="button"
                    onClick={() => onChangeBusDir?.(dir)}
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-extrabold transition cursor-pointer ${
                      active ? 'bg-[#085A53] text-white' : 'text-[#435654] hover:text-[#085A53]'
                    }`}
                  >
                    <ArrowLeftRight className="h-3 w-3" />
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {!liveLabel && activeDirData?.nextDeparture && (
            <p className="text-[11px] font-bold text-[#354B48]">
              目前沒有即時動態｜首站下一班表定 {activeDirData.nextDeparture} 發車
            </p>
          )}

          {/* Moving Golden Chest Bus Live GPS Banner */}
          <div
            className={`rounded-xl border px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] ${
              activeBuses.length > 0 || allRouteBuses.length > 0
                ? 'bg-gradient-to-r from-[#FFF8E7] to-[#FEF3C7] border-[#F2D29B] text-[#7A4704]'
                : 'bg-[#F8FAF9] border-[#E6ECEA] text-[#5A6B69]'
            }`}
          >
            {activeBuses.length > 0 ? (
              <>
                <span className="font-extrabold">
                  <Sparkles className="inline h-3.5 w-3.5 mr-1 align-[-2px]" aria-hidden="true" />移動黃金寶箱公車出沒中！車號 {activeBuses.map((b) => b.plateNumb).join('、')}
                  {activeBuses[0]?.speed > 0 ? `（時速 ${activeBuses[0].speed} km/h）` : '（進站靠停中）'}
                </span>
                {activeBuses[0]?.lat && activeBuses[0]?.lon && (
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${activeBuses[0].lat},${activeBuses[0].lon}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full bg-[#D97706] text-white px-2.5 py-0.5 font-extrabold hover:bg-[#B45309] transition"
                  >
                    查看寶箱車即時位置
                  </a>
                )}
              </>
            ) : allRouteBuses.length > 0 ? (
              <span className="font-bold">
                <Bus className="inline h-3.5 w-3.5 mr-1 align-[-2px]" aria-hidden="true" />目前對向有 {allRouteBuses.length} 班「移動黃金寶箱公車」行駛中（車號 {allRouteBuses.map((b) => b.plateNumb).join('、')}），可切換方向查看！
              </span>
            ) : (
              <span className="font-semibold">
                <Coins className="inline h-3.5 w-3.5 mr-1 align-[-2px]" aria-hidden="true" />本路線為「移動黃金寶箱公車」合作路線；目前車輛尚未出車，可先看下方各站表定下一班時間。
              </span>
            )}
          </div>

          {/* Nut Coin & Daily Stop Supply Counter */}
          <div className="rounded-xl bg-[#F5F9F8] border border-[#DCE5E3] px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span className="inline-flex items-center gap-1 font-black text-[#9A5D12]">
              <Coins className="h-3.5 w-3.5 text-[#D97706]" />
              我的堅果幣：<strong className="text-xs">{nutCoins}</strong> 枚
            </span>
            <span className="font-bold text-[#354B48]">
              站牌補給進度：<strong className="text-[#085A53]">{supplyState.stopUids.length}/5 站</strong>（每站必得陣營 +5 分・機率掉堅果幣）
            </span>
          </div>

          {stops.length > 0 ? (
            <div className="max-h-60 overflow-y-auto pr-1 divide-y divide-[#EEF3F1]">
              {stops.map((stop) => {
                const isImminent = stop.status === 'live' && stop.mins <= 3;
                const isLive = stop.status === 'live';
                const navHref =
                  stop.lat && stop.lon
                    ? `https://www.google.com/maps/dir/?api=1&destination=${stop.lat},${stop.lon}&travelmode=walking`
                    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`雲林 ${stop.name}`)}`;

                return (
                  <div
                    key={stop.stopUid}
                    className="py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[10px] font-black ${
                          isImminent
                            ? 'bg-[#12703C] text-white animate-pulse'
                            : isLive
                            ? 'bg-[#E4F4EA] text-[#12703C]'
                            : 'bg-[#EEF3F1] text-[#5A6B69]'
                        }`}
                      >
                        {stop.seq}
                      </span>
                      <span className="font-extrabold text-[#16201F] truncate">{stop.name}</span>

                      {stop.realmHint && (
                        <button
                          type="button"
                          onClick={() => onOpenTown?.(stop.realmHint.realmId, stop.realmHint.townId)}
                          className="inline-flex items-center gap-1 rounded-full bg-[#FEF5E6] border border-[#F2D29B] px-2 py-0.5 text-[10px] font-extrabold text-[#9A5D12] hover:bg-[#FDE8C4] transition cursor-pointer shrink-0"
                        >
                          <Compass className="h-3 w-3" />
                          {stop.realmHint.label}
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`rounded-lg px-2 py-0.5 text-[11px] font-extrabold ${
                          isImminent
                            ? 'bg-[#12703C] text-white'
                            : isLive
                            ? 'bg-[#E4F4EA] text-[#12703C]'
                            : 'bg-[#F5F9F8] text-[#5A6B69]'
                        }`}
                      >
                        {stop.statusText}
                        {!isLive && stop.nextSchedule ? `（下班 ${stop.nextSchedule}）` : ''}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleClaimStopSupply(stop)}
                        className={`inline-flex items-center gap-0.5 rounded-lg border px-2 py-0.5 text-[10px] font-extrabold transition cursor-pointer ${
                          supplyState.stopUids.includes(stop.stopUid)
                            ? 'border-[#BFE3D4] bg-[#E4F4EA] text-[#12703C]'
                            : 'border-[#F2D29B] bg-[#FFF8E7] text-[#9A5D12] hover:bg-[#FEF3C7]'
                        }`}
                      >
                        <Gift className="h-3 w-3" />
                        {supplyState.stopUids.includes(stop.stopUid) ? '已領' : '領補給'}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onToggleWatchStop?.({
                            routeId: activeMode,
                            dir: busDir,
                            stopUid: stop.stopUid,
                            name: stop.name
                          })
                        }
                        title="設定此站到站提醒（剩 3 分鐘內通知）"
                        className={`inline-flex items-center gap-0.5 rounded-lg border px-2 py-0.5 text-[10px] font-bold transition cursor-pointer ${
                          watchedStop?.stopUid === stop.stopUid && watchedStop?.dir === busDir
                            ? 'border-[#D97706] bg-[#FEF3C7] text-[#9A5D12]'
                            : 'border-[#DCE5E3] text-[#5A6B69] hover:border-[#085A53]'
                        }`}
                      >
                        {watchedStop?.stopUid === stop.stopUid && watchedStop?.dir === busDir ? (
                          <BellRing className="h-3 w-3 text-[#D97706]" />
                        ) : (
                          <Bell className="h-3 w-3" />
                        )}
                        提醒
                      </button>

                      <a
                        href={navHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={`步行導航至 ${stop.name}`}
                        className="inline-flex items-center gap-0.5 rounded-lg border border-[#DCE5E3] px-2 py-0.5 text-[10px] font-bold text-[#354B48] hover:border-[#085A53] transition"
                      >
                        <Navigation className="h-3 w-3 text-[#E79A2E]" />
                        站牌
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-[#5A6B69] py-2">
              {loading || transit?.pending ? '正在載入站牌與時刻…' : '暫無路線站牌資料，請稍後再試。'}
            </p>
          )}
        </div>
      )}

      {/* GPS Privacy & Travel Safety Notice */}
      <div className="flex items-center gap-1.5 text-[10px] font-semibold text-[#5A6B69] pt-1">
        <ShieldCheck className="h-3.5 w-3.5 text-[#085A53] shrink-0" />
        <span>
          安全與隱私提醒：GPS 僅於本機瀏覽器計算站牌距離，不會上傳個人軌跡；行進或騎乘時請勿操作手機，請於安全處停妥後再行探索。
        </span>
      </div>
    </div>
  );
}
