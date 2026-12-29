import { useMemo, useState } from 'react';
import {
  Heart,
  MapPin,
  Sparkles,
  Stamp,
  PenLine,
  X,
  Shuffle,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { BLESSINGS, TOWNS_20 } from '../data/yunlin';

function cleanEmaText(str) {
  return String(str || '').replace(/[\uE000-\uF8FF\uFFFD]+/g, '，');
}

function EmaPlaque({ item, tilt, stacked, liked, onOpen, onLike }) {
  const gradId = `wood-${item.key.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  return (
    <div
      onClick={onOpen}
      style={{ transform: `rotate(${tilt}deg)` }}
      className="group relative pt-5 transition-all duration-200 hover:-translate-y-1.5 hover:rotate-0 cursor-pointer select-none"
    >
      {/* Matching Pentagon Back-Plaque (Authentic stacked depth, zero square corners) */}
      {stacked && (
        <svg
          aria-hidden="true"
          viewBox="0 0 200 176"
          preserveAspectRatio="none"
          style={{ transform: `translate(${tilt > 0 ? -4 : 4}px, 3px) rotate(${tilt > 0 ? -3.5 : 3.5}deg)` }}
          className="pointer-events-none absolute left-0 right-0 top-6 bottom-0 w-full h-[calc(100%-24px)] opacity-80 drop-shadow-sm"
        >
          <polygon
            points="100,3 197,30 197,173 3,173 3,30"
            fill="#E2C491"
            stroke="#A8783A"
            strokeWidth="2"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      )}

      {/* Shrine Red & White Braided Cord tied around the Wooden Rail above */}
      <svg
        aria-hidden="true"
        viewBox="0 0 48 34"
        className="mx-auto -mb-3.5 block w-9 h-7 pointer-events-none relative z-20 drop-shadow-xs"
      >
        {/* Loop around rail */}
        <ellipse cx="24" cy="5" rx="5.5" ry="4" fill="none" stroke="#B33A2B" strokeWidth="2.6" />
        {/* Knot */}
        <circle cx="24" cy="10" r="2.8" fill="#D94E3B" stroke="#8C2318" strokeWidth="1" />
        {/* Hanging cords into plaque hole */}
        <path d="M22.5 12 L17.5 32 M25.5 12 L30.5 32" stroke="#B33A2B" strokeWidth="2.2" strokeLinecap="round" />
      </svg>

      {/* Hinoki Wooden Plaque */}
      <div className="relative w-full min-h-[154px] sm:min-h-[168px] px-3.5 pt-7 pb-3 flex flex-col justify-between drop-shadow-[0_6px_10px_rgba(24,12,4,0.38)] group-hover:drop-shadow-[0_10px_16px_rgba(24,12,4,0.48)] transition">
        <svg
          aria-hidden="true"
          viewBox="0 0 200 176"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={liked ? '#FFF3DA' : '#FFF9EC'} />
              <stop offset="55%" stopColor={liked ? '#FCE3B4' : '#F6E4BE'} />
              <stop offset="100%" stopColor={liked ? '#F2CE91' : '#EAD09D'} />
            </linearGradient>
          </defs>
          <polygon
            points="100,3 197,30 197,173 3,173 3,30"
            fill={`url(#${gradId})`}
            stroke={liked ? '#B33A2B' : '#B98542'}
            strokeWidth="2.2"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
          <polygon
            points="100,10 190,34 190,166 10,166 10,34"
            fill="none"
            stroke="#DFBA7C"
            strokeWidth="1"
            strokeLinejoin="round"
            opacity="0.7"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {/* Burnt Wood Hole */}
        <span
          aria-hidden="true"
          className="absolute top-4 left-1/2 -translate-x-1/2 z-10 h-2.5 w-2.5 rounded-full bg-[#4E2D12] ring-2 ring-[#DFB87A] shadow-inner"
        />

        {/* Subtle Brand Seal Watermark */}
        <img
          src="/new-yunlin.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute right-3 bottom-7 h-7 w-auto opacity-12 mix-blend-multiply sepia-[.6]"
        />

        {/* Top: Hanko Township Stamp + Like */}
        <div className="relative z-10 flex items-center justify-between gap-1 mt-0.5">
          <span className="inline-flex items-center gap-0.5 rounded-xs border border-[#B33A2B]/65 bg-[#B33A2B]/10 px-1.5 py-0.5 text-[9px] font-black tracking-wide text-[#9B2C1F] truncate max-w-[68%]">
            {item.town || '六境雲林'}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onLike();
            }}
            aria-label="祈願共鳴"
            className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-black transition cursor-pointer ${
              liked
                ? 'bg-[#B33A2B] text-white shadow-xs'
                : 'text-[#9B2C1F]/80 hover:bg-[#B33A2B]/15 hover:text-[#9B2C1F]'
            }`}
          >
            <Heart className={`h-2.5 w-2.5 ${liked ? 'fill-current' : ''}`} />
            {item.isPreset ? (liked ? '1' : '') : item.likes || 1}
          </button>
        </div>

        {/* Center: Clean Handwritten-Style Wish */}
        <div className="relative z-10 my-2.5 flex-1 flex items-center">
          <p className="text-[12px] sm:text-[13px] font-bold text-[#2D1C0E] leading-relaxed line-clamp-3 break-words">
            {cleanEmaText(item.text)}
          </p>
        </div>

        {/* Bottom: Subtle Wood-Burned Signature */}
        <div className="relative z-10 flex items-center justify-between gap-1 border-t border-[#C9974F]/35 pt-1 text-[10px] font-bold text-[#7C5832]">
          <span className="truncate">— {item.author || '雲林旅人'}</span>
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
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const [filterTown, setFilterTown] = useState('all');
  const [draftText, setDraftText] = useState('');
  const [draftTown, setDraftTown] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const allItems = useMemo(() => {
    const shared = sharedBlessings.map((item, idx) => ({
      ...item,
      key: `shared-${item.id}`,
      tilt: (((Number(item.id) || idx + 1) * 5) % 5) - 2,
      isPreset: false
    }));
    const presets = BLESSINGS.map((text, idx) => ({
      key: `preset-${idx}`,
      id: `preset-${idx}`,
      text,
      author: '雲林祈願推薦',
      town: '六境雲林',
      tilt: ((idx * 3) % 5) - 2,
      isPreset: true
    }));
    return [...shared, ...presets];
  }, [sharedBlessings]);

  const filteredItems = useMemo(() => {
    if (filterTown === 'all') return allItems;
    return allItems.filter((i) => (i.town || '六境雲林') === filterTown);
  }, [allItems, filterTown]);

  const DEFAULT_VISIBLE = 8;
  const visibleItems = showAll ? filteredItems : filteredItems.slice(0, DEFAULT_VISIBLE);
  const selectedItem = selectedIdx != null ? filteredItems[selectedIdx] || null : null;

  // Group into rows of 4 on desktop so every row hangs on its own aligned cedar wooden beam
  const rowsOf4 = useMemo(() => {
    const rows = [];
    for (let i = 0; i < visibleItems.length; i += 4) {
      rows.push(visibleItems.slice(i, i + 4));
    }
    return rows;
  }, [visibleItems]);

  async function handleSubmitWish(e) {
    e.preventDefault();
    const clean = draftText.trim();
    if (!clean || submitting) return;
    setSubmitting(true);
    try {
      const randomTilt = Math.round((Math.random() * 6 - 3) * 10) / 10;
      await onSavePlacedBlessing({
        text: clean,
        town: draftTown.trim(),
        posX: 50,
        posY: 50,
        tilt: randomTilt
      });
      setDraftText('');
      setDraftTown('');
      setWriteOpen(false);
      setFilterTown('all');
    } finally {
      setSubmitting(false);
    }
  }

  function handleRandomPick() {
    if (filteredItems.length === 0) return;
    const idx = Math.floor(Math.random() * filteredItems.length);
    setSelectedIdx(idx);
  }

  return (
    <section id="yunlin-ema-wall" className="mx-auto max-w-6xl px-5 pb-8 scroll-mt-20">
      <div className="rounded-3xl bg-[#FBF7EE] border border-[#D4A359]/80 p-4 sm:p-6 shadow-sm">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#B33A2B]/10 px-3 py-1 text-[11px] font-black text-[#9B2C1F] mb-1.5">
              <Sparkles className="h-3 w-3" /> 雲林祈願文納所・全站共享（{allItems.length} 面）
            </span>
            <h2 className="flex items-center gap-2 text-xl font-black text-[#332414]">
              <Stamp className="h-5 w-5 text-[#B33A2B] shrink-0" />
              <span>給雲林的祈願繪馬</span>
            </h2>
            <p className="text-xs font-semibold text-[#6E5233] mt-0.5">
              在祈願木架上閱讀旅人留下的祝福，點擊任一面可展開全文與共鳴祈願。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleRandomPick}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-[#D4A359] bg-white px-3.5 py-2.5 text-xs font-black text-[#6E5233] hover:bg-[#FEF5E6] transition cursor-pointer"
            >
              <Shuffle className="h-3.5 w-3.5 text-[#B33A2B]" />
              隨機抽一面
            </button>
            <button
              type="button"
              onClick={() => setWriteOpen(true)}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#B33A2B] px-4 py-2.5 text-sm font-black text-white shadow-sm hover:bg-[#922B1E] transition cursor-pointer"
            >
              <PenLine className="h-4 w-4" />
              我要寫祈願繪馬
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-[#6E5233]">
            <span>篩選鄉鎮：</span>
            <select
              value={filterTown}
              onChange={(e) => {
                setFilterTown(e.target.value);
                setSelectedIdx(null);
              }}
              className="rounded-xl border border-[#D4A359]/80 bg-white px-2.5 py-1 text-xs font-black text-[#332414]"
            >
              <option value="all">全縣共享（{allItems.length}）</option>
              <option value="六境雲林">六境雲林</option>
              {TOWNS_20.map((t) => (
                <option key={t.id} value={t.name}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
          <span className="text-[11px] font-bold text-[#8A6943]">
            顯示 {visibleItems.length} / {filteredItems.length} 面
          </span>
        </div>

        {/* Architectural Shrine Wooden Rack */}
        <div className="relative rounded-2xl border-[5px] border-[#6F4622] bg-gradient-to-b from-[#4B2E17] via-[#3A2210] to-[#2B180B] overflow-hidden shadow-lg">
          {/* Layered Shrine Eaves Roof */}
          <div aria-hidden="true" className="relative">
            <div className="h-3.5 bg-gradient-to-b from-[#2A1D15] to-[#3B281B]" />
            <div className="h-3 bg-gradient-to-b from-[#9B6838] to-[#744A23] border-b border-[#4A2D14] shadow-md" />
          </div>

          <div className="p-3 sm:p-5">
            {visibleItems.length === 0 ? (
              <div className="py-12 text-center text-sm font-black text-[#F5E4C3]">
                這個鄉鎮目前還沒有專屬繪馬，成為第一個掛上祝福的人吧！
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row gap-4 sm:gap-5 items-start">
                {/* Hanging Hinoki Signboard: 祈願繪馬掛 (Natural Proportions, Not Stretched) */}
                <div className="w-full sm:w-16 shrink-0 flex sm:flex-col items-center justify-center rounded-lg border-2 border-[#A6753D] bg-gradient-to-b from-[#F9ECCF] via-[#EED6AA] to-[#E2C289] px-4 py-2 sm:py-5 shadow-[0_6px_14px_rgba(15,8,2,0.45)] relative">
                  <span aria-hidden="true" className="hidden sm:block absolute top-2 h-2 w-2 rounded-full bg-[#5B3818]" />
                  <span className="font-serif text-base sm:text-xl font-black tracking-[0.32em] text-[#2A1A0C] sm:[writing-mode:vertical-rl]">
                    祈願繪馬掛
                  </span>
                  <span aria-hidden="true" className="hidden sm:block absolute bottom-2 h-2 w-2 rounded-full bg-[#5B3818]" />
                </div>

                {/* Row-Aligned Cedar Beams + Hanging Plaques */}
                <div className="flex-1 w-full space-y-5">
                  {rowsOf4.map((rowItems, rowIdx) => (
                    <div key={rowIdx} className="relative pt-1">
                      {/* Real 3D Cedar Wooden Rail Behind This Row's Cords */}
                      <div
                        aria-hidden="true"
                        className="absolute left-0 right-0 top-3.5 h-4 rounded-sm bg-gradient-to-b from-[#DFB67A] via-[#C69351] to-[#986830] border-y border-[#F3D9A6]/50 shadow-[0_4px_8px_rgba(15,8,2,0.45)]"
                      />
                      <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 px-1">
                        {rowItems.map((item, colIdx) => {
                          const globalIdx = rowIdx * 4 + colIdx;
                          const liked = item.isPreset
                            ? pickedBless === item.text
                            : Boolean(likedBlessIds[item.id]);
                          return (
                            <EmaPlaque
                              key={item.key}
                              item={item}
                              tilt={item.tilt}
                              stacked={globalIdx % 2 === 0}
                              liked={liked}
                              onOpen={() => setSelectedIdx(globalIdx)}
                              onLike={() => (item.isPreset ? onPickPreset(item.text) : onLikeBlessing(item))}
                            />
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Expand / Collapse */}
        {filteredItems.length > DEFAULT_VISIBLE && (
          <div className="mt-3.5 text-center">
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D4A359] bg-white px-5 py-2 text-xs font-black text-[#6E5233] hover:bg-[#FEF5E6] transition cursor-pointer shadow-xs"
            >
              {showAll ? (
                <>
                  <ChevronUp className="h-4 w-4" /> 收合部分繪馬
                </>
              ) : (
                <>
                  <ChevronDown className="h-4 w-4" /> 展開全部繪馬（還有 {filteredItems.length - DEFAULT_VISIBLE} 面）
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Centered Enlarged Ema Reading Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F201E]/70 p-4 backdrop-blur-xs"
          onClick={(e) => e.target === e.currentTarget && setSelectedIdx(null)}
        >
          <div className="relative w-full max-w-sm rounded-3xl bg-gradient-to-b from-[#FFF9EC] to-[#F3DCAD] border-4 border-[#B98542] p-6 shadow-2xl text-center">
            <button
              type="button"
              onClick={() => setSelectedIdx(null)}
              aria-label="關閉"
              className="absolute top-3.5 right-3.5 grid h-8 w-8 place-items-center rounded-full bg-white/80 text-[#5A4632] hover:bg-[#B33A2B] hover:text-white transition cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="inline-flex items-center gap-1 rounded-sm border border-[#B33A2B]/60 bg-[#B33A2B]/10 px-3 py-1 text-xs font-black text-[#9B2C1F] mb-3">
              <Stamp className="h-3.5 w-3.5" />
              {selectedItem.town || '六境雲林'}
            </div>

            <p className="text-base sm:text-lg font-black text-[#2D1C0E] leading-relaxed whitespace-pre-line break-words my-4">
              {cleanEmaText(selectedItem.text)}
            </p>

            <div className="flex items-center justify-between border-t border-[#C9974F]/45 pt-3 mb-4 text-xs font-bold text-[#6E5233]">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[#B33A2B]" />
                {selectedItem.author || '雲林旅人'}
              </span>
              <button
                type="button"
                onClick={() =>
                  selectedItem.isPreset ? onPickPreset(selectedItem.text) : onLikeBlessing(selectedItem)
                }
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-black transition cursor-pointer ${
                  (selectedItem.isPreset
                    ? pickedBless === selectedItem.text
                    : Boolean(likedBlessIds[selectedItem.id]))
                    ? 'bg-[#B33A2B] text-white'
                    : 'bg-white text-[#9B2C1F] border border-[#D4A359] hover:bg-[#B33A2B] hover:text-white'
                }`}
              >
                <Heart
                  className={`h-3.5 w-3.5 ${
                    (selectedItem.isPreset
                      ? pickedBless === selectedItem.text
                      : Boolean(likedBlessIds[selectedItem.id]))
                      ? 'fill-current'
                      : ''
                  }`}
                />
                {selectedItem.isPreset
                  ? pickedBless === selectedItem.text
                    ? '已祈願'
                    : '祈願共鳴'
                  : `共鳴 ${selectedItem.likes || 1}`}
              </button>
            </div>

            {filteredItems.length > 1 && (
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setSelectedIdx((i) => (i - 1 + filteredItems.length) % filteredItems.length)
                  }
                  className="inline-flex items-center gap-1 rounded-xl border border-[#D4A359] bg-white px-3 py-1.5 text-xs font-black text-[#6E5233] hover:bg-[#FEF5E6] cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" /> 上一面
                </button>
                <span className="text-[11px] font-bold text-[#8A6943]">
                  {selectedIdx + 1} / {filteredItems.length}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedIdx((i) => (i + 1) % filteredItems.length)}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#D4A359] bg-white px-3 py-1.5 text-xs font-black text-[#6E5233] hover:bg-[#FEF5E6] cursor-pointer"
                >
                  下一面 <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Write Ema Modal */}
      {writeOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F201E]/65 p-4 backdrop-blur-xs"
          onClick={(e) => e.target === e.currentTarget && setWriteOpen(false)}
        >
          <div className="relative w-full max-w-md max-h-[90dvh] overflow-hidden flex flex-col rounded-3xl bg-[#FBF7EE] shadow-2xl border-2 border-[#D4A359]">
            <button
              type="button"
              onClick={() => setWriteOpen(false)}
              aria-label="關閉"
              className="absolute top-4 right-4 z-10 grid h-9 w-9 place-items-center rounded-full bg-white/80 text-[#5A4632] border border-[#D4A359]/50 hover:bg-[#B33A2B] hover:text-white transition cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="flex-1 overflow-y-auto p-5 sm:p-6">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#B33A2B]/10 px-2.5 py-0.5 text-[11px] font-black text-[#9B2C1F] mb-1.5">
                <PenLine className="h-3 w-3" /> 雲林祈願文納所
              </span>
              <h3 className="text-lg font-black text-[#332414] mb-1">寫一面給雲林的祈願繪馬</h3>
              <p className="text-xs font-semibold text-[#6E5233] mb-4">
                寫下祝福並蓋上鄉鎮印章，送出後就會立刻掛在實木繪馬架最前方！
              </p>

              <form onSubmit={handleSubmitWish} className="space-y-3">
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
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#B33A2B] py-3 text-sm font-black text-white shadow-sm hover:bg-[#922B1E] disabled:opacity-60 transition cursor-pointer"
                >
                  <Stamp className="h-4 w-4" />
                  {submitting ? '掛上祈願架中…' : '掛上雲林祈願繪馬架'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
