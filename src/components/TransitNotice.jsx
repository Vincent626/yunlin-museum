import { TriangleAlert } from 'lucide-react';
import { OFFICIAL_BUS_URL, SCHEDULE_CHECKED } from '../data/transitTrips';

export default function TransitNotice({ className = '' }) {
  return (
    <div role="note" className={`flex items-start gap-2 rounded-xl border border-[#F2D29B] bg-[#FEF5E6] px-3 py-2 text-xs font-bold leading-relaxed text-[#7A4705] ${className}`}>
      <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
      <p className="min-w-0">
        班次僅供參考（{SCHEDULE_CHECKED}查詢），可能調整、停駛或誤點，國定假日與連假也可能不同。出發前請到
        <a href={OFFICIAL_BUS_URL} target="_blank" rel="noopener noreferrer" className="mx-0.5 underline">
          公路客運即時動態資訊網
        </a>
        確認，並先查好回程末班。
      </p>
    </div>
  );
}
