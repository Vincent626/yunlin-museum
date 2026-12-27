import { ShieldAlert, Sparkles, CheckCircle2, Info } from 'lucide-react';

export default function BetaNoticeModal({ onConfirm, onOpenAbout }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F201E]/70 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="beta-notice-title"
    >
      <div className="relative w-full max-w-md max-h-[90dvh] overflow-hidden flex flex-col rounded-3xl bg-white shadow-2xl border border-[#DCE5E3]">
        <div className="h-1.5 shrink-0 bg-gradient-to-r from-[#085A53] via-[#E79A2E] to-[#B33A2B]" />

        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-3">
            <img
              src="/new-yunlin.png"
              alt="新雲林 NEW YUNLIN"
              className="h-12 w-auto rounded-xl border border-[#E0E8E6] shrink-0"
            />
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF5E6] px-2.5 py-0.5 text-[11px] font-black text-[#9A5B06] mb-1">
                <Sparkles className="h-3 w-3 text-[#E79A2E]" /> 封測體驗版・BETA PREVIEW
              </span>
              <h2 id="beta-notice-title" className="flex items-center gap-1.5 text-lg font-black text-[#16201F]">
                <ShieldAlert className="h-5 w-5 text-[#E79A2E] shrink-0" />
                <span>體驗操作與非正式獎勵告知</span>
              </h2>
            </div>
          </div>

          <div className="rounded-2xl bg-[#FEF5E6] border border-[#F2D29B] p-4 space-y-1.5">
            <p className="text-xs sm:text-sm font-bold text-[#7A4704] leading-relaxed">
              本網站目前為 <strong>概念驗證與封閉測試（Beta）體驗版</strong>。站內所列之文化徑任務、電子兌換券、品項庫存與店員示範核銷碼（<code className="rounded bg-white/80 px-1.5 py-0.5 font-black text-[#9A5B06]">8888</code>），皆僅供
              <strong> 互動體驗操作展示，並非正式對外可兌換之實體獎勵</strong>。
            </p>
          </div>

          <p className="text-xs font-semibold text-[#5A6B69] leading-relaxed">
            全站免下載 App、免註冊即可試玩體驗；若綁定 LINE 帳號，可取得專屬堅果證流水號並跨裝置同步探索進度。
          </p>

          <div className="flex flex-col gap-2 pt-1">
            <button
              type="button"
              onClick={onConfirm}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#085A53] px-5 py-3 text-sm font-black text-white shadow-sm hover:bg-[#053F3A] transition cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4 text-[#E79A2E]" />
              我知道了，開始體驗探索
            </button>
            <button
              type="button"
              onClick={onOpenAbout}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DCE5E3] bg-[#F5F7F6] px-4 py-2 text-xs font-extrabold text-[#5A6B69] hover:text-[#085A53] hover:border-[#085A53] transition cursor-pointer"
            >
              <Info className="h-3.5 w-3.5" />
              查看完整免責聲明、版權與隱私宣告
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
