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
  { key: 'all', label: '全部心願', icon: Compass },
  { key: 'H', label: '老屋與秘境', icon: Home },
  { key: 'E', label: '在地好味道', icon: Zap },
  { key: 'A', label: '親子與長輩', icon: HeartHandshake },
  { key: 'R', label: '無車慢遊', icon: ShieldCheck },
  { key: 'T', label: '週末生活', icon: Clock }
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
            <HeartHandshake className="h-3.5 w-3.5 text-[#E79A2E]" /> 旅人許願・一起選出最想體驗的雲林
          </span>
          <h1 className="flex items-center gap-2 text-2xl font-black text-[#16201F]">
            <MessageSquareHeart className="h-6 w-6 text-[#085A53] shrink-0" />
            <span>雲林旅行心願池｜你最想怎麼玩？</span>
          </h1>
          <p className="text-sm font-semibold text-[#5A6B69] mt-1">
            {count > 0
              ? `你已許願 ${count} 種雲林玩法，歡迎分享給旅伴一起決定下一趟行程！`
              : '不用開車也能輕鬆出發！點選「我也想體驗！」告訴我們你最期待哪種雲林旅行'}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E9F3F1] px-3.5 py-1.5 text-xs font-extrabold text-[#085A53]">
          <Users className="h-3.5 w-3.5 text-[#E79A2E]" /> 全站累計旅人許願：{totalVotes} 次
        </span>
      </div>

      {/* Three Travel Highlights Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-5">
        <div className="rounded-2xl bg-[#F8FBFA] border border-[#DCE5E3] px-3.5 py-2.5">
          <div className="text-xs font-black text-[#085A53]">01｜老屋與山海秘境</div>
          <p className="text-[11px] font-semibold text-[#5A6B69] mt-0.5">山林咖啡、濁水溪畔與百年老街散步</p>
        </div>
        <div className="rounded-2xl bg-[#F8FBFA] border border-[#DCE5E3] px-3.5 py-2.5">
          <div className="text-xs font-black text-[#085A53]">02｜無車公車慢遊</div>
          <p className="text-[11px] font-semibold text-[#5A6B69] mt-0.5">高鐵、台鐵與台灣好行 Y01 / Y02 輕鬆串聯</p>
        </div>
        <div className="rounded-2xl bg-[#F8FBFA] border border-[#DCE5E3] px-3.5 py-2.5">
          <div className="text-xs font-black text-[#085A53]">03｜在地好味道</div>
          <p className="text-[11px] font-semibold text-[#5A6B69] mt-0.5">跟著產季認識花生、咖啡、醬油與海線滋味</p>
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
                    <span>推薦串遊：{item.linkLine}</span>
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
                  {voted ? '已加入心願' : '我也想體驗！'}
                </button>
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#5A6B69]">
                  <Users className="h-3.5 w-3.5 text-[#085A53]" />
                  {issueCounts[item.id] ?? 0} 人期待
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
