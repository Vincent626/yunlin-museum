import { useEffect, useMemo, useState } from 'react';
import {
  ShieldCheck,
  X,
  Check,
  Ban,
  Trash2,
  ExternalLink,
  RefreshCw,
  Plus,
  Pencil,
  EyeOff,
  Eye,
  RotateCcw,
  Search
} from 'lucide-react';
import { TOWNS_20 } from '../data/yunlin';
import { TOWN_SPOTS } from '../data/townSpots';
import VisitStatsPanel from './VisitStatsPanel';

const KIND_LABELS = {
  transit: '站｜轉乘起點',
  quest: '！｜任務地標',
  shop: '？｜合作店家'
};

const EMPTY_FORM = {
  id: '',
  townId: 'douliu',
  kind: 'shop',
  name: '',
  address: '',
  walk: '',
  hours: '',
  perk: '',
  description: '',
  lat: '',
  lng: '',
  isHidden: false,
  isCustom: true
};

export default function AdminSpotsModal({ onClose, onApprovedChange, onToast }) {
  const [tab, setTab] = useState('crud'); // 'crud' | 'apps' | 'visits'
  const [apps, setApps] = useState([]);
  const [dbMapSpots, setDbMapSpots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [coords, setCoords] = useState({});
  const [filterTown, setFilterTown] = useState('all');
  const [filterKind, setFilterKind] = useState('all');
  const [searchText, setSearchText] = useState('');
  const [editing, setEditing] = useState(null); // null or form object
  const [saving, setSaving] = useState(false);

  const townNames = useMemo(() => Object.fromEntries(TOWNS_20.map((t) => [t.id, t.name])), []);

  async function loadAll() {
    setLoading(true);
    try {
      const r = await fetch('/api/admin/spots', { cache: 'no-store' });
      if (!r.ok) throw new Error('forbidden');
      const data = await r.json();
      const list = Array.isArray(data?.applications) ? data.applications : [];
      setApps(list);
      setDbMapSpots(Array.isArray(data?.mapSpots) ? data.mapSpots : []);
      const nextCoords = {};
      list.forEach((a) => {
        nextCoords[a.id] = {
          lat: a.lat != null ? String(a.lat) : '',
          lng: a.lng != null ? String(a.lng) : ''
        };
      });
      setCoords(nextCoords);
    } catch {
      onToast?.('權限驗證失敗或無法載入後台資料');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const mergedAllSpots = useMemo(() => {
    const dbById = Object.fromEntries(dbMapSpots.map((m) => [m.id, m]));
    const seenStaticIds = new Set();
    const list = [];

    TOWNS_20.forEach((t) => {
      const staticList = TOWN_SPOTS[t.id] || [];
      staticList.forEach((s) => {
        const overrideId = `${t.id}:${s.id}`;
        seenStaticIds.add(overrideId);
        const ov = dbById[overrideId];
        list.push({
          id: overrideId,
          townId: ov?.town_id || t.id,
          kind: ov?.kind || s.kind,
          symbol: ov?.symbol || s.symbol,
          name: ov?.name || s.name,
          description: ov?.description ?? s.desc ?? '',
          walk: ov?.walk ?? s.walk ?? '',
          hours: ov?.hours ?? s.hours ?? '',
          perk: ov?.perk ?? '',
          address: ov?.address ?? '',
          lat: ov ? Number(ov.lat) : Number(s.lat),
          lng: ov ? Number(ov.lng) : Number(s.lng),
          isHidden: Boolean(ov?.is_hidden),
          source: ov ? 'override' : 'static',
          isCustom: false
        });
      });
    });

    dbMapSpots.forEach((m) => {
      if (seenStaticIds.has(m.id)) return;
      list.push({
        id: m.id,
        townId: m.town_id,
        kind: m.kind || 'shop',
        symbol: m.symbol || '？',
        name: m.name,
        description: m.description || '',
        walk: m.walk || '',
        hours: m.hours || '',
        perk: m.perk || '',
        address: m.address || '',
        lat: Number(m.lat),
        lng: Number(m.lng),
        isHidden: Boolean(m.is_hidden),
        source: 'custom',
        isCustom: true
      });
    });

    return list;
  }, [dbMapSpots]);

  const filteredSpots = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return mergedAllSpots.filter((s) => {
      if (filterTown !== 'all' && s.townId !== filterTown) return false;
      if (filterKind !== 'all' && s.kind !== filterKind) return false;
      if (q) {
        const hay = `${s.name} ${s.description} ${s.address} ${townNames[s.townId] || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [mergedAllSpots, filterTown, filterKind, searchText, townNames]);

  const pendingCount = useMemo(() => apps.filter((a) => a.status === 'pending').length, [apps]);

  async function saveMapSpot(e) {
    e.preventDefault();
    if (!editing) return;
    const lat = Number(editing.lat);
    const lng = Number(editing.lng);
    if (!editing.name.trim() || !Number.isFinite(lat) || !Number.isFinite(lng)) {
      onToast?.('請填寫據點名稱與有效的經緯度');
      return;
    }
    setSaving(true);
    try {
      const r = await fetch('/api/admin/spots', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          scope: 'map_spot',
          action: 'upsert',
          id: editing.id || `custom-${Date.now()}`,
          townId: editing.townId,
          kind: editing.kind,
          name: editing.name,
          address: editing.address,
          walk: editing.walk,
          hours: editing.hours,
          perk: editing.perk,
          description: editing.description,
          lat,
          lng,
          isHidden: Boolean(editing.isHidden)
        })
      });
      if (!r.ok) throw new Error('save_failed');
      onToast?.(`已儲存「${editing.name}」並同步全縣地圖`);
      setEditing(null);
      await loadAll();
      onApprovedChange?.();
    } catch {
      onToast?.('儲存失敗，請確認欄位格式');
    } finally {
      setSaving(false);
    }
  }

  async function toggleHideSpot(spot) {
    try {
      const r = await fetch('/api/admin/spots', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          scope: 'map_spot',
          action: 'upsert',
          id: spot.id,
          townId: spot.townId,
          kind: spot.kind,
          name: spot.name,
          address: spot.address,
          walk: spot.walk,
          hours: spot.hours,
          perk: spot.perk,
          description: spot.description,
          lat: spot.lat,
          lng: spot.lng,
          isHidden: !spot.isHidden
        })
      });
      if (!r.ok) throw new Error('toggle_failed');
      onToast?.(!spot.isHidden ? `已下架「${spot.name}」` : `已重新上架「${spot.name}」`);
      await loadAll();
      onApprovedChange?.();
    } catch {
      onToast?.('操作失敗');
    }
  }

  async function deleteOrResetSpot(spot) {
    try {
      const r = await fetch('/api/admin/spots', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          scope: 'map_spot',
          action: 'delete',
          id: spot.id
        })
      });
      if (!r.ok) throw new Error('delete_failed');
      onToast?.(spot.isCustom ? `已刪除「${spot.name}」` : `已將「${spot.name}」還原為預設值`);
      await loadAll();
      onApprovedChange?.();
    } catch {
      onToast?.('操作失敗');
    }
  }

  async function handleAppAction(app, action) {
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
      await loadAll();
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
      <div className="relative w-full max-w-4xl max-h-[92dvh] overflow-hidden flex flex-col rounded-3xl bg-white shadow-2xl border border-[#DCE5E3]">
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
                <h2 className="text-lg font-black text-[#16201F]">據點總管與審核後台（管理員限定）</h2>
                <p className="text-xs font-semibold text-[#5A6B69]">
                  已驗證 LINE 管理員身分，可直接新增、修正座標或上下架全縣 20 鄉鎮據點
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={loadAll}
              className="inline-flex items-center gap-1 rounded-xl border border-[#DCE5E3] bg-[#F5F7F6] px-3 py-1.5 text-xs font-bold text-[#085A53] cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" /> 重新整理
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-b border-[#E0E8E6] pb-3">
            <button
              type="button"
              onClick={() => setTab('crud')}
              className={`rounded-xl px-3.5 py-2 text-xs font-black transition cursor-pointer ${
                tab === 'crud'
                  ? 'bg-[#085A53] text-white'
                  : 'bg-[#F5F7F6] text-[#5A6B69] hover:text-[#16201F]'
              }`}
            >
              全縣據點 CRUD（{mergedAllSpots.length}）
            </button>
            <button
              type="button"
              onClick={() => setTab('apps')}
              className={`rounded-xl px-3.5 py-2 text-xs font-black transition cursor-pointer ${
                tab === 'apps'
                  ? 'bg-[#085A53] text-white'
                  : 'bg-[#F5F7F6] text-[#5A6B69] hover:text-[#16201F]'
              }`}
            >
              進駐申請審核{pendingCount > 0 ? `（待審 ${pendingCount}）` : `（${apps.length}）`}
            </button>
            <button
              type="button"
              onClick={() => setTab('visits')}
              className={`rounded-xl px-3.5 py-2 text-xs font-black transition cursor-pointer ${
                tab === 'visits'
                  ? 'bg-[#085A53] text-white'
                  : 'bg-[#F5F7F6] text-[#5A6B69] hover:text-[#16201F]'
              }`}
            >
              造訪來源
            </button>
          </div>

          {tab === 'visits' ? (
            <VisitStatsPanel />
          ) : loading ? (
            <div className="py-10 text-center text-sm font-bold text-[#5A6B69]">載入後台資料中…</div>
          ) : tab === 'crud' ? (
            <div className="space-y-3">
              {/* Filter Bar */}
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={filterTown}
                  onChange={(e) => setFilterTown(e.target.value)}
                  className="rounded-xl border border-[#DCE5E3] bg-[#F8FBFA] px-3 py-1.5 text-xs font-bold text-[#16201F]"
                >
                  <option value="all">全部 20 鄉鎮市</option>
                  {TOWNS_20.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
                <select
                  value={filterKind}
                  onChange={(e) => setFilterKind(e.target.value)}
                  className="rounded-xl border border-[#DCE5E3] bg-[#F8FBFA] px-3 py-1.5 text-xs font-bold text-[#16201F]"
                >
                  <option value="all">全部分類</option>
                  <option value="shop">？ 合作店家</option>
                  <option value="quest">！ 任務地標</option>
                  <option value="transit">站 轉乘起點</option>
                </select>
                <div className="relative flex-1 min-w-[160px]">
                  <Search className="h-3.5 w-3.5 text-[#5A6B69] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    placeholder="搜尋名稱、地址或關鍵字…"
                    className="w-full rounded-xl border border-[#DCE5E3] bg-[#F8FBFA] pl-8 pr-3 py-1.5 text-xs font-bold"
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      ...EMPTY_FORM,
                      townId: filterTown !== 'all' ? filterTown : 'douliu'
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-xl bg-[#E79A2E] px-3.5 py-1.5 text-xs font-black text-white hover:bg-[#D1851E] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> 新增據點
                </button>
              </div>

              {/* Create / Edit Form */}
              {editing && (
                <form
                  onSubmit={saveMapSpot}
                  className="rounded-2xl border-2 border-[#085A53] bg-[#F3FAF8] p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-black text-[#085A53]">
                      {editing.id ? `編輯據點：${editing.name}` : '新增地圖據點'}
                    </h3>
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        `${townNames[editing.townId] || ''} ${editing.address || editing.name}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-extrabold text-[#085A53] hover:underline"
                    >
                      Google 地圖查座標 <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-[#5A6B69] mb-1">鄉鎮市 *</label>
                      <select
                        value={editing.townId}
                        onChange={(e) => setEditing({ ...editing, townId: e.target.value })}
                        disabled={!editing.isCustom}
                        className="w-full rounded-xl border border-[#DCE5E3] bg-white px-2.5 py-1.5 text-xs font-bold disabled:bg-[#EDF2F0]"
                      >
                        {TOWNS_20.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#5A6B69] mb-1">分類 *</label>
                      <select
                        value={editing.kind}
                        onChange={(e) => setEditing({ ...editing, kind: e.target.value })}
                        className="w-full rounded-xl border border-[#DCE5E3] bg-white px-2.5 py-1.5 text-xs font-bold"
                      >
                        <option value="shop">{KIND_LABELS.shop}</option>
                        <option value="quest">{KIND_LABELS.quest}</option>
                        <option value="transit">{KIND_LABELS.transit}</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#5A6B69] mb-1">據點名稱 *</label>
                      <input
                        type="text"
                        required
                        value={editing.name}
                        onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                        className="w-full rounded-xl border border-[#DCE5E3] bg-white px-2.5 py-1.5 text-xs font-bold"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-[#5A6B69] mb-1">緯度 lat *</label>
                      <input
                        type="text"
                        required
                        value={editing.lat}
                        onChange={(e) => setEditing({ ...editing, lat: e.target.value })}
                        placeholder="例 23.7130"
                        className="w-full rounded-xl border border-[#DCE5E3] bg-white px-2.5 py-1.5 text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#5A6B69] mb-1">經度 lng *</label>
                      <input
                        type="text"
                        required
                        value={editing.lng}
                        onChange={(e) => setEditing({ ...editing, lng: e.target.value })}
                        placeholder="例 120.5440"
                        className="w-full rounded-xl border border-[#DCE5E3] bg-white px-2.5 py-1.5 text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#5A6B69] mb-1">開放／營業時間</label>
                      <input
                        type="text"
                        value={editing.hours}
                        onChange={(e) => setEditing({ ...editing, hours: e.target.value })}
                        placeholder="例 08:30–17:00"
                        className="w-full rounded-xl border border-[#DCE5E3] bg-white px-2.5 py-1.5 text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#5A6B69] mb-1">步行／地址提示</label>
                      <input
                        type="text"
                        value={editing.walk}
                        onChange={(e) => setEditing({ ...editing, walk: e.target.value })}
                        placeholder="例 出站步行 4 分鐘"
                        className="w-full rounded-xl border border-[#DCE5E3] bg-white px-2.5 py-1.5 text-xs font-bold"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-[#5A6B69] mb-1">地址</label>
                      <input
                        type="text"
                        value={editing.address}
                        onChange={(e) => setEditing({ ...editing, address: e.target.value })}
                        placeholder="例 雲林縣斗六市民生路273號"
                        className="w-full rounded-xl border border-[#DCE5E3] bg-white px-2.5 py-1.5 text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#5A6B69] mb-1">旅人互動／優惠</label>
                      <input
                        type="text"
                        value={editing.perk}
                        onChange={(e) => setEditing({ ...editing, perk: e.target.value })}
                        placeholder="選填"
                        className="w-full rounded-xl border border-[#DCE5E3] bg-white px-2.5 py-1.5 text-xs font-bold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[#5A6B69] mb-1">介紹說明</label>
                    <textarea
                      rows={2}
                      value={editing.description}
                      onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                      className="w-full rounded-xl border border-[#DCE5E3] bg-white px-2.5 py-1.5 text-xs font-bold"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditing(null)}
                      className="rounded-xl border border-[#DCE5E3] bg-white px-3.5 py-1.5 text-xs font-bold text-[#5A6B69] cursor-pointer"
                    >
                      取消
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="rounded-xl bg-[#085A53] px-4 py-1.5 text-xs font-black text-white hover:bg-[#064741] disabled:opacity-60 cursor-pointer"
                    >
                      {saving ? '儲存中…' : '儲存並同步地圖'}
                    </button>
                  </div>
                </form>
              )}

              {/* Spots List */}
              <div className="space-y-2">
                {filteredSpots.map((s) => (
                  <div
                    key={s.id}
                    className={`rounded-2xl border p-3.5 flex flex-wrap items-center justify-between gap-2 ${
                      s.isHidden
                        ? 'border-[#E6D5D3] bg-[#FDF6F5] opacity-75'
                        : 'border-[#DCE5E3] bg-[#F8FBFA]'
                    }`}
                  >
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full bg-[#E9F3F1] px-2 py-0.5 text-[11px] font-black text-[#085A53]">
                          {townNames[s.townId] || s.townId}
                        </span>
                        <span className="rounded-full bg-white border border-[#DCE5E3] px-2 py-0.5 text-[11px] font-bold text-[#16201F]">
                          {s.symbol}
                        </span>
                        {s.source === 'override' && (
                          <span className="rounded-full bg-[#FFF4E0] px-2 py-0.5 text-[10px] font-black text-[#A85F00]">
                            已覆寫
                          </span>
                        )}
                        {s.source === 'custom' && (
                          <span className="rounded-full bg-[#E4F4EA] px-2 py-0.5 text-[10px] font-black text-[#12703C]">
                            管理員新增
                          </span>
                        )}
                        {s.isHidden && (
                          <span className="rounded-full bg-[#B33A2B] px-2 py-0.5 text-[10px] font-black text-white">
                            已下架
                          </span>
                        )}
                        <span className="text-sm font-black text-[#16201F]">{s.name}</span>
                      </div>
                      <p className="text-[11px] text-[#5A6B69] truncate">
                        座標：{s.lat.toFixed(4)}, {s.lng.toFixed(4)}
                        {s.hours ? ` ｜ ${s.hours}` : ''}
                        {s.description ? ` ｜ ${s.description}` : ''}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setEditing({
                            ...s,
                            lat: String(s.lat),
                            lng: String(s.lng)
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-[#DCE5E3] bg-white px-2.5 py-1.5 text-xs font-bold text-[#085A53] hover:bg-[#E9F3F1] cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" /> 編輯
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleHideSpot(s)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#DCE5E3] bg-white px-2.5 py-1.5 text-xs font-bold text-[#5A6B69] hover:text-[#16201F] cursor-pointer"
                      >
                        {s.isHidden ? (
                          <>
                            <Eye className="h-3.5 w-3.5" /> 上架
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3.5 w-3.5" /> 下架
                          </>
                        )}
                      </button>
                      {s.source !== 'static' && (
                        <button
                          type="button"
                          onClick={() => deleteOrResetSpot(s)}
                          title={s.isCustom ? '刪除' : '還原為預設值'}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#DCE5E3] bg-white px-2 py-1.5 text-xs font-bold text-[#B33A2B] hover:bg-[#FDF2F1] cursor-pointer"
                        >
                          {s.isCustom ? <Trash2 className="h-3.5 w-3.5" /> : <RotateCcw className="h-3.5 w-3.5" />}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : apps.length === 0 ? (
            <div className="rounded-2xl bg-[#F5F7F6] border border-[#E0E8E6] p-8 text-center text-sm font-bold text-[#5A6B69]">
              目前尚無合作店家進駐申請紀錄。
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
                          onClick={() => handleAppAction(a, 'approve')}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#12703C] px-3 py-1.5 text-xs font-black text-white hover:bg-[#0E572E] cursor-pointer"
                        >
                          <Check className="h-3.5 w-3.5" /> 核准上架
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAppAction(a, 'reject')}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#DCE5E3] bg-white px-2.5 py-1.5 text-xs font-bold text-[#5A6B69] hover:text-[#B33A2B] cursor-pointer"
                        >
                          <Ban className="h-3.5 w-3.5" /> 退回
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAppAction(a, 'delete')}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#DCE5E3] bg-white px-2 py-1.5 text-xs font-bold text-[#B33A2B] hover:bg-[#FDF2F1] cursor-pointer"
                          title="刪除"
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
