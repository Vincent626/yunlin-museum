// Batches cheer taps and sends one batch at a time. Taps stay counted until the server's
// new totals arrive, so the displayed score never drops back while a batch is in flight.
// `send` may return { retryAfterMs } when the server is busy; those taps are sent again later.
const MAX_BATCH = 25; // the API accepts at most 25 per call
const FLUSH_AT = 20;
const IDLE_MS = 1500; // keeps one player well under the API's 60 calls a minute

export function createCheerQueue({ send, onSettled, onChange }) {
  const batches = [];
  let inflight = null;
  let timer = null;
  let pausedUntil = 0;

  const waiting = () => batches.reduce((n, b) => n + b.taps, 0);

  async function flush() {
    clearTimeout(timer);
    if (inflight || batches.length === 0) return;
    const wait = pausedUntil - Date.now();
    if (wait > 0) {
      timer = setTimeout(flush, wait);
      return;
    }
    inflight = batches.shift();
    let result = null;
    try {
      result = await send(inflight);
    } catch {
      result = null;
    }
    if (result?.retryAfterMs) {
      pausedUntil = Date.now() + result.retryAfterMs;
      batches.unshift(inflight);
      result = null;
    }
    inflight = null;
    onSettled(result);
    onChange();
    if (batches.length > 0) await flush();
  }

  return {
    add(realmId) {
      const last = batches.at(-1);
      if (last?.realmId === realmId && last.taps < MAX_BATCH) last.taps += 1;
      else batches.push({ realmId, taps: 1 });
      onChange();
      clearTimeout(timer);
      if (waiting() >= FLUSH_AT) flush();
      else timer = setTimeout(flush, IDLE_MS);
    },
    pending: (realmId) =>
      [inflight, ...batches].reduce((n, b) => n + (b?.realmId === realmId ? b.taps : 0), 0),
    busy: () => Boolean(inflight),
    flush
  };
}
