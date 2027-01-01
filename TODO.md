# TODO checklist

> 更新：2027-01-01｜完成後從這裡移除，並在 [CHANGELOG.md](./CHANGELOG.md) 加一行
> 「讀碼發現」表示尚未實測，動手前先重現

## P1 資料與安全
- [ ] **換裝置登入會蓋掉堅果證名字**（讀碼發現）｜`src/App.jsx` `/api/me` 後的同步、`functions/api/sync.js` `mergedCard`
  - 完成：沒有本機卡片的新裝置登入後，保留雲端自訂名字
- [ ] **共用裝置會混入前一位使用者的資料**（讀碼發現）｜`src/App.jsx` `handleLineLogout` 與登入同步
  - 完成：換帳號登入時，不會併入前一個帳號的卡片、進度與兌換券；訪客進度仍可併入
- [ ] **據點名稱 XSS**（讀碼已確認路徑，需管理員核准才會觸發）｜`src/components/PokemonStyleMap.jsx` `innerHTML`
  - 完成：名稱改用 `textContent`，含 HTML 的店名只顯示為文字

## P2 正確性
- [ ] **公車時刻表失敗時會快取空資料 6 小時**（讀碼發現）｜`functions/api/transit.js` `fetchBusStaticData`
  - 完成：時刻表請求失敗時不寫入長快取
- [ ] **下一班車未分平日／假日，找不到站時誤用首站時間**（讀碼發現）｜`functions/api/transit.js` `findNextScheduledDeparture`
  - 完成：依台北當日 `ServiceDay` 篩選；找不到該站時不顯示首站時間
- [ ] **到站提醒每次更新都會重複跳出**（讀碼發現）｜`src/App.jsx` `watchedStop` effect
  - 完成：同一班車只提醒一次
- [ ] **公開寫入 API 沒有次數限制**｜`functions/api/` 的 `realm-battle.js`、`issues.js`、`blessings.js`、`spots.js`
  - 完成：短時間大量請求會被拒絕，正常連點應援不受影響

## P3 優化
- [ ] 將公車／YouBike 拆為全縣共用 Edge Cache，並保留 `Y02` 夜間／休班站牌｜`functions/api/transit.js`
- [ ] 主程式 JS 約 1.69 MB（gzip 478 KB），以動態載入拆分
- [ ] 刪除沒有被引用的 `src/components/SponsorModal.jsx`
- [ ] 將戰況與邀請共 3 張表補進 `schema.sql`
- [ ] `GiftsView` 手機版 20 張卡過長，評估雙欄或摺疊已核銷項目
- [ ] 更新 `README.md` 與 RPG 規格書的過時內容（「虎尾素還真」、HEART 願景、舊地圖圖層；規格書文化徑表缺口湖鄉）

## 待決定／跨團隊
- [ ] ×2 逆襲規則：畫面標示第 3 名聯軍，後端卻是六境第 4～6 名加倍，要採哪一種？
- [ ] 金章防偽：打開 `?spot=` 網址即可鍍金，且 `/api/sync` 直接接受前端金章，封測期是否接受？
- [ ] 【主管】對外 CI 是否淡化「新雲林 拚拚拚」，改以「六境雲林 × 六堅果」為主
- [ ] 【交通處】公路客運／幸福巴士授權，補足麥寮、台西、四湖、口湖
- [ ] 【計畫處／農業處／農會】雲林幣 2.0、代金券預算與核銷規則、每日簽到存廢
- [ ] 統一 LINE Login 跨專案通行證（門戶點數／電子券與手遊 AP 互通）
- [ ] 元宵「雲朵堅果燈」、綠圍巾周邊；NFC 立牌預算（待處長決議）
- [ ] 【3D 小組】補齊小核桃、小杏仁、小開心、小栗子的 `.glb` 與 `.usdz`
- [ ] 【3D 小組】確認 `cashew-v2.glb` 定稿並補 `.usdz`
- [ ] 六堅果 3D 展示與六境彈窗／幸運堅果占卜串接

## 程式碼檢查進度
- 已讀：`functions/` 全部、`schema.sql`、`storage.js`、`supplyHubs.js`、`PokemonStyleMap.jsx`
- 部分讀過：`App.jsx`、`SpotCheckinModal.jsx`、`RealmBattleArena.jsx`、`TransitTimelinePanel.jsx`、`TownMicroMap.jsx`
- [ ] 未讀：其餘 `src/components/`、`yunlin.js`、`townSpots.js`、`townShapes.js`、`public/pitch.html`
