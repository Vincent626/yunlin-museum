export const NUT_FAMILY = [
  { id: 'peanut', name: '小花生', trait: '扎根・務實・行動力', img: '/nuts/peanut.png', realmId: 'tian' },
  { id: 'walnut', name: '小核桃', trait: '智慧・策略・遠見', img: '/nuts/walnut.png', realmId: 'yun' },
  { id: 'cashew', name: '小腰果', trait: '親和・包容・合作', img: '/nuts/cashew.png', realmId: 'xi' },
  { id: 'almond', name: '小杏仁', trait: '活力・創新・向前', img: '/nuts/almond.png', realmId: 'hai' },
  { id: 'pistachio', name: '小開心', trait: '快樂・樂觀・正能量', img: '/nuts/pistachio.png', realmId: 'miao' },
  { id: 'chestnut', name: '小栗子', trait: '溫暖・照顧・在地情', img: '/nuts/chestnut.png', realmId: 'lin' }
];

export const REALMS = [
  { id: 'yun', char: '雲', name: '雲境・山雲雲霧', subtitle: '古坑・林內', color: '#6E8582', iso: { x: 726, y: 276 }, nut: NUT_FAMILY[1] },
  { id: 'lin', char: '林', name: '林境・林木老街', subtitle: '斗六・斗南', color: '#085A53', iso: { x: 648, y: 214 }, nut: NUT_FAMILY[5] },
  { id: 'xi', char: '溪', name: '溪境・濁水溪畔', subtitle: '西螺・二崙・崙背', color: '#2E7D8A', iso: { x: 552, y: 112 }, nut: NUT_FAMILY[2] },
  { id: 'hai', char: '海', name: '海境・海口漁村', subtitle: '臺西・麥寮・四湖・口湖', color: '#1B4F6E', iso: { x: 232, y: 238 }, nut: NUT_FAMILY[3] },
  { id: 'tian', char: '田', name: '田境・平原田野', subtitle: '虎尾・土庫・大埤・莿桐・東勢・褒忠・元長・水林', color: '#E79A2E', iso: { x: 468, y: 234 }, nut: NUT_FAMILY[0] },
  { id: 'miao', char: '廟', name: '廟境・媽祖香路', subtitle: '北港', color: '#B33A2B', iso: { x: 392, y: 314 }, nut: NUT_FAMILY[4] }
];

export const TOWNS_20 = [
  {
    id: 'douliu', realm: 'lin', name: '斗六市', trail: '太平老街徑', route: '太平老街→行啟紀念館→雲中街',
    gift: '斗六文旦體驗禮（農會）', stock: '充足', guide: '「老屋跟咖啡香是斗六最慢活的日常。」',
    mission: {
      type: 'heritage', title: '太平老街百年洋樓尋寶',
      how: '太平老街保留 80 多棟日治時期巴洛克洋樓立面！依序找出 4 處經典建築細節完成街區尋寶。',
      target: 4,
      doneText: '斗六老街建築尋寶完成！已解鎖斗六文旦體驗禮。'
    }
  },
  {
    id: 'dounan', realm: 'lin', name: '斗南鎮', trail: '他里霧徑', route: '他里霧文化園區→斗南車站→石龜溪',
    gift: '斗南馬鈴薯隨手禮（農會）', stock: '充足', guide: '「出斗南車站走進舊倉庫，繪本與鐵道超好拍。」',
    mission: {
      type: 'train', title: '他里霧鐵道轉轍・蒸汽鳴笛發車',
      how: '「他里霧」為斗南古地名，站旁日治台鐵倉庫已轉型文化園區！先切換軌道轉轍器對準園區，再拉下鳴笛桿發車。',
      doneText: '汽笛長鳴！他里霧文化專車出發，已解鎖斗南馬鈴薯隨手禮。'
    }
  },
  {
    id: 'huwei', realm: 'tian', name: '虎尾鎮', trail: '糖都徑', route: '虎尾糖廠→布袋戲館→合同廳舍',
    gift: '虎尾花生隨手包（農會）', stock: '充足', guide: '「冬天空氣裡都是糖廠甘蔗香。」',
    mission: {
      type: 'cane', title: '虎尾百年糖廠五分車裝載甘蔗',
      how: '全台少見仍在載運甘蔗的五分車就在虎尾！點擊將 6 捆現採甘蔗裝上車廂送進糖廠。',
      target: 6,
      doneText: '甘蔗滿載鳴笛進廠！已解鎖虎尾花生隨手包。'
    }
  },
  {
    id: 'xiluo', realm: 'xi', name: '西螺鎮', trail: '醬香女路徑', route: '西螺大橋→延平老街→福興宮',
    gift: '西螺純釀小醬油（店家）', stock: '少量', guide: '「來老街看黑豆日曝陶缸，帶一瓶醬香回家。」',
    mission: {
      type: 'hold', title: '日曝黑豆醬缸熟成 100%', how: '按住「日曬釀造」按鈕集氣，讓西螺黑豆醬缸熟成到 100%！',
      doneText: '醇厚醬香撲鼻而來！已解鎖西螺純釀小醬油。'
    }
  },
  {
    id: 'tuku', realm: 'tian', name: '土庫鎮', trail: '花生小鎮徑', route: '土庫老街→順天宮→馬光',
    gift: '土庫古早味花生糖（店家）', stock: '充足', guide: '「順天宮旁的百年老街藏著最好吃的花生糖。」',
    mission: {
      type: 'stir', title: '土庫順天宮旁・古早味大鍋炒花生糖',
      how: '百年老街傳統炭火大鍋翻炒！點擊「鍋鏟翻炒」6 次，將麥芽糖與雲林花生拌炒成香脆花生糖。',
      target: 6,
      doneText: '麥芽花生香氣四溢！已解鎖土庫古早味花生糖。'
    }
  },
  {
    id: 'beigang', realm: 'miao', name: '北港鎮', trail: '媽祖香路徑', route: '朝天宮→老街→北港溪',
    gift: '北港冷壓小麻油（店家）', stock: '充足', guide: '「帶長輩到廟口走一圈，聞著麻油香最有年味。」',
    mission: {
      type: 'tap', title: '北港花燈原鄉・點亮 10 盞工藝花燈',
      how: '北港是台灣觀光花燈的發源地！點擊點亮 10 盞傳統工藝花燈，照亮朝天宮香路夜空。',
      target: 10, unit: '盞花燈', doneText: '花燈原鄉夜空大放光明！已解鎖北港冷壓小麻油。'
    }
  },
  {
    id: 'gukeng', realm: 'yun', name: '古坑鄉', trail: '咖啡山徑', route: '華山→草嶺→石壁',
    gift: '古坑掛耳咖啡包（農會）', stock: '充足', guide: '「午後山嵐起來時，在華山喝一杯台灣咖啡剛剛好。」',
    mission: {
      type: 'pour', title: '手沖一杯古坑台灣咖啡', how: '在手沖濾杯上滑動或連點繞圈注水，萃取率達 100% 即完成！',
      doneText: '一杯香醇古坑手沖咖啡完成！已解鎖古坑掛耳咖啡包。'
    }
  },
  {
    id: 'dapi', realm: 'tian', name: '大埤鄉', trail: '酸菜田徑', route: '酸菜館→三秀園→怡然村',
    gift: '大埤古法酸菜小包（農會）', stock: '充足', guide: '「冬季大埤的黃金酸菜桶景觀是最具代表性的風景之一，老街百年手工鳥仔餅也必吃！」',
    mission: {
      type: 'sort', title: '大埤大芥菜入桶挑選', how: '只點擊「翠綠大芥菜」收進酸菜桶（集滿 6 顆，小心別點到雜草）！',
      target: 6, doneText: '清脆甘醇的酸菜完成！已解鎖大埤古法酸菜小包。'
    }
  },
  {
    id: 'citong', realm: 'tian', name: '莿桐鄉', trail: '蒜香田徑', route: '莿桐老街→孩沙里花海',
    gift: '莿桐精選蒜頭禮（農會）', stock: '充足', guide: '「春節前後來孩沙里看花海，順道帶把莿桐蒜頭。」',
    mission: {
      type: 'bloom', title: '種出孩沙里向日葵花海', how: '依序點擊 3 塊花田完成「鬆土 → 澆水 → 綻放花海」！',
      doneText: '黃金向日葵花海綻放！已解鎖莿桐精選蒜頭禮。'
    }
  },
  {
    id: 'linnei', realm: 'yun', name: '林內鄉', trail: '落羽松生態徑', route: '林內驛站→坪頂茶園→農田水利陳列館',
    gift: '林內木瓜／茶葉小禮（農會）', stock: '充足', guide: '「林內的水利文化與落羽松步道超適合親子散步。」',
    mission: {
      type: 'butterfly', title: '清明紫斑蝶飛越林內・生態護送',
      how: '每年清明前後紫斑蝶會沿濁水溪飛越林內！點擊依序展開 5 段「生態導流網」，護送紫斑蝶群安全飛越山谷。',
      target: 5,
      doneText: '紫蝶平安飛越林內！已解鎖林內農會小禮。'
    }
  },
  {
    id: 'erlun', realm: 'xi', name: '二崙鄉', trail: '詔安客庄徑', route: '二崙故事屋→來惠社區→濁水溪堤防',
    gift: '二崙瓜果鮮享券（農會）', stock: '充足', guide: '「走進二崙故事屋，聽一段濁水溪畔的客庄故事。」',
    mission: {
      type: 'melon', title: '二崙詔安客庄・濁水溪拍西瓜挑好瓜',
      how: '詔安客庄二崙的濁水溪沙洲盛產清甜西瓜！輕拍西瓜聽聲音辨熟度，挑出 2 顆「咚咚響」熟透好瓜。',
      target: 2,
      doneText: '挑到超甜沙洲西瓜！已解鎖二崙瓜果鮮享券。'
    }
  },
  {
    id: 'lunbei', realm: 'xi', name: '崙背鄉', trail: '酪農詔安徑', route: '詔安客家文化館→千巧谷→悠紙生活館',
    gift: '崙背鮮乳饅頭體驗券（店家）', stock: '少量', guide: '「酪農區的鮮奶點心是小朋友的最愛。」',
    mission: {
      type: 'shake', title: '崙背鮮乳搖搖變奶酪', how: '快速點擊「搖一搖」讓新鮮生乳均勻乳化成香濃鮮奶酪！',
      target: 10, doneText: '香醇鮮乳奶酪完成！已解鎖崙背鮮乳饅頭體驗券。'
    }
  },
  {
    id: 'mailiao', realm: 'hai', name: '麥寮鄉', trail: '拱範宮海風徑', route: '麥寮拱範宮→麥寮公園→濁水溪出海口',
    gift: '麥寮美生菜／農產禮（農會）', stock: '充足', guide: '「拱範宮的木雕工藝與海口夕陽值得細細看。」',
    mission: {
      type: 'moonblock', title: '麥寮國定古蹟拱範宮・擲筊求平安',
      how: '建於康熙年間的拱範宮是海口重要信仰中心！虔誠點擊擲出紅木筊杯，求得媽祖「聖筊」賜福。',
      doneText: '聖筊賜福平安！已解鎖麥寮美生菜／農產禮。'
    }
  },
  {
    id: 'dongshi', realm: 'tian', name: '東勢鄉', trail: '紅蘿蔔田徑', route: '東勢賜安宮→月眉彩繪村→胡蘿蔔產區',
    gift: '東勢紅蘿蔔汁兌換券（農會）', stock: '充足', guide: '「知名胡蘿蔔產區就在這裡，現榨超清甜。」',
    mission: {
      type: 'pull', title: '田埂拔起 5 根東勢紅蘿蔔', how: '每根紅蘿蔔連點 2 下用力拔起，收集 5 根新鮮胡蘿蔔！',
      target: 5, doneText: '現榨紅蘿蔔汁完成！已解鎖東勢紅蘿蔔汁兌換券。'
    }
  },
  {
    id: 'baozhong', realm: 'tian', name: '褒忠鄉', trail: '花鼓馬鳴徑', route: '馬鳴山鎮安宮五年千歲公園→花鼓文化園區',
    gift: '褒忠黑麻油／花鼓紀念禮（店家）', stock: '充足', guide: '「五年千歲公園的奇岩迷宮走一趟超有挑戰性！」',
    mission: {
      type: 'rhythm', title: '褒忠花鼓陣雙鼓連擊', how: '跟著提示節拍，依序點擊亮起的「左鼓」或「右鼓」（完成 6 拍）！',
      target: 6, doneText: '鼓聲震天！已解鎖褒忠特色好禮。'
    }
  },
  {
    id: 'taixi', realm: 'hai', name: '臺西鄉', trail: '蚵鄉海口徑', route: '臺西海口生活館→夢幻沙灘→五條港安西府',
    gift: '臺西文蛤／牡蠣體驗禮（店家）', stock: '充足', guide: '「黃昏在夢幻沙灘吹海風，看滿潮時的倒影最美。」',
    mission: {
      type: 'tide', title: '臺西潮間帶摸文蛤尋寶', how: '在 9 格泥灘裡翻找躲起來的 4 顆鮮美文蛤！',
      target: 4, doneText: '滿載而歸！已解鎖臺西海口體驗禮。'
    }
  },
  {
    id: 'yuanchang', realm: 'tian', name: '元長鄉', trail: '黑金剛花生徑', route: '元長鰲峯宮→客厝社區→鹿寮村',
    gift: '元長黑金剛花生禮（農會）', stock: '充足', guide: '「雲林重要黑金剛花生產地就在元長，紫仁花生香氣特別濃！」',
    mission: {
      type: 'peanut', title: '台灣落花生故鄉・日曬剝開黑金剛',
      how: '元長是全台落花生最大產地！依序完成「田間拔花生 → 廣場日曬 → 剝開豆莢 → 採收紫晶黑金剛」4 步驟！',
      doneText: '紫晶黑金剛花生飽滿香濃！已解鎖元長黑金剛花生禮。'
    }
  },
  {
    id: 'sihu', realm: 'hai', name: '四湖鄉', trail: '三條崙海風徑', route: '三條崙海清宮→黑森林自行車道→箔子寮彩繪村',
    gift: '四湖黑蒜／花生醬小禮（農會）', stock: '充足', guide: '「在黑森林單車道騎車迎著海風超舒服。」',
    mission: {
      type: 'wind', title: '三條崙黑森林單車・海風發電 100%',
      how: '沿著四湖三條崙黑森林單車道迎著海風踩踏！連點催動海口風車加速，蓄電達 100% 即完成。',
      doneText: '海風滿滿！已解鎖四湖農會小禮。'
    }
  },
  {
    id: 'kouhu', realm: 'hai', name: '口湖鄉', trail: '成龍濕地徑', route: '成龍濕地→口湖遊客中心→萡子寮漁港',
    gift: '口湖烏魚子／漁村小禮（店家）', stock: '少量', guide: '「成龍濕地的環境藝術與候鳥夕照，看過一次就難忘。」',
    mission: {
      type: 'focus', title: '成龍濕地望遠鏡清晰對焦', how: '拖曳下方對焦環滑桿，找到最清晰的焦距鎖定拍攝水鳥！',
      doneText: '拍到珍貴水鳥！已解鎖口湖漁村小禮。'
    }
  },
  {
    id: 'shuilin', realm: 'tian', name: '水林鄉', trail: '黃金番薯徑', route: '顏思齊故事館→黃金蝙蝠生態館→蕃薯寮媽',
    gift: '水林地瓜酥／番薯禮（店家）', stock: '充足', guide: '「台灣地瓜的原鄉，現烤地瓜跟地瓜酥都必吃！」',
    mission: {
      type: 'roast', title: '開台第一庄・甕仔炭烤 57 號黃金番薯',
      how: '台灣番薯原鄉水林以台農 57 號金黃蜜地瓜聞名！點選「翻面烘烤」完成 3 次均勻受熱，烤出香甜流蜜地瓜。',
      target: 3,
      doneText: '金黃流蜜地瓜出爐！已解鎖水林地瓜酥好禮。'
    }
  }
];

export const BLESSINGS = [
  '願雲林的稻穗年年豐收，農民的付出被好好看見',
  '願青年回鄉有舞台，老街與工藝都能走出新生命',
  '願海線濕地與漁村共生共榮，海風吹來滿滿希望',
  '願高鐵、糖鐵與公車串起更方便的山海日常',
  '願每個來雲林的人，都帶走一份溫暖的人情味'
];

export const ISSUES = [
  {
    id: 'mountain-eco',
    heart: 'H',
    tag: '老屋與秘境',
    town: '斗六・古坑・林內・西螺',
    linkLine: '林內驛站 ⇄ 斗六老街老屋 ⇄ 古坑綠帶 ⇄ 西螺堤防',
    title: '老屋咖啡 × 山林步道：慢下來走讀雲林小鎮',
    summary: '把舊屋、老街與山林步道串成半日散步線，找一間喜歡的咖啡館坐下來，感受雲林的慢步調。'
  },
  {
    id: 'agri-value',
    heart: 'E',
    tag: '在地好味道',
    town: '虎尾・土庫・西螺・古坑',
    linkLine: '西螺百年醬香 ⇄ 土庫花生糖 ⇄ 虎尾糖廠 ⇄ 古坑咖啡',
    title: '產地直送好味道：跟著四季吃遍雲林特產',
    summary: '從手沖台灣咖啡、日曬黑豆醬油到現烤花生糖，走進產地認識農友職人與伴手禮故事。'
  },
  {
    id: 'youth-care',
    heart: 'A',
    tag: '親子與長輩',
    town: '虎尾・斗南・20 鄉鎮市',
    linkLine: '斗南繪本館 ⇄ 虎尾故事館 ⇄ 各地休閒牧場與遊客中心',
    title: '三代同樂輕旅行：好走、好拍、又長知識',
    summary: '挑出平緩好走、冷氣休憩充足又適合大小朋友的景點，讓帶爸媽或小孩出遊都輕鬆無負擔。'
  },
  {
    id: 'transit-link',
    heart: 'R',
    tag: '無車慢遊',
    town: '虎尾・斗六・斗南・北港',
    linkLine: '高鐵雲林站 ⇄ 台鐵斗六／斗南 ⇄ 台灣好行 Y01',
    title: '沒開車也能玩：公車＋YouBike 一日慢遊線',
    summary: '從高鐵站或台鐵出站出發，搭台灣好行 Y01 搭配單車或步行，輕鬆解鎖老街與咖啡山城。'
  },
  {
    id: 'coast-resilience',
    heart: 'R',
    tag: '海線夕照',
    town: '麥寮・臺西・四湖・口湖',
    linkLine: '麥寮拱範宮 ⇄ 臺西海口 ⇄ 四湖黑森林 ⇄ 口湖成龍濕地',
    title: '海風吹過來：濕地藝術、漁村風景與鏡面夕陽',
    summary: '遠離人潮往海邊走！在夢幻沙灘等退潮倒影、去成龍濕地看夕陽與水鳥，感受雲林最療癒的海岸線。'
  },
  {
    id: 'culture-craft',
    heart: 'T',
    tag: '週末生活',
    town: '北港・虎尾・斗六',
    linkLine: '北港朝天宮／武德宮 ⇄ 虎尾布袋戲館 ⇄ 斗六太平老街',
    title: '把週末留給雲林：廟口小吃、市集與夜燈散步',
    summary: '不只白天好玩！週末來逛文創市集、體驗廟口燈會與在地展演，把假期過得充實又有溫度。'
  }
];

export const TOWN_MAP_POS = {
  mailiao: { x: 325, y: 144 },
  lunbei: { x: 432, y: 132 },
  erlun: { x: 496, y: 126 },
  xiluo: { x: 552, y: 112 },
  citong: { x: 604, y: 134 },
  linnei: { x: 726, y: 134 },
  douliu: { x: 648, y: 204 },
  dounan: { x: 584, y: 274 },
  huwei: { x: 472, y: 224 },
  tuku: { x: 438, y: 266 },
  dapi: { x: 518, y: 310 },
  gukeng: { x: 716, y: 274 },
  taixi: { x: 268, y: 184 },
  dongshi: { x: 338, y: 212 },
  baozhong: { x: 396, y: 194 },
  yuanchang: { x: 396, y: 256 },
  sihu: { x: 294, y: 244 },
  kouhu: { x: 256, y: 294 },
  shuilin: { x: 328, y: 312 },
  beigang: { x: 392, y: 314 }
};

export const RAIL_STATIONS = [
  {
    id: 'hsr-yunlin',
    type: 'hsr',
    name: '高鐵雲林站',
    lat: 23.7371,
    lon: 120.4169,
    iso: { x: 446, y: 178 },
    realmId: 'tian',
    townId: 'huwei',
    tip: '位於虎尾西北側！可搭 7102（往斗南）在「虎尾」下車，或轉乘計程車前往虎尾市區。',
    query: '高鐵雲林站'
  },
  {
    id: 'tra-linnei',
    type: 'tra',
    name: '林內站',
    lat: 23.7596,
    lon: 120.6152,
    iso: { x: 734, y: 128 },
    realmId: 'yun',
    townId: 'linnei',
    tip: '台鐵雲林北端門戶，出站可步行或租車串聯林內落羽松步道與古坑山區。',
    query: '台鐵林內車站'
  },
  {
    id: 'tra-shiliu',
    type: 'tra',
    name: '石榴站',
    lat: 23.7316,
    lon: 120.5797,
    iso: { x: 695, y: 152 },
    realmId: 'lin',
    townId: 'douliu',
    minor: true,
    tip: '台鐵縱貫線招呼小站，鄰近斗六市北側與石榴班地區。',
    query: '台鐵石榴車站'
  },
  {
    id: 'tra-douliu',
    type: 'tra',
    name: '斗六站',
    lat: 23.7118,
    lon: 120.5414,
    iso: { x: 650, y: 168 },
    realmId: 'lin',
    townId: 'douliu',
    tip: '雲林首發站門戶！前站出站步行約 8 分鐘即可抵達太平老街與行啟紀念館。',
    query: '台鐵斗六車站'
  },
  {
    id: 'tra-dounan',
    type: 'tra',
    name: '斗南站',
    lat: 23.6730,
    lon: 120.4807,
    iso: { x: 586, y: 282 },
    realmId: 'lin',
    townId: 'dounan',
    tip: '出站旁即達他里霧文化園區，亦可搭 7102 前往虎尾。',
    query: '台鐵斗南車站'
  },
  {
    id: 'tra-shigui',
    type: 'tra',
    name: '石龜站',
    lat: 23.6394,
    lon: 120.4712,
    iso: { x: 562, y: 334 },
    realmId: 'lin',
    townId: 'dounan',
    minor: true,
    tip: '雲林南端台鐵小站，鄰近石龜溪聚落與大埤鄉。',
    query: '台鐵石龜車站'
  }
];

export const ORIGIN_PRESETS = [
  { id: 'current', label: '我的目前位置', query: '' },
  { id: 'hsr', label: '高鐵雲林站', query: '高鐵雲林站' },
  { id: 'douliu', label: '台鐵斗六站', query: '台鐵斗六車站' },
  { id: 'dounan', label: '台鐵斗南站', query: '台鐵斗南車站' }
];

// Bus routes and trip counts checked 2027-01-02 against the THSR Yunlin transfer map
// (effective 2026-12-31) and the Highway Bureau timetables on taiwanbus.tw.
export const TRANSIT_BY_TOWN = {
  douliu: {
    tag: '台鐵步行可達',
    tip: '搭台鐵至「斗六車站」，前站步行約 8 分鐘即達太平老街與行啟紀念館，亦可租借公共自行車。',
    dest: '斗六太平老街'
  },
  dounan: {
    tag: '台鐵出站即達',
    tip: '搭台鐵至「斗南車站」，出站右側步行 2 分鐘即達他里霧文化園區。',
    dest: '他里霧文化園區'
  },
  huwei: {
    tag: '高鐵轉乘首選',
    tip: '高鐵雲林站位於虎尾！可搭 7102（往斗南）在「虎尾」下車，或轉乘計程車前往虎尾圓環與糖廠；班次不多，請先查時刻表。',
    dest: '虎尾圓環'
  },
  xiluo: {
    tag: '客運 7132・7133 可達',
    tip: '台鐵斗六站搭 7132 或 7133 至西螺轉運站，步行可達延平老街與西螺大橋；假日回程末班 17:00。高鐵雲林站搭 7118 也可到，但假日只有清晨與傍晚班次。',
    dest: '西螺大橋'
  },
  tuku: {
    tag: '高鐵 / 客運可達',
    tip: '高鐵雲林站搭 301（往北港）在「土庫」下車，每天 8–9 班；也可轉乘計程車前往順天宮與老街。',
    dest: '土庫順天宮'
  },
  beigang: {
    tag: '公車 301 可達',
    tip: '高鐵雲林站搭 301 至北港，每天 8–9 班；週一至週四回程末班 15:00，出發前請先查時刻表。',
    dest: '北港朝天宮'
  },
  gukeng: {
    tag: '台灣好行 / 建議自駕',
    tip: '台鐵斗六站搭台灣好行 Y01 可到綠色隧道、永光故事屋與華山；華山回程末班平日 17:00、假日 19:00。其他山區景點建議自駕。',
    dest: '古坑華山咖啡大街'
  },
  dapi: {
    tag: '台鐵轉乘 / 建議自駕',
    tip: '可由台鐵斗南站或石龜站轉乘計程車約 8–10 分鐘抵達大埤酸菜文化館與三秀園。',
    dest: '雲林大埤酸菜文化館'
  },
  citong: {
    tag: '台鐵 / 客運可達',
    tip: '台鐵斗六站搭 7132（往西螺）可到莿桐與孩沙里，假日班次少，請先查時刻表；也可轉乘計程車。',
    dest: '雲林莿桐孩沙里花海'
  },
  linnei: {
    tag: '台鐵步行可達',
    tip: '搭台鐵至「林內車站」，出站可步行串聯林內驛站與農田水利文物陳列館。',
    dest: '雲林林內車站'
  },
  erlun: {
    tag: '客運 / 建議自駕',
    tip: '高鐵雲林站搭 7118（往西螺）可到二崙，平日 4 班、假日只有清晨與傍晚各 1 班；也可騎車漫遊濁水溪畔聚落。',
    dest: '雲林二崙故事屋'
  },
  lunbei: {
    tag: '客運 7112 / 自駕',
    tip: '虎尾或高鐵雲林站搭 7112（往麥寮）在「千巧谷牛樂園」下車，平日 6 班、假日 2 班；假日班次少，建議自駕。',
    dest: '雲林崙背千巧谷牛樂園牧場'
  },
  mailiao: {
    tag: '客運可達 / 自駕',
    tip: '高鐵雲林站搭 7101 或 7112 至麥寮；也可走台 61 線自駕前往拱範宮。請先查回程末班。',
    dest: '雲林麥寮拱範宮'
  },
  dongshi: {
    tag: '客運 1666 / 自駕',
    tip: '高鐵雲林站搭 1666（往臺西）在「東勢圖書館」下車，週一至週四 4 班、週五至週日 8 班。',
    dest: '雲林東勢賜安宮'
  },
  baozhong: {
    tag: '公車 202 / 自駕',
    tip: '高鐵雲林站搭 202（往元長）可到褒忠，平日 5 班、假日 7 班；前往馬鳴山鎮安宮建議自駕或轉乘計程車。',
    dest: '雲林褒忠馬鳴山鎮安宮'
  },
  taixi: {
    tag: '客運 1666 / 自駕',
    tip: '高鐵雲林站搭 1666 至臺西，週一至週四 4 班、週五至週日 8 班；前往安西府與海堤建議自駕或轉乘計程車。',
    dest: '雲林臺西五條港安西府'
  },
  yuanchang: {
    tag: '公車 202 / 自駕',
    tip: '高鐵雲林站搭 202 至元長，平日 5 班、假日 7 班，品嚐黑金剛與紅土花生。',
    dest: '雲林元長鰲峯宮'
  },
  sihu: {
    tag: '客運 1666 / 自駕',
    tip: '高鐵雲林站搭 1666（往臺西）在「四湖」或「三條崙」下車，週一至週四 4 班、週五至週日 8 班；也可走台 61 線自駕。',
    dest: '雲林四湖三條崙海清宮'
  },
  kouhu: {
    tag: '建議自駕 / 客運',
    tip: '建議自駕；也可從北港搭 7223（往金湖）前往口湖，每天 6 班，白天去程為 08:40、12:20、14:20，請先查回程時刻與停靠站。',
    dest: '雲林口湖遊客中心'
  },
  shuilin: {
    tag: '建議自駕',
    tip: '建議自駕，由北港或嘉義高鐵站方向經台 19 線轉縣道 164 線前往水林顏思齊故事館與蝙蝠館。',
    dest: '雲林水林黃金蝙蝠生態館'
  }
};

export const TRAIL_STOPS_BY_TOWN = {
  douliu: [
    { no: '1', icon: 'landmark', title: '太平老街與行啟紀念館', desc: '百年巴洛克山牆街屋與紅磚洋樓，感受斗六最經典的步行記憶。' },
    { no: '2', icon: 'coffee', title: '雲中街生活聚落', desc: '80 年日式木造警察宿舍群與青年咖啡香，慢活文創基地。' },
    { no: '3', icon: 'trees', title: '斗六糖廠竹創基地', desc: '百年糖廠轉型竹構築藝術園區與大片綠地，免門票親子散步新亮點。' }
  ],
  dounan: [
    { no: '1', icon: 'train', title: '他里霧文化園區', desc: '斗南火車站旁舊鐵道倉庫改建，繪本館與微電影空間超好拍。' },
    { no: '2', icon: 'landmark', title: '斗南順安宮', desc: '香火鼎盛的菜脯媽信仰中心，串聯老市區生活圈。' },
    { no: '3', icon: 'trees', title: '石龜溪聚落', desc: '沿鐵道南下欣賞田園風光，感受慢步調的農村日常。' }
  ],
  huwei: [
    { no: '1', icon: 'landmark', title: '虎尾糖廠鐵橋與故事館', desc: '五分車鐵道甜香與虎尾郡守官邸木造故事館，見證百年糖都風華。' },
    { no: '2', icon: 'sparkles', title: '雲林布袋戲館與合同廳舍', desc: '日治郡役所變身掌中戲殿堂，串聯百年建築裡的書店與咖啡香。' },
    { no: '3', icon: 'trees', title: '虎尾建國眷村', desc: '入選全國觀光亮點！全台唯一農村型眷村，結合防空洞遺址與青創市集。' }
  ],
  xiluo: [
    { no: '1', icon: 'landmark', title: '西螺大橋', desc: '橫跨濁水溪的紅色鋼桁架經典地標，夕陽時分最壯麗。' },
    { no: '2', icon: 'utensils', title: '延平老街', desc: '洋樓立面與百年醬油老店林立，滿街都是日曝黑豆醬香。' },
    { no: '3', icon: 'sparkles', title: '西螺福興宮', desc: '太平媽祖守護濁水溪畔，廟口小吃與文化故事最豐富。' }
  ],
  tuku: [
    { no: '1', icon: 'utensils', title: '土庫老街', desc: '百年第一市場木造街屋與古早味花生糖、雙糕潤老舖。' },
    { no: '2', icon: 'landmark', title: '土庫順天宮', desc: '清代古廟建築工藝精湛，是土庫小鎮的信仰與生活核心。' },
    { no: '3', icon: 'trees', title: '馬光厝羊蹄甲大道', desc: '春季粉紅花海綿延數公里，適合騎車慢遊拍照。' }
  ],
  beigang: [
    { no: '1', icon: 'sparkles', title: '北港朝天宮與武德宮', desc: '一次走訪國定古蹟媽祖廟與五路財神文創美學。' },
    { no: '2', icon: 'utensils', title: '中山路百年老街', desc: '冷壓麻油香、傳統大餅、鴨肉飯與圓仔湯，感受百年藝閣小鎮滋味。' },
    { no: '3', icon: 'landmark', title: '水道頭文化園區與女兒橋', desc: '日治十角水塔、紅磚唧筒室古蹟群，串聯北港溪夕陽漫步。' }
  ],
  gukeng: [
    { no: '1', icon: 'trees', title: '古坑綠色隧道與永光故事屋', desc: '台灣好行 Y01 直達，50 年芒果樹蔭與假日市集最適合無車族散步。' },
    { no: '2', icon: 'coffee', title: '華山咖啡大街', desc: '台灣咖啡原鄉，在山景咖啡館手沖一杯古坑豆（Y01 即可上山）。' },
    { no: '3', icon: 'trees', title: '石壁竹創森園區・雲嶺之丘', desc: '全台首座竹構築森林療癒基地（五元兩角）與 360° 雲海觀景台秘境。' }
  ],
  dapi: [
    { no: '1', icon: 'utensils', title: '大埤酸菜文化館', desc: '認識大芥菜醃漬智慧，冬季可見壯觀的黃金酸菜桶。' },
    { no: '2', icon: 'trees', title: '三秀園', desc: '百年詩人私人園林，小橋流水與亭台樓閣清幽雅致。' },
    { no: '3', icon: 'sprout', title: '怡然村稻田景觀', desc: '走進稻香平原聚落，體驗純樸農村人情味。' }
  ],
  citong: [
    { no: '1', icon: 'landmark', title: '莿桐老街', desc: '採買在地精選蒜頭與米食點心，感受熱鬧早市氛圍。' },
    { no: '2', icon: 'sprout', title: '孩沙里向日葵花海', desc: '春節前後休耕花田綻放，黃金向日葵與波斯菊超好拍。' },
    { no: '3', icon: 'trees', title: '樹仔腳堤防綠道', desc: '濁水溪南岸的寧靜田野單車道，遠望群山視野開闊。' }
  ],
  linnei: [
    { no: '1', icon: 'train', title: '林內驛站與老街', desc: '台鐵山線進入雲林的第一站，步行即可開始生態小旅行。' },
    { no: '2', icon: 'trees', title: '農田水利文物陳列館', desc: '落羽松倒映水池畔，秋冬變色時節宛如北國畫卷。' },
    { no: '3', icon: 'coffee', title: '坪頂茶園步道', desc: '淺山丘陵茶園與八色鳥棲地，遠眺濁水溪沖積扇。' }
  ],
  erlun: [
    { no: '1', icon: 'landmark', title: '二崙故事屋', desc: '舊派出所木造建築重生，聽一段濁水溪畔詔安客庄故事。' },
    { no: '2', icon: 'sprout', title: '來惠社區彩繪聚落', desc: '結合農村生活的立體牆面彩繪與在地西瓜文化。' },
    { no: '3', icon: 'trees', title: '濁水溪堤防自行車道', desc: '沿河堤吹風看瓜田，體驗客庄與河岸共生的日常。' }
  ],
  lunbei: [
    { no: '1', icon: 'landmark', title: '詔安客家文化館', desc: '認識台灣罕見的詔安客語、武術與開口獅文化。' },
    { no: '2', icon: 'utensils', title: '千巧谷牛樂園牧場', desc: '酪農區必訪！品嚐鮮奶麵包、鮮乳霜淇淋與可愛乳牛互動。' },
    { no: '3', icon: 'sparkles', title: '悠紙生活館', desc: '以瓦楞紙打造的親子創意樂園，手作紙藝超有趣。' }
  ],
  mailiao: [
    { no: '1', icon: 'sparkles', title: '麥寮拱範宮', desc: '國定古蹟開山媽祖廟，細賞傳統木雕與交趾陶工藝。' },
    { no: '2', icon: 'trees', title: '麥寮公園與社教園區', desc: '結合生態池與親子草地的海線綠洲，傍晚散步很愜意。' },
    { no: '3', icon: 'waves', title: '濁水溪出海口濕地', desc: '海風吹拂的河海交界處，觀察候鳥與海口夕照。' }
  ],
  dongshi: [
    { no: '1', icon: 'sparkles', title: '東勢賜安宮', desc: '三山國王信仰與在地聚落中心，感受純樸農鄉節奏。' },
    { no: '2', icon: 'landmark', title: '月眉彩繪村', desc: '巷弄間充滿童趣壁畫與紅蘿蔔意象，邊走邊拍很輕鬆。' },
    { no: '3', icon: 'sprout', title: '黃金胡蘿蔔產區', desc: '冬季採收季可見大片翠綠菜葉田，別忘了喝杯現榨胡蘿蔔汁。' }
  ],
  baozhong: [
    { no: '1', icon: 'sparkles', title: '五年千歲公園', desc: '全台最具挑戰性的奇岩景觀迷宮，九龍巨船與彩虹橋必走。' },
    { no: '2', icon: 'landmark', title: '馬鳴山鎮安宮', desc: '百年五年千歲信仰重鎮，建築雕樑畫棟極具氣勢。' },
    { no: '3', icon: 'sparkles', title: '褒忠花鼓文化園區', desc: '認識在地傳統花鼓陣頭活力，感受民俗節慶魅力。' }
  ],
  taixi: [
    { no: '1', icon: 'waves', title: '臺西海口生活館', desc: '架在潮間帶上的木造展館，近距離認識養蚵與文蛤產業。' },
    { no: '2', icon: 'waves', title: '夢幻沙灘', desc: '退潮時如鏡面般倒映天光雲影，雲林海線最浪漫夕照秘境。' },
    { no: '3', icon: 'sparkles', title: '五條港安西府', desc: '張李莫千歲信仰中心，廟前海味小吃與海風相伴。' }
  ],
  yuanchang: [
    { no: '1', icon: 'sparkles', title: '元長鰲峯宮', desc: '保生大帝守護的百年庄頭，周邊聚落保有純樸的農村人情味。' },
    { no: '2', icon: 'utensils', title: '客厝與鹿寮花生聚落', desc: '造訪全台最大黑金剛花生產區，體驗日曬與手工花生糖。' },
    { no: '3', icon: 'sprout', title: '瓦磘田園風光', desc: '一望無際的平原農田與古厝，享受遠離喧囂的寧靜。' }
  ],
  sihu: [
    { no: '1', icon: 'sparkles', title: '三條崙海清宮', desc: '包公祖廟信仰與海風風車相映，海線最具代表性地標。' },
    { no: '2', icon: 'trees', title: '黑森林自行車道', desc: '穿梭防風林蔭與海堤之間，迎著海風騎單車最消暑。' },
    { no: '3', icon: 'landmark', title: '萡子寮喔熊藝術村', desc: '融合神話與 3D 立體彩繪的漁村聚落，巷弄處處是驚喜。' }
  ],
  kouhu: [
    { no: '1', icon: 'waves', title: '成龍濕地', desc: '地層下陷農田轉化為國際級環境藝術濕地，夕陽與水鳥絕美。' },
    { no: '2', icon: 'trees', title: '宜梧滯洪池（雲林小日月潭）', desc: '湖光水色與環湖單車步道，候鳥季與黃昏倒影最療癒。' },
    { no: '3', icon: 'utensils', title: '口湖遊客中心與萡子寮漁港', desc: '看漁船進港與曬烏魚子風景、品嚐海口海味。' }
  ],
  shuilin: [
    { no: '1', icon: 'landmark', title: '顏思齊故事館', desc: '探索 17 世紀大航海時代開台文化與水林聚落起源。' },
    { no: '2', icon: 'trees', title: '黃金蝙蝠生態館', desc: '全台首座以黃金蝙蝠為主題的生態教室，寓教於樂。' },
    { no: '3', icon: 'utensils', title: '蕃薯寮媽與番薯產區', desc: '台農 57 號黃金地瓜原鄉，現烤地瓜與地瓜酥香甜必買。' }
  ]
};

export const PUBLIC_TRANSIT_ROUTES = [
  {
    id: 'tra-walk',
    badge: '免轉乘步行',
    title: '台鐵縱貫線步行微旅',
    summary: '搭台鐵至林內、斗六、斗南車站，出站步行即可走進老街與文化園區。',
    townIds: ['linnei', 'douliu', 'dounan']
  },
  {
    id: 'y01',
    badge: '台灣好行 Y01',
    title: '斗六古坑線（林境 ⇄ 雲境）',
    summary: '臺鐵斗六站發車，經雲中街、古坑綠色隧道、永光故事屋直達華山咖啡大街。',
    townIds: ['douliu', 'gukeng']
  },
  {
    id: '301',
    badge: '公車 301',
    title: '高鐵雲林站 ⇄ 北港',
    summary: '高鐵雲林站發車，經土庫到北港，每天 8–9 班；週一至週四北港回程末班 15:00。',
    townIds: ['tuku', 'beigang']
  },
  {
    id: '1666',
    badge: '客運 1666',
    title: '高鐵雲林站 ⇄ 臺西（海線）',
    summary: '高鐵雲林站發車，經東勢、四湖、三條崙到臺西，週一至週四 4 班、週五至週日 8 班。',
    townIds: ['dongshi', 'sihu', 'taixi']
  },
  {
    id: '7112',
    badge: '客運 7112',
    title: '虎尾 ⇄ 麥寮（經千巧谷）',
    summary: '虎尾發車，經高鐵雲林站、二崙、崙背千巧谷牛樂園到麥寮，平日 6 班、假日 2 班。',
    townIds: ['huwei', 'erlun', 'lunbei', 'mailiao']
  }
];
