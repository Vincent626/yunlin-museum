import { useEffect, useMemo, useRef, useState } from 'react';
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
  Star,
  ZoomIn,
  Move,
  RotateCcw,
  Upload,
  Sparkles,
  Smartphone,
  CloudUpload,
  Share2
} from 'lucide-react';
import { REALMS, TOWNS_20, NUT_FAMILY } from '../data/yunlin';
import { drawTownWatermark } from '../utils/townShapes';
import {
  PORTRAIT_H,
  PORTRAIT_W,
  drawPortraitPass,
  drawRealmGlyph,
  drawStamp,
  roundRectPath
} from '../utils/passCardDraw';
import ExhibitionHall from './ExhibitionHall';
import { isDraftWorthKeeping } from '../utils/accountSync.js';
import { markPassDraft } from '../utils/storage.js';

const MOTTOS = [
  '六境雲林，選一境走進去・雲林小堅果陪你散步',
  '從山林咖啡到海口夕照・把雲林好風景帶回家',
  '慢步濁水溪畔，把山海平原的風景收進口袋',
  '從太平老街到成龍濕地，每一步都算數'
];

function createGrainCanvas() {
  const g = document.createElement('canvas');
  g.width = 120;
  g.height = 120;
  const gx = g.getContext('2d');
  const imgData = gx.createImageData(120, 120);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const v = Math.random() > 0.5 ? 255 : 0;
    d[i] = v;
    d[i + 1] = v;
    d[i + 2] = v;
    d[i + 3] = Math.floor(Math.random() * 14);
  }
  gx.putImageData(imgData, 0, 0);
  return g;
}

// Cards saved before the wording change still carry the old default title.
function currentRole(role) {
  return !role || role === '新世代戰力' ? '新世代旅人' : role;
}

export default function NutPassView({
  card,
  realmsDone,
  townsDone = {},
  blessingsCount = 0,
  onExploreTown,
  lineUser,
  onLineLogout,
  onSaveCard,
  onToast
}) {
  const cvRef = useRef(null);
  const cardWrapRef = useRef(null);
  const fileInputRef = useRef(null);
  const grainCanvas = useMemo(() => createGrainCanvas(), []);
  const [name, setName] = useState(card?.name || '');
  const [town, setTown] = useState(card?.town || '斗六市');
  const [role, setRole] = useState(currentRole(card?.role));
  const [theme, setTheme] = useState(card?.theme || 'green');
  const [layout, setLayout] = useState(card?.layout === 'portrait' ? 'portrait' : 'landscape');
  const isPortrait = layout === 'portrait';
  const [motto, setMotto] = useState(() => {
    const raw = card?.motto;
    if (!raw || raw.includes('中央高度')) return MOTTOS[0];
    return raw;
  });
  const [serial, setSerial] = useState(card?.serial || String(Math.floor(1000 + Math.random() * 9000)));
  const [photoImg, setPhotoImg] = useState(null);
  const [photoDataUrl, setPhotoDataUrl] = useState(card?.photoDataUrl || '');
  const [photoName, setPhotoName] = useState('');
  const [photoZoom, setPhotoZoom] = useState(card?.photoZoom || 1);
  const [photoPan, setPhotoPan] = useState(card?.photoPan || { x: 0, y: 0 });
  const [saving, setSaving] = useState(false);
  const [logoImg, setLogoImg] = useState(null);
  const [saveSheet, setSaveSheet] = useState(null);
  const [guestAsk, setGuestAsk] = useState(false);

  // SSR Holographic state (rx, ry tilt degrees, gx/gy light % 0..100, angle deg)
  const [holo, setHolo] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, angle: 125 });
  const [needsGyroBtn, setNeedsGyroBtn] = useState(
    () => typeof window !== 'undefined' && typeof window.DeviceOrientationEvent?.requestPermission === 'function'
  );
  const [gyroActive, setGyroActive] = useState(false);

  const stars = Object.keys(realmsDone).length;
  const isSSR = stars >= 6;
  const displaySerial = lineUser?.serial || serial;
  const tierName = isSSR ? 'SSR 榮譽金框・六境領航員' : stars >= 3 ? '山海銀框・六境探索者' : '新芽銅框・初行旅人';

  useEffect(() => {
    if (lineUser?.serial) {
      setSerial(lineUser.serial);
    }
    if (card) {
      if (card.name) setName(card.name);
      if (card.town) setTown(card.town);
      if (card.role) setRole(currentRole(card.role));
      if (card.theme) setTheme(card.theme);
      if (card.layout) setLayout(card.layout);
      if (card.motto) setMotto(card.motto);
      if (typeof card.photoZoom === 'number') setPhotoZoom(card.photoZoom);
      if (card.photoPan) setPhotoPan(card.photoPan);
      if (card.photoDataUrl && card.photoDataUrl !== photoDataUrl) {
        setPhotoDataUrl(card.photoDataUrl);
      }
    }
  }, [lineUser?.serial, card]);

  useEffect(() => {
    if (!photoDataUrl) {
      setPhotoImg(null);
      return;
    }
    const im = new Image();
    im.onload = () => setPhotoImg(im);
    im.src = photoDataUrl;
  }, [photoDataUrl]);

  useEffect(() => {
    let active = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (active) setLogoImg(img);
    };
    img.src = '/yunlin-peanut.png';
    return () => {
      active = false;
    };
  }, []);

  // SSR organic shimmer + Gyroscope listener when all 6 realms are completed
  useEffect(() => {
    if (!isSSR) return;

    const handleOrientation = (e) => {
      if (e.gamma == null || e.beta == null) return;
      const nx = Math.max(-1, Math.min(1, e.gamma / 35));
      const ny = Math.max(-1, Math.min(1, (e.beta - 35) / 35));
      setHolo({
        rx: -ny * 7,
        ry: nx * 7,
        gx: 50 + nx * 42,
        gy: 50 + ny * 42,
        angle: 120 + nx * 65 + ny * 35
      });
    };

    if (!needsGyroBtn || gyroActive) {
      window.addEventListener('deviceorientation', handleOrientation);
    }

    // Gentle randomized/organic shimmer when idle
    const seedA = Math.random() * 10;
    const seedB = Math.random() * 10;
    let raf;
    let lastMove = 0;
    const onPointerTouch = () => {
      lastMove = performance.now();
    };
    window.addEventListener('pointermove', onPointerTouch, { passive: true });

    const tick = (now) => {
      if (now - lastMove > 1400 && !gyroActive) {
        const t = now / 1000;
        const dx = Math.sin(t * 1.1 + seedA) * 28 + Math.cos(t * 0.6 + seedB) * 12;
        const dy = Math.cos(t * 0.9 + seedB) * 24 + Math.sin(t * 0.5 + seedA) * 10;
        setHolo((prev) => ({
          ...prev,
          gx: 50 + dx,
          gy: 50 + dy,
          angle: (125 + t * 28 + dx) % 360
        }));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('deviceorientation', handleOrientation);
      window.removeEventListener('pointermove', onPointerTouch);
    };
  }, [isSSR, needsGyroBtn, gyroActive]);

  async function enableGyro() {
    try {
      const res = await window.DeviceOrientationEvent.requestPermission();
      if (res === 'granted') {
        setGyroActive(true);
        setNeedsGyroBtn(false);
        onToast('已開啟手機陀螺儀 SSR 閃卡體感！');
      } else {
        onToast('未授權陀螺儀權限');
      }
    } catch {
      onToast('此裝置不支援陀螺儀授權');
    }
  }

  function handleCardMouseMove(e) {
    if (!isSSR || !cardWrapRef.current) return;
    const rect = cardWrapRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const nx = px * 2 - 1;
    const ny = py * 2 - 1;
    setHolo({
      rx: -ny * 6.5,
      ry: nx * 6.5,
      gx: px * 100,
      gy: py * 100,
      angle: 110 + nx * 70 + ny * 40
    });
  }

  function handleCardMouseLeave() {
    if (!isSSR) return;
    setHolo((prev) => ({ ...prev, rx: 0, ry: 0 }));
  }

  useEffect(() => {
    const cv = cvRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const today = new Date().toLocaleDateString('zh-TW', { year: 'numeric', month: '2-digit', day: '2-digit' });
    if (isPortrait) {
      drawPortraitPass(ctx, {
        name: name.trim() || '雲林旅人',
        town,
        role,
        theme,
        motto,
        serial: displaySerial,
        verified: Boolean(lineUser),
        realmsDone,
        isSSR,
        tierName,
        date: today,
        photoImg,
        photoZoom,
        photoPan,
        logoImg,
        grain: grainCanvas
      });
      return;
    }
    const W = 1200, H = 780, DARK = 582;
    const bgMain = theme === 'green' ? '#074B45' : '#16201F';
    const accent = '#E79A2E';
    const cream = '#F6F2EA';
    const ink = '#16201F';

    ctx.fillStyle = bgMain;
    ctx.fillRect(0, 0, W, DARK);

    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.03)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(540, 0);
    ctx.lineTo(280, DARK);
    ctx.lineTo(0, DARK);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    const selectedTownObj = TOWNS_20.find((t) => t.name === town);
    if (selectedTownObj) {
      drawTownWatermark(ctx, selectedTownObj.id, selectedTownObj.name, {
        x: 260,
        y: 36,
        w: 460,
        h: 490
      });
    }

    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, W, 10);

    const isLineBound = Boolean(lineUser);
    ctx.fillStyle = accent;
    ctx.font = '800 20px "Noto Sans TC", sans-serif';
    ctx.fillText(
      isSSR
        ? isLineBound
          ? 'SSR EDITION・LINE VERIFIED・SIX REALMS'
          : 'SSR PREVIEW・SIX REALMS OF YUNLIN'
        : isLineBound
        ? 'LINE VERIFIED・SIX REALMS OF YUNLIN'
        : 'PREVIEW・SIX REALMS OF YUNLIN',
      54,
      66
    );

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 58px "Noto Sans TC", sans-serif';
    ctx.fillText('六境雲林行動展', 54, 134);

    ctx.fillStyle = cream;
    roundRectPath(ctx, 54, 166, 380, 86, 16);
    ctx.fill();
    ctx.fillStyle = ink;
    ctx.font = '900 38px "Noto Sans TC", sans-serif';
    ctx.fillText('雲林堅果證', 80, 212);
    ctx.fillStyle = isLineBound ? '#085A53' : '#7E6E5C';
    ctx.font = '900 18px "Noto Sans TC", sans-serif';
    ctx.fillText(isLineBound ? `官方流水號 ${displaySerial}` : `體驗號 NO.${displaySerial}`, 80, 240);

    // Prominent Serial Pill next to badge (or before SSR badge)
    if (isSSR) {
      const grad = ctx.createLinearGradient(452, 166, 580, 252);
      grad.addColorStop(0, '#FFD23F');
      grad.addColorStop(0.5, '#FFF3B0');
      grad.addColorStop(1, '#E79A2E');
      ctx.fillStyle = grad;
      roundRectPath(ctx, 454, 174, 138, 70, 14);
      ctx.fill();
      ctx.fillStyle = ink;
      ctx.font = '900 30px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SSR', 523, 214);
      ctx.font = '800 12px "Noto Sans TC", sans-serif';
      ctx.fillText(isLineBound ? 'LINE 認證制霸' : '六境全制霸', 523, 234);
      ctx.textAlign = 'left';
    } else {
      ctx.fillStyle = isLineBound ? 'rgba(6, 199, 85, 0.24)' : 'rgba(255,255,255,0.14)';
      roundRectPath(ctx, 454, 174, 248, 70, 14);
      ctx.fill();
      ctx.fillStyle = isLineBound ? '#86EFAC' : '#FFD23F';
      ctx.font = '800 13px "Noto Sans TC", sans-serif';
      ctx.fillText(isLineBound ? 'LINE VERIFIED・官方唯一號' : 'GUEST PREVIEW・體驗證號', 472, 200);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 24px "Noto Sans TC", sans-serif';
      ctx.fillText(isLineBound ? displaySerial : `NO.${displaySerial}`, 472, 230);
    }

    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    roundRectPath(ctx, 54, 274, 650, 96, 16);
    ctx.fill();

    REALMS.forEach((r, idx) => {
      const cx = 112 + idx * 106;
      const cy = 313;
      const lit = Boolean(realmsDone[r.id]);
      ctx.fillStyle = lit ? accent : 'rgba(255,255,255,0.14)';
      ctx.beginPath();
      ctx.arc(cx, cy, 25, 0, Math.PI * 2);
      ctx.fill();
      if (lit) {
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
      drawRealmGlyph(ctx, r.id, cx, cy, lit ? '#FFFFFF' : 'rgba(255,255,255,0.75)');
      ctx.fillStyle = lit ? '#FFD23F' : 'rgba(255,255,255,0.68)';
      ctx.font = '800 13px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${r.char}境`, cx, cy + 43);
    });
    ctx.textAlign = 'left';

    ctx.fillStyle = accent;
    roundRectPath(ctx, 54, 386, 650, 84, 12);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 24px "Noto Sans TC", sans-serif';
    ctx.fillText(motto, 78, 437, 602);

    ctx.fillStyle = '#D5E2DF';
    ctx.font = '700 20px "Noto Sans TC", sans-serif';
    ctx.fillText(`證號 NO.${displaySerial}  ｜  等級：${tierName}`, 54, 524);

    // Right Photo / CI Panel
    const px = 774, py = 56, pw = 370, ph = 420;
    ctx.fillStyle = '#FFFFFF';
    roundRectPath(ctx, px, py, pw, ph, 22);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 5;
    ctx.stroke();

    if (photoImg && photoImg.complete && photoImg.naturalWidth > 0) {
      const ix = px + 10;
      const iy = py + 10;
      const iw = pw - 20;
      const ih = ph - 20;

      ctx.save();
      roundRectPath(ctx, ix, iy, iw, ih, 16);
      ctx.clip();

      const baseScale = Math.max(iw / photoImg.width, ih / photoImg.height);
      const actualScale = baseScale * photoZoom;
      const dw = photoImg.width * actualScale;
      const dh = photoImg.height * actualScale;
      const maxOffsetX = Math.max(0, (dw - iw) / 2);
      const maxOffsetY = Math.max(0, (dh - ih) / 2);
      const dx = ix + (iw - dw) / 2 + photoPan.x * maxOffsetX;
      const dy = iy + (ih - dh) / 2 + photoPan.y * maxOffsetY;

      ctx.drawImage(photoImg, dx, dy, dw, dh);
      ctx.restore();
    } else if (logoImg && logoImg.complete && logoImg.naturalWidth > 0) {
      ctx.fillStyle = '#085A53';
      ctx.font = '800 14px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('六境雲林行動展', px + pw / 2, py + 38);

      ctx.save();
      roundRectPath(ctx, px + 14, py + 50, pw - 28, 286, 14);
      ctx.clip();
      const sc = Math.min((pw - 28) / logoImg.width, 286 / logoImg.height);
      const dw = logoImg.width * sc;
      const dh = logoImg.height * sc;
      ctx.drawImage(logoImg, px + (pw - dw) / 2, py + 50 + (286 - dh) / 2, dw, dh);
      ctx.restore();

      const barX = px + 36, barY = py + 356, barW = pw - 72;
      ctx.fillStyle = '#E8EEEC';
      roundRectPath(ctx, barX, barY, barW, 12, 6);
      ctx.fill();
      if (stars > 0) {
        ctx.fillStyle = accent;
        roundRectPath(ctx, barX, barY, Math.max(20, (barW * stars) / 6), 12, 6);
        ctx.fill();
      }
      ctx.fillStyle = ink;
      ctx.font = '900 18px "Noto Sans TC", sans-serif';
      ctx.fillText(`六境進度 ${stars} / 6 星`, px + pw / 2, py + 394);
      ctx.textAlign = 'left';
    }

    ctx.fillStyle = cream;
    ctx.fillRect(0, DARK, W, H - DARK);
    ctx.fillStyle = accent;
    ctx.fillRect(0, DARK, W, 7);

    const cols = [
      { x: 54, label: '持證人姓名', val: name.trim() || '雲林旅人' },
      { x: 340, label: '代表鄉鎮', val: town },
      { x: 620, label: '探索身分', val: role },
      { x: 890, label: '發證日期', val: today }
    ];
    cols.forEach((c, idx) => {
      if (idx > 0) {
        ctx.fillStyle = '#DCD0BD';
        ctx.fillRect(c.x - 24, DARK + 42, 2, 108);
      }
      ctx.fillStyle = '#7E6E5C';
      ctx.font = '800 19px "Noto Sans TC", sans-serif';
      ctx.fillText(c.label, c.x, DARK + 68);
      ctx.fillStyle = ink;
      ctx.font = '900 34px "Noto Sans TC", sans-serif';
      ctx.fillText(c.val, c.x, DARK + 124, 240);
    });

    drawStamp(ctx, 1098, DARK - 12, 62, theme === 'green' ? '#E79A2E' : '#085A53');

    // SSR holographic border drawn onto Canvas when exported
    if (isSSR) {
      const holoBorder = ctx.createLinearGradient(0, 0, W, H);
      holoBorder.addColorStop(0, '#FFD23F');
      holoBorder.addColorStop(0.25, '#5FFBF1');
      holoBorder.addColorStop(0.5, '#FF7EB3');
      holoBorder.addColorStop(0.75, '#E79A2E');
      holoBorder.addColorStop(1, '#FFD23F');
      ctx.strokeStyle = holoBorder;
      ctx.lineWidth = 14;
      ctx.strokeRect(7, 7, W - 14, H - 14);
    }

    ctx.save();
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = ctx.createPattern(grainCanvas, 'repeat');
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }, [isPortrait, name, town, role, theme, motto, serial, displaySerial, lineUser, photoImg, photoZoom, photoPan, logoImg, realmsDone, stars, isSSR, tierName, grainCanvas]);

  function handleFileChange(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    const rd = new FileReader();
    rd.onload = () => {
      const im = new Image();
      im.onload = () => {
        // Compress to lightweight JPEG dataURL (~25KB) so it syncs reliably to Cloudflare D1
        const maxSide = 720;
        const sc = Math.min(1, maxSide / Math.max(im.width, im.height));
        const cw = Math.round(im.width * sc);
        const ch = Math.round(im.height * sc);
        const tmp = document.createElement('canvas');
        tmp.width = cw;
        tmp.height = ch;
        tmp.getContext('2d').drawImage(im, 0, 0, cw, ch);
        const compressedUrl = tmp.toDataURL('image/jpeg', 0.78);
        setPhotoDataUrl(compressedUrl);
        setPhotoName(f.name);
        setPhotoZoom(1);
        setPhotoPan({ x: 0, y: 0 });
        onToast('照片已載入，記得點擊「線上儲存設定」同步到雲端');
      };
      im.onerror = () => {
        onToast('這張圖片無法讀取，請換一張 JPG 或 PNG 試試');
      };
      im.src = rd.result;
    };
    rd.readAsDataURL(f);
  }

  function handleClearPhoto() {
    setPhotoImg(null);
    setPhotoDataUrl('');
    setPhotoName('');
    setPhotoZoom(1);
    setPhotoPan({ x: 0, y: 0 });
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  function saveDraft() {
    return onSaveCard({
      name: name.trim() || '雲林旅人',
      town,
      role,
      theme,
      layout,
      motto,
      serial,
      photoZoom,
      photoPan,
      photoDataUrl
    });
  }

  // Keeps the card being made, then leaves for LINE; App picks it up again on return.
  async function loginWithDraft() {
    await saveDraft();
    if (isDraftWorthKeeping({ name, photoDataUrl })) markPassDraft();
    window.location.href = '/api/line/login?tab=pass';
  }

  async function saveSettingsOnly() {
    setSaving(true);
    const saved = await saveDraft();
    setSerial(saved.serial);
    setSaving(false);
    onToast(saved.cloudSaved ? '堅果證設定已線上存檔至 LINE 雲端！' : '已儲存於本機（綁定 LINE 可跨裝置線上存檔）');
    return saved;
  }

  function closeSaveSheet() {
    if (saveSheet?.blobUrl) {
      URL.revokeObjectURL(saveSheet.blobUrl);
    }
    setSaveSheet(null);
  }

  async function handleShareToAlbum() {
    if (!saveSheet?.blob) return;
    try {
      const file = new File([saveSheet.blob], saveSheet.filename, {
        type: saveSheet.blob.type || 'image/png'
      });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: '我的雲林堅果證'
        });
        return;
      }
      onToast('請直接長按上方圖片，選擇「儲存影像／加入照片」即可存進相簿');
    } catch (err) {
      if (err?.name !== 'AbortError') {
        onToast('請直接長按上方圖片，選擇「儲存影像／加入照片」即可存進相簿');
      }
    }
  }

  function handleSaveAndDownload() {
    const cleanName = name.trim() || '雲林旅人';
    const ua = navigator.userAgent || '';
    const isLine = /Line\//i.test(ua);
    const isInApp = isLine || /FBAN|FBAV|Instagram|Threads/i.test(ua);
    const isIOS =
      /iPad|iPhone|iPod/.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isAndroid = /Android/i.test(ua);
    const isSamsung = /SamsungBrowser/i.test(ua);
    const isTouchOrLine = window.matchMedia('(pointer:coarse)').matches || isInApp;
    const ext = photoImg || isTouchOrLine ? 'jpg' : 'png';
    const mime = photoImg || isTouchOrLine ? 'image/jpeg' : 'image/png';
    const filename = `雲林堅果證-${cleanName}${isPortrait ? '-直式' : ''}.${ext}`;

    // Save settings in background so we never lose transient user-gesture activation on mobile
    saveSettingsOnly().catch(() => {});

    try {
      const cv = cvRef.current;
      if (!cv) throw new Error('no_canvas');

      const dataUrl = cv.toDataURL(mime, 0.9);

      cv.toBlob(
        (blob) => {
          const finalBlob = blob || null;
          const blobUrl = finalBlob && !isSamsung ? URL.createObjectURL(finalBlob) : dataUrl;
          let canShareFile = false;
          if (finalBlob && navigator.canShare) {
            try {
              canShareFile = navigator.canShare({
                files: [new File([finalBlob], filename, { type: finalBlob.type || mime })]
              });
            } catch {
              canShareFile = false;
            }
          }
          const viaExternalBrowser = (isAndroid && isLine && !canShareFile) || (isInApp && !isLine && !canShareFile);

          if (isTouchOrLine) {
            if (saveSheet?.blobUrl && saveSheet.blobUrl.startsWith('blob:')) {
              URL.revokeObjectURL(saveSheet.blobUrl);
            }
            setSaveSheet({
              url: dataUrl,
              blobUrl,
              blob: finalBlob,
              serverUrl: '',
              uploading: true,
              filename,
              isInApp,
              isLine,
              isIOS,
              canShareFile,
              viaExternalBrowser
            });
            onToast(
              canShareFile
                ? '堅果證已生成！點「儲存影像 / 分享」即可存入相簿'
                : '堅果證已生成！請用瀏覽器開啟或長按圖片存相簿'
            );

            fetch('/api/pass-image', {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ dataUrl })
            })
              .then((r) => (r.ok ? r.json() : null))
              .then((data) => {
                setSaveSheet((prev) =>
                  prev && prev.url === dataUrl
                    ? { ...prev, serverUrl: data?.url || '', uploading: false }
                    : prev
                );
              })
              .catch(() => {
                setSaveSheet((prev) =>
                  prev && prev.url === dataUrl ? { ...prev, uploading: false } : prev
                );
              });
            return;
          }

          const a = document.createElement('a');
          a.href = blobUrl;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          a.remove();
          if (finalBlob) setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
          onToast('雲林堅果證已儲存並開始下載！');
        },
        mime,
        0.88
      );
    } catch {
      onToast('圖片生成失敗，請確認照片格式後再試一次');
    }
  }

  const ssrBorderGradient = `linear-gradient(${holo.angle}deg, #FFD23F 0%, #5FFBF1 24%, #FF7EB3 50%, #E79A2E 76%, #FFD23F 100%)`;
  const ssrGlareBg = `radial-gradient(circle at ${holo.gx}% ${holo.gy}%, rgba(255,255,255,0.42) 0%, rgba(95,251,241,0.18) 28%, rgba(255,126,179,0.14) 52%, transparent 72%)`;

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-5 py-7 space-y-6">
      {/* 1. Preview Card + Primary Actions on Top */}
      <section className="min-w-0 rounded-3xl bg-white p-4 sm:p-6 border border-[#E0E8E6] shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 text-sm font-black text-[#16201F]">
            <Star className="h-4 w-4 text-[#E79A2E] fill-current" /> 等級：{tierName}（{stars}/6）
          </span>
          <div className="flex items-center gap-2">
            {isSSR && needsGyroBtn && (
              <button
                type="button"
                onClick={enableGyro}
                className="inline-flex items-center gap-1 rounded-full bg-[#FEF5E6] px-3 py-1 text-xs font-extrabold text-[#9A5B06] border border-[#E79A2E] cursor-pointer"
              >
                <Smartphone className="h-3.5 w-3.5" /> 開啟陀螺儀閃卡
              </button>
            )}
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                lineUser
                  ? 'bg-[#E9F3F1] text-[#085A53] border border-[#085A53]/30'
                  : 'bg-[#F5F7F6] text-[#5A6B69] border border-[#DCE5E3]'
              }`}
            >
              {lineUser ? `官方流水號 ${displaySerial}` : `體驗號 NO.${displaySerial}`}
            </span>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={isPortrait}
          aria-label="直式版型"
          onClick={() => setLayout(isPortrait ? 'landscape' : 'portrait')}
          className="mb-3 mx-auto flex min-h-11 items-center gap-2.5 px-2 text-xs font-black cursor-pointer"
        >
          <span className={isPortrait ? 'text-[#5A6B69]' : 'text-[#085A53]'}>橫式</span>
          <span
            className={`relative h-7 w-12 rounded-full transition-colors ${isPortrait ? 'bg-[#085A53]' : 'bg-[#A9B8B5]'}`}
          >
            <span
              className={`absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                isPortrait ? 'translate-x-5' : ''
              }`}
            />
          </span>
          <span className={isPortrait ? 'text-[#085A53]' : 'text-[#5A6B69]'}>直式</span>
        </button>

        {/* SSR Holographic Foil Wrapper */}
        <div
          ref={cardWrapRef}
          onMouseMove={handleCardMouseMove}
          onMouseLeave={handleCardMouseLeave}
          style={
            isSSR
              ? {
                  background: ssrBorderGradient,
                  transform: `perspective(1100px) rotateX(${holo.rx}deg) rotateY(${holo.ry}deg)`,
                  transition: 'transform 120ms ease-out'
                }
              : undefined
          }
          className={`relative ${isPortrait ? 'mx-auto max-w-md' : ''} ${isSSR ? 'rounded-[20px] p-[6px] shadow-xl' : ''}`}
        >
          <canvas
            ref={cvRef}
            width={isPortrait ? PORTRAIT_W : 1200}
            height={isPortrait ? PORTRAIT_H : 780}
            className="w-full h-auto rounded-2xl border border-[#E0E8E6] block"
          />

          {isSSR && (
            <div
              aria-hidden="true"
              style={{
                background: `${ssrGlareBg}, linear-gradient(${holo.angle}deg, transparent 22%, rgba(255,255,255,0.22) 45%, rgba(95,251,241,0.18) 50%, rgba(255,126,179,0.16) 55%, transparent 78%)`,
                mixBlendMode: 'overlay'
              }}
              className="pointer-events-none absolute inset-[6px] rounded-2xl"
            />
          )}
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={saving}
            onClick={saveSettingsOnly}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#085A53] py-3 text-sm font-black text-white shadow-sm hover:bg-[#053F3A] disabled:opacity-60 transition cursor-pointer"
          >
            <CloudUpload className="h-4 w-4" /> {saving ? '儲存中…' : '線上儲存設定'}
          </button>

          <button
            type="button"
            onClick={() => (lineUser ? handleSaveAndDownload() : setGuestAsk(true))}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#E79A2E] py-3 text-sm font-black text-white shadow-md hover:bg-[#C97D16] transition cursor-pointer"
          >
            <Download className="h-4 w-4" /> 下載堅果證
          </button>
        </div>

        <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#5A6B69]">
          <Sparkles className="h-3.5 w-3.5 text-[#E79A2E]" />
          {isSSR
            ? 'SSR 六境閃卡已啟動：移動滑鼠或傾斜手機即可觀看雷射折射光影！'
            : `再完成 ${6 - stars} 個境的任一鄉鎮任務，即可解鎖 SSR 動態閃卡邊框！`}
        </p>
        <p className="mt-1 text-[11px] font-semibold text-[#5A6B69]">
          {lineUser
            ? `已登入 LINE 官方認證（${lineUser.serial}）：全縣唯一遞增流水號＋跨裝置雲端存檔。`
            : '體驗版為隨機 4 碼體驗號（僅存於本機）；登入 LINE 可領取全縣唯一官方流水號 YL-XXXXX 與雲端存檔。'}
        </p>
      </section>

      {/* 2. Compact 2-Column Customizer */}
      <section className="min-w-0 rounded-3xl bg-white p-5 sm:p-6 border border-[#E0E8E6] shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="inline-flex items-center gap-2 text-lg sm:text-xl font-black text-[#16201F]">
              <BadgeCheck className="h-5 w-5 text-[#085A53]" /> 雲林堅果證產生器
            </h1>
            <p className="text-xs font-semibold text-[#5A6B69] mt-0.5">
              免登入就能製作與下載體驗版；登入 LINE 可領正式版與官方流水號
            </p>
          </div>

          {lineUser ? (
            <div className="flex items-center gap-2.5 rounded-2xl bg-[#E9F3F1] border border-[#085A53]/30 px-3 py-2">
              <div className="text-xs font-black text-[#085A53]">
                LINE：{lineUser.displayName}（{lineUser.serial}）
              </div>
              <button
                type="button"
                onClick={onLineLogout}
                className="rounded-xl bg-white border border-[#DCE5E3] px-2.5 py-1 text-[11px] font-bold text-[#5A6B69] hover:text-[#16201F] cursor-pointer"
              >
                登出
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={loginWithDraft}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#06C755] px-3.5 py-2 text-xs font-black text-white shadow-xs hover:bg-[#05B34C] transition cursor-pointer"
            >
              <BadgeCheck className="h-4 w-4" />
              LINE 登入（領正式堅果證）
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Left Column: Basic Identity & Theme */}
          <div className="space-y-3">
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

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="inline-flex items-center gap-1 text-xs font-extrabold text-[#16201F] mb-1">
                  <MapPin className="h-3.5 w-3.5 text-[#085A53]" /> 代表鄉鎮
                </label>
                <select
                  value={town}
                  onChange={(e) => setTown(e.target.value)}
                  className="w-full rounded-xl border border-[#DCE5E3] px-2.5 py-2 text-sm font-semibold focus:border-[#085A53] focus:outline-none"
                >
                  {TOWNS_20.map((t) => (
                    <option key={t.id} value={t.name}>{t.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="inline-flex items-center gap-1 text-xs font-extrabold text-[#16201F] mb-1">
                  <Award className="h-3.5 w-3.5 text-[#085A53]" /> 探索身分稱號
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full rounded-xl border border-[#DCE5E3] px-2.5 py-2 text-sm font-semibold focus:border-[#085A53] focus:outline-none"
                >
                  {['六境山海旅人', '在地帶路人', '稻穗守護者', '媽祖香路行者', '海口吃貨團', '新世代旅人'].map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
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
                  <Zap className="h-3.5 w-3.5" /> 墨黑閃耀款
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                const others = MOTTOS.filter((m) => m !== motto);
                setMotto(others[Math.floor(Math.random() * others.length)]);
              }}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#DCE5E3] bg-white py-2 text-xs font-extrabold text-[#085A53] hover:bg-[#E9F3F1] transition cursor-pointer"
            >
              <Shuffle className="h-3.5 w-3.5" /> 換一句雲林標語
            </button>
          </div>

          {/* Right Column: Photo Upload + Pan/Zoom + Album Guide */}
          <div className="space-y-3">
            <div>
              <label className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#16201F] mb-1.5">
                <Camera className="h-3.5 w-3.5 text-[#085A53]" /> 大頭照／紀念照片（選填）
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#085A53]/45 bg-[#E9F3F1]/70 px-4 py-3 text-xs sm:text-sm font-black text-[#085A53] hover:bg-[#E9F3F1] hover:border-[#085A53] transition cursor-pointer"
              >
                <Upload className="h-4 w-4 shrink-0" />
                <span>
                  {photoImg
                    ? photoName
                      ? `更換照片（${photoName}）`
                      : '更換大頭照'
                    : '點擊上傳大頭照（JPG / PNG）'}
                </span>
              </button>

              <div className="mt-2.5">
                <div className="text-[11px] font-extrabold text-[#5A6B69] mb-1.5">
                  或免上傳，直接選用「六堅果家族」代表頭像：
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                  {NUT_FAMILY.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        setPhotoDataUrl(n.img);
                        setPhotoName(`${n.name}（${n.trait.split('・')[0]}）`);
                        setPhotoZoom(1);
                        setPhotoPan({ x: 0, y: 0 });
                      }}
                      className={`flex flex-col items-center rounded-xl border p-1.5 transition cursor-pointer ${
                        photoDataUrl === n.img
                          ? 'border-[#085A53] bg-[#E9F3F1] shadow-xs'
                          : 'border-[#DCE5E3] bg-white hover:border-[#E79A2E]'
                      }`}
                    >
                      <img src={n.img} alt={n.name} className="h-10 w-10 object-contain" />
                      <span className="text-[10px] font-black text-[#16201F] mt-0.5">{n.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {photoImg && (
                <div className="mt-2.5 rounded-2xl bg-[#F5F7F6] border border-[#DCE5E3] p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#085A53]">
                      <Move className="h-3 w-3" /> 位置與縮放
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setPhotoZoom(1);
                          setPhotoPan({ x: 0, y: 0 });
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[#5A6B69] hover:text-[#085A53] cursor-pointer"
                      >
                        <RotateCcw className="h-3 w-3" /> 重設
                      </button>
                      <button
                        type="button"
                        onClick={handleClearPhoto}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[#B33A2B] cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" /> 移除
                      </button>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[10px] font-bold text-[#5A6B69] mb-0.5">
                      <span className="inline-flex items-center gap-1"><ZoomIn className="h-3 w-3" /> 縮放</span>
                      <span>{photoZoom.toFixed(2)}x</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="2.5"
                      step="0.05"
                      value={photoZoom}
                      onChange={(e) => setPhotoZoom(parseFloat(e.target.value))}
                      className="w-full accent-[#085A53] cursor-pointer"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <div className="flex justify-between text-[10px] font-bold text-[#5A6B69] mb-0.5">
                        <span>左右</span>
                        <span>{Math.round(photoPan.x * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min="-1"
                        max="1"
                        step="0.05"
                        value={photoPan.x}
                        onChange={(e) => setPhotoPan((p) => ({ ...p, x: parseFloat(e.target.value) }))}
                        className="w-full accent-[#085A53] cursor-pointer"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[10px] font-bold text-[#5A6B69] mb-0.5">
                        <span>上下</span>
                        <span>{Math.round(photoPan.y * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min="-1"
                        max="1"
                        step="0.05"
                        value={photoPan.y}
                        onChange={(e) => setPhotoPan((p) => ({ ...p, y: parseFloat(e.target.value) }))}
                        className="w-full accent-[#085A53] cursor-pointer"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-[#F8FBFA] border border-[#DCE5E3] p-3 text-[11px] font-semibold text-[#5A6B69] space-y-1">
              <div className="font-extrabold text-[#085A53]">手機存進相簿說明</div>
              <p>• <strong>iPhone</strong>：點「下載堅果證」→「儲存影像」，或長按圖片「加入照片」。</p>
              <p>• <strong>Android / LINE</strong>：點「另存檔案」或產生圖後直接長按儲存。</p>
            </div>
          </div>
        </div>
      </section>

      {/* Online Exhibition Hall (2026-2027 Annual Showcase + 4x6 24 Badges) */}
      <ExhibitionHall
        realmsDone={realmsDone}
        townsDone={townsDone}
        blessingsCount={blessingsCount}
        onExploreTown={onExploreTown}
      />

      {/* Mobile / LINE Long-Press Save Modal */}
      {guestAsk && !lineUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F201E]/75 p-4 backdrop-blur-xs"
          onClick={(e) => e.target === e.currentTarget && setGuestAsk(false)}
        >
          <div role="dialog" aria-modal="true" aria-labelledby="guest-ask-title" className="w-full max-w-sm rounded-3xl bg-white p-5 shadow-2xl border border-[#DCE5E3] text-center">
            <h2 id="guest-ask-title" className="text-lg font-black text-[#16201F]">要下載哪一種堅果證？</h2>
            <p className="mt-1.5 text-sm font-semibold text-[#5A6B69]">
              正式版有官方流水號，換手機也找得回來。剛才做好的內容會保留。
            </p>
            <button
              type="button"
              onClick={loginWithDraft}
              className="mt-4 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#06C755] py-3 text-sm font-black text-white hover:bg-[#05B34C] transition cursor-pointer"
            >
              <BadgeCheck className="h-4 w-4" /> LINE 登入，領正式版
            </button>
            <button
              type="button"
              onClick={() => {
                setGuestAsk(false);
                handleSaveAndDownload();
              }}
              className="mt-2.5 w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#DCE5E3] bg-white py-3 text-sm font-black text-[#16201F] hover:bg-[#F5F7F6] transition cursor-pointer"
            >
              <Download className="h-4 w-4" /> 先存體驗版
            </button>
            <button
              type="button"
              onClick={() => setGuestAsk(false)}
              className="mt-2 px-4 py-2 text-xs font-bold text-[#5A6B69] cursor-pointer"
            >
              繼續編輯
            </button>
          </div>
        </div>
      )}

      {saveSheet && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F201E]/75 p-4 backdrop-blur-xs"
          onClick={(e) => e.target === e.currentTarget && closeSaveSheet()}
        >
          <div className="w-full max-w-md max-h-[90dvh] overflow-hidden flex flex-col rounded-3xl bg-white shadow-2xl border border-[#DCE5E3] text-center">
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-2.5">
            <h2 className="flex items-center justify-center gap-1.5 text-base sm:text-lg font-black text-[#16201F]">
              <Download className="h-4 w-4 sm:h-5 sm:w-5 text-[#085A53] shrink-0" />
              <span>儲存堅果證到手機相簿</span>
            </h2>
            <img
              src={saveSheet.serverUrl || saveSheet.url}
              alt={saveSheet.filename}
              style={{ WebkitTouchCallout: 'default', WebkitUserSelect: 'auto' }}
              className={`rounded-2xl border border-[#E0E8E6] shadow-sm select-auto ${
                isPortrait ? 'mx-auto max-h-[52dvh] w-auto max-w-full' : 'w-full h-auto'
              }`}
            />
            {saveSheet.uploading && (
              <p className="text-[11px] font-bold text-[#085A53]">
                正在產生相簿專用圖檔連結…
              </p>
            )}
            <div className="flex flex-wrap gap-2 justify-center pt-0.5">
              {saveSheet.canShareFile && (
                <button
                  type="button"
                  onClick={handleShareToAlbum}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#E79A2E] px-4 py-2 text-xs font-black text-white cursor-pointer"
                >
                  <Share2 className="h-4 w-4" /> 儲存影像 / 分享
                </button>
              )}
              {!saveSheet.isIOS && !saveSheet.viaExternalBrowser && (
                <a
                  href={saveSheet.serverUrl ? `${saveSheet.serverUrl}&dl=1` : saveSheet.blobUrl || saveSheet.url}
                  download={saveSheet.filename}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE5E3] bg-white px-3.5 py-2 text-xs font-bold text-[#5A6B69]"
                >
                  <Download className="h-3.5 w-3.5" /> 另存檔案
                </a>
              )}
              {saveSheet.isLine && (
                <a
                  href={`${window.location.origin}/?tab=pass&openExternalBrowser=1`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#085A53]/40 bg-[#E9F3F1] px-3.5 py-2 text-xs font-extrabold text-[#085A53]"
                >
                  用瀏覽器開啟存圖
                </a>
              )}
              {saveSheet.serverUrl && !saveSheet.isLine && saveSheet.isIOS && (
                <a
                  href={saveSheet.serverUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#085A53]/40 bg-[#E9F3F1] px-3.5 py-2 text-xs font-extrabold text-[#085A53]"
                >
                  開啟純圖片頁（長按存相簿）
                </a>
              )}
              <button
                type="button"
                onClick={closeSaveSheet}
                className="rounded-xl border border-[#DCE5E3] bg-[#F5F7F6] px-4 py-2 text-xs font-bold text-[#5A6B69] cursor-pointer"
              >
                關閉
              </button>
            </div>
            <div className="rounded-2xl bg-[#F8FBFA] border border-[#DCE5E3] p-2.5 text-left text-[11px] font-semibold text-[#5A6B69] space-y-1">
              <p><strong>iPhone</strong>：點「儲存影像 / 分享」→「儲存影像」，或長按圖片「加入照片」。</p>
              <p><strong>Android</strong>：點「另存檔案」；若用 LINE 建議點「用瀏覽器開啟存圖」或直接長按圖片儲存。</p>
            </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
