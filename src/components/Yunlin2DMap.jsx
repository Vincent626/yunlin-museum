import { useState } from 'react';
import { REALMS, TOWNS_20, RAIL_STATIONS } from '../data/yunlin';
import { LANDMARK_NAMES, LandmarkArt } from './map/RealmLandmarks';

export default function Yunlin2DMap({
  realmsDone,
  townsDone = {},
  onSelectRealm,
  showTransit = false,
  selectedStationId = null,
  onSelectStation
}) {
  const [hoveredRealmId, setHoveredRealmId] = useState(null);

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

  const totalTownsDone = Object.keys(townsDone || {}).length;
  const totalRealmsDone = Object.keys(realmsDone || {}).length;
  const hoveredRealm = hoveredRealmId ? byId[hoveredRealmId] : null;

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
          <stop offset="0%" stopColor="#EAF3F0" />
          <stop offset="100%" stopColor="#CFE3DD" />
        </linearGradient>
        <linearGradient id="seaGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#C4E0EA" />
          <stop offset="100%" stopColor="#E4F1F5" />
        </linearGradient>
        <radialGradient id="doneGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFD23F" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#FFD23F" stopOpacity="0" />
        </radialGradient>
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

      {/* Ocean & Cartographic Grid */}
      <rect x="0" y="0" width="900" height="460" fill="url(#seaGrad)" />
      <g stroke="#FFFFFF" strokeWidth="1" opacity="0.28">
        <line x1="0" y1="115" x2="900" y2="115" strokeDasharray="4 6" />
        <line x1="0" y1="230" x2="900" y2="230" strokeDasharray="4 6" />
        <line x1="0" y1="345" x2="900" y2="345" strokeDasharray="4 6" />
        <line x1="180" y1="0" x2="180" y2="460" strokeDasharray="4 6" />
        <line x1="360" y1="0" x2="360" y2="460" strokeDasharray="4 6" />
        <line x1="540" y1="0" x2="540" y2="460" strokeDasharray="4 6" />
        <line x1="720" y1="0" x2="720" y2="460" strokeDasharray="4 6" />
      </g>

      {/* Tidal Ripples */}
      <path
        d="M36 142 Q88 130 140 142 M24 260 Q78 248 132 260 M48 368 Q96 356 144 368"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2"
        opacity="0.45"
        strokeLinecap="round"
      />

      {/* Compass Rose (Top-Left Taiwan Strait) */}
      <g transform="translate(68, 66)" opacity="0.72" aria-hidden="true">
        <circle cx="0" cy="0" r="22" fill="rgba(255,255,255,0.45)" stroke="#1B4F6E" strokeWidth="1.2" />
        <circle cx="0" cy="0" r="17" fill="none" stroke="#1B4F6E" strokeWidth="0.8" strokeDasharray="2 2" />
        <polygon points="0,-16 4,-3 0,-6 -4,-3" fill="#B33A2B" />
        <polygon points="0,16 4,3 0,6 -4,3" fill="#1B4F6E" />
        <polygon points="16,0 3,4 6,0 3,-4" fill="#1B4F6E" opacity="0.65" />
        <polygon points="-16,0 -3,4 -6,0 -3,-4" fill="#1B4F6E" opacity="0.65" />
        <text x="0" y="-25" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#1B4F6E">
          N
        </text>
      </g>

      {/* Organic Yunlin Landmass Silhouette with 2.5D Slab Depth */}
      <path
        d="M235 88 Q385 52 540 68 Q660 76 742 102 Q816 140 854 202 Q866 286 824 374 Q766 420 676 416 Q565 408 450 422 Q335 436 244 404 Q168 370 156 294 Q146 218 188 144 Q208 102 235 88 Z"
        fill="#B2CBC4"
      />
      <path
        d="M235 78 Q385 42 540 58 Q660 66 742 92 Q816 130 854 192 Q866 276 824 364 Q766 410 676 406 Q565 398 450 412 Q335 426 244 394 Q168 360 156 284 Q146 208 188 134 Q208 92 235 78 Z"
        fill="url(#landGrad)"
        stroke="#9CBDB4"
        strokeWidth="2.2"
      />

      {/* Eastern Foothill Contours (Gukeng & Linnei) */}
      <path
        d="M676 154 Q734 106 792 126 Q846 174 842 276 Q828 368 754 396 Q684 398 658 346 Q646 248 676 154 Z"
        fill="#C3DDD5"
        opacity="0.72"
      />
      <path
        d="M708 182 Q756 140 798 160 Q832 204 824 292 Q810 356 754 372 Q702 366 694 312 Q690 236 708 182 Z"
        fill="#B3D3CA"
        opacity="0.58"
      />

      {/* Farmland Grid Accents */}
      <polygon points="325,198 388,178 412,206 349,226" fill="#DCECE7" stroke="#BFD8D0" strokeWidth="1.2" />
      <polygon points="502,292 568,272 594,302 528,322" fill="#DCECE7" stroke="#BFD8D0" strokeWidth="1.2" />

      {/* Zhuoshui River (Northern Border) */}
      <path
        d="M174 108 Q350 56 530 78 T826 98"
        fill="none"
        stroke="#5FA7B3"
        strokeWidth="14"
        strokeLinecap="round"
        opacity="0.68"
      />
      <path
        d="M174 108 Q350 56 530 78 T826 98"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeDasharray="12 10"
        opacity="0.55"
        strokeLinecap="round"
      />
      <text x="342" y="64" fontSize="12" fontWeight="800" fill="#256B77">
        濁水溪
      </text>
      <text x="68" y="232" fontSize="12.5" fontWeight="800" fill="#1B4F6E" opacity="0.72">
        台灣海峽
      </text>
      <text x="206" y="424" fontSize="11" fontWeight="800" fill="#256B77" opacity="0.75">
        北港溪
      </text>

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
            opacity="0.4"
            className="route-flow"
          />
        );
      })}

      {/* Optional Transit Layer: HSR + TRA + Taiwan Tourist Shuttle Y01/Y02 */}
      {showTransit && (
        <g aria-hidden="true">
          {/* Y02 North-Port Huwei Coastal Shuttle Loop (Rose) */}
          <path
            d="M615,174 Q510,165 368,204 Q405,245 430,270 Q370,320 310,350 Q230,335 185,280 Q215,180 300,158 Q340,155 368,204"
            fill="none"
            stroke="#DB2777"
            strokeWidth="2.8"
            strokeDasharray="5 5"
            opacity="0.72"
          />
          {/* Y01 Douliu-Gukeng Shuttle Route (Teal) */}
          <path
            d="M615,174 Q665,220 745,270"
            fill="none"
            stroke="#0D9488"
            strokeWidth="3"
            strokeDasharray="6 4"
            opacity="0.78"
          />
          {/* HSR Corridor (Orange) */}
          <path
            d="M402 65 Q380 135 368 204 Q376 310 392 415"
            fill="none"
            stroke="#D97706"
            strokeWidth="3"
            strokeDasharray="8 5"
            opacity="0.78"
          />
          {/* TRA Corridor (Blue) */}
          <polyline
            points={`775,112 ${traPoints} 534,408`}
            fill="none"
            stroke="#1D4ED8"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.78"
          />
          <polyline
            points={`775,112 ${traPoints} 534,408`}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.2"
            strokeDasharray="6 6"
            opacity="0.85"
          />
        </g>
      )}

      {/* 6 Iconic 2.5D Landmarks + High-Contrast Editorial Stamp Badges */}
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
            onMouseEnter={() => setHoveredRealmId(r.id)}
            onMouseLeave={() => setHoveredRealmId((cur) => (cur === r.id ? null : cur))}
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
              {allDone && <circle cx="0" cy="0" r="48" fill="url(#doneGlow)" />}

              {!anyDone && (
                <circle cx="0" cy="4" r="28" fill="none" stroke={r.color} strokeWidth="2" opacity="0.35">
                  <animate attributeName="r" values="26;46" dur="2.5s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.6;0" dur="2.5s" repeatCount="indefinite" />
                </circle>
              )}

              <LandmarkArt id={r.id} done={anyDone} />

              {/* High-Contrast Mobile-Friendly Stamp Label */}
              <g transform="translate(0, 37)">
                <rect x="-71" y="-11" width="142" height="28" rx="6" fill="rgba(7,75,69,0.22)" />
                <rect
                  x="-71"
                  y="-13"
                  width="142"
                  height="28"
                  rx="6"
                  fill={allDone ? '#E79A2E' : '#074B45'}
                  stroke={anyDone ? '#FFD23F' : '#E79A2E'}
                  strokeWidth="1.6"
                />
                <text x="0" y="5" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#FFFFFF">
                  {allDone ? '★ ' : ''}
                  {r.char}境・{landmarkLabel} {doneCount}/{realmTowns.length}
                </text>
              </g>
            </g>
          </g>
        );
      })}

      {/* Optional HSR & TRA Station Pins */}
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

      {/* Mini Progress HUD (Bottom-Left) */}
      <g transform="translate(18, 420)" aria-hidden="true">
        <rect x="0" y="0" width="174" height="26" rx="13" fill="rgba(7,75,69,0.88)" />
        <text x="87" y="16.5" textAnchor="middle" fontSize="11" fontWeight="800" fill="#FFFFFF">
          探索進度 {totalRealmsDone}/6 境・{totalTownsDone}/20 鄉鎮
        </text>
      </g>

      {/* Desktop Hover Township Preview Pill (Top-Center) */}
      {hoveredRealm && (
        <g transform="translate(450, 18)" className="pointer-events-none">
          <rect
            x="-210"
            y="0"
            width="420"
            height="26"
            rx="13"
            fill="rgba(7,75,69,0.94)"
            stroke="#E79A2E"
            strokeWidth="1.4"
          />
          <text x="0" y="16.5" textAnchor="middle" fontSize="11" fontWeight="800" fill="#FFFFFF">
            {hoveredRealm.char}境｜{hoveredRealm.subtitle}
          </text>
        </g>
      )}
    </svg>
  );
}
