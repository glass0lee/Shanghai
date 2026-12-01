/* v2.5 화면 자료: 식당 대표 음식·그림, 날짜별 표지와 아이용 그림, 장소 지역, 홈 인사, 호텔 객실.
   여기 적은 값은 화면 표시용이에요. 일정·주문·바우처의 원래 자료(trip-content.js)는 바꾸지 않아요. */

/* ── 식당·카페·간식 가게: 지점 ID → [대표 음식 그룹, 카드 둘째 줄(음식 1~3개)] ──
   지점 ID로만 정해요(이름 문자열·첫 메뉴·주문 수량으로 추측하지 않아요). 순서와 분류는 날짜·식사 기록과 무관해요. */
const shopGroupOrder = ["만두·딤섬", "훠궈", "양꼬치", "중국 가정식·요리", "면·한 끼 식사", "밀크티·차·카페", "디저트·간식"];
const shopMeta = {
  dim: ["만두·딤섬", "홍미창펀 · 찐 새우 하가우"],
  dimXtd: ["만두·딤섬", "홍미창펀 · 하가우"],
  nanxiang: ["만두·딤섬", "빨대만두 · 새우 샤오롱바오"],
  hopeKaweh: ["만두·딤섬", "게살 샤오롱바오 · 우육면"],
  yang: ["만두·딤섬", "돼지고기 성젠 · 새우 성젠"],
  ytDumpling: ["만두·딤섬", "돼지고기 성젠 · 돼지고기·새우 성젠"],
  hotpot: ["훠궈", "소고기 훠궈 · 소고기 완자"],
  haidilaoPeople: ["훠궈", "훠궈 · 소고기 · 새우완자"],
  haidilaoBund: ["훠궈", "훠궈"],
  lamb: ["양꼬치", "양꼬치 · 옥수수알꼬치"],
  fei: ["중국 가정식·요리", "고추 돼지고기볶음 · 양배추볶음"],
  dongbei: ["중국 가정식·요리", "꿔바로우 · 마파두부"],
  ytGrand: ["중국 가정식·요리", "훙사오러우 · 마파두부"],
  yulan: ["중국 가정식·요리", "메이간채 훙사오러우 · 파기름 비빔면"],
  laoji: ["중국 가정식·요리", "상하이식 생선튀김 · 술에 재운 민물게(어른용)"],
  crab: ["중국 가정식·요리", "게살국수 · 트러플 게살밥"],
  weishui: ["중국 가정식·요리", "민물새우볶음 · 뱅어달걀볶음"],
  ytFish: ["중국 가정식·요리", "카오위(생선구이)"],
  chicken: ["중국 가정식·요리", "백참계(삶은 닭) · 닭죽"],
  dashidai: ["면·한 끼 식사", "고기국수 · 달걀 올린 짜장면"],
  ytPancake: ["면·한 끼 식사", "잡곡전병"],
  pvk: ["면·한 끼 식사", "토마토 치즈 피자 · 어린이 세트"],
  bbq: ["면·한 끼 식사", "바비큐 돼지갈비 · 해적 모둠 세트"],
  chagee: ["밀크티·차·카페", "백아절현 · 자스민 밀크티"],
  chageeZhengda: ["밀크티·차·카페", "백아절현 · 자스민 밀크티"],
  chageeDept: ["밀크티·차·카페", "백아절현 · 자스민 밀크티"],
  chageeYuyuan: ["밀크티·차·카페", "백아절현 · 자스민 밀크티"],
  ytAhma: ["밀크티·차·카페", "쌀모찌 밀크티"],
  firstTea: ["밀크티·차·카페", "금목서 아이스티 · 다과"],
  apoTea: ["밀크티·차·카페", "전통 찻집 · 차"],
  huxin: ["밀크티·차·카페", "전통 찻집 · 차"],
  books: ["밀크티·차·카페", "52층 서점 카페 · 음료"],
  victor: ["밀크티·차·카페", "카페 · 음료"],
  shen: ["디저트·간식", "코코넛 흑임자 떡 · 쑥팥떡"],
  holiZhengda: ["디저트·간식", "수건케이크(毛巾卷)"],
  holiRiyue: ["디저트·간식", "수건케이크(毛巾卷)"],
  paris: ["디저트·간식", "빵 · 디저트"],
  sweets3: ["디저트·간식", "과자 · 간식(디즈니 파크 안)"]
};
const shopNoMenu = "메뉴는 매장에서 확인해 주세요";
/* 대표 음식 그림(지점 ID 기준). 없는 지점과 '어디서 먹을까'를 고르는 끼니 핀은 중립 식사 기호를 써요. */
const shopIconFiles = {
  dim: "media/icons/meal-icon.webp", dimXtd: "media/icons/meal-icon.webp",
  haidilaoPeople: "media/icons/food-hotpot.webp", haidilaoBund: "media/icons/food-hotpot.webp",
  chageeZhengda: "media/icons/jasmine-milk-tea.webp", chageeDept: "media/icons/jasmine-milk-tea.webp", chageeYuyuan: "media/icons/jasmine-milk-tea.webp",
  lamb: "media/icons/food-lamb-skewers.webp",
  hotpot: "media/icons/food-hotpot.webp",
  yang: "media/icons/food-shengjian.webp", ytDumpling: "media/icons/food-shengjian.webp",
  crab: "media/icons/food-crab-noodles.webp",
  fei: "media/icons/food-stirfry.webp",
  dashidai: "media/icons/food-noodles.webp",
  chagee: "media/icons/jasmine-milk-tea.webp"
};
const neutralMeal = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3v8a2 2 0 0 0 4 0V3"/><path d="M8 3v18"/><path d="M17 3c-2 2-3 5-3 9h3z"/><path d="M17 3v18"/></svg>';
/* 이름이 옆에 있으니 그림은 화면 낭독에서 빼요(alt="") */
function shopIconHTML(id, cls) {
  const f = shopIconFiles[id];
  return f ? '<img class="' + (cls || "shop-ico") + '" src="' + H(f) + '" alt="" width="48" height="48">' : '<span class="' + (cls || "shop-ico") + ' neutral" aria-hidden="true">' + neutralMeal + '</span>';
}
const isShop = id => Object.prototype.hasOwnProperty.call(shopMeta, id);
const shopName = id => (food[id] && food[id][0]) || (nearbyPlaces[id] && nearbyPlaces[id][0]) || id;
const shopWhere = id => (food[id] && food[id][2]) || (nearbyPlaces[id] && nearbyPlaces[id][1]) || "";
/* 아이용 식당 카드의 한 문장 */
const kidShopLine = {
  lamb: "꼬치에 꿴 고기를 불에 구워 먹는 곳이에요.",
  hotpot: "보글보글 끓는 냄비에 고기와 채소를 넣어 먹는 곳이에요.",
  dim: "작은 찜통에 담긴 만두를 먹는 곳이에요.", dimXtd: "작은 찜통에 담긴 만두를 먹는 곳이에요.",
  yang: "밑이 바삭한 군만두 ‘성젠’을 먹는 곳이에요.", ytDumpling: "밑이 바삭한 군만두 ‘성젠’을 먹는 곳이에요.",
  crab: "게살을 얹은 국수를 먹는 곳이에요.",
  fei: "큰 팬에 볶은 고기와 채소를 밥이랑 먹는 곳이에요.",
  dashidai: "따뜻한 국수를 먹는 곳이에요.",
  chagee: "꽃향기가 나는 밀크티를 마시는 곳이에요.",
  firstTea: "강이 보이는 찻집에서 차와 과자를 먹는 곳이에요.",
  ytGrand: "할머니 집밥 같은 상하이 음식을 먹는 곳이에요."
};

/* ── 날짜별 표지·아이용 그림(삽화). 실제 사진 장수에는 넣지 않아요. ── */
const artBank = {
  cover0: { file: "media/art/day-01-pudong.webp", title: "첫째 날 그림 · 푸동에서 와이탄까지", alt: "동방명주와 서점, 와이탄 저녁 풍경을 그린 그림", w: 640, h: 954 },
  cover1: { file: "media/art/day-02-zhujiajiao.webp", title: "둘째 날 그림 · 주가각", alt: "물길과 돌다리, 나룻배가 있는 수향마을 그림", w: 640, h: 1147 },
  cover2: { file: "media/art/day-03-xintiandi.webp", title: "셋째 날 그림 · 신천지에서 디즈니로", alt: "벽돌집 골목과 돌문, 디즈니 성을 그린 그림", w: 640, h: 954 },
  cover3: { file: "media/art/day-04-nanjing.webp", title: "넷째 날 그림 · 난징동루와 공항", alt: "난징동루 가게들과 호텔 앞 여행 가방, 공항 창밖 비행기를 그린 그림", w: 640, h: 954 },
  tracks: { file: "media/art/animal-tracks.webp", title: "발자국 찾아보기", alt: "모래 위에 찍힌 큰 발자국 세 개와 새 발자국, 노란 깃털 그림", w: 960, h: 644 },
  towerSketch: { file: "media/art/pearl-sketchbook.webp", title: "스케치북에 그린 동방명주", alt: "스케치북에 파란 크레용으로 그린 동방명주 탑", w: 560, h: 560 },
  castleLine: { file: "media/coloring/disneyland-castle-coloring.png", title: "디즈니 성 그림", alt: "뾰족한 탑과 깃발이 있는 성 선 그림", w: 900, h: 900 },
  boatLine: { file: "media/coloring/water-town-boat-coloring.png", title: "나룻배 그림", alt: "지붕이 있는 나룻배 선 그림", w: 1000, h: 1000 },
  patrolLine: { file: "media/coloring/zootopia-patrol-car-coloring.png", title: "순찰차 그림", alt: "주토피아 순찰차 선 그림", w: 1000, h: 1000 },
  airlinerLine: { file: "media/coloring/airliner-coloring.png", title: "비행기 그림", alt: "여객기 선 그림", w: 1000, h: 1000 }
};
/* 아이용 장소 카드에 붙는 그림: [그림 ID, 버튼·제목, 종류(inline=카드에 바로 보임, open=눌러서 크게)] */
const kidArt = {
  flightout: [["airlinerLine", "비행기 그림 크게 보기", "open"]],
  pearl: [["towerSketch", "스케치북에 그린 동방명주", "inline"]],
  boat: [["boatLine", "배 그림 크게 보기", "open"]],
  disney: [["castleLine", "성 그림 크게 보기", "open"]],
  zooland: [["patrolLine", "순찰차 그림 크게 보기", "open"]],
  break3: [["tracks", "발자국 찾아보기", "inline"]]
};
function artHTML(key) {
  const a = artBank[key]; if (!a) return '<p class="empty">그림을 찾지 못했어요.</p>';
  return '<h2>' + H(a.title) + '</h2><p class="muted">그림이에요. 실제 사진은 장소 안내의 사진에서 볼 수 있어요.</p><details class="map-detail"><summary>더 크게 보기</summary><div class="map-scroll"><img src="' + H(a.file) + '" alt="' + H(a.alt) + ' 확대" width="' + a.w + '" height="' + a.h + '"></div></details><img class="map-fit art-full" id="artImage" src="' + H(a.file) + '" alt="' + H(a.alt) + '" width="' + a.w + '" height="' + a.h + '">';
}
function kidArtHTML(id) {
  return (kidArt[id] || []).map(([key, label, how]) => {
    const a = artBank[key];
    if (how === "inline") return '<section class="kid-card kid-art" aria-label="' + H(label) + '"><h3>' + H(label) + '</h3><button class="kid-artbtn" data-act="art" data-id="' + key + '" aria-label="' + H(label) + ' 크게 보기"><img src="' + H(a.file) + '" alt="' + H(a.alt) + '" width="' + a.w + '" height="' + a.h + '" loading="lazy"></button><p class="kid-story">그림을 누르면 크게 볼 수 있어요.</p></section>';
    return '<div class="kid-row kid-artrow"><button class="kid-btn kid-artopen" data-act="art" data-id="' + key + '"><img src="' + H(a.file) + '" alt="" width="56" height="56" loading="lazy">' + H(label) + '</button></div>';
  }).join("");
}

/* ── 장소 목록의 지역 ── */
const stopRegion = {
  flightout: "푸동공항", maglev: "푸동", bag: "난징동루", lunch1: "루자주이", pearl: "루자주이", tower: "루자주이", tunnel: "루자주이", bund: "와이탄", nanjing: "난징동루", home1: "난징동루",
  breakfast2: "난징동루", gozhou: "주가각", garden: "주가각", boat: "주가각", bridge: "주가각", tea: "주가각", van2: "예원", yuyuan: "예원", bfc: "와이탄 남쪽", bfcview: "와이탄 남쪽",
  sub: "신천지", gov: "신천지", xintiandi: "신천지", walk3: "티엔즈팡", tian: "티엔즈팡", hotpot: "티엔즈팡", meet3: "티엔즈팡", van: "티엔즈팡",
  disney: "디즈니랜드", zooland: "디즈니랜드", parade: "디즈니랜드", break3: "디즈니랜드", familyrides: "디즈니랜드", tree: "디즈니랜드", caval: "디즈니랜드", castle: "디즈니랜드",
  walk4: "난징동루", shop: "난징동루", airport: "푸동공항", flyhome: "푸동공항"
};
/* 같은 장소(같은 중국어 이름)를 한 카드로 모을 때: [대표로 여는 일정, 카드 이름] */
const placeGroupInfo = { "上海浦东国际机场1号航站楼": ["airport", "푸동공항 제1터미널"], "日月光中心广场": ["meet3", "일월광중심 광장 · 밴 타는 곳"], "南京路步行街": ["nanjing", "난징동루 보행가"] };

/* ── 홈 인사: 그날의 대표 장소를 미리 쓴 문장 ── */
const dayGreeting = [
  { adult: "동방명주와 와이탄을 둘러봐요.", kid: "빠른 기차를 타고 동방명주에 갈 거야!" },
  { adult: "주가각을 둘러보고 저녁엔 예원에 가요.", kid: "주가각에 갈 거야!" },
  { adult: "임시정부 청사에 들렀다가 디즈니랜드에 가요.", kid: "주토피아에 갈 거야!" },
  { adult: "난징동루를 산책하고 푸동공항에서 집으로 가요.", kid: "비행기를 타고 집에 갈 거야!" }
];
const kidDayNames = ["첫째 날", "둘째 날", "셋째 날", "넷째 날"];
function loadNames() { try { const n = JSON.parse(localStorage.getItem("shTripNames") || "{}"); return { adult: String(n.adult || "").slice(0, 12), kid: String(n.kid || "").slice(0, 12) }; } catch { return { adult: "", kid: "" }; } }
function saveNames(n) { try { localStorage.setItem("shTripNames", JSON.stringify(n)); return true; } catch { return false; } }
const shanghaiToday = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Shanghai", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
/* 어른: 이름+님(한 번만). 아이: 받침 있으면 ‘아’, 없으면 ‘야’, 한글이 아니면 쉼표. */
function callName(m, raw) {
  const name = String(raw || "").trim(); if (!name) return "";
  if (m === "adult") return name.replace(/\s*님$/, "") + "님, ";
  const c = name.charCodeAt(name.length - 1);
  if (c >= 0xac00 && c <= 0xd7a3) return name + ((c - 0xac00) % 28 ? "아, " : "야, ");
  return name + ", ";
}
function greetingText(m, dayIndex, names) {
  const d = days[dayIndex], isToday = "2026-" + d.date.replace(".", "-") === shanghaiToday();
  const [mm, dd] = d.date.split(".");
  return callName(m, (names || loadNames())[m]) + (isToday ? "오늘은 " : Number(mm) + "월 " + Number(dd) + "일엔 ") + dayGreeting[dayIndex][m];
}

/* ── 호텔 바우처: 객실 2실, 원본 4개(파일 수와 객실 수는 따로 세요) ── */
const hotelStay = {
  name: "메트로폴로 진장 호텔 클래시크(상하이 난징동루)",
  checkin: "12월 26일 14:00 이후 체크인", checkout: "12월 29일 12:00 이전 체크아웃", nights: "3박 · 식사 불포함",
  cap: "바우처에는 객실마다 ‘정원 최대 3명 · 성인 최대 2명’이라고 적혀 있어요. 가족 7명(아이 셋)이 두 객실에 묵을 수 있는지는 바우처만으로 알 수 없어요. 호텔에 확인해 주세요."
};
const hotelRooms = { A: ["객실 1", "디럭스 투베드룸 · 싱글 침대 2개"], B: ["객실 2", "부티크 비즈니스룸 · 퀸침대 1개"] };
/* 가족이 받은 원본의 파일 이름 → [객실, 언어]. 1-2CN.pdf는 이름과 달리 한국어 원본이에요(내용 확인 결과). */
const hotelFileMap = { "1-1.pdf": ["A", "ko"], "1-1cn.pdf": ["A", "zh"], "1-2.pdf": ["B", "ko"], "1-2cn.pdf": ["B", "ko"] };
const hotelFileKey = name => String(name || "").trim().toLowerCase().replace(/\s*\(\d+\)(?=\.pdf$)/, "").replace(/\s+/g, "");
const langName = { ko: "한국어", zh: "중국어" };
