import { REALMS, TOWNS_20 } from '../data/yunlin.js';
import { drawTownWatermark } from './townShapes.js';

export function roundRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function drawStamp(ctx, cx, cy, r, accentColor) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.18);
  ctx.strokeStyle = accentColor;
  ctx.fillStyle = accentColor;
  ctx.globalAlpha = 0.85;

  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, r - 9, 0, Math.PI * 2);
  ctx.stroke();

  ctx.font = '900 16px "Noto Sans TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('六境雲林', 0, -10);
  ctx.font = '900 22px "Noto Sans TC", sans-serif';
  ctx.fillText('到此一遊', 0, 16);
  ctx.font = '700 11px "Noto Sans TC", sans-serif';
  ctx.fillText('YUNLIN PASS', 0, 34);
  ctx.restore();
}

export function drawRealmGlyph(ctx, id, cx, cy, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (id === 'yun') {
    // 雲：雙峰山與雲朵
    ctx.beginPath();
    ctx.moveTo(-12, 6);
    ctx.lineTo(-4, -5);
    ctx.lineTo(2, 3);
    ctx.lineTo(7, -3);
    ctx.lineTo(13, 6);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-4, -7, 4, Math.PI, 0);
    ctx.arc(2, -8, 4.5, Math.PI, 0);
    ctx.stroke();
  } else if (id === 'lin') {
    // 林：雙樹林木
    [-6, 6].forEach((tx, idx) => {
      const top = idx === 0 ? -11 : -8;
      ctx.beginPath();
      ctx.moveTo(tx, top);
      ctx.lineTo(tx - 6, 3);
      ctx.lineTo(tx + 6, 3);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(tx, 3);
      ctx.lineTo(tx, 9);
      ctx.stroke();
    });
  } else if (id === 'xi') {
    // 溪：三道流水波紋
    [-6, 0, 6].forEach((y) => {
      ctx.beginPath();
      ctx.moveTo(-12, y);
      ctx.quadraticCurveTo(-6, y - 4, 0, y);
      ctx.quadraticCurveTo(6, y + 4, 12, y);
      ctx.stroke();
    });
  } else if (id === 'hai') {
    // 海：船錨與海浪
    ctx.beginPath();
    ctx.arc(0, -8, 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -5);
    ctx.lineTo(0, 9);
    ctx.moveTo(-6, -1);
    ctx.lineTo(6, -1);
    ctx.moveTo(-10, 4);
    ctx.quadraticCurveTo(0, 13, 10, 4);
    ctx.stroke();
  } else if (id === 'tian') {
    // 田：稻穗麥浪
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.lineTo(0, -10);
    ctx.stroke();
    [-5, 0, 5].forEach((y) => {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(-7, y - 4);
      ctx.moveTo(0, y);
      ctx.lineTo(7, y - 4);
      ctx.stroke();
    });
  } else if (id === 'miao') {
    // 廟：飛簷廟宇
    ctx.beginPath();
    ctx.moveTo(-13, -2);
    ctx.quadraticCurveTo(0, -13, 13, -2);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-8, -2);
    ctx.lineTo(-8, 8);
    ctx.moveTo(8, -2);
    ctx.lineTo(8, 8);
    ctx.moveTo(-11, 8);
    ctx.lineTo(11, 8);
    ctx.stroke();
  }
  ctx.restore();
}

// 4:5 portrait version of the pass, sized for social posts.
export const PORTRAIT_W = 1080;
export const PORTRAIT_H = 1350;

const ACCENT = '#E79A2E';
const CREAM = '#F6F2EA';
const INK = '#16201F';
const font = (weight, size) => `${weight} ${size}px "Noto Sans TC", sans-serif`;

function drawPhoto(ctx, { x, y, w, h, photoImg, photoZoom, photoPan, logoImg }) {
  ctx.fillStyle = '#FFFFFF';
  roundRectPath(ctx, x, y, w, h, 26);
  ctx.fill();
  ctx.strokeStyle = ACCENT;
  ctx.lineWidth = 6;
  ctx.stroke();

  const img = photoImg || logoImg;
  if (!img) return;
  const ix = x + 12;
  const iy = y + 12;
  const iw = w - 24;
  const ih = h - 24;
  // Photos fill the frame; the default mascot is shown whole.
  const fit = photoImg ? Math.max : Math.min;
  const scale = fit(iw / img.width, ih / img.height) * (photoImg ? photoZoom : 1);
  const dw = img.width * scale;
  const dh = img.height * scale;
  const panX = photoImg ? photoPan.x * Math.max(0, (dw - iw) / 2) : 0;
  const panY = photoImg ? photoPan.y * Math.max(0, (dh - ih) / 2) : 0;
  ctx.save();
  roundRectPath(ctx, ix, iy, iw, ih, 18);
  ctx.clip();
  ctx.drawImage(img, ix + (iw - dw) / 2 + panX, iy + (ih - dh) / 2 + panY, dw, dh);
  ctx.restore();
}

export function drawPortraitPass(ctx, pass) {
  const { name, town, role, theme, motto, serial, verified, realmsDone, isSSR, tierName, date, grain } = pass;
  const W = PORTRAIT_W;
  const H = PORTRAIT_H;
  const DARK = 1020;

  ctx.fillStyle = theme === 'green' ? '#074B45' : INK;
  ctx.fillRect(0, 0, W, DARK);
  const townObj = TOWNS_20.find((t) => t.name === town);
  if (townObj) drawTownWatermark(ctx, townObj.id, townObj.name, { x: 560, y: 30, w: 480, h: 480 });
  ctx.fillStyle = ACCENT;
  ctx.fillRect(0, 0, W, 12);

  ctx.textAlign = 'left';
  ctx.fillStyle = ACCENT;
  ctx.font = font(800, 24);
  ctx.fillText(verified ? 'LINE VERIFIED・SIX REALMS OF YUNLIN' : 'PREVIEW・SIX REALMS OF YUNLIN', 60, 74);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = font(900, 68);
  ctx.fillText('六境雲林行動展', 60, 150);

  drawPhoto(ctx, { ...pass, x: 60, y: 190, w: 560, h: 640 });

  const cx = 650;
  const cw = 370;
  ctx.fillStyle = CREAM;
  roundRectPath(ctx, cx, 190, cw, 126, 20);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = font(900, 48);
  ctx.fillText('雲林堅果證', cx + 28, 252);
  ctx.fillStyle = verified ? '#085A53' : '#7E6E5C';
  ctx.font = font(900, 24);
  ctx.fillText(verified ? `官方流水號 ${serial}` : `體驗號 NO.${serial}`, cx + 28, 294, cw - 56);

  if (isSSR) {
    const gold = ctx.createLinearGradient(cx, 332, cx + cw, 412);
    gold.addColorStop(0, '#FFD23F');
    gold.addColorStop(0.5, '#FFF3B0');
    gold.addColorStop(1, ACCENT);
    ctx.fillStyle = gold;
  } else {
    ctx.fillStyle = verified ? 'rgba(6, 199, 85, 0.24)' : 'rgba(255,255,255,0.14)';
  }
  roundRectPath(ctx, cx, 332, cw, 72, 18);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = isSSR ? INK : verified ? '#86EFAC' : '#FFD23F';
  ctx.font = font(900, 27);
  ctx.fillText(isSSR ? 'SSR・六境全制霸' : verified ? 'LINE 官方認證' : '體驗版', cx + cw / 2, 378);

  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  roundRectPath(ctx, cx, 420, cw, 410, 20);
  ctx.fill();
  REALMS.forEach((r, idx) => {
    const gx = cx + (idx % 2 === 0 ? 105 : cw - 105);
    const gy = 478 + Math.floor(idx / 2) * 130;
    const lit = Boolean(realmsDone[r.id]);
    ctx.fillStyle = lit ? ACCENT : 'rgba(255,255,255,0.14)';
    ctx.beginPath();
    ctx.arc(gx, gy, 38, 0, Math.PI * 2);
    ctx.fill();
    if (lit) {
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    ctx.save();
    ctx.translate(gx, gy);
    ctx.scale(1.5, 1.5);
    drawRealmGlyph(ctx, r.id, 0, 0, lit ? '#FFFFFF' : 'rgba(255,255,255,0.75)');
    ctx.restore();
    ctx.fillStyle = lit ? '#FFD23F' : 'rgba(255,255,255,0.72)';
    ctx.font = font(800, 22);
    ctx.textAlign = 'center';
    ctx.fillText(`${r.char}境`, gx, gy + 68);
  });
  ctx.textAlign = 'left';

  ctx.fillStyle = ACCENT;
  roundRectPath(ctx, 60, 854, 960, 82, 16);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = font(900, 32);
  ctx.fillText(motto, 88, 906, 904);

  ctx.fillStyle = '#D5E2DF';
  ctx.font = font(700, 26);
  ctx.fillText(`等級：${tierName}`, 60, 986, 760);

  ctx.fillStyle = CREAM;
  ctx.fillRect(0, DARK, W, H - DARK);
  ctx.fillStyle = ACCENT;
  ctx.fillRect(0, DARK, W, 8);
  [
    ['持證人姓名', name],
    ['代表鄉鎮', town],
    ['探索身分', role],
    ['發證日期', date]
  ].forEach(([label, value], idx) => {
    const x = idx % 2 === 0 ? 60 : 560;
    const y = DARK + 68 + Math.floor(idx / 2) * 138;
    ctx.fillStyle = '#7E6E5C';
    ctx.font = font(800, 24);
    ctx.fillText(label, x, y);
    ctx.fillStyle = INK;
    ctx.font = font(900, 46);
    ctx.fillText(value, x, y + 60, 440);
  });

  drawStamp(ctx, 940, DARK + 232, 66, theme === 'green' ? ACCENT : '#085A53');

  if (isSSR) {
    const holo = ctx.createLinearGradient(0, 0, W, H);
    ['#FFD23F', '#5FFBF1', '#FF7EB3', ACCENT, '#FFD23F'].forEach((c, i) => holo.addColorStop(i / 4, c));
    ctx.strokeStyle = holo;
    ctx.lineWidth = 16;
    ctx.strokeRect(8, 8, W - 16, H - 16);
  }

  ctx.save();
  ctx.globalAlpha = 0.45;
  ctx.fillStyle = ctx.createPattern(grain, 'repeat');
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}
