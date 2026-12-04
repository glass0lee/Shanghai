/* v2.11 사진 수첩 자료 — 「어른용과 아이용 전환 시안」의 장소 사진·스티커·이야기·도장 문구.
   일정 순서·시각·이름은 앱 일정 자료(trip-content.js)를 따르고, 여기에는 사진 카드에만 쓰는 문구를 둬요.
   사진·스티커·음성 파일: media/notebook/photo-<id>.webp · sticker-<id>.webp · audio-<id>.mp3
   앱 방문 도장 11곳 모두 그림 도장(stamp-<id>.webp)이 있어요. 첫날 세 곳은 v2.11, 나머지 여덟 곳은 v2.14에 받은 그림이에요. */
const NB = {
 "cards": {
  "bag": {
   "kidName": "우리 호텔",
   "name": "진장 호텔",
   "prompt": "우리 호텔 문을 찾아볼까?",
   "text": "여기가 우리 가족이 묵을 호텔이에요. 무거운 짐은 잠깐 맡겨 두고 가요. 돌아올 때 알아볼 수 있게 입구를 한번 살펴볼까요?",
   "label": "호텔 앞, 2015년",
   "alt": "메트로폴로 진장 호텔의 2015년 외관",
   "memo": "가방 두고 가볍게 출발!",
   "zh": "南京饭店",
   "imprint": true,
   "credit": {
    "author": "Livelikerw",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "source": "https://commons.wikimedia.org/wiki/File:Nankin_Hotel_Shanghai.JPG"
   }
  },
  "lunch1": {
   "kidName": "정대광장",
   "name": "정대광장",
   "prompt": "찜통 안에 뭐가 들었을까?",
   "text": "강을 건너 정대광장에 왔어요. 점심을 먹고 나면 둥근 공이 달린 높은 탑을 보러 갈 거예요.",
   "label": "정대광장 안에서",
   "alt": "정대광장 안에서 올려다본 층별 난간",
   "memo": "점심은 6층에서!",
   "zh": "正大广场",
   "imprint": true,
   "credit": {
    "author": "RBMK-1500 at de.wikipedia",
    "license": "CC BY-SA 3.0 de",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/de/deed.en",
    "source": "https://commons.wikimedia.org/wiki/File:Super_Brand_Mall_in_Shanghai.jpg"
   }
  },
  "pearl": {
   "kidName": "동방명주",
   "name": "동방명주",
   "prompt": "동그란 전망대를 찾아봐!",
   "text": "동방명주를 아래에서 올려다보세요. 탑에 동그란 구슬처럼 생긴 부분이 보여요. 가장 큰 구슬은 어디에 있나요?",
   "label": "동방명주의 밤",
   "alt": "둥근 전망대가 빛나는 동방명주의 야경",
   "memo": "둥근 전망대를 찾아봐!",
   "zh": "东方明珠",
   "imprint": true,
   "credit": {
    "author": "Römert",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Oriental_Pearl_Tower,_Shanghai,_at_night.JPG"
   }
  },
  "garden": {
   "kidName": "과식원",
   "name": "과식원",
   "prompt": "연못 속 정자를 찾아봐!",
   "text": "과식원은 주가각의 옛 정원이에요. 연못을 들여다보면 나무와 정자 지붕이 물속에도 하나 더 있는 것처럼 보여요.",
   "label": "과식원의 돌다리",
   "alt": "과식원의 돌다리 · 주가각 과식원의 연못에 돌다리가 놓여 있어요.",
   "zh": "课植园",
   "imprint": true,
   "credit": {
    "author": "Marek Śliwecki",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Zhujiajiao_-_Stone_Arch_Bridge_and_Pavilion_at_Kezhi_Garden.jpg"
   }
  },
  "boat": {
   "kidName": "주가각 나룻배",
   "name": "주가각 나룻배",
   "prompt": "다리 밑으로 지나가 볼까?",
   "text": "작은 배를 타고 다리 아래를 지나가요. 물 위에 비친 다리를 보세요. 배가 지나가니까 모양이 어떻게 달라지나요?",
   "label": "주가각 물길의 나룻배",
   "alt": "주가각 물길의 나룻배 · 물길에 지붕 달린 나룻배가 모여 있어요. 선착장은 현장의 课植园码头 표지로 확인하세요.",
   "zh": "朱家角",
   "imprint": true,
   "credit": {
    "author": "Shanghai killer whale (Cameraton Cleric)",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Zhujiajiao_boats.jpg"
   }
  },
  "yuyuan": {
   "kidName": "예원 구곡교",
   "name": "예원 구곡교",
   "prompt": "다리가 몇 번 꺾일까?",
   "text": "예원 상가에는 여러 번 꺾이는 다리가 있어요. 구곡교에서 걷는 방향을 바꿀 때마다 물 위에 있는 찻집의 다른 쪽이 보여요.",
   "label": "밤의 구곡교",
   "alt": "밤의 구곡교 · 예원 일대 구곡교에서 난간이 여러 번 꺾이는 모습을 볼 수 있어요.",
   "zh": "九曲桥",
   "imprint": true,
   "credit": {
    "author": "MiLu24",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Jiuqu_bridge.JPG"
   }
  },
  "gov": {
   "kidName": "임시정부 청사",
   "name": "임시정부 청사",
   "prompt": "벽돌집 문을 찾아봐!",
   "text": "이곳은 대한민국 임시정부 청사예요. 우리나라가 일본의 지배를 받던 때, 독립운동가들은 상하이에 모여 우리나라의 독립을 위해 일했어요.",
   "label": "벽돌 건물의 출입문",
   "alt": "벽돌 건물의 출입문 · 상하이 임시정부 청사에서 찍은 출입문 사진이에요. 현장 출입구와 관람 동선은 달라질 수 있어요.",
   "zh": "临时政府",
   "imprint": true,
   "credit": {
    "author": "Ericmetro",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Entrance_of_Provisional_Government_of_ROK_in_Shanghai.JPG"
   }
  },
  "tian": {
   "kidName": "티엔즈팡 골목",
   "name": "티엔즈팡 골목",
   "prompt": "골목에서 어떤 가게가 보이니?",
   "text": "티엔즈팡에는 작은 가게와 공방이 골목골목 숨어 있어요. 어른 손을 잡고 걷다가 마음에 드는 가게 그림을 찾아보세요.",
   "label": "티엔즈팡 골목",
   "alt": "티엔즈팡 골목 · 건물 사이의 좁은 골목을 담은 사진이에요. 유모차 두 대로 이동할 때 길의 폭을 가늠해 보세요.",
   "zh": "田子坊",
   "imprint": true,
   "credit": {
    "author": "Benlisquare",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Tianzifang_alleyway.jpg"
   }
  },
  "zooland": {
   "kidName": "주토피아",
   "name": "주토피아",
   "prompt": "주디와 닉, 출동할까?",
   "text": "여기는 주토피아예요. 핫 퍼슈트에서는 경찰관 주디와 닉을 만나요. 두 친구와 함께 출동할 준비가 됐나요?",
   "label": "주디와 닉",
   "alt": "주디와 닉 · 경찰복을 입은 주디와 닉이 상자 옆에 서 있어요.",
   "zh": "动物城",
   "imprint": true,
   "credit": {
    "author": "Martin Lewison",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Zootopia_Shanghai_Disneyland_01.jpg"
   }
  },
  "walk4": {
   "kidName": "난징동루 산책",
   "name": "난징동루 산책",
   "prompt": "어젯밤에 본 간판이 있니?",
   "text": "아침 난징동루는 저녁과 어떻게 다를까요? 산책을 나간다면 어젯밤에 보았던 간판을 다시 찾아봐요.",
   "label": "아침의 난징동루",
   "alt": "상점이 문을 열기 전 한산한 아침의 난징동루 보행가 · 2024년 4월 촬영",
   "zh": "南京东路",
   "imprint": true,
   "credit": {
    "author": "Chainwit.",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:2024-Apr_Shanghai_East_Nanjing_Road_morning_01.jpg",
    "changes": "크기 축소 및 WebP 변환"
   }
  },
  "out": {
   "kidName": "호텔에 작별 인사",
   "name": "호텔에 작별 인사",
   "prompt": "우리 가방이 다 모였을까?",
   "text": "호텔에 인사를 하고 푸동공항으로 출발해요. 처음 도착했을 때 보았던 공항을 오늘은 반대 방향으로 지나가요.",
   "label": "호텔 앞, 2015년",
   "alt": "메트로폴로 진장 호텔의 2015년 외관",
   "zh": "再见上海",
   "imprint": true,
   "credit": {
    "author": "Livelikerw",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "source": "https://commons.wikimedia.org/wiki/File:Nankin_Hotel_Shanghai.JPG"
   }
  }
 },
 "spreads": [
  [
   "bag",
   "lunch1",
   "pearl"
  ],
  [
   "garden",
   "boat",
   "yuyuan"
  ],
  [
   "gov",
   "tian",
   "zooland"
  ],
  [
   "walk4",
   "out"
  ]
 ]
};
/* 아이용 홈 제목(시안) */
NB.kidTitles = ["상하이야, 안녕!", "물길 위의 작은 배", "주디와 닉을 만나요", "다시 집으로"];
/* 현장 종이 도장: 실제 장소와 방문 후기 링크(시안 「종이 도장 찾으러」). 앱 도장과 따로 보여 줘요. */
NB.field = [
 { day: 0, title: "와이탄 · 천이광장 관광안내소", tag: "수집가가 찍은 도장 사진 · 중국어",
   body: ["와이탄에 도착하면 <b lang=\"zh-CN\">外滩陈毅广场旅游咨询服务中心</b> 안내 데스크를 찾아보세요. 수집가 C &amp; Y가 2023년 10월 16일 이곳에서 찍은 빨간 원형 도장과 검은 건물 도장을 사진으로 남겼어요. 상하이시 관광 여권 도장 장소에도 올라 있어요."],
   addr: "上海市黄浦区中山东一路341号",
   links: [["수집한 도장 사진", "https://www.chuor.org/zh/page/上海旅游咨询服务中心"], ["상하이시 주소 안내", "https://cmp.whlyj.sh.gov.cn/CMP/tpr_view.ac?id=269c1a91303e40e5819e662d6e6a8871"]] },
 { day: 1, title: "주가각 · 대청우체국", tag: "엽서에 소인을 찍은 방문기 · 중국어",
   body: ["나룻배를 타는 날, <b lang=\"zh-CN\">大清邮局</b> 안에서 아이가 고른 엽서에 소인을 찍어 보세요. 2026년 4월에 올라온 방문기에는 전시실 한쪽 나무 책상에서 엽서를 쓰고 붉은 소인을 남긴 장면이 나와요. 다른 방문자도 이곳에서 도장 찍기를 즐겼다고 했어요.", "관광지 공식 안내 시간은 10:00~18:00예요. 일반 수첩 사용과 엽서·우편 비용은 창구에서 물어보세요."],
   addr: "上海市青浦区朱家角镇西湖街35号",
   links: [["엽서에 찍은 방문기", "https://www.sohu.com/a/1012998972_122719235"], ["방문자 인터뷰", "https://www.thepaper.cn/newsDetail_forward_30720561"], ["우체국 위치·운영시간", "https://www.zhujiajiao.com/cn/play/44_1022_1458.html"]] },
 { day: 2, title: "디즈니랜드 · 주토피아", tag: "다섯 살 아이와 모은 후기 · 일본어",
   body: ["다섯 살 아이와 <b>매직 패스포트</b> 도장을 모은 가족의 기록이 있어요. 별도의 방문자가 주토피아 도장 위치를 <b>주디·닉을 만나는 곳 옆 주토피아 스테이션</b>으로 적었어요. 핫 퍼슈트를 타고 주토피아 거리를 볼 때 들르기 좋아요.", "전용 패스포트는 구매하는 기념품이에요. 그날 기계 위치와 작동 여부는 구역 직원에게 물어보세요."],
   addr: "",
   links: [["다섯 살 가족 방문기", "https://note.com/sane_sheep4890/n/nb8f5f12e29c2"], ["주토피아 기계 위치 후기", "https://www.trip.com/moments/poi-zootopia-143192731/#:~:text=Next%20to%20the%20Judy"], ["한국어 패스포트 후기", "https://www.myrealtrip.com/community/posts/26923"]] }
];
NB.nearby = { title: "동방명주 근처 · 상하이시 안내 2곳",
  places: [["동방명주 관광버스 안내소", "都市观光巴士东方明珠服务亭", "陆家嘴环路1416号（甲）"], ["둬윈서점 플래그십점", "", "상하이타워 52층 · 银城中路501号52楼"]],
  note: "상하이시가 안내한 공식 관광 여권 도장 장소예요. 두 지점에서 직접 찍었다는 방문 후기는 이번 조사에서 확인하지 못했어요. 공식 여권은 구입해야 해요.",
  link: ["상하이시 안내 보기", "https://cmp.whlyj.sh.gov.cn/CMP/tpr_view.ac?id=269c1a91303e40e5819e662d6e6a8871"] };
NB.ask = { zh: "请问，在哪里可以盖纪念章？\n可以盖在孩子自己的本子上吗？", ko: "기념 도장은 어디에서 찍나요? 아이가 가져온 수첩에도 찍을 수 있나요?" };
NB.artNote = "장소 사진은 화면에 맞춰 일부 잘라 표시했어요. 홍등과 장소 스티커는 장식용 일러스트예요. 호텔 현관과 딤섬 그림은 여행 폴더의 호텔·식사 아이콘을 활용했어요. 앱 방문 도장 열한 가지는 가족 여행용으로 새로 그린 도안이에요. 손글씨는 나눔손글씨 펜(SIL Open Font License 1.1)이에요.";
