import { useEffect, useRef, useState } from 'react';
import {
  X,
  Search,
  Sparkles,
  Compass,
  Map,
  TrainFront,
  BadgeCheck,
  ExternalLink,
  Stamp
} from 'lucide-react';
import { TOWNS_20, TRAIL_STOPS_BY_TOWN, TRANSIT_BY_TOWN } from '../data/yunlin';

const QUICK_PROMPTS = [
  '搭高鐵怎麼玩？',
  '帶長輩／親子推薦',
  '想喝咖啡看風景',
  '怎麼存堅果證？',
  '召喚 3D 小堅果 AR',
  '祈願繪馬與旅行心願'
];

function buildAgentReply(rawText) {
  const q = String(rawText || '').trim();
  const lower = q.toLowerCase();

  // 1. Direct match on any of the 20 townships
  const matchedTown = TOWNS_20.find((t) => {
    const short = t.name.replace(/[市鎮鄉]$/, '');
    return q.includes(t.name) || q.includes(short);
  });
  if (matchedTown) {
    const stops = TRAIL_STOPS_BY_TOWN[matchedTown.id] || [];
    const transit = TRANSIT_BY_TOWN[matchedTown.id];
    const stopTitles = stops.map((s) => s.title).join(' → ');
    const mapsUrl = transit
      ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(transit.dest)}&travelmode=transit`
      : null;
    const actions = [
      { label: `開啟${matchedTown.name}任務`, type: 'openTown', realmId: matchedTown.realm, townId: matchedTown.id }
    ];
    if (mapsUrl) {
      actions.push({ label: 'Google Maps 路線', type: 'external', url: mapsUrl });
    }
    return {
      text: `【${matchedTown.name}｜${matchedTown.trail}】\n推薦停靠：${stopTitles}\n交通建議（${transit?.tag || '自由行'}）：${transit?.tip || ''}\n※ 班次僅供參考，出發前請到公路客運即時動態資訊網確認。\n完成任務可解鎖「${matchedTown.gift}」！`,
      actions
    };
  }

  // 2. 3D / AR Mascot
  if (/ar|3d|召喚|小堅果|合照/.test(lower)) {
    return {
      text: '雲林在地・小小堅果・大大力量！你可以開啟「雲林小堅果 AR 召喚站」，用手機把我放到桌面上或街角一起合照喔！（若在 LINE 裡點開，建議用瀏覽器開啟相機才順暢）',
      actions: [
        {
          label: '召喚 3D 小堅果 AR',
          type: 'external',
          url: 'https://yunlin-peanut-webar.pages.dev/?openExternalBrowser=1'
        },
        { label: '去做雲林堅果證', type: 'goTab', tab: 'pass' }
      ]
    };
  }

  // 3. Public Transit / HSR / TRA / Bus
  if (/高鐵|台鐵|火車|公車|好行|無車|交通|怎麼去|搭車/.test(q)) {
    return {
      text: '沒開車也能玩雲林！推薦這幾條路線：\n1. 台鐵步行線：林內、斗六、斗南出站就到。\n2. 台灣好行 Y01：斗六站直達古坑綠色隧道與華山。\n3. 公車 301：高鐵雲林站到土庫、北港。\n4. 客運 1666：高鐵雲林站到東勢、四湖、臺西。\n5. 客運 7112：虎尾、高鐵雲林站到崙背千巧谷、麥寮。\n班次可能調整或停駛，出發前請到公路客運即時動態資訊網確認，並先查好回程末班。',
      actions: [
        { label: '開啟地圖鐵道・好行圖層', type: 'enableTransit' },
        { label: '看無車族導覽路線', type: 'goTab', tab: 'douliu' }
      ]
    };
  }

  // 4. Family / Elderly / Kids
  if (/長輩|親子|小孩|家庭|牧場|阿公|阿嬤|帶爸媽/.test(q)) {
    return {
      text: '帶長輩或小朋友出遊，推薦這幾個平緩好走的亮點：\n• 斗六糖廠竹創基地（免門票大草皮）\n• 斗南他里霧文化園區（出站 2 分鐘繪本館）\n• 崙背千巧谷牛樂園（餵牛吃鮮奶點心，可搭客運 7112）\n• 北港朝天宮（陪長輩拜媽祖逛老街）',
      actions: [
        { label: '斗六文化徑', type: 'openTown', realmId: 'lin', townId: 'douliu' },
        { label: '崙背牧場任務', type: 'openTown', realmId: 'xi', townId: 'lunbei' },
        { label: '北港香路任務', type: 'openTown', realmId: 'miao', townId: 'beigang' }
      ]
    };
  }

  // 5. Coffee / Mountain / Sunset / Sea
  if (/咖啡|山|森林|竹|夕陽|海|濕地|拍照|風景/.test(q)) {
    return {
      text: '想看山海風景或喝咖啡，推薦這兩條路線：\n• 雲境山林：古坑華山咖啡大街 ＋ 石壁竹創森（五元兩角）／雲嶺之丘。\n• 海境夕照：口湖成龍濕地、宜梧滯洪池（小日月潭）與四湖三條崙黑森林！',
      actions: [
        { label: '古坑咖啡任務', type: 'openTown', realmId: 'yun', townId: 'gukeng' },
        { label: '口湖濕地任務', type: 'openTown', realmId: 'hai', townId: 'kouhu' },
        { label: '顯示 20 鄉鎮位置圖層', type: 'enableTowns' }
      ]
    };
  }

  // 6. Nut Pass / Download / LINE / SSR
  if (/堅果證|下載|相簿|存圖|ssr|閃卡|line|流水號/.test(lower)) {
    return {
      text: '製作專屬「雲林堅果證」免註冊就能體驗！不想放照片也能一鍵選用「六堅果家族」代表頭像；完成 6 個境任一鄉鎮即可解鎖 SSR 六星雷射閃卡邊框。\n存到手機相簿小撇步：iPhone 請點「儲存影像 / 分享」→「儲存影像」；Android 點「另存檔案」或跳出 LINE 用瀏覽器開啟存圖！',
      actions: [
        { label: '前往製作雲林堅果證', type: 'goTab', tab: 'pass' },
        { label: '查看 20 件禮物進度', type: 'goTab', tab: 'gifts' }
      ]
    };
  }

  // 7. Ema / Blessings / Travel wishlist
  if (/繪馬|祝福|許願|心願|願景|投票/.test(lower)) {
    return {
      text: '你可以把對雲林的祝福寫在「祈願繪馬掛」上，掛進實木橫樑柵欄，也能依鄉鎮篩選或隨機抽看大家的祝福；也可以到「旅行心願池」選出你最想體驗的雲林玩法！',
      actions: [
        { label: '前往祈願繪馬掛', type: 'scrollEma' },
        { label: '前往旅行心願池', type: 'goTab', tab: 'issues' }
      ]
    };
  }

  // 7.5 Six Nuts Family / GPS 2.5D Radar
  if (/六堅果|核桃|腰果|杏仁|開心|栗子|gps|導航|雷達|2\.5d/.test(lower)) {
    return {
      text: '我們有「六堅果家族」一主五副陪伴大家探索雲林：田境隊長小花生、雲境小核桃、溪境小腰果、海境小杏仁、林境小栗子、廟境小開心！點進任一鄉鎮的 2.5D 地圖，還能開啟手機 GPS 讓該境堅果陪你步行尋寶喔！',
      actions: [
        { label: '從斗六 2.5D 地圖開始', type: 'openTown', realmId: 'lin', townId: 'douliu' },
        { label: '選用六堅果做堅果證', type: 'goTab', tab: 'pass' }
      ]
    };
  }

  // 8. Gifts / Redeem / 8888
  if (/禮物|兌換|核銷|怎麼玩|8888|任務/.test(q)) {
    return {
      text: '玩法超簡單：點地圖任一境或去「首發導覽」→ 挑一個鄉鎮完成小遊戲 → 領取電子兌換券（目前為封測體驗版，示範核銷碼為 8888）！',
      actions: [
        { label: '從斗六首發開始', type: 'openTown', realmId: 'lin', townId: 'douliu' },
        { label: '瀏覽 20 風土禮物圖鑑', type: 'goTab', tab: 'gifts' }
      ]
    };
  }

  // Default helpful response
  return {
    text: '找不到對應的關鍵字～你可以直接輸入雲林 20 鄉鎮名稱（例如：斗六、虎尾、北港、西螺、古坑），或直接點選下方快速主題按鈕！',
    actions: [
      { label: '開啟地圖好行圖層', type: 'enableTransit' },
      { label: '從斗六首發開始', type: 'openTown', realmId: 'lin', townId: 'douliu' },
      { label: '前往製作堅果證', type: 'goTab', tab: 'pass' }
    ]
  };
}

export default function PeanutAgentWidget({
  onOpenTown,
  onGoTab,
  onEnableTransit,
  onEnableTowns,
  onScrollToEma
}) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      role: 'agent',
      text: '嗨！我是「花生隊長」～請點選下方主題，或輸入鄉鎮名／關鍵字（如：斗六、六堅果、GPS）快查行程與禮物！',
      actions: [
        { label: '無車族怎麼玩？', type: 'prompt', query: '搭高鐵怎麼玩？' },
        { label: '斗六首發任務', type: 'openTown', realmId: 'lin', townId: 'douliu' }
      ]
    }
  ]);
  const listRef = useRef(null);

  useEffect(() => {
    if (open && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, open]);

  function sendQuery(queryText) {
    const clean = String(queryText || '').trim();
    if (!clean) return;
    const reply = buildAgentReply(clean);
    setMessages((prev) => [
      ...prev,
      { role: 'user', text: clean },
      { role: 'agent', text: reply.text, actions: reply.actions }
    ]);
    setInput('');

    if (/高鐵|台鐵|火車|201|時刻|幾點|接駁|公車|好行/.test(clean)) {
      const st = clean.includes('斗南') ? 'dounan' : clean.includes('林內') ? 'linnei' : 'douliu';
      fetch(`/api/transit?station=${st}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (!d) return;
          const lines = [`【即時轉乘快報｜${d.tra?.stationName || '斗六車站'}】`];
          if (d.bus201?.toDouliu?.statusText) lines.push(`• 201 快捷往斗六／雲科大：${d.bus201.toDouliu.statusText}`);
          if (d.bus201?.toThsr?.statusText) lines.push(`• 201 快捷往高鐵雲林站：${d.bus201.toThsr.statusText}`);
          if (d.tra?.north?.[0]) lines.push(`• 臺鐵北上：${d.tra.north[0].time} ${d.tra.north[0].type}（往${d.tra.north[0].dest}）`);
          if (d.tra?.south?.[0]) lines.push(`• 臺鐵南下：${d.tra.south[0].time} ${d.tra.south[0].type}（往${d.tra.south[0].dest}）`);
          if (d.thsr?.north?.[0]) lines.push(`• 高鐵雲林北上：${d.thsr.north[0].time}（${d.thsr.north[0].trainNo}）`);
          if (d.thsr?.south?.[0]) lines.push(`• 高鐵雲林南下：${d.thsr.south[0].time}（${d.thsr.south[0].trainNo}）`);
          if (lines.length > 1) {
            setMessages((prev) => [
              ...prev,
              {
                role: 'agent',
                text: lines.join('\n'),
                actions: [{ label: '看完整即時轉乘看板', type: 'goTab', tab: 'douliu' }]
              }
            ]);
          }
        })
        .catch(() => {});
    }
  }

  function handleAction(act) {
    if (act.type === 'prompt') {
      sendQuery(act.query);
      return;
    }
    if (act.type === 'openTown') {
      onOpenTown(act.realmId, act.townId);
      setOpen(false);
      return;
    }
    if (act.type === 'goTab') {
      onGoTab(act.tab);
      setOpen(false);
      return;
    }
    if (act.type === 'enableTransit') {
      onEnableTransit();
      setOpen(false);
      return;
    }
    if (act.type === 'enableTowns') {
      onEnableTowns();
      setOpen(false);
      return;
    }
    if (act.type === 'scrollEma') {
      onScrollToEma();
      setOpen(false);
      return;
    }
    if (act.type === 'external' && act.url) {
      window.open(act.url, '_blank', 'noopener,noreferrer');
    }
  }

  function actionIcon(type) {
    if (type === 'enableTransit') return TrainFront;
    if (type === 'enableTowns') return Map;
    if (type === 'goTab') return BadgeCheck;
    if (type === 'scrollEma') return Stamp;
    if (type === 'external') return ExternalLink;
    if (type === 'prompt') return Sparkles;
    return Compass;
  }

  return (
    <>
      {/* Floating Mascot Trigger */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="開啟雲林小堅果導覽助手"
          className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:bottom-6 right-3.5 sm:right-5 z-40 group flex items-center gap-2 rounded-full bg-white/95 backdrop-blur-md p-1 md:pl-1.5 md:pr-3.5 md:py-1.5 shadow-lg border-2 border-[#12703C] hover:border-[#F59A23] transition cursor-pointer"
        >
          <img
            src="/nuts/peanut.png"
            alt="花生隊長・雲林小堅果"
            className="h-11 w-11 rounded-full bg-[#FEF5E6] object-contain p-0.5 transition-transform group-hover:scale-105"
          />
          <div className="hidden md:block text-left leading-tight">
            <div className="text-[11px] font-black text-[#12703C] flex items-center gap-1">
              <Sparkles className="h-3 w-3 text-[#F59A23]" /> 小堅果導覽
            </div>
            <div className="text-[10px] font-bold text-[#5A6B69]">行程・交通快查</div>
          </div>
        </button>
      )}

      {/* Quick Guide Drawer / Panel */}
      {open && (
        <div
          role="dialog"
          aria-label="雲林小堅果行程導覽小幫手"
          className="fixed bottom-20 md:bottom-6 right-3 sm:right-5 z-50 w-[calc(100vw-24px)] max-w-[370px] max-h-[74dvh] flex flex-col overflow-hidden rounded-3xl bg-white shadow-2xl border-2 border-[#12703C]"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 bg-gradient-to-r from-[#12703C] to-[#085A53] px-4 py-3 text-white shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src="/nuts/peanut.png"
                alt="花生隊長・雲林小堅果"
                className="h-11 w-11 rounded-full bg-[#FFF8EB] object-contain p-0.5 shrink-0 border-2 border-[#FEC98A]"
              />
              <div className="min-w-0">
                <div className="text-sm font-black truncate">雲林小堅果｜導覽小幫手</div>
                <div className="text-[10px] font-bold text-[#FEC98A] truncate">
                  雲林在地・小小堅果・大大力量
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="關閉小堅果助手"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/15 hover:bg-white/25 transition cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div ref={listRef} className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#F8FBFA]">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                    m.role === 'user'
                      ? 'bg-[#085A53] text-white font-bold rounded-br-xs'
                      : 'bg-white border border-[#DCE5E3] text-[#16201F] font-semibold rounded-bl-xs shadow-xs'
                  }`}
                >
                  {m.text}
                </div>

                {m.role === 'agent' && Array.isArray(m.actions) && m.actions.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1.5 max-w-[92%]">
                    {m.actions.map((act, aIdx) => {
                      const AIcon = actionIcon(act.type);
                      return (
                        <button
                          key={aIdx}
                          type="button"
                          onClick={() => handleAction(act)}
                          className="inline-flex items-center gap-1 rounded-full border border-[#12703C]/35 bg-[#E9F3F1] px-2.5 py-1 text-[11px] font-extrabold text-[#085A53] hover:bg-[#12703C] hover:text-white transition cursor-pointer"
                        >
                          <AIcon className="h-3 w-3 shrink-0" />
                          <span>{act.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Quick Chips (wrapped cleanly so nothing gets cut off) */}
          <div className="flex flex-wrap gap-1.5 border-t border-[#E0E8E6] bg-white px-3 py-2 shrink-0">
            {QUICK_PROMPTS.map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => sendQuery(qp)}
                className="rounded-full border border-[#DCE5E3] bg-[#F5F7F6] px-2.5 py-1 text-[11px] font-bold text-[#085A53] hover:border-[#F59A23] hover:bg-[#FEF5E6] transition cursor-pointer"
              >
                {qp}
              </button>
            ))}
          </div>

          {/* Keyword Quick Search Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuery(input);
            }}
            className="flex items-center gap-2 border-t border-[#E0E8E6] bg-white p-2.5 shrink-0"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="搜鄉鎮或關鍵字（如：北港、高鐵、咖啡）"
              className="flex-1 min-w-0 rounded-xl border border-[#DCE5E3] bg-[#F8FBFA] px-3 py-2 text-xs font-semibold text-[#16201F] focus:border-[#12703C] focus:outline-none"
            />
            <button
              type="submit"
              aria-label="搜尋導覽資訊"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#F59A23] text-white hover:bg-[#C97D16] transition cursor-pointer"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
