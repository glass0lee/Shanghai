/* tools/build-v29-data.py가 만든 파일이에요. 아이콘 연결표 · 끼니별 선택 · 이동 49구간 · 책 문구 40건 · 예원 카드 11 · 예원 사진 19 · 색칠 도안 4 · 책 사진 9 */
const V29 = {
 "icons": {
  "places": [
   {
    "act": "stop",
    "id": "airport",
    "title": "푸동공항 제1터미널",
    "icon": "pudong-airport-icon"
   },
   {
    "act": "stop",
    "id": "maglev",
    "title": "자기부상열차 · 호텔 가는 길",
    "icon": "maglev-icon"
   },
   {
    "act": "hotel",
    "id": "",
    "title": "메트로폴로 진장 호텔 · 숙소",
    "icon": "hotel-icon"
   },
   {
    "act": "stop",
    "id": "lunch1",
    "title": "루자주이 · 정대광장",
    "icon": "place-retail-mall"
   },
   {
    "act": "stop",
    "id": "pearl",
    "title": "동방명주",
    "icon": "pearl-tower-icon"
   },
   {
    "act": "stop",
    "id": "tower",
    "title": "상하이타워 · 52층 서점",
    "icon": "duoyun-books-icon"
   },
   {
    "act": "stop",
    "id": "tunnel",
    "title": "와이탄 관광터널",
    "icon": "place-tunnel"
   },
   {
    "act": "stop",
    "id": "bund",
    "title": "와이탄 야경",
    "icon": "bund-view-icon"
   },
   {
    "act": "stop",
    "id": "nanjing",
    "title": "난징동루 보행가",
    "icon": "nanjing-road-icon"
   },
   {
    "act": "stop",
    "id": "gozhou",
    "title": "주가각 북쪽으로 출발",
    "icon": "svg:car"
   },
   {
    "act": "stop",
    "id": "garden",
    "title": "과식원 · 정원 산책",
    "icon": "garden-pavilion-icon"
   },
   {
    "act": "stop",
    "id": "boat",
    "title": "과식원 선착장 · 나룻배",
    "icon": "water-town-boat-icon"
   },
   {
    "act": "stop",
    "id": "bridge",
    "title": "방생교 · 북대가 옛거리",
    "icon": "fangsheng-bridge-icon"
   },
   {
    "act": "stop",
    "id": "tea",
    "title": "강변 찻집 · 수변 산책",
    "icon": "tea-pot"
   },
   {
    "act": "stop",
    "id": "van2",
    "title": "차량 합류 · 예원으로 이동",
    "icon": "svg:car"
   },
   {
    "act": "stop",
    "id": "yuyuan",
    "title": "예원 상가 · 구곡교",
    "icon": "huxinting-icon"
   },
   {
    "act": "stop",
    "id": "bfc",
    "title": "BFC몰 · 라오지탕 저녁",
    "icon": "svg:meal"
   },
   {
    "act": "stop",
    "id": "bfcview",
    "title": "BFC몰 · 루프탑과 야경",
    "icon": "place-bfc-rooftop"
   },
   {
    "act": "stop",
    "id": "sub",
    "title": "10호선 타고 청사로",
    "icon": "svg:metro"
   },
   {
    "act": "stop",
    "id": "gov",
    "title": "대한민국 임시정부 상하이 청사",
    "icon": "provisional-gov-icon"
   },
   {
    "act": "stop",
    "id": "xintiandi",
    "title": "신천지 북리 · 스쿠먼 골목",
    "icon": "shikumen-icon"
   },
   {
    "act": "stop",
    "id": "walk3",
    "title": "티엔즈팡으로 이동",
    "icon": "svg:walk"
   },
   {
    "act": "stop",
    "id": "tian",
    "title": "티엔즈팡 · 공방 거리",
    "icon": "place-art-alley"
   },
   {
    "act": "stop",
    "id": "hotpot",
    "title": "일월광중심 · 좌정우원 점심",
    "icon": "food-hotpot"
   },
   {
    "act": "stop",
    "id": "meet3",
    "title": "일월광중심 광장 · 밴 타는 곳",
    "icon": "svg:meet"
   },
   {
    "act": "stop",
    "id": "disney",
    "title": "디즈니 정문 도착 · 주토피아로",
    "icon": "disneyland-castle-icon"
   },
   {
    "act": "stop",
    "id": "zooland",
    "title": "주토피아 · 핫 퍼슈트",
    "icon": "zootopia-patrol-car-icon"
   },
   {
    "act": "stop",
    "id": "parade",
    "title": "미키의 스토리북 익스프레스",
    "icon": "event-parade"
   },
   {
    "act": "stop",
    "id": "break3",
    "title": "주토피아 거리 · 사진과 간식",
    "icon": "place-animal-city-street"
   },
   {
    "act": "stop",
    "id": "familyrides",
    "title": "주토피아 다음 · 미키 친구들 또는 놀이기구",
    "icon": "svg:park"
   },
   {
    "act": "stop",
    "id": "tree",
    "title": "미키·미니와 함께 보는 트리 점등",
    "icon": "svg:park"
   },
   {
    "act": "stop",
    "id": "caval",
    "title": "겨울 카발케이드",
    "icon": "event-parade"
   },
   {
    "act": "stop",
    "id": "castle",
    "title": "성 야간 조명 공연",
    "icon": "event-fireworks"
   },
   {
    "act": "stop",
    "id": "shop",
    "title": "난징동루 · 기념품 한 가지",
    "icon": "shopping-bag"
   }
  ],
  "restaurants": [
   {
    "act": "food",
    "id": "dim",
    "menu": "홍미창펀 · 찐 새우 하가우",
    "currentlyDedicated": true,
    "icon": "meal-icon"
   },
   {
    "act": "near",
    "id": "dimXtd",
    "menu": "홍미창펀 · 하가우",
    "currentlyDedicated": true,
    "icon": "meal-icon"
   },
   {
    "act": "near",
    "id": "haidilaoPeople",
    "menu": "훠궈 · 소고기 · 새우완자",
    "currentlyDedicated": true,
    "icon": "food-hotpot"
   },
   {
    "act": "near",
    "id": "haidilaoBund",
    "menu": "훠궈",
    "currentlyDedicated": true,
    "icon": "food-hotpot"
   },
   {
    "act": "near",
    "id": "chageeZhengda",
    "menu": "백아절현 · 자스민 밀크티",
    "currentlyDedicated": true,
    "icon": "jasmine-milk-tea"
   },
   {
    "act": "near",
    "id": "chageeDept",
    "menu": "백아절현 · 자스민 밀크티",
    "currentlyDedicated": true,
    "icon": "jasmine-milk-tea"
   },
   {
    "act": "near",
    "id": "chageeYuyuan",
    "menu": "백아절현 · 자스민 밀크티",
    "currentlyDedicated": true,
    "icon": "jasmine-milk-tea"
   },
   {
    "act": "food",
    "id": "lamb",
    "menu": "양꼬치 · 옥수수알꼬치",
    "currentlyDedicated": true,
    "icon": "food-lamb-skewers"
   },
   {
    "act": "food",
    "id": "hotpot",
    "menu": "소고기 훠궈 · 소고기 완자",
    "currentlyDedicated": true,
    "icon": "food-hotpot"
   },
   {
    "act": "food",
    "id": "yang",
    "menu": "돼지고기 성젠 · 새우 성젠",
    "currentlyDedicated": true,
    "icon": "food-shengjian"
   },
   {
    "act": "near",
    "id": "ytDumpling",
    "menu": "돼지고기 성젠 · 돼지고기·새우 성젠",
    "currentlyDedicated": true,
    "icon": "food-shengjian"
   },
   {
    "act": "food",
    "id": "crab",
    "menu": "게살국수 · 트러플 게살밥",
    "currentlyDedicated": true,
    "icon": "food-crab-noodles"
   },
   {
    "act": "food",
    "id": "fei",
    "menu": "고추 돼지고기볶음 · 양배추볶음",
    "currentlyDedicated": true,
    "icon": "food-stirfry"
   },
   {
    "act": "near",
    "id": "dashidai",
    "menu": "고기국수 · 달걀 올린 짜장면",
    "currentlyDedicated": true,
    "icon": "food-noodles"
   },
   {
    "act": "food",
    "id": "chagee",
    "menu": "백아절현 · 자스민 밀크티",
    "currentlyDedicated": true,
    "icon": "jasmine-milk-tea"
   },
   {
    "act": "near",
    "id": "dahuchunSichuan",
    "menu": "성젠 · 바닥을 구운 만두",
    "currentlyDedicated": true,
    "icon": "food-shengjian"
   },
   {
    "act": "near",
    "id": "nanxiang",
    "menu": "빨대만두 · 새우 샤오롱바오",
    "currentlyDedicated": false,
    "icon": "meal-icon"
   },
   {
    "act": "near",
    "id": "hopeKaweh",
    "menu": "게살 샤오롱바오 · 우육면",
    "currentlyDedicated": false,
    "icon": "meal-icon"
   },
   {
    "act": "near",
    "id": "books",
    "menu": "52층 서점 카페 · 음료",
    "currentlyDedicated": false,
    "icon": "duoyun-books-icon"
   },
   {
    "act": "near",
    "id": "ytPancake",
    "menu": "잡곡전병",
    "currentlyDedicated": false,
    "icon": "food-jianbing"
   },
   {
    "act": "near",
    "id": "firstTea",
    "menu": "금목서 아이스티 · 다과",
    "currentlyDedicated": false,
    "icon": "tea-pot"
   },
   {
    "act": "near",
    "id": "apoTea",
    "menu": "전통 찻집 · 차",
    "currentlyDedicated": false,
    "icon": "tea-pot"
   },
   {
    "act": "near",
    "id": "huxin",
    "menu": "전통 찻집 · 차",
    "currentlyDedicated": false,
    "icon": "tea-pot"
   },
   {
    "act": "near",
    "id": "holiZhengda",
    "menu": "수건케이크(毛巾卷)",
    "currentlyDedicated": false,
    "icon": "food-towel-cake"
   },
   {
    "act": "near",
    "id": "holiRiyue",
    "menu": "수건케이크(毛巾卷)",
    "currentlyDedicated": false,
    "icon": "food-towel-cake"
   },
   {
    "act": "near",
    "id": "lillianPeople",
    "menu": "에그타르트",
    "currentlyDedicated": false,
    "icon": "food-egg-tart"
   },
   {
    "act": "near",
    "id": "lillianRiyue",
    "menu": "에그타르트",
    "currentlyDedicated": false,
    "icon": "food-egg-tart"
   },
   {
    "act": "food",
    "id": "weishui",
    "menu": "민물새우볶음 · 뱅어달걀볶음",
    "currentlyDedicated": false,
    "icon": "food-river-shrimp"
   },
   {
    "act": "near",
    "id": "ytGrand",
    "menu": "훙사오러우 · 마파두부",
    "currentlyDedicated": false,
    "icon": "food-braised-pork"
   },
   {
    "act": "near",
    "id": "yulan",
    "menu": "메이간채 훙사오러우 · 파기름 비빔면",
    "currentlyDedicated": false,
    "icon": "food-braised-pork"
   },
   {
    "act": "near",
    "id": "ytFish",
    "menu": "카오위(생선구이)",
    "currentlyDedicated": false,
    "icon": "food-fish"
   },
   {
    "act": "food",
    "id": "pvk",
    "menu": "토마토 치즈 피자 · 어린이 세트",
    "currentlyDedicated": false,
    "icon": "food-pizza"
   },
   {
    "act": "food",
    "id": "bbq",
    "menu": "바비큐 돼지갈비 · 해적 모둠 세트",
    "currentlyDedicated": false,
    "icon": "food-ribs"
   },
   {
    "act": "near",
    "id": "shen",
    "menu": "코코넛 흑임자 떡 · 쑥팥떡",
    "currentlyDedicated": false,
    "icon": "food-sweets-box"
   },
   {
    "act": "near",
    "id": "sweets3",
    "menu": "과자 · 간식(디즈니 파크 안)",
    "currentlyDedicated": false,
    "icon": "food-sweets-box"
   },
   {
    "act": "near",
    "id": "paris",
    "menu": "빵 · 디저트",
    "currentlyDedicated": false,
    "icon": "food-sweets-box"
   },
   {
    "act": "near",
    "id": "victor",
    "menu": "카페 · 음료",
    "currentlyDedicated": false,
    "icon": "cup-cafe"
   },
   {
    "act": "near",
    "id": "ytAhma",
    "menu": "쌀모찌 밀크티",
    "currentlyDedicated": false,
    "icon": "cup-milk-tea"
   },
   {
    "act": "near",
    "id": "ahmaRaffles",
    "menu": "말차 자스민 밀크티",
    "currentlyDedicated": false,
    "icon": "cup-milk-tea"
   },
   {
    "act": "near",
    "id": "chicken",
    "menu": "백참계(삶은 닭) · 닭죽",
    "currentlyDedicated": false,
    "icon": "food-poached-chicken"
   },
   {
    "act": "food",
    "id": "laoji",
    "menu": "상하이식 생선튀김 · 술에 재운 민물게(어른용)",
    "currentlyDedicated": false,
    "icon": "food-crisp-fish"
   },
   {
    "act": "food",
    "id": "dongbei",
    "menu": "꿔바로우 · 마파두부",
    "currentlyDedicated": false,
    "icon": "food-crisp-pork"
   }
  ],
  "other": {
   "stop:dinner1": "food-lamb-skewers",
   "stop:home2": "svg:car",
   "brand:qingzhi": "gift-hand-cream",
   "feature:마트쇼핑리스트": "shopping-bag",
   "stop:breakfast2": "food-soymilk-youtiao",
   "stop:prep3": "food-soymilk-youtiao",
   "stop:pack": "food-soymilk-youtiao",
   "stop:bfc": "svg:meal",
   "stop:riverlunch": "svg:meal",
   "stop:dinner3": "svg:meal",
   "shop:zhejiangBreakfast": "food-soymilk-youtiao",
   "shop:yangRiyue": "food-shengjian",
   "shop:songhelouYuyuan": "food-noodles",
   "shop:tangBfc": "food-crisp-fish",
   "shop:hexianZj": "svg:meal",
   "shop:icnParisCroissant": "food-sweets-box",
   "shop:icnLinas": "svg:meal",
   "shop:pvgGate16": "svg:meal",
   "shop:pvgGate21": "svg:meal",
   "near:ytMuseum": "place-pudong-art-museum",
   "near:rtmart": "place-supermarket",
   "stop:bfcview": "place-bfc-rooftop",
   "near:disney": "place-lujiazui-clock",
   "near:railMuseum": "place-maglev-exhibit",
   "stop:break3": "place-animal-city-street",
   "stop:tree": "svg:park",
   "stop:familyrides": "svg:park",
   "stop:gozhou": "svg:car",
   "stop:van2": "svg:car",
   "stop:meet3": "svg:meet",
   "stop:van": "svg:car",
   "stop:returnvan": "svg:car",
   "stop:sub": "svg:metro",
   "stop:walk3": "svg:walk",
   "stop:leave3": "svg:walk",
   "near:candy": "shopping-bag",
   "near:sauce": "shopping-bag",
   "near:artShop": "shopping-bag",
   "near:tgift": "shopping-bag",
   "near:gifts3": "shopping-bag",
   "near:ytMini": "shopping-bag",
   "shoplist:": "shopping-bag",
   "near:qzZhengda": "gift-hand-cream",
   "near:qzNanjing": "gift-hand-cream",
   "near:qzYuyuan": "gift-hand-cream",
   "near:qzTian1": "gift-hand-cream",
   "near:qzTian3": "gift-hand-cream",
   "near:qzTian4": "gift-hand-cream"
  },
  "placeExtras": [
   {
    "section": "쇼핑·마트·기념품",
    "act": "shoplist",
    "id": "",
    "title": "따룬파 쇼핑리스트",
    "icon": "shopping-bag"
   },
   {
    "section": "쇼핑·마트·기념품",
    "act": "near",
    "id": "rtmart",
    "title": "따룬파 핑싱관점",
    "icon": "place-supermarket"
   },
   {
    "section": "쇼핑·마트·기념품",
    "act": "near",
    "id": "qzZhengda",
    "title": "칭즈 핸드크림 정대광장점",
    "icon": "gift-hand-cream"
   },
   {
    "section": "쇼핑·마트·기념품",
    "act": "near",
    "id": "qzNanjing",
    "title": "칭즈 핸드크림 난징동루점",
    "icon": "gift-hand-cream"
   },
   {
    "section": "쇼핑·마트·기념품",
    "act": "near",
    "id": "qzYuyuan",
    "title": "칭즈 핸드크림 예원점",
    "icon": "gift-hand-cream"
   },
   {
    "section": "쇼핑·마트·기념품",
    "act": "near",
    "id": "qzTian1",
    "title": "칭즈 핸드크림 티엔즈팡 1호점",
    "icon": "gift-hand-cream"
   },
   {
    "section": "쇼핑·마트·기념품",
    "act": "near",
    "id": "qzTian3",
    "title": "칭즈 핸드크림 티엔즈팡 3호점",
    "icon": "gift-hand-cream"
   },
   {
    "section": "쇼핑·마트·기념품",
    "act": "near",
    "id": "qzTian4",
    "title": "칭즈 핸드크림 티엔즈팡 4호점",
    "icon": "gift-hand-cream"
   },
   {
    "section": "따로 시간을 내서 갈 곳 · 전시·미술관",
    "act": "near",
    "id": "ytMuseum",
    "title": "푸둥미술관",
    "icon": "place-pudong-art-museum"
   }
  ]
 },
 "meals": {
  "groups": {
   "depart": [
    "icnParisCroissant",
    "icnLinas"
   ],
   "lunch1": [
    "fei",
    "dim"
   ],
   "dinner1": [
    "lamb",
    "yang",
    "crab",
    "dongbei",
    "ytGrand"
   ],
   "breakfast2": [
    "ytPancake",
    "zhejiangBreakfast",
    "shen"
   ],
   "prep3": [
    "zhejiangBreakfast",
    "ytPancake",
    "shen"
   ],
   "pack": [
    "zhejiangBreakfast",
    "ytPancake",
    "shen"
   ],
   "riverlunch": [
    "weishui",
    "hexianZj"
   ],
   "tea": [
    "firstTea",
    "apoTea"
   ],
   "bfc": {
    "예원": [
     "yulan",
     "songhelouYuyuan",
     "nanxiang"
    ],
    "BFC": [
     "laoji",
     "tangBfc"
    ]
   },
   "hotpot": [
    "hotpot",
    "yangRiyue"
   ],
   "dinner3": [
    "pvk",
    "bbq"
   ],
   "airport": [
    "pvgGate16",
    "pvgGate21"
   ]
  },
  "alsoShow": {
   "bridge": "riverlunch",
   "yuyuan": "bfc",
   "tian": "hotpot"
  },
  "branches": [
   {
    "id": "shen",
    "name": "선다청 난징동루 본점",
    "copyName": "沈大成(南京东路店)",
    "copyAddress": "上海市黄浦区南京东路636号",
    "menuOrCategory": "전통 간식·완탕",
    "note": "기존 ID. 외부 지도에는 07:30 개점으로 안내돼요. 07시 정각에 바로 앉아 먹는 선택에서는 뒤로 보내요.",
    "sources": [
     "https://www.meet-in-shanghai.net/cn/food/shen-dacheng-nanjing-east-road-393337/",
     "https://map.baidu.com/poi/沈大成(南京东路店)"
    ]
   },
   {
    "id": "ytPancake",
    "name": "산둥 잡곡전병",
    "copyName": "山东杂粮煎饼(德仁里店)",
    "copyAddress": "上海市黄浦区广西北路430号",
    "menuOrCategory": "杂粮煎饼 · 잡곡 지엔빙",
    "note": "기존 영상 지점. 매운 양념 빼기 不要辣. 영업·배달 가능 여부를 확인하고 포장해요.",
    "sources": [
     "existing:video_kPancake",
     "existing:video_hPancake",
     "existing:video_aPancake"
    ]
   },
   {
    "id": "zhejiangBreakfast",
    "name": "라오스다빙유탸오",
    "copyName": "老式大饼油条",
    "copyAddress": "上海市黄浦区浙江中路149号",
    "menuOrCategory": "豆浆 · 두유, 油条 · 길쭉한 튀김빵",
    "note": "가게 이름이 같은 곳이 있어서 번지로 찾아요. 소개 자료는 아침 7~9시 방문을 안내해요. 포장 후보이며 7인 좌석과 배달은 미확인.",
    "sources": [
     "https://holiplo.com/en/shanghai/p/laoshi-dabing-youtiao"
    ]
   },
   {
    "id": "hexianZj",
    "name": "허셴관 주가각점",
    "copyName": "荷鲜馆(朱家角店)",
    "copyAddress": "上海市青浦区朱家角镇北大街357号",
    "menuOrCategory": "상하이식 요리",
    "note": "웨이수이위안과 같은 북대가의 두 번째 실명 지점. 你们今天有什么不辣的菜？(오늘 맵지 않은 요리는 뭐가 있나요?) 지점별 한국어 시식기와 개별 요리 미확인.",
    "sources": [
     "https://www.trip.com/restaurant/china/shanghai/detail/restaurant-22793581/"
    ]
   },
   {
    "id": "tangBfc",
    "name": "상하이탄 BFC점",
    "copyName": "上海滩餐厅(BFC外滩金融中心店)",
    "copyAddress": "上海市黄浦区中山东二路600号BFC外滩金融中心北区N3栋五层",
    "menuOrCategory": "장쑤·저장 요리 / 上海熏鱼 · 상하이식 생선 요리",
    "note": "라오지탕은 남구, 이곳은 북구 N3동 5층. 고급 식당이므로 메뉴판 가격·7인 자리를 먼저 확인해요. 지점 메뉴 소개이며 한국어 시식기 미확인.",
    "sources": [
     "https://www.bfcsh.com/index.php?a=show&c=Store&id=21&language=zh&m=Mobile",
     "https://gs.ctrip.com/html5/you/foods/fooddetail/2/18547076.html"
    ]
   },
   {
    "id": "yangRiyue",
    "name": "양스덤플링 일월광점",
    "copyName": "小杨生煎(上海打浦桥日月光店)",
    "copyAddress": "上海市黄浦区徐家汇路618号日月光广场泰康区B2楼",
    "menuOrCategory": "生煎 · 바닥을 구운 만두",
    "note": "난징동루 훙이광장점과 다른 지점. 훠궈 대기가 길 때 같은 몰 B2로 가요. 지점별 메뉴 구성과 7인 좌석 현장 확인.",
    "sources": [
     "https://ditu.amap.com/place/B00156YL9J"
    ]
   },
   {
    "id": "nanxiang",
    "name": "남상만두점 예원",
    "copyName": "南翔馒头店(豫园店)",
    "copyAddress": "上海市黄浦区豫园路87号",
    "menuOrCategory": "小笼包 · 샤오롱바오, 灌汤包 · 큰 탕바오",
    "note": "시 목록 87호, 일부 일반 지도 85호. 구곡교 앞 상호로 검색. 기존 한국어 후기 2건의 아쉬운 평가와 책 B58의 메뉴 소개를 함께 보여줘요.",
    "sources": [
     "https://www.shanghai.gov.cn/lnshflqjzc/20250512/086d8ee9eac74ebda52e3a6fc55eb586.html",
     "https://healingeeee.tistory.com/400",
     "existing:S12"
    ]
   },
   {
    "id": "yulan",
    "name": "옥란상",
    "copyName": "玉兰厢·上海老味道",
    "copyAddress": "上海市黄浦区方浜中路265号豫园商城和丰楼3楼",
    "menuOrCategory": "梅干菜红烧肉 · 메이간채 훙사오러우, 葱油拌面 · 파기름 비빔면",
    "note": "일곱 명이 요리를 나눌 때 먼저 보기. 실제 한국어 지점 후기와 기존 주문 메뉴를 재사용.",
    "sources": [
     "https://stockddalbae.com/553"
    ]
   },
   {
    "id": "songhelouYuyuan",
    "name": "송학루면관 예원점",
    "copyName": "松鹤楼面馆(豫园店)",
    "copyAddress": "上海市黄浦区百翎路5-7号",
    "menuOrCategory": "红汤面 · 홍탕면, 白汤面 · 백탕면",
    "note": "책 B58에서 소개한 쑤저우식 국수. 예원상가 5호문 안 1~2층. 국물·고명을 고르는 식당이에요. 브랜드 공식 주소. 기존 송학루 근처 카드나 참고문이 있으면 같은 지점에 연결.",
    "sources": [
     "https://www.songhelou.net/page/contacts/index.php",
     "https://www.shanghai.gov.cn/lnshflqjzc/20250512/086d8ee9eac74ebda52e3a6fc55eb586.html"
    ]
   },
   {
    "id": "icnParisCroissant",
    "name": "파리크라상",
    "copyName": "파리크라상",
    "copyAddress": "인천공항 제2여객터미널 1층 일반지역 중앙",
    "menuOrCategory": "빵·간단한 아침",
    "note": "와이파이 수령과 같은 1층, 보안검색 전. 공항 공식 목록 24시간.",
    "sources": [
     "https://www.airport.kr/ap_ko/1006/subview.do"
    ]
   },
   {
    "id": "icnLinas",
    "name": "리나스",
    "copyName": "리나스 인천공항 T2점",
    "copyAddress": "인천공항 제2여객터미널 3층 면세지역 266번 게이트 부근",
    "menuOrCategory": "샌드위치",
    "note": "보안검색 후. 공항 공식 목록 24시간. 탑승구와 멀면 가기 전 가까운 곳부터 확인.",
    "sources": [
     "https://www.airport.kr/ap_ko/1006/subview.do"
    ]
   },
   {
    "id": "pvgGate16",
    "name": "위안란즈 · 위즈란",
    "copyName": "源兰制by玉芝兰",
    "copyAddress": "上海浦东国际机场T1国际出发16号登机口附近1B-32",
    "menuOrCategory": "공항 식사",
    "note": "16번 게이트 부근. 개별 메뉴·가격은 현장 확인. 탑승권의 실제 게이트 우선.",
    "sources": [
     "https://www.avinex.com/pudong/List/info_itemid_8248.html"
    ]
   },
   {
    "id": "pvgGate21",
    "name": "르상찬팅",
    "copyName": "日上餐厅",
    "copyAddress": "上海浦东国际机场T1国际出发21号登机口附近1B-7",
    "menuOrCategory": "공항 식사",
    "note": "21번 게이트 부근의 공항 식당 자료. 공항 목록에는 같은 점포 번호에 다른 명칭(利贞园餐厅)도 보여서 한 곳으로 세고 현장 간판·운영 확인.",
    "sources": [
     "https://www.shanghaiairport.com/pudongairport1019/info_itemid_4818.html",
     "https://www.avinex.com/pudongairport1019/list.html?dType=5"
    ]
   }
  ]
 },
 "moves": [
  {
   "day": 1,
   "fromId": "depart",
   "toId": "flightout",
   "fromTitle": "집 출발 · 인천공항",
   "toTitle": "상하이행 KE881",
   "review": "출발 절차 재사용",
   "copy": "집에서의 출발은 가족 계획을 따르고, 인천 T2에서 수령·수속·면세구역·탑승권의 게이트 순서로 가요. 라운지와 간식 팀은 같은 게이트에서 만나요."
  },
  {
   "day": 1,
   "fromId": "flightout",
   "toId": "maglev",
   "fromTitle": "상하이행 KE881",
   "toTitle": "자기부상열차 · 호텔 가는 길",
   "review": "기존 상세 재사용",
   "copy": "푸동 T1 도착 후 입국·수하물 수령을 마치고 磁浮 표지를 따라가세요. 롱양루행 발권 안내를 열어요."
  },
  {
   "day": 1,
   "fromId": "maglev",
   "toId": "bag",
   "fromTitle": "자기부상열차 · 호텔 가는 길",
   "toTitle": "호텔에 짐 맡기기",
   "review": "기존 상세 재사용",
   "copy": "龙阳路에서 지하철 2호선 시내 방면으로 갈아타고 南京东路에서 내려요. 기존 출구 사진과 호텔 주소를 열어요."
  },
  {
   "day": 1,
   "fromId": "bag",
   "toId": "lunch1",
   "fromTitle": "호텔에 짐 맡기기",
   "toTitle": "루자주이 · 정대광장",
   "review": "우선 보강",
   "copy": "호텔 정문에서 南京东路站으로 걸어가요. 地铁2号线의 다음 역이 陆家嘴인 승강장으로 가세요. 한 정거장 뒤 陆家嘴에서 내려 2号口·正大广场 표지를 따라가요. 몰 안에서는 6층 식당 입구에서 만나요. 유모차는 无障碍电梯 표지를 확인하세요."
  },
  {
   "day": 1,
   "fromId": "lunch1",
   "toId": "pearl",
   "fromTitle": "루자주이 · 정대광장",
   "toTitle": "동방명주",
   "review": "우선 보강",
   "copy": "정대광장에서 东方明珠广播电视塔를 목적지로 찍고 동방명주 쪽 보행 연결로로 가요. 전망대 줄에 합류하기 전 탑 아래 上海城市历史发展陈列馆 입구를 확인해요."
  },
  {
   "day": 1,
   "fromId": "pearl",
   "toId": "tower",
   "fromTitle": "동방명주",
   "toTitle": "상하이타워 · 52층 서점",
   "review": "우선 보강",
   "copy": "동방명주에서 上海中心大厦로 걸어가요. 도착하면 안내데스크에서 朵云书院·旗舰店의 예약 입구와 52층행 엘리베이터를 확인해요. 두 장소의 보행 입구를 따로 열 수 있게 해요."
  },
  {
   "day": 1,
   "fromId": "tower",
   "toId": "tunnel",
   "fromTitle": "상하이타워 · 52층 서점",
   "toTitle": "와이탄 관광터널",
   "review": "부분 보강",
   "copy": "서점에서 지상으로 내려와 外滩观光隧道의 푸동 입구 滨江大道2789号를 찍어요. 주소가 강 건너로 잡히면 푸동 쪽인지 다시 봐요."
  },
  {
   "day": 1,
   "fromId": "tunnel",
   "toId": "bund",
   "fromTitle": "와이탄 관광터널",
   "toTitle": "와이탄 야경",
   "review": "기존 상세 재사용",
   "copy": "터널 객차를 타고 푸시 쪽에 내려 천이광장 쪽 강변 산책로로 올라가요."
  },
  {
   "day": 1,
   "fromId": "bund",
   "toId": "dinner1",
   "fromTitle": "와이탄 야경",
   "toTitle": "저녁 · 헌지우이첸 양꼬치",
   "review": "우선 보강",
   "copy": "와이탄에서 양꼬치로 가면 난징동루 보행가를 따라 서쪽으로 가요. 검색어 很久以前羊肉串(南京路第一百货店), 南京东路830号第一百货商业中心B馆6楼. 이동 전 대기표를 확인하고, 다른 식당을 고르면 목적지도 그 지점으로 바꿔요."
  },
  {
   "day": 1,
   "fromId": "dinner1",
   "toId": "nanjing",
   "fromTitle": "저녁 · 헌지우이첸 양꼬치",
   "toTitle": "난징동루 보행가",
   "review": "부분 보강",
   "copy": "양꼬치점에서 나와 南京东路 보행가로 돌아와요. 매장별 출발점을 쓰고, 호텔이 목적지일 때는 山西南路200号를 열어요."
  },
  {
   "day": 1,
   "fromId": "nanjing",
   "toId": "home1",
   "fromTitle": "난징동루 보행가",
   "toTitle": "호텔 복귀",
   "review": "부분 보강",
   "copy": "보행가에서 山西南路로 들어가 200号 호텔 정문을 찾아요. 식당에서 바로 호텔로 가는 경우에도 같은 주소를 보여줘요."
  },
  {
   "day": 2,
   "fromId": "breakfast2",
   "toId": "gozhou",
   "fromTitle": "호텔 조식 · 로비 집합",
   "toTitle": "주가각 북쪽으로 출발",
   "review": "기존 상세 재사용",
   "copy": "아침 식사 뒤 호텔 로비에서 모여 기사와 약속한 차량에 타요. 숙소로 배달했다면 수령 장소를 호텔에 확인해요."
  },
  {
   "day": 2,
   "fromId": "gozhou",
   "toId": "garden",
   "fromTitle": "주가각 북쪽으로 출발",
   "toTitle": "과식원 · 정원 산책",
   "review": "부분 보강",
   "copy": "기사에게 주가각 북측 하차 위치를 받아요. 차에서 내린 뒤 课植园·西井街111号를 걸어서 찾아요. 차량 하차점과 정원 입구는 따로 표시해요."
  },
  {
   "day": 2,
   "fromId": "garden",
   "toId": "boat",
   "fromTitle": "과식원 · 정원 산책",
   "toTitle": "과식원 선착장 · 나룻배",
   "review": "부분 보강",
   "copy": "정원 관람을 마치면 课植园码头의 편도 표를 파는 곳으로 가요. 7명이 두 척으로 나뉘기 전 북대가 하선 후 만날 곳을 정해요."
  },
  {
   "day": 2,
   "fromId": "boat",
   "toId": "bridge",
   "fromTitle": "과식원 선착장 · 나룻배",
   "toTitle": "방생교 · 북대가 옛거리",
   "review": "부분 보강",
   "copy": "나룻배는 방생교를 지나 북대가에서 내려요. 하선 후 放生桥 북대가 쪽 강변에서 만나세요. 방생교 중간에 내려준다는 안내를 쓰지 마세요."
  },
  {
   "day": 2,
   "fromId": "bridge",
   "toId": "riverlunch",
   "fromTitle": "방생교 · 북대가 옛거리",
   "toTitle": "주가각 강변 점심",
   "review": "우선 보강",
   "copy": "방생교에서 北大街를 따라 선택한 식당으로 가요. 渭水园은 182号, 荷鲜馆은 357号예요. 유모차를 들고 다리를 건너는 것을 기본 경로로 잡지 않아요."
  },
  {
   "day": 2,
   "fromId": "riverlunch",
   "toId": "tea",
   "fromTitle": "주가각 강변 점심",
   "toTitle": "강변 찻집 · 수변 산책",
   "review": "부분 보강",
   "copy": "점심 식당에서 강남제일다루 北大街208号로 걸어가요. 아포차루를 골랐다면 东井街122号로 목적지를 바꿔요."
  },
  {
   "day": 2,
   "fromId": "tea",
   "toId": "van2",
   "fromTitle": "강변 찻집 · 수변 산책",
   "toTitle": "차량 합류 · 예원으로 이동",
   "review": "기존 상세 보완",
   "copy": "찻집 입구에 모인 뒤 기사가 문자로 알려 준 승차 지점까지 걸어요. 기사에게 중국어 도로명과 가까운 건물, 사진을 받아요."
  },
  {
   "day": 2,
   "fromId": "van2",
   "toId": "yuyuan",
   "fromTitle": "차량 합류 · 예원으로 이동",
   "toTitle": "예원 상가 · 구곡교",
   "review": "기존 상세 재사용",
   "copy": "차량 하차 후 豫园商城·九曲桥를 찾으세요. 보행상가 안의 구곡교와 실제 하차 지점을 구분해요."
  },
  {
   "day": 2,
   "fromId": "yuyuan",
   "toId": "bfc",
   "fromTitle": "예원 상가 · 구곡교",
   "toTitle": "BFC몰 · 라오지탕 저녁",
   "review": "우선 보강",
   "copy": "예원에서 먹으면 선택한 식당의 기존 주소를 열어요. BFC에서 먹으면 BFC몰(中山东二路600号)로 걸어가요. 라오지탕은 남구 4F S415, 상하이탄은 북구 N3동 5F예요."
  },
  {
   "day": 2,
   "fromId": "bfc",
   "toId": "bfcview",
   "fromTitle": "BFC몰 · 라오지탕 저녁",
   "toTitle": "BFC몰 · 루프탑과 야경",
   "review": "부분 보강",
   "copy": "예원에서 먹은 가족은 BFC로 걸어가 야경을 보거나 숙소로 바로 돌아갈 수 있어요. BFC에서 먹었다면 해당 동 안내데스크에서 오늘 이용할 수 있는 야경 장소를 확인해요."
  },
  {
   "day": 2,
   "fromId": "bfcview",
   "toId": "home2",
   "fromTitle": "BFC몰 · 루프탑과 야경",
   "toTitle": "난징동루로 이동",
   "review": "기존 상세 보완",
   "copy": "BFC에서 디디를 부르고 앱에 안내된 실제 승차 지점을 일행에게 보여줘요. 차량 두 대면 두 기사에게 호텔 주소 山西南路200号를 보내요. 예원 식사 후 BFC를 건너뛰었다면 예원 주변 차량 통행 가능 지점을 앱과 기사에게 확인하고 호텔 주소를 보내요."
  },
  {
   "day": 2,
   "fromId": "home2",
   "toId": "rest2",
   "fromTitle": "난징동루로 이동",
   "toTitle": "호텔 복귀 · 휴식",
   "review": "같은 숙소",
   "copy": "호텔 로비에서 다시 모여 객실로 올라가요."
  },
  {
   "day": 3,
   "fromId": "prep3",
   "toId": "sub",
   "fromTitle": "아침 · 실물 여권 7개 챙기기",
   "toTitle": "10호선 타고 청사로",
   "review": "기존 상세 재사용",
   "copy": "호텔에서 南京东路站으로 걸어요. 10호선에서 다음 역이 豫园인 방향으로 타요."
  },
  {
   "day": 3,
   "fromId": "sub",
   "toId": "gov",
   "fromTitle": "10호선 타고 청사로",
   "toTitle": "대한민국 임시정부 상하이 청사",
   "review": "기존 상세 재사용",
   "copy": "一大会址·新天地에서 하차해 기존 출구·엘리베이터 안내를 열어요. 马当路304号 매표소에서 만나 골목 안 청사로 가요."
  },
  {
   "day": 3,
   "fromId": "gov",
   "toId": "xintiandi",
   "fromTitle": "대한민국 임시정부 상하이 청사",
   "toTitle": "신천지 북리 · 스쿠먼 골목",
   "review": "부분 보강",
   "copy": "청사에서 나와 신천지 북리 太仓路181弄를 목적지로 걸어요. 여러 골목을 돌기 전 다음 이동 출발점을 정해요."
  },
  {
   "day": 3,
   "fromId": "xintiandi",
   "toId": "walk3",
   "fromTitle": "신천지 북리 · 스쿠먼 골목",
   "toTitle": "티엔즈팡으로 이동",
   "review": "기존 상세 재사용",
   "copy": "신천지에서 목적지 田子坊1号门·泰康路210弄를 복사하고 걸어요. 힘들면 차량, 시간이 부족하면 일월광으로 바로 가는 기존 대안을 열어요."
  },
  {
   "day": 3,
   "fromId": "walk3",
   "toId": "tian",
   "fromTitle": "티엔즈팡으로 이동",
   "toTitle": "티엔즈팡 · 공방 거리",
   "review": "기존 상세 재사용",
   "copy": "티엔즈팡 1호문에서 문 사진을 찍고 골목 한 곳을 돌아 같은 문에서 모여요."
  },
  {
   "day": 3,
   "fromId": "tian",
   "toId": "hotpot",
   "fromTitle": "티엔즈팡 · 공방 거리",
   "toTitle": "일월광중심 · 좌정우원 점심",
   "review": "우선 보강",
   "copy": "1호문으로 돌아와 지상 횡단보도를 이용해 日月光中心广场(徐家汇路618号)로 가요. 좌정우원은 泰康区 4F, 양스덤플링은 泰康区 B2예요. 선택한 식당 층에서 다시 만나요."
  },
  {
   "day": 3,
   "fromId": "hotpot",
   "toId": "meet3",
   "fromTitle": "일월광중심 · 좌정우원 점심",
   "toTitle": "밴 승차 지점 집합",
   "review": "기존 상세 보완",
   "copy": "먹은 식당 층에서 지상으로 내려와 기사에게 받은 문 번호로 가요. 어느 지점에서 먹어도 12:45 집합·13:00 밴이 기준이에요."
  },
  {
   "day": 3,
   "fromId": "meet3",
   "toId": "van",
   "fromTitle": "밴 승차 지점 집합",
   "toTitle": "디즈니행 전용밴",
   "review": "기존 상세 재사용",
   "copy": "차량번호와 약속한 문을 대조하고 일곱 명이 함께 전용밴에 타요."
  },
  {
   "day": 3,
   "fromId": "van",
   "toId": "disney",
   "fromTitle": "디즈니행 전용밴",
   "toTitle": "디즈니 정문 도착 · 주토피아로",
   "review": "기존 상세 보완",
   "copy": "13시 전용밴에서 내려 당일 기사 하차 지점을 저장해요. 上海迪士尼乐园 정문으로 걸어 보안검색과 입장을 마쳐요. 귀가 승차 위치는 별도로 확인해요."
  },
  {
   "day": 3,
   "fromId": "disney",
   "toId": "zooland",
   "fromTitle": "디즈니 정문 도착 · 주토피아로",
   "toTitle": "주토피아 · 핫 퍼슈트",
   "review": "승인 동선으로 대체",
   "copy": "기존 ‘입장→주토피아’의 기본 순서를 이번 승인안의 입장→오후 퍼레이드 관람 위치로 바꿔요. 공연에 여유가 있고 미키 대기가 짧으면 미키부터 볼 수 있어요."
  },
  {
   "day": 3,
   "fromId": "zooland",
   "toId": "parade",
   "fromTitle": "주토피아 · 핫 퍼슈트",
   "toTitle": "미키의 스토리북 익스프레스",
   "review": "승인 동선으로 대체",
   "copy": "기존 ‘주토피아→퍼레이드’의 화살표를 반대로 바꿔요. 퍼레이드가 지나고 통제가 풀리면 주토피아 쪽으로 가요."
  },
  {
   "day": 3,
   "fromId": "parade",
   "toId": "break3",
   "fromTitle": "미키의 스토리북 익스프레스",
   "toTitle": "주토피아 거리 · 사진과 간식",
   "review": "승인 동선으로 대체",
   "copy": "퍼레이드→주토피아 입구→핫 퍼슈트→거리 사진/간식으로 안내해요. 기존의 곧장 휴식으로 가는 화살표를 수정해요."
  },
  {
   "day": 3,
   "fromId": "break3",
   "toId": "familyrides",
   "fromTitle": "주토피아 거리 · 사진과 간식",
   "toTitle": "주토피아 다음 · 미키 친구들 또는 놀이기구",
   "review": "부분 보강",
   "copy": "주토피아에서 판타지랜드로 이동하며 아이들이 원하고 대기가 짧으면 곰돌이 푸를 타요. 시간이 부족하면 저녁으로 가요."
  },
  {
   "day": 3,
   "fromId": "familyrides",
   "toId": "tree",
   "fromTitle": "주토피아 다음 · 미키 친구들 또는 놀이기구",
   "toTitle": "미키·미니와 함께 보는 트리 점등",
   "review": "승인 동선으로 대체",
   "copy": "가족 놀이 뒤 피노키오 키친이 기본이에요. 트리 점등은 당일 공연 시간이 맞을 때만 갈 수 있어요."
  },
  {
   "day": 3,
   "fromId": "tree",
   "toId": "caval",
   "fromTitle": "미키·미니와 함께 보는 트리 점등",
   "toTitle": "겨울 카발케이드",
   "review": "승인 동선으로 대체",
   "copy": "트리 점등과 카발케이드는 모두 선택이에요. 미키 실제 만남 마감·성 공연·귀가 약속을 먼저 확인해요."
  },
  {
   "day": 3,
   "fromId": "caval",
   "toId": "dinner3",
   "fromTitle": "겨울 카발케이드",
   "toTitle": "파크에서 저녁",
   "review": "승인 동선으로 대체",
   "copy": "기본 저녁은 핫 퍼슈트와 선택 놀이 뒤예요. 트레저 코브에서 일찍 먹으면 바보사 바운티를 선택하고 판타지랜드로 되돌아가서 먹도록 안내하지 않아요."
  },
  {
   "day": 3,
   "fromId": "dinner3",
   "toId": "castle",
   "fromTitle": "파크에서 저녁",
   "toTitle": "성 야간 조명 공연",
   "review": "우선 보강",
   "copy": "피노키오 키친에서 상상의 정원의 미키 만남으로 간 뒤 성 앞 당일 지정 관람 구역으로 가요. 미키 마감이 빠르면 먼저 만나요. 관람 구역 통제선을 지켜요."
  },
  {
   "day": 3,
   "fromId": "castle",
   "toId": "leave3",
   "fromTitle": "성 야간 조명 공연",
   "toTitle": "정문 → 귀가 차량 승차 지점",
   "review": "기존 상세 보완",
   "copy": "마지막 회차를 보고 정문 쪽으로 이동해요. 21시 귀가 차량과 겹치면 기사와 실제 변경 가능 여부를 먼저 확인하고 두 시각을 표시해요."
  },
  {
   "day": 3,
   "fromId": "leave3",
   "toId": "returnvan",
   "fromTitle": "정문 → 귀가 차량 승차 지점",
   "toTitle": "귀가 전용밴 탑승",
   "review": "기존 상세 보완",
   "copy": "정문에서 기사에게 받은 주차구역·층·기둥번호나 위치 사진을 따라가요. 미리 지정되지 않은 정문이나 주차장 출구를 기본 승차점으로 단정하지 않아요."
  },
  {
   "day": 3,
   "fromId": "returnvan",
   "toId": "home3",
   "fromTitle": "귀가 전용밴 탑승",
   "toTitle": "난징동루 호텔 복귀",
   "review": "기존 상세 재사용",
   "copy": "차량번호 확인 뒤 탑승해 山西南路200号 호텔 로비로 돌아와요."
  },
  {
   "day": 4,
   "fromId": "pack",
   "toId": "walk4",
   "fromTitle": "아침 식사 · 짐 정리",
   "toTitle": "난징동루 아침 산책 또는 객실 휴식",
   "review": "도보 또는 숙소",
   "copy": "객실에서 쉴 일행과 산책할 일행을 정하고, 나가는 팀은 호텔 정문에서 난징동루 보행가로 가요."
  },
  {
   "day": 4,
   "fromId": "walk4",
   "toId": "shop",
   "fromTitle": "난징동루 아침 산책 또는 객실 휴식",
   "toTitle": "난징동루 · 기념품 한 가지",
   "review": "부분 보강",
   "copy": "난징동루에서 제일식품상점 南京东路720号 방향으로 걸어요. 귀국 차량·열차 합류 시각과 개점이 맞을 때만 들러요."
  },
  {
   "day": 4,
   "fromId": "shop",
   "toId": "out",
   "fromTitle": "난징동루 · 기념품 한 가지",
   "toTitle": "호텔 체크아웃 · 푸동 T1으로",
   "review": "우선 보강",
   "copy": "쇼핑 후에는 공항으로 바로 가지 않고 먼저 호텔 山西南路200号로 돌아와요. 09:45 차량팀 로비 합류(열차안 09:25). 돌아올 시간이 모자라면 쇼핑을 건너뛰어요."
  },
  {
   "day": 4,
   "fromId": "out",
   "toId": "airport",
   "fromTitle": "호텔 체크아웃 · 푸동 T1으로",
   "toTitle": "푸동공항 T1 · 출국 수속",
   "review": "기존 상세 재사용",
   "copy": "호텔에서 푸동공항 T1 출발층으로 가요. 차량은 예약 여부·짐과 유모차 적재를 확인해요. 철도안을 골랐다면 앱의 기존 환승·출발 여유 안내를 열어요."
  },
  {
   "day": 4,
   "fromId": "airport",
   "toId": "flyhome",
   "fromTitle": "푸동공항 T1 · 출국 수속",
   "toTitle": "인천행 KE888",
   "review": "기존 상세 보완",
   "copy": "T1 국제선 수속·보안검색·탑승구 확인 후 식당을 골라요. 원거리 게이트나 위성동 배정이면 출발편 게이트를 먼저 찾아요."
  },
  {
   "day": 4,
   "fromId": "flyhome",
   "toId": "incheon",
   "fromTitle": "인천행 KE888",
   "toTitle": "인천 도착",
   "review": "기존 상세 재사용",
   "copy": "인천 도착 뒤 KE888 벨트와 유모차 인계 장소를 확인해 일행이 짐을 다 찾은 뒤 함께 나가요."
  }
 ],
 "book": [
  {
   "key": "bd-01",
   "book": [
    "B01"
   ],
   "targets": [
    "stop:xintiandi"
   ],
   "slot": "기존 해당 소제목의 설명을 교체하거나 보강",
   "title": "항구도시의 옛집",
   "adult": "상하이가 무역항으로 커지면서 서로 다른 건축 양식이 한 골목에 자리 잡았어요. 신천지에서는 집의 벽돌과 문을 둘러싼 돌 테두리를 함께 보세요.",
   "child": "문 둘레의 돌을 찾아볼까?"
  },
  {
   "key": "bd-02",
   "book": [
    "B02",
    "B03"
   ],
   "targets": [
    "feature:점원에게 보여주기"
   ],
   "slot": "기존 해당 소제목의 설명을 교체하거나 보강",
   "title": "주문한 뒤 확인하기",
   "adult": "메뉴를 고른 뒤 중국어 이름 옆의 숫자를 보세요. 같은 음식을 두 접시 주문할 때는 两份, 한 접시면 一份예요. 계산할 때는 ‘买单，谢谢’라고 말해요.",
   "child": ""
  },
  {
   "key": "bd-03",
   "book": [
    "B06",
    "B07",
    "B38",
    "B39",
    "B40"
   ],
   "targets": [
    "stop:bund"
   ],
   "slot": "기존 해당 소제목의 설명을 교체하거나 보강",
   "title": "강을 보고, 뒤를 돌아보세요",
   "adult": "강 건너에는 동방명주가 보이고, 등을 돌리면 와이탄의 옛 은행과 호텔이 보여요. 12호 옛 은행은 둥근 지붕, 13호 세관은 시계탑, 20호 화평호텔은 뾰족한 지붕이 단서예요. 세 건물을 사진과 번갈아 보세요.",
   "child": "둥근 지붕, 시계, 뾰족한 지붕을 하나씩 찾아볼까?"
  },
  {
   "key": "bd-04",
   "book": [
    "B08",
    "B60"
   ],
   "targets": [
    "stop:gov"
   ],
   "slot": "기존 해당 소제목의 설명을 교체하거나 보강",
   "title": "골목 안의 임시정부 청사",
   "adult": "마당루 골목의 이 벽돌집에서 독립운동가들은 회의를 열고 나라의 독립을 위해 일했어요. 대한민국 임시정부가 1926년부터 1932년까지 사용한 곳이에요. 입구 표지를 먼저 보고 안에서 회의하던 방을 찾아보세요.",
   "child": "이 작은 집에 모여 독립을 위해 일한 사람들이 있었어. 어떤 방에서 함께 이야기했을까?"
  },
  {
   "key": "bd-05",
   "book": [
    "B09",
    "B31",
    "B32"
   ],
   "targets": [
    "stop:tower",
    "near:books"
   ],
   "slot": "기존 해당 소제목의 설명을 교체하거나 보강",
   "title": "52층 서점 창가에서",
   "adult": "밖에서는 위로 갈수록 비틀리는 타워의 모양을 보고, 52층 서점에서는 창가로 가 보세요. 책장 사이로 황푸강이 휘어지는 모습이 보여요. 입장할 때는 우리 가족의 서점 예약 화면을 여세요.",
   "child": "창밖에서 강물이 굽은 곳을 찾았어?"
  },
  {
   "key": "bd-06",
   "book": [
    "B10"
   ],
   "targets": [
    "feature:카페안내"
   ],
   "slot": "기존 해당 소제목의 설명을 교체하거나 보강",
   "title": "상하이에서 커피 고르기",
   "adult": "골목에서 매너커피(Manner Coffee), 루이싱(瑞幸咖啡) 같은 간판을 볼 수 있어요. 쉬어 갈 곳은 지금 있는 거리와 가까운 지점에서 골라요.",
   "child": ""
  },
  {
   "key": "bd-07",
   "book": [
    "B12",
    "B13"
   ],
   "targets": [
    "stop:breakfast2",
    "stop:prep3",
    "stop:pack"
   ],
   "slot": "기존 해당 소제목의 설명을 교체하거나 보강",
   "title": "아침 메뉴판에서 찾기",
   "adult": "따뜻한 두유는 또우장(豆浆), 길쭉한 튀김빵은 유탸오(油条)예요. 국물이 당기면 훈툰(馄饨), 빵을 나눠 먹으려면 다빙(大饼)을 찾아보세요. 배달 메뉴에서도 같은 한자로 찾을 수 있어요.",
   "child": "사진에서 사발에 든 두유와 납작한 빵을 골라볼까?"
  },
  {
   "key": "bd-08",
   "book": [
    "B23",
    "B24",
    "B25",
    "B26"
   ],
   "targets": [
    "stop:maglev",
    "feature:호텔이동"
   ],
   "slot": "기존 해당 소제목의 설명을 교체하거나 보강",
   "title": "공항에서 호텔까지",
   "adult": "푸동공항에서 磁浮 표지를 따라 롱양루행 표를 사요. 종점 롱양루(龙阳路)에서 2호선 시내 방향으로 갈아타고 난징동루(南京东路)에서 내려요. 지하철을 탈 때는 进站, 나올 때는 出口 표지를 보세요.",
   "child": "기차 표지에서 磁浮 두 글자를 찾아볼까?"
  },
  {
   "key": "bd-09",
   "book": [
    "B29",
    "B30"
   ],
   "targets": [
    "stop:pearl"
   ],
   "slot": "기존 해당 소제목의 설명을 교체하거나 보강",
   "title": "탑 아래에서도 볼 게 있어요",
   "adult": "먼저 밖에서 크기가 다른 둥근 전망대를 찾아보세요. 탑 아래 역사전시관에서는 옛 상하이의 거리와 가게를 살펴볼 수 있어요. 전망대와 유리 바닥에 올라가고 싶다면 갖고 있는 표의 관람 구역을 확인하세요.",
   "child": "옛날 가게를 보고 나와서 오늘 본 가게와 닮은 점을 찾아볼까?"
  },
  {
   "key": "bd-10",
   "book": [
    "B44"
   ],
   "targets": [
    "near:dahuchunSichuan"
   ],
   "slot": "기존 해당 소제목의 설명을 교체하거나 보강",
   "title": "다후춘에서 성젠 고르기",
   "adult": "쓰촨중루 다후춘에서는 노릇한 바닥이 보이는 성젠을 찾아요.",
   "child": ""
  },
  {
   "key": "bd-11",
   "book": [
    "B48"
   ],
   "targets": [
    "reference:난징동루 포장간식"
   ],
   "slot": "기존 해당 소제목의 설명을 교체하거나 보강",
   "title": "길에서 만나는 나비 모양 과자",
   "adult": "나비 모양으로 겹겹이 구운 페이스트리는 후뎨쑤(蝴蝶酥)예요. 책에서 소개한 파크호텔 베이커리는 포장 간식 후보예요.",
   "child": "과자가 어느 쪽에서 보면 나비처럼 보일까?"
  },
  {
   "key": "bd-12",
   "book": [
    "B61"
   ],
   "targets": [
    "stop:xintiandi"
   ],
   "slot": "기존 해당 소제목의 설명을 교체하거나 보강",
   "title": "골목에서 스쿠먼 찾기",
   "adult": "북리 골목에서는 벽돌집 사이 돌로 테를 두른 문이 보여요. 잠깐 멈춰 문 너머로 이어지는 골목을 들여다보세요.",
   "child": "돌로 둘러싼 문 안쪽에는 무엇이 보일까?"
  },
  {
   "key": "bd-13",
   "book": [
    "B04",
    "B05"
   ],
   "targets": [
    "feature:한자주소 복사"
   ],
   "slot": "고덕지도 도움말",
   "title": "지도와 주문 앱 쓰기",
   "adult": "장소 이름을 복사해 고덕지도에 붙여 넣으세요. 체인점은 주소까지 맞춰 보세요.",
   "child": ""
  },
  {
   "key": "bd-14",
   "book": [
    "B04",
    "B05"
   ],
   "targets": [
    "feature:예약·줄서기"
   ],
   "slot": "QR 주문 도움말",
   "title": "테이블에서 QR로 주문할 때",
   "adult": "테이블에 있는 코드를 열고 지점 이름을 확인하세요. 주문을 마치면 픽업 번호나 주문 내역을 확인할 수 있어요.",
   "child": ""
  },
  {
   "key": "bd-15",
   "book": [
    "B11"
   ],
   "targets": [
    "brand:chagee"
   ],
   "slot": "차지 메뉴",
   "title": "밀크티 주문 화면 읽기",
   "adult": "자스민 향이 나는 백아절현(伯牙绝弦)을 찾아보세요. 음료를 고른 뒤 당도와 얼음을 고르고 픽업 번호를 확인해요.",
   "child": ""
  },
  {
   "key": "bd-16",
   "book": [
    "B11",
    "B47"
   ],
   "targets": [
    "near:ahmaRaffles"
   ],
   "slot": "이 지점에서 고르기",
   "title": "밀크티 주문 화면 읽기",
   "adult": "책은 말차 자스민 밀크티(抹茶茉莉奶茶)를 소개해요. 당일 주문 화면에서 음료와 토핑을 고른 뒤 픽업 번호를 확인하세요.",
   "child": ""
  },
  {
   "key": "bd-17",
   "book": [
    "B14",
    "B15",
    "B16",
    "B17"
   ],
   "targets": [
    "feature:중국가정식"
   ],
   "slot": "분류 도움말",
   "title": "이름을 보면 알 수 있는 요리",
   "adult": "훙사오러우(红烧肉)는 간장 양념에 조린 돼지고기예요. 초록 채소를 곁들이려면 공심채(空心菜), 달걀 요리를 원하면 토마토 달걀볶음(番茄炒蛋)을 메뉴판에서 찾아보세요. 게살을 얹은 음식은 이름 끝의 面이면 면, 饭이면 밥이에요.",
   "child": ""
  },
  {
   "key": "bd-18",
   "book": [
    "B16",
    "B17"
   ],
   "targets": [
    "food:fei"
   ],
   "slot": "기존 대표 메뉴 설명",
   "title": "이름을 보면 알 수 있는 요리",
   "adult": "페이다추의 고추 돼지고기볶음은 辣椒炒肉예요. 아이와 함께 먹을 다른 메뉴는 이 지점의 주문 목록에서 골라요.",
   "child": ""
  },
  {
   "key": "bd-19",
   "book": [
    "B18",
    "B19"
   ],
   "targets": [
    "feature:만두·딤섬"
   ],
   "slot": "그룹 도움말",
   "title": "만두 고르는 재미",
   "adult": "성젠(生煎)은 바닥을 구워 바삭하고, 샤오롱바오(小笼包)는 찜통에서 쪄요. 큼직한 탕바오(汤包)에는 뜨거운 국물이 들었어요. 아이와 먹을 때는 먼저 식혀 주세요.",
   "child": "어느 만두에 노릇하게 구운 바닥이 있을까?"
  },
  {
   "key": "bd-20",
   "book": [
    "B18",
    "B19"
   ],
   "targets": [
    "near:dahuchunSichuan"
   ],
   "slot": "성젠 메뉴",
   "title": "만두 고르는 재미",
   "adult": "바닥을 노릇하게 구운 만두가 성젠(生煎)이에요.",
   "child": "바닥이 어떤 색인지 볼까?"
  },
  {
   "key": "bd-21",
   "book": [
    "B18",
    "B19"
   ],
   "targets": [
    "near:nanxiang"
   ],
   "slot": "예원 상세의 만두 설명과 합치기",
   "title": "만두 고르는 재미",
   "adult": "샤오롱바오(小笼包)는 찜통에서 쪄요. 큰 탕바오(汤包)는 속에 국물이 많으니 식혀서 먹어요.",
   "child": ""
  },
  {
   "key": "bd-22",
   "book": [
    "B20"
   ],
   "targets": [
    "brand:qingzhi"
   ],
   "slot": "기념품 설명",
   "title": "가족에게 줄 선물 고르기",
   "adult": "둥근 크림통 뚜껑에 있는 꽃 그림을 보세요. 가족 생일에 맞는 날짜를 찾아 고르는 재미가 있어요.",
   "child": ""
  },
  {
   "key": "bd-23",
   "book": [
    "B20",
    "B22",
    "B50",
    "B52"
   ],
   "targets": [
    "shop:dabaitu",
    "feature:마트쇼핑리스트"
   ],
   "slot": "같은 상품 ID",
   "title": "가족에게 줄 선물 고르기",
   "adult": "흰 토끼가 그려진 포장이 다바이투 밀크캔디(大白兔奶糖)예요. 샀다면 여기서 한 번만 체크해요.",
   "child": "포장에서 흰 토끼를 찾아볼까?"
  },
  {
   "key": "bd-24",
   "book": [
    "B21",
    "B42",
    "B49",
    "B51"
   ],
   "targets": [
    "stop:nanjing",
    "stop:walk4"
   ],
   "slot": "보행가에서 볼 것",
   "title": "난징동루에서 어디를 볼까?",
   "adult": "아이들은 보행가를 달리는 작은 전동차를 찾아보고, 간식을 사는 어른들은 제일식품상점(第一食品商店) 간판을 찾아보세요. 차를 선물한다면 茉莉花茶가 자스민차예요.",
   "child": "종소리가 들리면 작은 전동차가 어디서 오는지 찾아봐."
  },
  {
   "key": "bd-25",
   "book": [
    "B21",
    "B42",
    "B49",
    "B51"
   ],
   "targets": [
    "stop:shop"
   ],
   "slot": "간식과 차",
   "title": "난징동루에서 어디를 볼까?",
   "adult": "제일식품상점(第一食品商店)에서 간식을 골라보세요. 차를 선물한다면 茉莉花茶가 자스민차예요.",
   "child": ""
  },
  {
   "key": "bd-26",
   "book": [
    "B27",
    "B28"
   ],
   "targets": [
    "feature:호텔→정대광장"
   ],
   "slot": "기존 이동 상세",
   "title": "강을 건너는 두 구간",
   "adult": "난징동루역에서 2호선을 타고 루자주이역에서 내려 정대광장으로 걸어가요. 점심 먹을 곳과 동방명주는 모두 황푸강 동쪽 루자주이에 있어요.",
   "child": ""
  },
  {
   "key": "bd-27",
   "book": [
    "B27",
    "B28"
   ],
   "targets": [
    "stop:tunnel"
   ],
   "slot": "어디서 탈까요?",
   "title": "강을 건너는 두 구간",
   "adult": "동방명주와 서점을 둘러본 뒤에는 와이탄 관광터널 입구로 가요. 관광터널과 황푸강 페리는 타는 곳이 달라요.",
   "child": "강 아래를 지나가 볼까?"
  },
  {
   "key": "bd-28",
   "book": [
    "B33"
   ],
   "targets": [
    "stop:lunch1",
    "near:holiZhengda"
   ],
   "slot": "가게 안에서",
   "title": "점심 뒤 루자주이에서",
   "adult": "정대광장 홀리랜드에서 毛巾卷을 찾아보세요. 얇은 크레이프가 수건처럼 돌돌 말린 케이크예요.",
   "child": ""
  },
  {
   "key": "bd-29",
   "book": [
    "B34"
   ],
   "targets": [
    "near:disney"
   ],
   "slot": "루자주이 시내 매장",
   "title": "점심 뒤 루자주이에서",
   "adult": "루자주이 디즈니 스토어에 들르면 입구 앞 시계탑을 찾아보세요.",
   "child": "시계탑을 찾았어? 오늘은 시내 디즈니 가게에 온 거야."
  },
  {
   "key": "bd-30",
   "book": [
    "B45",
    "B46"
   ],
   "targets": [
    "stop:dinner1"
   ],
   "slot": "저녁 첫 선택",
   "title": "양꼬치와 훠궈의 입구 확인",
   "adult": "첫날 저녁 1순위는 헌지우이첸 양꼬치예요. 입구 사진과 지점 이름을 맞춰 보고 대기를 확인하세요. 훠궈를 고르면 하이디라오 인민광장점의 별도 위치와 예약 안내를 열어요.",
   "child": ""
  },
  {
   "key": "bd-31",
   "book": [
    "B46"
   ],
   "targets": [
    "food:lamb"
   ],
   "slot": "입구 찾기",
   "title": "양꼬치와 훠궈의 입구 확인",
   "adult": "회전 불판에 양꼬치를 올려 구워요. 제일백화점에서 이 지점의 최신 층 안내와 입구 사진을 함께 확인하세요.",
   "child": ""
  },
  {
   "key": "bd-32",
   "book": [
    "B45"
   ],
   "targets": [
    "near:haidilaoPeople"
   ],
   "slot": "예약 안내와 합치기",
   "title": "양꼬치와 훠궈의 입구 확인",
   "adult": "같은 백화점 안에 양꼬치집도 있어요. 하이디라오를 고르면 훠궈 지점 이름을 확인한 뒤 예약 화면을 여세요.",
   "child": ""
  },
  {
   "key": "bd-33",
   "book": [
    "B62",
    "B63"
   ],
   "targets": [
    "stop:tian"
   ],
   "slot": "걸으며 볼 것",
   "title": "공방 골목에서 구경하기",
   "adult": "찻잔과 엽서, 문구를 파는 작은 가게를 골라 들어가 보세요. 가족이 나뉘어 구경하면 다시 만날 입구를 일정 메모에 적어 두세요.",
   "child": "엽서 한 장에 담고 싶은 골목을 골라볼까?"
  },
  {
   "key": "bd-34",
   "book": [
    "B64"
   ],
   "targets": [
    "near:lillianRiyue"
   ],
   "slot": "이 지점에서 고르기",
   "title": "다푸차오역에서 에그타르트 포장하기",
   "adult": "책에서 소개한 곳은 다푸차오역 쪽 릴리안이에요. 물결 모양 파이지에 커스터드를 넣어 구운 에그타르트를 찾아보세요.",
   "child": ""
  },
  {
   "key": "bd-35",
   "book": [
    "B68"
   ],
   "targets": [
    "stop:garden"
   ],
   "slot": "관람 포인트",
   "title": "정원에서 배로, 배에서 찻집으로",
   "adult": "정원 안에서 굽은 처마가 겹쳐 보이는 누각을 찾아보세요. 멀리서 누각을 바라본 다음 가까이서 처마 끝을 올려다보세요.",
   "child": "지붕 끝은 어느 쪽을 향하고 있을까?"
  },
  {
   "key": "bd-36",
   "book": [
    "B67",
    "B68"
   ],
   "targets": [
    "stop:boat"
   ],
   "slot": "탑승",
   "title": "정원에서 배로, 배에서 찻집으로",
   "adult": "과식원 선착장에서 북대가로 가요. 일곱 명이 탈 두 척이 함께 출발할 수 있는지 물어보세요. 주가각역에서 출발하는 배는 다른 코스예요.",
   "child": "지붕 달린 배를 찾았어?"
  },
  {
   "key": "bd-37",
   "book": [
    "B66",
    "B69"
   ],
   "targets": [
    "stop:bridge"
   ],
   "slot": "볼 것",
   "title": "정원에서 배로, 배에서 찻집으로",
   "adult": "방생교 아래 다섯 개의 아치를 세어 보세요. 다리 위와 물가에서 보이는 모습이 달라요.",
   "child": "가장 큰 아치는 어디에 있지?"
  },
  {
   "key": "bd-38",
   "book": [
    "B69"
   ],
   "targets": [
    "stop:tea"
   ],
   "slot": "입구 찾기",
   "title": "정원에서 배로, 배에서 찻집으로",
   "adult": "북대가 강변에서 江南第一茶楼라고 쓰인 현판을 찾아보세요.",
   "child": ""
  },
  {
   "key": "bd-39",
   "book": [
    "B35"
   ],
   "targets": [
    "stop:zooland"
   ],
   "slot": "입구 찾기",
   "title": "주토피아에서 퍼레이드까지",
   "adult": "주토피아 거리에서 경찰서 간판을 찾아 핫 퍼슈트 입구로 가요.",
   "child": "주디와 닉의 경찰서를 찾아볼까?"
  },
  {
   "key": "bd-40",
   "book": [
    "B36",
    "B37"
   ],
   "targets": [
    "stop:parade"
   ],
   "slot": "가족 관람 포인트",
   "title": "주토피아에서 퍼레이드까지",
   "adult": "퍼레이드를 보러 이동하기 전에는 그날 공식 앱에서 공연 시간과 경로를 확인하세요.",
   "child": "어떤 친구가 탄 꽃차가 지나갈까?"
  }
 ],
 "yuCards": [
  {
   "title": "지금 걷는 예원상가",
   "book": "B57·B59",
   "adult": "주가각에서 돌아와 오후 5시쯤 도착하면 먼저 연못을 찾아요. 구곡교(九曲桥)를 조금만 걸어도 물 위에 선 호심정(湖心亭)의 지붕이 다른 각도로 보여요. 사람이 많으면 다리에 들어가기 전 넓은 곳에서 가족사진을 찍어도 좋아요.",
   "child": "아이와 다리가 꺾일 때마다 찻집이 어느 쪽으로 보이는지 찾아봐요."
  },
  {
   "title": "상가의 낮과 밤",
   "book": "B59",
   "adult": "예원 옛거리에서는 가게 안만큼 처마와 간판도 볼거리예요. 먼저 골목 위쪽을 올려다보고, 밤에는 같은 건물의 처마선을 따라 불이 켜진 모습을 비교해 보세요. 전통 차와 다기, 비단, 다바이투 우유사탕은 들르는 가게에서 가볍게 볼 만해요.",
   "child": "같은 처마를 낮 사진과 밤 사진에서 찾아요."
  },
  {
   "title": "어떤 정원일까요?",
   "book": "B53",
   "adult": "1559년, 명나라의 반윤단은 아버지가 지낼 정원을 짓기 시작했어요. 정원에서는 좁은 길이 돌산에 가렸다가 몇 걸음 뒤 연못으로 열려요. 한눈에 다 보이지 않게 만든 덕분에 작은 공간도 깊어 보입니다.",
   "child": "다음 굽이 너머에는 물과 돌 중 무엇이 나올까요?"
  },
  {
   "title": "풍경을 빌리고 창에 담는 법",
   "book": "B53",
   "adult": "담 너머의 나무와 하늘까지 정원 풍경처럼 보이게 하는 방법을 차경이라고 해요. 무늬를 뚫은 창인 누창 앞에서는 서 있는 자리를 살짝 옮겨 보세요. 같은 창 안에 다른 풍경이 들어옵니다.",
   "child": "손으로 네모를 만들어 마음에 드는 풍경을 담아 봐요."
  },
  {
   "title": "정원 안의 길",
   "book": "B55",
   "adult": "책의 관람도에서 전각과 물길이 어떻게 이어지는지 짚어보세요. 삼수당·대가산, 만화루·점춘당·용벽, 회경루·옥령롱, 내원·고희대 순으로 사진을 찾아볼 수 있어요. 이날 현장에서 이용할 수 있는 문과 계단 없는 길은 안내소에 확인하세요.",
   "child": "사진으로 먼저 보고 찾아갈 곳을 하나 골라요."
  },
  {
   "title": "삼수당과 대가산",
   "book": "B54",
   "adult": "삼수당(三穗堂)은 지붕 위 인물 장식과 현판을 살펴보기 좋은 전각이에요. 가까운 대가산(大假山)은 돌을 쌓아 산처럼 만든 곳입니다. 먼저 전체 윤곽을 보고 돌 사이로 난 작은 골짜기를 찾아보세요.",
   "child": "진짜 산처럼 보이는 부분을 하나 가리켜 봐요."
  },
  {
   "title": "만화루·양의헌",
   "book": "B56",
   "adult": "만화루(万花楼) 앞에서는 오래된 나무와 전각의 높이를 비교해 보세요. 양의헌(两宜轩)에서는 연못 너머의 돌산과 건물이 한 장면 안에 들어와요. 정원 안에서 잠시 서서 풍경을 보기 좋은 두 곳이에요.",
   "child": "물에 비친 지붕을 찾아요."
  },
  {
   "title": "점춘당과 용벽",
   "book": "B56",
   "adult": "점춘당(点春堂)은 1853년 소도회가 지휘소로 썼던 곳이에요. 전각 앞의 작은 무대와 지붕 장식도 살펴보세요. 용벽(龙墙)에서는 담장 꼭대기를 따라 이어지는 용의 머리와 기왓장 비늘을 찾을 수 있어요.",
   "child": "용의 머리를 찾은 다음 손가락으로 몸통을 따라가 봐요."
  },
  {
   "title": "회경루와 옥령롱",
   "book": "B57",
   "adult": "회경루(会景楼) 주변에서는 물가의 회랑과 연못을 한눈에 볼 수 있어요. 옥령롱(玉玲珑)은 구멍이 골고루 뚫린 수석이에요. 가까이서 보면 돌 너머의 빛과 배경도 무늬의 일부가 됩니다.",
   "child": "바위에 뚫린 구멍 너머로 무엇이 보일까요?"
  },
  {
   "title": "내원과 고희대",
   "book": "B57",
   "adult": "내원(内园)은 원래 이웃한 성황묘의 정원이었다가 예원의 일부가 된 곳이에요. 안쪽에는 희곡을 공연하던 고희대(古戏台)가 있어요. 무대 위를 올려다보면 소리가 울리도록 만든 장식 천장이 눈에 들어와요.",
   "child": "가족 중 한 사람이 옛 무대의 관객이라면 어디에 섰을지 짚어 봐요."
  },
  {
   "title": "저녁은 예원에서 먹을 수도 있어요",
   "book": "B58",
   "adult": "구곡교를 보고 만두를 먹으려면 남상만두점, 따뜻한 국수 한 그릇이면 송학루면관, 여럿이 요리를 나누려면 옥란상이 있어요. 가족이 여기서 먹으면 다음 BFC 일정은 야경이나 쇼핑만 골라도 돼요.",
   "child": "찜통 속 작은 만두와 접시 위 큰 만두를 사진에서 찾아요."
  }
 ],
 "yuPhotos": [
  {
   "id": "yu-book-courtyard",
   "book": "B53",
   "targets": [
    "stop:yuyuan"
   ],
   "where": "정원이 생긴 이야기",
   "caption": "정원 나무 아래로 이어지는 회랑",
   "type": "image/webp",
   "width": 1050,
   "height": 631,
   "sha256": "6d075a936a8b83383b951eccb9e7fffe3bffb12c565efded062ee1f842039e42",
   "sameSubjectExisting": null
  },
  {
   "id": "yu-book-pond",
   "book": "B54",
   "targets": [
    "stop:yuyuan"
   ],
   "where": "정원 풍경",
   "caption": "연못 옆으로 난 회랑과 누각",
   "type": "image/webp",
   "width": 1050,
   "height": 449,
   "sha256": "cf6c982fefb70c1c5999644614cda10ba55f4600c7b8f051df76c9137dd0a2be",
   "sameSubjectExisting": "b54-yuyuan-pond"
  },
  {
   "id": "yu-book-sansui",
   "book": "B54",
   "targets": [
    "stop:yuyuan"
   ],
   "where": "삼수당",
   "caption": "삼수당 안쪽의 현판",
   "type": "image/webp",
   "width": 800,
   "height": 400,
   "sha256": "e3c7e84f64b2d0c6838c5f6071844dcb366cb4decb9436ac89e72fd178b68f43",
   "sameSubjectExisting": null
  },
  {
   "id": "yu-book-rockery",
   "book": "B54",
   "targets": [
    "stop:yuyuan"
   ],
   "where": "대가산",
   "caption": "돌을 겹겹이 쌓은 대가산",
   "type": "image/webp",
   "width": 1020,
   "height": 570,
   "sha256": "2076024ea2ddd98d9066d4421013f7eb0c861b096efdda51864b230faf202408",
   "sameSubjectExisting": null
  },
  {
   "id": "yu-book-plan",
   "book": "B55",
   "targets": [
    "stop:yuyuan"
   ],
   "where": "정원 관람도",
   "caption": "책에 실린 예원 정원 관람도",
   "type": "image/webp",
   "width": 1354,
   "height": 1950,
   "sha256": "30fdbd9db97486c64875d90164b3d8178437b86143dbb99a505d2b6650237965",
   "sameSubjectExisting": null
  },
  {
   "id": "yu-book-wanhua",
   "book": "B56",
   "targets": [
    "stop:yuyuan"
   ],
   "where": "만화루",
   "caption": "나무와 돌 사이로 보이는 만화루 일대",
   "type": "image/webp",
   "width": 1050,
   "height": 500,
   "sha256": "3af32ac5686a76a7b5358646ae45f80d745f51871ae14df02f8ecb57c8b20ff4",
   "sameSubjectExisting": null
  },
  {
   "id": "yu-book-dianchun",
   "book": "B56",
   "targets": [
    "stop:yuyuan"
   ],
   "where": "점춘당",
   "caption": "점춘당 전각의 실내와 현판",
   "type": "image/webp",
   "width": 630,
   "height": 910,
   "sha256": "0df840a3e091e728dc0c86aeb0a4612ff33a780d4211cf833318364b7dec94ca",
   "sameSubjectExisting": null
  },
  {
   "id": "yu-book-dragon",
   "book": "B56",
   "targets": [
    "stop:yuyuan"
   ],
   "where": "용벽",
   "caption": "기왓장을 비늘처럼 겹친 용 모양 담장",
   "type": "image/webp",
   "width": 1050,
   "height": 471,
   "sha256": "63681eefe2974fe3e2c4d9cc697664d4c675983f67ac563be48f651e85569ecd",
   "sameSubjectExisting": null
  },
  {
   "id": "yu-book-huijing",
   "book": "B57",
   "targets": [
    "stop:yuyuan"
   ],
   "where": "회경루",
   "caption": "회경루 안내에 실린 물가 풍경",
   "type": "image/webp",
   "width": 990,
   "height": 590,
   "sha256": "5fbcc1186e74b5387e10c4485be5458cafaa16cb988e15d1490258dd7c02be72",
   "sameSubjectExisting": null
  },
  {
   "id": "yu-book-inner",
   "book": "B57",
   "targets": [
    "stop:yuyuan"
   ],
   "where": "내원",
   "caption": "하얀 담과 기와지붕 사이 내원 입구",
   "type": "image/webp",
   "width": 940,
   "height": 430,
   "sha256": "ea87562e62ab5459dcd9f934f00261222506b128b4718cb7e4fbb1105ae1b7cf",
   "sameSubjectExisting": null
  },
  {
   "id": "yu-book-jade",
   "book": "B57",
   "targets": [
    "stop:yuyuan"
   ],
   "where": "옥령롱",
   "caption": "꽃과 나무 사이에 놓인 정원의 수석",
   "type": "image/webp",
   "width": 1050,
   "height": 670,
   "sha256": "8eba8982c767e337124e76d08f64c03b959d7fb2bc3187879ece067263059399",
   "sameSubjectExisting": null
  },
  {
   "id": "yu-book-stage",
   "book": "B57",
   "targets": [
    "stop:yuyuan"
   ],
   "where": "고희대",
   "caption": "처마 아래에 자리한 옛 공연 무대",
   "type": "image/webp",
   "width": 460,
   "height": 600,
   "sha256": "eb93150ddf4aeec4de9cf866f27a83330ce3e8f547f53cf3d28d1d6cae87f496",
   "sameSubjectExisting": null
  },
  {
   "id": "yu-book-bridge",
   "book": "B57",
   "targets": [
    "stop:yuyuan"
   ],
   "where": "구곡교·호심정",
   "caption": "연못 맞은편에서 바라본 호심정과 구곡교",
   "type": "image/webp",
   "width": 1050,
   "height": 555,
   "sha256": "906b1c0d12d8b71e8bc13413b8b78098e2203ccdb901ed6d476f431c5948a4bc",
   "sameSubjectExisting": null
  },
  {
   "id": "yu-book-dumplings",
   "book": "B58",
   "targets": [
    "stop:yuyuan",
    "near:nanxiang"
   ],
   "where": "남상만두점",
   "caption": "찜통에 담긴 작은 만두와 접시에 담긴 큰 만두",
   "type": "image/webp",
   "width": 890,
   "height": 590,
   "sha256": "9bc8b3245048f35667d30e881b9f1e5896d0bad306173df52b366842a929691f",
   "sameSubjectExisting": "b58-nanxiang-basket"
  },
  {
   "id": "yu-book-shopfront",
   "book": "B58",
   "targets": [
    "stop:yuyuan",
    "near:nanxiang"
   ],
   "where": "남상만두점",
   "caption": "연못 너머의 남상만두점 쪽 건물",
   "type": "image/webp",
   "width": 870,
   "height": 560,
   "sha256": "31f5000aa5b5e26be8b7659eb095ccef0410a1f91c886580922e533f5f61c4c0",
   "sameSubjectExisting": "b58-nanxiang-shop"
  },
  {
   "id": "yu-book-noodleshop",
   "book": "B58",
   "targets": [
    "stop:yuyuan",
    "near:songhelouYuyuan"
   ],
   "where": "송학루면관",
   "caption": "국수 사진과 메뉴가 보이는 송학루면관 입구",
   "type": "image/webp",
   "width": 1030,
   "height": 800,
   "sha256": "2a034c4362884587663672eb6816eda463733374a6c24f9a339bba2cac03472e",
   "sameSubjectExisting": null
  },
  {
   "id": "yu-book-noodles",
   "book": "B58",
   "targets": [
    "stop:yuyuan",
    "near:songhelouYuyuan"
   ],
   "where": "송학루면관",
   "caption": "송학루면관 국수 한 그릇",
   "type": "image/webp",
   "width": 900,
   "height": 580,
   "sha256": "45152eee90c9adba5ea920bc111ca30cc3fd6ca4a827ab9a60770106fede1b25",
   "sameSubjectExisting": null
  },
  {
   "id": "yu-book-lane",
   "book": "B59",
   "targets": [
    "stop:yuyuan"
   ],
   "where": "예원상가",
   "caption": "좁은 골목의 예원상가 간판들",
   "type": "image/webp",
   "width": 521,
   "height": 1050,
   "sha256": "3f0e3c189cd8989d05a86d92260efe71fc3b81142d2b467f69387e0a6a2e4e39",
   "sameSubjectExisting": "b59-yuyuan-lane"
  },
  {
   "id": "yu-book-night",
   "book": "B59",
   "targets": [
    "stop:yuyuan"
   ],
   "where": "예원상가",
   "caption": "밤에 처마를 따라 불이 켜진 상가",
   "type": "image/webp",
   "width": 1020,
   "height": 740,
   "sha256": "dadeb295de6fa153946855fe7f86220ce02aef34322f9cf7c5162f024786450f",
   "sameSubjectExisting": null
  }
 ],
 "coloring": [
  {
   "key": "boatLine",
   "stops": [
    "boat"
   ],
   "label": "나룻배 색칠하기",
   "hint": "배 몸통이나 지붕을 톡 눌러 칠해 봐요.",
   "src": "media/coloring/water-town-boat-coloring.png",
   "size": [
    1000,
    1000
   ],
   "sha256": "cb162823f412d0560425c5ab9c51b3ba35a0db0b2b9858545f97709c5714d2ca",
   "regions": [
    {
     "name": "배 몸통",
     "x": 337,
     "y": 629,
     "expectedPixelCount": 25705
    },
    {
     "name": "지붕",
     "x": 462,
     "y": 377,
     "expectedPixelCount": 17496
    },
    {
     "name": "왼쪽 창",
     "x": 357,
     "y": 468,
     "expectedPixelCount": 9237
    },
    {
     "name": "가운데 창",
     "x": 503,
     "y": 470,
     "expectedPixelCount": 9546
    },
    {
     "name": "오른쪽 창",
     "x": 647,
     "y": 467,
     "expectedPixelCount": 6608
    },
    {
     "name": "노의 끝",
     "x": 861,
     "y": 633,
     "expectedPixelCount": 2904
    }
   ]
  },
  {
   "key": "patrolLine",
   "stops": [
    "zooland"
   ],
   "label": "순찰차 색칠하기",
   "hint": "경광등은 어떤 색으로 칠할까?",
   "src": "media/coloring/zootopia-patrol-car-coloring.png",
   "size": [
    1000,
    1000
   ],
   "sha256": "1a126f6e885c3ffc48e1924d5731a0e6af174089f626c511d4e28fdfce963f85",
   "regions": [
    {
     "name": "자동차 앞덮개",
     "x": 327,
     "y": 510,
     "expectedPixelCount": 59752
    },
    {
     "name": "앞 유리",
     "x": 368,
     "y": 390,
     "expectedPixelCount": 13708
    },
    {
     "name": "앞문",
     "x": 670,
     "y": 651,
     "expectedPixelCount": 12634
    },
    {
     "name": "뒷문",
     "x": 768,
     "y": 519,
     "expectedPixelCount": 9470
    },
    {
     "name": "경광등",
     "x": 584,
     "y": 242,
     "expectedPixelCount": 4236
    },
    {
     "name": "전조등",
     "x": 422,
     "y": 597,
     "expectedPixelCount": 3907
    }
   ]
  },
  {
   "key": "castleLine",
   "stops": [
    "disney",
    "castle"
   ],
   "label": "성 색칠하기",
   "hint": "마음에 드는 색으로 성문과 탑을 칠해 봐요.",
   "src": "media/coloring/disneyland-castle-coloring.png",
   "size": [
    900,
    900
   ],
   "sha256": "cc564232cfc9edd0058379e1b805f36d1141182416c8610d46050335f2acdef2",
   "regions": [
    {
     "name": "왼쪽 나무",
     "x": 136,
     "y": 650,
     "expectedPixelCount": 6424
    },
    {
     "name": "오른쪽 나무",
     "x": 775,
     "y": 662,
     "expectedPixelCount": 4785
    },
    {
     "name": "성문",
     "x": 454,
     "y": 745,
     "expectedPixelCount": 4574
    },
    {
     "name": "입구 계단",
     "x": 436,
     "y": 792,
     "expectedPixelCount": 2767
    },
    {
     "name": "왼쪽 탑 지붕",
     "x": 197,
     "y": 520,
     "expectedPixelCount": 2082
    },
    {
     "name": "오른쪽 탑 지붕",
     "x": 717,
     "y": 524,
     "expectedPixelCount": 2357
    }
   ]
  },
  {
   "key": "airlinerLine",
   "stops": [
    "flightout",
    "flyhome"
   ],
   "label": "비행기 색칠하기",
   "hint": "날개와 꼬리를 다른 색으로 칠해 봐요.",
   "src": "media/coloring/airliner-coloring.png",
   "size": [
    1000,
    1000
   ],
   "sha256": "18b8629ac7df6588045db3f430417c7dea915eb2f5e69badaa1da1f25681ff9e",
   "regions": [
    {
     "name": "비행기 몸통",
     "x": 432,
     "y": 475,
     "expectedPixelCount": 55073
    },
    {
     "name": "가까운 날개",
     "x": 598,
     "y": 576,
     "expectedPixelCount": 16452
    },
    {
     "name": "먼 날개",
     "x": 242,
     "y": 431,
     "expectedPixelCount": 9334
    },
    {
     "name": "꼬리날개",
     "x": 692,
     "y": 360,
     "expectedPixelCount": 8091
    },
    {
     "name": "앞머리",
     "x": 186,
     "y": 642,
     "expectedPixelCount": 7402
    },
    {
     "name": "출입문",
     "x": 385,
     "y": 535,
     "expectedPixelCount": 1964
    }
   ]
  }
 ],
 "bookPhotos": [
  {
   "id": "b12-soy-bowl",
   "book": "B12",
   "targets": [
    "stop:breakfast2",
    "stop:prep3",
    "stop:pack"
   ],
   "caption": "흰 사발에 담은 또우장(두유)",
   "type": "image/webp",
   "width": 560,
   "height": 550,
   "sha256": "3d0502e4668d489e6033d774bab232ca401fffb7d98d5597e9423144adc9457c",
   "bytes": 50764
  },
  {
   "id": "b12-flatbread",
   "book": "B12",
   "targets": [
    "stop:breakfast2",
    "stop:prep3",
    "stop:pack"
   ],
   "caption": "겹이 보이는 납작빵 다빙",
   "type": "image/webp",
   "width": 600,
   "height": 610,
   "sha256": "8ef75d10425df7de33056952203f49197ad45cf78dc5fb33dfcc47fa387c2f75",
   "bytes": 76974
  },
  {
   "id": "b13-wonton",
   "book": "B13",
   "targets": [
    "stop:breakfast2",
    "stop:prep3",
    "stop:pack"
   ],
   "caption": "국물에 담아 먹는 훈툰(완탕)",
   "type": "image/webp",
   "width": 470,
   "height": 620,
   "sha256": "a495630491f401fbb6e6319fa41ead69dc99137993b6179ff0f28add52d96204",
   "bytes": 79540
  },
  {
   "id": "b13-tea-eggs",
   "book": "B13",
   "targets": [
    "stop:breakfast2",
    "stop:prep3",
    "stop:pack"
   ],
   "caption": "껍질째 차에 조린 달걀",
   "type": "image/webp",
   "width": 520,
   "height": 680,
   "sha256": "659663b1b7c6fd95923274b5ff5c91e33a763af31aa12d010cd0df71fedca4c5",
   "bytes": 82818
  },
  {
   "id": "b39-bund-domed-bank",
   "book": "B39",
   "targets": [
    "stop:bund"
   ],
   "caption": "둥근 지붕과 기둥이 보이는 와이탄 12호 옛 은행 건물",
   "type": "image/webp",
   "width": 950,
   "height": 524,
   "sha256": "fb59eda0e99732b68243b5a997cfad83083e77c833c1247e0597796d21c1fa5a",
   "bytes": 93090
  },
  {
   "id": "b40-bund-peace-roof",
   "book": "B40",
   "targets": [
    "stop:bund"
   ],
   "caption": "와이탄 20호 화평호텔의 뾰족한 지붕",
   "type": "image/webp",
   "width": 496,
   "height": 820,
   "sha256": "e829d070958f88e848c5707b7bc7430fe55d91d994ab9820cea47b998ee6ef28",
   "bytes": 65798
  },
  {
   "id": "b63-alley-tables",
   "book": "B63",
   "targets": [
    "stop:tian"
   ],
   "caption": "톈쯔팡 골목에 놓인 테이블과 의자",
   "type": "image/webp",
   "width": 542,
   "height": 820,
   "sha256": "ed0c957e388b48b09411c76c5bfa893c0be9b5c1dc7809e5fd11d5ecabf692b5",
   "bytes": 146112
  },
  {
   "id": "b68-kezhi-garden",
   "book": "B68",
   "targets": [
    "stop:garden"
   ],
   "caption": "과식원 안쪽의 나무와 누각",
   "type": "image/webp",
   "width": 950,
   "height": 520,
   "sha256": "9f00ae624c2c6a0912bb12b06235b1b8d8df3d92bde9abc27a8dddd2b01f92b6",
   "bytes": 170402
  },
  {
   "id": "b68-kezhi-pavilion",
   "book": "B68",
   "targets": [
    "stop:garden"
   ],
   "caption": "굽은 처마가 눈에 띄는 과식원 건물",
   "type": "image/webp",
   "width": 610,
   "height": 810,
   "sha256": "f1512fbed3adcad38d77152e3d5a33f552d6f0b91e0503e7827beccbd88dbf20",
   "bytes": 136076
  }
 ]
};
