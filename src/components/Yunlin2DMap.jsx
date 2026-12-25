import { REALMS } from '../data/yunlin';

export default function Yunlin2DMap({ realmsDone, onSelectRealm }) {
  const routes = [
    ['hai', 'miao'],
    ['hai', 'tian'],
    ['tian', 'xi'],
    ['tian', 'lin'],
    ['lin', 'yun'],
    ['miao', 'tian']
  ];
  const byId = Object.fromEntries(REALMS.map((r) => [r.id, r]));

  return (
    <svg
      className="w-full h-full block"
      viewBox="0 0 900 460"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="六境雲林互動地圖"
    >
      <defs>
        <linearGradient id="landGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E7F1EF" />
          <stop offset="100%" stopColor="#D7E8E4" />
        </linearGradient>
        <linearGradient id="seaGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#D6EAEF" />
          <stop offset="100%" stopColor="#E8F3F5" />
        </linearGradient>
      </defs>

      <path d="M0 0 L220 0 Q188 150 212 260 Q228 360 165 460 L0 460 Z" fill="url(#seaGrad)" />
      <path d="M215 44 L695 62 L855 182 L832 412 L182 432 Q222 308 196 190 Z" fill="url(#landGrad)" stroke="#C2D7D2" strokeWidth="2" />
      <path d="M675 162 L770 104 L848 186 L828 408 L662 398 Z" fill="#CEE2DC" opacity="0.75" />
      <path d="M188 94 Q360 56 520 82 T818 94" fill="none" stroke="#5FA7B3" strokeWidth="12" strokeLinecap="round" opacity="0.55" />
      <text x="355" y="64" fontSize="12" fontWeight="800" fill="#2E7D8A">濁水溪</text>
      <text x="86" y="230" fontSize="12" fontWeight="800" fill="#1B4F6E" opacity="0.75">台灣海峽</text>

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
            strokeWidth="2.5"
            strokeDasharray="6 6"
            opacity="0.35"
          />
        );
      })}

      {REALMS.map((r) => {
        const done = Boolean(realmsDone[r.id]);
        const { x, y } = r.iso;
        return (
          <g
            key={r.id}
            onClick={() => onSelectRealm(r.id)}
            className="cursor-pointer transition-transform hover:scale-105"
            style={{ transformOrigin: `${x}px ${y}px` }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectRealm(r.id);
              }
            }}
          >
            {!done && (
              <circle cx={x} cy={y} r="28" fill="none" stroke={r.color} strokeWidth="2" opacity="0.4">
                <animate attributeName="r" values="22;38" dur="2.2s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.7;0" dur="2.2s" repeatCount="indefinite" />
              </circle>
            )}
            <circle cx={x} cy={y + 4} r="24" fill="rgba(8, 90, 83, 0.14)" />
            <circle cx={x} cy={y} r="24" fill={done ? '#E79A2E' : '#FFFFFF'} stroke={r.color} strokeWidth="3.5" />
            <text x={x} y={y + 7} textAnchor="middle" fontSize="20" fontWeight="900" fill={done ? '#FFFFFF' : r.color}>
              {r.char}
            </text>
            <g transform={`translate(${x}, ${y + 38})`}>
              <rect x="-46" y="-12" width="92" height="24" rx="12" fill={done ? '#085A53' : '#FFFFFF'} stroke="#DCE5E3" strokeWidth="1.5" />
              <text x="0" y="4" textAnchor="middle" fontSize="12" fontWeight="800" fill={done ? '#FFFFFF' : '#16201F'}>
                {r.char}境{done ? ' ★' : ''}
              </text>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
