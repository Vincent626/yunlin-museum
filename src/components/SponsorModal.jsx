import { X, Coffee, Copy, HeartHandshake, ShieldCheck } from 'lucide-react';

const ACCOUNT_TEXT = '822-462540143007';

export default function SponsorModal({ onClose, onToast }) {
  const handleCopyAccount = async () => {
    try {
      await navigator.clipboard.writeText(ACCOUNT_TEXT);
      onToast?.('已複製帳號 822-462540143007！');
    } catch {
      onToast?.(`銀行帳號：${ACCOUNT_TEXT}`);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="贊助支持開發團隊"
    >
      <div
        className="relative w-full max-w-sm rounded-3xl bg-[#FDFBF5] border border-[#DCE5E3] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 bg-gradient-to-r from-[#085A53] to-[#0D7A6E] text-white">
          <div className="flex items-center gap-2">
            <Coffee className="h-5 w-5 text-[#FBBF24]" />
            <div>
              <h3 className="font-bold text-base leading-tight">請開發團隊喝杯古坑咖啡</h3>
              <p className="text-[11px] text-emerald-100/85">支持《六境雲林》伺服器與功能持續維護</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition cursor-pointer"
            aria-label="關閉"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 text-center space-y-3.5">
          <div className="rounded-2xl bg-white border border-[#DCE5E3] p-3 shadow-xs">
            <img
              src="/sponsor-twqr.jpg"
              alt="TWQR 贊助帳戶 QR Code (822-462540143007)"
              className="mx-auto w-56 h-56 object-contain rounded-xl"
            />
            <div className="mt-2 flex items-center justify-center gap-2">
              <code className="rounded-lg bg-[#F5F9F8] border border-[#DCE5E3] px-2.5 py-1 text-xs font-black text-[#16201F]">
                中國信託 {ACCOUNT_TEXT}
              </code>
              <button
                type="button"
                onClick={handleCopyAccount}
                className="inline-flex items-center gap-1 rounded-lg bg-[#085A53] hover:bg-[#053F3A] px-2.5 py-1 text-[11px] font-extrabold text-white transition cursor-pointer"
              >
                <Copy className="h-3 w-3" />
                複製
              </button>
            </div>
          </div>

          <div className="rounded-xl bg-[#FEF5E6] border border-[#F2D29B] px-3.5 py-2.5 text-left text-[11px] font-semibold text-[#7A4704] flex items-start gap-2">
            <ShieldCheck className="h-4 w-4 text-[#D97706] shrink-0 mt-0.5" />
            <span>
              本贊助純屬自由心意支持開發團隊維運與圖資伺服器費用；<strong>全服維持零課金</strong>，不影響任何任務、占卜或遊戲公平性。
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DCE5E3] bg-white py-2.5 text-xs font-extrabold text-[#4A5E5B] hover:border-[#085A53] transition cursor-pointer"
          >
            <HeartHandshake className="h-4 w-4 text-[#E79A2E]" />
            感謝支持，繼續探索六境！
          </button>
        </div>
      </div>
    </div>
  );
}
