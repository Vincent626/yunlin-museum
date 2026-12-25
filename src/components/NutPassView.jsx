import { useEffect, useRef, useState } from 'react';
import {
  BadgeCheck,
  User,
  MapPin,
  Award,
  Palette,
  Camera,
  Shield,
  Zap,
  Download,
  Shuffle,
  Trash2,
  Star
} from 'lucide-react';
import { REALMS, TOWNS_20 } from '../data/yunlin';

const MOTTOS = [
  '中央高度 × 國際視野 × 在地人才 × 新世代戰力',
  '六境雲林，選一境走進去・一起拚拚拚',
  '慢步濁水溪畔，把山海平原的風景收進口袋',
  '從太平老街到成龍濕地，每一步都算數'
];

function roundRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export default function NutPassView({ card, realmsDone, onSaveCard, onToast }) {
  const cvRef = useRef(null);
  const [name, setName] = useState(card?.name || '');
  const [town, setTown] = useState(card?.town || '斗六市');
  const [role, setRole] = useState(card?.role || '新世代戰力');
  const [theme, setTheme] = useState(card?.theme || 'green');
  const [motto, setMotto] = useState(card?.motto || MOTTOS[0]);
  const [serial, setSerial] = useState(card?.serial || String(Math.floor(1000 + Math.random() * 9000)));
  const [photoImg, setPhotoImg] = useState(null);
  const [logoImg, setLogoImg] = useState(null);

  const stars = Object.keys(realmsDone).length;
  const tierName = stars >= 6 ? '榮譽金框・新雲林領航員' : stars >= 3 ? '山海銀框・六境探索者' : '新芽銅框・初行旅人';

  useEffect(() => {
    let active = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (active) setLogoImg(img);
    };
    img.src = `/new-yunlin.jpg?v=2`;
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const cv = cvRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const W = 1200, H = 780, DARK = 580;
    const primary = theme === 'green' ? '#085A53' : '#E79A2E';
    const accent = theme === 'green' ? '#E79A2E' : '#085A53';
    const ink = '#16201F';
    const tierBorder = stars >= 6 ? '#FFD23F' : stars >= 3 ? '#DCE5E3' : '#E79A2E';

    ctx.fillStyle = primary;
    ctx.fillRect(0, 0, W, DARK);

    ctx.strokeStyle = tierBorder;
    ctx.lineWidth = 12;
    ctx.strokeRect(6, 6, W - 12, H - 12);

    ctx.fillStyle = theme === 'green' ? '#E79A2E' : '#16201F';
    ctx.font = '800 22px "Noto Sans TC", sans-serif';
    ctx.fillText('SIX REALMS OF YUNLIN・雲林堅果證', 54, 72);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 58px "Noto Sans TC", sans-serif';
    ctx.fillText('六境雲林行動展', 54, 142);

    ctx.fillStyle = '#FFFFFF';
    roundRectPath(ctx, 54, 174, 660, 96, 18);
    ctx.fill();

    REALMS.forEach((r, idx) => {
      const cx = 112 + idx * 102;
      const cy = 222;
      const lit = Boolean(realmsDone[r.id]);
      ctx.fillStyle = lit ? '#E79A2E' : '#EDF3F1';
      ctx.beginPath();
      ctx.arc(cx, cy, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = lit ? '#FFFFFF' : '#5A6B69';
      ctx.font = '900 22px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(r.char, cx, cy + 8);
    });
    ctx.textAlign = 'left';

    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    roundRectPath(ctx, 54, 304, 660, 88, 16);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 24px "Noto Sans TC", sans-serif';
    ctx.fillText(motto, 78, 356);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 22px "Noto Sans TC", sans-serif';
    ctx.fillText(`等級：${tierName}  ｜  NO.${serial}`, 54, 456);

    const px = 796, py = 72, pw = 340, ph = 396;
    ctx.fillStyle = '#FFFFFF';
    roundRectPath(ctx, px, py, pw, ph, 22);
    ctx.fill();

    if (photoImg) {
      ctx.save();
      roundRectPath(ctx, px + 10, py + 10, pw - 20, ph - 20, 16);
      ctx.clip();
      const sc = Math.max((pw - 20) / photoImg.width, (ph - 20) / photoImg.height);
      const dw = photoImg.width * sc;
      const dh = photoImg.height * sc;
      ctx.drawImage(photoImg, px + (pw - dw) / 2, py + (ph - dh) / 2, dw, dh);
      ctx.restore();
    } else if (logoImg && logoImg.complete && logoImg.naturalWidth > 0) {
      ctx.save();
      roundRectPath(ctx, px + 10, py + 10, pw - 20, ph - 20, 16);
      ctx.clip();
      const sc = Math.min((pw - 32) / logoImg.width, 260 / logoImg.height);
      const dw = logoImg.width * sc;
      const dh = logoImg.height * sc;
      ctx.drawImage(logoImg, px + (pw - dw) / 2, py + 36, dw, dh);
      ctx.restore();
      ctx.fillStyle = ink;
      ctx.font = '900 24px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${stars} / 6 境達成`, px + pw / 2, py + 348);
      ctx.textAlign = 'left';
    } else {
      // Fallback vector shield while image loads
      ctx.fillStyle = '#085A53';
      roundRectPath(ctx, px + 70, py + 60, 200, 190, 20);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 32px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('新雲林', px + pw / 2, py + 145);
      ctx.fillStyle = '#E79A2E';
      ctx.font = '900 24px "Noto Sans TC", sans-serif';
      ctx.fillText('拚拚拚', px + pw / 2, py + 195);
      ctx.fillStyle = ink;
      ctx.fillText(`${stars} / 6 境達成`, px + pw / 2, py + 348);
      ctx.textAlign = 'left';
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(12, DARK, W - 24, H - DARK - 12);
    ctx.fillStyle = accent;
    ctx.fillRect(12, DARK, W - 24, 6);

    const today = new Date().toLocaleDateString('zh-TW', { year: 'numeric', month: '2-digit', day: '2-digit' });
    const cols = [
      { x: 54, label: '持證人姓名', val: name.trim() || '雲林旅人' },
      { x: 370, label: '代表鄉鎮分會', val: town },
      { x: 670, label: '探索身分', val: role },
      { x: 960, label: '發證日期', val: today }
    ];
    cols.forEach((c, idx) => {
      if (idx > 0) {
        ctx.fillStyle = '#E0E8E6';
        ctx.fillRect(c.x - 24, DARK + 42, 2, 110);
      }
      ctx.fillStyle = '#5A6B69';
      ctx.font = '700 20px "Noto Sans TC", sans-serif';
      ctx.fillText(c.label, c.x, DARK + 68);
      ctx.fillStyle = ink;
      ctx.font = '900 36px "Noto Sans TC", sans-serif';
      ctx.fillText(c.val, c.x, DARK + 126);
    });
  }, [name, town, role, theme, motto, serial, photoImg, logoImg, realmsDone, stars, tierName]);

  function handleSaveAndDownload() {
    const cleanName = name.trim() || '雲林旅人';
    const saved = onSaveCard({ name: cleanName, town, role, theme, motto, serial });
    setSerial(saved.serial);
    const ext = photoImg ? 'jpg' : 'png';
    const mime = photoImg ? 'image/jpeg' : 'image/png';
    cvRef.current.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `雲林堅果證-${cleanName}.${ext}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
      onToast('雲林堅果證已儲存並開始下載！');
    }, mime, 0.92);
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-7 grid grid-cols-1 lg:grid-cols-[360px_minmax(0,1fr)] gap-6 items-start">
      <section className="rounded-3xl bg-white p-6 border border-[#E0E8E6] shadow-sm space-y-4">
        <div>
          <h1 className="inline-flex items-center gap-2 text-xl font-black text-[#16201F]">
            <BadgeCheck className="h-6 w-6 text-[#085A53]" /> 雲林堅果證產生器
          </h1>
          <p className="text-xs font-semibold text-[#5A6B69] mt-1">
            免註冊、不上傳。每完成一境任務，堅果證自動亮一星並升級框線！
          </p>
        </div>

        <div>
          <label className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#16201F] mb-1">
            <User className="h-3.5 w-3.5 text-[#085A53]" /> 持證人姓名 / 暱稱
          </label>
          <input
            type="text"
            maxLength={12}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="例如：雲林小農、王小明"
            className="w-full rounded-xl border border-[#DCE5E3] px-3 py-2 text-sm font-semibold focus:border-[#085A53] focus:outline-none"
          />
        </div>

        <div>
          <label className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#16201F] mb-1">
            <MapPin className="h-3.5 w-3.5 text-[#085A53]" /> 代表鄉鎮市分會
          </label>
          <select
            value={town}
            onChange={(e) => setTown(e.target.value)}
            className="w-full rounded-xl border border-[#DCE5E3] px-3 py-2 text-sm font-semibold focus:border-[#085A53] focus:outline-none"
          >
            {TOWNS_20.map((t) => (
              <option key={t.id} value={t.name}>{t.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#16201F] mb-1">
            <Award className="h-3.5 w-3.5 text-[#085A53]" /> 探索身分稱號
          </label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full rounded-xl border border-[#DCE5E3] px-3 py-2 text-sm font-semibold focus:border-[#085A53] focus:outline-none"
          >
            {['新世代戰力', '六境山海旅人', '在地帶路人', '稻穗守護者', '媽祖香路行者', '海口吃貨團'].map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#16201F] mb-1.5">
            <Palette className="h-3.5 w-3.5 text-[#085A53]" /> 堅果證視覺款式
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setTheme('green')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-extrabold border transition cursor-pointer ${
                theme === 'green' ? 'bg-[#E9F3F1] border-[#085A53] text-[#085A53]' : 'bg-white border-[#DCE5E3] text-[#5A6B69]'
              }`}
            >
              <Shield className="h-3.5 w-3.5" /> 深湖綠經典
            </button>
            <button
              type="button"
              onClick={() => setTheme('orange')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-extrabold border transition cursor-pointer ${
                theme === 'orange' ? 'bg-[#FEF5E6] border-[#E79A2E] text-[#9A5B06]' : 'bg-white border-[#DCE5E3] text-[#5A6B69]'
              }`}
            >
              <Zap className="h-3.5 w-3.5" /> 雲林橘閃耀
            </button>
          </div>
        </div>

        <div>
          <label className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#16201F] mb-1">
            <Camera className="h-3.5 w-3.5 text-[#085A53]" /> 大頭照（選填，未上傳顯示新雲林 CI）
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              const rd = new FileReader();
              rd.onload = () => {
                const im = new Image();
                im.onload = () => setPhotoImg(im);
                im.src = rd.result;
              };
              rd.readAsDataURL(f);
            }}
            className="w-full text-xs"
          />
          {photoImg && (
            <button
              type="button"
              onClick={() => setPhotoImg(null)}
              className="mt-2 inline-flex items-center gap-1 rounded-lg bg-[#F5F7F6] px-2.5 py-1 text-xs font-bold text-[#5A6B69] cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" /> 清除照片
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            const others = MOTTOS.filter((m) => m !== motto);
            setMotto(others[Math.floor(Math.random() * others.length)]);
          }}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#DCE5E3] bg-white py-2.5 text-sm font-extrabold text-[#085A53] hover:bg-[#E9F3F1] transition cursor-pointer"
        >
          <Shuffle className="h-4 w-4" /> 換一句新雲林口號
        </button>

        <button
          type="button"
          onClick={handleSaveAndDownload}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#E79A2E] py-3 text-sm font-black text-white shadow-md hover:bg-[#C97D16] transition cursor-pointer"
        >
          <Download className="h-4 w-4" /> 儲存並下載雲林堅果證
        </button>
      </section>

      <section className="rounded-3xl bg-white p-6 border border-[#E0E8E6] shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 text-sm font-black text-[#16201F]">
            <Star className="h-4 w-4 text-[#E79A2E] fill-current" /> 等級：{tierName}（{stars}/6）
          </span>
          <span className="text-xs font-extrabold text-[#085A53]">編號 No.{serial}</span>
        </div>
        <canvas ref={cvRef} width={1200} height={780} className="w-full h-auto rounded-2xl border border-[#E0E8E6]" />
      </section>
    </div>
  );
}
