import { useEffect, useState } from 'react';
import { VISIT_SOURCES } from '../utils/visitSource';

const RANGES = [
  [1, '今天'],
  [7, '近 7 天'],
  [30, '近 30 天']
];

export default function VisitStatsPanel() {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  const [days, setDays] = useState(7);

  useEffect(() => {
    fetch('/api/visit', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('failed'))))
      .then(setData)
      .catch(() => setFailed(true));
  }, []);

  if (failed) return <p className="py-8 text-center text-sm font-bold text-[#5A6B69]">暫時讀不到來源統計，請稍後再試</p>;
  if (!data) return <p className="py-8 text-center text-sm font-bold text-[#5A6B69]">讀取中…</p>;

  const since = new Date(Date.parse(data.today) - (days - 1) * 86400_000).toISOString().slice(0, 10);
  const totals = {};
  data.rows
    .filter((r) => r.date >= since)
    .forEach((r) => {
      const t = (totals[r.source] ||= { visits: 0, fresh: 0 });
      t.visits += r.visits;
      t.fresh += r.newVisitors;
    });
  const list = Object.entries(totals).sort((a, b) => b[1].visits - a[1].visits);
  const sum = list.reduce((n, [, t]) => n + t.visits, 0);
  const fresh = list.reduce((n, [, t]) => n + t.fresh, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {RANGES.map(([n, label]) => (
          <button
            key={n}
            type="button"
            onClick={() => setDays(n)}
            aria-pressed={days === n}
            className={`rounded-xl px-3.5 py-2 text-xs font-black cursor-pointer ${
              days === n ? 'bg-[#085A53] text-white' : 'bg-[#F5F7F6] text-[#5A6B69]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <p className="text-sm font-bold text-[#16201F]">
        共 {sum} 次造訪，其中 {fresh} 次是第一次來
      </p>
      {list.length === 0 && <p className="text-sm text-[#5A6B69]">這段期間還沒有資料</p>}
      <ul className="space-y-3">
        {list.map(([id, t]) => (
          <li key={id}>
            <div className="flex flex-wrap justify-between gap-x-3 text-xs font-bold text-[#16201F]">
              <span>{VISIT_SOURCES[id] || id}</span>
              <span>
                {t.visits} 次（{Math.round((t.visits / sum) * 100)}%）・新訪客 {t.fresh}
              </span>
            </div>
            <div className="mt-1 h-2 rounded-full bg-[#E9F3F1]">
              <div className="h-2 rounded-full bg-[#085A53]" style={{ width: `${(t.visits / sum) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
      <p className="text-xs leading-relaxed text-[#5A6B69]">
        同一個分頁只算一次造訪；換裝置或清除瀏覽資料會再算成新訪客。貼文連結加上 ?from=ig、?from=fb、?from=threads 或 ?from=line，判斷會更準。
      </p>
    </div>
  );
}
