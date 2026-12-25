export const REALMS = [
  {
    id: 'yun',
    char: '雲',
    name: '雲境・山雲雲霧',
    subtitle: '古坑・林內',
    color: '#005B55',
    bg: '#F2F5F4',
    accent: '#E79A2E',
    iso: { x: 745, y: 270 },
    blessing: '願淺山雲霧與咖啡香成為旅人最療癒的風景。',
    mission: {
      type: 'tap',
      title: '採收 10 顆熟成咖啡紅果（或室內點亮雲霧）',
      how: '點擊畫面中的 10 顆山林咖啡紅果，完成即可領取雲境電子兌換券！',
      target: 10,
      unit: '顆紅果',
      doneText: '一杯手沖雲林咖啡完成！雲境之星已點亮。'
    }
  },
  {
    id: 'lin',
    char: '林',
    name: '林境・林木老街',
    subtitle: '斗六・斗南',
    color: '#005B55',
    bg: '#E8F3F1',
    accent: '#E79A2E',
    iso: { x: 605, y: 220 },
    blessing: '願百年老街與綠蔭見證新世代的創意發光。',
    mission: {
      type: 'tap',
      title: '點亮老街樹蔭 12 盞花燈',
      how: '連續點擊 12 盞老街花燈，為斗六與斗南老街點亮夜晚步行區。',
      target: 12,
      unit: '盞花燈',
      doneText: '林木老街亮起來了！林境之星已點亮。'
    }
  },
  {
    id: 'xi',
    char: '溪',
    name: '溪境・濁水溪畔',
    subtitle: '西螺・二崙・崙背',
    color: '#2E7D8A',
    bg: '#E9F4F6',
    accent: '#E79A2E',
    iso: { x: 475, y: 135 },
    blessing: '願濁水溪的沃土與紅橋繼續守護台灣糧倉。',
    mission: {
      type: 'hold',
      title: '日曝黑豆醬缸熟成 100%',
      how: '按住「日曬釀造」按鈕集氣，讓西螺黑豆醬缸熟成到 100%！',
      doneText: '醇厚醬香撲鼻而來！溪境之星已點亮。'
    }
  },
  {
    id: 'hai',
    char: '海',
    name: '海境・海口漁村',
    subtitle: '臺西・麥寮・四湖・口湖',
    color: '#1B4F6E',
    bg: '#E8F1F6',
    accent: '#E79A2E',
    iso: { x: 185, y: 280 },
    blessing: '願海風與濕地共生，帶給海線漁村新的希望。',
    mission: {
      type: 'quiz',
      title: '海口漁村與濕地挑戰',
      how: '答對 3 題雲林海線生態與漁村小知識，點亮海境之星！',
      questions: [
        { q: '口湖成龍濕地近年以什麼方式聞名全台？', opts: ['國際環境藝術節與生態共生', '高空纜車', '室內滑雪場'], ans: 0 },
        { q: '臺西、四湖、口湖沿海最具代表性的養殖特產之一是？', opts: ['文蛤、牡蠣與烏魚子', '高山蘋果', '溫泉蛋'], ans: 0 },
        { q: '麥寮鄉位於雲林哪條重要溪流的出海口南岸？', opts: ['濁水溪', '淡水河', '秀姑巒溪'], ans: 0 }
      ],
      doneText: '你已經成為海口守護者！海境之星已點亮。'
    }
  },
  {
    id: 'tian',
    char: '田',
    name: '田境・平原田野',
    subtitle: '虎尾・土庫・大埤・莿桐・東勢・褒忠・元長・水林',
    color: '#E79A2E',
    bg: '#FFF8EB',
    accent: '#005B55',
    iso: { x: 430, y: 270 },
    blessing: '願雲林平原稻穗年年豐收，青農與土地共榮。',
    mission: {
      type: 'quiz',
      title: '雲林糧倉與糖都小測驗',
      how: '答對 3 題雲林平原農業與文化題目，點亮田境之星！',
      questions: [
        { q: '虎尾糖廠至今仍保有台灣少見的什麼運輸文化？', opts: ['五分車載甘蔗', '地下鐵路', '跨海大橋'], ans: 0 },
        { q: '大埤鄉以哪一項傳統醃漬農產聞名全台？', opts: ['酸菜', '泡菜魚', '梅干菜酥'], ans: 0 },
        { q: '水林鄉與元長鄉是雲林哪兩項著名雜糧／特產的重要產地？', opts: ['黃金番薯與黑金剛花生', '高山茶與釋迦', '水蜜桃與梨子'], ans: 0 }
      ],
      doneText: '不愧是雲林糧倉達人！田境之星已點亮。'
    }
  },
  {
    id: 'miao',
    char: '廟',
    name: '廟境・媽祖香路',
    subtitle: '北港',
    color: '#B33A2B',
    bg: '#FCEEEB',
    accent: '#E79A2E',
    iso: { x: 310, y: 350 },
    blessing: '願北港的傳統工藝與溫暖人情走進每個世代。',
    mission: {
      type: 'scratch',
      title: '刮開北港香路平安祈福卡',
      how: '在祈福卡上滑動刮開金箔塗層，揭曉北港媽祖平安祝福！',
      doneText: '平安順遂！廟境之星已點亮。'
    }
  }
];

export const TOWNS_20 = [
  { id: 'douliu', realm: 'lin', name: '斗六市', trail: '太平老街徑', route: '太平老街→行啟紀念館→雲中街', gift: '斗六文旦體驗禮（農會）', stock: '充足', guide: '「老屋跟咖啡香是斗六最慢活的日常。」' },
  { id: 'dounan', realm: 'lin', name: '斗南鎮', trail: '他里霧徑', route: '他里霧文化園區→斗南車站→石龜溪', gift: '斗南馬鈴薯隨手禮（農會）', stock: '充足', guide: '「出斗南車站走進舊倉庫，繪本與鐵道超好拍。」' },
  { id: 'huwei', realm: 'tian', name: '虎尾鎮', trail: '糖都徑', route: '虎尾糖廠→布袋戲館→合同廳舍', gift: '虎尾花生隨手包（農會）', stock: '充足', guide: '「冬天空氣裡都是糖廠甘蔗香。」' },
  { id: 'xiluo', realm: 'xi', name: '西螺鎮', trail: '醬香女路徑', route: '西螺大橋→延平老街→福興宮', gift: '西螺純釀小醬油（店家）', stock: '少量', guide: '「來老街看黑豆日曝陶缸，帶一瓶醬香回家。」' },
  { id: 'tuku', realm: 'tian', name: '土庫鎮', trail: '花生小鎮徑', route: '土庫老街→順天宮→馬光', gift: '土庫古早味花生糖（店家）', stock: '充足', guide: '「順天宮旁的百年老街藏著最好吃的花生糖。」' },
  { id: 'beigang', realm: 'miao', name: '北港鎮', trail: '媽祖香路徑', route: '朝天宮→老街→北港溪', gift: '北港冷壓小麻油（店家）', stock: '充足', guide: '「帶長輩到廟口走一圈，聞著麻油香最有年味。」' },
  { id: 'gukeng', realm: 'yun', name: '古坑鄉', trail: '咖啡山徑', route: '華山→草嶺→石壁', gift: '古坑掛耳咖啡包（農會）', stock: '充足', guide: '「午後山嵐起來時，在華山喝一杯台灣咖啡剛剛好。」' },
  { id: 'dapi', realm: 'tian', name: '大埤鄉', trail: '酸菜田徑', route: '酸菜館→三秀園→怡然村', gift: '大埤古法酸菜小包（農會）', stock: '充足', guide: '「冬季大埤的黃金酸菜桶景觀全台獨一無二。」' },
  { id: 'citong', realm: 'tian', name: '莿桐鄉', trail: '蒜香田徑', route: '莿桐老街→孩沙里花海', gift: '莿桐精選蒜頭禮（農會）', stock: '充足', guide: '「春節前後來孩沙里看花海，順道帶把莿桐蒜頭。」' },
  { id: 'linnei', realm: 'yun', name: '林內鄉', trail: '落羽松生態徑', route: '林內驛站→坪頂茶園→農田水利陳列館', gift: '林內木瓜／茶葉小禮（農會）', stock: '充足', guide: '「林內的水利文化與落羽松步道超適合親子散步。」' },
  { id: 'erlun', realm: 'xi', name: '二崙鄉', trail: '詔安客庄徑', route: '二崙故事屋→來惠社區→濁水溪堤防', gift: '二崙瓜果鮮享券（農會）', stock: '充足', guide: '「走進二崙故事屋，聽一段濁水溪畔的客庄故事。」' },
  { id: 'lunbei', realm: 'xi', name: '崙背鄉', trail: '酪農詔安徑', route: '詔安客家文化館→千巧谷→悠紙生活館', gift: '崙背鮮乳饅頭體驗券（店家）', stock: '少量', guide: '「酪農區的鮮奶點心是小朋友的最愛。」' },
  { id: 'mailiao', realm: 'hai', name: '麥寮鄉', trail: '拱範宮海風徑', route: '麥寮拱範宮→麥寮公園→濁水溪出海口', gift: '麥寮美生菜／農產禮（農會）', stock: '充足', guide: '「拱範宮的木雕工藝與海口夕陽值得細細看。」' },
  { id: 'dongshi', realm: 'tian', name: '東勢鄉', trail: '紅蘿蔔田徑', route: '東勢賜安宮→月眉彩繪村→胡蘿蔔產區', gift: '東勢紅蘿蔔汁兌換券（農會）', stock: '充足', guide: '「台灣最大的胡蘿蔔產區就在這裡，現榨超清甜。」' },
  { id: 'baozhong', realm: 'tian', name: '褒忠鄉', trail: '花鼓馬鳴徑', route: '馬鳴山鎮安宮五年千歲公園→花鼓文化園區', gift: '褒忠黑麻油／花鼓紀念禮（店家）', stock: '充足', guide: '「五年千歲公園的奇岩迷宮走一趟超有挑戰性！」' },
  { id: 'taixi', realm: 'hai', name: '臺西鄉', trail: '蚵鄉海口徑', route: '臺西海口生活館→夢幻沙灘→五條港安西府', gift: '臺西文蛤／牡蠣體驗禮（店家）', stock: '充足', guide: '「黃昏在夢幻沙灘吹海風，看滿潮時的倒影最美。」' },
  { id: 'yuanchang', realm: 'tian', name: '元長鄉', trail: '鳥仔餅香徑', route: '元長鰲峯宮→客厝社區→鹿寮村', gift: '元長黑金剛花生／鳥仔餅（店家）', stock: '充足', guide: '「來元長一定要試試傳統鳥仔餅配黑金剛花生。」' },
  { id: 'sihu', realm: 'hai', name: '四湖鄉', trail: '三條崙海風徑', route: '三條崙海清宮→黑森林自行車道→箔子寮彩繪村', gift: '四湖黑蒜／花生醬小禮（農會）', stock: '充足', guide: '「在黑森林單車道騎車迎著海風超舒服。」' },
  { id: 'kouhu', realm: 'hai', name: '口湖鄉', trail: '成龍濕地徑', route: '成龍濕地→口湖遊客中心→萡子寮漁港', gift: '口湖烏魚子／漁村小禮（店家）', stock: '少量', guide: '「成龍濕地的環境藝術與候鳥夕照，看過一次就難忘。」' },
  { id: 'shuilin', realm: 'tian', name: '水林鄉', trail: '黃金番薯徑', route: '顏思齊故事館→黃金蝙蝠生態館→蕃薯寮媽', gift: '水林地瓜酥／番薯禮（店家）', stock: '充足', guide: '「台灣地瓜的原鄉，現烤地瓜跟地瓜酥都必吃！」' }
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
    id: 'agri-value',
    tag: '農業升級',
    town: '西螺・二崙・全縣',
    title: '從產地到餐桌：冷鏈物流與青農品牌加值',
    summary: '透過產地預冷、智慧溫室與農會共同品牌，讓雲林好作物賣出好價格。'
  },
  {
    id: 'coast-resilience',
    tag: '海線韌性',
    town: '口湖・臺西・麥寮・四湖',
    title: '成龍濕地共生與海口漁村生態轉型',
    summary: '結合環境藝術、永續養殖與食魚教育，將海線轉化為全台獨一無二的生態教室。'
  },
  {
    id: 'transit-link',
    tag: '交通串聯',
    town: '虎尾・斗六・北港',
    title: '山海平原接駁網：高鐵雲林站串聯六境',
    summary: '改善鄉鎮間公車班距與自行車道銜接，讓無車族與長輩都能輕鬆走讀雲林。'
  },
  {
    id: 'culture-craft',
    tag: '文化傳承',
    town: '北港・虎尾・斗六',
    title: '布袋戲、花燈工藝與百年老街的當代策展',
    summary: '把傳統廟口與老屋空間變成青年創作舞台，讓文化成為日常體驗。'
  },
  {
    id: 'mountain-eco',
    tag: '淺山永續',
    town: '古坑・林內',
    title: '台灣咖啡原鄉與淺山生物多樣性守護',
    summary: '推廣友善耕作咖啡園與夜間生態導覽，平衡觀光與棲地保護。'
  },
  {
    id: 'youth-care',
    tag: '新世代戰力',
    town: '雲林 20 鄉鎮市',
    title: '在地人才 × 新世代戰力：返鄉創業與高齡共好',
    summary: '建立青年返鄉支持系統與樂齡共餐據點，讓三代同堂都在雲林安心生活。'
  }
];
