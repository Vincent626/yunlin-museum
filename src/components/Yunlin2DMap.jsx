import { REALMS, TOWNS_20, RAIL_STATIONS } from '../data/yunlin';

const LANDMARK_NAMES = {
  yun: '華山咖啡',
  lin: '行啟紀念館',
  xi: '西螺大橋',
  hai: '三條崙',
  tian: '虎尾素還真',
  miao: '北港朝天宮'
};

function LandmarkArt({ id, done }) {
  const gold = '#E79A2E';
  const green = '#085A53';
  const dark = '#074B45';
  const cream = '#FFFDF8';

  if (id === 'yun') {
    // 華山咖啡山莊＋雙峰雲霧 (2.5D)
    return (
      <g>
        <ellipse cx="0" cy="14" rx="34" ry="12" fill="rgba(8,90,83,0.16)" />
        {/* Back & front peaks */}
        <polygon points="-28,10 -6,-28 16,10" fill="#2E7D5B" stroke={dark} strokeWidth="1.8" strokeLinejoin="round" />
        <polygon points="0,12 18,-18 34,12" fill="#469672" stroke={dark} strokeWidth="1.8" strokeLinejoin="round" />
        {/* 2.5D Coffee cabin */}
        <polygon points="-14,12 -14,-2 0,5 0,19" fill={cream} stroke={dark} strokeWidth="1.6" strokeLinejoin="round" />
        <polygon points="0,5 14,-2 14,12 0,19" fill="#DCE5E3" stroke={dark} strokeWidth="1.6" strokeLinejoin="round" />
        <polygon points="-17,-1 0,-11 17,-1 0,7" fill={done ? gold : '#B33A2B'} stroke={dark} strokeWidth="1.6" strokeLinejoin="round" />
        {/* Floating cloud */}
        <path d="M-24,-14 Q-18,-22 -10,-16 Q-2,-22 4,-14 Z" fill="#FFFFFF" opacity="0.92" />
      </g>
    );
  }

  if (id === 'lin') {
    // 斗六行啟紀念館 (2.5D 紅磚洋風歷史建築＋古典拱門廊＋老樹綠蔭)
    return (
      <g>
        <ellipse cx="0" cy="16" rx="36" ry="12" fill="rgba(8,90,83,0.16)" />
        {/* Main red-brick hall */}
        <polygon points="-24,10 -24,-10 0,0 0,20" fill="#B84A39" stroke={dark} strokeWidth="1.6" strokeLinejoin="round" />
        <polygon points="0,0 24,-10 24,10 0,20" fill="#943728" stroke={dark} strokeWidth="1.6" strokeLinejoin="round" />
        {/* White horizontal stone trim band */}
        <polyline points="-24,-1 0,9 24,-1" fill="none" stroke="#FFFDF8" strokeWidth="2.2" />
        {/* Hipped roof */}
        <polygon points="-26,-10 0,-22 26,-10 0,0" fill={done ? gold : '#4A5D5A'} stroke={dark} strokeWidth="1.6" strokeLinejoin="round" />
        {/* Classical entrance portico & arches */}
        <polygon points="-14,15 -14,2 -4,7 -4,20" fill="#FFFDF8" stroke={dark} strokeWidth="1.4" />
        <rect x="-11" y="7" width="4.5" height="9" rx="2.2" fill={dark} />
        <rect x="7" y="1" width="5" height="8" rx="2.5" fill={cream} />
        <rect x="15" y="-2" width="5" height="8" rx="2.5" fill={cream} />
        {/* Old tree beside memorial hall */}
        <circle cx="-26" cy="4" r="7" fill={green} stroke={dark} strokeWidth="1.4" />
      </g>
    );
  }

  if (id === 'xi') {
    // 西螺大橋經典紅色鋼桁架拱橋 (2.5D)
    return (
      <g>
        <ellipse cx="0" cy="15" rx="38" ry="11" fill="rgba(46,125,138,0.22)" />
        {/* Bridge deck */}
        <polygon points="-34,6 28,-8 34,-2 -28,12" fill="#DCE5E3" stroke={dark} strokeWidth="1.6" strokeLinejoin="round" />
        {/* Iconic continuous red steel truss arches */}
        <path d="M-28,6 Q-18,-18 -8,2 M-8,2 Q2,-22 12,-3 M12,-3 Q22,-25 30,-7" fill="none" stroke="#C83E2B" strokeWidth="3.8" strokeLinecap="round" />
        <path d="M-28,6 Q-18,-18 -8,2 M-8,2 Q2,-22 12,-3 M12,-3 Q22,-25 30,-7" fill="none" stroke={done ? gold : '#F06A57'} strokeWidth="1.4" strokeLinecap="round" />
        <path d="M-18,-6 V4 M2,-10 V0 M22,-13 V-4" stroke="#C83E2B" strokeWidth="1.5" />
      </g>
    );
  }

  if (id === 'hai') {
    // 四湖三條崙海清宮＋黑森林海風風車 (2.5D)
    return (
      <g>
        <ellipse cx="0" cy="16" rx="36" ry="12" fill="#5FA7B3" opacity="0.45" />
        <path d="M-24,15 Q0,11 24,15" fill="none" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.7" />
        {/* Haiching Temple Hall */}
        <polygon points="-18,10 -18,-3 0,4 0,17" fill="#1B4F6E" stroke={dark} strokeWidth="1.5" strokeLinejoin="round" />
        <polygon points="0,4 18,-3 18,10 0,17" fill="#133A52" stroke={dark} strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M-23,-3 Q0,-15 23,-3 L15,3 Q0,-5 -15,3 Z" fill={done ? gold : '#E79A2E'} stroke={dark} strokeWidth="1.5" strokeLinejoin="round" />
        {/* Coastal wind turbine & pine */}
        <path d="M23,12 V-14" stroke="#FFFFFF" strokeWidth="2.2" />
        <path d="M23,-14 L16,-20 M23,-14 L30,-19 M23,-14 L24,-6" stroke={dark} strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="-22" cy="8" r="6" fill="#2E7D5B" stroke={dark} strokeWidth="1.3" />
      </g>
    );
  }

  if (id === 'tian') {
    // 虎尾圓環素還真鋼雕地標 (2.5D)
    return (
      <g>
        <ellipse cx="0" cy="16" rx="34" ry="12" fill="rgba(231,154,46,0.28)" />
        {/* Roundabout circular plaza */}
        <ellipse cx="0" cy="12" rx="28" ry="10" fill="#FFFDF8" stroke={dark} strokeWidth="1.6" />
        <ellipse cx="0" cy="10" rx="18" ry="6.5" fill={done ? gold : '#085A53'} stroke={dark} strokeWidth="1.4" />
        {/* Pedestal */}
        <path d="M-8,10 L-6,-2 L6,-2 L8,10 Z" fill="#DCE5E3" stroke={dark} strokeWidth="1.5" />
        {/* Stylized Su Huan-Jen steel sculpture (flowing robe + lotus crown) */}
        <path d="M-12,-2 Q-6,-18 0,-22 Q8,-18 14,-2 Q4,2 -12,-2 Z" fill="#FFFFFF" stroke={dark} strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M-5,-21 L0,-34 L5,-21 Z" fill={gold} stroke={dark} strokeWidth="1.4" strokeLinejoin="round" />
        <circle cx="0" cy="-24" r="4.5" fill={cream} stroke={dark} strokeWidth="1.4" />
        {/* Steel halo ring */}
        <ellipse cx="0" cy="-22" rx="15" ry="15" fill="none" stroke={gold} strokeWidth="1.8" strokeDasharray="4 3" />
      </g>
    );
  }

  // miao: 北港朝天宮重簷大殿 (2.5D)
  return (
    <g>
      <ellipse cx="0" cy="16" rx="34" ry="12" fill="rgba(179,58,43,0.22)" />
      {/* Temple base */}
      <polygon points="-20,10 -20,-4 0,4 0,18" fill="#B33A2B" stroke={dark} strokeWidth="1.6" strokeLinejoin="round" />
      <polygon points="0,4 20,-4 20,10 0,18" fill="#8E2B1E" stroke={dark} strokeWidth="1.6" strokeLinejoin="round" />
      {/* Lower eaves */}
      <path d="M-26,-4 Q0,-16 26,-4 L18,2 Q0,-6 -18,2 Z" fill={gold} stroke={dark} strokeWidth="1.6" strokeLinejoin="round" />
      {/* Upper eaves */}
      <path d="M-18,-15 Q0,-28 18,-15 L12,-9 Q0,-17 -12,-9 Z" fill={done ? '#FFD23F' : '#E79A2E'} stroke={dark} strokeWidth="1.6" strokeLinejoin="round" />
      {/* Red lanterns */}
      <circle cx="-10" cy="5" r="2.5" fill="#FFD23F" />
      <circle cx="10" cy="5" r="2.5" fill="#FFD23F" />
    </g>
  );
}

export default function Yunlin2DMap({
  realmsDone,
  townsDone = {},
  onSelectRealm,
  showTransit = false,
  selectedStationId = null,
  onSelectStation
}) {
  const routes = [
    ['hai', 'miao'],
    ['hai', 'tian'],
    ['tian', 'xi'],
    ['tian', 'lin'],
    ['lin', 'yun'],
    ['miao', 'tian']
  ];
  const byId = Object.fromEntries(REALMS.map((r) => [r.id, r]));
  const traPoints = RAIL_STATIONS.filter((s) => s.type === 'tra')
    .map((s) => `${s.iso.x},${s.iso.y}`)
    .join(' ');

  return (
    <svg
      className="w-full h-full block select-none"
      viewBox="0 0 900 460"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="六境雲林探索地圖"
    >
      <defs>
        <linearGradient id="landGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E7F1EF" />
          <stop offset="100%" stopColor="#D3E6E1" />
        </linearGradient>
        <linearGradient id="seaGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#CBE4EC" />
          <stop offset="100%" stopColor="#E6F2F5" />
        </linearGradient>
        <style>{`
          @keyframes dashFlow {
            to { stroke-dashoffset: -28; }
          }
          .route-flow {
            animation: dashFlow 2.4s linear infinite;
          }
          .landmark-pin {
            transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
          }
          .landmark-pin:hover {
            transform: translateY(-5px);
          }
        `}</style>
      </defs>

      {/* Ocean & Tidal Ripples */}
      <path d="M0 0 L225 0 Q190 150 214 260 Q230 360 165 460 L0 460 Z" fill="url(#seaGrad)" />
      <path d="M40 90 Q90 80 140 92 M25 200 Q80 188 135 202 M50 340 Q100 328 150 340" fill="none" stroke="#FFFFFF" strokeWidth="2" opacity="0.45" strokeLinecap="round" />

      {/* Yunlin Landmass with subtle 3D slab depth */}
      <path d="M215 52 L695 70 L855 190 L832 420 L182 440 Q222 316 196 198 Z" fill="#B5CEC8" />
      <path d="M215 42 L695 60 L855 180 L832 410 L182 430 Q222 306 196 188 Z" fill="url(#landGrad)" stroke="#A7C4BD" strokeWidth="2" />

      {/* Topographic Foothill Contours */}
      <path d="M675 162 L770 104 L848 186 L828 408 L662 398 Z" fill="#C7DFD8" opacity="0.7" />
      <path d="M705 185 L772 130 L832 195 L816 375 L692 368 Z" fill="#B9D6CE" opacity="0.55" />

      {/* Rice field grid accents */}
      <polygon points="335,205 395,185 420,212 360,232" fill="#DCECE7" stroke="#C0D8D1" strokeWidth="1.2" />
      <polygon points="510,295 575,275 600,305 535,325" fill="#DCECE7" stroke="#C0D8D1" strokeWidth="1.2" />

      {/* Zhuoshui River */}
      <path d="M188 94 Q360 56 520 82 T818 94" fill="none" stroke="#5FA7B3" strokeWidth="14" strokeLinecap="round" opacity="0.65" />
      <path d="M188 94 Q360 56 520 82 T818 94" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="12 10" opacity="0.55" strokeLinecap="round" />
      <text x="345" y="64" fontSize="12" fontWeight="800" fill="#2E7D8A">濁水溪</text>
      <text x="78" y="238" fontSize="12" fontWeight="800" fill="#1B4F6E" opacity="0.7">台灣海峽</text>

      {/* Animated Connecting Routes */}
      {routes.map(([a, b]) => {
        const p1 = byId[a].iso;
        const p2 = byId[b].iso;
        return (
          <line
            key={`${a}-${b}`}
            x1={p1.x}
            y1={p1.y}
            x2={p2.x}
            y2={p2.y}
            stroke="#085A53"
            strokeWidth="2.4"
            strokeDasharray="7 7"
            opacity="0.45"
            className="route-flow"
          />
        );
      })}

      {/* Optional HSR & TRA Rail Corridors (rendered underneath landmarks) */}
      {showTransit && (
        <g aria-hidden="true">
          <path
            d="M402 65 Q380 135 368 204 Q376 310 392 415"
            fill="none"
            stroke="#D97706"
            strokeWidth="3"
            strokeDasharray="8 5"
            opacity="0.72"
          />
          <polyline
            points={`775,112 ${traPoints} 534,408`}
            fill="none"
            stroke="#1D4ED8"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.72"
          />
          <polyline
            points={`775,112 ${traPoints} 534,408`}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.2"
            strokeDasharray="6 6"
            opacity="0.82"
          />
        </g>
      )}

      {/* 6 Iconic 2.5D Landmarks + Route-style Editorial Stamp Badges */}
      {REALMS.map((r) => {
        const realmTowns = TOWNS_20.filter((t) => t.realm === r.id);
        const doneCount = realmTowns.filter((t) => Boolean(townsDone[t.id])).length;
        const allDone = doneCount === realmTowns.length;
        const anyDone = doneCount > 0;
        const { x, y } = r.iso;
        const landmarkLabel = LANDMARK_NAMES[r.id] || r.name;

        return (
          <g
            key={r.id}
            transform={`translate(${x}, ${y})`}
            onClick={() => onSelectRealm(r.id)}
            className="cursor-pointer outline-none focus:outline-none"
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectRealm(r.id);
              }
            }}
          >
            <g className="landmark-pin">
              {!anyDone && (
                <circle cx="0" cy="4" r="28" fill="none" stroke={r.color} strokeWidth="2" opacity="0.35">
                  <animate attributeName="r" values="26;46" dur="2.5s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.6;0" dur="2.5s" repeatCount="indefinite" />
                </circle>
              )}

              <LandmarkArt id={r.id} done={anyDone} />

              {/* Editorial Stamp Label (inspired by current.puma.taipei/route/) */}
              <g transform="translate(0, 36)">
                <rect
                  x="-64"
                  y="-12"
                  width="128"
                  height="26"
                  rx="4"
                  fill={allDone ? '#E79A2E' : '#074B45'}
                  stroke={anyDone ? '#FFD23F' : '#E79A2E'}
                  strokeWidth="1.5"
                />
                <text
                  x="0"
                  y="5"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="800"
                  fill="#FFFFFF"
                >
                  {r.char}境・{landmarkLabel} {doneCount}/{realmTowns.length}
                </text>
              </g>
            </g>
          </g>
        );
      })}

      {/* Optional HSR & TRA Station Pins (positioned in clear pockets away from landmarks) */}
      {showTransit && (
        <g aria-label="高鐵與台鐵站點圖層">
          {RAIL_STATIONS.map((st) => {
            const isHsr = st.type === 'hsr';
            const isSelected = selectedStationId === st.id;
            const badgeColor = isHsr ? '#D97706' : '#1D4ED8';
            const labelText = isHsr ? '高鐵雲林' : st.name;
            const labelW = isHsr ? 68 : st.minor ? 46 : 52;
            const labelLeft = st.id === 'hsr-yunlin' || st.id === 'tra-douliu';
            const labelX = labelLeft ? -labelW - 10 : 10;
            return (
              <g
                key={st.id}
                transform={`translate(${st.iso.x}, ${st.iso.y})`}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectStation?.(st);
                }}
                className="cursor-pointer outline-none focus:outline-none"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectStation?.(st);
                  }
                }}
              >
                <circle
                  cx="0"
                  cy="0"
                  r={isSelected ? 9 : st.minor ? 5.5 : 7}
                  fill="#FFFFFF"
                  stroke={badgeColor}
                  strokeWidth={isSelected ? 3.5 : 2.6}
                />
                <circle cx="0" cy="0" r={st.minor ? 2.2 : 3} fill={badgeColor} />
                <g transform={`translate(${labelX}, -10)`}>
                  <rect
                    x="0"
                    y="0"
                    width={labelW}
                    height="20"
                    rx="10"
                    fill={isSelected ? badgeColor : '#FFFFFF'}
                    stroke={badgeColor}
                    strokeWidth="1.5"
                    opacity="0.97"
                  />
                  <text
                    x={labelW / 2}
                    y="13.5"
                    textAnchor="middle"
                    fontSize={st.minor ? '9.5' : '10.5'}
                    fontWeight="800"
                    fill={isSelected ? '#FFFFFF' : badgeColor}
                  >
                    {labelText}
                  </text>
                </g>
              </g>
            );
          })}
        </g>
      )}
    </svg>
  );
}
