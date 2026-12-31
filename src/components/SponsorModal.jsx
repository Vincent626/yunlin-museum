import { useState } from 'react';
import { X, Coffee, QrCode, HeartHandshake, ShieldCheck, Download } from 'lucide-react';

export default function SponsorModal({ onClose }) {
  const [showQr, setShowQr] = useState(false);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="請團隊喝杯古坑咖啡"
    >
      <div
        className="relative w-full max-w-sm rounded-3xl bg-[#FDFBF5] border border-[#DCE5E3] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 bg-gradient-to-r from-[#085A53] to-[#0D7A6E] text-white">
          <div className="flex items-center gap-2">
            <Coffee className="h-5 w-5 text-[#FBBF24]" />
            <div>
              <h3 className="font-bold text-base leading-tight">請團隊喝杯古坑咖啡</h3>
              <p className="text-[11px] text-emerald-100/85">支持《六境雲林》圖資與伺服器維運</p>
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
          {showQr ? (
            <div className="rounded-2xl bg-white border border-[#DCE5E3] p-4 shadow-xs space-y-2.5">
              <img
                src="/sponsor-twqr.jpg"
                alt="TWQR 掃碼贊助"
                className="mx-auto w-56 h-56 object-contain rounded-xl"
              />
              <p className="text-[11px] font-bold text-[#085A53]">
                💻 電腦版：用銀行 App／台灣 Pay 直接掃描（0 手續費）
              </p>
              <div className="rounded-xl bg-[#F5F9F8] border border-[#DCE5E3] px-3 py-2 text-[11px] text-[#4A5E5B] text-left leading-relaxed">
                <strong>📱 手機版怎麼掃？</strong>
                <br />
                1. <strong>長按上方圖片儲存</strong>（或點下方儲存鈕）
                <br />
                2. 打開 <strong>銀行 App／台灣 Pay／全支付</strong> → 點「掃碼」→ 選 <strong>「從相簿讀取」</strong> 即可！
              </div>
              <a
                href="/sponsor-twqr.jpg"
                download="yunlin-museum-twqr.jpg"
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#085A53] hover:bg-[#053F3A] py-2 text-xs font-black text-white transition"
              >
                <Download className="h-3.5 w-3.5" />
                儲存 TWQR 圖片
              </a>
            </div>
          ) : (
            <div className="rounded-2xl bg-white border border-[#DCE5E3] p-5 space-y-3 shadow-xs">
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#FEF5E6] text-[#D97706]">
                <Coffee className="h-7 w-7" />
              </div>
              <p className="text-xs font-semibold text-[#4A5E5B] leading-relaxed">
                喜歡《六境雲林》的互動地圖、即時公車與幸運堅果占卜嗎？歡迎隨喜請開發團隊喝杯咖啡，幫伺服器加點油！
              </p>
              <button
                type="button"
                onClick={() => setShowQr(true)}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#085A53] hover:bg-[#053F3A] py-2.5 text-xs font-black text-white shadow-sm transition cursor-pointer"
              >
                <QrCode className="h-4 w-4 text-[#FBBF24]" />
                顯示 TWQR 掃碼贊助
              </button>
            </div>
          )}

          <div className="rounded-xl bg-[#FEF5E6] border border-[#F2D29B] px-3.5 py-2.5 text-left text-[11px] font-semibold text-[#7A4704] flex items-start gap-2">
            <ShieldCheck className="h-4 w-4 text-[#D97706] shrink-0 mt-0.5" />
            <span>
              本贊助純屬自由心意支持開發維運；<strong>全服維持零課金</strong>，不影響任何任務、占卜或遊戲公平性。
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DCE5E3] bg-white py-2.5 text-xs font-extrabold text-[#4A5E5B] hover:border-[#085A53] transition cursor-pointer"
          >
            <HeartHandshake className="h-4 w-4 text-[#E79A2E]" />
            繼續探索六境雲林
          </button>
        </div>
      </div>
    </div>
  );
}
