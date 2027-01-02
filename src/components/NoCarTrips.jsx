import { useState } from 'react';
import { Bus, Clock, Share2 } from 'lucide-react';
import { NO_CAR_TRIPS } from '../data/transitTrips';
import TransitNotice from './TransitNotice';

function isWeekendInTaipei() {
  const day = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Taipei', weekday: 'short' }).format(new Date());
  return day === 'Sat' || day === 'Sun';
}

export default function NoCarTrips({ onPickTown, townName }) {
  const [tripId, setTripId] = useState(() => {
    const wanted = new URLSearchParams(window.location.search).get('trip');
    return NO_CAR_TRIPS.some((t) => t.id === wanted) ? wanted : NO_CAR_TRIPS[0].id;
  });
  const [dayType, setDayType] = useState(() => (isWeekendInTaipei() ? 'weekend' : 'weekday'));
  const [shareNote, setShareNote] = useState('');
  const trip = NO_CAR_TRIPS.find((t) => t.id === tripId);
  const plan = trip.days[dayType];

  async function handleShare() {
    const url = `${window.location.origin}/?tab=douliu&trip=${trip.id}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: `六境雲林無車行程：${trip.title}`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setShareNote('已複製連結');
    } catch (err) {
      if (err?.name !== 'AbortError') setShareNote(url);
    }
  }

  return (
    <section className="rounded-3xl bg-white border border-[#E0E8E6] p-4 sm:p-5 shadow-xs space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="inline-flex items-center gap-1.5 text-base font-black text-[#16201F]">
          <Bus className="h-5 w-5 text-[#085A53]" /> 沒開車也能玩：三條公車行程
        </h2>
        <div className="inline-flex rounded-xl border border-[#DCE5E3] p-0.5" role="group" aria-label="選擇出發日">
          {[['weekday', '平日'], ['weekend', '週末']].map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={dayType === id}
              onClick={() => setDayType(id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-black transition cursor-pointer ${
                dayType === id ? 'bg-[#085A53] text-white' : 'text-[#5A6B69]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {NO_CAR_TRIPS.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={t.id === tripId}
            onClick={() => {
              setTripId(t.id);
              setShareNote('');
            }}
            className={`rounded-xl border px-2 py-2.5 text-sm font-black transition cursor-pointer ${
              t.id === tripId
                ? 'border-[#085A53] bg-[#E9F3F1] text-[#085A53]'
                : 'border-[#DCE5E3] bg-white text-[#5A6B69] hover:border-[#085A53]'
            }`}
          >
            {t.title}
          </button>
        ))}
      </div>

      <TransitNotice />

      <p className="text-sm font-semibold text-[#5A6B69]">{trip.intro}</p>

      <ol className="space-y-2">
        {plan.steps.map((s) => (
          <li key={s.time} className="flex items-start gap-3 rounded-xl bg-[#F5F7F6] px-3 py-2.5">
            <div className="shrink-0 w-14">
              <div className="text-base font-black tabular-nums text-[#085A53]">{s.time}</div>
              <div className="text-xs font-bold text-[#5A6B69]">{s.bus}</div>
            </div>
            <p className="min-w-0 text-sm font-semibold leading-relaxed text-[#16201F]">{s.text}</p>
          </li>
        ))}
      </ol>

      <p className="flex items-start gap-2 text-sm font-black text-[#B33A2B]">
        <Clock className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          回程末班 {plan.last.time}（{plan.last.bus}，{plan.last.text}），錯過需改搭計程車。
        </span>
      </p>
      <p className="text-xs font-semibold text-[#5A6B69]">時間都是發車時間；官方未提供行車時間，轉乘請多留時間。</p>

      <div className="flex flex-wrap items-center gap-2">
        {trip.townIds.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => onPickTown(id)}
            className="rounded-xl border border-[#DCE5E3] bg-white px-3 py-2 text-xs font-bold text-[#085A53] hover:bg-[#E9F3F1] transition cursor-pointer"
          >
            看{townName(id)}景點
          </button>
        ))}
        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#085A53] px-3 py-2 text-xs font-black text-white hover:bg-[#053F3A] transition cursor-pointer"
        >
          <Share2 className="h-3.5 w-3.5" /> 分享行程
        </button>
        {shareNote && <span role="status" className="min-w-0 break-all text-xs font-bold text-[#085A53]">{shareNote}</span>}
      </div>
    </section>
  );
}
