/* 한국어 방문 후기에서 고른 곳과, 날짜별 목록·상세에 추천을 잇는 공통 목록.
   가족의 확정 일정(53개)·지도 핀·기본 끼니는 건드리지 않아요. 추천은 '근처에서 더 가볼 곳'으로만 연결해요. */
Object.assign(placeReferences, {
  lamb_amap: ["고덕지도 · 지점과 주소", "https://ditu.amap.com/place/B0FFLFPZV5"],
  lamb_ctrip: ["씨트립 · 지점 메뉴", "https://gs.ctrip.com/html5/you/foods/fooddetail/2/84139887.html"],
  lamb_review1: ["한국어 후기 · 양꼬치와 가지 요리", "https://kr.trip.com/moments/detail/shanghai-2-126499571/"],
  lamb_review2: ["한국어 후기 · 양꼬치 맛·옥수수알꼬치·대기", "https://marujjing.tistory.com/62"]
});

/* 헌지우이첸 양꼬치: 와이탄 강변이 아니라 난징동루 보행거리의 인민광장 쪽이에요. */
food.lamb = ["헌지우이첸 양꼬치 · 난징루 제일백화점점", "很久以前羊肉串(南京路第一百货店)", "난징동루 · 제일백화점 B관 6층", [
  ["呼伦贝尔羊肉串", "후룬베이얼 양꼬치", undefined, "세트"],
  ["烤茄子", "가지구이"],
  ["烤玉米粒", "옥수수알구이"]
]];
lunchShops.lamb = { address: "上海市黄浦区南京东路830号第一百货商业中心B馆6楼", links: [placeReferences.lamb_amap, placeReferences.lamb_ctrip] };
nearbyPlaces.lamb = ["헌지우이첸 양꼬치 · 난징루 제일백화점점", "저녁 후보 · 난징동루 제일백화점 B관 6층", food.lamb[1], lunchShops.lamb.address,
  "난징동루 보행거리의 인민광장 쪽에 있는 양꼬치 집이에요. 와이탄 강변에서는 걸어서 이동해야 해요. 메뉴와 수량을 담아 점원에게 보여주세요.", "lamb_review1 lamb_review2 lamb_amap", "lamb"];
diningNotes.lamb = ["무엇을 먹을까?", "대표 메뉴는 후룬베이얼 양꼬치예요. 양꼬치와 곁들일 음식으로는 한국어 방문 후기에서 추천한 가지구이와 옥수수알구이가 있어요. 양꼬치는 한 세트 단위로 담아요. 한 세트에 꼬치가 몇 개인지와 가격은 가게에서 확인하세요.",
  "lamb_ctrip lamb_review1 lamb_review2", "한국어 방문 후기에서 고른 곳이에요. 전달받은 영상 다섯 편에서는 이 지점 방문을 확인하지 못했어요."];

/* 식당 상세에 함께 보여 줄 말(중국어 표시·듣기·복사) */
const shopPhrases = {
  lamb: [
    ["아이들 몫을 주문할 때", "아이들이 먹을 거라 고추는 빼 주세요.", "小朋友吃的，请不要放辣椒。"],
    ["자리를 기다릴 때", "저녁 6시에 도착해 140분을 기다렸다는 방문 후기가 있어요(한 방문자의 경험). 먼저 일곱 명이 한 테이블에 앉을 수 있는지, 얼마나 기다려야 하는지 물어보세요.", "我们一共七位，可以坐一桌吗？大概要等多久？"]
  ]
};

/* 날짜별 목록과 일정 상세에 연결하는 추천: 영상에서 고른 7곳 + 한국어 후기에서 고른 양꼬치 */
const extraPicks = [...videoCandidates, { id: "lamb", stops: ["dinner1", "nanjing"], scope: "food" }];
for (const id of ["dinner1", "nanjing"]) placeGuides[id].places = [...(placeGuides[id].places || []), "lamb"];
const pickAct = id => food[id] ? "food" : "near";
const picksForStop = stopId => extraPicks.filter(p => p.stops.includes(stopId));
/* 홈 검색에서 쓰는 추가 별칭 */
const searchAliases = { ytGrand: ["상하이 그랜드마더", "그랜드마더", "Shanghai Grandmother"], lamb: ["양꼬치", "헌지우이첸", "헌지우이치엔", "옛날옛적에", "很久以前羊肉串"] };
