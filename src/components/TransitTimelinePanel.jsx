import { Bus, TrainFront, Compass, Navigation, Sparkles, ArrowLeftRight, RefreshCw, Bell, BellRing } from 'lucide-react';
import { RAIL_STATIONS } from '../data/yunlin';

const BUS_TABS = [
  { id: '201', label: '201 高鐵快捷' },
  { id: 'Y01', label: 'Y01 斗六古坑' },
  { id: 'Y02', label: 'Y02 北港虎尾' }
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
  onToggleWatchStop
}) {

  const busRoutes = transit?.busRoutes || {};
  const activeBusRoute = activeMode !== 'rail' ? busRoutes[activeMode] : null;
  const activeDirData = activeBusRoute?.directions?.[busDir] || activeBusRoute?.directions?.[0] || null;
  const stops = activeDirData?.stops || [];
  const activeBuses = (activeBusRoute?.activeBuses || []).filter((b) => b.direction === busDir);
  const allRouteBuses = activeBusRoute?.activeBuses || [];

  const isHsr = selectedStation?.type === 'hsr';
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
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onRefresh?.()}
            disabled={loading}
            className="inline-flex items-center gap-1 rounded-full border border-[#DCE5E3] bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-[#354B48] hover:border-[#085A53] disabled:opacity-60 transition cursor-pointer"
            title="立即更新最新動態（系統每 30 秒自動同步）"
          >
            <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} />
            更新
          </button>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-black ${
              transit?.source === 'tdx_live'
                ? 'bg-[#E4F4EA] text-[#12703C]'
                : 'bg-[#FEF5E6] text-[#A85F00]'
            }`}
          >
            <Sparkles className="h-3 w-3" />
            {loading ? 'TDX 同步中…' : transit?.source === 'tdx_live' ? '30s 自動同步' : '轉乘參考'}
          </span>
        </div>
      </div>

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
                <span>▲ {isHsr ? '高鐵雲林・北上（往南港）' : `${transit?.tra?.stationName || '斗六車站'}・北上`}</span>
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
                      {t.delay > 0 ? (
                        <span className="text-[10px] font-extrabold text-[#B33A2B] bg-[#FEE2E2] px-1.5 py-0.5 rounded">
                          誤點 {t.delay} 分
                        </span>
                      ) : (
                        <span className="text-[10px] font-extrabold text-[#12703C] bg-[#E4F4EA] px-1.5 py-0.5 rounded">
                          準點
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[11px] text-[#5A6B69]">目前時段暫無北上班次資料</p>
              )}
            </div>

            <div className="rounded-xl bg-white border border-[#DCE5E3] p-3">
              <div className="font-black text-[#085A53] mb-1.5 flex items-center justify-between">
                <span>▼ {isHsr ? '高鐵雲林・南下（往左營）' : `${transit?.tra?.stationName || '斗六車站'}・南下`}</span>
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
                      {t.delay > 0 ? (
                        <span className="text-[10px] font-extrabold text-[#B33A2B] bg-[#FEE2E2] px-1.5 py-0.5 rounded">
                          誤點 {t.delay} 分
                        </span>
                      ) : (
                        <span className="text-[10px] font-extrabold text-[#12703C] bg-[#E4F4EA] px-1.5 py-0.5 rounded">
                          準點
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[11px] text-[#5A6B69]">目前時段暫無南下班次資料</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* BUS REAL STOPS TIMELINE VIEW */}
      {activeMode !== 'rail' && (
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
                  ✨ 移動黃金寶箱公車出沒中！車號 {activeBuses.map((b) => b.plateNumb).join('、')}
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
                🚌 目前對向有 {allRouteBuses.length} 班「移動黃金寶箱公車」行駛中（車號 {allRouteBuses.map((b) => b.plateNumb).join('、')}），可切換方向查看！
              </span>
            ) : (
              <span className="font-semibold">
                🪙 本路線為「移動黃金寶箱公車」合作路線；目前車輛尚未出車，可先看下方各站表定下一班時間。
              </span>
            )}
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
              {loading ? '正在從 TDX 載入真實站牌與時刻…' : '暫無路線站牌資料，請稍後再試。'}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
