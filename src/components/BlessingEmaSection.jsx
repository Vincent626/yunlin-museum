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
  return (
    <div
      onClick={onOpen}
      style={{ transform: `rotate(${tilt}deg)` }}
      className="group relative pt-4 transition-transform duration-200 hover:-translate-y-1 hover:rotate-0 cursor-pointer select-none"
    >
      {/* Subtle stacked wooden plaque peeking behind (like real shrine hooks) */}
      {stacked && (
        <div
          aria-hidden="true"
          style={{ transform: `rotate(${tilt > 0 ? -4 : 4}deg)` }}
          className="pointer-events-none absolute inset-x-1 top-6 bottom-1 rounded-xl bg-[#EAD5B0] border border-[#B88442] opacity-80 shadow-xs"
        />
      )}

      {/* Hanging Red/White Cord tied to wooden rail */}
      <svg
        aria-hidden="true"
        viewBox="0 0 40 24"
        className="mx-auto -mb-2.5 block w-7 h-5 pointer-events-none relative z-20"
      >
        <circle cx="20" cy="4" r="3" fill="#E79A2E" stroke="#B33A2B" strokeWidth="1.5" />
        <path d="M18.5 6 L13.5 22 M21.5 6 L26.5 22" stroke="#B33A2B" strokeWidth="2.1" strokeLinecap="round" />
      </svg>

      {/* Wooden Plaque Body */}
      <div className="relative w-full min-h-[146px] sm:min-h-[158px] px-3 pt-6 pb-2.5 flex flex-col justify-between drop-shadow-md group-hover:drop-shadow-xl transition">
        <svg
          aria-hidden="true"
          viewBox="0 0 200 170"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          <polygon
            points="100,2 198,28 198,168 2,168 2,28"
            fill={liked ? '#FFF0D6' : '#FDF5E2'}
            stroke={liked ? '#B33A2B' : '#C9974F'}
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

        {/* Cord Hole */}
        <span
          aria-hidden="true"
          className="absolute top-3.5 left-1/2 -translate-x-1/2 z-10 h-2.5 w-2.5 rounded-full bg-[#6E4219] ring-2 ring-[#E7C284]"
        />

        {/* Subtle Brand Stamp Watermark */}
        <img
          src="/new-yunlin.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute right-2.5 bottom-7 h-8 w-auto opacity-15 mix-blend-multiply sepia-[.5]"
        />

        {/* Top Row: Town Stamp + Like */}
        <div className="relative z-10 flex items-center justify-between gap-1 mt-0.5">
          <span className="inline-flex items-center gap-0.5 rounded border border-[#B33A2B]/50 bg-[#B33A2B]/10 px-1.5 py-0.5 text-[9px] font-black text-[#9B2C1F] truncate max-w-[68%]">
            <Stamp className="h-2.5 w-2.5 shrink-0" />
            <span className="truncate">{item.town || '六境雲林'}</span>
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onLike();
            }}
            aria-label="祈願共鳴"
            className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-black transition cursor-pointer ${
              liked ? 'bg-[#B33A2B] text-white' : 'bg-[#FEF5E6] text-[#9B2C1F] hover:bg-[#B33A2B] hover:text-white'
            }`}
          >
            <Heart className={`h-2.5 w-2.5 ${liked ? 'fill-current' : ''}`} />
            {item.isPreset ? (liked ? '已祈' : '祈') : item.likes || 1}
          </button>
        </div>

        {/* Wish Text Directly Visible (Shrine Ema Style) */}
        <div className="relative z-10 my-2 flex-1 flex items-center">
          <p className="text-xs font-black text-[#332414] leading-snug line-clamp-3 break-words">
            {cleanEmaText(item.text)}
          </p>
        </div>

        {/* Author Footer */}
        <div className="relative z-10 flex items-center justify-between gap-1 border-t border-[#D4A359]/45 pt-1 text-[9px] font-bold text-[#6E5233]">
          <span className="inline-flex items-center gap-0.5 truncate">
            <MapPin className="h-2.5 w-2.5 text-[#B33A2B] shrink-0" />
            {item.author || '雲林旅人'}
          </span>
          <span className="text-[#9B2C1F] font-extrabold shrink-0">放大看</span>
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
      <div className="rounded-3xl bg-[#FBF7EE] border-2 border-[#D4A359] p-4 sm:p-6 shadow-sm">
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
              實木架上直接閱讀大家對雲林的祝福，點擊任一面可放大閱讀與按愛心！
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

        {/* Town Filter Bar */}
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

        {/* Shrine Wooden Ema Rack (Light Cedar Slats + Eaves + Vertical Signboard) */}
        <div className="relative rounded-2xl border-4 border-[#7C5028] bg-[#2D1B0D] overflow-hidden shadow-md">
          {/* Top Shrine Roof Eaves */}
          <div
            aria-hidden="true"
            className="h-5 sm:h-6 w-full bg-gradient-to-b from-[#4B311B] to-[#321F0F] border-b-2 border-[#A6733E] shadow-sm"
          />

          <div className="relative p-3 sm:p-5">
            {/* Horizontal Natural Cedar Wood Slats with Dark Shadow Gaps */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(to bottom, #D7AE76 0px, #C79A5E 26px, #2D1B0D 26px, #2D1B0D 38px)'
              }}
            />

            {visibleItems.length === 0 ? (
              <div className="relative z-10 py-12 text-center text-sm font-black text-[#FFF7E6] drop-shadow">
                這個鄉鎮目前還沒有專屬繪馬，成為第一個掛上祝福的人吧！
              </div>
            ) : (
              <div className="relative z-10 flex flex-col sm:flex-row gap-4 items-stretch">
                {/* Vertical Wooden Signboard: 祈願繪馬掛 */}
                <div className="sm:w-16 shrink-0 flex sm:flex-col items-center justify-center rounded-xl border-2 border-[#9B6B35] bg-gradient-to-b from-[#F5E4C3] to-[#E5C999] px-3 py-2 sm:py-5 shadow-md">
                  <span
                    className="font-serif text-base sm:text-xl font-black tracking-[0.28em] text-[#2A1A0C] sm:[writing-mode:vertical-rl]"
                  >
                    祈願繪馬掛
                  </span>
                </div>

                {/* Responsive Grid on Cedar Slats */}
                <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                  {visibleItems.map((item, idx) => {
                    const liked = item.isPreset ? pickedBless === item.text : Boolean(likedBlessIds[item.id]);
                    return (
                      <EmaPlaque
                        key={item.key}
                        item={item}
                        tilt={item.tilt}
                        stacked={idx % 2 === 0}
                        liked={liked}
                        onOpen={() => setSelectedIdx(idx)}
                        onLike={() => (item.isPreset ? onPickPreset(item.text) : onLikeBlessing(item))}
                      />
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Expand / Collapse When Many Ema Cards */}
        {filteredItems.length > DEFAULT_VISIBLE && (
          <div className="mt-3 text-center">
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
          <div className="relative w-full max-w-sm rounded-3xl bg-[#FDF5E2] border-4 border-[#C9974F] p-6 shadow-2xl text-center">
            <button
              type="button"
              onClick={() => setSelectedIdx(null)}
              aria-label="關閉"
              className="absolute top-3.5 right-3.5 grid h-8 w-8 place-items-center rounded-full bg-white/80 text-[#5A4632] hover:bg-[#B33A2B] hover:text-white transition cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="inline-flex items-center gap-1 rounded-full border border-[#B33A2B]/50 bg-[#B33A2B]/10 px-3 py-1 text-xs font-black text-[#9B2C1F] mb-3">
              <Stamp className="h-3.5 w-3.5" />
              {selectedItem.town || '六境雲林'}
            </div>

            <p className="text-base sm:text-lg font-black text-[#332414] leading-relaxed whitespace-pre-line break-words my-4">
              {cleanEmaText(selectedItem.text)}
            </p>

            <div className="flex items-center justify-between border-t border-[#D4A359]/50 pt-3 mb-4 text-xs font-bold text-[#6E5233]">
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
