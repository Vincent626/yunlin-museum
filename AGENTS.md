---
description: 六境雲林・雲林堅果證（yunlin-museum）專案的 AGY CLI 自動載入規則與交接指引
---

# 六境雲林（yunlin-museum）Agent 工作指引

當你在 `d:\AI\yunlin-museum` 啟動對話時，請先遵循本文件規範，並於開始開發前快速確認 [PROJECT_HANDOFF.md](./PROJECT_HANDOFF.md) 與 [TODO.md](./TODO.md) 的最新狀態。

## 1. 專案概況與必讀文件
- **專案名稱**：六境雲林・雲林堅果證（免下載 PWA 文化觀光隨身護照）
- **正式網址**：`https://yunlin-museum.pages.dev/`
- **Git 分支**：`main`（遠端 `origin/main`）
- **交接文件順序**：
  1. [PROJECT_HANDOFF.md](./PROJECT_HANDOFF.md) — 最新部署、PM 決議共識、技術重點與待辦
  2. [TODO.md](./TODO.md) — 三專案跨團隊待辦清單
  3. [CHANGELOG.md](./CHANGELOG.md) — 版本更新歷程（目前已紀錄至 `v0.6.0`）
  4. [README.md](./README.md) — 目錄結構與雙專案協作說明
  5. [schema.sql](./schema.sql) — Cloudflare D1 資料表結構

## 2. 技術架構與關鍵檔案
- **前端**：React 19 + Vite 6 + Tailwind CSS v4 + `vite-plugin-pwa` + `lucide-react` + `maplibre-gl` + `qrcode` + `canvas-confetti`
- **後端**：Cloudflare Pages Functions（`functions/api/`）+ Cloudflare D1（`yunlin-museum-db`，綁定於 `wrangler.toml`）
- **關鍵檔案**：
  - `src/App.jsx` — 主框架、Hero、互斥 3 選 1 地圖工具列、分頁與狀態同步
  - `src/components/Yunlin2DMap.jsx` & `src/components/map/RealmLandmarks.jsx` — 六境 2.5D 地圖與地標
  - `src/components/DouliuMvpView.jsx` — 20 鄉鎮 3 站導覽與無車族路線
  - `src/components/GiftsView.jsx` — 《雲林 20 風土禮物圖鑑》（封測體驗展示）
  - `src/components/IssuesView.jsx` — 「旅行心願池」（原地方議題，保留 D1 投票）
  - `src/components/ExhibitionHall.jsx` — 廿四節氣勳章牆（銀／金雙軌角標與統計）
  - `src/components/SpotCheckinModal.jsx` — 公共補給熱點（`?spot=<id>`）、720×960 QR 桌卡與自動鍍金
  - `src/components/TransitTimelinePanel.jsx` — TDX 看板、站牌每日 5 次補給／掉幣、YouBike 2.0
  - `src/components/RealmBattleArena.jsx` — 雲東／雲中／雲西三大聯軍即時戰況台
  - `src/components/LuckyNutModal.jsx` — 幸運堅果占卜與 `?invite=` 分享
  - `src/data/yunlin.js` — 六境、20 鄉鎮、文化徑、交通與旅行心願資料
  - `src/data/supplyHubs.js` — 示範公共補給熱點（問路店、借閱站、衛生所）
  - `functions/api/_lib/auth.js` — `json()`、`corsHeaders()`、`corsPreflight()`、Session 驗證
  - `functions/api/sync.js` — LINE 登入跨裝置同步（含 `mergeTowns` 金章防降級）
  - `functions/api/transit.js` — TDX 即時交通（含 `429` 重試、CORS、邊緣快取）
  - `functions/api/spots.js` — 據點與申請 API（含 CORS）
  - `functions/api/realm-battle.js` — D1 三大聯軍戰況與場外應援 API

## 3. 產品定位與 PM 合規紅線（務必遵守）
- **北極星目標**：**吸引外地客來雲林**（文化觀光導向，免下載、免註冊即玩）。
- **文案風格**：
  - 避免政治／政策白皮書感（勿再改回「地方議題」「政策廊道」等字眼）。
  - 封測展示防誤解：`GiftsView` 維持「體驗核銷」與「示範狀態」提示，勿加回未連動 D1 的「重置本機進度」按鈕。
  - 行銷口號「季季有主題、月月有活動、週週有進度」僅作對內框架，對外用「四季玩雲林」與「每月限定章」。
- **禁止事項**：
  - **全服零課金**：禁止加入抖內（Donate）、贊助或課金入口（勿重新掛回 `SponsorModal`）。
  - **禁止未授權 IP**：嚴禁出現「素還真」「海賊王」「皮卡丘」等未授權名稱或造型（虎尾地標用「虎尾布袋戲館／虎尾圓環」）。
  - **禁止 AI 繪圖角色**：角色美術規範採專業外包。
  - **NFC 暫緩**：實體打卡以 2D QR Code 桌卡（720×960，`?spot=<id>`）優先，NFC 列為備案。
- **不可破壞的技術不變量**：
  - `/api/transit` 與 `/api/spots` 須保留 CORS headers 與 `OPTIONS` preflight（供手遊端共用）。
  - `functions/api/sync.js` 的 `mergeTowns` 絕不可讓已鍍金的 `tier: 'gold'` 徽章被降級回銀章。
  - `functions/api/transit.js` 靜態／動態請求走 `fetchTdx`（含 `429` 重試）並避免同時爆量並發。
  - 主地圖維持互斥 3 選 1 模式（`六境`｜`20 鄉鎮`｜`即時交通`），避免多圖層重疊擠壓手機畫面。
  - 修改 `transit.js` 回應結構或 headers 時，記得同步遞增 `edgeCacheKey` 版本號。

## 4. 常用開發、建置與部署指令（Windows PowerShell）
```powershell
# 本地開發
npm run dev

# 生產建置（每次提交／部署前必跑）
npm run build

# 部署至 Cloudflare Pages（main 分支）
npx wrangler pages deploy dist --project-name=yunlin-museum --branch=main

# 套用遠端 D1 資料表結構（有改 schema.sql 時執行）
npx wrangler d1 execute yunlin-museum-db --remote --file=schema.sql
```

- **Shell 注意**：本機為 Windows PowerShell 5.1，不使用 `&&` 或 bash 語法，改用 `;` 串接指令。
- **RWD 注意**：修改 UI 時優先確認手機窄螢幕（`375px`），`flex justify-between` 標題／標籤列需適當使用 `flex-wrap`、`min-w-0` 或 `flex-col sm:flex-row`。

## 5. 關聯專案
- **3D / WebAR**：`D:\AI\yunlin-peanut-webar`（`https://yunlin-peanut-webar.pages.dev/`）
- **手遊 RPG**：`D:\AI\yunlin-six-nuts-adventure`（共用 `/api/transit`、`/api/spots` 與 D1 戰況 API）

## 6. 交接與收尾規範
- 每次完成階段性開發並部署後，請同步更新：
  1. `PROJECT_HANDOFF.md`（最新 commit、預覽網址、決議與待辦）
  2. `CHANGELOG.md`（版本紀錄）
  3. `TODO.md`（勾選已完成項目）
- 保留既有開發成果，不任意重新初始化或大規模重構無關模組。
