import { useState } from 'react';
import { Store, X, Send, CheckCircle2 } from 'lucide-react';
import { TOWNS_20 } from '../data/yunlin';

export default function SpotApplyModal({ defaultTownId = 'douliu', onClose, onToast }) {
  const [townId, setTownId] = useState(defaultTownId);
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [hours, setHours] = useState('');
  const [perk, setPerk] = useState('');
  const [description, setDescription] = useState('');
  const [contact, setContact] = useState('');
  const [civicTag, setCivicTag] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const selectedTownName = TOWNS_20.find((t) => t.id === townId)?.name || '斗六市';

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim() || !address.trim()) {
      onToast?.('請填寫店名與門市地址');
      return;
    }
    setSubmitting(true);
    try {
      const r = await fetch('/api/spots', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          townId,
          name: name.trim(),
          address: address.trim(),
          hours: hours.trim(),
          perk: perk.trim(),
          description: description.trim(),
          contact: contact.trim(),
          civicTag
        })
      });
      if (r.status === 429) {
        onToast?.('送出次數過多，請一小時後再試');
        return;
      }
      if (!r.ok) throw new Error('submit_failed');
      setDone(true);
      onToast?.('已送出合作據點申請，待團隊審核後上線！');
    } catch {
      onToast?.('送出失敗，請稍後再試');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F201E]/65 p-4 backdrop-blur-xs"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="relative w-full max-w-lg max-h-[90dvh] overflow-hidden flex flex-col rounded-3xl bg-white shadow-2xl border border-[#DCE5E3]">
        <button
          type="button"
          onClick={onClose}
          aria-label="關閉"
          className="absolute top-4 right-4 z-10 grid h-9 w-9 place-items-center rounded-full bg-[#F5F7F6] text-[#5A6B69] hover:bg-[#085A53] hover:text-white transition cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          <div className="flex items-center gap-2.5 mb-3">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#12703C] text-white shrink-0">
              <Store className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-lg font-black text-[#16201F]">申請成為雲林小堅果合作據點</h2>
              <p className="text-xs font-semibold text-[#5A6B69]">
                免費登上全縣 20 鄉鎮探索地圖，讓小堅果帶旅人走進店裡！
              </p>
            </div>
          </div>

          {done ? (
            <div className="rounded-2xl bg-[#E9F3F1] border border-[#085A53]/25 p-5 text-center space-y-3">
              <CheckCircle2 className="h-10 w-10 text-[#12703C] mx-auto" />
              <div className="text-base font-black text-[#085A53]">已收到您的合作據點申請！</div>
              <p className="text-xs text-[#5A6B69] leading-relaxed">
                審核小組將確認門市地址與營業資訊，通過後就會自動顯示在該鄉鎮的 2.5D 街道地圖與堅果雷達中。
              </p>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl bg-[#085A53] px-5 py-2 text-xs font-black text-white cursor-pointer"
              >
                完成
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-extrabold text-[#16201F] mb-1">所屬鄉鎮 *</label>
                  <select
                    value={townId}
                    onChange={(e) => setTownId(e.target.value)}
                    className="w-full rounded-xl border border-[#DCE5E3] px-3 py-2 text-sm font-bold text-[#16201F] bg-white"
                  >
                    {TOWNS_20.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-[#16201F] mb-1">店家名稱 *</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={40}
                    required
                    placeholder="例：小鎮咖啡館、老街古早味"
                    className="w-full rounded-xl border border-[#DCE5E3] px-3 py-2 text-sm font-bold text-[#16201F]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-[#16201F] mb-1">門市地址 *</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  maxLength={100}
                  required
                  placeholder={`例：雲林縣${selectedTownName}〇〇路〇〇號`}
                  className="w-full rounded-xl border border-[#DCE5E3] px-3 py-2 text-sm font-bold text-[#16201F]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-extrabold text-[#16201F] mb-1">營業時間／公休日</label>
                  <input
                    type="text"
                    value={hours}
                    onChange={(e) => setHours(e.target.value)}
                    maxLength={40}
                    placeholder="例：09:00–18:00（週一公休）"
                    className="w-full rounded-xl border border-[#DCE5E3] px-3 py-2 text-sm font-bold text-[#16201F]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-[#16201F] mb-1">聯絡方式（僅審核用）</label>
                  <input
                    type="text"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    maxLength={60}
                    placeholder="例：電話、LINE ID 或 IG 帳號"
                    className="w-full rounded-xl border border-[#DCE5E3] px-3 py-2 text-sm font-bold text-[#16201F]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-[#16201F] mb-1">旅人互動內容／小優惠</label>
                <input
                  type="text"
                  value={perk}
                  onChange={(e) => setPerk(e.target.value)}
                  maxLength={80}
                  placeholder="例：出示堅果證享消費小禮、免費奉茶或打卡合影"
                  className="w-full rounded-xl border border-[#DCE5E3] px-3 py-2 text-sm font-bold text-[#16201F]"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-[#16201F] mb-1">一句話介紹</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  maxLength={120}
                  placeholder="例：歡迎進來歇腳喝杯茶，聽聽在地故事（將顯示於地圖氣泡）"
                  className="w-full rounded-xl border border-[#DCE5E3] px-3 py-2 text-sm font-bold text-[#16201F]"
                />
              </div>

              <label className="flex items-center gap-2 rounded-xl bg-[#F8FBFA] border border-[#DCE5E3] px-3 py-2 text-xs font-bold text-[#5A6B69] cursor-pointer">
                <input
                  type="checkbox"
                  checked={civicTag}
                  onChange={(e) => setCivicTag(e.target.checked)}
                  className="accent-[#085A53]"
                />
                <span>願意納入「精選友善店家」推薦串聯路線</span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#12703C] px-4 py-2.5 text-sm font-black text-white hover:bg-[#0E572E] disabled:opacity-60 transition cursor-pointer"
              >
                <Send className="h-4 w-4" />
                {submitting ? '送出中…' : '送出進駐申請'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
