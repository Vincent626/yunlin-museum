// Normalized polygon silhouettes (arbitrary coordinate space; auto-fitted aspect-safely for tall, wide, or irregular shapes)
export const TOWN_SHAPES = {
  // 斗六市 (斜向不規則)
  douliu: [[18,12],[65,4],[96,26],[90,68],[62,92],[22,82],[6,46]],
  // 斗南鎮 (直式偏長)
  dounan: [[34,4],[68,8],[76,42],[64,96],[28,92],[22,52]],
  // 虎尾鎮 (橫向寬展)
  huwei: [[6,34],[42,18],[94,24],[96,66],[54,82],[8,68]],
  // 西螺鎮 (橫向長條)
  xiluo: [[4,38],[46,22],[96,28],[92,68],[48,78],[8,66]],
  // 土庫鎮 (斜角不規則)
  tuku: [[16,28],[58,12],[92,34],[82,78],[38,88],[10,58]],
  // 北港鎮 (彎月不規則)
  beigang: [[12,42],[44,18],[88,16],[94,48],[68,84],[24,80]],
  // 古坑鄉 (大型直式山區)
  gukeng: [[38,4],[72,12],[88,46],[76,94],[34,96],[18,62],[24,26]],
  // 大埤鄉 (不規則方圓)
  dapi: [[14,22],[64,14],[90,44],[78,86],[26,82],[8,48]],
  // 莿桐鄉 (橫向舒展)
  citong: [[8,32],[56,18],[94,30],[88,74],[40,80],[10,60]],
  // 林內鄉 (三角山麓)
  linnei: [[24,14],[78,10],[94,54],[66,90],[18,74]],
  // 二崙鄉 (橫向長形)
  erlun: [[4,36],[52,20],[96,32],[90,72],[44,80],[8,64]],
  // 崙背鄉 (斜方不規則)
  lunbei: [[14,24],[72,14],[94,46],[76,84],[22,78],[8,46]],
  // 麥寮鄉 (海線直式)
  mailiao: [[28,6],[78,10],[88,48],[68,94],[22,88],[14,44]],
  // 東勢鄉 (直式多邊)
  dongshi: [[30,8],[74,14],[84,56],[62,92],[20,84],[16,42]],
  // 褒忠鄉 (緊湊不規則)
  baozhong: [[20,18],[76,16],[90,52],[66,88],[22,80],[10,48]],
  // 臺西鄉 (海口直長)
  taixi: [[32,4],[74,12],[82,54],[64,96],[24,90],[18,46]],
  // 元長鄉 (直式微斜)
  yuanchang: [[28,6],[72,12],[86,52],[66,94],[22,86],[16,44]],
  // 四湖鄉 (海線長條)
  sihu: [[26,6],[76,8],[86,48],[70,94],[24,90],[14,50]],
  // 口湖鄉 (海口不規則)
  kouhu: [[24,8],[72,14],[88,46],[74,92],[30,96],[14,62]],
  // 水林鄉 (橫向寬幅)
  shuilin: [[6,30],[50,16],[94,28],[88,76],[46,84],[10,66]]
};

export function drawTownWatermark(ctx, townId, townName, box) {
  const pts = TOWN_SHAPES[townId] || TOWN_SHAPES.douliu;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const [x, y] of pts) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }

  const sw = Math.max(1, maxX - minX);
  const sh = Math.max(1, maxY - minY);
  // Uniform scale preserves exact aspect ratio for portrait, landscape, and irregular townships
  const scale = Math.min(box.w / sw, box.h / sh);
  const drawW = sw * scale;
  const drawH = sh * scale;
  const ox = box.x + (box.w - drawW) / 2 - minX * scale;
  const oy = box.y + (box.h - drawH) / 2 - minY * scale;

  ctx.save();
  ctx.beginPath();
  pts.forEach(([x, y], i) => {
    const px = ox + x * scale;
    const py = oy + y * scale;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.closePath();

  // Subtle translucent fill + topographic dashed outline
  ctx.fillStyle = 'rgba(255, 255, 255, 0.055)';
  ctx.fill();

  ctx.setLineDash([8, 6]);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = 'rgba(231, 154, 46, 0.22)';
  ctx.stroke();

  // Subtle centered township watermark label inside shape
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.font = '900 44px "Noto Sans TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(townName, box.x + box.w / 2, box.y + box.h / 2 + 16);
  ctx.restore();
}
