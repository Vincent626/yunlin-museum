import { useEffect, useMemo, useState } from 'react';
import { X, Sparkles, Download, Compass, RefreshCw } from 'lucide-react';
import { NUT_FAMILY, REALMS } from '../data/yunlin';

const STORAGE_KEY = 'yunlin_lucky_nut_v1';

const NUT_FORTUNES = {
  peanut: [
    {
      level: '大吉',
      verse: '扎根沃土終成實，轉角糖廠遇甘甜。',
      yi: '散步虎尾糖廠、喝杯黑糖珍珠鮮奶',
      ji: '急著趕路、錯過巷弄老屋',
      luckyItem: '花生糖伴手禮',
      accent: '#B45309',
      bgTint: '#FEF3C7',
    },
    {
      level: '上吉',
      verse: '好事會發生在慢慢走的人身上，今日適合探訪平原故事。',
      yi: '逛雲林布袋戲館、寄一張明信片',
      ji: '看手機忘記抬頭看老建築',
      luckyItem: '綠色毛線圍巾',
      accent: '#15803D',
      bgTint: '#DCFCE7',
    },
  ],
  walnut: [
    {
      level: '大吉',
      verse: '雲霧散開見群山，靜心一壺古坑手沖最得靈感。',
      yi: '上華山喝單品咖啡、寫下三個新點子',
      ji: '熬夜滑手機、猶豫太久',
      luckyItem: '手沖濾掛咖啡',
      accent: '#0F766E',
      bgTint: '#CCFBF1',
    },
    {
      level: '上吉',
      verse: '智慧藏在皺褶裡，今天適合跟老朋友深聊一場。',
      yi: '走草嶺步道、聽聽風吹過竹林的聲音',
      ji: '一個人悶著頭想太多',
      luckyItem: '木質小圓鏡',
      accent: '#0369A1',
      bgTint: '#E0F2FE',
    },
  ],
  cashew: [
    {
      level: '大吉',
      verse: '微笑彎成一道橋，過了西螺大橋遇見好人緣。',
      yi: '買瓶手工純釀醬油、跟店家說聲謝謝',
      ji: '太客氣不敢開口問路',
      luckyItem: '紅橋造型書籤',
      accent: '#BE123C',
      bgTint: '#FFE4E6',
    },
    {
      level: '上吉',
      verse: '濁水溪畔風正好，今天你的親和力是最佳通行證。',
      yi: '逛延平老街、拍一張紅橋夕陽',
      ji: '把心事藏太深',
      luckyItem: '溫熱古早味豆花',
      accent: '#C2410C',
      bgTint: '#FFEDD5',
    },
  ],
  almond: [
    {
      level: '大吉',
      verse: '海風吹起無限活力，夕陽金色沙灘替你充飽電。',
      yi: '去三條崙吹海風、吃一盤現烤烏魚子或鮮蚵',
      ji: '待在室內一整天不出門',
      luckyItem: '海風貝殼鑰匙圈',
      accent: '#0284C7',
      bgTint: '#E0F2FE',
    },
    {
      level: '上吉',
      verse: '水滴雖小能匯成海，今天小行動會帶來大突破。',
      yi: '騎單車追風、換上一首輕快的歌單',
      ji: '害怕嘗試新路線',
      luckyItem: '陽光色系帆布袋',
      accent: '#D97706',
      bgTint: '#FEF3C7',
    },
  ],
  pistachio: [
    {
      level: '大吉',
      verse: '心花開了殼自開，北港燈火點亮一整週的好心情。',
      yi: '到北港朝天宮祈福、品嚐麻油麵線配花燈夜色',
      ji: '皺著眉頭算帳或抱怨小事',
      luckyItem: '平安小燈籠吊飾',
      accent: '#B91C1C',
      bgTint: '#FEE2E2',
    },
    {
      level: '上吉',
      verse: '笑聲是最靈驗的籤詩，分享快樂會加倍回到身上。',
      yi: '買塊傳統大餅分送朋友、在繪馬牆掛上心願',
      ji: '忘記誇獎今天很努力的自己',
      luckyItem: '開心果綠襪子',
      accent: '#15803D',
      bgTint: '#DCFCE7',
    },
  ],
  chestnut: [
    {
      level: '大吉',
      verse: '老屋簷下暖意濃，一杯熱茶足以安放所有忙碌。',
      yi: '走進斗六太平老街與行啟紀念館、慢慢翻一本書',
      ji: '吃太快、說話太急',
      luckyItem: '暖呼呼栗子點心',
      accent: '#92400E',
      bgTint: '#FEF3C7',
    },
    {
      level: '上吉',
      verse: '溫暖的人總會被土地溫柔接住，今天適合收集城市禮物。',
      yi: '在老街角買份古早味甜點、對家人說句晚安',
      ji: '把行程排太滿',
      luckyItem: '木紋筆記本',
      accent: '#047857',
      bgTint: '#D1FAE5',
    },
  ],
};

function getTodayString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function pickRandomDraw(excludeNutId = null) {
  const candidates = excludeNutId
    ? NUT_FAMILY.filter((n) => n.id !== excludeNutId)
    : NUT_FAMILY;
  const nut = candidates[Math.floor(Math.random() * candidates.length)] || NUT_FAMILY[0];
  const pool = NUT_FORTUNES[nut.id] || NUT_FORTUNES.peanut;
  const fortuneIdx = Math.floor(Math.random() * pool.length);
  return { date: getTodayString(), nutId: nut.id, fortuneIdx };
}

export function getTodayLuckySummary() {
  const today = getTodayString();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.date === today && parsed?.nutId && NUT_FORTUNES[parsed.nutId]) {
        const nut = NUT_FAMILY.find((n) => n.id === parsed.nutId) || NUT_FAMILY[0];
        const pool = NUT_FORTUNES[nut.id] || NUT_FORTUNES.peanut;
        const fortune = pool[(parsed.fortuneIdx || 0) % pool.length] || pool[0];
        return { drawn: true, nut, level: fortune.level };
      }
    }
  } catch {
    // ignore storage errors
  }
  return { drawn: false, nut: null, level: null };
}

function loadOrCreateTodayDraw() {
  const today = getTodayString();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.date === today && parsed?.nutId && NUT_FORTUNES[parsed.nutId]) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  const fresh = pickRandomDraw();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  } catch {
    // ignore storage errors
  }
  return fresh;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const chars = Array.from(text);
  const lines = [];
  let line = '';
  for (const ch of chars) {
    const test = line + ch;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = ch;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export default function LuckyNutModal({ onClose, onOpenRealm, onToast }) {
  const [draw, setDraw] = useState(() => loadOrCreateTodayDraw());
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const nut = useMemo(
    () => NUT_FAMILY.find((n) => n.id === draw.nutId) || NUT_FAMILY[0],
    [draw.nutId]
  );

  const fortune = useMemo(() => {
    const pool = NUT_FORTUNES[nut.id] || NUT_FORTUNES.peanut;
    return pool[draw.fortuneIdx % pool.length] || pool[0];
  }, [nut.id, draw.fortuneIdx]);

  const realm = useMemo(
    () => REALMS.find((r) => r.id === nut.realmId) || REALMS[0],
    [nut.realmId]
  );

  const handleRedraw = () => {
    const next = pickRandomDraw(nut.id);
    setDraw(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const handleDownloadCard = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 900;
      canvas.height = 1200;
      const ctx = canvas.getContext('2d');

      // Warm museum paper gradient background
      const grad = ctx.createLinearGradient(0, 0, 900, 1200);
      grad.addColorStop(0, '#FFFDF7');
      grad.addColorStop(0.55, '#F6F3E8');
      grad.addColorStop(1, '#E8F2EC');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 900, 1200);

      // Decorative double frame
      ctx.strokeStyle = '#C9B99B';
      ctx.lineWidth = 3;
      drawRoundedRect(ctx, 36, 36, 828, 1128, 36);
      ctx.stroke();

      ctx.strokeStyle = '#0F4C3A';
      ctx.globalAlpha = 0.16;
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, 50, 50, 800, 1100, 28);
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Top badge
      ctx.fillStyle = '#0F4C3A';
      drawRoundedRect(ctx, 250, 84, 400, 48, 24);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 22px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`雲林文化行旅 · ${draw.date}`, 450, 116);

      // Title
      ctx.fillStyle = '#1C2B22';
      ctx.font = 'bold 42px "Noto Serif TC", "Noto Sans TC", serif';
      ctx.fillText('今日雲林幸運堅果籤', 450, 190);

      // Soft aura circle behind nut
      ctx.fillStyle = fortune.bgTint;
      ctx.beginPath();
      ctx.arc(450, 395, 168, 0, Math.PI * 2);
      ctx.fill();

      // Load and draw nut image
      await new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          ctx.drawImage(img, 290, 235, 320, 320);
          resolve();
        };
        img.onerror = () => resolve();
        img.src = nut.img;
      });

      // Fortune level pill
      ctx.fillStyle = fortune.accent;
      drawRoundedRect(ctx, 375, 578, 150, 48, 24);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 26px "Noto Sans TC", sans-serif';
      ctx.fillText(`運勢 · ${fortune.level}`, 450, 611);

      // Nut name & trait
      ctx.fillStyle = '#1C2B22';
      ctx.font = 'bold 38px "Noto Sans TC", sans-serif';
      ctx.fillText(`${nut.name}（${nut.trait}）`, 450, 678);

      // Verse card
      ctx.fillStyle = '#FFFFFF';
      drawRoundedRect(ctx, 90, 712, 720, 128, 24);
      ctx.fill();
      ctx.strokeStyle = '#E5DEC9';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#2D3A33';
      ctx.font = 'bold 28px "Noto Serif TC", "Noto Sans TC", serif';
      const verseLines = wrapText(ctx, `「${fortune.verse}」`, 640);
      verseLines.slice(0, 2).forEach((line, idx) => {
        ctx.fillText(line, 450, 768 + idx * 42);
      });

      // Yi / Ji boxes
      ctx.textAlign = 'left';
      ctx.fillStyle = '#ECFDF5';
      drawRoundedRect(ctx, 90, 868, 720, 76, 18);
      ctx.fill();
      ctx.fillStyle = '#065F46';
      ctx.font = 'bold 24px "Noto Sans TC", sans-serif';
      ctx.fillText(`宜｜${fortune.yi}`, 120, 915);

      ctx.fillStyle = '#FFF1F2';
      drawRoundedRect(ctx, 90, 960, 720, 76, 18);
      ctx.fill();
      ctx.fillStyle = '#9F1239';
      ctx.font = 'bold 24px "Noto Sans TC", sans-serif';
      ctx.fillText(`忌｜${fortune.ji}`, 120, 1007);

      // Footer recommendation
      ctx.textAlign = 'center';
      ctx.fillStyle = '#5C6B63';
      ctx.font = '22px "Noto Sans TC", sans-serif';
      ctx.fillText(
        `推薦路線：${realm.name}（${realm.subtitle}） · 幸運小物：${fortune.luckyItem}`,
        450,
        1088
      );
      ctx.fillStyle = '#0F4C3A';
      ctx.font = 'bold 20px "Noto Sans TC", sans-serif';
      ctx.fillText('yunlin-museum.pages.dev · 雲林縣 20 鄉鎮無圍牆美術館', 450, 1130);

      const url = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = url;
      link.download = `yunlin-lucky-nut-${draw.date}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      onToast?.('已下載今日幸運堅果分享卡！');
    } catch {
      onToast?.('產生分享卡失敗，請再試一次');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="今日雲林幸運堅果占卜"
    >
      <div
        className="relative w-full max-w-lg rounded-3xl bg-[#FDFBF5] border border-[#E5DEC9] shadow-2xl overflow-hidden max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-[#0F4C3A] to-[#1D6B53] text-white">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-300" />
            <div>
              <h3 className="font-bold text-base leading-tight">今日雲林幸運堅果占卜</h3>
              <p className="text-[11px] text-emerald-100/85">
                {draw.date} · 每日一籤，為你的雲林小旅行指路
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition"
            aria-label="關閉占卜視窗"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Character Hero */}
          <div className="flex flex-col items-center text-center">
            <div
              className="relative w-36 h-36 rounded-full flex items-center justify-center shadow-inner border border-white/80"
              style={{ backgroundColor: fortune.bgTint }}
            >
              <img
                src={nut.img}
                alt={nut.name}
                className="w-28 h-28 object-contain drop-shadow-md animate-bounce"
                style={{ animationDuration: '3.2s' }}
              />
              <span
                className="absolute -bottom-2 px-3 py-0.5 rounded-full text-xs font-bold text-white shadow-sm"
                style={{ backgroundColor: fortune.accent }}
              >
                {fortune.level}
              </span>
            </div>

            <div className="mt-4">
              <h4 className="text-2xl font-extrabold text-[#1C2B22]">
                {nut.name}
                <span className="ml-2 text-sm font-semibold px-2.5 py-0.5 rounded-full bg-[#EFE9D8] text-[#6B5B3E]">
                  象徵：{nut.trait}
                </span>
              </h4>
            </div>
          </div>

          {/* Verse */}
          <div className="rounded-2xl bg-white border border-[#E5DEC9] px-5 py-4 text-center shadow-sm">
            <p className="text-base font-bold text-[#2D3A33] leading-relaxed">
              「{fortune.verse}」
            </p>
          </div>

          {/* Yi & Ji */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3">
              <span className="inline-block text-xs font-extrabold text-emerald-800 bg-emerald-200/70 px-2 py-0.5 rounded-full mb-1">
                今日宜
              </span>
              <p className="text-emerald-950 font-medium leading-snug">{fortune.yi}</p>
            </div>
            <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3">
              <span className="inline-block text-xs font-extrabold text-rose-800 bg-rose-200/70 px-2 py-0.5 rounded-full mb-1">
                今日忌
              </span>
              <p className="text-rose-950 font-medium leading-snug">{fortune.ji}</p>
            </div>
          </div>

          {/* Lucky Item & Recommended Realm */}
          <div className="rounded-2xl bg-[#F5F0E3] border border-[#E2D8C0] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#4A4031]">
            <span>
              🎁 幸運小物：<strong className="text-[#1C2B22]">{fortune.luckyItem}</strong>
            </span>
            <span>
              🧭 推薦之境：
              <strong className="text-[#0F4C3A]">
                {realm.name}（{realm.subtitle}）
              </strong>
            </span>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenRealm?.(nut.realmId);
              }}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#0F4C3A] hover:bg-[#0B3A2C] text-white font-bold text-sm shadow-sm transition"
            >
              <Compass className="w-4 h-4" />
              前往 {realm.name} 探索
            </button>

            <button
              type="button"
              onClick={handleDownloadCard}
              disabled={downloading}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-white font-bold text-sm shadow-sm transition"
            >
              <Download className="w-4 h-4" />
              {downloading ? '製作中...' : '下載分享卡'}
            </button>

            <button
              type="button"
              onClick={handleRedraw}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-3 rounded-xl bg-white hover:bg-[#F3EFE4] border border-[#D8CEB8] text-[#4A4031] font-semibold text-sm transition"
              title="再抽一次"
            >
              <RefreshCw className="w-4 h-4" />
              再抽
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
