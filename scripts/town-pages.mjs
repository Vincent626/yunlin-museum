// Plain HTML guide pages for search engines and first-time visitors: /town/ and /town/<id>/.
// Runs before every build; the output is not committed.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { REALMS, TOWNS_20, TRANSIT_BY_TOWN } from '../src/data/yunlin.js';
import { PHOTO_CREDIT, TOWN_GUIDES } from '../src/data/townGuides.js';
import { OFFICIAL_BUS_URL, SCHEDULE_CHECKED } from '../src/data/transitTrips.js';

const SITE = 'https://yunlin-museum.pages.dev';
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const jsonLd = (data) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
const mapUrl = (q) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

const CSS = `*{box-sizing:border-box}body{margin:0;background:#F5F7F6;color:#16201F;font:16px/1.75 "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif}
a{color:#085A53}.w{max-width:760px;margin:0 auto;padding:0 16px}header{background:#085A53}header a{display:block;padding:14px 0;color:#fff;font-weight:900;text-decoration:none}
.crumb{margin:16px 0 0;font-size:14px;color:#5A6B69}h1{margin:4px 0 0;font-size:30px;line-height:1.3;overflow-wrap:anywhere}h2{margin:32px 0 12px;font-size:21px}h3{margin:0 0 4px;font-size:18px}
.lead{margin:12px 0 0;padding-left:12px;border-left:4px solid var(--c)}.card{margin:0 0 16px;overflow:hidden;background:#fff;border:1px solid #E0E8E6;border-radius:18px}
.card img{display:block;width:100%;height:auto;aspect-ratio:3/2;object-fit:cover;background:#E0E8E6}.card div{padding:14px 16px}.card p{margin:0 0 6px}
.route{display:flex;flex-wrap:wrap;gap:8px;margin:0;padding:0;list-style:none}.route li{padding:6px 14px;background:#fff;border:1px solid #DCE5E3;border-radius:99px;font-weight:700}
.note{padding:12px 14px;background:#FEF5E6;border:1px solid #F2D29B;border-radius:14px;color:#7A4705;font-size:14px}.note a{color:inherit}
.cta{display:block;margin:24px 0 0;padding:15px 18px;background:#085A53;border-radius:16px;color:#fff;font-size:18px;font-weight:900;text-align:center;text-decoration:none}.sub{margin:8px 0 0;text-align:center;font-size:14px;color:#5A6B69}
.towns{display:flex;flex-wrap:wrap;gap:8px}.towns a{padding:8px 14px;background:#fff;border:1px solid #DCE5E3;border-radius:99px;font-weight:700;text-decoration:none}
footer{margin-top:36px;padding:20px 0 32px;border-top:1px solid #E0E8E6;font-size:13px;color:#5A6B69}`;

function layout({ title, description, path, image, color, data, body }) {
  return `<!doctype html>
<html lang="zh-Hant">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#085A53">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${SITE}${path}">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="96x96" href="/favicon-96x96.png">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
<meta property="og:type" content="article">
<meta property="og:locale" content="zh_TW">
<meta property="og:site_name" content="六境雲林">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${SITE}${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<style>${CSS}</style>
${jsonLd(data)}
<script type="module" src="/town/visit.js"></script>
</head>
<body style="--c:${color}">
<header><div class="w"><a href="/">六境雲林｜雲林堅果證</a></div></header>
<main class="w">${body}</main>
<footer><div class="w">
<p>${esc(PHOTO_CREDIT.text)}。依<a href="${PHOTO_CREDIT.license}">政府資料開放授權條款－第1版</a>使用，原始資料見<a href="${PHOTO_CREDIT.dataset}">政府資料開放平臺</a>。</p>
<p>景點開放時間與活動可能異動，出發前請先查詢。《六境雲林》為封測體驗版，由雲林堅果研究院製作。</p>
</div></footer>
</body>
</html>
`;
}

const townLinks = (list) => `<div class="towns">${list.map((t) => `<a href="/town/${t.id}/">${esc(t.name)}</a>`).join('')}</div>`;

export function townPage(town) {
  const realm = REALMS.find((r) => r.id === town.realm);
  const spots = TOWN_GUIDES[town.id].map(([, name, text], i) => ({ name, text, photo: `/town-photos/${town.id}-${i + 1}.webp` }));
  const transit = TRANSIT_BY_TOWN[town.id];
  const quote = town.guide.replace(/[「」]/g, '');
  const names = spots.map((s) => s.name).join('、');
  const neighbours = TOWNS_20.filter((t) => t.realm === town.realm && t.id !== town.id);
  const path = `/town/${town.id}/`;
  return layout({
    title: `${town.name}景點與一日散步路線：${town.trail}｜六境雲林`,
    description: `${town.name}怎麼玩？推薦${names}，附散步路線與大眾運輸。${quote}`,
    path,
    image: `/og/${town.id}.jpg`,
    color: realm.color,
    data: {
      '@context': 'https://schema.org',
      '@type': 'TouristDestination',
      name: `雲林縣${town.name}`,
      description: quote,
      url: `${SITE}${path}`,
      image: spots.map((s) => `${SITE}${s.photo}`),
      includesAttraction: spots.map((s) => ({ '@type': 'TouristAttraction', name: s.name, description: s.text }))
    },
    body: `
<p class="crumb"><a href="/town/">雲林 20 鄉鎮</a>・${esc(realm.name)}</p>
<h1>${esc(town.name)}・${esc(town.trail)}</h1>
<p class="lead">${esc(quote)}</p>
<h2>推薦景點</h2>
${spots
  .map(
    (s, i) => `<section class="card"><img src="${s.photo}" alt="${esc(town.name)}${esc(s.name)}" width="960" height="640"${i ? ' loading="lazy"' : ' fetchpriority="high"'}>
<div><h3>${esc(s.name)}</h3><p>${esc(s.text)}</p><a href="${esc(mapUrl(`雲林${town.name} ${s.name}`))}" rel="noopener">在 Google 地圖查看</a></div></section>`
  )
  .join('\n')}
<h2>散步路線</h2>
<ol class="route">${town.route.split('→').map((s, i) => `<li>${i + 1}. ${esc(s)}</li>`).join('')}</ol>
<h2>怎麼去${esc(town.name)}</h2>
<p><strong>${esc(transit.tag)}</strong><br>${esc(transit.tip)}</p>
<p class="note">班次僅供參考（${SCHEDULE_CHECKED}查詢），可能調整或停駛。出發前請到<a href="${OFFICIAL_BUS_URL}" rel="noopener">公路客運即時動態資訊網</a>確認，並先查好回程末班。</p>
<a class="cta" href="/?town=${town.id}">開始玩${esc(town.name)}小任務</a>
<p class="sub">免下載、免註冊，打開就能玩</p>
${neighbours.length ? `<h2>${esc(realm.char)}境的其他鄉鎮</h2>${townLinks(neighbours)}` : ''}
<p><a href="/town/">看全部 20 鄉鎮</a></p>`
  });
}

export function indexPage() {
  return layout({
    title: '雲林 20 鄉鎮景點與散步路線｜六境雲林',
    description: '雲林怎麼玩？從古坑咖啡、斗六老街、西螺大橋到北港朝天宮與口湖濕地，20 鄉鎮景點照片、散步路線與大眾運輸一次看。',
    path: '/town/',
    image: '/og.jpg?v=3',
    color: '#085A53',
    data: {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: '雲林 20 鄉鎮',
      itemListElement: TOWNS_20.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, url: `${SITE}/town/${t.id}/` }))
    },
    body: `
<h1>雲林 20 鄉鎮景點與散步路線</h1>
<p class="lead">雲林分成雲、林、溪、海、田、廟六境，選一境走進去。</p>
${REALMS.map((r) => `<h2>${esc(r.name)}</h2>${townLinks(TOWNS_20.filter((t) => t.realm === r.id))}`).join('\n')}
<a class="cta" href="/">打開六境雲林地圖</a>
<p class="sub">免下載、免註冊，打開就能玩</p>`
  });
}

function build() {
  const write = (dir, html) => {
    mkdirSync(`public/town/${dir}`, { recursive: true });
    writeFileSync(`public/town/${dir}index.html`, html);
  };
  for (const t of TOWNS_20) {
    TOWN_GUIDES[t.id].forEach((_, i) => {
      if (!existsSync(`public/town-photos/${t.id}-${i + 1}.webp`)) throw new Error(`Missing photo: ${t.id}-${i + 1}`);
    });
    write(`${t.id}/`, townPage(t));
  }
  write('', indexPage());
  // The same visit counter as the app, so visitors landing here are counted once.
  writeFileSync('public/town/visit.js', `${readFileSync('src/utils/visitSource.js', 'utf8')}\nrecordVisit();\n`);
  console.log(`town pages: ${TOWNS_20.length + 1}`);
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) build();
