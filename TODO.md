# 雲林無圍牆美術館 × 六堅果三專案 TODO 清單

> 最後更新：2027-01-01
> 關聯專案：
> - 門戶 PWA：`D:\AI\yunlin-museum`（`https://yunlin-museum.pages.dev/`）
> - 3D / WebAR：`D:\AI\yunlin-peanut-webar`（`https://yunlin-peanut-webar.pages.dev/`）
> - 手遊 RPG：`D:\AI\yunlin-six-nuts-adventure`（`v0.3.2-alpha`）

---

## 一、3D / WebAR 小組追蹤（`yunlin-peanut-webar`）
- [ ] 待 3D 小組補齊剩餘 4 隻角色模型（`.glb` + iOS `.usdz`）至 `public/models/` 或 `public/assets/`：
  - [ ] 小核桃（walnut）
  - [ ] 小杏仁（almond）
  - [ ] 小開心（pistachio）
  - [ ] 小栗子（chestnut）
- [ ] 確認 `cashew-v2.glb` 是否定稿並替換正式 WebAR 召喚清單，補齊 iOS `.usdz`
- [ ] 將 `yunlin-peanut-webar` 六堅果 3D 展示切換與 `yunlin-museum` 六境彈窗／幸運堅果占卜串接

---

## 二、門戶 PWA 後續待辦（`yunlin-museum`）
- [x] 擴充「問路店／公家借閱站／衛生所」公共補給熱點分類（謝處長建議）
- [x] 建立 `?spot=<id>` 統一落地頁（現階段以 **2D QR Code** 優先落地；NFC 實體小立牌暫緩列為備案，提報縣府讓處長決議）
- [x] 實作 **「雲東（山林老城）・雲中（高鐵平原溪畔）・雲西（海口香路）」三大聯軍總分榜**（PM 已同意；文化探索維持六境 20 鄉鎮，GVG 對戰改採 6/7/7 三大聯軍，後續可再擴充「線上銀章 → 現場金章」雙色勳章）
- [x] 補充「附近最近站牌（GPS 找最近 201／Y01／Y02／台鐵站）」與本機 GPS 隱私／交通安全提醒（後續可再擴充 YouBike 2.0 即時車位）
- [x] **TDX 即時串接與背景預載修復**（`2011cb0`、`3d87a27`）：改用 `DailyStationTimetable/Today/Station/{id}`、2 支分批防 `429` 與進站背景預載＋45 秒前端快取
- [ ] 評估將 `transit.js` 的公車／YouBike 拆為全縣共用 Edge Cache，並補齊 `Y02` 夜間／休班站牌保留
- [ ] 評估擴充雲林縣公路客運／幸福巴士即時站點（補足海線偏鄉：麥寮、台西、四湖、口湖）
- [x] 補充明確的 GPS 個資保護宣告與行進間交通安全提醒

---

## 三、三專案整合與跨局處待確認（PM 群 12/30 決議）
- [x] 開放 `yunlin-museum` `/api/transit` 與 `/api/spots` CORS，供 `yunlin-six-nuts-adventure`（手遊）共用 TDX 交通與據點資料
- [ ] 統一 LINE Login 跨專案通行證（門戶點數／電子券與手遊 AP 互通評估）
- [ ] 跨局處對接：計畫處「雲林幣扭一下 2.0」、交通處公車授權、農業處／農會代金券預算與核銷規則
- [ ] 實體周邊與節慶：元宵「雲朵堅果燈」小提燈、綠圍巾周邊；（備案待處長決議）NFC 感應立牌硬體預算

---

## 四、近期已完成（2026-12-31～2027-01-01）
- [x] **文化觀光定位與文案收斂**（`375f7fd`）：移除未連動 D1 的「重置本機進度」按鈕；禮物頁改為《雲林 20 風土禮物圖鑑》並加封測展示提示；「地方議題」全面去政治化改版為「旅行心願池」（保留 D1 投票）；微調 Hero 與導覽頁文案
- [x] **地圖互斥 3 選 1 模式切換**（`3093dda`）：收斂為 `六境｜20 鄉鎮｜即時交通`，切換時自動淡化非目標圖層並將快捷鈕移至地圖下方
- [x] **手機版 RWD 與 TDX 穩定度優化**（`ef92be9`、`94bcbc2`、`45a59e1`）：修復車站資訊卡、YouBike 2.0 站點列、幸運堅果 6 格列與戰況台換行截斷；公車標記改為精簡膠囊徽章；TDX 靜態站牌查詢補上 `429` 重試
- [x] **API CORS、合規清理與雙軌徽章升級**（`c25db98`）：開放 `/api/transit` 與 `/api/spots` CORS；移除未授權 IP（「素還真」）與贊助／抖內殘留路徑；實作「線上銀章 → 現場掃碼鍍金章」（含 D1 同步防降級保護）
- [x] 六境線上應援戰況台（D1 即時戰況、非雲林場外連點應援、第 4–6 名 ×2 倍逆襲）
- [x] 今日雲林幸運堅果占卜（每日一抽、宜忌籤詩、900×1200 Canvas 分享卡下載）
- [x] TDX 即時公共運輸升級：高鐵／台鐵 5 站 3 班看板 ＋ `201 / Y01 / Y02` 真實站牌時間軸 ＋ 車機即時 GPS「移動黃金寶箱公車」
- [x] PWA 品牌開屏 Loading（`SplashLoader.jsx`）＋ 首次進站 3 步驟新手導覽（`OnboardingModal.jsx`）
- [x] 六堅果透明立繪（`public/nuts/*.png`）高度與底線正規化（統一 456px 高）
- [x] 全站 IP 用詞掃描清理
- [x] 更新 `public/pitch.html`（補上最新進度、三軌生態架構與 SWOT 分析）
