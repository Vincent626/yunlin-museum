import { REALMS } from './data.js';
import { isRealmDone } from './storage.js';

export function renderIsoMap(container, onPickRealm) {
  if (!container) return;

  const routes = [
    ['hai', 'miao'],
    ['hai', 'tian'],
    ['tian', 'xi'],
    ['tian', 'lin'],
    ['lin', 'yun'],
    ['miao', 'tian']
  ];
  const byId = Object.fromEntries(REALMS.map((r) => [r.id, r]));

  const routeLines = routes
    .map(([a, b]) => {
      const p1 = byId[a].iso;
      const p2 = byId[b].iso;
      return `<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="#1A1A1A" stroke-width="4" stroke-dasharray="8 7" opacity="0.45"/>`;
    })
    .join('');

  const nodes = REALMS.map((r) => {
    const done = isRealmDone(r.id);
    const { x, y } = r.iso;
    return `
      <g class="iso-node" data-realm="${r.id}" tabindex="0" role="button" aria-label="進入 ${r.name}（${done ? '已亮星' : '待探索'}）">
        ${!done ? `<circle class="pulse-ring" cx="${x}" cy="${y}" r="24" fill="none" stroke="${r.color === '#F2F5F4' ? '#005B55' : r.color}" stroke-width="3"/>` : ''}
        <polygon points="${x},${y + 20} ${x + 38},${y} ${x},${y - 20} ${x - 38},${y}" fill="${done ? '#E79A2E' : '#FFFFFF'}" stroke="#1A1A1A" stroke-width="3"/>
        <polygon points="${x - 38},${y} ${x},${y + 20} ${x},${y + 32} ${x - 38},${y + 12}" fill="#005B55" stroke="#1A1A1A" stroke-width="3"/>
        <polygon points="${x + 38},${y} ${x},${y + 20} ${x},${y + 32} ${x + 38},${y + 12}" fill="#1A1A1A" opacity="0.88" stroke="#1A1A1A" stroke-width="3"/>
        <circle cx="${x}" cy="${y - 10}" r="18" fill="${r.color === '#F2F5F4' ? '#005B55' : r.color}" stroke="#1A1A1A" stroke-width="3"/>
        <text x="${x}" y="${y - 4}" text-anchor="middle" font-size="16" font-weight="900" fill="#FFFFFF">${r.char}</text>
        <g transform="translate(${x}, ${y + 46})">
          <rect x="-46" y="-13" width="92" height="26" rx="13" fill="${done ? '#1A1A1A' : '#FFFFFF'}" stroke="#1A1A1A" stroke-width="2.5"/>
          <text x="0" y="4" text-anchor="middle" font-size="12" font-weight="900" fill="${done ? '#E79A2E' : '#1A1A1A'}">${r.char}境${done ? ' ★' : ''}</text>
        </g>
      </g>
    `;
  }).join('');

  container.innerHTML = `
    <svg class="iso-svg" viewBox="0 0 900 460" preserveAspectRatio="xMidYMid meet" role="img" aria-label="六境雲林 2.5D 互動地圖">
      <path d="M0 0 L215 0 Q185 140 210 260 Q225 360 160 460 L0 460 Z" fill="#C9E2E8"/>
      <path d="M215 38 L690 58 L860 180 L835 415 L180 435 Q220 310 195 190 Z" fill="#E9F2EC" stroke="#1A1A1A" stroke-width="4" stroke-linejoin="round"/>
      <path d="M675 160 L770 100 L852 185 L830 410 L660 400 Z" fill="#CBE0D8" stroke="#1A1A1A" stroke-width="3" stroke-linejoin="round"/>
      <path d="M185 92 Q360 52 520 80 T820 92" fill="none" stroke="#2E7D8A" stroke-width="16" stroke-linecap="round" opacity="0.85"/>
      <text x="360" y="62" font-size="13" font-weight="900" fill="#1B4F6E">濁水溪</text>
      ${routeLines}
      ${nodes}
    </svg>
  `;

  container.querySelectorAll('.iso-node').forEach((node) => {
    const pick = () => onPickRealm(node.dataset.realm);
    node.addEventListener('click', pick);
    node.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        pick();
      }
    });
  });
}
