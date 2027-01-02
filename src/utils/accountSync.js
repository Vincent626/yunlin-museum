// Decides what this device may contribute when a LINE account signs in.
const EMPTY = { realmsDone: {}, townsDone: {}, vouchers: {}, card: null };

// `owner` is the serial of the account the stored data belongs to. Data saved before
// owners were recorded still shows it through the official serial on the card.
export function planSignIn({ owner, local, user }) {
  const savedOwner = owner || (local.card?.serial?.startsWith('YL-') ? local.card.serial : null);
  if (savedOwner && savedOwner !== user.serial) return { ...EMPTY };

  const { realmsDone, townsDone, vouchers } = local;
  const cloudCardSaved = Boolean(user.card?.updatedAt);
  const card = !savedOwner && cloudCardSaved ? user.card : local.card;
  return { realmsDone, townsDone, vouchers, card };
}
