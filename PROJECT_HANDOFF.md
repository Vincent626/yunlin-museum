# 六境雲林（yunlin-museum）專案交接記憶

> 最後更新：2027-01-01
> 正式網址：https://yunlin-museum.pages.dev/
> 最新已部署預覽：https://2f9c8d40.yunlin-museum.pages.dev
> AGY CLI 自動載入規則：[AGENTS.md](./AGENTS.md)

## 0. AGY CLI 快速接手方式
在 `d:\AI\yunlin-museum` 啟動 `agy` 後，AGY CLI 會自動載入根目錄的 `AGENTS.md`。可直接貼上以下一句開始：

```text
請先讀取 PROJECT_HANDOFF.md 與 TODO.md，確認目前 git status 與最新進度，不要修改程式碼，簡短回報後等我指示下一步。
```

## 1. 目前版本與 Git 狀態
- **分支**：`main`（與 `origin/main` 同步）
- **套件版本**：`2.0.0`（`package.json`）；CHANGELOG 紀錄至 `v0.6.0`（2027-01-01）
- **最近核心提交**：
  - `3d87a27` `perf(transit): prefetch TDX transit on load and cache station switches on client`
  - `2011cb0` `fix(transit): use TDX v3 DailyStationTimetable/Today endpoint and stagger batches to prevent 429`
  - `5fe2c7c` `docs: update PROJECT_HANDOFF, CHANGELOG, and TODO memory for 2027-01-01`
  - `375f7fd` `feat(copy): refocus app on cultural tourism, rename issues to travel wishlist, remove local reset`
  - `3093dda` `feat(map): replace overlapping toggles with 3-way exclusive view modes`
  - `45a59e1` `fix(mobile): enlarge scrollable map view and polish battle arena badge wrapping`
  - `94bcbc2` `fix(rwd): stack YouBike rows and wrap 6-nut strip on narrow mobile screens`
  - `ef92be9` `fix(mobile,map,transit): stack station card on mobile, compact bus badges, retry TDX static fetch`
  - `c25db98` `feat(badges,api): add silver-to-gold badge upgrades, API CORS, and PM compliance cleanup`

## 2. 產品定位與 PM 決議共識
- **北極星目標**：吸引外地客來雲林（免下載 PWA 文化觀光隨身護照）。
- **核心漏斗**：出發前（幸運堅果占卜 `?invite=`、線上先拿銀章）→ 規劃中（無車族導覽、TDX 即時交通、風土圖鑑）→ 抵達後（問路店 `?spot=<id>` 掃碼鍍金章、繪馬分享）。
- **GVG 與雙軌規則**：文化維持六境 20 鄉鎮；對戰採三大聯軍（雲東 6／雲中 7／雲西 7）＋ D1 即時戰況台與 ×2 逆襲；站牌每日限領 5 次補給（保底 +5 陣營分，一般站 40% 掉 1~3 幣、觀光站 75% 掉 3~5 幣含 10% 暴擊 10 幣）。
- **合規紅線**：全服零課金（無抖內／贊助）、禁止未授權 IP（已清除「素還真」）、NFC 暫緩列為備案（2D QR 桌卡優先）、禁止 AI 生圖角色外包規範。
- **行銷口號內外雙軌**：「季季有主題、月月有活動、週週有進度」僅作對內營運框架；對外改講「四季玩雲林」與「每月限定章」。

## 3. 技術架構重點
- **前端**：React 19 + Vite 6 + Tailwind CSS v4 + `vite-plugin-pwa`
- **後端**：Cloudflare Pages Functions（`functions/api/`）+ Cloudflare D1（`yunlin-museum-db`）
- **跨專案 API**：`/api/transit`（GET）與 `/api/spots`（GET/POST）已開放 CORS（`functions/api/_lib/auth.js`）
- **雙軌徽章**：`functions/api/sync.js` 含 `mergeTowns` 防止金章（`tier: 'gold'`）被降級回銀章；`SpotCheckinModal.jsx` 打卡自動觸發鍍金；`ExhibitionHall.jsx` 顯示銀／金角標與統計。
- **地圖視角**：互斥 3 選 1 模式（`六境`｜`20 鄉鎮`｜`即時交通`），非目標圖層自動淡化。

## 4. 下次接手待辦與待拍板項目
- **【待主管拍板】** 對外正式 CI 是否逐步淡化「新雲林 拚拚拚」識別，改以純觀光「六境雲林 × 六堅果」為主。
- **【待跨局處對接】** 農會／店家代金券預算與核銷規則、每日簽到存廢、TDX 公路客運／幸福巴士授權（補足海線：麥寮、台西、四湖、口湖）、雲林幣 2.0 整合。
- **【跨團隊追蹤】** 3D WebAR（`yunlin-peanut-webar`）補齊剩餘 4 隻角色模型定稿（小核桃、小杏仁、小開心、小栗子）與 `cashew-v2` `.usdz`。
- **【可選優化】** `GiftsView` 手機版單欄 20 張卡偏長，未來可評估改為雙欄緊湊圖鑑或自動折疊已核銷項目；TDX 建議將公車／YouBike 拆為全縣共用 Edge Cache 並補齊 `Y02` 夜間站牌保留。
