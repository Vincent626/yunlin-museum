const KEYS = {
  realms: 'yl_nut_realms_v1',
  vouchers: 'yl_nut_vouchers_v1',
  card: 'yl_nut_card_v1',
  blessings: 'yl_nut_blessings_v1',
  votes: 'yl_nut_issue_votes_v1'
};

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore storage quota errors
  }
}

export function getRealmsDone() {
  return readJson(KEYS.realms, {});
}

export function isRealmDone(realmId) {
  return Boolean(getRealmsDone()[realmId]);
}

export function completeRealm(realmId) {
  const all = getRealmsDone();
  const fresh = !all[realmId];
  all[realmId] = { at: Date.now() };
  writeJson(KEYS.realms, all);
  return { fresh, at: all[realmId].at, stars: Object.keys(all).length };
}

export function getStarsCount() {
  return Object.keys(getRealmsDone()).length;
}

export function getVouchers() {
  return readJson(KEYS.vouchers, {});
}

export function claimVoucher(townId) {
  const all = getVouchers();
  if (!all[townId]) {
    all[townId] = { status: 'claimed', claimedAt: Date.now() };
    writeJson(KEYS.vouchers, all);
  }
  return all[townId];
}

export function redeemVoucher(townId) {
  const all = getVouchers();
  all[townId] = {
    ...(all[townId] || { claimedAt: Date.now() }),
    status: 'redeemed',
    redeemedAt: Date.now()
  };
  writeJson(KEYS.vouchers, all);
  return all[townId];
}

export function clearAllProgress() {
  localStorage.removeItem(KEYS.realms);
  localStorage.removeItem(KEYS.vouchers);
  localStorage.removeItem(KEYS.blessings);
  localStorage.removeItem(KEYS.votes);
}

export function getCard() {
  return readJson(KEYS.card, null);
}

export function saveCard(card) {
  const existing = getCard();
  const serial = card.serial || existing?.serial || String(Math.floor(1000 + Math.random() * 9000));
  const payload = { ...card, serial, updatedAt: Date.now() };
  writeJson(KEYS.card, payload);
  return payload;
}

export function getUserBlessings() {
  return readJson(KEYS.blessings, []);
}

export function addUserBlessing(text) {
  const list = getUserBlessings();
  const item = { text, at: Date.now() };
  list.unshift(item);
  writeJson(KEYS.blessings, list.slice(0, 20));
  return list;
}

export function getIssueVotes() {
  return readJson(KEYS.votes, {});
}

export function toggleIssueVote(issueId) {
  const votes = getIssueVotes();
  if (votes[issueId]) delete votes[issueId];
  else votes[issueId] = Date.now();
  writeJson(KEYS.votes, votes);
  return votes;
}
