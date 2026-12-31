import { useEffect, useMemo, useState } from 'react';
import {
  X,
  Sparkles,
  Download,
  Compass,
  RefreshCw,
  Share2,
  Copy,
  Image as ImageIcon
} from 'lucide-react';
import { NUT_FAMILY, REALMS } from '../data/yunlin';

const STORAGE_KEY = 'yunlin_lucky_nut_v1';
const VISITOR_KEY = 'yunlin_visitor_id_v1';

export function getOrCreateVisitorId() {
  try {
    const existing = localStorage.getItem(VISITOR_KEY);
    if (existing && /^[a-zA-Z0-9_-]{6,48}$/.test(existing)) return existing;
    const created = `yn_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
    localStorage.setItem(VISITOR_KEY, created);
    return created;
  } catch {
    return 'yn_guest';
  }
}

const NUT_FORTUNES = {
  peanut: [
    {
      level: '大吉',
      verse: '扎根沃土終成實，轉角糖廠遇甘甜。',
      yi: '散步虎尾糖廠、喝杯黑糖鮮奶',
      ji: '急著趕路、錯過巷弄老屋',
      luckyItem: '花生糖伴手禮',
      accent: '#B45309',
      bgTint: '#FEF3C7'
    },
    {
      level: '上吉',
      verse: '好事會發生在慢慢走的人身上，今日適合探訪平原故事。',
      yi: '逛雲林布袋戲館、寄張明信片',
      ji: '低頭滑手機、忘記抬頭看老屋',
      luckyItem: '綠色毛線圍巾',
      accent: '#15803D',
      bgTint: '#DCFCE7'
    }
  ],
  walnut: [
    {
      level: '大吉',
      verse: '雲霧散開見群山，靜心一壺古坑手沖最得靈感。',
      yi: '上華山喝咖啡、寫下三個新點子',
      ji: '熬夜滑手機、對決定猶豫太久',
      luckyItem: '手沖濾掛咖啡',
      accent: '#0F766E',
      bgTint: '#CCFBF1'
    },
    {
      level: '上吉',
      verse: '智慧藏在皺褶裡，今天適合跟老朋友深聊一場。',
      yi: '走草嶺步道、聽風吹過竹林',
      ji: '一個人悶著頭想太多',
      luckyItem: '木質小圓鏡',
      accent: '#0369A1',
      bgTint: '#E0F2FE'
    }
  ],
  cashew: [
    {
      level: '大吉',
      verse: '微笑彎成一道橋，過了西螺大橋遇見好人緣。',
      yi: '買瓶純釀醬油、對店家說聲謝謝',
      ji: '太客氣而不敢開口問路',
      luckyItem: '紅橋造型書籤',
      accent: '#BE123C',
      bgTint: '#FFE4E6'
    },
    {
      level: '上吉',
      verse: '濁水溪畔風正好，今天你的親和力是最佳通行證。',
      yi: '逛延平老街、拍張紅橋夕陽',
      ji: '把心事藏太深不說出口',
      luckyItem: '溫熱古早味豆花',
      accent: '#C2410C',
      bgTint: '#FFEDD5'
    }
  ],
  almond: [
    {
      level: '大吉',
      verse: '海風吹起無限活力，夕陽金色沙灘替你充飽電。',
      yi: '去三條崙吹海風、品嚐現烤鮮蚵',
      ji: '待在室內一整天不出門',
      luckyItem: '海風貝殼鑰匙圈',
      accent: '#0284C7',
      bgTint: '#E0F2FE'
    },
    {
      level: '上吉',
      verse: '水滴雖小能匯成海，今天小行動會帶來大突破。',
      yi: '騎單車追風、換上輕快歌單',
      ji: '害怕嘗試沒走過的新路線',
      luckyItem: '陽光色系帆布袋',
      accent: '#D97706',
      bgTint: '#FEF3C7'
    }
  ],
  pistachio: [
    {
      level: '大吉',
      verse: '心花開了殼自開，北港燈火點亮一整週的好心情。',
      yi: '到北港朝天宮祈福、賞花燈夜色',
      ji: '皺著眉頭抱怨生活中的小事',
      luckyItem: '平安小燈籠吊飾',
      accent: '#B91C1C',
      bgTint: '#FEE2E2'
    },
    {
      level: '上吉',
      verse: '笑聲是最靈驗的籤詩，分享快樂會加倍回到身上。',
      yi: '分送傳統大餅、在繪馬牆許願',
      ji: '忘記誇獎今天很努力的自己',
      luckyItem: '開心果綠襪子',
      accent: '#15803D',
      bgTint: '#DCFCE7'
    }
  ],
  chestnut: [
    {
      level: '大吉',
      verse: '老屋簷下暖意濃，一杯熱茶足以安放所有忙碌。',
      yi: '走進太平老街與行啟館慢慢看展',
      ji: '吃飯太快、說話太急躁',
      luckyItem: '暖呼呼栗子點心',
      accent: '#92400E',
      bgTint: '#FEF3C7'
    },
    {
      level: '上吉',
      verse: '溫暖的人總會被土地溫柔接住，今天適合收集城市禮物。',
      yi: '買份古早味甜點、對家人道晚安',
      ji: '把行程排太滿喘不過氣',
      luckyItem: '木紋筆記本',
      accent: '#047857',
      bgTint: '#D1FAE5'
    }
  ]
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

export default function LuckyNutModal({ onClose, onOpenRealm, onToast, helpedInviter = false }) {
  const [draw, setDraw] = useState(() => loadOrCreateTodayDraw());
  const [generating, setGenerating] = useState(false);
  const [cardDataUrl, setCardDataUrl] = useState('');
  const [friendCount, setFriendCount] = useState(0);
  const [friendBonus, setFriendBonus] = useState(0);
  const visitorId = useMemo(() => getOrCreateVisitorId(), []);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  useEffect(() => {
    let active = true;
    fetch(`/api/lucky-invite?inviterId=${encodeURIComponent(visitorId)}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data?.ok) return;
        const cnt = Number(data.count || 0);
        const bonus = Number(data.bonusDraws || 0);
        setFriendCount(cnt);
        setFriendBonus(bonus);
        if (cnt > 0 && cnt > Number(draw.seenFriendCount || 0)) {
          onToast?.(`🎉 已有 ${cnt} 位好友點擊你的連結幫忙集氣，獲得 +${bonus} 次重抽！`);
          setDraw((prev) => {
            const updated = { ...prev, seenFriendCount: cnt };
            try {
              localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
            } catch {
              // ignore
            }
            return updated;
          });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [visitorId]);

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

  const inviteUrl = `https://yunlin-museum.pages.dev/?invite=${encodeURIComponent(visitorId)}`;
  const shareText = `我在《六境雲林》抽到今日幸運堅果【${nut.name}・${fortune.level}】：「${fortune.verse}」\n今日宜：${fortune.yi}\n點進連結幫我集氣＋1抽，你也能免費抽一張 👉 ${inviteUrl} #六境雲林 #雲林堅果證`;

  const maxDraws = 1 + (draw.shareBonus ? 1 : 0) + friendBonus;
  const drawsUsed = Number(draw.drawsUsed || 1);
  const remainingDraws = Math.max(0, maxDraws - drawsUsed);

  const unlockShareBonus = () => {
    if (draw.shareBonus) return;
    setDraw((prev) => {
      const updated = { ...prev, shareBonus: true, drawsUsed: prev.drawsUsed || 1 };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
    onToast?.('🎉 感謝分享！已為你解鎖今日加碼 +1 次重抽');
  };

  const handleRedraw = () => {
    if (remainingDraws <= 0) {
      if (!draw.shareBonus) {
        onToast?.('請先點下方「分享」即可解鎖 +1 次重抽，或邀請好友點連結集氣！');
      } else if (friendBonus < 3) {
        onToast?.('今日免費與分享次數已用完！把連結傳給好友點擊可再拿集氣重抽（最多 +3 次）');
      } else {
        onToast?.('今日所有抽獎與集氣次數已達上限，明天 00:00 再來試手氣！');
      }
      return;
    }
    const picked = pickRandomDraw(nut.id);
    const next = {
      ...draw,
      ...picked,
      drawsUsed: drawsUsed + 1
    };
    setDraw(next);
    setCardDataUrl('');
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const buildShareCardDataUrl = async () => {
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

    return canvas.toDataURL('image/png');
  };

  const handleOpenCardPreview = async () => {
    if (generating) return;
    setGenerating(true);
    try {
      const url = cardDataUrl || (await buildShareCardDataUrl());
      setCardDataUrl(url);
    } catch {
      onToast?.('產生圖卡失敗，請再試一次');
    } finally {
      setGenerating(false);
    }
  };

  const handleDirectDownload = () => {
    if (!cardDataUrl) return;
    try {
      const link = document.createElement('a');
      link.href = cardDataUrl;
      link.download = `yunlin-lucky-nut-${draw.date}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      onToast?.('已嘗試下載分享圖卡！若手機沒反應可直接長按上方圖片儲存');
    } catch {
      onToast?.('請直接長按上方圖片即可儲存！');
    }
  };

  const handleNativeShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: `今日雲林幸運堅果｜${nut.name}（${fortune.level}）`,
          text: shareText,
          url: 'https://yunlin-museum.pages.dev/'
        });
        return;
      }
    } catch {
      // user cancelled or unsupported
    }
    try {
      await navigator.clipboard.writeText(shareText);
      onToast?.('已複製占卜文案與連結，可直接貼到社群分享！');
    } catch {
      onToast?.('請使用下方 LINE 或 Threads 按鈕分享');
    }
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      onToast?.('已複製占卜文案與連結！');
    } catch {
      onToast?.('無法自動複製，請截圖或點 LINE／Threads 分享');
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
        <div className="flex items-center justify-between px-5 py-3.5 bg-gradient-to-r from-[#0F4C3A] to-[#1D6B53] text-white">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="w-5 h-5 text-amber-300 shrink-0" />
            <div className="min-w-0">
              <h3 className="font-bold text-base leading-tight truncate">今日雲林幸運堅果占卜</h3>
              <p className="text-[11px] text-emerald-100/85 truncate">
                {draw.date} · 每日一籤，為你的雲林小旅行指路
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 shrink-0 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition cursor-pointer"
            aria-label="關閉占卜視窗"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-4">
          {helpedInviter && (
            <div className="rounded-2xl bg-gradient-to-r from-emerald-50 to-amber-50 border border-emerald-200 px-4 py-2.5 text-xs font-extrabold text-[#0F4C3A] text-center">
              🎁 你已成功幫好友集氣 +1 抽！現在也來看看你的今日雲林幸運堅果
            </div>
          )}
          {cardDataUrl ? (
            /* Card Preview Mode (WebView-safe long-press to save) */
            <div className="space-y-3 text-center">
              <div className="rounded-2xl bg-[#EEF3F1] border border-[#D8CEB8] p-3">
                <p className="text-xs font-extrabold text-[#0F4C3A] mb-2">
                  📱 手機版請直接「長按圖片」儲存或轉傳 LINE／IG
                </p>
                <img
                  src={cardDataUrl}
                  alt="今日雲林幸運堅果分享卡"
                  className="mx-auto max-h-[52vh] w-auto rounded-xl shadow-md border border-white"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setCardDataUrl('')}
                  className="px-4 py-2.5 rounded-xl bg-white border border-[#D8CEB8] text-xs font-bold text-[#4A4031] hover:bg-[#F3EFE4] transition cursor-pointer"
                >
                  返回籤詩
                </button>
                <button
                  type="button"
                  onClick={handleDirectDownload}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-black shadow-sm transition cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  電腦下載 PNG
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Character Hero (Centered cleanly inside aura circle) */}
              <div className="flex flex-col items-center text-center">
                <div
                  className="relative w-32 h-32 rounded-full flex items-center justify-center shadow-inner border border-white/80"
                  style={{ backgroundColor: fortune.bgTint }}
                >
                  <img
                    src={nut.img}
                    alt={nut.name}
                    className="w-26 h-26 object-contain drop-shadow-md"
                  />
                  <span
                    className="absolute -bottom-2.5 px-3 py-0.5 rounded-full text-xs font-bold text-white shadow-sm"
                    style={{ backgroundColor: fortune.accent }}
                  >
                    {fortune.level}
                  </span>
                </div>

                <div className="mt-4 flex flex-col items-center gap-1.5">
                  <h4 className="text-2xl font-black text-[#1C2B22] tracking-tight">{nut.name}</h4>
                  <span className="text-xs font-bold px-3 py-0.5 rounded-full bg-[#EFE9D8] text-[#6B5B3E]">
                    象徵：{nut.trait}
                  </span>
                </div>
              </div>

              {/* Verse */}
              <div className="rounded-2xl bg-white border border-[#E5DEC9] px-4 py-3.5 text-center shadow-xs">
                <p className="text-sm sm:text-base font-bold text-[#2D3A33] leading-relaxed text-balance">
                  「{fortune.verse}」
                </p>
              </div>

              {/* Yi & Ji */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 flex flex-col justify-center">
                  <span className="self-start text-[11px] font-extrabold text-emerald-800 bg-emerald-200/75 px-2.5 py-0.5 rounded-full mb-1.5">
                    今日宜
                  </span>
                  <p className="text-emerald-950 font-bold text-[13px] leading-snug">{fortune.yi}</p>
                </div>
                <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 flex flex-col justify-center">
                  <span className="self-start text-[11px] font-extrabold text-rose-800 bg-rose-200/75 px-2.5 py-0.5 rounded-full mb-1.5">
                    今日忌
                  </span>
                  <p className="text-rose-950 font-bold text-[13px] leading-snug">{fortune.ji}</p>
                </div>
              </div>

              {/* Lucky Item & Recommended Realm */}
              <div className="rounded-2xl bg-[#F5F0E3] border border-[#E2D8C0] px-4 py-2.5 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-[#4A4031]">
                <div className="truncate">
                  🎁 幸運小物：<strong className="text-[#1C2B22]">{fortune.luckyItem}</strong>
                </div>
                <div className="sm:text-right truncate">
                  🧭 推薦之境：
                  <strong className="text-[#0F4C3A]">
                    {realm.name}（{realm.subtitle}）
                  </strong>
                </div>
              </div>

              {/* Primary Actions */}
              <div className="flex flex-col sm:flex-row gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenRealm?.(nut.realmId);
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F4C3A] hover:bg-[#0B3A2C] text-white font-bold text-sm shadow-sm transition cursor-pointer"
                >
                  <Compass className="w-4 h-4" />
                  前往 {realm.name} 探索
                </button>

                <button
                  type="button"
                  onClick={() => {
                    handleOpenCardPreview();
                    unlockShareBonus();
                  }}
                  disabled={generating}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-white font-bold text-sm shadow-sm transition cursor-pointer"
                >
                  <ImageIcon className="w-4 h-4" />
                  {generating ? '製作中...' : '產生分享圖卡'}
                </button>

                <button
                  type="button"
                  onClick={handleRedraw}
                  className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-sm transition cursor-pointer ${
                    remainingDraws > 0
                      ? 'bg-white hover:bg-[#F3EFE4] border-[#D8CEB8] text-[#4A4031] font-semibold'
                      : 'bg-[#F5F2EB] border-[#E2D8C0] text-[#8B7D65] font-semibold'
                  }`}
                  title={remainingDraws > 0 ? `還可重抽 ${remainingDraws} 次` : '分享或邀請好友解鎖重抽'}
                >
                  <RefreshCw className="w-4 h-4" />
                  {remainingDraws > 0 ? `再抽 (${remainingDraws})` : '已用完'}
                </button>
              </div>

              {/* Draw Quota & Friend Invite Feedback Strip */}
              <div className="rounded-xl bg-[#F8F4EA] border border-[#E5DEC9] px-3.5 py-2 flex flex-wrap items-center justify-between gap-1.5 text-[11px] text-[#5C4E38]">
                <span className="font-bold">
                  🎟️ 今日剩餘重抽：<strong className="text-[#0F4C3A]">{remainingDraws} 次</strong>
                </span>
                <span>
                  分享首抽 {draw.shareBonus ? '✅ +1' : '⬜ +1'} ・ 好友點擊集氣{' '}
                  <strong className="text-[#B45309]">{Math.min(3, friendCount)}/3 位</strong>
                </span>
              </div>

              {/* Zero-Blob Social Share Strip (LINE / Threads / Copy / Native Share) */}
              <div className="pt-2 border-t border-[#EAE2CE] flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-[#6B5B3E]">
                  邀請好友點連結集氣（+1 抽）：
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <a
                    href={`https://line.me/R/msg/text/?${encodeURIComponent(shareText)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={unlockShareBonus}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#06C755] hover:brightness-95 px-2.5 py-1 text-[11px] font-black text-white transition"
                  >
                    LINE
                  </a>
                  <a
                    href={`https://www.threads.net/intent/post?text=${encodeURIComponent(shareText)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={unlockShareBonus}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#16201F] hover:opacity-90 px-2.5 py-1 text-[11px] font-black text-white transition"
                  >
                    Threads
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      handleCopyText();
                      unlockShareBonus();
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-white border border-[#D8CEB8] hover:bg-[#F3EFE4] px-2.5 py-1 text-[11px] font-bold text-[#4A4031] transition cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                    複製邀請連結
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleNativeShare();
                      unlockShareBonus();
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-white border border-[#D8CEB8] hover:bg-[#F3EFE4] px-2.5 py-1 text-[11px] font-bold text-[#4A4031] transition cursor-pointer"
                  >
                    <Share2 className="w-3 h-3" />
                    更多
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
