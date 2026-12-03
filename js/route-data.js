/* 날짜별 세로 동선 지도 데이터
   - stops: 그날 실제로 들르는 곳(방문 순서대로). id는 trip-content.js의 일정 식별자예요.
   - via: 그 지점에 "도착하기까지" 타는 교통 일정. 발권·환승 안내는 이 교통 아이콘 안에서 열려요.
   - kind: 기본 아이콘 종류(place · hotel · meal · airport · park). 개별 그림이 생기면
           place-media.js의 icon에 파일 경로를 넣으면 그 그림으로 바뀌어요.
   - side: 지도에서 놓일 쪽(L · R). 비우면 좌우 번갈아 놓아요.
   - background: 날짜별 지도 그림(세로 이미지) 경로. 지금은 그림 준비 중이라 null이에요.
   후보 식당은 지도에 따로 찍지 않고 해당 끼니(meal) 상세 안에 들어 있어요. */
const routeMaps = [
  { background: null, stops: [
    { id: "depart", kind: "airport", label: "인천공항 T2" },
    { id: "bag", kind: "hotel", label: "호텔 · 짐 맡기기", via: ["flightout", "maglev"] },
    { id: "lunch1", kind: "meal", label: "정대광장 점심" },
    { id: "pearl", kind: "place", label: "동방명주" },
    { id: "tower", kind: "place", label: "상하이타워 52층 서점" },
    { id: "bund", kind: "place", label: "와이탄 야경", via: ["tunnel"] },
    { id: "dinner1", kind: "meal", label: "와이탄 저녁", note: "가족 계획 식당 3곳" },
    { id: "nanjing", kind: "place", label: "난징동루 보행가" },
    { id: "home1", kind: "hotel", label: "호텔 체크인" }
  ]},
  { background: null, stops: [
    { id: "breakfast2", kind: "hotel", label: "호텔 조식 · 로비" },
    { id: "garden", kind: "place", label: "과식원", via: ["gozhou"] },
    { id: "bridge", kind: "place", label: "방생교 · 북대가", via: ["boat"] },
    { id: "riverlunch", kind: "meal", label: "강변 점심" },
    { id: "tea", kind: "place", label: "강변 찻집" },
    { id: "yuyuan", kind: "place", label: "예원 · 구곡교", via: ["van2"] },
    { id: "bfc", kind: "meal", label: "BFC몰 저녁" },
    { id: "bfcview", kind: "place", label: "BFC 루프탑 야경" },
    { id: "rest2", kind: "hotel", label: "호텔 복귀", via: ["home2"] }
  ]},
  { background: null, stops: [
    { id: "prep3", kind: "hotel", label: "호텔 · 여권 챙기기" },
    { id: "gov", kind: "place", label: "임시정부 청사", via: ["sub"] },
    { id: "xintiandi", kind: "place", label: "신천지 북리" },
    { id: "tian", kind: "place", label: "티엔즈팡", via: ["walk3"] },
    { id: "hotpot", kind: "meal", label: "좌정우원 점심" },
    { id: "disney", kind: "park", label: "디즈니 정문", via: ["meet3", "van"] },
    { id: "zooland", kind: "park", label: "주토피아 핫 퍼슈트" },
    { id: "break3", kind: "park", label: "주토피아 거리" },
    { id: "familyrides", kind: "park", label: "미키 친구들·놀이기구" },
    { id: "dinner3", kind: "meal", label: "파크 저녁" },
    { id: "home3", kind: "hotel", label: "호텔 복귀", via: ["leave3", "returnvan"] }
  ]},
  { background: null, stops: [
    { id: "pack", kind: "hotel", label: "호텔 · 짐 정리" },
    { id: "walk4", kind: "place", label: "난징동루 아침 산책" },
    { id: "shop", kind: "place", label: "기념품 한 가지" },
    { id: "airport", kind: "airport", label: "푸동공항 T1", via: ["out"] },
    { id: "incheon", kind: "airport", label: "인천 도착", via: ["flyhome"] }
  ]}
];

/* 식당 후보 가운데 '실제 지점'이 아닌 지역 메뉴 참고자료. 지도의 '식당 후보 n곳'에는 세지 않고,
   끼니 상세에서 따로 '메뉴 참고'로 열어요. */
const foodGuides = { river: "강변 식당 메뉴 참고" };
const mealBranches = item => (item.foods || []).filter(k => !foodGuides[k]);
const mealGuides = item => (item.foods || []).filter(k => foodGuides[k]);

/* 교통 일정의 기본 아이콘 종류와 짧은 이름 */
const transitInfo = {
  flightout: ["plane", "KE881 비행기"],
  maglev: ["train", "자기부상열차"],
  tunnel: ["tram", "관광터널"],
  gozhou: ["car", "차량 이동"],
  boat: ["boat", "나룻배"],
  van2: ["car", "차량 이동"],
  home2: ["car", "디디로 호텔 복귀"],
  sub: ["metro", "지하철 10호선"],
  walk3: ["walk", "걸어서 이동"],
  meet3: ["meet", "밴 집합"],
  van: ["car", "디즈니행 밴"],
  leave3: ["walk", "승차 지점으로"],
  returnvan: ["car", "귀가 밴"],
  out: ["car", "체크아웃 · 공항행"],
  flyhome: ["plane", "KE888 비행기"]
};
