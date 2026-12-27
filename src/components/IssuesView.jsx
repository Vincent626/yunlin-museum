import { ThumbsUp, Heart, MessageSquareHeart, Tag, MapPin, Lightbulb, Users } from 'lucide-react';
import { ISSUES } from '../data/yunlin';

export default function IssuesView({ votes, issueCounts = {}, onToggleVote }) {
  const count = Object.keys(votes).length;
  const totalVotes = Object.values(issueCounts).reduce((sum, n) => sum + (Number(n) || 0), 0);

  return (
    <div className="mx-auto max-w-6xl px-5 py-7">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-black text-[#16201F]">
            <MessageSquareHeart className="h-6 w-6 text-[#085A53]" /> 新雲林願景｜在地人才 × 新世代戰力
          </h1>
          <p className="text-sm font-semibold text-[#5A6B69] mt-1">
            {count > 0 ? `你已標記 ${count} 項最有感的新雲林議題` : '點選「我對這題有感」標記你最關心的雲林未來方向'}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E9F3F1] px-3.5 py-1.5 text-xs font-extrabold text-[#085A53]">
          <Users className="h-3.5 w-3.5 text-[#E79A2E]" /> 全站累計有感回應：{totalVotes} 票
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {ISSUES.map((item) => {
          const voted = Boolean(votes[item.id]);
          return (
            <article
              key={item.id}
              className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 transition ${
                voted ? 'bg-[#FEF5E6] border-[#F2D29B]' : 'bg-white border-[#E0E8E6] shadow-xs'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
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
                <p className="text-sm text-[#5A6B69]">{item.summary}</p>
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
