import { useState } from 'react';
import {
  Sparkles,
  ArrowRight,
  Compass,
  Landmark,
  Trees,
  Coffee,
  TrainFront,
  Utensils,
  Sprout,
  Waves,
  Navigation,
  Gift,
  CheckCircle2
} from 'lucide-react';
import { REALMS, TOWNS_20, TRAIL_STOPS_BY_TOWN, TRANSIT_BY_TOWN, PUBLIC_TRANSIT_ROUTES } from '../data/yunlin';
import { REALM_ICONS } from '../utils/realmIcons';
import TownMicroMap from './TownMicroMap';
import LiveTransitPanel from './LiveTransitPanel';
import NoCarTrips from './NoCarTrips';
import TransitNotice from './TransitNotice';

const STOP_ICONS = {
  landmark: Landmark,
  trees: Trees,
  coffee: Coffee,
  train: TrainFront,
  utensils: Utensils,
  sprout: Sprout,
  waves: Waves,
  sparkles: Sparkles
};

export default function DouliuMvpView({
  townsDone = {},
  vouchers = {},
  approvedSpots = [],
  mapSpots = [],
  onOpenTown,
  onGoPass
}) {
  const [selectedRealm, setSelectedRealm] = useState('all');
  const [selectedTransitRouteId, setSelectedTransitRouteId] = useState(null);
  const [selectedTownId, setSelectedTownId] = useState('douliu');

  const activeTransitRoute = PUBLIC_TRANSIT_ROUTES.find((r) => r.id === selectedTransitRouteId);
  const visibleTowns = activeTransitRoute
    ? activeTransitRoute.townIds.map((id) => TOWNS_20.find((t) => t.id === id)).filter(Boolean)
    : selectedRealm === 'all'
    ? TOWNS_20
    : TOWNS_20.filter((t) => t.realm === selectedRealm);

  const town =
    TOWNS_20.find((t) => t.id === selectedTownId) || visibleTowns[0] || TOWNS_20[0];
  const realm = REALMS.find((r) => r.id === town.realm) || REALMS[0];
  const RealmIcon = REALM_ICONS[realm.id] || Compass;

  const isDone = Boolean(townsDone[town.id]);
  const redeemed = vouchers[town.id]?.status === 'redeemed';
  const stops = TRAIL_STOPS_BY_TOWN[town.id] || [];
  const transit = TRANSIT_BY_TOWN[town.id];
  const mapsUrl = transit
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(transit.dest)}&travelmode=transit`
    : '#';

  function handleSelectRealm(realmId) {
    setSelectedTransitRouteId(null);
    setSelectedRealm(realmId);
    if (realmId !== 'all') {
      const firstInRealm = TOWNS_20.find((t) => t.realm === realmId);
      if (firstInRealm) setSelectedTownId(firstInRealm.id);
    }
  }

  function handleSelectTransitRoute(route) {
    if (selectedTransitRouteId === route.id) {
      setSelectedTransitRouteId(null);
      return;
    }
    setSelectedTransitRouteId(route.id);
    setSelectedRealm('all');
    if (route.townIds[0]) {
      setSelectedTownId(route.townIds[0]);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-7 space-y-5">
      <NoCarTrips
        townName={(id) => TOWNS_20.find((t) => t.id === id)?.name || ''}
        onPickTown={(id) => {
          setSelectedTransitRouteId(null);
          setSelectedRealm('all');
          setSelectedTownId(id);
          document.getElementById('town-switcher')?.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      {/* Realm & 20-Township Switcher */}
      <section id="town-switcher" className="rounded-3xl bg-white border border-[#E0E8E6] p-4 sm:p-5 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-black text-[#085A53]">
            <Compass className="h-4 w-4 text-[#E79A2E]" /> 第一次來雲林？從斗六出發，切換探索六境 20 鄉鎮
          </div>
          <span className="text-[11px] font-bold text-[#5A6B69]">
            已解鎖 {Object.keys(townsDone).length} / 20 鄉鎮
          </span>
        </div>

        {/* Realm Filter */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => handleSelectRealm('all')}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold border transition cursor-pointer ${
              selectedRealm === 'all'
                ? 'bg-[#085A53] text-white border-[#085A53]'
                : 'bg-[#F5F7F6] text-[#5A6B69] border-[#DCE5E3] hover:border-[#085A53]'
            }`}
          >
            <Compass className="h-3 w-3" /> 全部 20 鄉鎮
          </button>
          {REALMS.map((r) => {
            const RIcon = REALM_ICONS[r.id] || Compass;
            const active = !selectedTransitRouteId && selectedRealm === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => handleSelectRealm(r.id)}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold border transition cursor-pointer ${
                  active
                    ? 'text-white border-transparent'
                    : 'bg-white text-[#5A6B69] border-[#DCE5E3] hover:border-[#085A53]'
                }`}
                style={active ? { backgroundColor: r.color } : undefined}
              >
                <RIcon className="h-3 w-3" /> {r.char}境
              </button>
            );
          })}
        </div>

        {/* Public Transit Priority Filter (No-car travelers) */}
        <div className="rounded-2xl bg-[#F4F8FF] border border-[#BFDBFE] p-3 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-black text-[#1D4ED8]">
              <TrainFront className="h-3.5 w-3.5" /> 無車族大眾運輸優先線（點選篩選沿線可達鄉鎮）
            </span>
            {activeTransitRoute && (
              <button
                type="button"
                onClick={() => setSelectedTransitRouteId(null)}
                className="text-[11px] font-bold text-[#1D4ED8] hover:underline cursor-pointer"
              >
                顯示全部鄉鎮
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PUBLIC_TRANSIT_ROUTES.map((route) => {
              const active = selectedTransitRouteId === route.id;
              return (
                <button
                  key={route.id}
                  type="button"
                  onClick={() => handleSelectTransitRoute(route)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold border transition cursor-pointer ${
                    active
                      ? 'bg-[#1D4ED8] text-white border-[#1D4ED8] shadow-xs'
                      : 'bg-white text-[#1E3A8A] border-[#BFDBFE] hover:border-[#1D4ED8]'
                  }`}
                >
                  <TrainFront className="h-3 w-3" />
                  <span>{route.badge}｜{route.title}</span>
                </button>
              );
            })}
          </div>
          {activeTransitRoute && (
            <>
              <p className="text-[11px] font-semibold text-[#1E40AF]">{activeTransitRoute.summary}</p>
              <TransitNotice />
            </>
          )}
          <LiveTransitPanel defaultStation={town.id} />
        </div>

        {/* Township Pills */}
        <div className="flex flex-wrap gap-1.5 pt-1 border-t border-[#E0E8E6]">
          {visibleTowns.map((t) => {
            const active = t.id === town.id;
            const tDone = Boolean(townsDone[t.id]);
            const tRedeemed = vouchers[t.id]?.status === 'redeemed';
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedTownId(t.id)}
                className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold border transition cursor-pointer ${
                  active
                    ? 'bg-[#E79A2E] text-white border-[#E79A2E] shadow-xs'
                    : tRedeemed
                    ? 'bg-[#FEF5E6] text-[#9A5B06] border-[#F2D29B]'
                    : tDone
                    ? 'bg-[#E9F3F1] text-[#085A53] border-[#085A53]/30'
                    : 'bg-white text-[#5A6B69] border-[#DCE5E3] hover:border-[#085A53]'
                }`}
              >
                {(tDone || tRedeemed) && <CheckCircle2 className="h-3 w-3 shrink-0" />}
                <span>{t.name}</span>
                {t.id === 'douliu' && (
                  <span
                    className={`rounded-full px-1.5 py-0.2 text-[10px] font-black ${
                      active ? 'bg-white/25 text-white' : 'bg-[#E9F3F1] text-[#085A53]'
                    }`}
                  >
                    首發
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Selected Township Hero Card */}
      <section className="relative overflow-hidden rounded-3xl bg-white border border-[#E0E8E6] p-5 sm:p-6 shadow-sm">
        <div
          className="absolute top-0 left-0 right-0 h-1.5"
          style={{ background: `linear-gradient(90deg, ${realm.color}, #E79A2E)` }}
        />
        <div className="grid grid-cols-1 sm:grid-cols-[160px_minmax(0,1fr)] gap-5 items-center">
          <div className="w-36 sm:w-full mx-auto rounded-2xl border border-[#F2D29B] bg-[#FEF5E6] p-3 flex flex-col items-center justify-center">
            <img
              src="/yunlin-peanut.png"
              alt="雲林小堅果公仔"
              className="w-24 sm:w-28 h-auto object-contain"
            />
            <span className="mt-1 text-[10px] font-black text-[#085A53]">雲林小堅果帶路</span>
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold text-white"
                style={{ backgroundColor: realm.color }}
              >
                <RealmIcon className="h-3.5 w-3.5" /> {realm.char}境・{realm.name.split('・')[1] || realm.name}
              </span>
              {town.id === 'douliu' && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF5E6] px-2.5 py-1 text-xs font-extrabold text-[#9A5B06]">
                  <Sparkles className="h-3 w-3 text-[#E79A2E]" /> 推薦首發示範站
                </span>
              )}
            </div>

            <h1 className="flex items-center gap-2 text-2xl font-black text-[#16201F] mb-1.5">
              <Landmark className="h-6 w-6 text-[#085A53] shrink-0" />
              <span>{town.name}｜{town.trail}</span>
            </h1>

            <p className="text-sm text-[#5A6B69] mb-2">{town.guide}</p>

            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#085A53] mb-4">
              <Gift className="h-3.5 w-3.5 text-[#E79A2E]" />
              完賽好禮：{town.gift}（庫存：{town.stock}）
            </p>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onOpenTown(town.realm, town.id)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#E79A2E] px-5 py-2.5 text-sm font-black text-white shadow-sm hover:bg-[#C97D16] transition cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                {isDone ? (redeemed ? '查看已兌換憑證' : '開啟電子兌換券') : `立即開始${town.name}任務`}
              </button>
              <button
                type="button"
                onClick={onGoPass}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE5E3] bg-white px-4 py-2.5 text-sm font-bold text-[#085A53] hover:bg-[#E9F3F1] transition cursor-pointer"
              >
                查看我的堅果證 <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <TownMicroMap
        key={town.id}
        townId={town.id}
        townName={town.name}
        approvedSpots={approvedSpots}
        mapSpots={mapSpots}
        onJumpToMission={() => onOpenTown(town.realm, town.id)}
      />

      {/* 3 Curated Stops */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {stops.map((s) => {
          const Icon = STOP_ICONS[s.icon] || Landmark;
          return (
            <div key={s.no} className="rounded-2xl bg-white border border-[#E0E8E6] p-4 shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="inline-grid h-7 w-7 place-items-center rounded-full bg-[#085A53] text-xs font-black text-white">
                  {s.no}
                </span>
                <Icon className="h-4 w-4 text-[#E79A2E]" />
              </div>
              <h2 className="inline-flex items-center gap-1.5 text-base font-black text-[#16201F] mb-1">
                <Icon className="h-4 w-4 text-[#085A53] shrink-0" />
                <span>{s.title}</span>
              </h2>
              <p className="text-xs text-[#5A6B69] leading-relaxed">{s.desc}</p>
            </div>
          );
        })}
      </section>

      {/* Quick Transit Strip */}
      {transit && (
        <section className="rounded-2xl bg-[#F8FBFA] border border-[#DCE5E3] p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="w-full min-w-0 sm:w-auto sm:flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="inline-flex items-center gap-1 text-xs font-black text-[#085A53]">
                <TrainFront className="h-4 w-4 text-[#E79A2E]" /> 交通怎麼去
              </span>
              <span className="rounded-full bg-[#E9F3F1] px-2.5 py-0.5 text-[11px] font-extrabold text-[#085A53]">
                {transit.tag}
              </span>
            </div>
            <p className="text-xs text-[#5A6B69] leading-relaxed">{transit.tip}</p>
            <TransitNotice className="mt-2" />
          </div>
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#085A53] px-4 py-2 text-xs font-black text-white hover:bg-[#053F3A] transition shrink-0"
          >
            <Navigation className="h-3.5 w-3.5 text-[#E79A2E]" /> 開啟 Google Maps 路線
          </a>
        </section>
      )}
    </div>
  );
}
