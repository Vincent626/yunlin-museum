// Which channel brought a visitor here. Only the channel name leaves the browser.
export const VISIT_SOURCES = {
  ig: 'Instagram',
  fb: 'Facebook',
  threads: 'Threads',
  line: 'LINE',
  youtube: 'YouTube',
  search: '搜尋引擎',
  qr: '現場掃 QR',
  share: '好友分享連結',
  other: '其他網站',
  direct: '直接開啟或不明'
};

const HOSTS = [
  ['ig', /(^|\.)instagram\.com$|^com\.instagram\./],
  ['fb', /(^|\.)(facebook|fb|messenger)\.com$|(^|\.)fb\.me$|^com\.facebook\./],
  ['threads', /(^|\.)threads\.(net|com)$|^com\.instagram\.barcelona/],
  ['line', /(^|\.)(line\.me|liff\.line\.me|line-apps\.com)$|^jp\.naver\.line/],
  ['youtube', /(^|\.)(youtube\.com|youtu\.be)$|^com\.google\.android\.youtube/],
  ['search', /(^|\.)(google|bing|yahoo|duckduckgo)\.[a-z.]+$|^com\.google\.android\.googlequicksearchbox/]
];
// In-app browsers often send no referrer, but they name themselves.
const AGENTS = [
  ['threads', /Barcelona/],
  ['ig', /Instagram/],
  ['fb', /FBAN|FBAV|FB_IAB/],
  ['line', /\bLine\//]
];

export function detectSource({ search = '', referrer = '', userAgent = '', ownHost = '' }) {
  const params = new URLSearchParams(search);
  const tagged = (params.get('from') || params.get('utm_source') || '').toLowerCase();
  const alias = { instagram: 'ig', facebook: 'fb', google: 'search' }[tagged] || tagged;
  if (Object.hasOwn(VISIT_SOURCES, alias)) return alias;
  if (params.get('spot')) return 'qr';

  const agent = AGENTS.find(([, re]) => re.test(userAgent));
  if (agent) return agent[0];

  let host = '';
  try {
    host = new URL(referrer).hostname.toLowerCase();
  } catch {
    // No referrer, or not a URL.
  }
  if (host && host !== ownHost) {
    // Threads first: its Android name also starts with Instagram's.
    const hit = [HOSTS[2], ...HOSTS].find(([, re]) => re.test(host));
    return hit ? hit[0] : 'other';
  }
  if (params.get('invite') || params.get('town') || params.get('trip')) return 'share';
  return 'direct';
}

// Counts one visit per tab. scripts/town-pages.mjs copies this file, so keep it free of imports. Must run before the app removes parameters from the address.
export function recordVisit() {
  try {
    if (/^(localhost|127\.|192\.168\.)/.test(location.hostname) || sessionStorage.getItem('yl_visit')) return;
    const source = detectSource({
      search: location.search,
      referrer: document.referrer,
      userAgent: navigator.userAgent,
      ownHost: location.hostname
    });
    const isNew = !localStorage.getItem('yl_seen');
    sessionStorage.setItem('yl_visit', '1');
    localStorage.setItem('yl_seen', '1');
    fetch('/api/visit', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ source, isNew }),
      keepalive: true
    }).catch(() => {});
  } catch {
    // Storage can be blocked; counting must never affect the page.
  }
}
