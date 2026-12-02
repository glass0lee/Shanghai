/* 장소별 아이콘 · 사진 · 한국어 음성 · 색칠 도안
   파일을 바꾸는 방법은 README.md의 "장소별 자료 교체"를 보세요.

   status 값
   - "test"   : 임시 자료. 사진에는 '임시 테스트 그림', 색칠 도안에는 '테스트 색칠 도안'이라고 표시해요.
   - "sample" : 기계 합성 샘플 음성. 화면에 '샘플 음성'이라고 표시해요.
   - "final"  : 정식 자료. 사진은 caption(장소명)과 credit(출처·저작자)을 함께 보여줘요.

   coloring.size    : 색칠판 크기 [가로, 세로]. 도안의 가로세로 비율에 맞춰요.
   coloring.regions : 이름으로 고르는 색칠 영역(키보드·화면 낭독용). x·y는 색칠판 위 그 영역 안의 한 점이에요. */

/* 지도 아이콘 그림(144px WebP, 흰 바탕 칸에 비율 그대로). 아이콘만 등록한 장소는 아이용에서 준비 안내가 나와요.
   byId는 일정 ID별, byKind는 종류별(끼니·호텔·비행기·공항) 공통 그림이에요.
   여기에 없는 곳은 기본 아이콘으로 그려요. */
const iconFiles = {
  byId: {
    maglev: "media/icons/maglev-icon.webp",
    pearl: "media/icons/pearl-tower-icon.webp",
    tower: "media/icons/duoyun-books-icon.webp",
    bund: "media/icons/bund-view-icon.webp",
    garden: "media/icons/garden-pavilion-icon.webp",
    bridge: "media/icons/fangsheng-bridge-icon.webp",
    yuyuan: "media/icons/huxinting-icon.webp",
    gov: "media/icons/provisional-gov-icon.webp",
    xintiandi: "media/icons/shikumen-icon.webp",
    nanjing: "media/icons/nanjing-road-icon.webp",
    walk4: "media/icons/nanjing-road-icon.webp",
    boat: "media/icons/water-town-boat-icon.webp",
    zooland: "media/icons/zootopia-patrol-car-icon.webp",
    disney: "media/icons/disneyland-castle-icon.webp",      // 정문 도착(핫 퍼슈트는 순찰차 그대로)
    hotpot: "media/icons/food-hotpot.webp",                 // 3일차 좌정우원(식당이 정해진 끼니)
    airport: "media/icons/pudong-airport-icon.webp"         // 4일차 푸동공항만(인천 출발·도착은 비행기 그림)
  },
  byKind: {
    /* 끼니(meal) 핀은 ‘어디서 먹을까’를 뜻하는 중립 식사 기호(기본 아이콘)를 써요. 지점별 그림은 js/shops.js의 shopIconFiles에 있어요. */
    hotel: "media/icons/hotel-icon.webp",
    plane: "media/icons/airliner-icon.webp",
    airport: "media/icons/airliner-icon.webp"
  }
};

const placeMedia = {
  maglev: {
    title: "자기부상열차",
    /* 사진은 js/photos.js의 placePhotos.maglev(실제 사진 4장)를 써요 */
    words: { ko: "기차", en: "train", zh: "火车" },
    audio: {
      src: "media/places/maglev/story-ko.mp3",
      status: "sample",
      text: "자기부상열차는 바퀴 없이 떠서 달리는 기차예요. 공항에서 롱양루역까지 8분 만에 가요."
    },
    coloring: {
      src: "media/places/maglev/maglev-coloring.png", status: "final", size: [800, 800],
      hint: "색을 고르고 기차를 눌러 보세요.",
      regions: [
        { name: "앞 유리", x: 265, y: 352 }, { name: "옆 창문", x: 451, y: 369 }, { name: "객실 창문", x: 584, y: 350 },
        { name: "기차 몸통", x: 414, y: 257 }, { name: "앞머리", x: 207, y: 534 }, { name: "문", x: 532, y: 414 }
      ]
    }
  }
};
/* 아이용 색칠판(도안 키 → 파일·크기·칠할 곳). 기차는 위 placeMedia.maglev.coloring을 같은 형식으로 써요.
   칠할 곳의 x·y는 원본 PNG 좌표이고, 그 점에서 앱의 floodFill이 채우는 영역을 그림으로 확인해 골랐어요(2026-12-03). */
const colorBoards = {
  maglev: { ...placeMedia.maglev.coloring, label: "기차 색칠하기" },
  boatLine: { src: "media/coloring/water-town-boat-coloring.png", status: "final", size: [1000, 1000], label: "나룻배 색칠하기", hint: "색을 고르고 배를 눌러 보세요.",
    regions: [{ name: "지붕", x: 625, y: 375 }, { name: "배 몸통", x: 500, y: 625 }, { name: "왼쪽 창", x: 375, y: 475 }, { name: "가운데 창", x: 525, y: 475 }, { name: "오른쪽 창", x: 650, y: 475 }, { name: "노의 끝", x: 869, y: 631 }] },
  patrolLine: { src: "media/coloring/zootopia-patrol-car-coloring.png", status: "final", size: [1000, 1000], label: "순찰차 색칠하기", hint: "색을 고르고 순찰차를 눌러 보세요.",
    regions: [{ name: "앞덮개", x: 412, y: 512 }, { name: "앞 유리", x: 337, y: 400 }, { name: "앞문", x: 725, y: 650 }, { name: "뒷문", x: 760, y: 540 }, { name: "경광등", x: 475, y: 244 }, { name: "전조등", x: 419, y: 594 }] },
  castleLine: { src: "media/coloring/disneyland-castle-coloring.png", status: "final", size: [900, 900], label: "성 색칠하기", hint: "색을 고르고 성을 눌러 보세요.",
    regions: [{ name: "성문", x: 450, y: 740 }, { name: "입구 계단", x: 450, y: 793 }, { name: "왼쪽 탑 지붕", x: 315, y: 405 }, { name: "오른쪽 탑 지붕", x: 681, y: 416 }, { name: "왼쪽 나무", x: 112, y: 686 }, { name: "오른쪽 나무", x: 787, y: 675 }] },
  airlinerLine: { src: "media/coloring/airliner-coloring.png", status: "final", size: [1000, 1000], label: "비행기 색칠하기", hint: "색을 고르고 비행기를 눌러 보세요.",
    regions: [{ name: "몸통", x: 500, y: 475 }, { name: "뒤쪽 날개", x: 225, y: 425 }, { name: "앞쪽 날개", x: 687, y: 612 }, { name: "꼬리날개", x: 725, y: 325 }, { name: "앞머리", x: 187, y: 650 }, { name: "출입문", x: 387, y: 562 }] }
};
/* 일정 → 도안. 같은 도안을 쓰는 일정(성 2곳, 비행기 2곳)은 칠한 색도 함께 이어져요. */
const colorFor = { maglev: "maglev", boat: "boatLine", zooland: "patrolLine", disney: "castleLine", castle: "castleLine", flightout: "airlinerLine", flyhome: "airlinerLine" };
