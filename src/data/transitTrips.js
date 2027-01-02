// Times are departures from the official timetable (taiwanbus.tw), checked on SCHEDULE_CHECKED.
// The official source gives no travel times, so arrivals are never shown.
export const SCHEDULE_CHECKED = '2027 年 1 月 2 日';
export const OFFICIAL_BUS_URL = 'https://www.taiwanbus.tw/eBUSPage/';

export const NO_CAR_TRIPS = [
  {
    id: 'gukeng',
    title: '斗六古坑',
    intro: '搭台灣好行 Y01，走綠色隧道，再上華山喝咖啡。',
    townIds: ['douliu', 'gukeng'],
    days: {
      weekday: {
        steps: [
          { time: '09:00', bus: 'Y01', text: '斗六火車站上車，到綠色隧道或永光故事屋散步' },
          { time: '11:00', bus: 'Y01', text: '這是斗六的發車時間；在綠色隧道等這班車，前往華山用餐' },
          { time: '15:00', bus: 'Y01', text: '華山咖啡大街上車，回斗六火車站' }
        ],
        last: { time: '17:00', bus: 'Y01', text: '華山回斗六' }
      },
      weekend: {
        steps: [
          { time: '09:00', bus: 'Y01', text: '斗六火車站上車，到綠色隧道或永光故事屋散步' },
          { time: '11:00', bus: 'Y01', text: '這是斗六的發車時間；在綠色隧道等這班車，前往華山用餐' },
          { time: '15:00', bus: 'Y01', text: '華山咖啡大街上車，回斗六火車站' }
        ],
        last: { time: '19:00', bus: 'Y01', text: '華山回斗六' }
      }
    }
  },
  {
    id: 'beigang',
    title: '虎尾北港',
    intro: '高鐵雲林站出發，先拜訪北港朝天宮，再到虎尾市區看布袋戲館。',
    townIds: ['beigang', 'huwei'],
    days: {
      weekday: {
        steps: [
          { time: '09:00', bus: '301', text: '高鐵雲林站上車到北港，走訪朝天宮與老街' },
          { time: '12:30', bus: '7124', text: '北港上車（往斗六），在「虎尾」下車' },
          { time: '16:30', bus: '7112', text: '虎尾上車（往麥寮），在高鐵雲林站下車' }
        ],
        last: { time: '17:40', bus: '7118', text: '虎尾回高鐵雲林站' }
      },
      weekend: {
        steps: [
          { time: '09:00', bus: '301', text: '高鐵雲林站上車到北港，走訪朝天宮與老街' },
          { time: '12:40', bus: '7124', text: '北港上車（往斗六），在「虎尾」下車' },
          { time: '16:30', bus: '7112', text: '虎尾上車（往麥寮），在高鐵雲林站下車' }
        ],
        last: { time: '16:50', bus: '7117', text: '虎尾回高鐵雲林站' }
      }
    }
  },
  {
    id: 'xiluo',
    title: '西螺老街',
    intro: '斗六火車站出發，在西螺轉運站下車，步行逛延平老街與西螺大橋。',
    townIds: ['douliu', 'xiluo'],
    days: {
      weekday: {
        steps: [
          { time: '09:00', bus: '7132', text: '斗六火車站上車，到西螺轉運站' },
          { time: '15:30', bus: '7132', text: '西螺轉運站上車，回斗六火車站' }
        ],
        last: { time: '18:20', bus: '7133', text: '西螺回斗六' }
      },
      weekend: {
        steps: [
          { time: '09:20', bus: '7132', text: '斗六火車站上車，到西螺轉運站' },
          { time: '15:25', bus: '7132', text: '西螺轉運站上車，回斗六火車站' }
        ],
        last: { time: '17:00', bus: '7133', text: '西螺回斗六' }
      }
    }
  }
];
