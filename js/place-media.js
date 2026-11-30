/* 장소별 아이콘 · 사진 · 한국어 음성 · 색칠 도안
   파일을 바꾸는 방법은 README.md의 "장소별 자료 교체"를 보세요.

   status 값
   - "test"   : 임시 자료. 사진에는 '임시 테스트 그림', 색칠 도안에는 '테스트 색칠 도안'이라고 표시해요.
   - "sample" : 기계 합성 샘플 음성. 화면에 '샘플 음성'이라고 표시해요.
   - "final"  : 정식 자료. 사진은 caption(장소명)과 credit(출처·저작자)을 함께 보여줘요.

   coloring.size    : 색칠판 크기 [가로, 세로]. 도안의 가로세로 비율에 맞춰요.
   coloring.regions : 이름으로 고르는 색칠 영역(키보드·화면 낭독용). x·y는 색칠판 위 그 영역 안의 한 점이에요. */

/* 지도 아이콘 그림. byId는 일정 ID별, byKind는 종류별(끼니·호텔·비행기·공항) 공통 그림이에요.
   여기에 없는 곳은 기본 아이콘으로 그려요. */
const iconFiles = {
  byId: {
    maglev: "media/icons/maglev-icon.webp",
    pearl: "media/icons/pearl-tower-icon.webp",
    tower: "media/icons/duoyun-books-icon.webp",
    bund: "media/icons/bund-view-icon.webp",
    garden: "media/icons/garden-pavilion-icon.webp",
    boat: "media/icons/water-town-boat-icon.webp",
    zooland: "media/icons/zootopia-patrol-car-icon.webp"
  },
  byKind: {
    meal: "media/icons/meal-icon.webp",
    hotel: "media/icons/hotel-icon.webp",
    plane: "media/icons/airliner-icon.webp",
    airport: "media/icons/airliner-icon.webp"
  }
};

const placeMedia = {
  maglev: {
    title: "자기부상열차",
    word: "기차",
    photos: [
      { src: "media/places/maglev/photo-1.svg", status: "test", caption: "테스트 그림 1", credit: "" },
      { src: "media/places/maglev/photo-2.svg", status: "test", caption: "테스트 그림 2", credit: "" },
      { src: "media/places/maglev/photo-3.svg", status: "test", caption: "테스트 그림 3", credit: "" }
    ],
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
  },
  boat: {
    title: "주가각 나룻배",
    word: "배",
    coloring: {
      src: "media/places/boat/water-town-boat-coloring.png", status: "final", size: [800, 800],
      hint: "색을 고르고 나룻배를 눌러 보세요.",
      regions: [
        { name: "지붕", x: 456, y: 306 }, { name: "배 몸통", x: 414, y: 503 }, { name: "뱃머리", x: 137, y: 472 }, { name: "노", x: 687, y: 503 }
      ]
    }
  },
  zooland: {
    title: "주토피아 순찰차",
    word: "순찰차",
    coloring: {
      src: "media/places/zooland/zootopia-patrol-car-coloring.png", status: "final", size: [800, 800],
      hint: "색을 고르고 순찰차를 눌러 보세요.",
      regions: [
        { name: "왼쪽 경광등", x: 358, y: 194 }, { name: "가운데 경광등", x: 420, y: 195 }, { name: "오른쪽 경광등", x: 484, y: 195 },
        { name: "앞 유리", x: 286, y: 315 }, { name: "차 몸통", x: 269, y: 414 }
      ]
    }
  },
  flyhome: {
    title: "집에 가는 비행기",
    word: "비행기",
    coloring: {
      src: "media/places/flyhome/airliner-coloring.png", status: "final", size: [800, 800],
      hint: "색을 고르고 비행기를 눌러 보세요.",
      regions: [
        { name: "비행기 몸통", x: 373, y: 369 }, { name: "꼬리 날개", x: 580, y: 257 }, { name: "앞 날개", x: 538, y: 476 },
        { name: "뒤 날개", x: 174, y: 319 }, { name: "코", x: 149, y: 511 }, { name: "엔진", x: 501, y: 551 }
      ]
    }
  }
};
