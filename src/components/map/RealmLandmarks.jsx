export const LANDMARK_NAMES = {
  yun: '華山咖啡',
  lin: '行啟紀念館',
  xi: '西螺大橋',
  hai: '三條崙',
  tian: '虎尾布袋戲館',
  miao: '北港朝天宮'
};

export function LandmarkArt({ id, done }) {
  const gold = '#E79A2E';
  const green = '#085A53';
  const dark = '#074B45';
  const cream = '#FFFDF8';

  if (id === 'yun') {
    // 華山咖啡山莊＋雙峰雲霧 (2.5D)
    return (
      <g>
        <ellipse cx="0" cy="14" rx="34" ry="12" fill="rgba(8,90,83,0.16)" />
        <polygon points="-28,10 -6,-28 16,10" fill="#2E7D5B" stroke={dark} strokeWidth="1.8" strokeLinejoin="round" />
        <polygon points="0,12 18,-18 34,12" fill="#469672" stroke={dark} strokeWidth="1.8" strokeLinejoin="round" />
        <polygon points="-14,12 -14,-2 0,5 0,19" fill={cream} stroke={dark} strokeWidth="1.6" strokeLinejoin="round" />
        <polygon points="0,5 14,-2 14,12 0,19" fill="#DCE5E3" stroke={dark} strokeWidth="1.6" strokeLinejoin="round" />
        <polygon points="-17,-1 0,-11 17,-1 0,7" fill={done ? gold : '#B33A2B'} stroke={dark} strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M-24,-14 Q-18,-22 -10,-16 Q-2,-22 4,-14 Z" fill="#FFFFFF" opacity="0.92" />
      </g>
    );
  }

  if (id === 'lin') {
    // 斗六行啟紀念館 (2.5D 紅磚洋風歷史建築＋古典拱門廊＋老樹綠蔭)
    return (
      <g>
        <ellipse cx="0" cy="16" rx="36" ry="12" fill="rgba(8,90,83,0.16)" />
        <polygon points="-24,10 -24,-10 0,0 0,20" fill="#B84A39" stroke={dark} strokeWidth="1.6" strokeLinejoin="round" />
        <polygon points="0,0 24,-10 24,10 0,20" fill="#943728" stroke={dark} strokeWidth="1.6" strokeLinejoin="round" />
        <polyline points="-24,-1 0,9 24,-1" fill="none" stroke="#FFFDF8" strokeWidth="2.2" />
        <polygon points="-26,-10 0,-22 26,-10 0,0" fill={done ? gold : '#4A5D5A'} stroke={dark} strokeWidth="1.6" strokeLinejoin="round" />
        <polygon points="-14,15 -14,2 -4,7 -4,20" fill="#FFFDF8" stroke={dark} strokeWidth="1.4" />
        <rect x="-11" y="7" width="4.5" height="9" rx="2.2" fill={dark} />
        <rect x="7" y="1" width="5" height="8" rx="2.5" fill={cream} />
        <rect x="15" y="-2" width="5" height="8" rx="2.5" fill={cream} />
        <circle cx="-26" cy="4" r="7" fill={green} stroke={dark} strokeWidth="1.4" />
      </g>
    );
  }

  if (id === 'xi') {
    // 西螺大橋經典紅色鋼桁架拱橋 (2.5D)
    return (
      <g>
        <ellipse cx="0" cy="15" rx="38" ry="11" fill="rgba(46,125,138,0.22)" />
        <polygon points="-34,6 28,-8 34,-2 -28,12" fill="#DCE5E3" stroke={dark} strokeWidth="1.6" strokeLinejoin="round" />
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
        <polygon points="-18,10 -18,-3 0,4 0,17" fill="#1B4F6E" stroke={dark} strokeWidth="1.5" strokeLinejoin="round" />
        <polygon points="0,4 18,-3 18,10 0,17" fill="#133A52" stroke={dark} strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M-23,-3 Q0,-15 23,-3 L15,3 Q0,-5 -15,3 Z" fill={done ? gold : '#E79A2E'} stroke={dark} strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M23,12 V-14" stroke="#FFFFFF" strokeWidth="2.2" />
        <path d="M23,-14 L16,-20 M23,-14 L30,-19 M23,-14 L24,-6" stroke={dark} strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="-22" cy="8" r="6" fill="#2E7D5B" stroke={dark} strokeWidth="1.3" />
      </g>
    );
  }

  if (id === 'tian') {
    // 虎尾圓環掌中戲意象地標 (2.5D)
    return (
      <g>
        <ellipse cx="0" cy="16" rx="34" ry="12" fill="rgba(231,154,46,0.28)" />
        <ellipse cx="0" cy="12" rx="28" ry="10" fill="#FFFDF8" stroke={dark} strokeWidth="1.6" />
        <ellipse cx="0" cy="10" rx="18" ry="6.5" fill={done ? gold : '#085A53'} stroke={dark} strokeWidth="1.4" />
        <path d="M-8,10 L-6,-2 L6,-2 L8,10 Z" fill="#DCE5E3" stroke={dark} strokeWidth="1.5" />
        <path d="M-12,-2 Q-6,-18 0,-22 Q8,-18 14,-2 Q4,2 -12,-2 Z" fill="#FFFFFF" stroke={dark} strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M-5,-21 L0,-34 L5,-21 Z" fill={gold} stroke={dark} strokeWidth="1.4" strokeLinejoin="round" />
        <circle cx="0" cy="-24" r="4.5" fill={cream} stroke={dark} strokeWidth="1.4" />
        <ellipse cx="0" cy="-22" rx="15" ry="15" fill="none" stroke={gold} strokeWidth="1.8" strokeDasharray="4 3" />
      </g>
    );
  }

  // miao: 北港朝天宮重簷大殿 (2.5D)
  return (
    <g>
      <ellipse cx="0" cy="16" rx="34" ry="12" fill="rgba(179,58,43,0.22)" />
      <polygon points="-20,10 -20,-4 0,4 0,18" fill="#B33A2B" stroke={dark} strokeWidth="1.6" strokeLinejoin="round" />
      <polygon points="0,4 20,-4 20,10 0,18" fill="#8E2B1E" stroke={dark} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M-26,-4 Q0,-16 26,-4 L18,2 Q0,-6 -18,2 Z" fill={gold} stroke={dark} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M-18,-15 Q0,-28 18,-15 L12,-9 Q0,-17 -12,-9 Z" fill={done ? '#FFD23F' : '#E79A2E'} stroke={dark} strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="-10" cy="5" r="2.5" fill="#FFD23F" />
      <circle cx="10" cy="5" r="2.5" fill="#FFD23F" />
    </g>
  );
}
