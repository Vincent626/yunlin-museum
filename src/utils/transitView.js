// Picks the selected station's trains out of the shared /api/transit payload, so switching
// stations needs no request and never shows another station's trains.
export function stationKeyOf(station) {
  return station?.id?.startsWith('tra-') ? station.id.slice(4) : 'douliu';
}

export function viewForStation(transit, stationKey) {
  if (!transit) return null;
  const board = transit.traByStation?.[stationKey];
  if (board) {
    return { ...transit, tra: board, freshness: { ...transit.freshness, tra: board.updatedAt } };
  }
  if (transit.station?.key === stationKey) return transit;
  return { ...transit, tra: null, freshness: { ...transit.freshness, tra: null } };
}

// Keep showing good data when a refresh comes back with only the bare fallback.
export function mergeTransit(prev, next) {
  return prev?.traByStation && !next?.traByStation ? prev : next;
}

export function freshnessLabel(iso, now = Date.now()) {
  if (!iso) return null;
  const mins = Math.max(0, Math.floor((now - Date.parse(iso)) / 60000));
  return mins < 2 ? 'TDX 即時' : `${mins} 分鐘前更新`;
}
