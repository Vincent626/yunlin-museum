import { X, Heart, MapPin, Sparkles, Stamp } from 'lucide-react';
import { BLESSINGS, TOWNS_20 } from '../data/yunlin';

function EmaPlaque({ text, author, town, likes, liked, isPreset, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative pt-4 text-left transition-transform duration-200 hover:-translate-y-1 cursor-pointer focus:outline-none"
    >
      {/* Hanging Red Cord */}
      <div
        aria-hidden="true"
        className="mx-auto h-4 w-0.5 bg-[#B33A2B] relative"
      >
        <span className="absolute -top-1 left-1/2 -translate-x-1/2 h-2 w-2 rounded-full bg-[#E79A2E] ring-2 ring-[#B33A2B]" />
      </div>

      {/* Pentagonal Wooden Plaque Body */}
      <div
        className={`relative rounded-b-2xl border-2 px-4 pt-6 pb-3.5 shadow-sm transition ${
          liked
            ? 'bg-gradient-to-b from-[#FFF3D6] to-[#FBE4B4] border-[#C97D16] shadow-md'
            : isPreset
            ? 'bg-gradient-to-b from-[#FDF9F0] to-[#F5EBD6] border-[#D7B98E] hover:border-[#B33A2B]'
            : 'bg-gradient-to-b from-[#FFFBF2] to-[#F7E8CA] border-[#D4A359] hover:border-[#B33A2B]'
        }`}
        style={{
          clipPath: 'polygon(50% 0%, 100% 14%, 100% 100%, 0% 100%, 0% 14%)'
        }}
      >
        {/* Top Hanging Hole */}
        <span
          aria-hidden="true"
          className="absolute top-2.5 left-1/2 -translate-x-1/2 h-2.5 w-2.5 rounded-full bg-[#7A4B1E] ring-2 ring-[#E7C284]"
        />

        {/* Town Vermilion Stamp */}
        <div className="flex items-center justify-between gap-2 mb-2 mt-1">
          <span className="inline-flex items-center gap-1 rounded border border-[#B33A2B]/55 bg-[#B33A2B]/10 px-1.5 py-0.5 text-[10px] font-black text-[#9B2C1F]">
            <Stamp className="h-2.5 w-2.5" />
            {town || '六境雲林'}
          </span>
          {!isPreset && (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-black ${
                liked ? 'bg-[#B33A2B] text-white' : 'bg-white/80 text-[#9B2C1F] border border-[#D4A359]'
              }`}
            >
              <Heart className={`h-3 w-3 ${liked ? 'fill-current' : ''}`} />
              {likes || 1}
            </span>
          )}
        </div>

        {/* Wish Text */}
        <p className="text-sm font-black text-[#332414] leading-snug min-h-[2.5rem] mb-2.5">
          {text}
        </p>

        {/* Footer */}
        <div className="flex items-center justify-between gap-2 border-t border-[#D4A359]/45 pt-2 text-[11px] font-bold text-[#6E5233]">
          <span className="truncate inline-flex items-center gap-1">
            <MapPin className="h-3 w-3 text-[#B33A2B] shrink-0" />
            {author || '雲林旅人'}
          </span>
          <span className="text-[10px] font-extrabold text-[#9B2C1F]">
            {liked ? '已應援祈願' : isPreset ? '點選祈願' : '點讚應援'}
          </span>
        </div>
      </div>
    </button>
  );
}

export default function BlessingEmaModal({
  blessInput,
  setBlessInput,
  blessTown,
  setBlessTown,
  sharedBlessings,
  likedBlessIds,
  pickedBless,
  onAddBlessing,
  onLikeBlessing,
  onPickPreset,
  onClose
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F201E]/65 p-3 sm:p-4 backdrop-blur-xs"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="relative w-full max-w-2xl max-h-[90dvh] overflow-y-auto rounded-3xl bg-[#FBF7EE] p-4 sm:p-6 shadow-2xl border-2 border-[#D4A359]">
        <button
          type="button"
          onClick={onClose}
          aria-label="關閉"
          className="absolute top-4 right-4 grid h-9 w-9 place-items-center rounded-full bg-white/80 text-[#5A4632] border border-[#D4A359]/50 hover:bg-[#B33A2B] hover:text-white transition cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="pr-10 mb-4">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#B33A2B]/10 px-2.5 py-0.5 text-[11px] font-black text-[#9B2C1F] mb-1">
            <Sparkles className="h-3 w-3" /> 雲林祈願繪馬牆・全站共享
          </span>
          <h2 className="flex items-center gap-2 text-xl font-black text-[#332414]">
            <Stamp className="h-5 w-5 text-[#B33A2B] shrink-0" />
            <span>給雲林的祈願繪馬</span>
          </h2>
          <p className="text-xs font-semibold text-[#6E5233] mt-0.5">
            寫下你的祝福掛上雲林繪馬架，線上與現場旅人都能看見並為你應援！
          </p>
        </div>

        <form
          onSubmit={onAddBlessing}
          className="rounded-2xl bg-white/85 border border-[#D4A359]/60 p-3.5 space-y-2.5 mb-5 shadow-xs"
        >
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              maxLength={48}
              value={blessInput}
              onChange={(e) => setBlessInput(e.target.value)}
              placeholder="寫下掛在繪馬上的雲林祝福（最多 48 字）"
              className="flex-1 min-w-0 rounded-xl border border-[#D4A359]/70 bg-white px-3 py-2 text-sm font-semibold text-[#332414] focus:border-[#B33A2B] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#B33A2B] px-4 py-2 text-sm font-black text-white hover:bg-[#922B1E] transition shrink-0 cursor-pointer"
            >
              <Stamp className="h-4 w-4" /> 掛上繪馬
            </button>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-[#6E5233] shrink-0">祈願鄉鎮印章</span>
            <select
              value={blessTown}
              onChange={(e) => setBlessTown(e.target.value)}
              className="rounded-xl border border-[#D4A359]/70 bg-white px-2.5 py-1 text-xs font-bold text-[#332414]"
            >
              <option value="">六境雲林（全縣）</option>
              {TOWNS_20.map((t) => (
                <option key={t.id} value={t.name}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
        </form>

        {/* Wooden Ema Rack Header Bar */}
        <div className="h-2.5 rounded-full bg-gradient-to-r from-[#8C5828] via-[#B2783C] to-[#8C5828] shadow-inner mb-1" />

        {/* Hanging Ema Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-h-[52dvh] overflow-y-auto px-1 pb-2">
          {sharedBlessings.map((item) => (
            <EmaPlaque
              key={`shared-${item.id}`}
              text={item.text}
              author={item.author}
              town={item.town}
              likes={item.likes}
              liked={Boolean(likedBlessIds[item.id])}
              onClick={() => onLikeBlessing(item)}
            />
          ))}

          {BLESSINGS.map((text, idx) => (
            <EmaPlaque
              key={`preset-${idx}`}
              text={text}
              author="雲林祈願推薦"
              town="六境雲林"
              isPreset
              liked={pickedBless === text}
              onClick={() => onPickPreset(text)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
