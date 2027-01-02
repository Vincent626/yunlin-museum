// The player's battle faction: chosen explicitly, then locked for the (Taipei) day once they score.
const FACTION_KEY = 'yunlin_my_faction_v1';
const LOCK_KEY = 'yunlin_my_faction_lock_v1';
const REALM_IDS = ['yun', 'lin', 'xi', 'hai', 'tian', 'miao'];

// Used when the browser blocks storage, so the choice at least lasts for this visit.
const memory = {};

function read(key) {
  try {
    return localStorage.getItem(key) ?? memory[key] ?? null;
  } catch {
    return memory[key] ?? null;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    memory[key] = value;
  }
}

// Same day boundary as the server's battle_date.
export function taipeiToday() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei' }).format(new Date());
}

export function loadFaction() {
  let lock = null;
  try {
    lock = JSON.parse(read(LOCK_KEY) || 'null');
  } catch {
    lock = null;
  }
  if (lock?.date === taipeiToday() && REALM_IDS.includes(lock.realmId)) {
    return { realmId: lock.realmId, locked: true };
  }
  const saved = read(FACTION_KEY);
  return { realmId: REALM_IDS.includes(saved) ? saved : null, locked: false };
}

// Returns the faction in force afterwards; a locked faction never changes.
export function chooseFaction(realmId) {
  const current = loadFaction();
  if (!current.locked && REALM_IDS.includes(realmId)) write(FACTION_KEY, realmId);
  return loadFaction();
}

// Takes over the lock the server holds for a signed-in player, e.g. set on another device.
// Returns true when that changed the faction this device was using.
export function adoptServerFaction({ myRealmId, date }) {
  if (!REALM_IDS.includes(myRealmId) || date !== taipeiToday()) return false;
  const before = loadFaction();
  if (before.locked && before.realmId === myRealmId) return false;
  write(FACTION_KEY, myRealmId);
  write(LOCK_KEY, JSON.stringify({ date, realmId: myRealmId }));
  return Boolean(before.realmId) && before.realmId !== myRealmId;
}

export function lockFaction() {
  const current = loadFaction();
  if (current.realmId && !current.locked) {
    write(FACTION_KEY, current.realmId);
    write(LOCK_KEY, JSON.stringify({ date: taipeiToday(), realmId: current.realmId }));
  }
  return loadFaction();
}
