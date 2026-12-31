import { useEffect, useState } from 'react';
import { X, ChevronLeft, ChevronRight, Sparkles, Compass, TrainFront, Gift } from 'lucide-react';

const STEPS = [
  {
    badge: 'STEP 1 / 3 · 地圖與交通',
    title: '選一境出發 × 搭好行追寶箱公車',
    desc: '點擊地圖上的「雲、林、溪、海、田、廟」任一境即可開啟文化任務；打開「即時交通・寶箱公車」，還能即時查看台鐵 5 站、高鐵雲林站與 201／Y01／Y02 移動黃金寶箱公車位置！',
    img: '/nuts/peanut.png',
    icon: TrainFront,
    accent: '#085A53',
    tint: '#E6F4F1'
  },
  {
    badge: 'STEP 2 / 3 · 行動任務',
    title: '走訪 20 鄉鎮，任務是行動不是消費',
    desc: '每條文化徑都藏著雲林在地故事。只要依照路線指引實際走訪打卡，或回答趣味文化問答，就能點亮該鄉鎮徽章並累積探索點數！',
    img: '/nuts/walnut.png',
    icon: Compass,
    accent: '#0F766E',
    tint: '#CCFBF1'
  },
  {
    badge: 'STEP 3 / 3 · 幸運占卜與好禮',
    title: '每日抽幸運堅果 × 領堅果證換好禮',
    desc: '每天都能免費抽一張「今日雲林幸運堅果籤」指路並下載分享卡；集滿點數即可領取電子堅果證、兌換合作店家城市好禮（綁定 LINE 可跨裝置保存進度）。',
    img: '/nuts/pistachio.png',
    icon: Gift,
    accent: '#B45309',
    tint: '#FEF3C7'
  }
];

export default function OnboardingModal({ onClose }) {
  const [stepIdx, setStepIdx] = useState(0);
  const current = STEPS[stepIdx];
  const Icon = current.icon;
  const isLast = stepIdx === STEPS.length - 1;

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="六境雲林新手玩法導覽"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-3xl bg-[#FDFBF5] border border-[#DCE5E3] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#085A53] text-white">
          <div className="flex items-center gap-2 text-xs font-black">
            <Sparkles className="h-4 w-4 text-[#FBBF24]" />
            <span>小花生新手導覽｜10 秒上手</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[11px] font-bold text-emerald-100 hover:text-white inline-flex items-center gap-1 cursor-pointer"
          >
            跳過 <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 text-center space-y-4">
          <div
            className="mx-auto relative grid h-32 w-32 place-items-center rounded-full border border-white shadow-inner"
            style={{ backgroundColor: current.tint }}
          >
            <img
              src={current.img}
              alt={current.title}
              className="h-24 w-24 object-contain drop-shadow-md"
            />
            <span
              className="absolute left-1/2 -translate-x-1/2 -bottom-3 whitespace-nowrap inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-black text-white shadow-sm"
              style={{ backgroundColor: current.accent }}
            >
              <Icon className="h-3 w-3 shrink-0" />
              <span>{current.badge}</span>
            </span>
          </div>

          <h3 className="text-xl font-black text-[#16201F] pt-1">{current.title}</h3>
          <p className="text-xs sm:text-sm font-semibold text-[#4A5E5B] leading-relaxed">
            {current.desc}
          </p>

          {/* Dots */}
          <div className="flex items-center justify-center gap-1.5 pt-1">
            {STEPS.map((s, idx) => (
              <button
                key={s.badge}
                type="button"
                onClick={() => setStepIdx(idx)}
                aria-label={`第 ${idx + 1} 步`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === stepIdx ? 'w-6 bg-[#085A53]' : 'w-2 bg-[#CBD8D5]'
                }`}
              />
            ))}
          </div>

          {/* Controls */}
          <div className="flex items-center justify-between gap-2 pt-2">
            <button
              type="button"
              disabled={stepIdx === 0}
              onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1 rounded-xl border border-[#DCE5E3] bg-white px-3.5 py-2.5 text-xs font-extrabold text-[#354B48] disabled:opacity-35 hover:border-[#085A53] transition cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
              上一步
            </button>

            {isLast ? (
              <button
                type="button"
                onClick={onClose}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#085A53] to-[#0D7A6E] px-5 py-2.5 text-sm font-black text-white shadow-sm hover:brightness-105 transition cursor-pointer"
              >
                <Sparkles className="h-4 w-4 text-[#FBBF24]" />
                出發探索雲林！
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setStepIdx((i) => Math.min(STEPS.length - 1, i + 1))}
                className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl bg-[#085A53] px-5 py-2.5 text-sm font-black text-white shadow-sm hover:bg-[#053F3A] transition cursor-pointer"
              >
                下一步
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
