import { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  X,
  MapPin,
  Target,
  QrCode,
  CheckCircle2,
  Sparkles,
  Compass,
  Lamp,
  Award,
  Coffee,
  Droplets,
  Sprout,
  Sun,
  Drum,
  Wind,
  Eye,
  Shell,
  Carrot,
  Milk,
  Leaf,
  TrainFront,
  Navigation,
  Car,
  Footprints,
  ExternalLink
} from 'lucide-react';
import { TOWNS_20, ORIGIN_PRESETS, TRANSIT_BY_TOWN } from '../data/yunlin';
import { REALM_ICONS } from '../utils/realmIcons';
import TownMicroMap from './TownMicroMap';

export default function RealmModal({
  realm,
  initialTownId,
  townsDone,
  vouchers,
  approvedSpots = [],
  mapSpots = [],
  cardSerial,
  onClose,
  onCompleteTown,
  onRedeemTown,
  onToast
}) {
  const towns = TOWNS_20.filter((t) => t.realm === realm.id);
  const [selectedTownId, setSelectedTownId] = useState(() => {
    if (initialTownId && towns.some((t) => t.id === initialTownId)) return initialTownId;
    return towns[0]?.id || '';
  });
  const [redeemInput, setRedeemInput] = useState('');
  const [qrUrl, setQrUrl] = useState('');
  const [originId, setOriginId] = useState('current');
  const [travelMode, setTravelMode] = useState('transit');
  const voucherRef = useRef(null);
  const missionRef = useRef(null);

  const selectedTown = towns.find((t) => t.id === selectedTownId) || towns[0];
  const transitInfo = selectedTown ? TRANSIT_BY_TOWN[selectedTown.id] : null;
  const selectedOrigin = ORIGIN_PRESETS.find((o) => o.id === originId) || ORIGIN_PRESETS[0];
  const mapsDirectionsUrl = selectedTown
    ? `https://www.google.com/maps/dir/?api=1${
        selectedOrigin.query ? `&origin=${encodeURIComponent(selectedOrigin.query)}` : ''
      }&destination=${encodeURIComponent(transitInfo?.dest || `雲林${selectedTown.name}`)}&travelmode=${travelMode}`
    : '#';
  const isTownDone = Boolean(townsDone[selectedTown?.id]);
  const voucher = vouchers[selectedTown?.id];
  const isRedeemed = voucher?.status === 'redeemed';

  useEffect(() => {
    if (!isTownDone || !selectedTown) {
      setQrUrl('');
      return;
    }
    const payload = `YUNLIN:${selectedTown.id}:${cardSerial || 'GUEST'}`;
    QRCode.toDataURL(payload, { width: 200, margin: 1, color: { dark: '#085A53', light: '#FFFFFF' } })
      .then(setQrUrl)
      .catch(() => {});
  }, [isTownDone, selectedTown, cardSerial]);

  function triggerDone() {
    onCompleteTown(realm.id, selectedTown?.id);
    setTimeout(() => {
      voucherRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 120);
  }

  function handleRedeem(e) {
    e.preventDefault();
    const code = redeemInput.trim();
    if (code !== '8888') {
      onToast('請輸入 4 碼店員核銷確認碼（封測示範碼：8888）');
      return;
    }
    onRedeemTown(selectedTown.id);
    setRedeemInput('');
  }

  const RIcon = REALM_ICONS[realm.id] || Compass;
  const mission = selectedTown?.mission;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F201E]/60 p-4 backdrop-blur-xs"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="relative w-full max-w-2xl max-h-[92dvh] overflow-hidden flex flex-col rounded-3xl bg-white shadow-2xl border border-[#DCE5E3]">
        <button
          type="button"
          onClick={onClose}
          aria-label="關閉"
          className="absolute top-4 right-4 z-10 grid h-9 w-9 place-items-center rounded-full bg-[#F5F7F6] text-[#5A6B69] hover:bg-[#085A53] hover:text-white transition cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6">

        {/* Hero */}
        <div className="flex items-center gap-4 border-b border-[#E0E8E6] pb-4 mb-4">
          <div
            className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-white shadow-sm"
            style={{ backgroundColor: realm.color }}
          >
            <RIcon className="h-7 w-7" />
          </div>
          <div>
            <span className="block text-xs font-extrabold tracking-wider text-[#085A53]">地景六境・{realm.char}境</span>
            <h2 className="flex items-center gap-1.5 text-xl font-black text-[#16201F]">
              <RIcon className="h-5 w-5 shrink-0" style={{ color: realm.color }} />
              <span>{realm.name}</span>
            </h2>
            <p className="text-sm text-[#5A6B69]">涵蓋鄉鎮：{realm.subtitle}</p>
          </div>
        </div>

        {/* Step 1: Townships */}
        <div className="mb-4">
          <div className="text-xs font-extrabold text-[#085A53] mb-2">1. 選擇鄉鎮文化徑（各鄉鎮皆有獨立任務與禮物）</div>
          <div className="flex flex-wrap gap-2">
            {towns.map((t) => {
              const tv = vouchers[t.id];
              const td = Boolean(townsDone[t.id]);
              const active = t.id === selectedTown?.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedTownId(t.id)}
                  className={`rounded-full px-3.5 py-1.5 text-sm font-bold border transition cursor-pointer ${
                    active
                      ? 'bg-[#085A53] text-white border-[#085A53]'
                      : tv?.status === 'redeemed'
                      ? 'bg-[#FEF5E6] text-[#9A5B06] border-[#E79A2E]'
                      : td
                      ? 'bg-[#E9F3F1] text-[#085A53] border-[#085A53]/30'
                      : 'bg-white text-[#5A6B69] border-[#DCE5E3] hover:border-[#085A53]'
                  }`}
                >
                  {t.name}
                  {tv?.status === 'redeemed' ? '（已兌換）' : td ? '（已解鎖）' : ''}
                </button>
              );
            })}
          </div>
        </div>

        {/* Town Info & Mission Summary */}
        {selectedTown && mission && (
          <>
            <TownMicroMap
              key={selectedTown.id}
              townId={selectedTown.id}
              townName={selectedTown.name}
              approvedSpots={approvedSpots}
              mapSpots={mapSpots}
              onJumpToMission={() => missionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              <div className="rounded-2xl bg-[#F5F7F6] p-3.5 border border-[#E0E8E6]">
                <div className="flex items-center gap-1.5 text-xs font-black text-[#085A53] mb-1">
                  <MapPin className="h-4 w-4" /> 文化徑與帶路人
                </div>
                <p className="text-sm font-bold text-[#16201F] mb-1">
                  {selectedTown.trail}（{selectedTown.route}）
                </p>
                <p className="text-xs text-[#5A6B69] mb-1">{selectedTown.guide}</p>
                <p className="text-xs font-extrabold text-[#085A53]">
                  禮物：{selectedTown.gift}｜庫存：{selectedTown.stock}
                </p>
              </div>

              <div className="rounded-2xl bg-[#F5F7F6] p-3.5 border border-[#E0E8E6]">
                <div className="flex items-center gap-1.5 text-xs font-black text-[#085A53] mb-1">
                  <Target className="h-4 w-4" /> 2. {selectedTown.name}專屬任務
                </div>
                <p className="text-sm font-bold text-[#16201F] mb-1">{mission.title}</p>
                <p className="text-xs text-[#5A6B69]">{mission.how}</p>
              </div>
            </div>

            {/* Step 2: Interactive Mini-Game */}
            <div ref={missionRef} className="rounded-2xl bg-[#F5F7F6] border border-[#E0E8E6] p-4 mb-4">
              <MiniGame
                key={selectedTown.id}
                mission={mission}
                townId={selectedTown.id}
                isDone={isTownDone}
                onComplete={triggerDone}
              />
            </div>

            {/* Transit Guide: How to get here */}
            {transitInfo && (
              <div className="rounded-2xl bg-[#F8FBFA] border border-[#DCE5E3] p-3.5 sm:p-4 mb-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <div className="inline-flex items-center gap-1.5 text-xs font-black text-[#085A53]">
                    <TrainFront className="h-4 w-4 text-[#E79A2E]" /> 我要怎麼抵達「{selectedTown.name}」？
                  </div>
                  <span className="rounded-full bg-[#E9F3F1] px-2.5 py-0.5 text-[11px] font-extrabold text-[#085A53]">
                    {transitInfo.tag}
                  </span>
                </div>
                <p className="text-xs text-[#5A6B69] leading-relaxed mb-3">{transitInfo.tip}</p>

                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                  <div className="flex items-center gap-1.5 flex-1 min-w-0">
                    <span className="text-[11px] font-extrabold text-[#5A6B69] shrink-0">出發點</span>
                    <select
                      aria-label="選擇出發點"
                      value={originId}
                      onChange={(e) => setOriginId(e.target.value)}
                      className="w-full sm:w-auto flex-1 min-w-0 rounded-xl border border-[#DCE5E3] bg-white px-2.5 py-1.5 text-xs font-bold text-[#16201F]"
                    >
                      {ORIGIN_PRESETS.map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-1" role="group" aria-label="交通方式">
                    {[
                      { id: 'transit', label: '大眾運輸', icon: TrainFront },
                      { id: 'driving', label: '開車', icon: Car },
                      { id: 'walking', label: '步行', icon: Footprints }
                    ].map((m) => {
                      const MIcon = m.icon;
                      const active = travelMode === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setTravelMode(m.id)}
                          className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-extrabold transition cursor-pointer ${
                            active
                              ? 'border-[#085A53] bg-[#085A53] text-white'
                              : 'border-[#DCE5E3] bg-white text-[#5A6B69] hover:border-[#085A53]'
                          }`}
                        >
                          <MIcon className="h-3 w-3" />
                          <span>{m.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <a
                    href={mapsDirectionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#E79A2E] px-3.5 py-1.5 text-xs font-black text-white hover:bg-[#C97D16] transition shrink-0"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    查看抵達路線
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            )}
          </>
        )}

        {/* Step 3: Real QR Voucher */}
        {isTownDone && selectedTown && (
          <div ref={voucherRef} className="rounded-2xl border-2 border-dashed border-[#E79A2E] bg-[#FEF5E6] p-4">
            <div className="flex flex-wrap items-center gap-4">
              {qrUrl && (
                <img
                  src={qrUrl}
                  alt="電子兌換券 QR Code"
                  className="h-24 w-24 rounded-xl bg-white p-1.5 border border-[#E0E8E6] shrink-0"
                />
              )}
              <div className="flex-1 min-w-[200px]">
                <div className="flex items-center gap-1.5 text-base font-black text-[#16201F] mb-1">
                  {isRedeemed ? (
                    <>
                      <CheckCircle2 className="h-5 w-5 text-[#085A53]" /> 已兌換：{selectedTown.gift}
                    </>
                  ) : (
                    <>
                      <QrCode className="h-5 w-5 text-[#C97D16]" /> 3. 電子兌換券：{selectedTown.gift}
                    </>
                  )}
                </div>
                <p className="text-xs font-semibold text-[#5A6B69] mb-2.5">
                  {isRedeemed
                    ? `核銷時間：${new Date(voucher.redeemedAt).toLocaleString('zh-TW')}｜堅果證已亮星`
                    : '請由合作農會／店家輸入 4 碼確認碼核銷（封測示範碼：8888）'}
                </p>
                {!isRedeemed && (
                  <form onSubmit={handleRedeem} className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      maxLength={6}
                      value={redeemInput}
                      onChange={(e) => setRedeemInput(e.target.value)}
                      placeholder="輸入確認碼 8888"
                      className="rounded-xl border border-[#DCE5E3] bg-white px-3 py-1.5 text-sm font-semibold w-full sm:w-44"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-[#E79A2E] px-4 py-1.5 text-sm font-extrabold text-white hover:bg-[#C97D16] transition cursor-pointer"
                    >
                      確認核銷兌換
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}
        </div>
      </div>
    </div>
  );
}

function MiniGame({ mission, townId, isDone, onComplete }) {
  const completedRef = useRef(false);
  const [tapCount, setTapCount] = useState(0);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizMsg, setQuizMsg] = useState('');
  const [holdPct, setHoldPct] = useState(0);
  const holdTimer = useRef(null);
  const scratchCanvas = useRef(null);
  const isScratchingRef = useRef(false);
  const [scratchPct, setScratchPct] = useState(0);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [cursorPos, setCursorPos] = useState(50);
  const [timingHits, setTimingHits] = useState(0);
  const [timingMsg, setTimingMsg] = useState('');

  // New unique games state
  const [pourPct, setPourPct] = useState(0);
  const pourLastAtRef = useRef(0);
  const pourLastPosRef = useRef(null);
  const [sortScore, setSortScore] = useState(0);
  const [sortMsg, setSortMsg] = useState('');
  const [bloomSteps, setBloomSteps] = useState([0, 0, 0]);
  const [shakePct, setShakePct] = useState(0);
  const [pullProgress, setPullProgress] = useState([0, 0, 0, 0, 0]);
  const [rhythmSide, setRhythmSide] = useState('left');
  const [rhythmHits, setRhythmHits] = useState(0);
  const [tideOpened, setTideOpened] = useState([]);
  const [windPct, setWindPct] = useState(0);
  const [focusVal, setFocusVal] = useState(15);

  const safeComplete = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    setTimeout(onComplete, 220);
  };

  useEffect(() => {
    completedRef.current = false;
    isScratchingRef.current = false;
    pourLastAtRef.current = 0;
    pourLastPosRef.current = null;
    return () => clearInterval(holdTimer.current);
  }, [townId]);

  useEffect(() => {
    if (mission.type === 'hold' && holdPct >= 100) {
      clearInterval(holdTimer.current);
      holdTimer.current = null;
      safeComplete();
    }
  }, [holdPct, mission.type]);

  useEffect(() => {
    if (mission.type !== 'wind' || isDone || windPct <= 0 || windPct >= 100) return;
    const t = setInterval(() => setWindPct((p) => Math.max(0, p - 2)), 140);
    return () => clearInterval(t);
  }, [mission.type, isDone, windPct]);

  useEffect(() => {
    if (mission.type !== 'timing' || isDone) return;
    let raf;
    const t0 = performance.now();
    const tick = (now) => {
      setCursorPos(50 + Math.sin(((now - t0) / 1000) * 2.2) * 45);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [mission.type, isDone, townId]);

  const memoryCards = useMemo(() => {
    if (mission.type !== 'memory') return [];
    const deck = [...mission.pairs, ...mission.pairs].map((label, i) => ({ id: i, label }));
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    return deck;
  }, [mission, townId]);

  const shuffledOpts = useMemo(() => {
    if (mission.type !== 'quiz') return [];
    const q = mission.questions[quizIdx];
    if (!q) return [];
    const items = q.opts.map((text, i) => ({ text, isCorrect: i === q.ans }));
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  }, [mission, quizIdx, townId]);

  const tideGrid = useMemo(() => {
    if (mission.type !== 'tide') return [];
    const arr = ['clam', 'clam', 'clam', 'clam', 'shell', 'shell', 'shell', 'shell', 'shell'];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, [mission.type, townId]);

  const sortGrid = useMemo(() => {
    if (mission.type !== 'sort') return [];
    const arr = ['mustard', 'mustard', 'mustard', 'mustard', 'mustard', 'mustard', 'weed', 'weed', 'weed'];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, [mission.type, townId]);

  const focusTarget = useMemo(() => 64 + (townId.charCodeAt(0) % 16), [townId]);

  useEffect(() => {
    if (mission.type !== 'scratch' || !scratchCanvas.current) return;
    const cv = scratchCanvas.current;
    const ctx = cv.getContext('2d');
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#E79A2E';
    ctx.fillRect(0, 0, 280, 130);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 16px "Noto Sans TC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('滑動刮開金箔', 140, 72);
  }, [mission.type, townId]);

  if (isDone) {
    return (
      <div className="flex items-center gap-2 py-2 text-sm font-extrabold text-[#085A53]">
        <Sparkles className="h-5 w-5 text-[#E79A2E]" />
        {mission.doneText}
      </div>
    );
  }

  if (mission.type === 'tap') {
    const target = mission.target || 10;
    return (
      <div className="text-center">
        <div className="grid grid-cols-5 gap-2 max-w-xs mx-auto mb-3">
          {Array.from({ length: target }).map((_, i) => {
            const lit = i < tapCount;
            return (
              <button
                key={i}
                type="button"
                disabled={lit}
                onClick={() => {
                  const next = tapCount + 1;
                  setTapCount(next);
                  if (next >= target) safeComplete();
                }}
                className={`grid place-items-center rounded-xl py-3 border transition cursor-pointer ${
                  lit
                    ? 'bg-[#FEF5E6] border-[#E79A2E] text-[#C97D16]'
                    : 'bg-white border-[#DCE5E3] text-[#5A6B69] hover:border-[#085A53] hover:text-[#085A53]'
                }`}
              >
                {lit ? <Sparkles className="h-5 w-5" /> : <Lamp className="h-5 w-5" />}
              </button>
            );
          })}
        </div>
        <p className="text-xs font-extrabold text-[#085A53]">
          進度：{tapCount} / {target} {mission.unit}
        </p>
      </div>
    );
  }

  if (mission.type === 'pour') {
    const addPour = (step) => {
      if (completedRef.current) return;
      const now = performance.now();
      if (now - pourLastAtRef.current < 140) return;
      pourLastAtRef.current = now;
      setPourPct((p) => {
        const next = Math.min(100, p + step);
        if (next >= 100) {
          try { navigator.vibrate?.([18, 30, 24]); } catch {}
          safeComplete();
        }
        return next;
      });
    };
    const handlePourMove = (e) => {
      if (e.buttons !== 1 && e.pointerType !== 'touch') return;
      const prev = pourLastPosRef.current;
      const pos = { x: e.clientX, y: e.clientY };
      if (!prev) {
        pourLastPosRef.current = pos;
        return;
      }
      const dist = Math.hypot(pos.x - prev.x, pos.y - prev.y);
      if (dist >= 12) {
        pourLastPosRef.current = pos;
        addPour(4);
      }
    };
    const stageHint =
      pourPct === 0
        ? '在咖啡濾杯上慢慢畫圓或輕點注水'
        : pourPct < 35
        ? '熱水悶蒸中，喚醒古坑咖啡豆香…'
        : pourPct < 75
        ? '穩定繞圈注水中，控制萃取節奏…'
        : pourPct < 100
        ? '尾段萃取，山嵐咖啡香氣即將完成！'
        : '手沖萃取完成！';

    return (
      <div className="text-center">
        <div
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture?.(e.pointerId);
            pourLastPosRef.current = { x: e.clientX, y: e.clientY };
          }}
          onPointerMove={handlePourMove}
          onPointerUp={() => { pourLastPosRef.current = null; }}
          onPointerCancel={() => { pourLastPosRef.current = null; }}
          onClick={() => addPour(8)}
          className="mx-auto mb-3 grid h-28 w-28 place-items-center rounded-full border-4 border-[#085A53] bg-white cursor-pointer select-none touch-none active:scale-95 transition-transform"
          style={{ background: `conic-gradient(#085A53 ${pourPct * 3.6}deg, #FFFFFF 0deg)` }}
        >
          <span className="grid h-22 w-22 place-items-center rounded-full bg-white text-sm font-black text-[#085A53]">
            <Coffee className={`h-6 w-6 mb-0.5 text-[#E79A2E] transition-transform ${pourPct > 0 && pourPct < 100 ? 'scale-110' : ''}`} />
            {pourPct}%
          </span>
        </div>
        <p className="text-xs font-bold text-[#085A53]">{stageHint}</p>
      </div>
    );
  }

  if (mission.type === 'sort') {
    return (
      <div className="text-center">
        <div className="grid grid-cols-3 gap-2 max-w-xs mx-auto mb-2.5">
          {sortGrid.map((item, i) => (
            <button
              key={i}
              type="button"
              onClick={(e) => {
                if (e.currentTarget.dataset.picked) return;
                if (item === 'mustard') {
                  e.currentTarget.dataset.picked = '1';
                  e.currentTarget.disabled = true;
                  const next = sortScore + 1;
                  setSortScore(next);
                  setSortMsg('漂亮！收進一顆大芥菜');
                  if (next >= (mission.target || 6)) safeComplete();
                } else {
                  setSortMsg('這是雜草，跳過它！');
                }
              }}
              className="flex flex-col items-center justify-center rounded-xl border border-[#DCE5E3] bg-white py-2.5 text-xs font-bold hover:border-[#085A53] disabled:bg-[#E9F3F1] disabled:border-[#085A53] cursor-pointer"
            >
              {item === 'mustard' ? (
                <>
                  <Leaf className="h-5 w-5 text-[#085A53] mb-0.5" />
                  <span>大芥菜</span>
                </>
              ) : (
                <>
                  <Sprout className="h-5 w-5 text-[#9AA8A6] mb-0.5" />
                  <span className="text-[#9AA8A6]">雜草</span>
                </>
              )}
            </button>
          ))}
        </div>
        <p className="text-xs font-extrabold text-[#085A53]">
          已挑選：{sortScore} / {mission.target || 6} 顆 {sortMsg ? `・${sortMsg}` : ''}
        </p>
      </div>
    );
  }

  if (mission.type === 'bloom') {
    const labels = ['1. 鬆土', '2. 澆水', '3. 綻放花海'];
    const handleStep = (idx) => {
      setBloomSteps((prev) => {
        const next = [...prev];
        next[idx] = Math.min(2, next[idx] + 1);
        if (next.every((v) => v === 2)) safeComplete();
        return next;
      });
    };
    return (
      <div className="grid grid-cols-3 gap-2.5 max-w-sm mx-auto text-center">
        {bloomSteps.map((st, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handleStep(idx)}
            className={`flex flex-col items-center justify-center rounded-2xl border p-3 transition cursor-pointer ${
              st === 2 ? 'bg-[#FEF5E6] border-[#E79A2E] text-[#C97D16]' : 'bg-white border-[#DCE5E3] text-[#085A53]'
            }`}
          >
            {st === 0 && <Sprout className="h-6 w-6 mb-1" />}
            {st === 1 && <Droplets className="h-6 w-6 mb-1 text-[#2E7D8A]" />}
            {st === 2 && <Sun className="h-6 w-6 mb-1 text-[#E79A2E]" />}
            <span className="text-xs font-black">{labels[st]}</span>
          </button>
        ))}
      </div>
    );
  }

  if (mission.type === 'shake') {
    const target = mission.target || 10;
    const pct = Math.min(100, Math.round((shakePct / target) * 100));
    return (
      <div className="text-center">
        <div className={`mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-[#085A53] bg-white transition-transform ${shakePct % 2 ? 'rotate-6 scale-105' : shakePct > 0 ? '-rotate-6 scale-105' : ''}`}>
          <Milk className={`h-9 w-9 text-[#085A53] transition-transform ${shakePct % 2 ? 'rotate-12' : '-rotate-12'}`} />
        </div>
        <button
          type="button"
          onClick={() => {
            const next = shakePct + 1;
            setShakePct(next);
            try { navigator.vibrate?.(10); } catch {}
            if (next >= target) safeComplete();
          }}
          className="rounded-xl bg-[#E79A2E] px-6 py-2.5 text-sm font-black text-white shadow-sm cursor-pointer active:scale-95 transition"
        >
          搖一搖鮮乳（{pct}%）
        </button>
        <p className="mt-2 text-xs font-bold text-[#5A6B69]">
          {pct === 0 ? '點擊按鈕均勻搖晃鮮乳' : pct < 60 ? '生乳乳化中，繼續搖晃！' : '快凝固成香濃鮮奶酪了！'}
        </p>
      </div>
    );
  }

  if (mission.type === 'pull') {
    return (
      <div className="grid grid-cols-5 gap-2 max-w-sm mx-auto text-center">
        {pullProgress.map((lv, idx) => (
          <button
            key={idx}
            type="button"
            disabled={lv >= 2}
            onClick={() => {
              setPullProgress((prev) => {
                const next = [...prev];
                next[idx] = Math.min(2, next[idx] + 1);
                if (next.every((v) => v >= 2)) safeComplete();
                return next;
              });
            }}
            className={`flex flex-col items-center justify-center rounded-xl border py-3 transition cursor-pointer ${
              lv >= 2 ? 'bg-[#FEF5E6] border-[#E79A2E] text-[#C97D16]' : 'bg-white border-[#DCE5E3] text-[#085A53]'
            }`}
          >
            <Carrot className={`h-6 w-6 transition-transform ${lv === 1 ? '-translate-y-1' : lv >= 2 ? '-translate-y-2' : ''}`} />
            <span className="text-[10px] font-extrabold mt-1">{lv >= 2 ? '已拔起' : lv === 1 ? '再拉一下' : '點兩下'}</span>
          </button>
        ))}
      </div>
    );
  }

  if (mission.type === 'rhythm') {
    const target = mission.target || 6;
    const hitDrum = (side) => {
      if (side !== rhythmSide) return;
      const next = rhythmHits + 1;
      setRhythmHits(next);
      setRhythmSide(side === 'left' ? 'right' : 'left');
      if (next >= target) safeComplete();
    };
    return (
      <div className="text-center">
        <div className="flex justify-center gap-4 mb-3">
          {['left', 'right'].map((side) => {
            const active = rhythmSide === side;
            return (
              <button
                key={side}
                type="button"
                onClick={() => hitDrum(side)}
                className={`flex flex-col items-center justify-center h-24 w-28 rounded-2xl border-2 transition cursor-pointer ${
                  active ? 'bg-[#FEF5E6] border-[#E79A2E] text-[#C97D16] scale-105' : 'bg-white border-[#DCE5E3] text-[#9AA8A6]'
                }`}
              >
                <Drum className="h-7 w-7 mb-1" />
                <span className="text-xs font-black">{side === 'left' ? '左花鼓' : '右花鼓'}</span>
              </button>
            );
          })}
        </div>
        <p className="text-xs font-extrabold text-[#085A53]">擊鼓節拍：{rhythmHits} / {target}</p>
      </div>
    );
  }

  if (mission.type === 'tide') {
    const foundCount = tideOpened.filter((idx) => tideGrid[idx] === 'clam').length;
    return (
      <div className="text-center">
        <div className="grid grid-cols-3 gap-2 max-w-xs mx-auto mb-2.5">
          {tideGrid.map((cell, idx) => {
            const open = tideOpened.includes(idx);
            const isClam = cell === 'clam';
            return (
              <button
                key={idx}
                type="button"
                disabled={open}
                onClick={() => {
                  const next = [...tideOpened, idx];
                  setTideOpened(next);
                  const count = next.filter((i) => tideGrid[i] === 'clam').length;
                  if (count >= (mission.target || 4)) safeComplete();
                }}
                className={`h-14 rounded-xl border text-xs font-black flex items-center justify-center gap-1 transition cursor-pointer ${
                  open
                    ? isClam
                      ? 'bg-[#FEF5E6] border-[#E79A2E] text-[#C97D16]'
                      : 'bg-[#F5F7F6] border-[#DCE5E3] text-[#9AA8A6]'
                    : 'bg-white border-[#DCE5E3] text-[#1B4F6E] hover:border-[#1B4F6E]'
                }`}
              >
                {open ? (isClam ? <><Shell className="h-4 w-4" /> 文蛤</> : '空泥灘') : '摸一下'}
              </button>
            );
          })}
        </div>
        <p className="text-xs font-extrabold text-[#1B4F6E]">已摸到文蛤：{foundCount} / {mission.target || 4} 顆</p>
      </div>
    );
  }

  if (mission.type === 'wind') {
    const spinDuration = windPct >= 70 ? '0.45s' : windPct >= 35 ? '0.9s' : windPct > 0 ? '1.6s' : '0s';
    return (
      <div className="text-center">
        <div className="mx-auto mb-3 grid h-20 w-20 place-items-center rounded-full border-2 border-[#1B4F6E] bg-white">
          <Wind
            className="h-8 w-8 text-[#1B4F6E]"
            style={
              windPct > 0
                ? { animation: `spin ${spinDuration} linear infinite` }
                : undefined
            }
          />
        </div>
        <button
          type="button"
          onClick={() => {
            const next = Math.min(100, windPct + 16);
            setWindPct(next);
            try { navigator.vibrate?.(10); } catch {}
            if (next >= 100) safeComplete();
          }}
          className="rounded-xl bg-[#1B4F6E] px-6 py-2.5 text-sm font-black text-white cursor-pointer active:scale-95 transition"
        >
          連點催動海風發電（{windPct}%）
        </button>
      </div>
    );
  }

  if (mission.type === 'focus') {
    const diff = Math.abs(focusVal - focusTarget);
    const blurPx = Math.max(0, (diff - 5) * 0.25);
    const inFocus = diff <= 6;
    return (
      <div className="text-center max-w-sm mx-auto">
        <div className="mb-3 rounded-2xl bg-[#1B4F6E] p-4 text-white">
          <div style={{ filter: `blur(${blurPx}px)` }} className="flex flex-col items-center transition-all">
            <Eye className="h-8 w-8 text-[#E79A2E] mb-1" />
            <span className="text-sm font-black">成龍濕地・黑面琵鷺現身</span>
          </div>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={focusVal}
          onChange={(e) => setFocusVal(Number(e.target.value))}
          className="w-full accent-[#085A53] mb-2 cursor-pointer"
        />
        <button
          type="button"
          disabled={!inFocus}
          onClick={safeComplete}
          className={`rounded-xl px-5 py-2 text-xs font-black transition cursor-pointer ${
            inFocus ? 'bg-[#E79A2E] text-white' : 'bg-[#DCE5E3] text-[#5A6B69] cursor-not-allowed'
          }`}
        >
          {inFocus ? '焦距清晰！點擊鎖定拍攝' : '拖曳滑桿對焦直到畫面清晰'}
        </button>
      </div>
    );
  }

  if (mission.type === 'quiz') {
    const q = mission.questions[quizIdx];
    return (
      <div>
        <div className="text-xs font-black text-[#085A53] mb-1">
          第 {quizIdx + 1} / {mission.questions.length} 題
        </div>
        <div className="text-sm font-black text-[#16201F] mb-3">{q.q}</div>
        <div className="grid gap-2">
          {shuffledOpts.map((opt, idx) => (
            <button
              key={`${quizIdx}-${idx}`}
              type="button"
              onClick={() => {
                if (opt.isCorrect) {
                  const next = quizIdx + 1;
                  if (next >= mission.questions.length) {
                    setQuizMsg('全部答對！');
                    safeComplete();
                  } else {
                    setQuizMsg('答對了！');
                    setTimeout(() => {
                      setQuizMsg('');
                      setQuizIdx(next);
                    }, 300);
                  }
                } else {
                  setQuizMsg('再想一下喔！');
                }
              }}
              className="w-full text-left rounded-xl border border-[#DCE5E3] bg-white px-4 py-2.5 text-sm font-bold hover:border-[#085A53] transition cursor-pointer"
            >
              {opt.text}
            </button>
          ))}
        </div>
        {quizMsg && <p className="mt-2 text-xs font-extrabold text-[#085A53]">{quizMsg}</p>}
      </div>
    );
  }

  if (mission.type === 'hold') {
    const startHold = (e) => {
      e.preventDefault();
      if (completedRef.current || holdTimer.current) return;
      e.currentTarget.setPointerCapture?.(e.pointerId);
      holdTimer.current = setInterval(() => {
        setHoldPct((p) => (p >= 100 ? 100 : Math.min(100, p + 2.5)));
      }, 55);
    };
    const stopHold = () => {
      if (holdTimer.current) {
        clearInterval(holdTimer.current);
        holdTimer.current = null;
      }
    };
    const shownPct = Math.round(holdPct);
    return (
      <div className="text-center select-none">
        <div
          className="mx-auto mb-3 grid h-24 w-24 place-items-center rounded-full border-4 border-[#085A53] bg-white text-2xl font-black text-[#085A53]"
          style={{ background: `conic-gradient(#E79A2E ${holdPct * 3.6}deg, #FFFFFF 0deg)` }}
        >
          <span className="grid h-[76px] w-[76px] place-items-center rounded-full bg-white">{shownPct}%</span>
        </div>
        <button
          type="button"
          onPointerDown={startHold}
          onPointerUp={stopHold}
          onPointerCancel={stopHold}
          onLostPointerCapture={stopHold}
          onContextMenu={(e) => e.preventDefault()}
          style={{ WebkitTouchCallout: 'none', WebkitUserSelect: 'none' }}
          className="rounded-xl bg-[#E79A2E] px-6 py-3 text-sm font-black text-white shadow-sm select-none touch-none cursor-pointer active:scale-95 transition"
        >
          按住不放開始熟成
        </button>
        <p className="mt-2 text-xs font-bold text-[#5A6B69]">
          {shownPct === 0 ? '長按按鈕進行日曝發酵' : shownPct < 55 ? '日照升溫，黑豆喚醒中…' : shownPct < 100 ? '陶缸發酵熟成中，請持續按住…' : '日曝熟成完成！'}
        </p>
      </div>
    );
  }

  if (mission.type === 'memory') {
    const handleFlip = (idx) => {
      if (flipped.includes(idx) || matched.includes(memoryCards[idx].label) || flipped.length >= 2) return;
      const next = [...flipped, idx];
      setFlipped(next);
      if (next.length === 2) {
        const [a, b] = next;
        if (memoryCards[a].label === memoryCards[b].label) {
          const nextMatched = [...matched, memoryCards[a].label];
          setMatched(nextMatched);
          setFlipped([]);
          if (nextMatched.length >= mission.pairs.length) safeComplete();
        } else {
          setTimeout(() => setFlipped([]), 650);
        }
      }
    };

    return (
      <div className="text-center">
        <div className="grid grid-cols-3 gap-2.5 max-w-sm mx-auto mb-3">
          {memoryCards.map((c, idx) => {
            const isOpen = flipped.includes(idx) || matched.includes(c.label);
            const isDoneCard = matched.includes(c.label);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => handleFlip(idx)}
                className={`h-16 rounded-xl border text-xs font-black transition cursor-pointer px-1 ${
                  isDoneCard
                    ? 'bg-[#FEF5E6] border-[#E79A2E] text-[#9A5B06]'
                    : isOpen
                    ? 'bg-[#E9F3F1] border-[#085A53] text-[#085A53]'
                    : 'bg-white border-[#DCE5E3] text-[#5A6B69] hover:border-[#085A53]'
                }`}
              >
                {isOpen ? c.label : '翻開'}
              </button>
            );
          })}
        </div>
        <p className="text-xs font-extrabold text-[#085A53]">
          已配對：{matched.length} / {mission.pairs.length} 組
        </p>
      </div>
    );
  }

  if (mission.type === 'timing') {
    const target = mission.target || 2;
    const inZone = cursorPos >= 36 && cursorPos <= 64;
    const handleTapTiming = () => {
      if (timingHits >= target) return;
      if (inZone) {
        const next = timingHits + 1;
        setTimingHits(next);
        setTimingMsg('精準命中！');
        try { navigator.vibrate?.(15); } catch {}
        if (next >= target) safeComplete();
      } else {
        setTimingMsg('差一點，瞄準中間綠色區間再點一次！');
      }
    };

    return (
      <div className="text-center">
        <div className="relative mx-auto mb-4 h-7 w-full max-w-sm rounded-full bg-white border border-[#DCE5E3] overflow-hidden">
          <div
            className={`absolute top-0 bottom-0 left-[36%] w-[28%] border-x-2 border-[#085A53] transition-colors ${
              inZone ? 'bg-[#BCE3DA]' : 'bg-[#E9F3F1]'
            }`}
          />
          <div
            className={`absolute top-0.5 bottom-0.5 w-3.5 -translate-x-1/2 rounded-full shadow-xs transition-colors ${
              inZone ? 'bg-[#085A53]' : 'bg-[#E79A2E]'
            }`}
            style={{ left: `${cursorPos}%` }}
          />
        </div>
        <button
          type="button"
          onClick={handleTapTiming}
          className="rounded-xl bg-[#085A53] px-6 py-2.5 text-sm font-black text-white shadow-sm hover:bg-[#053F3A] transition cursor-pointer"
        >
          {mission.actionLabel || '鎖定'}（{timingHits} / {target}）
        </button>
        {timingMsg && <p className="mt-2 text-xs font-extrabold text-[#085A53]">{timingMsg}</p>}
      </div>
    );
  }

  if (mission.type === 'scratch') {
    const TARGET_CLEAR_RATIO = 0.55;
    const calcRealClearedPct = (ctx) => {
      const data = ctx.getImageData(0, 0, 280, 130).data;
      let cleared = 0;
      let total = 0;
      for (let i = 3; i < data.length; i += 16) {
        total++;
        if (data[i] < 128) cleared++;
      }
      return Math.min(100, Math.round((cleared / total / TARGET_CLEAR_RATIO) * 100));
    };

    const scratchAt = (e) => {
      if (completedRef.current) return;
      const cv = scratchCanvas.current;
      if (!cv) return;
      const ctx = cv.getContext('2d', { willReadFrequently: true });
      const rect = cv.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 280;
      const y = ((e.clientY - rect.top) / rect.height) * 130;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(x, y, 20, 0, Math.PI * 2);
      ctx.fill();

      const pct = calcRealClearedPct(ctx);
      setScratchPct(pct);
      if (pct >= 100) safeComplete();
    };

    return (
      <div className="text-center">
        <div className="relative mx-auto w-full max-w-[280px] aspect-[280/130] overflow-hidden rounded-2xl border-2 border-[#E79A2E] bg-white shadow-sm grid place-items-center">
          <svg viewBox="0 0 280 130" className="absolute inset-0 h-full w-full pointer-events-none" aria-hidden="true">
            <rect width="280" height="130" fill="#FFF7E6" />
            <circle cx="140" cy="65" r="56" fill="#E79A2E" opacity="0.16" />
            <path d="M40 108 Q140 72 240 108 L230 116 L50 116 Z" fill="#B33A2B" opacity="0.22" />
            <rect x="6" y="6" width="268" height="118" rx="12" fill="none" stroke="#E79A2E" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.6" />
          </svg>
          <div className="relative z-0 flex flex-col items-center text-base font-black text-[#B33A2B] pointer-events-none">
            <Award className="h-6 w-6 mb-1 text-[#E79A2E]" />
            <span>北港媽祖保佑</span>
            <span className="text-xs font-bold text-[#16201F]">平安順遂・萬事大吉</span>
          </div>
          <canvas
            ref={scratchCanvas}
            width={280}
            height={130}
            onPointerDown={(e) => {
              isScratchingRef.current = true;
              e.currentTarget.setPointerCapture?.(e.pointerId);
              scratchAt(e);
            }}
            onPointerMove={(e) => {
              if (!isScratchingRef.current) return;
              scratchAt(e);
            }}
            onPointerUp={() => { isScratchingRef.current = false; }}
            onPointerCancel={() => { isScratchingRef.current = false; }}
            className="absolute inset-0 z-10 h-full w-full touch-none cursor-crosshair"
          />
        </div>
        <p className="mt-2 text-xs font-bold text-[#5A6B69]">真實刮開進度：{scratchPct}%（需刮開一半以上）</p>
      </div>
    );
  }

  return null;
}
