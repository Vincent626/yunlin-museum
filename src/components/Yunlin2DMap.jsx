import { useState } from 'react';
import { REALMS, TOWNS_20, RAIL_STATIONS, TOWN_MAP_POS } from '../data/yunlin';
import { LANDMARK_NAMES, LandmarkArt } from './map/RealmLandmarks';

export default function Yunlin2DMap({
  realmsDone,
  townsDone = {},
  onSelectRealm,
  onSelectTown,
  showTransit = false,
  showTowns = false,
  selectedStationId = null,
  onSelectStation,
  liveBuses = [],
  activeBusRoute = null,
  onSelectBus
}) {
  const [hoveredRealmId, setHoveredRealmId] = useState(null);
  const [hoveredBusKey, setHoveredBusKey] = useState(null);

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

      {/* Calibrated Real Yunlin County Silhouette with 2.5D Slab Depth */}
      <path
        d="M188 142 Q265 104 395 86 Q530 72 665 92 Q745 108 776 132 Q806 186 838 282 Q824 358 765 392 Q695 408 610 382 Q525 360 432 356 Q340 364 236 382 Q196 340 182 268 Q174 198 188 142 Z"
        fill="#B2CBC4"
      />
      <path
        d="M188 132 Q265 94 395 76 Q530 62 665 82 Q745 98 776 122 Q806 176 838 272 Q824 348 765 382 Q695 398 610 372 Q525 350 432 346 Q340 354 236 372 Q196 330 182 258 Q174 188 188 132 Z"
        fill="url(#landGrad)"
        stroke="#9CBDB4"
        strokeWidth="2.2"
      />

      {/* Eastern Foothill Contours (Linnei & Gukeng / Caoling) */}
      <path
        d="M686 144 Q734 110 772 130 Q806 182 832 272 Q816 346 756 374 Q702 382 676 332 Q666 236 686 144 Z"
        fill="#C3DDD5"
        opacity="0.72"
      />
      <path
        d="M716 174 Q756 144 786 168 Q812 214 816 286 Q798 342 752 354 Q708 350 702 296 Q700 226 716 174 Z"
        fill="#B3D3CA"
        opacity="0.58"
      />

      {/* Farmland Grid Accents */}
      <polygon points="325,198 388,178 412,206 349,226" fill="#DCECE7" stroke="#BFD8D0" strokeWidth="1.2" />
      <polygon points="502,292 568,272 594,302 528,322" fill="#DCECE7" stroke="#BFD8D0" strokeWidth="1.2" />

      {/* Zhuoshui River (Northern Border) */}
      <path
        d="M174 126 Q335 76 520 68 T786 112"
        fill="none"
        stroke="#5FA7B3"
        strokeWidth="13"
        strokeLinecap="round"
        opacity="0.68"
      />
      <path
        d="M174 126 Q335 76 520 68 T786 112"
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
      <text x="306" y="384" fontSize="11" fontWeight="800" fill="#256B77" opacity="0.75">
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
          {/* 201 HSR Express Corridor (Amber) */}
          <path
            id="transit-path-201"
            d="M446,178 Q548,162 650,168"
            fill="none"
            stroke="#EA580C"
            strokeWidth={activeBusRoute === '201' ? '4' : '2.6'}
            strokeDasharray="6 4"
            opacity={activeBusRoute === '201' ? '0.95' : '0.68'}
          />
          {/* Y02 North-Port Huwei Coastal Shuttle Loop (Rose) */}
          <path
            id="transit-path-y02"
            d="M650,168 Q548,158 446,178 Q458,210 468,234 Q435,282 392,314 Q295,295 232,238 Q242,155 335,142 Q400,145 446,178"
            fill="none"
            stroke="#DB2777"
            strokeWidth={activeBusRoute === 'Y02' ? '4' : '2.8'}
            strokeDasharray="5 5"
            opacity={activeBusRoute === 'Y02' ? '0.95' : '0.72'}
          />
          {/* Y01 Douliu-Gukeng Shuttle Route (Teal) */}
          <path
            id="transit-path-y01"
            d="M650,168 Q695,222 726,276"
            fill="none"
            stroke="#0D9488"
            strokeWidth={activeBusRoute === 'Y01' ? '4.2' : '3'}
            strokeDasharray="6 4"
            opacity={activeBusRoute === 'Y01' ? '0.95' : '0.78'}
          />
          {/* HSR Corridor (Orange) */}
          <path
            id="transit-path-hsr"
            d="M468 68 Q454 122 446 178 Q450 280 462 368"
            fill="none"
            stroke="#D97706"
            strokeWidth="3"
            strokeDasharray="8 5"
            opacity="0.78"
          />
          {/* TRA Corridor (Blue) */}
          <path
            id="transit-path-tra"
            d={`M764,104 L${traPoints.split(' ').join(' L')} L546,374`}
            fill="none"
            stroke="#1D4ED8"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.78"
          />
          <polyline
            points={`764,104 ${traPoints} 546,374`}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.2"
            strokeDasharray="6 6"
            opacity="0.85"
          />

          {/* Animated Mini HSR Bullet Train */}
          <g>
            <rect x="-10" y="-4" width="20" height="8" rx="4" fill="#EA580C" stroke="#FFFFFF" strokeWidth="1.4" />
            <circle cx="5" cy="0" r="1.6" fill="#FEF08A" />
            <animateMotion dur="6.5s" repeatCount="indefinite" rotate="auto">
              <mpath href="#transit-path-hsr" />
            </animateMotion>
          </g>

          {/* Animated Mini TRA Local Train */}
          <g>
            <rect x="-9" y="-4" width="18" height="8" rx="2.5" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="1.3" />
            <rect x="-5" y="-2" width="4" height="4" rx="0.8" fill="#DBEAFE" />
            <rect x="1" y="-2" width="4" height="4" rx="0.8" fill="#DBEAFE" />
            <animateMotion dur="11s" repeatCount="indefinite" rotate="auto">
              <mpath href="#transit-path-tra" />
            </animateMotion>
          </g>

          {/* Animated Mini Y01 Shuttle Bus (only when no live Y01 GPS buses) */}
          {!liveBuses.some((b) => b.routeId === 'Y01') && (
            <g>
              <rect x="-7" y="-4" width="14" height="8" rx="2" fill="#0D9488" stroke="#FFFFFF" strokeWidth="1.2" />
              <animateMotion dur="8.5s" repeatCount="indefinite" rotate="auto">
                <mpath href="#transit-path-y01" />
              </animateMotion>
            </g>
          )}

          {/* Animated Mini Y02 Coastal Shuttle Bus (only when no live Y02 GPS buses) */}
          {!liveBuses.some((b) => b.routeId === 'Y02') && (
            <g>
              <rect x="-7" y="-4" width="14" height="8" rx="2" fill="#DB2777" stroke="#FFFFFF" strokeWidth="1.2" />
              <animateMotion dur="17s" repeatCount="indefinite" rotate="auto">
                <mpath href="#transit-path-y02" />
              </animateMotion>
            </g>
          )}

          {/* Live TDX GPS Moving Golden Chest Bus Markers (compact dots; plate tag shown on hover) */}
          {liveBuses
            .filter(
              (b) =>
                b.lat != null &&
                b.lon != null &&
                (!activeBusRoute || activeBusRoute === 'rail' || activeBusRoute === b.routeId)
            )
            .map((b, idx) => {
              const bx = Math.max(210, Math.min(810, 165 + (Number(b.lon) - 120.18) * 1300));
              const by = Math.max(95, Math.min(365, 140 + (23.77 - Number(b.lat)) * 950));
              const busKey = `${b.routeId}-${b.plateNumb}-${idx}`;
              const isActive = activeBusRoute === b.routeId;
              const isHovered = hoveredBusKey === busKey;
              const routeColor =
                b.routeId === '201' ? '#EA580C' : b.routeId === 'Y01' ? '#0D9488' : '#DB2777';
              const tag = `${b.routeId} ${b.plateNumb}`;
              const tagW = Math.max(66, tag.length * 6.4 + 14);
              return (
                <g
                  key={`live-bus-${busKey}`}
                  transform={`translate(${bx}, ${by})`}
                  onClick={() => onSelectBus?.(b)}
                  onMouseEnter={() => setHoveredBusKey(busKey)}
                  onMouseLeave={() => setHoveredBusKey((cur) => (cur === busKey ? null : cur))}
                  className="cursor-pointer outline-none"
                  role="button"
                  tabIndex={0}
                  aria-label={`即時公車 ${b.routeId} 車號 ${b.plateNumb}`}
                >
                  <circle cx="0" cy="0" r="11" fill="#F59E0B" opacity="0.24">
                    <animate attributeName="r" values="8;15;8" dur="2.4s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.38;0.06;0.38" dur="2.4s" repeatCount="indefinite" />
                  </circle>
                  <circle
                    cx="0"
                    cy="0"
                    r={isActive || isHovered ? 7.5 : 6}
                    fill={routeColor}
                    stroke="#FEF08A"
                    strokeWidth="2"
                  />
                  {isHovered && (
                    <g transform={`translate(${-tagW / 2}, -24)`} className="pointer-events-none">
                      <rect
                        x="0"
                        y="0"
                        width={tagW}
                        height="16"
                        rx="8"
                        fill="#16201F"
                        stroke="#FDE68A"
                        strokeWidth="1.2"
                        opacity="0.96"
                      />
                      <text
                        x={tagW / 2}
                        y="11"
                        textAnchor="middle"
                        fontSize="8.5"
                        fontWeight="800"
                        fill="#FFFFFF"
                      >
                        {tag}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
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

      {/* Optional 20-Township Relative Position Layer */}
      {showTowns && (
        <g aria-label="雲林 20 鄉鎮相對位置圖層">
          {TOWNS_20.map((t) => {
            const pos = TOWN_MAP_POS[t.id];
            if (!pos) return null;
            const realm = byId[t.realm];
            const done = Boolean(townsDone[t.id]);
            const shortName = t.name.replace(/[市鎮鄉]$/, '');
            return (
              <g
                key={t.id}
                transform={`translate(${pos.x}, ${pos.y})`}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectTown?.(t.realm, t.id);
                }}
                className="cursor-pointer outline-none focus:outline-none"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectTown?.(t.realm, t.id);
                  }
                }}
              >
                <circle
                  cx="0"
                  cy="0"
                  r={done ? 5.5 : 4.5}
                  fill={done ? '#E79A2E' : '#FFFFFF'}
                  stroke={realm?.color || '#085A53'}
                  strokeWidth="2.2"
                />
                <rect
                  x="-17"
                  y="-22"
                  width="34"
                  height="15"
                  rx="7.5"
                  fill={done ? '#074B45' : 'rgba(255,255,255,0.92)'}
                  stroke={realm?.color || '#085A53'}
                  strokeWidth="1"
                />
                <text
                  x="0"
                  y="-11.5"
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="800"
                  fill={done ? '#FFFFFF' : '#16201F'}
                >
                  {shortName}
                </text>
              </g>
            );
          })}
          {/* Live TDX GPS Moving Golden Chest Bus Markers */}
          {liveBuses
            .filter((b) => b.lat != null && b.lon != null)
            .map((b, idx) => {
              const bx = Math.max(210, Math.min(810, 165 + (Number(b.lon) - 120.18) * 1300));
              const by = Math.max(95, Math.min(365, 140 + (23.77 - Number(b.lat)) * 950));
              const isActive = activeBusRoute === b.routeId;
              const routeColor =
                b.routeId === '201' ? '#EA580C' : b.routeId === 'Y01' ? '#0D9488' : '#DB2777';
              const tag = `${b.routeId} ${b.plateNumb}`;
              const tagW = Math.max(66, tag.length * 6.4 + 14);
              return (
                <g
                  key={`live-bus-${b.routeId}-${b.plateNumb}-${idx}`}
                  transform={`translate(${bx}, ${by})`}
                  onClick={() => onSelectBus?.(b)}
                  className="cursor-pointer outline-none"
                  role="button"
                  tabIndex={0}
                  aria-label={`即時公車 ${b.routeId} 車號 ${b.plateNumb}`}
                >
                  <circle cx="0" cy="0" r="14" fill="#F59E0B" opacity="0.28">
                    <animate attributeName="r" values="10;20;10" dur="2.2s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.45;0.08;0.45" dur="2.2s" repeatCount="indefinite" />
                  </circle>
                  <circle
                    cx="0"
                    cy="0"
                    r={isActive ? 9 : 7.5}
                    fill="#F59E0B"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <text x="0" y="3.5" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#FFFFFF">
                    車
                  </text>
                  <g transform={`translate(${-tagW / 2}, -25)`}>
                    <rect
                      x="0"
                      y="0"
                      width={tagW}
                      height="16"
                      rx="8"
                      fill={isActive ? routeColor : '#16201F'}
                      stroke="#FDE68A"
                      strokeWidth="1.2"
                      opacity="0.94"
                    />
                    <text
                      x={tagW / 2}
                      y="11"
                      textAnchor="middle"
                      fontSize="8.5"
                      fontWeight="800"
                      fill="#FFFFFF"
                    >
                      {tag}
                    </text>
                  </g>
                </g>
              );
            })}
        </g>
      )}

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
          {/* Live TDX GPS Moving Golden Chest Bus Markers */}
          {liveBuses
            .filter((b) => b.lat != null && b.lon != null)
            .map((b, idx) => {
              const bx = Math.max(210, Math.min(810, 165 + (Number(b.lon) - 120.18) * 1300));
              const by = Math.max(95, Math.min(365, 140 + (23.77 - Number(b.lat)) * 950));
              const isActive = activeBusRoute === b.routeId;
              const routeColor =
                b.routeId === '201' ? '#EA580C' : b.routeId === 'Y01' ? '#0D9488' : '#DB2777';
              const tag = `${b.routeId} ${b.plateNumb}`;
              const tagW = Math.max(66, tag.length * 6.4 + 14);
              return (
                <g
                  key={`live-bus-${b.routeId}-${b.plateNumb}-${idx}`}
                  transform={`translate(${bx}, ${by})`}
                  onClick={() => onSelectBus?.(b)}
                  className="cursor-pointer outline-none"
                  role="button"
                  tabIndex={0}
                  aria-label={`即時公車 ${b.routeId} 車號 ${b.plateNumb}`}
                >
                  <circle cx="0" cy="0" r="14" fill="#F59E0B" opacity="0.28">
                    <animate attributeName="r" values="10;20;10" dur="2.2s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.45;0.08;0.45" dur="2.2s" repeatCount="indefinite" />
                  </circle>
                  <circle
                    cx="0"
                    cy="0"
                    r={isActive ? 9 : 7.5}
                    fill="#F59E0B"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <text x="0" y="3.5" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#FFFFFF">
                    車
                  </text>
                  <g transform={`translate(${-tagW / 2}, -25)`}>
                    <rect
                      x="0"
                      y="0"
                      width={tagW}
                      height="16"
                      rx="8"
                      fill={isActive ? routeColor : '#16201F'}
                      stroke="#FDE68A"
                      strokeWidth="1.2"
                      opacity="0.94"
                    />
                    <text
                      x={tagW / 2}
                      y="11"
                      textAnchor="middle"
                      fontSize="8.5"
                      fontWeight="800"
                      fill="#FFFFFF"
                    >
                      {tag}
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
          {/* Live TDX GPS Moving Golden Chest Bus Markers */}
          {liveBuses
            .filter((b) => b.lat != null && b.lon != null)
            .map((b, idx) => {
              const bx = Math.max(210, Math.min(810, 165 + (Number(b.lon) - 120.18) * 1300));
              const by = Math.max(95, Math.min(365, 140 + (23.77 - Number(b.lat)) * 950));
              const isActive = activeBusRoute === b.routeId;
              const routeColor =
                b.routeId === '201' ? '#EA580C' : b.routeId === 'Y01' ? '#0D9488' : '#DB2777';
              const tag = `${b.routeId} ${b.plateNumb}`;
              const tagW = Math.max(66, tag.length * 6.4 + 14);
              return (
                <g
                  key={`live-bus-${b.routeId}-${b.plateNumb}-${idx}`}
                  transform={`translate(${bx}, ${by})`}
                  onClick={() => onSelectBus?.(b)}
                  className="cursor-pointer outline-none"
                  role="button"
                  tabIndex={0}
                  aria-label={`即時公車 ${b.routeId} 車號 ${b.plateNumb}`}
                >
                  <circle cx="0" cy="0" r="14" fill="#F59E0B" opacity="0.28">
                    <animate attributeName="r" values="10;20;10" dur="2.2s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.45;0.08;0.45" dur="2.2s" repeatCount="indefinite" />
                  </circle>
                  <circle
                    cx="0"
                    cy="0"
                    r={isActive ? 9 : 7.5}
                    fill="#F59E0B"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <text x="0" y="3.5" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#FFFFFF">
                    車
                  </text>
                  <g transform={`translate(${-tagW / 2}, -25)`}>
                    <rect
                      x="0"
                      y="0"
                      width={tagW}
                      height="16"
                      rx="8"
                      fill={isActive ? routeColor : '#16201F'}
                      stroke="#FDE68A"
                      strokeWidth="1.2"
                      opacity="0.94"
                    />
                    <text
                      x={tagW / 2}
                      y="11"
                      textAnchor="middle"
                      fontSize="8.5"
                      fontWeight="800"
                      fill="#FFFFFF"
                    >
                      {tag}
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
