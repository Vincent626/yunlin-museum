import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';

export default function SplashLoader({ onDone }) {
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const t1 = window.setTimeout(() => setFading(true), 780);
    const t2 = window.setTimeout(() => onDone?.(), 1120);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [onDone]);

  return (
    <div
      className={`fixed inset-0 z-[80] flex flex-col items-center justify-center bg-gradient-to-br from-[#06453F] via-[#085A53] to-[#0E746B] text-white transition-opacity duration-300 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      aria-label="載入六境雲林"
    >
      <div className="relative flex flex-col items-center px-6 text-center">
        <div className="relative mb-4 grid h-28 w-28 place-items-center rounded-full bg-white/12 border border-white/25 shadow-2xl">
          <img
            src="/nuts/peanut.png"
            alt="小花生"
            className="h-22 w-22 object-contain drop-shadow-lg animate-bounce"
            style={{ animationDuration: '1.6s' }}
          />
          <span className="absolute -bottom-2 inline-flex items-center gap-1 rounded-full bg-[#E79A2E] px-2.5 py-0.5 text-[10px] font-black text-white shadow">
            <Sparkles className="h-3 w-3" /> 20 鄉鎮
          </span>
        </div>

        <h1 className="text-2xl font-black tracking-wide">六境雲林｜雲林堅果證</h1>
        <p className="mt-1 text-xs font-semibold text-emerald-100/85">
          正在連線 20 鄉鎮文化行旅與即時交通動態…
        </p>

        <div className="mt-5 h-1.5 w-48 overflow-hidden rounded-full bg-white/20">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#FBBF24] to-[#FEF08A] transition-all duration-700"
            style={{ width: fading ? '100%' : '82%' }}
          />
        </div>
      </div>
    </div>
  );
}
