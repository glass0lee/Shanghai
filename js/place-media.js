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
  /* 배·순찰차·비행기·성 선 그림은 media/coloring/에 있고, 아이용 카드의 ‘그림 크게 보기’(js/shops.js의 kidArt)로 열어요. */
};
