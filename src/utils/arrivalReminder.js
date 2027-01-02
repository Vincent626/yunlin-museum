// Reminds once per bus. The feed has no plate for a stop's ETA, so the bus counts as gone
// when the ETA jumps back up, or when nothing has been close for a while.
const NEAR_MINS = 3;
const NEXT_BUS_MINS = 8; // above small ETA wobbles such as 3 -> 4 -> 3
const GONE_MS = 10 * 60 * 1000;

// state: the previous return value's state, or null. stop: the watched stop's current entry.
export function checkArrival(state, watched, stop, now = Date.now()) {
  const key = `${watched.routeId}|${watched.dir}|${watched.stopUid}`;
  const same = state?.key === key ? state : { key, lastNear: null };
  const mins = stop?.status === 'live' ? stop.mins : null;

  if (mins != null && mins <= NEAR_MINS) {
    const notify = same.lastNear == null || now - same.lastNear > GONE_MS;
    return { state: { key, lastNear: now }, notify };
  }
  if (mins != null && mins >= NEXT_BUS_MINS) return { state: { key, lastNear: null }, notify: false };
  return { state: same, notify: false };
}
