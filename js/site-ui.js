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
    { href: './douliu-mvp/index.html', key: 'douliu', label: '斗六首發' },
    { href: './gifts.html', key: 'gifts', label: `20件禮物 (${redeemedCount}/20)` },
    { href: './issues.html', key: 'issues', label: '地方議題' },
    { href: './pass.html', key: 'pass', label: card ? `堅果證 ★${stars}/${REALMS.length}` : '領取堅果證', cta: true }
  ];

  host.innerHTML = `
    <div class="site-head-inner">
      <a class="brand" href="./index.html">
        <img class="brand-ci" src="./assets/new-yunlin.jpg" alt="新雲林 NEW YUNLIN 拚拚拚">
        <div class="brand-text">
          <strong>六境雲林・雲林堅果證</strong>
          <span>在地人才 × 新世代戰力</span>
        </div>
      </a>
      <nav class="head-nav" aria-label="主導覽">
        ${navItems
          .map(
            (n) =>
              `<a class="nav-pill ${n.cta ? 'cta' : ''} ${activePage === n.key ? 'active' : ''}" href="${n.href}">${n.label}</a>`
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

export function qrSvg(seed = 'YL-2026') {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  let cells = '';
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 7; c++) {
      const corner = (r < 2 && c < 2) || (r < 2 && c > 4) || (r > 4 && c < 2);
      const bit = corner || ((hash >> ((r * 7 + c) % 24)) & 1);
      if (bit) cells += `<rect x="${c * 12 + 8}" y="${r * 12 + 8}" width="10" height="10" rx="2" fill="#085A53"/>`;
    }
  }
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-label="電子兌換券 QR Code">${cells}</svg>`;
}
