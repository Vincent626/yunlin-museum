const KEYS = {
  realms: 'yl_nut_realms_v1',
  towns: 'yl_nut_towns_v1',
  vouchers: 'yl_nut_vouchers_v1',
  card: 'yl_nut_card_v1',
  blessings: 'yl_nut_blessings_v1',
  votes: 'yl_nut_issue_votes_v1',
  owner: 'yl_nut_owner_v1',
  draft: 'yl_nut_pass_draft_v1'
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

export function loadAppState() {
  return {
    realmsDone: readJson(KEYS.realms, {}),
    townsDone: readJson(KEYS.towns, {}),
    vouchers: readJson(KEYS.vouchers, {}),
    card: readJson(KEYS.card, null),
    blessings: readJson(KEYS.blessings, []),
    votes: readJson(KEYS.votes, {})
  };
}

export function saveRealmsDone(realmsDone) {
  writeJson(KEYS.realms, realmsDone);
}

export function saveTownsDone(townsDone) {
  writeJson(KEYS.towns, townsDone);
}

export function saveVouchers(vouchers) {
  writeJson(KEYS.vouchers, vouchers);
}

export function saveCard(card) {
  const existing = readJson(KEYS.card, null);
  const serial = card.serial || existing?.serial || String(Math.floor(1000 + Math.random() * 9000));
  const payload = { ...card, serial, updatedAt: Date.now() };
  writeJson(KEYS.card, payload);
  return payload;
}

// Stores account data as given; unlike saveCard it does not mark the card as newly edited.
export function saveAccountData({ owner, realmsDone, townsDone, vouchers, card }) {
  writeJson(KEYS.owner, owner);
  writeJson(KEYS.realms, realmsDone);
  writeJson(KEYS.towns, townsDone);
  writeJson(KEYS.vouchers, vouchers);
  writeJson(KEYS.card, card);
}

export function loadOwner() {
  return readJson(KEYS.owner, null);
}

const DRAFT_TTL = 15 * 60_000;

// Remembers, across the trip to LINE, that the stored card was just made by this visitor.
export function markPassDraft() {
  writeJson(KEYS.draft, Date.now());
}

export function hasPassDraft() {
  return Date.now() - readJson(KEYS.draft, 0) < DRAFT_TTL;
}

export function clearPassDraft() {
  localStorage.removeItem(KEYS.draft);
}

export function saveBlessings(list) {
  writeJson(KEYS.blessings, list.slice(0, 20));
}

export function saveVotes(votes) {
  writeJson(KEYS.votes, votes);
}

export function clearAllStorage() {
  Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
}
