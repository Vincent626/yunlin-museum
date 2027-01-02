import { useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  X,
  MapPin,
  Clock,
  Gift,
  Navigation,
  CheckCircle2,
  Compass,
  QrCode,
  Copy,
  Download,
  ArrowLeft,
  Check,
  Printer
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

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export default function SpotCheckinModal({
  spot,
  onClose,
  onSelectSpot,
  onOpenTown,
  onUpgradeTownGold,
  onToast
}) {
  const [checkins, setCheckins] = useState(() => loadCheckins());
  const [filterCat, setFilterCat] = useState('全部');
  const [qrPosterUrl, setQrPosterUrl] = useState('');
  const [qrPosterName, setQrPosterName] = useState('');
  const [generatingQr, setGeneratingQr] = useState(false);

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
    if (spot.townId && onUpgradeTownGold) {
      onUpgradeTownGold(spot.townId, 'qr_spot');
    } else {
      onToast?.(`已於「${spot.name}」領取今日補給！`);
    }
  };

  const handleCopyQrUrl = async (hubId) => {
    const url = `https://yunlin-museum.pages.dev/?spot=${encodeURIComponent(hubId)}`;
    try {
      await navigator.clipboard.writeText(url);
      onToast?.('已複製據點 QR Code 專屬網址！');
    } catch {
      onToast?.(url);
    }
  };

  const handleGenerateQrPoster = async (hub) => {
    if (!hub || generatingQr) return;
    setGeneratingQr(true);
    try {
      const spotUrl = `https://yunlin-museum.pages.dev/?spot=${encodeURIComponent(hub.id)}`;
      const qrData = await QRCode.toDataURL(spotUrl, {
        width: 420,
        margin: 2,
        color: { dark: '#085A53', light: '#FFFFFF' }
      });

      const canvas = document.createElement('canvas');
      canvas.width = 720;
      canvas.height = 960;
      const ctx = canvas.getContext('2d');

      // Warm museum background
      ctx.fillStyle = '#FDFBF5';
      ctx.fillRect(0, 0, 720, 960);

      // Outer border
      ctx.strokeStyle = '#085A53';
      ctx.lineWidth = 6;
      drawRoundedRect(ctx, 28, 28, 664, 904, 32);
      ctx.stroke();

      // Top header bar
      ctx.fillStyle = '#085A53';
      drawRoundedRect(ctx, 28, 28, 664, 130, 28);
      ctx.fill();
      ctx.fillRect(28, 120, 664, 38);

      ctx.fillStyle = '#FBBF24';
      ctx.font = 'bold 24px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`六境雲林｜${hub.category}官方補給站`, 360, 82);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 20px "Noto Sans TC", sans-serif';
      ctx.fillText('免下載 App・手機掃碼即領探索補給', 360, 124);

      // Hub Name
      ctx.fillStyle = '#16201F';
      ctx.font = 'bold 30px "Noto Sans TC", sans-serif';
      const titleText = hub.name.length > 18 ? `${hub.name.slice(0, 18)}…` : hub.name;
      ctx.fillText(titleText, 360, 224);

      // QR Code Card
      ctx.fillStyle = '#FFFFFF';
      drawRoundedRect(ctx, 140, 260, 440, 440, 28);
      ctx.fill();
      ctx.strokeStyle = '#DCE5E3';
      ctx.lineWidth = 3;
      ctx.stroke();

      await new Promise((resolve) => {
        const qImg = new Image();
        qImg.onload = () => {
          ctx.drawImage(qImg, 165, 285, 390, 390);
          resolve();
        };
        qImg.onerror = () => resolve();
        qImg.src = qrData;
      });

      // Peanut mascot badge
      await new Promise((resolve) => {
        const pImg = new Image();
        pImg.crossOrigin = 'anonymous';
        pImg.onload = () => {
          ctx.drawImage(pImg, 96, 732, 92, 92);
          resolve();
        };
        pImg.onerror = () => resolve();
        pImg.src = '/nuts/peanut.png';
      });

      ctx.textAlign = 'left';
      ctx.fillStyle = '#085A53';
      ctx.font = 'bold 24px "Noto Sans TC", sans-serif';
      ctx.fillText('掃描上方 QR Code', 208, 772);
      ctx.fillStyle = '#4A5E5B';
      ctx.font = '20px "Noto Sans TC", sans-serif';
      const perkText = hub.perk.length > 19 ? `${hub.perk.slice(0, 19)}…` : hub.perk;
      ctx.fillText(perkText, 208, 810);

      // Footer URL
      ctx.textAlign = 'center';
      ctx.fillStyle = '#7A8C89';
      ctx.font = '16px "Noto Sans TC", sans-serif';
      ctx.fillText(`yunlin-museum.pages.dev/?spot=${hub.id}`, 360, 892);

      setQrPosterUrl(canvas.toDataURL('image/png'));
      setQrPosterName(hub.name);
    } catch {
      onToast?.('產生 QR 桌卡失敗，請稍後再試');
    } finally {
      setGeneratingQr(false);
    }
  };

  const handleDownloadPoster = () => {
    if (!qrPosterUrl) return;
    const a = document.createElement('a');
    a.href = qrPosterUrl;
    a.download = `yunlin-spot-qr.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    onToast?.('已下載可列印 QR Code 桌卡！');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="公共補給站與 QR 掃碼據點"
    >
      <div
        className="relative w-full max-w-lg max-h-[90dvh] overflow-hidden flex flex-col rounded-3xl bg-[#FDFBF5] border border-[#DCE5E3] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 bg-gradient-to-r from-[#085A53] to-[#12703C] text-white">
          <div className="flex items-center gap-2 min-w-0">
            <QrCode className="h-5 w-5 text-[#FBBF24] shrink-0" />
            <div className="min-w-0">
              <h3 className="font-bold text-base leading-tight truncate">
                {qrPosterUrl
                  ? '據點可列印 QR Code 桌卡'
                  : spot
                  ? '現場 QR Code 補給據點'
                  : '問路店・借閱站・衛生所補給網'}
              </h3>
              <p className="text-[11px] text-emerald-100/85 truncate">
                跨局處公共服務熱點・免裝硬體，手機掃 QR 即領探索補給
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
          {qrPosterUrl ? (
            <div className="space-y-3 text-center">
              <div className="rounded-2xl bg-[#EEF3F1] border border-[#DCE5E3] p-3">
                <p className="text-xs font-extrabold text-[#085A53] mb-2">
                  <Printer className="inline h-3.5 w-3.5 mr-1 align-[-2px]" aria-hidden="true" />{qrPosterName} — 可直接列印張貼於櫃台（手機長按圖片亦可儲存）
                </p>
                <img
                  src={qrPosterUrl}
                  alt={`${qrPosterName} QR Code 桌卡`}
                  className="mx-auto max-h-[54vh] w-auto rounded-xl shadow-md border border-white"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setQrPosterUrl('')}
                  className="px-4 py-2.5 rounded-xl bg-white border border-[#DCE5E3] text-xs font-bold text-[#4A5E5B] hover:border-[#085A53] cursor-pointer"
                >
                  返回
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPoster}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 px-4 py-2.5 text-xs font-black text-white shadow-sm transition cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  下載可列印 QR 桌卡 (PNG)
                </button>
              </div>
            </div>
          ) : spot ? (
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
                  {isCheckedToday ? '今日已領取本點補給' : '領取今日補給'}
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
                  <ArrowLeft className="inline h-3.5 w-3.5 mr-1 align-[-2px]" aria-hidden="true" />查看全部補給站
                </button>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleGenerateQrPoster(spot)}
                    disabled={generatingQr}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#085A53] px-2.5 py-1 text-[11px] font-extrabold text-white hover:bg-[#053F3A] cursor-pointer"
                  >
                    <QrCode className="h-3 w-3" />
                    {generatingQr ? '製作中...' : '生成 QR 桌卡'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopyQrUrl(spot.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#DCE5E3] bg-white px-2.5 py-1 text-[11px] font-bold text-[#4A5E5B] hover:border-[#085A53] cursor-pointer"
                  >
                    <Copy className="h-3 w-3" />
                    複製網址
                  </button>
                  {spot.lat && spot.lon && (
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${spot.lat},${spot.lon}&travelmode=walking`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-[#DCE5E3] bg-white px-2.5 py-1 text-[11px] font-bold text-[#16201F] hover:border-[#085A53]"
                    >
                      <Navigation className="h-3 w-3 text-[#E79A2E]" />
                      導航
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
                              <Check className="inline h-3 w-3 mr-1 align-[-2px]" aria-hidden="true" />今日已領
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
                          onClick={() => handleGenerateQrPoster(hub)}
                          className="inline-flex items-center gap-1 rounded-xl border border-[#DCE5E3] bg-[#F8FBFA] px-2.5 py-1.5 text-[11px] font-bold text-[#085A53] hover:border-[#085A53] cursor-pointer"
                        >
                          <QrCode className="h-3.5 w-3.5" />
                          QR 桌卡
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectSpot?.(hub)}
                          className="rounded-xl bg-[#085A53] hover:bg-[#053F3A] px-3 py-1.5 text-xs font-black text-white transition cursor-pointer"
                        >
                          查看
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
