/* 여행 영상에서 고른 선택지. 일정과 지도 핀은 별도로 관리한다. */
Object.assign(placeReferences, {
  "video_kMeal": [
    "곽범 · 추천 조합 19:11",
    "https://www.youtube.com/watch?v=Yk3D_6-FMOY&t=1151s"
  ],
  "video_kPancake": [
    "곽범 · 산둥 전병 06:07",
    "https://www.youtube.com/watch?v=Yk3D_6-FMOY&t=367s"
  ],
  "video_hCrab": [
    "할명수 · 가장 좋아한 게 요리 24:28",
    "https://www.youtube.com/watch?v=832-7C04crk&t=1468s"
  ],
  "video_hFish": [
    "할명수 · 강변성외 01:34",
    "https://www.youtube.com/watch?v=832-7C04crk&t=94s"
  ],
  "video_hDumpling": [
    "할명수 · 다후춘 06:12",
    "https://www.youtube.com/watch?v=832-7C04crk&t=372s"
  ],
  "video_hPancake": [
    "할명수 · 산둥 전병 17:27",
    "https://www.youtube.com/watch?v=832-7C04crk&t=1047s"
  ],
  "video_hMini": [
    "할명수 · 미니소랜드 05:17",
    "https://www.youtube.com/watch?v=HMRu6jPF5ds&t=317s"
  ],
  "video_hTea": [
    "할명수 · 쌀모찌 밀크티 05:49",
    "https://www.youtube.com/watch?v=dD3rrvITtg8&t=349s"
  ],
  "video_hCake": [
    "할명수 · 바스크 치즈케이크 16:18",
    "https://www.youtube.com/watch?v=dD3rrvITtg8&t=978s"
  ],
  "video_jtMuseum": [
    "톡파원 25시 · 푸둥미술관 44:33",
    "https://www.youtube.com/watch?v=Joz6IqHnlVw&t=2673s"
  ],
  "video_jtTea": [
    "톡파원 25시 · 구곡교와 호심정 37:06",
    "https://www.youtube.com/watch?v=Joz6IqHnlVw&t=2226s"
  ],
  "video_jtGov": [
    "톡파원 25시 · 임시정부 청사 07:32",
    "https://www.youtube.com/watch?v=Joz6IqHnlVw&t=452s"
  ],
  "video_jtTunnel": [
    "톡파원 25시 · 와이탄 관광터널 28:55",
    "https://www.youtube.com/watch?v=Joz6IqHnlVw&t=1735s"
  ],
  "video_aDumpling": [
    "고덕지도 · 지점과 주소",
    "https://ditu.amap.com/place/B0H065H5CZ"
  ],
  "video_aFish": [
    "고덕지도 · 지점과 주소",
    "https://ditu.amap.com/place/B0G0B6YDBF"
  ],
  "video_aMini": [
    "고덕지도 · 지점과 주소",
    "https://ditu.amap.com/place/B0L6OM8L06"
  ],
  "video_aTea": [
    "고덕지도 · 지점과 주소",
    "https://ditu.amap.com/place/B0I67HOYT9"
  ],
  "video_aPancake": [
    "고덕지도 · 지점과 주소",
    "https://ditu.amap.com/place/B0FFJCZH54"
  ],
  "video_aCrab": [
    "고덕지도 · 지점과 주소",
    "https://ditu.amap.com/place/B0FFHKN3M0"
  ],
  "video_lGrand": [
    "지도 · 푸저우루 지점",
    "https://m.map.360.cn/?new=1&pid=fda15eb2da5eb3de&src=pc_shenbian"
  ],
  "video_museum": [
    "푸둥미술관 · 관람 안내",
    "https://www.museumofartpd.org.cn/visit"
  ],
  "video_teaSource": [
    "상하이시 관광 안내 · 쌀모찌 밀크티",
    "https://www.meet-in-shanghai.net/cn/guide/on-the-first-day-of-work-treat-yourself-to-a-dessert-246740/"
  ],
  "video_cMenu": [
    "씨트립 · 와이탄점 메뉴",
    "https://you.ctrip.com/food/shanghai2/16005823.html"
  ]
});

const videoCandidates = [
  {
    "id": "ytGrand",
    "stops": [
      "dinner1"
    ],
    "scope": "food"
  },
  {
    "id": "ytFish",
    "stops": [
      "nanjing"
    ],
    "scope": "food"
  },
  {
    "id": "ytDumpling",
    "stops": [
      "nanjing",
      "walk4"
    ],
    "scope": "food"
  },
  {
    "id": "ytPancake",
    "stops": [
      "walk4"
    ],
    "scope": "food"
  },
  {
    "id": "ytMini",
    "stops": [
      "nanjing"
    ],
    "scope": "places"
  },
  {
    "id": "ytAhma",
    "stops": [
      "xintiandi"
    ],
    "scope": "food"
  },
  {
    "id": "ytMuseum",
    "stops": [
      "pearl"
    ],
    "scope": "places"
  }
];

Object.assign(nearbyPlaces, {
  "ytGrand": [
    "상하이 라오라오 가정식",
    "와이탄 저녁 후보 · 푸저우루",
    "上海姥姥家常饭馆(福州路店)",
    "上海市黄浦区福州路70号",
    "곽범이 고른 조합은 훙사오러우(红烧肉), 흰밥(米饭), 청경채, 마파두부(麻婆豆腐)예요. 가족끼리 돼지고기조림과 밥을 나누고, 마파두부는 매운맛을 좋아하는 어른이 맛보기 좋아요.",
    "video_kMeal video_lGrand"
  ],
  "ytFish": [
    "강변성외 세마오광장점",
    "난징동루 · 생선요리",
    "江边城外烤全鱼(上海世茂店)",
    "上海市黄浦区南京东路789号上海世茂广场L4层L410",
    "박명수가 먹은 카오위(烤鱼)는 생선을 뜨거운 판에 담아 내는 요리예요. 영상에서는 마라와 마늘 두 맛을 골랐어요. 아이와 나눌 때는 마늘 쪽에도 고추가 들어가는지 먼저 물어보세요.",
    "video_hFish video_aFish"
  ],
  "ytDumpling": [
    "다후춘(대호춘)",
    "난징동루 주변 · 성젠",
    "大壶春(福州路文化街店)",
    "上海市黄浦区浙江中路136号",
    "밑은 바삭하고 윗부분은 부드러운 성젠(生煎)을 맛본 집이에요. 박명수는 돼지고기와 새우가 든 만두가 덜 달아 좋다고 했어요. 다른 지점인 쓰촨중루 136호와 헷갈리기 쉬워요.",
    "video_hDumpling video_aDumpling"
  ],
  "ytPancake": [
    "산둥 잡곡전병",
    "난징동루 주변 · 아침 포장",
    "山东杂粮煎饼(德仁里店)",
    "上海市黄浦区广西北路430号",
    "얇게 부친 전병(杂粮煎饼)에 속재료를 넣고 접어 줘요. 곽범과 박명수가 모두 들렀어요. 매운 양념을 빼고 싶으면 不要辣라고 보여주세요. 귀국일에는 호텔 출발 전 여유가 있을 때만 포장해요.",
    "video_kPancake video_hPancake video_aPancake"
  ],
  "ytMini": [
    "미니소랜드 난징동루점",
    "난징동루 · 주토피아 기념품",
    "名创优品IP乐园(全球壹号店)",
    "上海市黄浦区南京东路479号",
    "박명수가 주토피아 랜덤 상자를 골라 열어 본 곳이에요. 상자를 열기 전에는 어떤 캐릭터가 들었는지 몰라요. 주디와 닉을 좋아한다면 난징동루 산책길에 들러 보세요. 판매 상품은 방문일에 달라질 수 있어요.",
    "video_hMini video_aMini"
  ],
  "ytAhma": [
    "아마수작 신천지점",
    "신천지 · 쌀모찌 밀크티",
    "阿嬷手作·珍藏(上海新天地店)",
    "上海市黄浦区兴业路123弄6号1楼",
    "쌀떡이 들어간 밀크티(打·米麻薯)예요. 박명수가 시음한 뒤 마지막에도 다시 꼽았어요. 묵직한 홍차와 우유 맛이라 차지의 자스민 밀크티와는 또 다른 맛이에요. 영상은 제품 시음이고, 신천지점은 우리 산책길에서 살 수 있는 지점이에요.",
    "video_hTea video_teaSource video_aTea"
  ],
  "ytMuseum": [
    "푸둥미술관",
    "루자주이 · 동방명주 사진",
    "浦东美术馆",
    "上海市浦东新区滨江大道2777号",
    "톡파원은 미술관 옥상에서 동방명주를 가까이 담았어요. 둬윈서점 예약 전후로 여유가 있을 때의 사진 명소예요. 옥상 이용과 관람권은 당일 미술관 안내를 확인하세요.",
    "video_jtMuseum video_museum"
  ]
});

for (const candidate of videoCandidates) {
  for (const id of candidate.stops) {
    const guide = placeGuides[id];
    guide.places = [...(guide.places || []), candidate.id];
  }
}

const videoNotes = {
  "crab": [
    "박명수는 세 가지 게 요리 중 트러플 게살밥을 가장 좋아했어요. 메뉴에서 蟹白虎黑松露蟹粉捞饭을 찾아보세요. 게살국수와 마오타이주로 조리한 게도 먹었어요. 영상 설명은 광둥루 51호 1층 103–104, 고덕지도는 같은 이름의 와이탄점을 59호로 표시해요. 길을 찾을 때는 장소명을 먼저 복사하세요.",
    "video_hCrab video_aCrab video_cMenu"
  ],
  "yuyuan": [
    "구곡교를 건너며 다리가 몇 번 꺾이는지 아이들과 세어 보세요. 방송에 나온 호심정은 연못 한가운데 있는 찻집이에요. 예원 상가를 걷는 길에 두 곳을 함께 볼 수 있어요.",
    "video_jtTea"
  ],
  "tunnel": [
    "강 아래를 지나는 객차에서 창밖으로 색색의 조명이 보여요. 아이들과 타기 전에 영상으로 안쪽 분위기를 볼 수 있어요.",
    "video_jtTunnel"
  ],
  "gov": [
    "방문 전 가족과 함께 볼 짧은 영상이에요. 톡파원이 골목 안의 청사를 소개해요.",
    "video_jtGov"
  ],
  "shop": [
    "홀리랜드(好利来) 제품을 만나면 오리지널 바스크 치즈케이크를 찾아보세요. 박명수는 말차와 오리지널을 비교해 오리지널을 골랐어요. 난징동루 식품점 입점이나 당일 재고는 확인되지 않았어요.",
    "video_hCake"
  ]
};
