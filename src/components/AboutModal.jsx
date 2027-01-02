import { X, Info, Lightbulb, HeartHandshake, ShieldAlert, Lock, Copyright, MessageCircle, ExternalLink } from 'lucide-react';

export default function AboutModal({ onClose }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F201E]/60 p-4 backdrop-blur-xs"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="relative w-full max-w-2xl max-h-[90dvh] overflow-hidden flex flex-col rounded-3xl bg-white shadow-2xl border border-[#DCE5E3]">
        <button
          type="button"
          onClick={onClose}
          aria-label="關閉"
          className="absolute top-4 right-4 z-10 grid h-9 w-9 place-items-center rounded-full bg-[#F5F7F6] text-[#5A6B69] hover:bg-[#085A53] hover:text-white transition cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">

        <div>
          <span className="block text-xs font-extrabold tracking-wider text-[#085A53]">ABOUT THIS PROJECT</span>
          <h2 className="flex items-center gap-2 text-xl font-black text-[#16201F]">
            <Info className="h-5 w-5 text-[#085A53] shrink-0" />
            <span>關於六境雲林・聲明與宣告</span>
          </h2>
        </div>

        <section className="rounded-2xl bg-[#F5F7F6] border border-[#E0E8E6] p-4 space-y-1.5">
          <h3 className="inline-flex items-center gap-1.5 text-sm font-black text-[#085A53]">
            <Lightbulb className="h-4 w-4 text-[#E79A2E]" /> 設計發想｜雲林堅果研究院
          </h3>
          <p className="text-xs text-[#5A6B69] leading-relaxed">
            由 <strong className="text-[#16201F]">雲林堅果研究院</strong> 共同發想策劃，以「雲、林、溪、海、田、廟」地景六境串聯雲林縣 20 個鄉鎮市、20 條文化徑與農會／合作店家城市禮物，透過「免下載 App、掃碼即玩、行動任務換體驗」的低門檻設計，邀請旅人用雙腳走讀雲林山海平原，點亮專屬的六星雲林堅果證。
          </p>
        </section>

        <section className="rounded-2xl bg-[#F5F7F6] border border-[#E0E8E6] p-4 space-y-1.5">
          <h3 className="inline-flex items-center gap-1.5 text-sm font-black text-[#085A53]">
            <HeartHandshake className="h-4 w-4 text-[#E79A2E]" /> 開發致敬
          </h3>
          <p className="text-xs text-[#5A6B69] leading-relaxed">
            本專案由 <strong className="text-[#16201F]">雲林堅果研究院</strong> 製作推動；互動架構、海圖探索體驗與數位證件產製靈感，誠摯致敬{' '}
            <strong className="text-[#16201F]">城市行動展｜台北大洋流（current.puma.taipei）</strong> 與{' '}
            <strong className="text-[#16201F]">戒慎恐懼協會會員證產生器（jieshenkongju.netlify.app）</strong>{' '}
            之數位策展精神，並轉化為雲林在地觀光與地方創生實驗原型。
          </p>
        </section>

        <section className="rounded-2xl bg-[#FEF5E6] border border-[#F2D29B] p-4 space-y-1.5">
          <h3 className="inline-flex items-center gap-1.5 text-sm font-black text-[#9A5B06]">
            <ShieldAlert className="h-4 w-4 text-[#E79A2E]" /> 免責聲明
          </h3>
          <p className="text-xs text-[#7A4704] leading-relaxed">
            本網站目前為 <strong>概念驗證與封閉測試（Beta）原型</strong>，站內所列之文化徑路線、兌換品項、庫存狀態與店員核銷流程（含測試示範碼）僅供企劃評估與互動展示之用，不代表任何政府機關、農會或商家之正式對外公告或兌換承諾；正式活動內容與合作店家資訊以主辦單位正式發布為準。
          </p>
        </section>

        <section className="rounded-2xl bg-[#F5F7F6] border border-[#E0E8E6] p-4 space-y-1.5">
          <h3 className="inline-flex items-center gap-1.5 text-sm font-black text-[#085A53]">
            <Copyright className="h-4 w-4 text-[#E79A2E]" /> 版權宣告與素材引用來源
          </h3>
          <ul className="text-xs text-[#5A6B69] leading-relaxed list-disc pl-4 space-y-1">
            <li>
              <strong>在地地標與程式碼</strong>：雲林六境 2.5D 等距地標插畫、堅果證產製引擎與互動邏輯由{' '}
              <a
                href="https://www.threads.com/@momocai0626"
                target="_blank"
                rel="noopener noreferrer"
                className="font-extrabold text-[#085A53] underline"
              >
                @momocai0626
              </a>{' '}
              設計開發；介面圖示採用 MIT 開源授權之 Lucide Icons。
            </li>
            <li>
              <strong>街道圖磚與地圖引擎</strong>：鄉鎮 2.5D／2D 街道地圖採用 MapLibre GL JS（BSD-3 開源授權）與內政部國土測繪中心臺灣通用電子地圖 WMTS（政府資料開放授權條款）。
            </li>
          </ul>
        </section>

        <section className="rounded-2xl bg-[#F5F7F6] border border-[#E0E8E6] p-4 space-y-1.5">
          <h3 className="inline-flex items-center gap-1.5 text-sm font-black text-[#085A53]">
            <Lock className="h-4 w-4 text-[#E79A2E]" /> 隱私權宣告
          </h3>
          <ul className="text-xs text-[#5A6B69] leading-relaxed list-disc pl-4 space-y-1">
            <li>
              <strong>訪客模式（未綁定 LINE）</strong>：所有探索進度、大頭照與堅果證設定保存於您個人的瀏覽器本機（localStorage）。用手機下載堅果證時，成品圖（含您放上的照片）會暫存於伺服器以便存入相簿，一小時後會在系統清理時刪除。
            </li>
            <li>
              <strong>LINE 綁定模式</strong>：僅透過 LINE Login 取得您的公開顯示名稱、頭像與唯一識別碼（User ID），並儲存於 Cloudflare D1 資料庫，僅用於核發唯一堅果證流水號、跨裝置同步六境進度、記錄當日應援陣營與堅果證設定。
            </li>
            <li>
              <strong>GPS 雷達定位（不上傳個人位置紀錄）</strong>：當您主動開啟「堅果雷達尋寶趣」之定位功能時，GPS 經緯度僅於您個人的手機瀏覽器本機即時計算與景點／店家的距離及方位，<strong>絕不上傳、蒐集或儲存任何個人位置紀錄於伺服器</strong>；關閉定位或離開頁面即立即停止讀取。
            </li>
            <li>
              <strong>防洗版機制</strong>：應援、投票、繪馬與據點投稿會以網路位址（IP）產生無法還原的代碼，短暫計算送出次數，<strong>不儲存 IP 本身</strong>，逾時即自動清除。
            </li>
            <li>
              <strong>造訪來源統計</strong>：僅累計每天從各管道（如 Instagram、LINE、搜尋引擎）進站的次數與是否首次造訪，<strong>不記錄您是誰、IP 或瀏覽內容</strong>。
            </li>
            <li>
              本系統不蒐集您的電子郵件或手機號碼，亦絕不將資料用於第三方商業用途；您隨時可於堅果證頁面登出。
            </li>
          </ul>
        </section>

        <section className="rounded-2xl bg-[#E9F3F1] border border-[#085A53]/25 p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="inline-flex items-center gap-1.5 text-sm font-black text-[#085A53]">
              <MessageCircle className="h-4 w-4 text-[#E79A2E]" /> 封測建議與回饋串文
            </h3>
            <p className="text-xs text-[#5A6B69] mt-0.5">
              歡迎前往 Threads 回饋串文留下你的使用心得、BUG 回報或地方建議！
            </p>
          </div>
          <a
            href="https://www.threads.com/@momocai0626/post/DhZsCKoEmcV?hl=zh-tw"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#085A53] px-4 py-2 text-xs font-black text-white hover:bg-[#053F3A] transition"
          >
            前往 Threads 回饋串文 <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </section>
        </div>
      </div>
    </div>
  );
}
