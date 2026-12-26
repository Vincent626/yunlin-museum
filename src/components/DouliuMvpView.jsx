import { Sparkles, ArrowRight, Compass, Landmark, Trees, Coffee } from 'lucide-react';

export default function DouliuMvpView({ isDouliuDone, douliuVoucher, onOpenDouliu, onGoPass }) {
  const redeemed = douliuVoucher?.status === 'redeemed';

  const stops = [
    { no: '1', icon: Landmark, title: '太平老街', desc: '百年巴洛克山牆街屋，感受斗六最熱鬧的步行記憶。' },
    { no: '2', icon: Trees, title: '行啟記念館', desc: '老樹蔭下的文化客廳，假日不定期有在地市集與展覽。' },
    { no: '3', icon: Coffee, title: '雲中街生活聚落', desc: '日式木造宿舍群與青年咖啡香，在地人才慢活基地。' }
  ];

  return (
    <div className="mx-auto max-w-3xl px-5 py-7 space-y-5">
      <section className="relative overflow-hidden rounded-3xl bg-white border border-[#E0E8E6] p-6 shadow-sm">
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#085A53] to-[#E79A2E]" />
        <div className="grid grid-cols-1 sm:grid-cols-[170px_minmax(0,1fr)] gap-5 items-center">
          <img
            src="/new-yunlin.png"
            alt="新雲林 NEW YUNLIN 拚拚拚"
            className="w-40 sm:w-full mx-auto rounded-2xl border border-[#E0E8E6]"
          />
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E9F3F1] px-3 py-1 text-xs font-extrabold text-[#085A53] mb-2">
              <Compass className="h-3.5 w-3.5" /> 六境雲林・首發示範站
            </span>
            <h1 className="inline-flex items-center gap-2 text-2xl font-black text-[#16201F] mb-1.5">
              <Landmark className="h-6 w-6 text-[#085A53] shrink-0" />
              <span>斗六市｜太平老街徑</span>
            </h1>
            <p className="text-sm text-[#5A6B69] mb-4">
              太平老街 → 行啟記念館 → 雲中街生活聚落｜免下載免註冊，完成任務立即領斗六文旦體驗禮。
            </p>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={onOpenDouliu}
                className="inline-flex items-center gap-2 rounded-xl bg-[#E79A2E] px-5 py-2.5 text-sm font-black text-white shadow-sm hover:bg-[#C97D16] transition cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                {isDouliuDone ? (redeemed ? '查看已兌換憑證' : '開啟電子兌換券') : '立即開始斗六任務'}
              </button>
              <button
                type="button"
                onClick={onGoPass}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE5E3] bg-white px-4 py-2.5 text-sm font-bold text-[#085A53] hover:bg-[#E9F3F1] transition cursor-pointer"
              >
                查看我的堅果證 <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {stops.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.no} className="rounded-2xl bg-white border border-[#E0E8E6] p-4 shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="inline-grid h-7 w-7 place-items-center rounded-full bg-[#085A53] text-xs font-black text-white">
                  {s.no}
                </span>
                <Icon className="h-4 w-4 text-[#E79A2E]" />
              </div>
              <h2 className="inline-flex items-center gap-1.5 text-base font-black text-[#16201F] mb-1">
                <Icon className="h-4 w-4 text-[#085A53] shrink-0" />
                <span>{s.title}</span>
              </h2>
              <p className="text-xs text-[#5A6B69] leading-relaxed">{s.desc}</p>
            </div>
          );
        })}
      </section>
    </div>
  );
}
