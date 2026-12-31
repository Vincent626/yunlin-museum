import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { X, Coffee, QrCode, HeartHandshake, ShieldCheck, ExternalLink, Download } from 'lucide-react';

const JKO_TRANSFER_URL = 'https://service.jkopay.com/r/transfer?j=Transfer:901151163';

export default function SponsorModal({ onClose }) {
  const [mode, setMode] = useState('jko'); // 'jko' | 'twqr'
  const [jkoQrUrl, setJkoQrUrl] = useState('');

  useEffect(() => {
    QRCode.toDataURL(JKO_TRANSFER_URL, {
      width: 240,
      margin: 1,
      color: { dark: '#B33A2B', light: '#FFFFFF' }
    })
      .then((url) => setJkoQrUrl(url))
      .catch(() => {});
  }, []);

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
              <h3 className="font-bold text-base leading-tight">請雲林堅果研究院喝杯咖啡</h3>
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
          {/* Mode Tabs */}
          <div className="grid grid-cols-2 rounded-xl bg-[#EEF3F1] p-1 text-xs font-extrabold">
            <button
              type="button"
              onClick={() => setMode('jko')}
              className={`rounded-lg py-1.5 transition cursor-pointer ${
                mode === 'jko' ? 'bg-white text-[#B33A2B] shadow-xs' : 'text-[#5A6B69]'
              }`}
            >
              街口支付（一鍵開啟）
            </button>
            <button
              type="button"
              onClick={() => setMode('twqr')}
              className={`rounded-lg py-1.5 transition cursor-pointer ${
                mode === 'twqr' ? 'bg-white text-[#085A53] shadow-xs' : 'text-[#5A6B69]'
              }`}
            >
              台灣 Pay / 銀行 TWQR
            </button>
          </div>

          {mode === 'jko' ? (
            <div className="rounded-2xl bg-white border border-[#DCE5E3] p-4 shadow-xs space-y-3">
              <a
                href={JKO_TRANSFER_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#D92B2B] hover:brightness-95 py-3 text-sm font-black text-white shadow-sm transition"
              >
                <ExternalLink className="h-4 w-4" />
                手機一鍵開啟街口支付贊助
              </a>

              {jkoQrUrl && (
                <div className="pt-1">
                  <img
                    src={jkoQrUrl}
                    alt="街口支付收款 QR Code"
                    className="mx-auto w-44 h-44 object-contain rounded-xl border border-[#F0EAE0] p-1"
                  />
                  <p className="mt-1.5 text-[11px] font-bold text-[#5A6B69]">
                    電腦版可直接用街口 App 掃描（0 手續費）
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl bg-white border border-[#DCE5E3] p-4 shadow-xs space-y-2.5">
              <img
                src="/sponsor-twqr.jpg"
                alt="TWQR 掃碼贊助"
                className="mx-auto w-48 h-48 object-contain rounded-xl"
              />
              <div className="rounded-xl bg-[#F5F9F8] border border-[#DCE5E3] px-3 py-2 text-[11px] text-[#4A5E5B] text-left leading-relaxed">
                <strong>📱 手機版：</strong>長按儲存圖片 → 打開銀行 App／台灣 Pay → 選「從相簿讀取」即可（0 手續費）。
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
