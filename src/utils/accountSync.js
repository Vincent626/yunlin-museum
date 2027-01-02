// Decides what this device may contribute when a LINE account signs in.
const DEFAULT_NAME = '雲林旅人';

// An untouched card must not replace the one a returning visitor saved earlier.
export function isDraftWorthKeeping({ name, photoDataUrl }) {
  const clean = String(name || '').trim();
  return Boolean(photoDataUrl) || (clean !== '' && clean !== DEFAULT_NAME);
}

const EMPTY = { realmsDone: {}, townsDone: {}, vouchers: {}, card: null };

// `owner` is the serial of the account the stored data belongs to. Data saved before
// owners were recorded still shows it through the official serial on the card.
// `keepDraft` is set when a visitor signs in right after making a card: that card then wins.
export function planSignIn({ owner, local, user, keepDraft = false }) {
  const savedOwner = owner || (local.card?.serial?.startsWith('YL-') ? local.card.serial : null);
  if (savedOwner && savedOwner !== user.serial) return { ...EMPTY };

  const { realmsDone, townsDone, vouchers } = local;
  const cloudCardSaved = Boolean(user.card?.updatedAt);
  const card = !savedOwner && cloudCardSaved && !(keepDraft && local.card) ? user.card : local.card;
  return { realmsDone, townsDone, vouchers, card };
}
