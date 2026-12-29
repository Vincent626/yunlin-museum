# 六境雲林・雲林堅果證（Yunlin Museum Beta）

> **「雲林 20 鄉鎮・掃碼輕旅行」** — 不用下載 App、免註冊，拿起手機就能玩！從山林咖啡到海口夕照，走進雲林 20 個鄉鎮完成互動任務，把《20 風土禮物圖鑑》與六星「雲林堅果證」帶回家。

- **正式封測網址**：https://yunlin-museum.pages.dev/
- **設計與開發**：[@momocai0626](https://www.threads.com/@momocai0626)
- **回饋與建議串文**：[Threads 討論串](https://www.threads.com/@momocai0626/post/DhZsCKoEmcV?hl=zh-tw)

---

## 核心功能一覽

1. **六境雲林探索地圖（2.5D 互動海圖）**
   - 依真實地理經緯邊界校準雲林縣輪廓、濁水溪／北港溪水系與六大地標（華山咖啡、行啟紀念館、西螺大橋、三條崙、虎尾素還真、北港朝天宮）。
   - 支援切換 **「20 鄉鎮位置」**（點擊鄉鎮點位直達任務）與 **「鐵道・好行圖層」**（高鐵雲林站、台鐵縱貫線 5 站、台灣好行 Y01 斗六古坑線／Y02 北港虎尾線）。
2. **首發導覽（20 鄉鎮 3 站式文化徑）**
   - 預設「斗六市（推薦首發示範站）」，支援六境與全縣 20 鄉鎮切換。
   - 內建 **「無車族大眾運輸優先線」**（台鐵步行微旅、台灣好行 Y01 / Y02）與 Google Maps 一鍵路線導航，並納入「斗六糖廠竹創基地、虎尾建國眷村、北港水道頭文化園區、石壁竹創森、宜梧滯洪池」等慢遊雲林亮點。
3. **20 鄉鎮獨立任務與《雲林 20 風土禮物圖鑑》**
   - 20 鄉鎮各有專屬互動小遊戲（點燈、手沖咖啡、日曬醬缸、刮刮樂、潮間帶尋寶、拔紅蘿蔔、記憶翻牌等）與即時產製 QR Code 電子兌換券（封測示範核銷碼：`8888`）。
   - 每個任務皆附「我要怎麼抵達？」交通指南與出發點／交通工具一鍵導航。
4. **給雲林的祈願繪馬牆（D1 全站共享）**
   - 不規則掛滿木質繪馬架，正面印有新雲林 LOGO 烙印與 20 鄉鎮朱紅印章；點擊翻面可閱讀祝福並點讚應援。
   - 支援透過獨立彈窗寫下 48 字祝福，並在牆面上 **自由拖曳選位掛上**，座標即時同步至 Cloudflare D1。
5. **雲林 HEART 願景（公民自主參與）**
   - 從公民與旅人視角出發，對齊 **H（居住空間）、E（培力機會）、A（陪伴社群）、R（韌性交通）、T（時間生活）** 五大主軸與「空間／交通／產業世代」三大縫合廊道，支援 D1 即時投票共鳴。
6. **雲林堅果證產生器**
   - 支援 20 鄉鎮地理輪廓浮水印、大頭照縮放／框內平移鎖邊界、6 星 SSR 動態閃卡特效（滑鼠／手機陀螺儀）、手機相簿儲存及 LINE Login 雲端同步唯一流水號（`YL-XXXXX`）。

---

## 技術架構

- **前端**：React 19 + Vite 6 + Tailwind CSS v4 + `lucide-react` + `qrcode` + `canvas-confetti` + `vite-plugin-pwa`
- **後端與資料庫**：Cloudflare Pages Functions（`/api/me`、`/api/sync`、`/api/blessings`、`/api/issues`、`/api/line/*`）+ Cloudflare D1（`yunlin-museum-db`）
- **SEO / 社群**：`og.jpg`（1200×630）、`robots.txt`、`sitemap.xml`、Open Graph / Twitter Card / JSON-LD `WebApplication`

---

## 目錄結構

```text
yunlin-museum/
├── functions/api/          # Cloudflare Pages Functions (LINE Login, D1 同步, 繪馬與議題投票 API)
├── public/                 # 靜態資源 (new-yunlin.png, og.jpg, robots.txt, sitemap.xml)
├── src/
│   ├── components/
│   │   ├── map/            # 2.5D 地標插畫模組 (RealmLandmarks.jsx)
│   │   ├── Yunlin2DMap.jsx # 六境地圖、鐵道好行與 20 鄉鎮圖層
│   │   ├── DouliuMvpView.jsx # 首發導覽（20 鄉鎮 3 站導覽＋無車族優先線）
│   │   ├── RealmModal.jsx  # 鄉鎮互動任務、QR 兌換券與「怎麼抵達」導航
│   │   ├── GiftsView.jsx   # 雲林 20 風土禮物圖鑑
│   │   ├── IssuesView.jsx  # 雲林 HEART 願景與縫合廊道投票
│   │   ├── NutPassView.jsx # 雲林堅果證 Canvas 產製與 SSR 閃卡
│   │   ├── BlessingEmaSection.jsx # 不規則祈願繪馬牆與拖曳掛上
│   │   ├── BetaNoticeModal.jsx    # 進站體驗告知彈窗
│   │   └── AboutModal.jsx  # 設計發想、開發致敬、免責、版權與隱私權宣告
│   ├── data/yunlin.js      # 六境、20 鄉鎮題庫、停靠點、交通與 HEART 願景資料
│   └── utils/              # localStorage、鄉鎮輪廓向量與六境圖示映射
├── schema.sql              # Cloudflare D1 資料表結構
└── wrangler.toml           # Cloudflare Pages & D1 綁定設定
```

---

## 開發與部署指令

```bash
# 安裝依賴
npm install

# 本地開發
npm run dev

# 建置生產版本
npm run build

# 套用遠端 D1 資料表結構
npx wrangler d1 execute yunlin-museum-db --remote --file=schema.sql

# 部署至 Cloudflare Pages
npx wrangler pages deploy dist --project-name=yunlin-museum --branch=main
```

---

## 免責與開發致敬

- 本網站目前為 **概念驗證與封閉測試（Beta）體驗原型**，站內所列之文化徑任務、電子兌換券、庫存狀態與示範核銷碼（`8888`）皆僅供體驗操作展示，並非正式對外可兌換之實體獎勵。
- 互動架構與策展靈感誠摯致敬 **城市行動展｜台北大洋流（current.puma.taipei）** 與 **戒慎恐懼協會會員證產生器（jieshenkongju.netlify.app）**。
- 詳見原始企劃規格書：[雲林觀光-RPG-遊戲想法.md](./雲林觀光-RPG-遊戲想法.md) 與版本紀錄：[CHANGELOG.md](./CHANGELOG.md)。

---

## 雙專案協作架構：主站 × 3D / WebAR 公仔

本專案與 3D 小組維護的 WebAR 專案採「雙專案分工、網址串接」方式協作：

| 專案 | 本機路徑 | 線上網址 | 維護分工與職責 |
| :--- | :--- | :--- | :--- |
| **六境雲林主站** | `D:\AI\yunlin-museum` | `https://yunlin-museum.pages.dev/` | 六境地圖、20 鄉鎮文化小遊戲、雲林堅果證、祈願繪馬牆、2.5D 街景探索與後台 CRUD（2D 角色圖檔位於 `public/yunlin-peanut.png` 與 `public/yunlin-peanut-head.png`）。 |
| **小堅果 3D / WebAR** | `D:\AI\yunlin-peanut-webar` | `https://yunlin-peanut-webar.pages.dev/` | **由 3D 小組負責模型製作與更新**（`public/assets/` 內含 `.blend` 原檔、`.glb`、`.usdz` 與渲染預覽圖）。主站於「風土收藏館」(`ExhibitionHall.jsx`) 與「小堅果導覽員」(`PeanutAgentWidget.jsx`) 透過外部連結連往 WebAR。 |

### 協作與更新原則
1. **3D 模型版本更新**：3D 小組更新公仔模型（如 `Yunlin_Peanut_V3.blend` / `yunlin-peanut-v3.glb` / `yunlin-peanut-v3.usdz`）後，直接部署於 `yunlin-peanut-webar` 即可，主站無需同步改碼。
2. **2D 立繪／3D 列印取檔**：若主站需更新 2D 公仔截圖或送 3D 列印，直接從 `D:\AI\yunlin-peanut-webar\public\assets\` 取得最新版本的 `.blend` / `.glb` / 預覽圖。
