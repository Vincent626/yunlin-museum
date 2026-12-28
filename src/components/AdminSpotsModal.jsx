import { useEffect, useState } from 'react';
import { ShieldCheck, X, Check, Ban, Trash2, ExternalLink, RefreshCw } from 'lucide-react';
import { TOWNS_20 } from '../data/yunlin';

export default function AdminSpotsModal({ onClose, onApprovedChange, onToast }) {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [coords, setCoords] = useState({}); // { [id]: { lat: '', lng: '' } }
  const townNames = Object.fromEntries(TOWNS_20.map((t) => [t.id, t.name]));

  async function loadApps() {
    setLoading(true);
    try {
      const r = await fetch('/api/admin/spots', { cache: 'no-store' });
      if (!r.ok) throw new Error('forbidden');
      const data = await r.json();
      const list = Array.isArray(data?.applications) ? data.applications : [];
      setApps(list);
      const nextCoords = {};
      list.forEach((a) => {
        nextCoords[a.id] = {
          lat: a.lat != null ? String(a.lat) : '',
          lng: a.lng != null ? String(a.lng) : ''
        };
      });
      setCoords(nextCoords);
    } catch {
      onToast?.('權限驗證失敗或無法載入申請清單');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadApps();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleAction(app, action) {
    const c = coords[app.id] || {};
    if (action === 'approve' && (!c.lat || !c.lng)) {
      onToast?.('核准上架前請先填入經緯度（可點右側查座標複製貼上）');
      return;
    }
    try {
      const r = await fetch('/api/admin/spots', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          id: app.id,
          action,
          lat: c.lat,
          lng: c.lng
        })
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) {
        onToast?.(data.error === 'coords_required' ? '請先填入經緯度' : '操作失敗');
        return;
      }
      onToast?.(
        action === 'approve' ? `已核准「${app.name}」上架地圖！` : action === 'reject' ? '已退回申請' : '已刪除'
      );
      await loadApps();
      onApprovedChange?.();
    } catch {
      onToast?.('網路異常，請稍後再試');
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F201E]/70 p-4 backdrop-blur-xs"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="relative w-full max-w-3xl max-h-[90dvh] overflow-hidden flex flex-col rounded-3xl bg-white shadow-2xl border border-[#DCE5E3]">
        <button
          type="button"
          onClick={onClose}
          aria-label="關閉"
          className="absolute top-4 right-4 z-10 grid h-9 w-9 place-items-center rounded-full bg-[#F5F7F6] text-[#5A6B69] hover:bg-[#085A53] hover:text-white transition cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pr-10">
            <div className="flex items-center gap-2.5">
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#085A53] text-white">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-lg font-black text-[#16201F]">SPOT 任務點審核後台（管理員限定）</h2>
                <p className="text-xs font-semibold text-[#5A6B69]">
                  已驗證 LINE 管理員身分，僅您本人可見此介面
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={loadApps}
              className="inline-flex items-center gap-1 rounded-xl border border-[#DCE5E3] bg-[#F5F7F6] px-3 py-1.5 text-xs font-bold text-[#085A53] cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" /> 重新整理
            </button>
          </div>

          {loading ? (
            <div className="py-10 text-center text-sm font-bold text-[#5A6B69]">載入申請清單中…</div>
          ) : apps.length === 0 ? (
            <div className="rounded-2xl bg-[#F5F7F6] border border-[#E0E8E6] p-8 text-center text-sm font-bold text-[#5A6B69]">
              目前尚無店家申請 SPOT 紀錄。
            </div>
          ) : (
            <div className="space-y-3">
              {apps.map((a) => {
                const c = coords[a.id] || { lat: '', lng: '' };
                const statusBadge =
                  a.status === 'approved'
                    ? 'bg-[#12703C] text-white'
                    : a.status === 'rejected'
                    ? 'bg-[#B33A2B] text-white'
                    : 'bg-[#E79A2E] text-white';
                const statusText =
                  a.status === 'approved' ? '已上架' : a.status === 'rejected' ? '已退回' : '待審核';

                return (
                  <div
                    key={a.id}
                    className="rounded-2xl border border-[#DCE5E3] bg-[#F8FBFA] p-4 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-black ${statusBadge}`}>
                          {statusText}
                        </span>
                        <span className="rounded-full bg-[#E9F3F1] px-2.5 py-0.5 text-[11px] font-extrabold text-[#085A53]">
                          {townNames[a.town_id] || a.town_id}
                        </span>
                        <span className="text-sm font-black text-[#16201F]">{a.name}</span>
                      </div>
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a.address || a.name)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-extrabold text-[#085A53] hover:underline"
                      >
                        查地址座標 <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>

                    <div className="text-xs text-[#5A6B69] space-y-0.5">
                      <p><strong>地址：</strong>{a.address}</p>
                      {a.hours && <p><strong>時間：</strong>{a.hours}</p>}
                      {a.perk && <p><strong>優惠／互動：</strong>{a.perk}</p>}
                      {a.description && <p><strong>介紹：</strong>{a.description}</p>}
                      {a.contact && <p><strong>聯絡：</strong>{a.contact}</p>}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[#E0E8E6]">
                      <input
                        type="text"
                        value={c.lat}
                        onChange={(e) =>
                          setCoords((prev) => ({ ...prev, [a.id]: { ...c, lat: e.target.value } }))
                        }
                        placeholder="緯度 lat（例 23.7089）"
                        className="w-36 rounded-lg border border-[#DCE5E3] bg-white px-2.5 py-1 text-xs font-bold"
                      />
                      <input
                        type="text"
                        value={c.lng}
                        onChange={(e) =>
                          setCoords((prev) => ({ ...prev, [a.id]: { ...c, lng: e.target.value } }))
                        }
                        placeholder="經度 lng（例 120.5435）"
                        className="w-36 rounded-lg border border-[#DCE5E3] bg-white px-2.5 py-1 text-xs font-bold"
                      />
                      <div className="flex items-center gap-1.5 ml-auto">
                        <button
                          type="button"
                          onClick={() => handleAction(a, 'approve')}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#12703C] px-3 py-1.5 text-xs font-black text-white hover:bg-[#0E572E] cursor-pointer"
                        >
                          <Check className="h-3.5 w-3.5" /> 核准上架
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAction(a, 'reject')}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#DCE5E3] bg-white px-2.5 py-1.5 text-xs font-bold text-[#5A6B69] hover:text-[#B33A2B] cursor-pointer"
                        >
                          <Ban className="h-3.5 w-3.5" /> 退回
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAction(a, 'delete')}
                          aria-label="刪除"
                          className="inline-flex items-center rounded-lg border border-[#DCE5E3] bg-white p-1.5 text-[#5A6B69] hover:text-[#B33A2B] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
