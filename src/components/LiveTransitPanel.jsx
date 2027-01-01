import { useEffect, useState } from 'react';
import { TrainFront, Bus, RefreshCw, Clock, Sparkles } from 'lucide-react';
import { freshnessLabel, mergeTransit, viewForStation } from '../utils/transitView';

const STATION_OPTIONS = [
  { key: 'douliu', label: '斗六車站' },
  { key: 'dounan', label: '斗南車站' },
  { key: 'linnei', label: '林內車站' },
  { key: 'shiliu', label: '石榴車站' },
  { key: 'shigui', label: '石龜車站' }
];

export default function LiveTransitPanel({ defaultStation = 'douliu' }) {
  const initialKey = STATION_OPTIONS.some((s) => s.key === defaultStation) ? defaultStation : 'douliu';
  const [station, setStation] = useState(initialKey);
  const [transit, setTransit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const data = viewForStation(transit, station);

  async function loadTransit() {
    setLoading(true);
    try {
      const r = await fetch('/api/transit');
      if (r.ok) {
        const next = await r.json();
        setTransit((prev) => mergeTransit(prev, next));
      }
    } catch {
      // Ignore network errors silently
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (STATION_OPTIONS.some((s) => s.key === defaultStation)) {
      setStation(defaultStation);
    }
  }, [defaultStation]);

  useEffect(() => {
    if (open) loadTransit();
  }, [open]);

  const liveLabel = freshnessLabel(data?.freshness?.tra);

  return (
    <div className="rounded-2xl border border-[#BFDBFE] bg-white/90 p-3 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#1D4ED8] px-2.5 py-0.5 text-[11px] font-black text-white">
            <Clock className="h-3 w-3" /> 即時轉乘看板
          </span>
          <span className="text-xs font-extrabold text-[#1E3A8A]">
            高鐵快捷 201 × 臺鐵 × 好行 Y01
          </span>
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-1 text-xs font-black text-[#1D4ED8] hover:bg-[#DBEAFE] transition cursor-pointer"
        >
          {open ? '收合即時時刻表' : '查看即時班次 / 進站倒數'}
        </button>
      </div>

      {open && (
        <div className="pt-2 border-t border-[#DBEAFE] space-y-3">
          {/* Station Switcher + Refresh */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {STATION_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setStation(opt.key)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-black transition cursor-pointer ${
                    station === opt.key
                      ? 'bg-[#085A53] text-white'
                      : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-black ${
                  liveLabel ? 'bg-[#E4F4EA] text-[#12703C]' : 'bg-[#FEF5E6] text-[#A85F00]'
                }`}
              >
                {loading ? '更新中…' : liveLabel || '時刻表模式'}
              </span>
              <button
                type="button"
                onClick={() => loadTransit()}
                aria-label="重新整理班次"
                className="inline-flex items-center gap-1 rounded-lg border border-[#DCE5E3] bg-white px-2 py-1 text-[11px] font-bold text-[#085A53] cursor-pointer"
              >
                <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} /> 更新
              </button>
            </div>
          </div>

          {/* 3 Columns: Bus 201 + TRA + THSR */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {/* Bus 201 & Shuttles */}
            <div className="rounded-xl border border-[#DCE5E3] bg-[#F8FBFA] p-3 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-black text-[#085A53]">
                <Bus className="h-4 w-4 text-[#E79A2E]" /> 高鐵快捷 201 ＆ 台灣好行
              </div>
              <div className="text-[11px] text-[#5A6B69] space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span>往斗六／雲科大：</span>
                  <strong className="text-[#085A53]">
                    {data?.bus201?.toDouliu?.statusText || '約 25–40 分一班'}
                  </strong>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span>往高鐵雲林站：</span>
                  <strong className="text-[#085A53]">
                    {data?.bus201?.toThsr?.statusText || '經斗六火車站'}
                  </strong>
                </div>
                {(data?.shuttles || []).filter((sh) => !sh.discontinued).map((sh) => (
                  <div key={sh.id} className="flex items-center justify-between gap-2 pt-1 border-t border-[#E6ECEA]">
                    <span className="truncate">{sh.id}（{sh.operator}）</span>
                    <strong className="text-[#1D4ED8] shrink-0">
                      {sh.next?.statusText || '每日班次'}
                    </strong>
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-1 text-[10px] font-bold text-[#12703C]">
                <Sparkles className="h-3 w-3" /> 201 快捷適用雲林 TPASS 定期票
              </div>
            </div>

            {/* TRA Live */}
            <div className="rounded-xl border border-[#DCE5E3] bg-[#F8FBFA] p-3 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-black text-[#085A53]">
                <TrainFront className="h-4 w-4 text-[#085A53]" /> 臺鐵｜{STATION_OPTIONS.find((s) => s.key === station)?.label}
              </div>
              {data?.tra?.north?.length || data?.tra?.south?.length ? (
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <div className="font-black text-[#5A6B69] mb-1">北上</div>
                    {(data.tra.north || []).map((t) => (
                      <div key={t.trainNo} className="flex items-center justify-between gap-1 py-0.5">
                        <span className="font-bold text-[#16201F] truncate">{t.type} {t.dest}</span>
                        <span className="font-black text-[#085A53] shrink-0">
                          {t.time}
                          {t.delay > 0 ? <em className="not-italic text-[#B33A2B] ml-0.5">+{t.delay}</em> : null}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div>
                    <div className="font-black text-[#5A6B69] mb-1">南下</div>
                    {(data.tra.south || []).map((t) => (
                      <div key={t.trainNo} className="flex items-center justify-between gap-1 py-0.5">
                        <span className="font-bold text-[#16201F] truncate">{t.type} {t.dest}</span>
                        <span className="font-black text-[#085A53] shrink-0">
                          {t.time}
                          {t.delay > 0 ? <em className="not-italic text-[#B33A2B] ml-0.5">+{t.delay}</em> : null}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-[11px] text-[#5A6B69]">
                  {loading || data?.pending ? '班次載入中…' : '目前沒有可顯示的班次，請至臺鐵官網查詢。'}
                </p>
              )}
            </div>

            {/* THSR Yunlin */}
            <div className="rounded-xl border border-[#DCE5E3] bg-[#F8FBFA] p-3 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-black text-[#085A53]">
                <TrainFront className="h-4 w-4 text-[#E79A2E]" /> 高鐵雲林站（近期發車）
              </div>
              {data?.thsr?.north?.length || data?.thsr?.south?.length ? (
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <div className="font-black text-[#5A6B69] mb-1">北上往台北</div>
                    {(data.thsr.north || []).map((t) => (
                      <div key={t.trainNo} className="flex items-center justify-between py-0.5">
                        <span className="font-bold text-[#16201F]">{t.trainNo}</span>
                        <span className="font-black text-[#085A53]">{t.time}</span>
                      </div>
                    ))}
                  </div>
                  <div>
                    <div className="font-black text-[#5A6B69] mb-1">南下往左營</div>
                    {(data.thsr.south || []).map((t) => (
                      <div key={t.trainNo} className="flex items-center justify-between py-0.5">
                        <span className="font-bold text-[#16201F]">{t.trainNo}</span>
                        <span className="font-black text-[#085A53]">{t.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-[11px] text-[#5A6B69]">
                  出高鐵雲林站轉乘「201 高鐵快捷」約 20 分鐘直達斗六車站。
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
