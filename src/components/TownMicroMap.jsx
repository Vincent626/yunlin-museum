import { useState } from 'react';
import { Map, Compass, Navigation, TrainFront, Sparkles, Store, Landmark, ArrowDown } from 'lucide-react';

const DOULIU_SPOTS = [
  {
    id: 'station',
    kind: 'transit',
    symbol: '站',
    name: '台鐵斗六車站（起點）',
    subtitle: '無車族首發集合點',
    desc: '出站即達太平老街生活圈，步行 5 分鐘串聯老街、新興宮與行啟紀念館。',
    walk: '起點 0 分鐘',
    query: '斗六火車站',
    pos2d: { x: 110, y: 195 },
    pos25d: { x: 115, y: 192 }
  },
  {
    id: 'taiping',
    kind: 'quest',
    symbol: '！',
    name: '太平老街',
    subtitle: '巴洛克立面街區・花燈主線任務',
    desc: '全長 600 公尺的日治時期洋樓街區，夜晚點燈後最有氛圍；點擊下方即可挑戰「點亮 10 盞花燈」。',
    walk: '步行約 5 分鐘',
    query: '雲林縣斗六市太平老街',
    pos2d: { x: 215, y: 138 },
    pos25d: { x: 215, y: 122 }
  },
  {
    id: 'xinxing',
    kind: 'quest',
    symbol: '！',
    name: '斗六新興宮（開基媽祖）',
    subtitle: '百年信仰中心・祈福故事點',
    desc: '太平老街核心廟宇，守護斗六三百年的地方信仰，適合帶長輩順遊參拜祈福。',
    walk: '步行約 6 分鐘',
    query: '斗六新興宮',
    pos2d: { x: 255, y: 210 },
    pos25d: { x: 268, y: 186 }
  },
  {
    id: 'xingqi',
    kind: 'quest',
    symbol: '！',
    name: '行啟紀念館',
    subtitle: '紅磚歷史建築・文化展演點',
    desc: '1927 年興建的紅磚洋風建築，假日經常舉辦文創市集與地方展演。',
    walk: '步行約 9 分鐘',
    query: '斗六行啟紀念館',
    pos2d: { x: 355, y: 120 },
    pos25d: { x: 342, y: 98 }
  },
  {
    id: 'yunzhong',
    kind: 'shop',
    symbol: '？',
    name: '雲中街文創聚落（咖啡小舖）',
    subtitle: '參與店家・日式木造宿舍群',
    desc: '舊警察宿舍群改建的咖啡與選物聚落，可在樹蔭下喝一杯古坑／斗六手沖咖啡。',
    walk: '步行約 11 分鐘',
    query: '斗六雲中街生活聚落',
    pos2d: { x: 435, y: 175 },
    pos25d: { x: 418, y: 148 }
  },
  {
    id: 'farmers',
    kind: 'shop',
    symbol: '？',
    name: '斗六市農會（兌換站）',
    subtitle: '參與店家・斗六文旦體驗禮',
    desc: '完成「點亮太平老街 10 盞花燈」後，憑 QR 券於合作農會櫃檯互動兌換文旦體驗禮。',
    walk: '步行約 8 分鐘',
    query: '雲林縣斗六市農會',
    pos2d: { x: 310, y: 235 },
    pos25d: { x: 332, y: 216 }
  }
];

export default function TownMicroMap({ townName, onJumpToMission }) {
  const [mode, setMode] = useState('2.5d'); // '2.5d' | '2d'
  const [selectedId, setSelectedId] = useState('taiping');

  const selected = DOULIU_SPOTS.find((s) => s.id === selectedId) || DOULIU_SPOTS[1];
  const is25d = mode === '2.5d';

  return (
    <div className="mb-4 rounded-2xl border border-[#DCE5E3] bg-[#F8FBFA] p-3.5 sm:p-4">
      {/* Header & Mode Switch */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-black text-[#085A53]">
            <Sparkles className="h-3.5 w-3.5 text-[#E79A2E]" />
            {townName}・雙視角微縮地圖（示範原型）
          </div>
          <p className="text-[11px] font-bold text-[#5A6B69] mt-0.5">
            點擊 <span className="text-[#C94A29] font-black">！景點任務</span> 或{' '}
            <span className="text-[#12703C] font-black">？參與店家</span> 查看互動與導航
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-[#E9F3F1] p-1 border border-[#DCE5E3]" role="group" aria-label="地圖視角切換">
          <button
            type="button"
            onClick={() => setMode('2.5d')}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-black transition cursor-pointer ${
              is25d ? 'bg-[#085A53] text-white shadow-xs' : 'text-[#5A6B69] hover:text-[#085A53]'
            }`}
          >
            <Compass className="h-3.5 w-3.5" /> 2.5D 探索
          </button>
          <button
            type="button"
            onClick={() => setMode('2d')}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-black transition cursor-pointer ${
              !is25d ? 'bg-[#085A53] text-white shadow-xs' : 'text-[#5A6B69] hover:text-[#085A53]'
            }`}
          >
            <Map className="h-3.5 w-3.5" /> 2D 導航
          </button>
        </div>
      </div>

      {/* Interactive Map Canvas */}
      <div className="relative overflow-hidden rounded-2xl border border-[#DCE5E3] bg-gradient-to-b from-[#EAF5F1] to-[#F6FAF8] mb-3">
        <svg viewBox="0 0 540 280" className="w-full h-auto block select-none" aria-label={`${townName}雙視角探索地圖`}>
          <defs>
            <filter id="townShadow" x="-15%" y="-15%" width="130%" height="140%">
              <feDropShadow dx="0" dy="6" stdDeviation="4" floodColor="#085A53" floodOpacity="0.16" />
            </filter>
          </defs>

          {is25d ? (
            /* 2.5D Isometric Pokemon-style Town Board */
            <g>
              {/* Elevated Isometric Ground Slab */}
              <polygon
                points="60,145 275,55 495,145 280,252"
                fill="#12703C"
                opacity="0.14"
                transform="translate(0, 14)"
              />
              <polygon
                points="60,145 275,55 495,145 280,252"
                fill="#E3F2EC"
                stroke="#8BB7AA"
                strokeWidth="2.5"
                filter="url(#townShadow)"
              />
              {/* 2.5D Roads / Old Street Grid */}
              <path
                d="M115,192 L215,122 L342,98 L418,148 M215,122 L268,186 L332,216"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="12"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M115,192 L215,122 L342,98 L418,148 M215,122 L268,186 L332,216"
                fill="none"
                stroke="#E79A2E"
                strokeWidth="2.5"
                strokeDasharray="6 6"
                strokeLinecap="round"
              />
              {/* Decorative 2.5D Building Blocks & Trees */}
              <g opacity="0.85">
                <polygon points="180,152 198,144 212,152 194,160" fill="#D4E8E1" />
                <polygon points="295,134 316,125 332,134 311,143" fill="#D4E8E1" />
                <circle cx="155" cy="135" r="9" fill="#5CBA2E" opacity="0.45" />
                <circle cx="385" cy="190" r="10" fill="#5CBA2E" opacity="0.45" />
                <circle cx="245" cy="88" r="8" fill="#5CBA2E" opacity="0.45" />
              </g>
            </g>
          ) : (
            /* 2D Clean Navigation Schematic */
            <g>
              <rect x="0" y="0" width="540" height="280" fill="#F4F8F7" />
              {/* Subtle grid */}
              <g stroke="#E1ECE9" strokeWidth="1">
                <line x1="0" y1="70" x2="540" y2="70" />
                <line x1="0" y1="140" x2="540" y2="140" />
                <line x1="0" y1="210" x2="540" y2="210" />
                <line x1="135" y1="0" x2="135" y2="280" />
                <line x1="270" y1="0" x2="270" y2="280" />
                <line x1="405" y1="0" x2="405" y2="280" />
              </g>
              {/* Railway Line */}
              <line x1="40" y1="245" x2="175" y2="135" stroke="#5A6B69" strokeWidth="4" strokeDasharray="8 6" opacity="0.45" />
              <text x="48" y="256" fontSize="10" fontWeight="700" fill="#5A6B69">台鐵縱貫線</text>
              {/* Recommended Walking / Shuttle Route */}
              <path
                d="M110,195 L215,138 L355,120 L435,175 M215,138 L255,210 L310,235"
                fill="none"
                stroke="#085A53"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.75"
              />
              <text x="220" y="108" fontSize="10" fontWeight="800" fill="#085A53">步行 5–11 分鐘文化徑</text>
            </g>
          )}

          {/* Interactive Nodes */}
          {DOULIU_SPOTS.map((spot) => {
            const pt = is25d ? spot.pos25d : spot.pos2d;
            const active = spot.id === selected.id;
            const isQuest = spot.kind === 'quest';
            const isShop = spot.kind === 'shop';
            const badgeFill = isQuest ? '#D94E28' : isShop ? '#12703C' : '#085A53';

            return (
              <g
                key={spot.id}
                transform={`translate(${pt.x}, ${pt.y})`}
                onClick={() => setSelectedId(spot.id)}
                className="cursor-pointer"
              >
                {/* Ground ring */}
                <ellipse
                  cx="0"
                  cy="6"
                  rx={active ? 18 : 13}
                  ry={active ? 9 : 6}
                  fill={active ? '#E79A2E' : badgeFill}
                  opacity={active ? 0.35 : 0.2}
                />

                {/* 2.5D floating pin or 2D circle */}
                {is25d ? (
                  <g transform={active ? 'translate(0, -6)' : 'translate(0, -2)'}>
                    <rect
                      x="-14"
                      y="-30"
                      width="28"
                      height="26"
                      rx="10"
                      fill={badgeFill}
                      stroke="#FFFFFF"
                      strokeWidth={active ? 3 : 2}
                    />
                    <polygon points="-5,-5 5,-5 0,2" fill={badgeFill} />
                    <text
                      x="0"
                      y="-12"
                      textAnchor="middle"
                      fontSize="14"
                      fontWeight="900"
                      fill="#FFFFFF"
                    >
                      {spot.symbol}
                    </text>
                  </g>
                ) : (
                  <g>
                    <circle
                      cx="0"
                      cy="0"
                      r={active ? 15 : 12}
                      fill={badgeFill}
                      stroke="#FFFFFF"
                      strokeWidth={active ? 3 : 2}
                    />
                    <text x="0" y="5" textAnchor="middle" fontSize="13" fontWeight="900" fill="#FFFFFF">
                      {spot.symbol}
                    </text>
                  </g>
                )}

                {/* Label pill */}
                <g transform={`translate(0, ${is25d ? 20 : 25})`}>
                  <rect
                    x="-46"
                    y="-10"
                    width="92"
                    height="18"
                    rx="9"
                    fill={active ? '#085A53' : '#FFFFFF'}
                    stroke={active ? '#E79A2E' : '#DCE5E3'}
                    strokeWidth="1.5"
                  />
                  <text
                    x="0"
                    y="2.5"
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="800"
                    fill={active ? '#FFFFFF' : '#16201F'}
                  >
                    {spot.name.replace('（開基媽祖）', '').replace('（咖啡小舖）', '').replace('（兌換站）', '').replace('（起點）', '')}
                  </text>
                </g>
              </g>
            );
          })}

          {/* Little Nut Mascot standing near Douliu Station in 2.5D mode */}
          {is25d && (
            <g transform="translate(76, 174)">
              <circle cx="0" cy="0" r="14" fill="#FEF5E6" stroke="#E79A2E" strokeWidth="2" />
              <image href="/yunlin-peanut-head.png" x="-12" y="-12" width="24" height="24" clipPath="circle(12px at 12px 12px)" />
            </g>
          )}
        </svg>
      </div>

      {/* Selected Spot Detail Card */}
      <div className="rounded-xl bg-white border border-[#DCE5E3] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 mb-1">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-black text-white ${
                selected.kind === 'quest'
                  ? 'bg-[#D94E28]'
                  : selected.kind === 'shop'
                  ? 'bg-[#12703C]'
                  : 'bg-[#085A53]'
              }`}
            >
              {selected.kind === 'quest' ? (
                <>
                  <Landmark className="h-3 w-3" /> ！景點任務
                </>
              ) : selected.kind === 'shop' ? (
                <>
                  <Store className="h-3 w-3" /> ？店家互動
                </>
              ) : (
                <>
                  <TrainFront className="h-3 w-3" /> 交通樞紐
                </>
              )}
            </span>
            <span className="text-[11px] font-bold text-[#5A6B69]">{selected.walk}</span>
          </div>
          <div className="text-sm font-black text-[#16201F]">{selected.name}</div>
          <p className="text-xs text-[#5A6B69] leading-relaxed mt-0.5">{selected.desc}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {selected.kind !== 'transit' && onJumpToMission && (
            <button
              type="button"
              onClick={onJumpToMission}
              className="inline-flex items-center gap-1 rounded-xl bg-[#E79A2E] px-3 py-2 text-xs font-black text-white hover:bg-[#C97D16] transition cursor-pointer"
            >
              <ArrowDown className="h-3.5 w-3.5" /> 前往任務
            </button>
          )}
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selected.query)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-xl border border-[#DCE5E3] bg-[#F5F7F6] px-3 py-2 text-xs font-extrabold text-[#085A53] hover:bg-[#E9F3F1] transition"
          >
            <Navigation className="h-3.5 w-3.5" /> 導航
          </a>
        </div>
      </div>
    </div>
  );
}
