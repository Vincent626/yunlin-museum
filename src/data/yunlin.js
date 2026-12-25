export const REALMS = [
  { id: 'yun', char: '雲', name: '雲境・山雲雲霧', subtitle: '古坑・林內', color: '#6E8582', iso: { x: 745, y: 270 } },
  { id: 'lin', char: '林', name: '林境・林木老街', subtitle: '斗六・斗南', color: '#085A53', iso: { x: 605, y: 220 } },
  { id: 'xi', char: '溪', name: '溪境・濁水溪畔', subtitle: '西螺・二崙・崙背', color: '#2E7D8A', iso: { x: 475, y: 135 } },
  { id: 'hai', char: '海', name: '海境・海口漁村', subtitle: '臺西・麥寮・四湖・口湖', color: '#1B4F6E', iso: { x: 185, y: 280 } },
  { id: 'tian', char: '田', name: '田境・平原田野', subtitle: '虎尾・土庫・大埤・莿桐・東勢・褒忠・元長・水林', color: '#E79A2E', iso: { x: 430, y: 270 } },
  { id: 'miao', char: '廟', name: '廟境・媽祖香路', subtitle: '北港', color: '#B33A2B', iso: { x: 310, y: 350 } }
];

export const TOWNS_20 = [
  {
    id: 'douliu', realm: 'lin', name: '斗六市', trail: '太平老街徑', route: '太平老街→行啟紀念館→雲中街',
    gift: '斗六文旦體驗禮（農會）', stock: '充足', guide: '「老屋跟咖啡香是斗六最慢活的日常。」',
    mission: {
      type: 'tap', title: '點亮太平老街 10 盞花燈', how: '點擊 10 盞老街花燈，為夜晚的斗六步行街區點燈。',
      target: 10, unit: '盞花燈', doneText: '太平老街亮起來了！已解鎖斗六文旦體驗禮。'
    }
  },
  {
    id: 'dounan', realm: 'lin', name: '斗南鎮', trail: '他里霧徑', route: '他里霧文化園區→斗南車站→石龜溪',
    gift: '斗南馬鈴薯隨手禮（農會）', stock: '充足', guide: '「出斗南車站走進舊倉庫，繪本與鐵道超好拍。」',
    mission: {
      type: 'quiz', title: '他里霧鐵道倉庫小測驗', how: '答對 2 題關於斗南「他里霧」的題目即可過關。',
      questions: [
        { q: '斗南鎮在清代與日治時期的舊稱是什麼？', opts: ['他里霧', '諸羅山', '打狗'], ans: 0 },
        { q: '斗南火車站旁的舊台鐵倉庫群現在轉型為？', opts: ['他里霧文化園區', '國際機場', '大型遊樂園'], ans: 0 }
      ],
      doneText: '認識他里霧完成！已解鎖斗南馬鈴薯隨手禮。'
    }
  },
  {
    id: 'huwei', realm: 'tian', name: '虎尾鎮', trail: '糖都徑', route: '虎尾糖廠→布袋戲館→合同廳舍',
    gift: '虎尾花生隨手包（農會）', stock: '充足', guide: '「冬天空氣裡都是糖廠甘蔗香。」',
    mission: {
      type: 'quiz', title: '糖都與布袋戲小測驗', how: '答對 2 題虎尾糖廠與布袋戲文化題目即可過關。',
      questions: [
        { q: '虎尾糖廠至今仍保有台灣少見的什麼運輸文化？', opts: ['五分車載甘蔗', '地下鐵路', '跨海纜車'], ans: 0 },
        { q: '雲林布袋戲館的前身是哪棟歷史建築？', opts: ['虎尾郡役所', '台南州廳', '台北公會堂'], ans: 0 }
      ],
      doneText: '不愧是虎尾通！已解鎖虎尾花生隨手包。'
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
      type: 'memory', title: '土庫老街特產記憶配對', how: '翻開卡片配對 3 組土庫特色（花生糖、順天宮、老街）即可領券！',
      pairs: ['花生糖', '順天宮', '土庫老街'],
      doneText: '記憶力滿分！已解鎖土庫古早味花生糖。'
    }
  },
  {
    id: 'beigang', realm: 'miao', name: '北港鎮', trail: '媽祖香路徑', route: '朝天宮→老街→北港溪',
    gift: '北港冷壓小麻油（店家）', stock: '充足', guide: '「帶長輩到廟口走一圈，聞著麻油香最有年味。」',
    mission: {
      type: 'scratch', title: '刮開北港香路平安祈福卡', how: '在祈福卡上滑動刮開金箔塗層，揭曉北港媽祖平安祝福！',
      doneText: '平安順遂！已解鎖北港冷壓小麻油。'
    }
  },
  {
    id: 'gukeng', realm: 'yun', name: '古坑鄉', trail: '咖啡山徑', route: '華山→草嶺→石壁',
    gift: '古坑掛耳咖啡包（農會）', stock: '充足', guide: '「午後山嵐起來時，在華山喝一杯台灣咖啡剛剛好。」',
    mission: {
      type: 'tap', title: '採收 10 顆熟成咖啡紅果', how: '點擊畫面中的 10 顆咖啡紅果，烘焙出香濃古坑咖啡！',
      target: 10, unit: '顆紅果', doneText: '一杯手沖古坑咖啡完成！已解鎖古坑掛耳咖啡包。'
    }
  },
  {
    id: 'dapi', realm: 'tian', name: '大埤鄉', trail: '酸菜田徑', route: '酸菜館→三秀園→怡然村',
    gift: '大埤古法酸菜小包（農會）', stock: '充足', guide: '「冬季大埤的黃金酸菜桶景觀全台獨一無二。」',
    mission: {
      type: 'hold', title: '古法大埤酸菜醃漬熟成 100%', how: '按住「古法鹽壓」按鈕集氣至 100%，完成大埤酸菜製作！',
      doneText: '清脆甘醇的酸菜完成！已解鎖大埤古法酸菜小包。'
    }
  },
  {
    id: 'citong', realm: 'tian', name: '莿桐鄉', trail: '蒜香田徑', route: '莿桐老街→孩沙里花海',
    gift: '莿桐精選蒜頭禮（農會）', stock: '充足', guide: '「春節前後來孩沙里看花海，順道帶把莿桐蒜頭。」',
    mission: {
      type: 'memory', title: '孩沙里花海記憶翻牌', how: '翻牌配對 3 組莿桐花海與蒜香特產，完成即可領券！',
      pairs: ['孩沙里花海', '莿桐蒜頭', '向日葵田'],
      doneText: '花海配對完成！已解鎖莿桐精選蒜頭禮。'
    }
  },
  {
    id: 'linnei', realm: 'yun', name: '林內鄉', trail: '落羽松生態徑', route: '林內驛站→坪頂茶園→農田水利陳列館',
    gift: '林內木瓜／茶葉小禮（農會）', stock: '充足', guide: '「林內的水利文化與落羽松步道超適合親子散步。」',
    mission: {
      type: 'timing', title: '坪頂茶葉黃金烘焙控溫', how: '觀察移動的溫度指針，在綠色「黃金烘焙區」點擊鎖定（完成 2 次）！',
      actionLabel: '鎖定烘焙溫度', target: 2,
      doneText: '茶香撲鼻！已解鎖林內農會小禮。'
    }
  },
  {
    id: 'erlun', realm: 'xi', name: '二崙鄉', trail: '詔安客庄徑', route: '二崙故事屋→來惠社區→濁水溪堤防',
    gift: '二崙瓜果鮮享券（農會）', stock: '充足', guide: '「走進二崙故事屋，聽一段濁水溪畔的客庄故事。」',
    mission: {
      type: 'quiz', title: '二崙詔安客庄問答', how: '答對 2 題二崙文化與農產題目即可領券。',
      questions: [
        { q: '二崙、崙背與西螺一帶保留了台灣哪支獨特的客家文化？', opts: ['詔安客家文化', '美濃客家', '六堆客家'], ans: 0 },
        { q: '濁水溪沙洲土壤讓二崙鄉盛產哪類清甜瓜果？', opts: ['西瓜與洋香瓜', '榴槤', '藍莓'], ans: 0 }
      ],
      doneText: '客庄走讀完成！已解鎖二崙瓜果鮮享券。'
    }
  },
  {
    id: 'lunbei', realm: 'xi', name: '崙背鄉', trail: '酪農詔安徑', route: '詔安客家文化館→千巧谷→悠紙生活館',
    gift: '崙背鮮乳饅頭體驗券（店家）', stock: '少量', guide: '「酪農區的鮮奶點心是小朋友的最愛。」',
    mission: {
      type: 'tap', title: '收集 8 瓶崙背鮮乳', how: '點擊畫面收集 8 瓶在地酪農新鮮牛乳！',
      target: 8, unit: '瓶鮮乳', doneText: '香醇鮮乳收集完成！已解鎖崙背鮮乳饅頭體驗券。'
    }
  },
  {
    id: 'mailiao', realm: 'hai', name: '麥寮鄉', trail: '拱範宮海風徑', route: '麥寮拱範宮→麥寮公園→濁水溪出海口',
    gift: '麥寮美生菜／農產禮（農會）', stock: '充足', guide: '「拱範宮的木雕工藝與海口夕陽值得細細看。」',
    mission: {
      type: 'quiz', title: '麥寮海風與國定古蹟挑戰', how: '答對 2 題麥寮文化題目即可領券。',
      questions: [
        { q: '麥寮市中心被列為國定古蹟的媽祖廟是？', opts: ['麥寮拱範宮', '鹿港龍山寺', '台南祀典武廟'], ans: 0 },
        { q: '麥寮外銷日本著名的清脆蔬菜是？', opts: ['美生菜（結球萵苣）', '山蘇', '竹筍'], ans: 0 }
      ],
      doneText: '麥寮探索完成！已解鎖麥寮農產禮。'
    }
  },
  {
    id: 'dongshi', realm: 'tian', name: '東勢鄉', trail: '紅蘿蔔田徑', route: '東勢賜安宮→月眉彩繪村→胡蘿蔔產區',
    gift: '東勢紅蘿蔔汁兌換券（農會）', stock: '充足', guide: '「台灣最大的胡蘿蔔產區就在這裡，現榨超清甜。」',
    mission: {
      type: 'tap', title: '採收 8 根東勢紅蘿蔔', how: '點擊田埂中的 8 根紅蘿蔔，現榨一杯清甜果汁！',
      target: 8, unit: '根紅蘿蔔', doneText: '現榨紅蘿蔔汁完成！已解鎖東勢紅蘿蔔汁兌換券。'
    }
  },
  {
    id: 'baozhong', realm: 'tian', name: '褒忠鄉', trail: '花鼓馬鳴徑', route: '馬鳴山鎮安宮五年千歲公園→花鼓文化園區',
    gift: '褒忠黑麻油／花鼓紀念禮（店家）', stock: '充足', guide: '「五年千歲公園的奇岩迷宮走一趟超有挑戰性！」',
    mission: {
      type: 'timing', title: '褒忠花鼓陣精準擊鼓', how: '抓準移動節拍點，在綠色節奏區點擊擊鼓（完成 2 次）！',
      actionLabel: '精準擊鼓', target: 2,
      doneText: '鼓聲震天！已解鎖褒忠特色好禮。'
    }
  },
  {
    id: 'taixi', realm: 'hai', name: '臺西鄉', trail: '蚵鄉海口徑', route: '臺西海口生活館→夢幻沙灘→五條港安西府',
    gift: '臺西文蛤／牡蠣體驗禮（店家）', stock: '充足', guide: '「黃昏在夢幻沙灘吹海風，看滿潮時的倒影最美。」',
    mission: {
      type: 'scratch', title: '刮開臺西夢幻沙灘夕照卡', how: '滑動刮開塗層，揭曉臺西海口漁村祝福！',
      doneText: '海風夕照收進口袋！已解鎖臺西海口體驗禮。'
    }
  },
  {
    id: 'yuanchang', realm: 'tian', name: '元長鄉', trail: '鳥仔餅香徑', route: '元長鰲峯宮→客厝社區→鹿寮村',
    gift: '元長黑金剛花生／鳥仔餅（店家）', stock: '充足', guide: '「來元長一定要試試傳統鳥仔餅配黑金剛花生。」',
    mission: {
      type: 'quiz', title: '元長鳥仔餅與黑金剛問答', how: '答對 2 題元長傳統點心題目即可領券。',
      questions: [
        { q: '元長鄉最具代表性的傳統手工造型糕餅是？', opts: ['鳥仔餅', '太陽餅', '鳳梨酥'], ans: 0 },
        { q: '元長鄉盛產外皮呈紫黑色的著名花生品種是？', opts: ['黑金剛花生', '夏威夷豆', '腰果'], ans: 0 }
      ],
      doneText: '元長美味解鎖！已解鎖黑金剛花生／鳥仔餅好禮。'
    }
  },
  {
    id: 'sihu', realm: 'hai', name: '四湖鄉', trail: '三條崙海風徑', route: '三條崙海清宮→黑森林自行車道→箔子寮彩繪村',
    gift: '四湖黑蒜／花生醬小禮（農會）', stock: '充足', guide: '「在黑森林單車道騎車迎著海風超舒服。」',
    mission: {
      type: 'hold', title: '四湖黑蒜發酵熟成 100%', how: '按住「恆溫熟成」集氣至 100%，完成四湖黑蒜製作！',
      doneText: '營養滿分的黑蒜完成！已解鎖四湖農會小禮。'
    }
  },
  {
    id: 'kouhu', realm: 'hai', name: '口湖鄉', trail: '成龍濕地徑', route: '成龍濕地→口湖遊客中心→萡子寮漁港',
    gift: '口湖烏魚子／漁村小禮（店家）', stock: '少量', guide: '「成龍濕地的環境藝術與候鳥夕照，看過一次就難忘。」',
    mission: {
      type: 'timing', title: '成龍濕地候鳥望遠鏡對焦', how: '當對焦游標滑進綠色「清晰對焦區」時點擊拍照（完成 2 次）！',
      actionLabel: '清晰對焦拍攝', target: 2,
      doneText: '拍到珍貴水鳥！已解鎖口湖漁村小禮。'
    }
  },
  {
    id: 'shuilin', realm: 'tian', name: '水林鄉', trail: '黃金番薯徑', route: '顏思齊故事館→黃金蝙蝠生態館→蕃薯寮媽',
    gift: '水林地瓜酥／番薯禮（店家）', stock: '充足', guide: '「台灣地瓜的原鄉，現烤地瓜跟地瓜酥都必吃！」',
    mission: {
      type: 'quiz', title: '水林番薯與蝙蝠生態問答', how: '答對 2 題水林歷史與生態題目即可領券。',
      questions: [
        { q: '水林鄉擁有全台灣第一座以哪種夜行性動物為主題的生態館？', opts: ['黃金蝙蝠生態館', '無尾熊館', '企鵝館'], ans: 0 },
        { q: '水林鄉最負盛名、台農 57 號的黃金農特產是？', opts: ['黃金番薯（地瓜）', '紅龍果', '茶葉'], ans: 0 }
      ],
      doneText: '黃金番薯達人！已解鎖水林地瓜酥好禮。'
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
