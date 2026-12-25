import { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import confetti from 'canvas-confetti';
import {
  X,
  MapPin,
  Target,
  QrCode,
  CheckCircle2,
  Sparkles,
  Compass,
  Coffee,
  Cherry,
  Lamp,
  Award,
  Milk,
  Carrot
} from 'lucide-react';
import { TOWNS_20 } from '../data/yunlin';
import { REALM_ICONS } from '../utils/realmIcons';

export default function RealmModal({
  realm,
  initialTownId,
  townsDone,
  vouchers,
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

  const selectedTown = towns.find((t) => t.id === selectedTownId) || towns[0];
  const isTownDone = Boolean(townsDone[selectedTown?.id]);
  const voucher = vouchers[selectedTown?.id];
  const isRedeemed = voucher?.status === 'redeemed';

  useEffect(() => {
    if (!isTownDone || !selectedTown) return;
    const payload = `YUNLIN:${selectedTown.id}:${cardSerial || 'GUEST'}`;
    QRCode.toDataURL(payload, { width: 200, margin: 1, color: { dark: '#085A53', light: '#FFFFFF' } })
      .then(setQrUrl)
      .catch(() => {});
  }, [isTownDone, selectedTown, cardSerial]);

  function triggerDone() {
    confetti({ particleCount: 70, spread: 65, origin: { y: 0.65 }, colors: ['#085A53', '#E79A2E', '#FFFFFF'] });
    onCompleteTown(realm.id, selectedTown?.id);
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
    confetti({ particleCount: 50, spread: 55, origin: { y: 0.7 } });
  }

  const RIcon = REALM_ICONS[realm.id] || Compass;
  const mission = selectedTown?.mission;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F201E]/60 p-4 backdrop-blur-xs overflow-y-auto"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="relative w-full max-w-2xl max-h-[92dvh] overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl border border-[#DCE5E3]">
        <button
          type="button"
          onClick={onClose}
          aria-label="關閉"
          className="absolute top-4 right-4 grid h-9 w-9 place-items-center rounded-full bg-[#F5F7F6] text-[#5A6B69] hover:bg-[#085A53] hover:text-white transition cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Hero */}
        <div className="flex items-center gap-4 border-b border-[#E0E8E6] pb-4 mb-4">
          <div
            className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-white shadow-sm"
            style={{ backgroundColor: realm.color }}
          >
            <RIcon className="h-7 w-7" />
          </div>
          <div>
            <span className="text-xs font-extrabold tracking-wider text-[#085A53]">地景六境・{realm.char}境</span>
            <h2 className="text-xl font-black text-[#16201F]">{realm.name}</h2>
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
            <div className="rounded-2xl bg-[#F5F7F6] border border-[#E0E8E6] p-4 mb-4">
              <MiniGame
                key={selectedTown.id}
                mission={mission}
                townId={selectedTown.id}
                isDone={isTownDone}
                onComplete={triggerDone}
              />
            </div>
          </>
        )}

        {/* Step 3: Real QR Voucher */}
        {isTownDone && selectedTown && (
          <div className="rounded-2xl border-2 border-dashed border-[#E79A2E] bg-[#FEF5E6] p-4">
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
                      className="rounded-xl border border-[#DCE5E3] bg-white px-3 py-1.5 text-sm font-semibold w-44"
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
  );
}

function MiniGame({ mission, townId, isDone, onComplete }) {
  const [tapCount, setTapCount] = useState(0);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizMsg, setQuizMsg] = useState('');
  const [holdPct, setHoldPct] = useState(0);
  const holdTimer = useRef(null);
  const scratchCanvas = useRef(null);
  const [scratchPct, setScratchPct] = useState(0);

  useEffect(() => {
    return () => clearInterval(holdTimer.current);
  }, []);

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
    const target = mission.target || 8;
    const renderIcon = (lit) => {
      if (lit) return townId === 'gukeng' ? <Coffee className="h-5 w-5" /> : <Sparkles className="h-5 w-5" />;
      if (townId === 'gukeng') return <Cherry className="h-5 w-5" />;
      if (townId === 'lunbei') return <Milk className="h-5 w-5" />;
      if (townId === 'dongshi') return <Carrot className="h-5 w-5" />;
      return <Lamp className="h-5 w-5" />;
    };
    return (
      <div className="text-center">
        <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 max-w-xs mx-auto mb-3">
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
                  if (next >= target) setTimeout(onComplete, 200);
                }}
                className={`grid place-items-center rounded-xl py-3 border transition cursor-pointer ${
                  lit
                    ? 'bg-[#FEF5E6] border-[#E79A2E] text-[#C97D16]'
                    : 'bg-white border-[#DCE5E3] text-[#5A6B69] hover:border-[#085A53] hover:text-[#085A53]'
                }`}
              >
                {renderIcon(lit)}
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

  const shuffledOpts = useMemo(() => {
    if (mission.type !== 'quiz') return [];
    const q = mission.questions[quizIdx];
    const items = q.opts.map((text, i) => ({ text, isCorrect: i === q.ans }));
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  }, [mission, quizIdx, townId]);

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
                    setTimeout(onComplete, 250);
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
    const startHold = () => {
      if (holdTimer.current) return;
      holdTimer.current = setInterval(() => {
        setHoldPct((p) => {
          const next = Math.min(100, p + 5);
          if (next >= 100) {
            clearInterval(holdTimer.current);
            holdTimer.current = null;
            setTimeout(onComplete, 180);
          }
          return next;
        });
      }, 55);
    };
    const stopHold = () => {
      clearInterval(holdTimer.current);
      holdTimer.current = null;
    };
    return (
      <div className="text-center">
        <div className="mx-auto mb-3 grid h-24 w-24 place-items-center rounded-full border-4 border-[#085A53] bg-white text-2xl font-black text-[#085A53]">
          {holdPct}%
        </div>
        <button
          type="button"
          onPointerDown={startHold}
          onPointerUp={stopHold}
          onPointerLeave={stopHold}
          className="rounded-xl bg-[#E79A2E] px-6 py-2.5 text-sm font-black text-white shadow-sm select-none touch-none cursor-pointer"
        >
          按住開始熟成
        </button>
      </div>
    );
  }

  if (mission.type === 'scratch') {
    const handleMove = (e) => {
      if (e.buttons !== 1 && e.pointerType === 'mouse') return;
      const cv = scratchCanvas.current;
      const ctx = cv.getContext('2d');
      const rect = cv.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 280;
      const y = ((e.clientY - rect.top) / rect.height) * 130;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(x, y, 22, 0, Math.PI * 2);
      ctx.fill();
      setScratchPct((p) => {
        const next = Math.min(100, p + 5);
        if (next >= 100 && p < 100) setTimeout(onComplete, 200);
        return next;
      });
    };
    return (
      <div className="text-center">
        <div className="relative mx-auto h-[130px] w-[280px] overflow-hidden rounded-2xl border border-[#E0E8E6] bg-[#FEF5E6] grid place-items-center">
          <div className="flex flex-col items-center text-base font-black text-[#B33A2B]">
            <Award className="h-6 w-6 mb-1 text-[#E79A2E]" />
            <span>{townId === 'taixi' ? '臺西海口夢幻夕照' : '北港媽祖保佑'}</span>
            <span className="text-xs font-bold text-[#16201F]">平安順遂・萬事大吉</span>
          </div>
          <canvas
            ref={scratchCanvas}
            width={280}
            height={130}
            onPointerMove={handleMove}
            onPointerDown={handleMove}
            className="absolute inset-0 h-full w-full touch-none cursor-crosshair"
          />
        </div>
        <p className="mt-2 text-xs font-bold text-[#5A6B69]">刮開進度：{scratchPct}%</p>
      </div>
    );
  }

  return null;
}
