import { useMemo, useState } from 'react';
import {
  X,
  MapPin,
  Clock,
  Gift,
  Navigation,
  CheckCircle2,
  Compass,
  Nfc,
  Copy
} from 'lucide-react';
import { PUBLIC_SUPPLY_HUBS } from '../data/supplyHubs';
import { REALMS } from '../data/yunlin';

const HUB_CHECKIN_KEY = 'yunlin_hub_checkins_v1';

function getToday() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function loadCheckins() {
  try {
    const raw = localStorage.getItem(HUB_CHECKIN_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export default function SpotCheckinModal({
  spot,
  onClose,
  onSelectSpot,
  onOpenTown,
  onToast
}) {
  const [checkins, setCheckins] = useState(() => loadCheckins());
  const [filterCat, setFilterCat] = useState('全部');

  const today = getToday();
  const isCheckedToday = spot ? checkins[spot.id] === today : false;

  const realm = useMemo(
    () => (spot?.realmId ? REALMS.find((r) => r.id === spot.realmId) : null),
    [spot]
  );

  const filteredHubs = useMemo(() => {
    if (filterCat === '全部') return PUBLIC_SUPPLY_HUBS;
    return PUBLIC_SUPPLY_HUBS.filter((h) => h.category === filterCat);
  }, [filterCat]);

  const handleCheckin = () => {
    if (!spot) return;
    const next = { ...checkins, [spot.id]: today };
    setCheckins(next);
    try {
      localStorage.setItem(HUB_CHECKIN_KEY, JSON.stringify(next));
    } catch {
      // ignore storage failure
    }
    onToast?.(`✨ 已於「${spot.name}」領取今日補給！`);
  };

  const handleCopyNfcUrl = async (hubId) => {
    const url = `https://yunlin-museum.pages.dev/?spot=${encodeURIComponent(hubId)}`;
    try {
      await navigator.clipboard.writeText(url);
      onToast?.('已複製專屬 NFC / QR 掃碼網址！');
    } catch {
      onToast?.(url);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="公共補給站與 NFC 掃碼據點"
    >
      <div
        className="relative w-full max-w-lg max-h-[90dvh] overflow-hidden flex flex-col rounded-3xl bg-[#FDFBF5] border border-[#DCE5E3] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 bg-gradient-to-r from-[#085A53] to-[#12703C] text-white">
          <div className="flex items-center gap-2 min-w-0">
            <Nfc className="h-5 w-5 text-[#FBBF24] shrink-0" />
            <div className="min-w-0">
              <h3 className="font-bold text-base leading-tight truncate">
                {spot ? '現場 NFC／QR 補給據點' : '問路店・借閱站・衛生所補給網'}
              </h3>
              <p className="text-[11px] text-emerald-100/85 truncate">
                跨局處公共服務熱點・掃碼或靠卡即領探索補給
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition cursor-pointer"
            aria-label="關閉"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {spot ? (
            <>
              <div className="rounded-2xl bg-white border border-[#DCE5E3] p-4 space-y-2.5 shadow-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#E9F3F1] px-2.5 py-0.5 text-[11px] font-black text-[#085A53]">
                    {spot.category || '合作據點'}
                  </span>
                  {realm && (
                    <span className="rounded-full bg-[#FEF5E6] px-2.5 py-0.5 text-[11px] font-black text-[#9A5D12]">
                      {realm.name}
                    </span>
                  )}
                </div>

                <h4 className="text-lg font-black text-[#16201F]">{spot.name}</h4>

                {spot.address && (
                  <p className="flex items-start gap-1.5 text-xs font-semibold text-[#4A5E5B]">
                    <MapPin className="h-3.5 w-3.5 text-[#085A53] shrink-0 mt-0.5" />
                    <span>{spot.address}</span>
                  </p>
                )}
                {spot.hours && (
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-[#4A5E5B]">
                    <Clock className="h-3.5 w-3.5 text-[#085A53] shrink-0" />
                    <span>{spot.hours}</span>
                  </p>
                )}

                <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-bold text-emerald-950 flex items-start gap-2">
                  <Gift className="h-4 w-4 text-[#12703C] shrink-0 mt-0.5" />
                  <span>{spot.perk || '領取在地探索補給與文化線索'}</span>
                </div>

                {spot.tip && (
                  <p className="text-xs text-[#5A6B69] leading-relaxed">{spot.tip}</p>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  type="button"
                  onClick={handleCheckin}
                  disabled={isCheckedToday}
                  className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-3 text-sm font-black shadow-sm transition cursor-pointer ${
                    isCheckedToday
                      ? 'bg-[#E4F4EA] text-[#12703C] border border-[#BFE3D4]'
                      : 'bg-[#085A53] hover:bg-[#053F3A] text-white'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {isCheckedToday ? '今日已領取本點補給 ✓' : '一碰／掃碼領取今日補給'}
                </button>

                {spot.realmId && spot.townId && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenTown?.(spot.realmId, spot.townId);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 px-4 py-3 text-sm font-black text-white shadow-sm transition cursor-pointer"
                  >
                    <Compass className="h-4 w-4" />
                    前往鄉鎮任務
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E6ECEA] text-xs">
                <button
                  type="button"
                  onClick={() => onSelectSpot?.(null)}
                  className="font-extrabold text-[#085A53] hover:underline cursor-pointer"
                >
                  ← 查看全部公共補給站
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopyNfcUrl(spot.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#DCE5E3] bg-white px-2.5 py-1 text-[11px] font-bold text-[#4A5E5B] hover:border-[#085A53] cursor-pointer"
                  >
                    <Copy className="h-3 w-3" />
                    複製 NFC/QR 網址
                  </button>
                  {spot.lat && spot.lon && (
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${spot.lat},${spot.lon}&travelmode=walking`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-[#DCE5E3] bg-white px-2.5 py-1 text-[11px] font-bold text-[#16201F] hover:border-[#085A53]"
                    >
                      <Navigation className="h-3 w-3 text-[#E79A2E]" />
                      導航前往
                    </a>
                  )}
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="flex flex-wrap gap-1.5">
                {['全部', '問路店', '借閱站', '衛生所', '農會補給'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFilterCat(cat)}
                    className={`rounded-full px-3 py-1 text-xs font-extrabold transition cursor-pointer ${
                      filterCat === cat
                        ? 'bg-[#085A53] text-white'
                        : 'bg-white border border-[#DCE5E3] text-[#4A5E5B] hover:border-[#085A53]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="space-y-2.5">
                {filteredHubs.map((hub) => {
                  const done = checkins[hub.id] === today;
                  return (
                    <div
                      key={hub.id}
                      className="rounded-2xl bg-white border border-[#DCE5E3] p-3.5 flex flex-wrap items-center justify-between gap-2.5 shadow-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="rounded-full bg-[#E9F3F1] px-2 py-0.5 text-[10px] font-black text-[#085A53]">
                            {hub.category}
                          </span>
                          {done && (
                            <span className="rounded-full bg-[#E4F4EA] px-2 py-0.5 text-[10px] font-black text-[#12703C]">
                              今日已領 ✓
                            </span>
                          )}
                        </div>
                        <div className="text-sm font-black text-[#16201F] truncate">{hub.name}</div>
                        <div className="text-[11px] font-semibold text-[#5A6B69] truncate">
                          {hub.perk}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleCopyNfcUrl(hub.id)}
                          title="複製此站點 NFC/QR 專屬連結"
                          className="rounded-xl border border-[#DCE5E3] bg-[#F8FBFA] px-2.5 py-1.5 text-[11px] font-bold text-[#4A5E5B] hover:border-[#085A53] cursor-pointer"
                        >
                          NFC 連結
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectSpot?.(hub)}
                          className="rounded-xl bg-[#085A53] hover:bg-[#053F3A] px-3 py-1.5 text-xs font-black text-white transition cursor-pointer"
                        >
                          查看／補給
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
