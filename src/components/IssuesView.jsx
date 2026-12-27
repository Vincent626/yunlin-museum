import { useState } from 'react';
import {
  ThumbsUp,
  Heart,
  MessageSquareHeart,
  Tag,
  MapPin,
  Lightbulb,
  Users,
  Home,
  Zap,
  HeartHandshake,
  ShieldCheck,
  Clock,
  GitBranch,
  Compass
} from 'lucide-react';
import { ISSUES } from '../data/yunlin';

const HEART_ICONS = {
  H: Home,
  E: Zap,
  A: HeartHandshake,
  R: ShieldCheck,
  T: Clock
};

const HEART_FILTERS = [
  { key: 'all', label: '全部 HEART', icon: Compass },
  { key: 'H', label: 'H 居住空間', icon: Home },
  { key: 'E', label: 'E 培力機會', icon: Zap },
  { key: 'A', label: 'A 陪伴社群', icon: HeartHandshake },
  { key: 'R', label: 'R 韌性交通', icon: ShieldCheck },
  { key: 'T', label: 'T 時間生活', icon: Clock }
];

export default function IssuesView({ votes, issueCounts = {}, onToggleVote }) {
  const [heartFilter, setHeartFilter] = useState('all');
  const count = Object.keys(votes).length;
  const totalVotes = Object.values(issueCounts).reduce((sum, n) => sum + (Number(n) || 0), 0);
  const list = heartFilter === 'all' ? ISSUES : ISSUES.filter((item) => item.heart === heartFilter);

  return (
    <div className="mx-auto max-w-6xl px-5 py-7">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF5E6] px-3 py-1 text-xs font-black text-[#9A5B06] mb-2">
            <HeartHandshake className="h-3.5 w-3.5 text-[#E79A2E]" /> 公民自主參與・雲林 HEART 願景與廊道縫合
          </span>
          <h1 className="flex items-center gap-2 text-2xl font-black text-[#16201F]">
            <MessageSquareHeart className="h-6 w-6 text-[#085A53] shrink-0" />
            <span>雲林 HEART 願景｜在地人才 × 新世代戰力</span>
          </h1>
          <p className="text-sm font-semibold text-[#5A6B69] mt-1">
            {count > 0
              ? `你已自主標記 ${count} 項最有感的雲林行動，集體共鳴持續累積中`
              : '從旅人與在地公民視角出發，點選「我對這題有感」匯聚你最關心的雲林方向'}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E9F3F1] px-3.5 py-1.5 text-xs font-extrabold text-[#085A53]">
          <Users className="h-3.5 w-3.5 text-[#E79A2E]" /> 全站累計有感回應：{totalVotes} 票
        </span>
      </div>

      {/* Three Stitching Corridors Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-5">
        <div className="rounded-2xl bg-[#F8FBFA] border border-[#DCE5E3] px-3.5 py-2.5">
          <div className="text-xs font-black text-[#085A53]">01｜空間縫合廊道</div>
          <p className="text-[11px] font-semibold text-[#5A6B69] mt-0.5">山林綠帶、濁水溪水岸與老街聚落串聯</p>
        </div>
        <div className="rounded-2xl bg-[#F8FBFA] border border-[#DCE5E3] px-3.5 py-2.5">
          <div className="text-xs font-black text-[#085A53]">02｜交通縫合廊道</div>
          <p className="text-[11px] font-semibold text-[#5A6B69] mt-0.5">高鐵雲林站、台鐵與台灣好行接駁斷點縫合</p>
        </div>
        <div className="rounded-2xl bg-[#F8FBFA] border border-[#DCE5E3] px-3.5 py-2.5">
          <div className="text-xs font-black text-[#085A53]">03｜產業世代廊道</div>
          <p className="text-[11px] font-semibold text-[#5A6B69] mt-0.5">數位青農、在地工藝與樂齡社群共好</p>
        </div>
      </div>

      {/* HEART 5-Pillar Filter */}
      <div className="flex flex-wrap gap-2 mb-6">
        {HEART_FILTERS.map((f) => {
          const FIcon = f.icon;
          const active = heartFilter === f.key;
          return (
            <button
              key={f.key}
              type="button"
              onClick={() => setHeartFilter(f.key)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold border transition cursor-pointer ${
                active
                  ? 'bg-[#085A53] text-white border-[#085A53]'
                  : 'bg-white text-[#5A6B69] border-[#DCE5E3] hover:border-[#085A53] hover:text-[#085A53]'
              }`}
            >
              <FIcon className="h-3.5 w-3.5" />
              <span>{f.label}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {list.map((item) => {
          const voted = Boolean(votes[item.id]);
          const HeartIcon = HEART_ICONS[item.heart] || Lightbulb;
          return (
            <article
              key={item.id}
              className={`relative overflow-hidden rounded-2xl border p-5 flex flex-col justify-between gap-4 transition ${
                voted ? 'bg-[#FEF5E6] border-[#F2D29B]' : 'bg-white border-[#E0E8E6] shadow-xs'
              }`}
            >
              <HeartIcon
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-4 -right-4 h-28 w-28 text-[#085A53] opacity-[0.06]"
              />
              <div className="relative z-10">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E9F3F1] px-3 py-1 text-xs font-extrabold text-[#085A53]">
                    <Tag className="h-3 w-3" /> {item.tag}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#5A6B69]">
                    <MapPin className="h-3.5 w-3.5 text-[#E79A2E]" /> {item.town}
                  </span>
                </div>
                <h2 className="flex items-start gap-2 text-lg font-black text-[#16201F] mb-1.5">
                  <Lightbulb className="h-5 w-5 text-[#E79A2E] shrink-0 mt-0.5" />
                  <span>{item.title}</span>
                </h2>
                <p className="text-sm text-[#5A6B69] mb-2.5">{item.summary}</p>
                {item.linkLine && (
                  <div className="inline-flex items-start gap-1.5 rounded-xl bg-[#F5F7F6] border border-[#E0E8E6] px-3 py-1.5 text-xs font-bold text-[#085A53]">
                    <GitBranch className="h-3.5 w-3.5 text-[#E79A2E] shrink-0 mt-0.5" />
                    <span>縫合廊道：{item.linkLine}</span>
                  </div>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onToggleVote(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold transition cursor-pointer ${
                    voted
                      ? 'bg-[#E79A2E] text-white'
                      : 'border border-[#DCE5E3] bg-[#F5F7F6] text-[#085A53] hover:bg-[#E9F3F1]'
                  }`}
                >
                  {voted ? <Heart className="h-3.5 w-3.5 fill-current" /> : <ThumbsUp className="h-3.5 w-3.5" />}
                  {voted ? '已標記最有感' : '我對這題有感'}
                </button>
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#5A6B69]">
                  <Users className="h-3.5 w-3.5 text-[#085A53]" />
                  {issueCounts[item.id] ?? 0} 人有感
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
