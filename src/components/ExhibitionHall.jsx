import { useMemo, useState } from 'react';
import { Award, Lock, Sparkles, X, ExternalLink, Compass } from 'lucide-react';
import { REALMS, TOWNS_20 } from '../data/yunlin';

const TOWN_BADGE_META = {
  douliu: { badgeName: '太平燈影', short: '太平', color: '#E79A2E' },
  dounan: { badgeName: '他里霧', short: '他里', color: '#085A53' },
  gukeng: { badgeName: '山嵐咖啡', short: '山嵐', color: '#6E8582' },
  linnei: { badgeName: '落羽紫斑', short: '落羽', color: '#5CBA2E' },
  xiluo: { badgeName: '紅橋醬香', short: '紅橋', color: '#2E7D8A' },
  erlun: { badgeName: '詔安客庄', short: '詔安', color: '#2E7D8A' },
  lunbei: { badgeName: '酪農鮮乳', short: '酪農', color: '#12703C' },
  citong: { badgeName: '孩沙里花', short: '孩沙', color: '#E79A2E' },
  huwei: { badgeName: '糖都五分', short: '糖都', color: '#E79A2E' },
  tuku: { badgeName: '花生老街', short: '花生', color: '#C97D16' },
  dapi: { badgeName: '黃金酸菜', short: '酸菜', color: '#5CBA2E' },
  baozhong: { badgeName: '花鼓迷宮', short: '花鼓', color: '#D94E28' },
  mailiao: { badgeName: '拱範海風', short: '拱範', color: '#1B4F6E' },
  taixi: { badgeName: '夢幻蚵鄉', short: '夢幻', color: '#1B4F6E' },
  sihu: { badgeName: '黑森林風', short: '森林', color: '#085A53' },
  kouhu: { badgeName: '濕地候鳥', short: '濕地', color: '#1B4F6E' },
  dongshi: { badgeName: '胡蘿蔔田', short: '胡蘿', color: '#E79A2E' },
  yuanchang: { badgeName: '鳥仔花生', short: '鳥仔', color: '#9A5B06' },
  shuilin: { badgeName: '黃金番薯', short: '黃金', color: '#E79A2E' },
  beigang: { badgeName: '媽祖香路', short: '媽祖', color: '#B33A2B' }
};

function HarvestMedalArt({ className = 'h-12 w-12', locked = false }) {
  return (
    <svg viewBox="0 0 64 64" className={`${className} ${locked ? 'opacity-40 grayscale' : ''}`} aria-hidden="true">
      <circle cx="32" cy="32" r="24" fill="#FEF5E6" stroke="#E79A2E" strokeWidth="3.5" />
      <circle cx="32" cy="32" r="19" fill="#085A53" />
      {/* Golden rice ears on left & right */}
      <path d="M18 40 C15 30, 18 22, 24 18" fill="none" stroke="#FFD23F" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M46 40 C49 30, 46 22, 40 18" fill="none" stroke="#FFD23F" strokeWidth="2.5" strokeLinecap="round" />
      {/* Sun / mountain horizon */}
      <circle cx="32" cy="24" r="5" fill="#E79A2E" />
      <text x="32" y="39" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#FFFFFF">
        2026
      </text>
    </svg>
  );
}

export default function ExhibitionHall({
  realmsDone = {},
  townsDone = {},
  blessingsCount = 0,
  onExploreTown
}) {
  const [selected, setSelected] = useState(null);

  const badges = useMemo(() => {
    const realmById = Object.fromEntries(REALMS.map((r) => [r.id, r]));
    const townBadges = TOWNS_20.map((t) => {
      const meta = TOWN_BADGE_META[t.id] || { badgeName: t.name, short: t.name.slice(0, 2), color: '#085A53' };
      const entry = townsDone[t.id];
      const unlocked = Boolean(entry);
      const tier = entry ? (entry.tier === 'gold' ? 'gold' : 'silver') : 'locked';
      return {
        id: `town-${t.id}`,
        townId: t.id,
        realmId: t.realm,
        name: meta.badgeName,
        sub: t.name,
        short: meta.short,
        color: meta.color,
        unlocked,
        tier,
        isTown: true,
        secret: false,
        desc: `${t.trail}（${t.route}）— 完成「${t.mission.title}」即可點亮銀色守護章；現場掃碼／打卡即鍍金升級為黃金榮耀章！`,
        hint: `前往「${realmById[t.realm]?.name || '六境'}」完成 ${t.name} 任務`
      };
    });

    const realmsCount = Object.keys(realmsDone).length;
    const townsCount = Object.keys(townsDone).length;
    const coastCount = ['mailiao', 'taixi', 'sihu', 'kouhu', 'shuilin'].filter((id) => townsDone[id]).length;
    const secretUnlocked = blessingsCount > 0 || townsCount >= 5;

    const specials = [
      {
        id: 'sp-all-realms',
        name: '六境滿貫',
        sub: '全境成就',
        short: '六境',
        color: '#E79A2E',
        unlocked: realmsCount >= 6,
        secret: false,
        desc: '點亮「雲、林、溪、海、田、廟」全部六境，象徵完整走讀雲林山海平原！',
        hint: `目前進度 ${realmsCount}/6 境，集滿全六境自動解鎖`
      },
      {
        id: 'sp-radar',
        name: '雷達尋寶',
        sub: '大地探索',
        short: '尋寶',
        color: '#12703C',
        unlocked: townsCount >= 1,
        secret: false,
        desc: '開啟雲林探索旅程，完成任意 1 個鄉鎮任務即可點亮尋寶起點勳章！',
        hint: '完成任 1 個鄉鎮文化徑任務即可解鎖'
      },
      {
        id: 'sp-coast',
        name: '海線慢旅',
        sub: '村莊串聯',
        short: '海線',
        color: '#1B4F6E',
        unlocked: coastCount >= 2,
        secret: false,
        desc: '串聯麥寮、臺西、四湖、口湖或水林任 2 個海線／南雲林村莊，細細欣賞夕陽與漁村風景。',
        hint: `目前完成 ${coastCount}/2 個海線周邊鄉鎮`
      },
      {
        id: 'sp-secret',
        name: '雲林祈福',
        sub: '節慶彩蛋',
        short: '祈福',
        color: '#B33A2B',
        unlocked: secretUnlocked,
        secret: true,
        desc: '在「給雲林的祈願繪馬」寫下祝福（或探索滿 5 個鄉鎮），把你的心意掛上雲林牆面！',
        hint: '條件等你自己發現（提示：前往祈願繪馬牆寫下一句祝福）'
      }
    ];

    return [...townBadges, ...specials];
  }, [realmsDone, townsDone, blessingsCount]);

  const unlockedCount = badges.filter((b) => b.unlocked).length;
  const townsCount = Object.keys(townsDone).length;
  const medalUnlocked = townsCount >= 3;

  return (
    <section className="lg:col-span-2 mt-2 rounded-3xl border-2 border-[#E79A2E]/50 bg-[#FEF5E6] p-4 sm:p-6 shadow-sm space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-black text-[#085A53]">
            <Sparkles className="h-4 w-4 text-[#E79A2E]" /> YUNLIN SHOWCASE
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-[#085A53]">雲林小堅果｜風土收藏館</h2>
          <p className="text-xs font-bold text-[#5A6B69]">
            2026–2027 年度紀念典藏 × 廿四節氣勳章牆
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#085A53] px-4 py-1.5 text-xs font-black text-white">
          <Award className="h-4 w-4 text-[#E79A2E]" /> 已蒐集 {unlockedCount} / 24
        </span>
      </div>

      {/* Annual Collectible Showcase (2026 Ribbon + 2027 3D Little Nut) */}
      <div>
        <div className="text-xs font-black text-[#085A53] mb-2">年度典藏大展櫃</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() =>
              setSelected({
                id: 'item-2026-harvest',
                isItem: true,
                name: '2026 雲林稻穗金章',
                sub: medalUnlocked ? '探索 3 鄉鎮紀念典藏' : `還差 ${3 - townsCount} 個鄉鎮`,
                color: '#E79A2E',
                unlocked: medalUnlocked,
                desc: medalUnlocked
                  ? '恭喜完成 3 個雲林鄉鎮探索！這枚黃金稻穗紀念章象徵雲林山海平原的豐收與您的旅行足跡。'
                  : `如何收集：前往「六境地圖」完成任意 3 個鄉鎮任務即可解鎖入櫃（目前進度 ${townsCount} / 3）。`
              })
            }
            className={`rounded-2xl bg-white p-4 text-left hover:shadow-sm transition cursor-pointer flex items-center gap-3.5 ${
              medalUnlocked ? 'border border-[#085A53]/40 hover:border-[#085A53]' : 'border border-dashed border-[#C7D4D1]'
            }`}
          >
            <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-[#FEF5E6] border border-[#F2D29B]">
              <HarvestMedalArt className="h-12 w-12" locked={!medalUnlocked} />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-black text-[#16201F]">2026 雲林稻穗金章</div>
              <div className={`text-xs font-bold mt-0.5 ${medalUnlocked ? 'text-[#12703C]' : 'text-[#5A6B69]'}`}>
                {medalUnlocked
                  ? '已收集入櫃・點開看紀念故事'
                  : `探索任 3 鄉鎮解鎖（目前 ${Math.min(3, townsCount)}/3）`}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() =>
              setSelected({
                id: 'item-2027-nut',
                isItem: true,
                isArNut: true,
                name: '2027 雲林小堅果公仔',
                sub: '3D 旋轉賞玩 × 手機 AR 合照',
                color: '#085A53',
                unlocked: true,
                desc: '2027 雲林代表角色「雲林小堅果」3D 典藏公仔！可開啟專屬 WebAR 召喚站 360° 旋轉，或放進真實街景合照。'
              })
            }
            className="rounded-2xl bg-white border-2 border-[#E79A2E] p-4 text-left hover:shadow-sm transition cursor-pointer flex items-center gap-3.5"
          >
            <div className="relative grid h-16 w-16 shrink-0 place-items-center rounded-full bg-[#FEF5E6] border-2 border-[#E79A2E]">
              <img src="/yunlin-peanut.png" alt="雲林小堅果 3D 公仔" className="h-13 w-13 object-contain" />
              <span className="absolute -top-1.5 -right-2 rounded-full bg-[#085A53] px-1.5 py-0.5 text-[9px] font-black text-white">
                3D/AR
              </span>
            </div>
            <div className="min-w-0">
              <div className="text-sm font-black text-[#16201F]">2027 雲林小堅果公仔</div>
              <div className="text-xs font-extrabold text-[#C97D16] mt-0.5">點擊開啟 3D 旋轉與 AR 合照</div>
            </div>
          </button>
        </div>
      </div>

      {/* 4x6 (mobile) / 6x4 (desktop) = 24 Badge Grid */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div className="text-xs font-black text-[#085A53]">廿四節氣・勳章牆（20 鄉鎮＋4 彩蛋）</div>
          <div className="flex items-center gap-1.5 text-[11px] font-black">
            <span className="rounded-full bg-[#F1F5F9] border border-[#94A3B8] px-2 py-0.5 text-[#334155]">
              銀章 {badges.filter((b) => b.isTown && b.tier === 'silver').length}
            </span>
            <span className="rounded-full bg-[#FEF5E6] border border-[#E79A2E] px-2 py-0.5 text-[#9A5B09]">
              金章 {badges.filter((b) => b.isTown && b.tier === 'gold').length}
            </span>
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-[#DCE5E3] p-3 sm:p-5">
          <div className="grid grid-cols-4 md:grid-cols-6 gap-x-2 gap-y-4 sm:gap-5">
            {badges.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setSelected(b)}
                className="group flex flex-col items-center text-center cursor-pointer focus:outline-none"
              >
                {b.unlocked ? (
                  <span
                    className={`relative grid h-14 w-14 sm:h-16 sm:w-16 place-items-center rounded-full text-white font-black text-sm sm:text-base shadow-xs border-[3px] ring-2 ring-inset transition-transform group-hover:scale-105 ${
                      b.tier === 'gold'
                        ? 'border-[#E79A2E] ring-[#FEF08A]'
                        : b.tier === 'silver'
                          ? 'border-[#94A3B8] ring-[#E2E8F0]'
                          : 'border-[#085A53] ring-[#FEF5E6]'
                    }`}
                    style={{ backgroundColor: b.color }}
                  >
                    {b.short}
                    {b.isTown && (
                      <span
                        className={`absolute -bottom-1 -right-1 rounded-full px-1.5 py-0 text-[9px] font-black border ${
                          b.tier === 'gold'
                            ? 'bg-[#E79A2E] text-white border-[#FFFDF8]'
                            : 'bg-[#CBD5E1] text-[#1E293B] border-white'
                        }`}
                      >
                        {b.tier === 'gold' ? '金' : '銀'}
                      </span>
                    )}
                  </span>
                ) : b.secret ? (
                  <span className="grid h-14 w-14 sm:h-16 sm:w-16 place-items-center rounded-full bg-[#FEF5E6] border-2 border-dashed border-[#085A53]/60 text-xl font-black text-[#085A53] transition-transform group-hover:scale-105">
                    ？
                  </span>
                ) : (
                  <span className="grid h-14 w-14 sm:h-16 sm:w-16 place-items-center rounded-full bg-[#F5F7F6] border-2 border-dashed border-[#C7D4D1] text-[#9AA9A6] transition-transform group-hover:scale-105">
                    <Lock className="h-5 w-5" />
                  </span>
                )}
                <span
                  className={`mt-1.5 text-[11px] sm:text-xs font-extrabold leading-tight ${
                    b.unlocked ? 'text-[#16201F]' : 'text-[#7C8C89]'
                  }`}
                >
                  {b.secret && !b.unlocked ? '隱藏徽章' : b.name}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Lightbox Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F201E]/82 p-5 backdrop-blur-sm"
          onClick={(e) => e.target === e.currentTarget && setSelected(null)}
        >
          <div className="relative w-full max-w-sm rounded-3xl bg-[#085A53] text-white p-6 text-center shadow-2xl border-2 border-[#E79A2E] space-y-3">
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="關閉"
              className="absolute top-3.5 right-3.5 grid h-8 w-8 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex justify-center pt-1">
              {selected.isArNut ? (
                <div className="grid h-32 w-32 place-items-center rounded-full bg-[#FEF5E6] border-4 border-[#E79A2E] shadow-lg">
                  <img src="/yunlin-peanut.png" alt="雲林小堅果" className="h-26 w-26 object-contain" />
                </div>
              ) : selected.isItem ? (
                <div className="grid h-32 w-32 place-items-center rounded-full bg-[#FEF5E6] border-4 border-[#E79A2E] shadow-lg">
                  <HarvestMedalArt className="h-22 w-22" locked={!selected.unlocked} />
                </div>
              ) : selected.unlocked ? (
                <div
                  className="grid h-32 w-32 place-items-center rounded-full border-4 border-[#FEF5E6] text-2xl font-black text-white shadow-xl"
                  style={{ backgroundColor: selected.color }}
                >
                  {selected.short}
                </div>
              ) : (
                <div className="grid h-32 w-32 place-items-center rounded-full border-2 border-dashed border-white/50 bg-white/10 text-3xl font-black text-white/80">
                  {selected.secret ? '？' : <Lock className="h-10 w-10" />}
                </div>
              )}
            </div>

            <h3 className="text-xl font-black">{selected.secret && !selected.unlocked ? '隱藏徽章' : selected.name}</h3>
            <span
              className={`inline-block rounded-full px-3 py-0.5 text-xs font-black ${
                selected.tier === 'gold'
                  ? 'bg-[#E79A2E] text-white'
                  : selected.tier === 'silver'
                    ? 'bg-[#E2E8F0] text-[#1E293B]'
                    : selected.unlocked
                      ? 'bg-[#E79A2E] text-white'
                      : 'bg-white/15 text-[#D5E2DF]'
              }`}
            >
              {selected.isTown && selected.tier === 'gold'
                ? `黃金榮耀章・實境認證（${selected.sub}）`
                : selected.isTown && selected.tier === 'silver'
                  ? `銀色守護章・線上完成（${selected.sub}）`
                  : selected.unlocked
                    ? `已獲得・${selected.sub}`
                    : '尚未取得'}
            </span>
            <p className="text-xs text-[#D5E2DF] leading-relaxed">
              {selected.secret && !selected.unlocked ? selected.hint : selected.desc}
            </p>

            <div className="flex flex-wrap justify-center gap-2 pt-2">
              {selected.isArNut && (
                <a
                  href="https://yunlin-peanut-webar.pages.dev/?openExternalBrowser=1"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#E79A2E] px-4 py-2 text-xs font-black text-white hover:bg-[#C97D16]"
                >
                  開啟 3D 旋轉與手機 AR <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
              {!selected.unlocked && selected.townId && onExploreTown && (
                <button
                  type="button"
                  onClick={() => {
                    const { realmId, townId } = selected;
                    setSelected(null);
                    onExploreTown(realmId, townId);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#E79A2E] px-4 py-2 text-xs font-black text-white hover:bg-[#C97D16] cursor-pointer"
                >
                  <Compass className="h-3.5 w-3.5" /> 前往{selected.sub}解鎖
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-xl bg-[#FEF5E6] px-5 py-2 text-xs font-black text-[#085A53] cursor-pointer"
              >
                關閉
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
