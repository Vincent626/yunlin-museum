# TODO checklist

> 更新：2027-01-02｜完成後從這裡移除，並在 [CHANGELOG.md](./CHANGELOG.md) 加一行
> 「讀碼發現」表示尚未實測，動手前先重現

## 待你驗證
- [ ] 「旅行心願」新文案（2027-01-02 已部署）：首頁統計、投票提示、小堅果導覽員的回答
- [ ] **即時交通畫面**（2027-01-02 已部署，正式站 API 已驗證 5 站皆有資料且無 `429`）：在手機上連續換站，確認站名與班次一致、版面正常

## P1 資料與安全
- [ ] **換裝置登入會蓋掉堅果證名字**（讀碼發現）｜`src/App.jsx` `/api/me` 後的同步、`functions/api/sync.js` `mergedCard`
  - 完成：沒有本機卡片的新裝置登入後，保留雲端自訂名字
- [ ] **共用裝置會混入前一位使用者的資料**（讀碼發現）｜`src/App.jsx` `handleLineLogout` 與登入同步
  - 完成：換帳號登入時，不會併入前一個帳號的卡片、進度與兌換券；訪客進度仍可併入
- [ ] **據點名稱 XSS**（讀碼已確認路徑，需管理員核准才會觸發）｜`src/components/PokemonStyleMap.jsx` `innerHTML`
  - 完成：名稱改用 `textContent`，含 HTML 的店名只顯示為文字

## P2 正確性
- [ ] **到站提醒每次更新都會重複跳出**（讀碼發現）｜`src/App.jsx` `watchedStop` effect
  - 完成：同一班車只提醒一次
- [ ] **公開寫入 API 沒有次數限制**｜`functions/api/` 的 `realm-battle.js`、`issues.js`、`blessings.js`、`spots.js`
  - 完成：短時間大量請求會被拒絕，正常連點應援不受影響

- [ ] **聯軍卡片誤標 ×2**｜`functions/api/realm-battle.js` `alliances`、`src/components/RealmBattleArena.jsx`
  - 完成：×2 只標在六境第 4～6 名，聯軍卡片不再顯示
- [ ] **聯軍分數沒有依鄉鎮劃分**｜`functions/api/realm-battle.js` `ALLIANCES`
  - 問題：分數以整個境加總，田境全算雲中；但莿桐、大埤屬雲東，元長、水林屬雲西（見 MEMORY）
  - 完成：先決定改記鄉鎮分數，或調整畫面上的「6／7／7 鄉鎮」說明

## 文化觀光主軸（依序做）
- [ ] **查證北港、虎尾、崙背與海線的現行客運**，補進 `src/data/yunlin.js` `TRANSIT_BY_TOWN`｜線索：口湖成龍濕地可在北港轉 `7223`（未查證）
- [ ] **評估加入 `701` 雲林草嶺線**｜官方公告列為仍營運的路線，需確認 TDX 所屬類別
- [ ] **帶人來：3 條無車行程**（斗六古坑、虎尾北港、西螺老街；`Y02` 已停駛，後兩條要先查替代客運）｜`src/components/DouliuMvpView.jsx`、`src/data/yunlin.js`
  - 完成：每條有站點、交通方式與可分享的連結；西螺的大眾運輸方式需先查證
- [ ] **讓人看見：20 鄉鎮分享連結與縮圖**｜目前只有共用的 `og.jpg`，`?town=` 已可開啟鄉鎮
  - 完成：分享鄉鎮連結時，顯示該鄉鎮的標題與縮圖
- [ ] **讓人看見：來源統計**
  - 完成：能看出訪客來自哪個管道，不記錄個資，並更新隱私說明
- [ ] **留住在地人：每月限定章**｜`src/components/ExhibitionHall.jsx`
  - 完成：當月可取得、過月保留，登入後可跨裝置同步
- [ ] **留住在地人：在地人推薦**｜沿用 `functions/api/spots.js` 與 `AdminSpotsModal.jsx` 審核；先修 P1 的據點名稱 XSS
  - 完成：居民可投稿私房景點，審核後署名上架

## P3 優化
- [ ] **交通畫面順暢化（第 2 步）**：站牌與路線存在手機、到站時間自動倒數、背景更新
- [ ] 主程式 JS 約 1.69 MB（gzip 478 KB），以動態載入拆分
- [ ] 刪除沒有被引用的 `src/components/SponsorModal.jsx`
- [ ] 將戰況與邀請共 3 張表補進 `schema.sql`
- [ ] `GiftsView` 手機版 20 張卡過長，評估雙欄或摺疊已核銷項目
- [ ] 更新 `README.md` 與 RPG 規格書的過時內容（「虎尾素還真」、HEART 願景、舊地圖圖層；規格書文化徑表缺口湖鄉）

## 待決定／跨團隊
- [ ] 到 TDX 會員中心確認每分鐘可呼叫次數；若高於 4 次，可在 Cloudflare 設定 `TDX_MAX_PER_MIN`
- [ ] 金章對應的實際優惠：需店家或農會配合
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
