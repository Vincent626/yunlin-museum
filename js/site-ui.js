import { getCard, getStarsCount, getVouchers } from './storage.js';
import { REALMS } from './data.js';

export function renderHeader(activePage) {
  const host = document.getElementById('head');
  if (!host) return;

  const card = getCard();
  const stars = getStarsCount();
  const redeemedCount = Object.values(getVouchers()).filter((v) => v.status === 'redeemed').length;

  const navItems = [
    { href: './index.html', key: 'home', label: '六境地圖' },
    { href: './gifts.html', key: 'gifts', label: `20件城市禮物 (${redeemedCount}/20)` },
    { href: './issues.html', key: 'issues', label: '地方議題' },
    { href: './pass.html', key: 'pass', label: card ? `堅果證 ★${stars}/${REALMS.length}` : '領取堅果證' }
  ];

  host.innerHTML = `
    <div class="site-head-inner">
      <a class="brand" href="./index.html">
        <img src="./assets/icon.svg" alt="六境雲林">
        <span>六境雲林 <em>雲林堅果證</em></span>
      </a>
      <nav class="head-nav" aria-label="主導覽">
        ${navItems
          .map(
            (n) =>
              `<a class="nav-pill ${activePage === n.key ? 'active' : ''}" href="${n.href}">${n.label}</a>`
          )
          .join('')}
      </nav>
    </div>
  `;
}

export function registerPWA() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

export function showToast(msg) {
  let el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.className = 'toast';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(el._timer);
  el._timer = setTimeout(() => {
    el.hidden = true;
  }, 2600);
}

export function realmSvgArt(realm, done = false) {
  const icons = {
    yun: `
      <path d="M14 82 L44 36 L64 64 L82 40 L108 82 Z" fill="#005B55" stroke="#1A1A1A" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M22 40 Q35 28 48 36 Q60 24 74 36 Q88 30 96 42 Q86 52 70 50 Q52 54 34 50 Z" fill="#FFFFFF" stroke="#1A1A1A" stroke-width="3"/>
    `,
    lin: `
      <rect x="26" y="44" width="68" height="40" fill="#FFFFFF" stroke="#1A1A1A" stroke-width="3.5" rx="4"/>
      <path d="M20 44 L60 18 L100 44 Z" fill="#E79A2E" stroke="#1A1A1A" stroke-width="3.5" stroke-linejoin="round"/>
      <circle cx="34" cy="70" r="14" fill="#2E7D5B" stroke="#1A1A1A" stroke-width="3"/>
      <circle cx="88" cy="72" r="12" fill="#2E7D5B" stroke="#1A1A1A" stroke-width="3"/>
    `,
    xi: `
      <path d="M16 74 L104 74" stroke="#1A1A1A" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M22 74 Q41 36 60 74 Q79 36 98 74" fill="none" stroke="#E79A2E" stroke-width="7" stroke-linecap="round"/>
      <path d="M22 74 Q41 36 60 74 Q79 36 98 74" fill="none" stroke="#1A1A1A" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M14 88 Q40 82 60 88 T106 88" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>
    `,
    hai: `
      <path d="M14 70 Q38 58 60 70 T106 70 L106 94 L14 94 Z" fill="#E79A2E" stroke="#1A1A1A" stroke-width="3.5"/>
      <circle cx="60" cy="40" r="16" fill="#E79A2E" stroke="#1A1A1A" stroke-width="3.5"/>
      <path d="M32 54 Q45 46 54 54 M66 50 Q78 42 88 50" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
    `,
    tian: `
      <path d="M16 84 Q60 54 104 84 L104 94 L16 94 Z" fill="#005B55" stroke="#1A1A1A" stroke-width="3.5"/>
      <path d="M36 74 V38 M48 72 V32 M60 70 V28 M72 72 V32 M84 74 V38" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="60" cy="24" r="7" fill="#FFFFFF" stroke="#1A1A1A" stroke-width="2.5"/>
    `,
    miao: `
      <path d="M18 46 Q60 20 102 46 L94 54 L26 54 Z" fill="#E79A2E" stroke="#1A1A1A" stroke-width="3.5" stroke-linejoin="round"/>
      <rect x="34" y="54" width="52" height="32" fill="#FFFFFF" stroke="#1A1A1A" stroke-width="3.5"/>
      <circle cx="60" cy="70" r="9" fill="#B33A2B" stroke="#1A1A1A" stroke-width="3"/>
    `
  };

  return `
    <svg viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="120" height="100" fill="${realm.id === 'yun' ? '#D9E4E2' : realm.color}"/>
      ${icons[realm.id] || ''}
      <rect x="8" y="8" width="28" height="28" rx="8" fill="#FFFFFF" stroke="#1A1A1A" stroke-width="2.5"/>
      <text x="22" y="27" text-anchor="middle" font-size="16" font-weight="900" fill="#1A1A1A">${realm.char}</text>
      ${done ? `<circle cx="100" cy="22" r="12" fill="#E79A2E" stroke="#1A1A1A" stroke-width="2.5"/><text x="100" y="27" text-anchor="middle" font-size="14" font-weight="900" fill="#1A1A1A">★</text>` : ''}
    </svg>
  `;
}

export function qrSvg(seed = 'YL-2026') {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  let cells = '';
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 7; c++) {
      const corner = (r < 2 && c < 2) || (r < 2 && c > 4) || (r > 4 && c < 2);
      const bit = corner || ((hash >> ((r * 7 + c) % 24)) & 1);
      if (bit) cells += `<rect x="${c * 12 + 8}" y="${r * 12 + 8}" width="10" height="10" fill="#1A1A1A"/>`;
    }
  }
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-label="電子兌換券 QR Code">${cells}</svg>`;
}
