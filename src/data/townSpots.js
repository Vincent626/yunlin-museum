export const TOWN_SPOTS = {
  douliu: [
    {
      id: 'station',
      kind: 'transit',
      symbol: '站',
      name: '台鐵斗六車站（起點）',
      desc: '出站即達太平老街生活圈，步行 5 分鐘串聯老街、新興宮與行啟紀念館。',
      walk: '起點 0 分鐘',
      hours: '全天開放',
      lat: 23.7117,
      lng: 120.5411
    },
    {
      id: 'taiping',
      kind: 'quest',
      symbol: '！',
      name: '太平老街',
      desc: '全長 600 公尺的日治時期洋樓街區，走近老街即可感應並挑戰「點亮 10 盞花燈」。',
      walk: '步行約 5 分鐘',
      hours: '建議 09:00–21:00',
      lat: 23.7089,
      lng: 120.5435
    },
    {
      id: 'xinxing',
      kind: 'quest',
      symbol: '！',
      name: '斗六新興宮（開基媽祖）',
      desc: '太平老街核心廟宇，守護斗六三百年的地方信仰，適合帶長輩順遊參拜祈福。',
      walk: '步行約 6 分鐘',
      hours: '建議 06:00–20:30',
      lat: 23.7076,
      lng: 120.5438
    },
    {
      id: 'xingqi',
      kind: 'quest',
      symbol: '！',
      name: '行啟紀念館',
      desc: '1927 年興建的紅磚洋風建築，假日經常舉辦文創市集與地方展演。',
      walk: '步行約 9 分鐘',
      hours: '建議 09:00–17:00',
      lat: 23.7066,
      lng: 120.5476
    },
    {
      id: 'yunzhong',
      kind: 'shop',
      civicTag: true,
      symbol: '？',
      name: '雲中街文創聚落（咖啡小舖）',
      civicName: '雲中街文創聚落（精選咖啡 SPOT）',
      desc: '舊警察宿舍群改建的咖啡與選物聚落，可在樹蔭下喝一杯古坑／斗六手沖咖啡。',
      walk: '步行約 11 分鐘',
      hours: '建議 10:00–18:00',
      lat: 23.7084,
      lng: 120.5398
    },
    {
      id: 'farmers',
      kind: 'shop',
      civicTag: true,
      symbol: '？',
      name: '斗六市農會（兌換站）',
      civicName: '斗六市農會（合作兌換 SPOT）',
      desc: '完成斗六花燈任務後，憑 QR 券於合作農會櫃檯互動兌換斗六文旦體驗禮。',
      walk: '出站步行 4 分鐘',
      hours: '建議 08:30–17:00',
      lat: 23.7130,
      lng: 120.5440
    }
  ],

  dounan: [
    {
      id: 'dounan-station',
      kind: 'transit',
      symbol: '站',
      name: '台鐵斗南車站（起點）',
      desc: '出站右側步行 2 分鐘即達他里霧文化園區，無車族最輕鬆的鐵道首站。',
      walk: '起點 0 分鐘',
      hours: '全天開放',
      lat: 23.6728,
      lng: 120.4807
    },
    {
      id: 'taliwu',
      kind: 'quest',
      symbol: '！',
      name: '他里霧文化園區',
      desc: '台鐵舊倉庫轉型的繪本館與鐵道美學空間，最適合親子與文青慢遊。',
      walk: '步行約 2 分鐘',
      hours: '建議 10:00–18:00（週一二休）',
      lat: 23.6736,
      lng: 120.4813
    },
    {
      id: 'dounan-shuntian',
      kind: 'quest',
      symbol: '！',
      name: '斗南順安宮（菜瓜媽）',
      desc: '斗南市區重要媽祖信仰中心，周邊聚集在地米糕、炸饅頭等傳統美食。',
      walk: '步行約 7 分鐘',
      hours: '建議 06:00–20:30',
      lat: 23.6746,
      lng: 120.4783
    },
    {
      id: 'dounan-farmers',
      kind: 'shop',
      civicTag: true,
      symbol: '？',
      name: '斗南鎮農會（馬鈴薯小舖）',
      civicName: '斗南鎮農會（合作兌換 SPOT）',
      desc: '台灣馬鈴薯與越光米重要產地，可憑任務券兌換斗南馬鈴薯隨手禮。',
      walk: '步行約 6 分鐘',
      hours: '建議 08:30–17:00',
      lat: 23.6762,
      lng: 120.4788
    }
  ],

  huwei: [
    {
      id: 'huwei-hsr',
      kind: 'transit',
      symbol: '站',
      name: '高鐵雲林站（轉乘入口）',
      desc: '雲林西側高鐵門戶，可轉搭公車／好行約 10 分鐘進虎尾糖都老街區。',
      walk: '公車約 10 分鐘',
      hours: '06:00–23:30',
      lat: 23.7362,
      lng: 120.4165
    },
    {
      id: 'huwei-sugar',
      kind: 'quest',
      symbol: '！',
      name: '虎尾糖廠・同心公園',
      desc: '百年糖廠與全台少見仍在運作的五分車甘蔗鐵道，冬天空氣飄著甜甜蔗香。',
      walk: '市區步行 5 分鐘',
      hours: '建議 08:30–17:30',
      lat: 23.7042,
      lng: 120.4326
    },
    {
      id: 'huwei-puppet',
      kind: 'quest',
      symbol: '！',
      name: '雲林布袋戲館',
      desc: '虎尾郡役所歷史建築改建，展示台灣布袋戲百年風華與精緻戲偶工藝。',
      walk: '圓環旁 2 分鐘',
      hours: '建議 10:00–18:00',
      lat: 23.7087,
      lng: 120.4325
    },
    {
      id: 'huwei-book',
      kind: 'shop',
      civicTag: true,
      symbol: '？',
      name: '虎尾厝沙龍／合作店家',
      civicName: '虎尾厝沙龍（文化書屋 SPOT）',
      desc: '隱身巷弄的獨立書店與老屋沙龍，探索虎尾文化與在地農產花生隨手包。',
      walk: '圓環步行 4 分鐘',
      hours: '建議 11:00–18:00',
      lat: 23.7098,
      lng: 120.4360
    }
  ],

  xiluo: [
    {
      id: 'xiluo-bus',
      kind: 'transit',
      symbol: '站',
      name: '西螺轉運站（起點）',
      desc: '台西客運與國道客運匯聚站點，下車步行即可展開延平老街與西螺大橋散步。',
      walk: '起點 0 分鐘',
      hours: '全天開放',
      lat: 23.7988,
      lng: 120.4614
    },
    {
      id: 'xiluo-bridge',
      kind: 'quest',
      symbol: '！',
      name: '西螺大橋',
      desc: '橫跨濁水溪的紅色鐵橋地標，黃昏夕陽映照橋身與溪畔堤防最美。',
      walk: '步行約 8 分鐘',
      hours: '全天開放',
      lat: 23.8058,
      lng: 120.4596
    },
    {
      id: 'xiluo-fuxing',
      kind: 'quest',
      symbol: '！',
      name: '西螺福興宮（太平媽）',
      desc: '延平老街中心信仰，感受濁水溪畔百年媽祖香火與老街街屋文化。',
      walk: '步行約 4 分鐘',
      hours: '建議 06:00–21:00',
      lat: 23.8004,
      lng: 120.4598
    },
    {
      id: 'xiluo-soy',
      kind: 'shop',
      civicTag: true,
      symbol: '？',
      name: '延平老街純釀醬油坊',
      civicName: '延平老街醬油坊（匠心釀造 SPOT）',
      desc: '百年黑豆日曝陶缸文化，體驗西螺醬香熟成並兌換純釀小醬油。',
      walk: '步行約 5 分鐘',
      hours: '建議 09:00–17:30',
      lat: 23.8012,
      lng: 120.4622
    }
  ],

  tuku: [
    {
      id: 'tuku-shuntian',
      kind: 'quest',
      symbol: '！',
      name: '土庫順天宮',
      desc: '國家三級古蹟，廟前百年老街保留濃濃懷舊氛圍與古早味小吃。',
      walk: '老街核心 0 分鐘',
      hours: '建議 06:00–20:30',
      lat: 23.6766,
      lng: 120.3911
    },
    {
      id: 'tuku-market',
      kind: 'quest',
      symbol: '！',
      name: '土庫第一市場・老街',
      desc: '木造傳統市場與巴洛克街屋，體驗「花生小鎮」最真實的日常節奏。',
      walk: '步行約 2 分鐘',
      hours: '建議 08:00–17:00',
      lat: 23.6774,
      lng: 120.3905
    },
    {
      id: 'tuku-peanut',
      kind: 'shop',
      civicTag: true,
      symbol: '？',
      name: '土庫古早味花生糖老店',
      civicName: '土庫花生糖老店（合作 SPOT）',
      desc: '現炒香脆花生糖與可可莊園名產，完成記憶配對即可互動兌換。',
      walk: '步行約 3 分鐘',
      hours: '建議 09:00–18:00',
      lat: 23.6769,
      lng: 120.3924
    }
  ],

  beigang: [
    {
      id: 'beigang-bus',
      kind: 'transit',
      symbol: '站',
      name: '北港轉運站／好行站',
      desc: '台灣好行與各路客運直達站點，步行穿過老街即可抵達朝天宮。',
      walk: '起點 0 分鐘',
      hours: '全天開放',
      lat: 23.5707,
      lng: 120.3049
    },
    {
      id: 'chaotian',
      kind: 'quest',
      symbol: '！',
      name: '北港朝天宮',
      desc: '國定古蹟媽祖總廟，剪黏交趾陶工藝與全年鼎盛香火令人震撼。',
      walk: '步行約 5 分鐘',
      hours: '04:00–24:00',
      lat: 23.5678,
      lng: 120.3046
    },
    {
      id: 'beigang-watertower',
      kind: 'quest',
      symbol: '！',
      name: '北港水道頭文化園區',
      desc: '日治時期十角水塔與生態池，離廟口僅幾分鐘的寧靜散步秘境。',
      walk: '步行約 8 分鐘',
      hours: '建議 08:30–17:30',
      lat: 23.5649,
      lng: 120.3082
    },
    {
      id: 'beigang-oil',
      kind: 'shop',
      civicTag: true,
      symbol: '？',
      name: '中山路老街冷壓麻油行',
      civicName: '北港老街麻油行（老街好物 SPOT）',
      desc: '整條老街飄著黑麻油與花生大餅香氣，可兌換北港冷壓小麻油體驗禮。',
      walk: '步行約 2 分鐘',
      hours: '建議 09:00–19:00',
      lat: 23.5665,
      lng: 120.3042
    }
  ],

  gukeng: [
    {
      id: 'gukeng-green',
      kind: 'transit',
      symbol: '站',
      name: '古坑綠色隧道（起點）',
      desc: '台灣好行雲林草嶺線重要站點，假日有農創市集與大草坪。',
      walk: '起點 0 分鐘',
      hours: '全天開放',
      lat: 23.6669,
      lng: 120.5515
    },
    {
      id: 'gukeng-huashan',
      kind: 'quest',
      symbol: '！',
      name: '華山咖啡休閒區',
      desc: '台灣咖啡原鄉！午後山嵐升起時沿著咖啡步道散步看雲林夜景。',
      walk: '好行上山約 18 分鐘',
      hours: '建議 10:00–20:00',
      lat: 23.5919,
      lng: 120.6001
    },
    {
      id: 'gukeng-coffee',
      kind: 'shop',
      civicTag: true,
      symbol: '？',
      name: '古坑台灣咖啡合作莊園',
      civicName: '古坑台灣咖啡莊園（合作 SPOT）',
      desc: '完成手沖咖啡互動任務，兌換在地烘焙古坑掛耳咖啡包。',
      walk: '華山大街內',
      hours: '建議 10:00–18:00',
      lat: 23.5928,
      lng: 120.5988
    }
  ],

  dapi: [
    {
      id: 'dapi-park',
      kind: 'quest',
      symbol: '！',
      name: '大埤酸菜文化館',
      desc: '見證「台灣酸菜王國」百年醃漬工藝與成排大木桶壯觀景象。',
      walk: '主展區 0 分鐘',
      hours: '建議 09:00–17:00',
      lat: 23.6458,
      lng: 120.4316
    },
    {
      id: 'dapi-sanxiu',
      kind: 'quest',
      symbol: '！',
      name: '大埤三秀園',
      desc: '百年文人私家園林，曲徑池塘與老樹建築宛如小巧江南庭園。',
      walk: '車程約 5 分鐘',
      hours: '假日／預約開放',
      lat: 23.6552,
      lng: 120.4227
    },
    {
      id: 'dapi-farmers',
      kind: 'shop',
      civicTag: true,
      symbol: '？',
      name: '大埤鄉農會（酸菜好禮）',
      civicName: '大埤鄉農會（合作兌換 SPOT）',
      desc: '挑選翠綠大芥菜過關後，可兌換大埤古法酸菜小包。',
      walk: '市區 3 分鐘',
      hours: '建議 08:30–17:00',
      lat: 23.6455,
      lng: 120.4324
    }
  ],

  citong: [
    {
      id: 'citong-flower',
      kind: 'quest',
      symbol: '！',
      name: '孩沙里花海聚落',
      desc: '春節前後向日葵與波斯菊綻放田野，是雲林最療癒的田園花海。',
      walk: '園區漫步',
      hours: '全天開放',
      lat: 23.7588,
      lng: 120.5174
    },
    {
      id: 'citong-oldstreet',
      kind: 'quest',
      symbol: '！',
      name: '莿桐老街・天瑤宮',
      desc: '品嚐莿桐圓仔冰、林投葉糕點與感受純樸農村生活。',
      walk: '市區步行 4 分鐘',
      hours: '建議 08:00–19:00',
      lat: 23.7583,
      lng: 120.5028
    },
    {
      id: 'citong-farmers',
      kind: 'shop',
      civicTag: true,
      symbol: '？',
      name: '莿桐鄉農會（蒜頭好禮）',
      civicName: '莿桐鄉農會（合作兌換 SPOT）',
      desc: '台灣優質大蒜與豆皮產地，可兌換莿桐精選蒜頭禮。',
      walk: '市區步行 3 分鐘',
      hours: '建議 08:30–17:00',
      lat: 23.7568,
      lng: 120.5027
    }
  ],

  linnei: [
    {
      id: 'linnei-station',
      kind: 'transit',
      symbol: '站',
      name: '台鐵林內車站（起點）',
      desc: '出站對面即是林內驛站與老街，步行就能走進落羽松與紫斑蝶生態區。',
      walk: '起點 0 分鐘',
      hours: '全天開放',
      lat: 23.7597,
      lng: 120.6152
    },
    {
      id: 'linnei-water',
      kind: 'quest',
      symbol: '！',
      name: '農田水利文物陳列館（落羽松）',
      desc: '冬季限定金紅落羽松倒映水圳，旁邊還有八卦池生態景觀。',
      walk: '騎車約 8 分鐘',
      hours: '建議 08:30–17:00',
      lat: 23.7676,
      lng: 120.6254
    },
    {
      id: 'linnei-farmers',
      kind: 'shop',
      civicTag: true,
      symbol: '？',
      name: '林內鄉農會（木瓜／坪頂茶）',
      civicName: '林內鄉農會（合作兌換 SPOT）',
      desc: '品嚐紅透木瓜與坪頂高山茶，完成烘焙控溫即可兌換小禮。',
      walk: '出站步行 5 分鐘',
      hours: '建議 08:30–17:00',
      lat: 23.7433,
      lng: 120.6034
    }
  ],

  erlun: [
    {
      id: 'erlun-story',
      kind: 'quest',
      symbol: '！',
      name: '二崙故事屋',
      desc: '日治時期派出所修復的木造故事屋，聽一段濁水溪畔詔安客庄歷史。',
      walk: '市區 0 分鐘',
      hours: '建議 09:00–17:00',
      lat: 23.7717,
      lng: 120.4139
    },
    {
      id: 'erlun-laihui',
      kind: 'quest',
      symbol: '！',
      name: '來惠社區（詔安客庄聚落）',
      desc: '保存詔安客家七欠武術與三合院生活痕跡的寧靜村莊。',
      walk: '單車約 10 分鐘',
      hours: '全天開放',
      lat: 23.7779,
      lng: 120.3982
    },
    {
      id: 'erlun-farmers',
      kind: 'shop',
      civicTag: true,
      symbol: '？',
      name: '二崙鄉農會（瓜果鮮享）',
      civicName: '二崙鄉農會（合作兌換 SPOT）',
      desc: '濁水溪沙洲種出超清甜西瓜與洋香瓜，憑券兌換瓜果鮮享禮。',
      walk: '步行約 4 分鐘',
      hours: '建議 08:30–17:00',
      lat: 23.7734,
      lng: 120.4120
    }
  ],

  lunbei: [
    {
      id: 'lunbei-zhaoan',
      kind: 'quest',
      symbol: '！',
      name: '詔安客家文化館',
      desc: '認識台灣罕見的「詔安客」方言、開口獅與民俗建築美學。',
      walk: '園區漫步',
      hours: '建議 09:00–17:00',
      lat: 23.7606,
      lng: 120.3547
    },
    {
      id: 'lunbei-dairy',
      kind: 'shop',
      civicTag: true,
      symbol: '？',
      name: '千巧谷牛樂園牧場',
      civicName: '千巧谷牛樂園（合作 SPOT）',
      desc: '台灣好行 Y02 直達！看乳牛、吃鮮乳饅頭與鮮奶酪超療癒。',
      walk: '好行直達站',
      hours: '建議 09:00–19:00',
      lat: 23.7607,
      lng: 120.3661
    },
    {
      id: 'lunbei-paper',
      kind: 'quest',
      symbol: '！',
      name: '悠紙生活館',
      desc: '用瓦楞紙打造的親子創意城堡，大人小孩都玩得開心的觀光工廠。',
      walk: '車程約 5 分鐘',
      hours: '建議 09:00–17:00',
      lat: 23.7576,
      lng: 120.3621
    }
  ],

  mailiao: [
    {
      id: 'mailiao-gongfan',
      kind: 'quest',
      symbol: '！',
      name: '麥寮拱範宮',
      desc: '國定古蹟媽祖廟，殿內精湛傳統木雕與交趾陶工藝值得細看。',
      walk: '市區 0 分鐘',
      hours: '建議 05:30–21:00',
      lat: 23.7483,
      lng: 120.2546
    },
    {
      id: 'mailiao-park',
      kind: 'quest',
      symbol: '！',
      name: '麥寮社教園區・生活美學',
      desc: '清水模圖書館與公園綠地，海口風吹來時的靜謐閱讀空間。',
      walk: '步行約 6 分鐘',
      hours: '建議 09:00–17:30',
      lat: 23.7466,
      lng: 120.2509
    },
    {
      id: 'mailiao-farmers',
      kind: 'shop',
      civicTag: true,
      symbol: '？',
      name: '麥寮鄉農會（美生菜／農產）',
      civicName: '麥寮鄉農會（合作兌換 SPOT）',
      desc: '麥寮外銷日本著名的清脆美生菜與優質小麥產地！',
      walk: '步行約 4 分鐘',
      hours: '建議 08:30–17:00',
      lat: 23.7487,
      lng: 120.2582
    }
  ],

  dongshi: [
    {
      id: 'dongshi-temple',
      kind: 'quest',
      symbol: '！',
      name: '東勢賜安宮',
      desc: '東勢鄉信仰中心，旁邊聚落保留農村田埂與淳樸人情。',
      walk: '市區 0 分鐘',
      hours: '建議 06:00–20:00',
      lat: 23.6754,
      lng: 120.2541
    },
    {
      id: 'dongshi-carrot',
      kind: 'quest',
      symbol: '！',
      name: '東勢胡蘿蔔黃金產區',
      desc: '台灣最大胡蘿蔔產區之一，冬季拔蘿蔔體驗是親子最愛！',
      walk: '田埂探索',
      hours: '建議 09:00–17:00',
      lat: 23.6795,
      lng: 120.2612
    },
    {
      id: 'dongshi-farmers',
      kind: 'shop',
      civicTag: true,
      symbol: '？',
      name: '東勢鄉農會（胡蘿蔔汁）',
      civicName: '東勢鄉農會（合作兌換 SPOT）',
      desc: '現榨清甜胡蘿蔔汁，沒有草腥味、喝過都驚豔！',
      walk: '步行約 3 分鐘',
      hours: '建議 08:30–17:00',
      lat: 23.6758,
      lng: 120.2538
    }
  ],

  baozhong: [
    {
      id: 'baozhong-five',
      kind: 'quest',
      symbol: '！',
      name: '馬鳴山鎮安宮五年千歲公園',
      desc: '全台規模最大的寺廟主題奇岩迷宮公園，走一圈像在爬高山尋寶！',
      walk: '園區探索',
      hours: '建議 08:00–17:00',
      lat: 23.7042,
      lng: 120.2891
    },
    {
      id: 'baozhong-drum',
      kind: 'quest',
      symbol: '！',
      name: '褒忠花鼓文化村',
      desc: '全台著名的「褒忠花鼓陣」發源聚落，節慶敲起花鼓熱鬧滾滾。',
      walk: '車程約 6 分鐘',
      hours: '全天開放',
      lat: 23.6942,
      lng: 120.3119
    },
    {
      id: 'baozhong-shop',
      kind: 'shop',
      civicTag: true,
      symbol: '？',
      name: '褒忠黑麻油／伴手禮小舖',
      civicName: '褒忠黑麻油小舖（合作 SPOT）',
      desc: '完成花鼓連擊挑戰，兌換褒忠黑麻油與特色紀念禮。',
      walk: '市區探索',
      hours: '建議 09:00–18:00',
      lat: 23.6931,
      lng: 120.3105
    }
  ],

  taixi: [
    {
      id: 'taixi-hall',
      kind: 'quest',
      symbol: '！',
      name: '臺西海口生活館',
      desc: '認識海口潮間帶生態、牡蠣養殖文化與欣賞海堤夕照的起點。',
      walk: '海堤旁 0 分鐘',
      hours: '建議 09:00–17:30',
      lat: 23.7024,
      lng: 120.1895
    },
    {
      id: 'taixi-anxi',
      kind: 'quest',
      symbol: '！',
      name: '五條港安西府',
      desc: '張李莫千歲祖廟，海口重要信仰中心，廟埕宏偉莊嚴。',
      walk: '車程約 5 分鐘',
      hours: '建議 05:30–21:00',
      lat: 23.7192,
      lng: 120.1976
    },
    {
      id: 'taixi-oyster',
      kind: 'shop',
      civicTag: true,
      symbol: '？',
      name: '臺西海口鮮蚵・文蛤小舖',
      civicName: '臺西海口小舖（合作 SPOT）',
      desc: '體驗潮間帶摸文蛤後，把鮮甜肥美的臺西文蛤／牡蠣好禮帶回家。',
      walk: '生活館周邊',
      hours: '建議 10:00–18:00',
      lat: 23.7031,
      lng: 120.1956
    }
  ],

  yuanchang: [
    {
      id: 'yuanchang-temple',
      kind: 'quest',
      symbol: '！',
      name: '元長鰲峯宮・老街',
      desc: '元長核心信仰聚落，周邊聚集百年農村街景與花生特色小店。',
      walk: '市區 0 分鐘',
      hours: '建議 06:00–20:00',
      lat: 23.6494,
      lng: 120.3127
    },
    {
      id: 'yuanchang-kexiu',
      kind: 'quest',
      symbol: '！',
      name: '客厝社區・農田風光',
      desc: '寬闊的落花生與稻作田野，黃昏騎車吹風十分愜意。',
      walk: '車程約 7 分鐘',
      hours: '全天開放',
      lat: 23.6352,
      lng: 120.3268
    },
    {
      id: 'yuanchang-cookie',
      kind: 'shop',
      civicTag: true,
      symbol: '？',
      name: '元長黑金剛花生工坊（合作小舖）',
      civicName: '元長黑金剛花生工坊（合作 SPOT）',
      desc: '全台落花生最大產地，嚴選紫黑色黑金剛落花生與古早味花生糖！',
      walk: '步行約 3 分鐘',
      hours: '建議 08:30–18:00',
      lat: 23.6487,
      lng: 120.3138
    }
  ],

  sihu: [
    {
      id: 'sihu-haiqing',
      kind: 'quest',
      symbol: '！',
      name: '三條崙海清宮',
      desc: '全台包公祖廟，緊鄰三條崙海水浴場與黑森林單車道。',
      walk: '海口核心',
      hours: '建議 05:30–21:00',
      lat: 23.6584,
      lng: 120.1563
    },
    {
      id: 'sihu-boliao',
      kind: 'quest',
      symbol: '！',
      name: '箔子寮喔熊藝術村（彩繪村）',
      desc: '3D 彩繪融入海口漁村巷弄，超適合帶家人一起拍互動照！',
      walk: '車程約 6 分鐘',
      hours: '全天開放',
      lat: 23.6214,
      lng: 120.1544
    },
    {
      id: 'sihu-farmers',
      kind: 'shop',
      civicTag: true,
      symbol: '？',
      name: '四湖鄉農會（黑蒜／花生醬）',
      civicName: '四湖鄉農會（合作兌換 SPOT）',
      desc: '發酵熟成黑蒜與香濃花生醬，是四湖海風吹拂下的好味道。',
      walk: '市區探索',
      hours: '建議 08:30–17:00',
      lat: 23.6377,
      lng: 120.2257
    }
  ],

  kouhu: [
    {
      id: 'kouhu-chenglong',
      kind: 'quest',
      symbol: '！',
      name: '成龍濕地（國際環境藝術）',
      desc: '地層下陷農田蛻變成候鳥濕地與地景藝術天堂，黃昏倒影絕美！',
      walk: '濕地棧道',
      hours: '全天開放（建議 16:30 看夕陽）',
      lat: 23.5621,
      lng: 120.1748
    },
    {
      id: 'kouhu-center',
      kind: 'transit',
      symbol: '站',
      name: '口湖遊客中心（宜梧滯洪池）',
      desc: '海線最美環湖單車與休旅中繼站，可借單車、看展覽與補給飲水。',
      walk: '起點 0 分鐘',
      hours: '09:00–17:00',
      lat: 23.5535,
      lng: 120.1931
    },
    {
      id: 'kouhu-mullet',
      kind: 'shop',
      civicTag: true,
      symbol: '？',
      name: '口湖烏魚子／漁村合作小舖',
      civicName: '口湖烏魚子小舖（合作 SPOT）',
      desc: '冬天晒金黃烏魚子的海口風景，完成水鳥對焦任務可兌換漁村小禮！',
      walk: '遊客中心／漁港旁',
      hours: '建議 09:30–17:30',
      lat: 23.5889,
      lng: 120.1496
    }
  ],

  shuilin: [
    {
      id: 'shuilin-yansiqi',
      kind: 'quest',
      symbol: '！',
      name: '顏思齊故事館（開台第一庄）',
      desc: '走進水林大槺榔「開台第一庄」，認識四百年前台灣開墾起點與七角井！',
      walk: '水北村核心',
      hours: '建議 09:00–17:00',
      lat: 23.5726,
      lng: 120.2463
    },
    {
      id: 'shuilin-bat',
      kind: 'quest',
      symbol: '！',
      name: '黃金蝙蝠生態館',
      desc: '全台首座以黃金蝙蝠為主題的生態館，夏天有機會看到金黃色小蝙蝠！',
      walk: '誠正國小旁',
      hours: '建議 09:00–16:30（週一二休）',
      lat: 23.5621,
      lng: 120.2286
    },
    {
      id: 'shuilin-fanshu',
      kind: 'quest',
      symbol: '！',
      name: '蕃薯寮媽（順天宮）',
      desc: '水林蕃薯厝百年信仰中心，也是「台灣番薯原鄉」最具代表性的村莊地標。',
      walk: '蕃薯厝村',
      hours: '建議 06:00–20:30',
      lat: 23.5698,
      lng: 120.2078
    },
    {
      id: 'shuilin-sweetpotato',
      kind: 'shop',
      civicTag: true,
      symbol: '？',
      name: '水林 57 號黃金番薯／地瓜酥小舖',
      civicName: '水林番薯小舖（合作 SPOT）',
      desc: '阿嬤家的海線村莊慢旅必吃！現烤台農 57 號地瓜鬆軟香甜，還可帶走地瓜酥。',
      walk: '水林市區／村口',
      hours: '建議 09:00–18:00',
      lat: 23.5734,
      lng: 120.2452
    }
  ]
};
