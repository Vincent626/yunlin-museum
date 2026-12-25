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
      return `<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="#085A53" stroke-width="2.5" stroke-dasharray="6 6" opacity="0.35"/>`;
    })
    .join('');

  const nodes = REALMS.map((r) => {
    const done = isRealmDone(r.id);
    const { x, y } = r.iso;
    const pinColor = r.id === 'yun' ? '#6E8582' : r.color;
    return `
      <g class="iso-node" data-realm="${r.id}" tabindex="0" role="button" aria-label="進入 ${r.name}（${done ? '已亮星' : '待探索'}）">
        ${!done ? `<circle class="pulse-ring" cx="${x}" cy="${y}" r="22" fill="none" stroke="${pinColor}" stroke-width="2.5"/>` : ''}
        <circle cx="${x}" cy="${y + 4}" r="25" fill="rgba(8, 90, 83, 0.14)"/>
        <circle cx="${x}" cy="${y}" r="24" fill="${done ? '#E79A2E' : '#FFFFFF'}" stroke="${pinColor}" stroke-width="3.5"/>
        <text x="${x}" y="${y + 7}" text-anchor="middle" font-size="20" font-weight="900" fill="${done ? '#FFFFFF' : pinColor}">${r.char}</text>
        <g transform="translate(${x}, ${y + 38})">
          <rect x="-46" y="-12" width="92" height="24" rx="12" fill="${done ? '#085A53' : '#FFFFFF'}" stroke="#DCE5E3" stroke-width="1.5"/>
          <text x="0" y="4" text-anchor="middle" font-size="12" font-weight="800" fill="${done ? '#FFFFFF' : '#16201F'}">${r.char}境${done ? ' ★' : ''}</text>
        </g>
      </g>
    `;
  }).join('');

  container.innerHTML = `
    <svg class="iso-svg" viewBox="0 0 900 460" preserveAspectRatio="xMidYMid meet" role="img" aria-label="六境雲林互動地圖">
      <defs>
        <linearGradient id="landGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#E7F1EF"/>
          <stop offset="100%" stop-color="#D7E8E4"/>
        </linearGradient>
        <linearGradient id="seaGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#D6EAEF"/>
          <stop offset="100%" stop-color="#E8F3F5"/>
        </linearGradient>
      </defs>

      <!-- Coastline -->
      <path d="M0 0 L220 0 Q188 150 212 260 Q228 360 165 460 L0 460 Z" fill="url(#seaGrad)"/>

      <!-- Yunlin Landmass -->
      <path d="M215 44 L695 62 L855 182 L832 412 L182 432 Q222 308 196 190 Z" fill="url(#landGrad)" stroke="#C2D7D2" stroke-width="2"/>

      <!-- Mountain Foothills -->
      <path d="M675 162 L770 104 L848 186 L828 408 L662 398 Z" fill="#CEE2DC" opacity="0.75"/>

      <!-- Zhuoshui River -->
      <path d="M188 94 Q360 56 520 82 T818 94" fill="none" stroke="#5FA7B3" stroke-width="12" stroke-linecap="round" opacity="0.55"/>
      <text x="355" y="64" font-size="12" font-weight="800" fill="#2E7D8A">濁水溪</text>
      <text x="86" y="230" font-size="12" font-weight="800" fill="#1B4F6E" opacity="0.75">台灣海峽</text>

      <!-- Connecting Routes -->
      ${routeLines}

      <!-- 6 Realm Pins -->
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
