import { REALMS, TOWNS_20, BLESSINGS } from './data.js';
import {
  getStarsCount,
  isRealmDone,
  completeRealm,
  getVouchers,
  claimVoucher,
  redeemVoucher,
  getUserBlessings,
  addUserBlessing,
  getCard
} from './storage.js';
import { renderHeader, registerPWA, showToast, qrSvg } from './site-ui.js';
import { renderIsoMap } from './map25d.js';
import { mountGame } from './games.js';

const $ = (id) => document.getElementById(id);
let cleanupGame = null;
let currentRealm = null;
let currentTownId = null;

function renderMain() {
  renderHeader('home');
  const stars = getStarsCount();
  $('progressPill').textContent = `堅果證 ★ ${stars} / ${REALMS.length}`;
  $('allBanner').hidden = stars < REALMS.length;

  renderIsoMap($('isoViewport'), openRealm);

  const flagsEl = $('flags');
  flagsEl.innerHTML = REALMS.map((r) => {
    const done = isRealmDone(r.id);
    const townCount = TOWNS_20.filter((t) => t.realm === r.id).length;
    const rc = r.id === 'yun' ? '#6E8582' : r.color;
    return `
      <li>
        <button type="button" class="realm-card ${done ? 'done' : ''}" style="--rc:${rc};" data-realm="${r.id}">
          <div class="realm-card-top">
            <span class="realm-badge">${r.char}</span>
            <span class="realm-status">${done ? '★ 已亮星' : `${townCount} 鄉鎮文化徑`}</span>
          </div>
          <div>
            <h3>${r.name}</h3>
            <p>${r.subtitle}</p>
          </div>
        </button>
      </li>
    `;
  }).join('');

  flagsEl.querySelectorAll('.realm-card').forEach((btn) => {
    btn.addEventListener('click', () => openRealm(btn.dataset.realm));
  });
}

function openRealm(realmId) {
  const realm = REALMS.find((r) => r.id === realmId);
  if (!realm) return;
  currentRealm = realm;

  if (cleanupGame) {
    cleanupGame();
    cleanupGame = null;
  }

  const realmTowns = TOWNS_20.filter((t) => t.realm === realm.id);
  currentTownId = realmTowns[0]?.id || null;

  $('townModal').hidden = false;
  $('mIcon').textContent = realm.char;
  $('mIcon').style.background = realm.id === 'yun' ? '#6E8582' : realm.color;
  $('mStation').textContent = `地景六境・${realm.char}境`;
  $('mTitle').textContent = realm.name;
  $('mTheme').textContent = `涵蓋鄉鎮：${realm.subtitle}`;

  renderTownChips(realmTowns);
  renderSelectedTown();

  $('mMissionTitle').textContent = realm.mission.title;
  $('mVoucherBox').hidden = !isRealmDone(realm.id);
  if (isRealmDone(realm.id)) {
    renderVoucherBox();
  }

  cleanupGame = mountGame(
    realm,
    $('mGameStage'),
    (p, label) => {
      $('mHudBar').style.setProperty('--p', `${Math.round(p * 100)}%`);
      $('mHudText').textContent = label;
    },
    () => {
      const res = completeRealm(realm.id);
      if (currentTownId) claimVoucher(currentTownId);
      $('mVoucherBox').hidden = false;
      renderVoucherBox();
      renderMain();
      showToast(res.fresh ? `點亮「${realm.char}境」一星！電子兌換券已領取` : `已完成「${realm.char}境」任務！`);
    }
  );
}

function renderTownChips(towns) {
  const vouchers = getVouchers();
  const host = $('mTownChips');
  host.innerHTML = towns
    .map((t) => {
      const v = vouchers[t.id];
      const cls = [
        'town-chip',
        t.id === currentTownId ? 'active' : '',
        v?.status === 'redeemed' ? 'redeemed' : ''
      ]
        .filter(Boolean)
        .join(' ');
      return `<button type="button" class="${cls}" data-town="${t.id}">${t.name}${v?.status === 'redeemed' ? ' ✓' : ''}</button>`;
    })
    .join('');

  host.querySelectorAll('.town-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentTownId = btn.dataset.town;
      renderTownChips(towns);
      renderSelectedTown();
      if (isRealmDone(currentRealm.id)) {
        claimVoucher(currentTownId);
        renderVoucherBox();
      }
    });
  });
}

function renderSelectedTown() {
  const town = TOWNS_20.find((t) => t.id === currentTownId);
  if (!town) return;
  $('mSitePlace').textContent = `文化徑：${town.trail}（${town.route}）`;
  $('mSiteTime').textContent = `在地帶路：${town.guide}`;
  $('mSiteHighlight').textContent = `城市禮物：${town.gift}｜庫存：${town.stock}`;
}

function renderVoucherBox() {
  const town = TOWNS_20.find((t) => t.id === currentTownId);
  if (!town) return;
  const v = getVouchers()[town.id] || claimVoucher(town.id);
  const card = getCard();
  const isRedeemed = v.status === 'redeemed';

  $('mQrFrame').innerHTML = qrSvg(`${town.id}-${card?.serial || '0000'}`);
  $('mVoucherTitle').textContent = isRedeemed ? `✅ 已兌換：${town.gift}` : `🎫 3. 電子兌換券：${town.gift}`;
  $('mVoucherSub').textContent = isRedeemed
    ? `核銷時間：${new Date(v.redeemedAt).toLocaleString('zh-TW')}｜堅果證已亮星 ★`
    : `到合作農會／店家出示 QR Code 或輸入店員確認碼（示範碼 8888）即可兌換`;

  $('mRedeemForm').hidden = isRedeemed;
}

function closeTown() {
  if (cleanupGame) {
    cleanupGame();
    cleanupGame = null;
  }
  currentRealm = null;
  $('townModal').hidden = true;
}

$('mRedeemForm').addEventListener('submit', (e) => {
  e.preventDefault();
  if (!currentTownId) return;
  const code = $('mRedeemCode').value.trim();
  if (code && code !== '8888') {
    showToast('示範核銷碼為 8888（或留空直接模擬核銷）');
    return;
  }
  redeemVoucher(currentTownId);
  $('mRedeemCode').value = '';
  renderTownChips(TOWNS_20.filter((t) => t.realm === currentRealm.id));
  renderVoucherBox();
  renderMain();
  showToast('線下核銷完成！已收入城市禮物紀錄');
});

function openBlessingModal() {
  $('blessModal').hidden = false;
  renderBlessingsList();
}

function renderBlessingsList() {
  const userList = getUserBlessings();
  const listEl = $('blessOptions');
  const all = [
    ...userList.map((u) => ({ text: u.text, mine: true })),
    ...BLESSINGS.map((text) => ({ text, mine: false }))
  ];
  listEl.innerHTML = all
    .map(
      (b) => `
      <button type="button" class="bless-row">
        <span>${b.mine ? '🧡 ' : '🌿 '}${b.text}</span>
        <small style="color:var(--ci-green);font-weight:800;flex-shrink:0;">送出祝福</small>
      </button>
    `
    )
    .join('');

  listEl.querySelectorAll('.bless-row').forEach((btn) => {
    btn.addEventListener('click', () => {
      listEl.querySelectorAll('.bless-row').forEach((x) => x.classList.remove('picked'));
      btn.classList.add('picked');
      showToast('雲林收到你的祝福了！');
    });
  });
}

$('mClose').addEventListener('click', closeTown);
$('townModal').addEventListener('click', (e) => {
  if (e.target === $('townModal')) closeTown();
});

$('openBlessBtn').addEventListener('click', openBlessingModal);
$('bClose').addEventListener('click', () => {
  $('blessModal').hidden = true;
});
$('blessModal').addEventListener('click', (e) => {
  if (e.target === $('blessModal')) $('blessModal').hidden = true;
});

$('blessForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = $('blessInput');
  const val = input.value.trim();
  if (!val) return;
  addUserBlessing(val);
  input.value = '';
  renderBlessingsList();
  showToast('已把你的祝福釘上牆！');
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!$('townModal').hidden) closeTown();
    if (!$('blessModal').hidden) $('blessModal').hidden = true;
  }
});

registerPWA();
renderMain();
