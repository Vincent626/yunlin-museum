import { useRef, useState } from 'react';
import {
  Heart,
  MapPin,
  Sparkles,
  Stamp,
  PenLine,
  Move,
  Check,
  X,
  RotateCw
} from 'lucide-react';
import { BLESSINGS, TOWNS_20 } from '../data/yunlin';

const PRESET_LAYOUT = [
  { x: 17, y: 24, tilt: -3.2 },
  { x: 48, y: 22, tilt: 2.6 },
  { x: 80, y: 26, tilt: -2.4 },
  { x: 30, y: 66, tilt: 3.1 },
  { x: 67, y: 64, tilt: -2.8 }
];

function fallbackPosition(id, idx) {
  const seed = Number(id) || idx + 1;
  const x = 16 + ((seed * 29) % 68);
  const y = 22 + ((seed * 23) % 54);
  const tilt = ((seed * 7) % 9) - 4;
  return { x, y, tilt };
}

function EmaCard({
  item,
  flipped,
  liked,
  isDraft,
  onFlip,
  onLike,
  onPointerDown
}) {
  const fillFront = isDraft ? '#FFF0C2' : '#FDF5E2';
  const fillBack = liked ? '#FFEED1' : '#FFFBF2';
  const strokeColor = isDraft ? '#B33A2B' : flipped ? '#9B2C1F' : '#C9974F';

  return (
    <div
      onPointerDown={onPointerDown}
      style={{
        left: `${item.x}%`,
        top: `${item.y}%`,
        transform: `translate(-50%, -50%) rotate(${isDraft ? 0 : item.tilt}deg) scale(${
          isDraft ? 1.08 : flipped ? 1.14 : 1
        })`,
        zIndex: isDraft ? 40 : flipped ? 30 : 10,
        perspective: '900px'
      }}
      className={`absolute w-[142px] sm:w-[164px] transition-transform duration-200 select-none ${
        isDraft ? 'cursor-grab active:cursor-grabbing touch-none' : 'cursor-pointer'
      }`}
    >
      {/* Hanging Red Cord */}
      <svg
        aria-hidden="true"
        viewBox="0 0 40 24"
        className="mx-auto -mb-2.5 block w-7 h-5 pointer-events-none relative z-20"
      >
        <circle cx="20" cy="4" r="3" fill="#E79A2E" stroke="#B33A2B" strokeWidth="1.5" />
        <path d="M18.5 6 L14 22 M21.5 6 L26 22" stroke="#B33A2B" strokeWidth="2" strokeLinecap="round" />
      </svg>

      {/* 3D Flip Container (no CSS filter/drop-shadow here so preserve-3d never flattens) */}
      <div
        onClick={(e) => {
          e.stopPropagation();
          if (!isDraft) onFlip();
        }}
        style={{
          transformStyle: 'preserve-3d',
          transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)'
        }}
        className={`relative h-[132px] sm:h-[144px] w-full transition-transform duration-500 ${
          isDraft ? 'ring-3 ring-[#B33A2B]/60 rounded-xl shadow-xl' : ''
        }`}
      >
        {/* FRONT FACE (Shrine Stamp & Author) */}
        <div
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(0deg)'
          }}
          className="absolute inset-0 px-3 pt-6 pb-2.5 flex flex-col justify-between drop-shadow-sm"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 200 170"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            <polygon
              points="100,2 198,28 198,168 2,168 2,28"
              fill={fillFront}
              stroke={strokeColor}
              strokeWidth="2.5"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
            <polygon
              points="100,8 192,32 192,162 8,162 8,32"
              fill="none"
              stroke="#E7C996"
              strokeWidth="1.1"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          <span
            aria-hidden="true"
            className="absolute top-3.5 left-1/2 -translate-x-1/2 z-10 h-2.5 w-2.5 rounded-full bg-[#6E4219] ring-2 ring-[#E7C284]"
          />

          <div className="relative z-10 flex items-center justify-between gap-1 mt-1">
            <span className="inline-flex items-center gap-0.5 rounded border border-[#B33A2B]/55 bg-[#B33A2B]/10 px-1.5 py-0.5 text-[9px] font-black text-[#9B2C1F]">
              <Stamp className="h-2.5 w-2.5" />
              {item.town || '六境雲林'}
            </span>
            {!item.isPreset && !isDraft && (
              <span className="inline-flex items-center gap-0.5 text-[10px] font-black text-[#9B2C1F]">
                <Heart className={`h-3 w-3 ${liked ? 'fill-current' : ''}`} />
                {item.likes || 1}
              </span>
            )}
          </div>

          <div className="relative z-10 text-center my-auto px-1">
            {isDraft ? (
              <p className="text-xs font-black text-[#9B2C1F] leading-snug line-clamp-3">
                {item.text}
              </p>
            ) : (
              <>
                <div className="text-xs font-black text-[#332414]">祈願繪馬</div>
                <div className="text-[10px] font-bold text-[#6E5233] truncate mt-0.5">
                  {item.author || '雲林旅人'}
                </div>
              </>
            )}
          </div>

          <div className="relative z-10 flex items-center justify-center gap-1 text-[10px] font-extrabold text-[#9B2C1F] border-t border-[#D4A359]/40 pt-1">
            {isDraft ? (
              <>
                <Move className="h-3 w-3" /> 拖曳選位置
              </>
            ) : (
              <>
                <RotateCw className="h-3 w-3" /> 點擊翻面看願望
              </>
            )}
          </div>
        </div>

        {/* BACK FACE (Full Wish Text + Like) */}
        <div
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)'
          }}
          className="absolute inset-0 px-3 pt-6 pb-2.5 flex flex-col justify-between drop-shadow-md"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 200 170"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            <polygon
              points="100,2 198,28 198,168 2,168 2,28"
              fill={fillBack}
              stroke="#9B2C1F"
              strokeWidth="2.5"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          <span
            aria-hidden="true"
            className="absolute top-3.5 left-1/2 -translate-x-1/2 z-10 h-2.5 w-2.5 rounded-full bg-[#6E4219] ring-2 ring-[#E7C284]"
          />

          <div className="relative z-10 mt-1 flex-1 overflow-y-auto">
            <p className="text-[11px] sm:text-xs font-black text-[#332414] leading-snug">
              {item.text}
            </p>
          </div>

          <div className="relative z-10 flex items-center justify-between gap-1 border-t border-[#D4A359]/45 pt-1.5">
            <span className="text-[9px] font-bold text-[#6E5233] truncate inline-flex items-center gap-0.5">
              <MapPin className="h-2.5 w-2.5 text-[#B33A2B] shrink-0" />
              {item.author || '雲林旅人'}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onLike();
              }}
              className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-black cursor-pointer transition ${
                liked
                  ? 'bg-[#B33A2B] text-white'
                  : 'bg-[#FEF5E6] text-[#9B2C1F] border border-[#D4A359] hover:bg-[#B33A2B] hover:text-white'
              }`}
            >
              <Heart className={`h-2.5 w-2.5 ${liked ? 'fill-current' : ''}`} />
              {item.isPreset ? (liked ? '已祈願' : '祈願') : item.likes || 1}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BlessingEmaSection({
  sharedBlessings,
  likedBlessIds,
  pickedBless,
  writeOpen,
  setWriteOpen,
  onSavePlacedBlessing,
  onLikeBlessing,
  onPickPreset
}) {
  const [flippedId, setFlippedId] = useState(null);
  const [draftText, setDraftText] = useState('');
  const [draftTown, setDraftTown] = useState('');
  const [placingEma, setPlacingEma] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const wallRef = useRef(null);
  const draggingRef = useRef(false);

  const wallItems = [
    ...sharedBlessings.map((item, idx) => {
      const hasPos = Number(item.pos_x) >= 0 && Number(item.pos_y) >= 0;
      const fb = fallbackPosition(item.id, idx);
      return {
        ...item,
        key: `shared-${item.id}`,
        x: hasPos ? Number(item.pos_x) : fb.x,
        y: hasPos ? Number(item.pos_y) : fb.y,
        tilt: hasPos ? Number(item.tilt || 0) : fb.tilt,
        isPreset: false
      };
    }),
    ...BLESSINGS.map((text, idx) => {
      const pos = PRESET_LAYOUT[idx] || fallbackPosition(idx + 10, idx);
      return {
        key: `preset-${idx}`,
        id: `preset-${idx}`,
        text,
        author: '雲林祈願推薦',
        town: '六境雲林',
        x: pos.x,
        y: pos.y,
        tilt: pos.tilt,
        isPreset: true
      };
    })
  ];

  function updateDraftPosition(clientX, clientY) {
    const el = wallRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = ((clientX - rect.left) / rect.width) * 100;
    const py = ((clientY - rect.top) / rect.height) * 100;
    setPlacingEma((prev) =>
      prev
        ? {
            ...prev,
            x: Math.round(Math.max(10, Math.min(90, px)) * 10) / 10,
            y: Math.round(Math.max(14, Math.min(84, py)) * 10) / 10
          }
        : null
    );
  }

  function handleStartPlacement(e) {
    e.preventDefault();
    const clean = draftText.trim();
    if (!clean) return;
    const randomTilt = Math.round((Math.random() * 8 - 4) * 10) / 10;
    setPlacingEma({
      key: 'draft-ema',
      text: clean,
      town: draftTown.trim(),
      x: 50,
      y: 48,
      tilt: randomTilt
    });
    setWriteOpen(false);
    setFlippedId(null);
    setTimeout(() => {
      document.getElementById('yunlin-ema-wall')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 80);
  }

  async function handleConfirmPlacement() {
    if (!placingEma || submitting) return;
    setSubmitting(true);
    try {
      await onSavePlacedBlessing({
        text: placingEma.text,
        town: placingEma.town,
        posX: placingEma.x,
        posY: placingEma.y,
        tilt: placingEma.tilt
      });
      setPlacingEma(null);
      setDraftText('');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="yunlin-ema-wall" className="mx-auto max-w-6xl px-5 pb-8 scroll-mt-20">
      <div className="rounded-3xl bg-[#FBF7EE] border-2 border-[#D4A359] p-4 sm:p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#B33A2B]/10 px-3 py-1 text-[11px] font-black text-[#9B2C1F] mb-1.5">
              <Sparkles className="h-3 w-3" /> 雲林祈願繪馬牆・全站共享
            </span>
            <h2 className="flex items-center gap-2 text-xl font-black text-[#332414]">
              <Stamp className="h-5 w-5 text-[#B33A2B] shrink-0" />
              <span>給雲林的祈願繪馬</span>
            </h2>
            <p className="text-xs font-semibold text-[#6E5233] mt-0.5">
              點擊牆上任一面繪馬翻開看大家寫的祝福，也可以寫一面親手拖曳掛上去！
            </p>
          </div>

          <button
            type="button"
            onClick={() => setWriteOpen(true)}
            className="inline-flex items-center gap-2 rounded-2xl bg-[#B33A2B] px-4 py-2.5 text-sm font-black text-white shadow-sm hover:bg-[#922B1E] transition cursor-pointer shrink-0"
          >
            <PenLine className="h-4 w-4" />
            我要寫祈願繪馬
          </button>
        </div>

        {/* Drag Placement Control Banner */}
        {placingEma && (
          <div className="mb-3 rounded-2xl bg-[#FEF5E6] border-2 border-[#B33A2B] px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-sm">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-black text-[#9B2C1F]">
              <Move className="h-4 w-4 shrink-0" />
              <span>拖曳金色繪馬（或直接點擊牆面任一處）選擇要掛上的位置！</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setPlacingEma(null)}
                className="inline-flex items-center gap-1 rounded-xl border border-[#D4A359] bg-white px-3 py-1.5 text-xs font-bold text-[#6E5233] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" /> 取消
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirmPlacement}
                className="inline-flex items-center gap-1 rounded-xl bg-[#085A53] px-4 py-1.5 text-xs font-black text-white hover:bg-[#053F3A] disabled:opacity-60 cursor-pointer"
              >
                <Check className="h-3.5 w-3.5 text-[#E79A2E]" />
                {submitting ? '掛上中…' : '確認掛在這裡'}
              </button>
            </div>
          </div>
        )}

        {/* Irregular Hanging Wooden Ema Wall */}
        <div
          ref={wallRef}
          onClick={(e) => {
            if (placingEma) {
              updateDraftPosition(e.clientX, e.clientY);
            } else {
              setFlippedId(null);
            }
          }}
          onPointerMove={(e) => {
            if (placingEma && draggingRef.current) {
              updateDraftPosition(e.clientX, e.clientY);
            }
          }}
          onPointerUp={() => {
            draggingRef.current = false;
          }}
          onPointerCancel={() => {
            draggingRef.current = false;
          }}
          className={`relative min-h-[460px] sm:min-h-[520px] rounded-2xl border-2 border-[#C4924A] bg-gradient-to-b from-[#EFE2CA] via-[#E9D7B7] to-[#DFC89F] overflow-hidden shadow-inner ${
            placingEma ? 'ring-2 ring-[#B33A2B]/40 cursor-crosshair' : ''
          }`}
        >
          {/* Wooden Hanging Rails */}
          <div aria-hidden="true" className="absolute left-0 right-0 top-[14%] h-2.5 bg-gradient-to-b from-[#9E6833] to-[#7A4D22] opacity-80" />
          <div aria-hidden="true" className="absolute left-0 right-0 top-[48%] h-2.5 bg-gradient-to-b from-[#9E6833] to-[#7A4D22] opacity-80" />
          <div aria-hidden="true" className="absolute left-0 right-0 top-[82%] h-2.5 bg-gradient-to-b from-[#9E6833] to-[#7A4D22] opacity-80" />

          {wallItems.map((item) => (
            <EmaCard
              key={item.key}
              item={item}
              flipped={flippedId === item.key}
              liked={item.isPreset ? pickedBless === item.text : Boolean(likedBlessIds[item.id])}
              isDraft={false}
              onFlip={() => setFlippedId((cur) => (cur === item.key ? null : item.key))}
              onLike={() => (item.isPreset ? onPickPreset(item.text) : onLikeBlessing(item))}
            />
          ))}

          {placingEma && (
            <EmaCard
              item={placingEma}
              flipped={false}
              liked={false}
              isDraft
              onFlip={() => {}}
              onLike={() => {}}
              onPointerDown={(e) => {
                e.stopPropagation();
                draggingRef.current = true;
                e.currentTarget.setPointerCapture?.(e.pointerId);
              }}
            />
          )}
        </div>
      </div>

      {/* Dedicated Write Ema Modal */}
      {writeOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F201E]/65 p-4 backdrop-blur-xs"
          onClick={(e) => e.target === e.currentTarget && setWriteOpen(false)}
        >
          <div className="relative w-full max-w-md rounded-3xl bg-[#FBF7EE] p-5 sm:p-6 shadow-2xl border-2 border-[#D4A359]">
            <button
              type="button"
              onClick={() => setWriteOpen(false)}
              aria-label="關閉"
              className="absolute top-4 right-4 grid h-9 w-9 place-items-center rounded-full bg-white/80 text-[#5A4632] border border-[#D4A359]/50 hover:bg-[#B33A2B] hover:text-white transition cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <span className="inline-flex items-center gap-1 rounded-full bg-[#B33A2B]/10 px-2.5 py-0.5 text-[11px] font-black text-[#9B2C1F] mb-1.5">
              <PenLine className="h-3 w-3" /> 寫下祝福・選位掛上
            </span>
            <h3 className="text-lg font-black text-[#332414] mb-1">寫一面給雲林的祈願繪馬</h3>
            <p className="text-xs font-semibold text-[#6E5233] mb-4">
              寫完祝福並蓋上鄉鎮印章後，下一步就能在繪馬牆上自由拖曳挑位置掛上！
            </p>

            <form onSubmit={handleStartPlacement} className="space-y-3">
              <div>
                <label className="block text-xs font-extrabold text-[#332414] mb-1">
                  祝福內容（最多 48 字）
                </label>
                <textarea
                  rows={3}
                  maxLength={48}
                  required
                  value={draftText}
                  onChange={(e) => setDraftText(e.target.value)}
                  placeholder="例如：願雲林的咖啡與海風，讓每個旅人帶走滿滿溫暖！"
                  className="w-full rounded-xl border border-[#D4A359]/80 bg-white px-3 py-2 text-sm font-semibold text-[#332414] focus:border-[#B33A2B] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-[#332414] mb-1">
                  祈願鄉鎮印章
                </label>
                <select
                  value={draftTown}
                  onChange={(e) => setDraftTown(e.target.value)}
                  className="w-full rounded-xl border border-[#D4A359]/80 bg-white px-3 py-2 text-sm font-bold text-[#332414]"
                >
                  <option value="">六境雲林（全縣）</option>
                  {TOWNS_20.map((t) => (
                    <option key={t.id} value={t.name}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#B33A2B] py-3 text-sm font-black text-white shadow-sm hover:bg-[#922B1E] transition cursor-pointer"
              >
                <Move className="h-4 w-4" /> 下一步：在牆上拖曳選位掛上
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
