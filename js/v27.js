/* v2.7: 후기·출처 한 번만 · 일정별 내 메모 · 체인 지점과 쇼핑리스트 · 예약/줄서기 안내 · 메뉴/교통 단계 사진 연결
   일정 53개(days)와 주문·바우처·시간·먹은 기록의 저장 형식은 건드리지 않아요. 여기서 추가하는 곳은 모두 선택 후보예요. */

/* ───────── 화면에서 빼는 추천(스타벅스 세 곳). 원자료는 trip-content.js에 기록용으로 남아 있어요. ───────── */
const hiddenShops = new Set(["railCoffee", "xcoffee", "coffee4"]);
for (const g of Object.values(placeGuides)) if (g.places) g.places = g.places.filter(k => !hiddenShops.has(k));
for (const g of Object.values(placeGuides)) if (typeof g.sources === "string") g.sources = g.sources.split(" ").filter(k => !(placeReferences[k] && /스타벅스|星巴克|starbucks/i.test(placeReferences[k].join(" ")))).join(" ") || undefined;   // 출처 목록의 스타벅스 지점 링크도 함께 빼요
placeGuides.tea.points = placeGuides.tea.points.map(p => /스타벅스/.test(p) ? "가족 일정은 강남제일다루예요. 옛 건물을 더 보고 싶다면 아포차루도 가까운 대안이에요." : p);

/* ───────── 새 출처 ───────── */
Object.assign(placeReferences, {
  ref_hdl_people: ["고덕지도 · 하이디라오 인민광장점", "https://www.amap.com/place/B0FFHCZJ95"],
  ref_hdl_triple: ["트리플 · 하이디라오 제일백화점 지점 안내(예약 가능 표기)", "https://triple.guide/restaurants/2ae69e41-7a82-44c4-891c-cb744cf8ebe8"],
  ref_hdl_blog: ["한국어 방문기 · 난징동루 하이디라오", "https://herematzip.tistory.com/9"],
  ref_hdl_app: ["하이디라오 공식 앱 소개(Android)", "https://app.meizu.com/apps/public/detail?package_name=com.haidilao"],
  ref_hdl_bund: ["고덕지도 · 하이디라오 와이탄점", "https://www.amap.com/place/B0FFKKRXAZ"],
  ref_lamb_queue: ["한국어 방문기 · 헌지우이첸 제일백화점점 위챗 대기", "https://mstgr91.com/shanghai-henjiuyiqian-lamb-skewers-review/"],
  ref_qz_guide: ["한국어 쇼핑 안내 · 칭즈 핸드크림", "https://www.trvlogue.com/ko/shanghai-qingzhi-hand-cream-guide"],
  ref_qz_zhengda: ["고덕지도 · 칭즈 정대광장점", "https://www.amap.com/place/B0K32H7UVU"],
  ref_qz_nanjing: ["고덕지도 · 칭즈 난징동루점", "https://www.amap.com/place/B0JUYOODHP"],
  ref_qz_yuyuan: ["고덕지도 · 칭즈 예원점", "https://www.amap.com/place/B0LAJ5T5EI"],
  ref_qz_t1: ["고덕지도 · 칭즈 티엔즈팡 1호점", "https://www.amap.com/place/B0J0NU9HSU"],
  ref_qz_t3: ["고덕지도 · 칭즈 티엔즈팡 3호점", "https://www.amap.com/place/B0LA6S7CH2"],
  ref_qz_t4: ["고덕지도 · 칭즈 티엔즈팡 4호점", "https://www.amap.com/place/B0H6LRFR8B"],
  ref_holi_zhengda: ["고덕지도 · 홀리랜드 정대광장점", "https://www.amap.com/place/B0I11S6ZRL"],
  ref_holi_riyue: ["주소 안내 · 홀리랜드 일월광점", "https://sh.city8.com/cater/8da6x7794jiwb830cd"],
  ref_holi_blog: ["한국어 현장 구매 후기 · 홀리랜드 일월광점 수건케이크", "https://mystory0288.tistory.com/entry/%EC%A4%91%EA%B5%AD-%EC%83%81%ED%95%98%EC%9D%B4-%EC%97%AC%ED%96%89-7%ED%83%84-%EB%9A%9C%EB%B2%85%EC%9D%B4-%EC%BB%A4%ED%94%8C%EC%9D%98-%EC%A4%91%EA%B5%AD-%EC%97%AC%ED%96%89-%EB%84%B7%EC%A7%B8-%EB%82%A0-%EC%BD%94%EC%8A%A4%ED%99%80%EB%A6%AC%EB%9E%9C%EB%93%9C%ED%8B%B0%EC%97%94%EC%A6%88%ED%8C%A1-%EB%B8%94%EB%9E%9C%EB%B2%84%EB%8B%88%ED%97%8C%EC%A7%80%EC%9A%B0%EC%9D%B4%EC%B9%98%EC%97%94-%EC%96%91%EA%BC%AC%EC%B9%98-%ED%9B%84%EA%B8%B0"],
  ref_cg_zhengda: ["고덕지도 · 차지 정대광장점", "https://www.amap.com/place/B0K6GP1XLZ"],
  ref_cg_dept: ["고덕지도 · 차지 제일백화점점", "https://www.amap.com/place/B0KBBHJUH8"],
  ref_cg_yuyuan: ["고덕지도 · 차지 예원점", "https://ditu.amap.com/place/B0J04S4AEA"],
  ref_rt_official: ["따룬파 공식 지점 정보 · 핑싱관점", "https://www.rt-mart.com/stores/store-info?storeId=1055"],
  ref_rt_amap: ["고덕지도 · 따룬파 핑싱관점", "https://www.amap.com/place/B00155MQ8D"],
  ref_rt_gov: ["상하이시 한국어 안내 · 따룬파에서 산 간식", "https://korean.shanghai.gov.cn/ko-EditorsPick-travelinshanghai/20260114/767836adc24d42be921f2fd547a4a8a1.html"],
  ref_pearl_gov: ["상하이시 한국어 안내 · 동방명주", "https://korean.shanghai.gov.cn/ko-PlacestoGo/20240319/596f96f132454241bebe9685ecae98cc.html"],
  ref_museum_visit: ["푸둥미술관 공식 위치·입장 안내", "https://www.museumofartpd.org.cn/en/visit"]
});

/* ───────── 새 지점 카드: [이름, 위치 한 줄, 고덕지도 장소명, 한자 주소, 설명, 출처] ───────── */
const QZ_WHY = "생일이나 좋아하는 무늬를 골라 선물할 핸드크림을 찾아봐요. 날짜별 디자인·향·각인은 지점마다 달라서 현장에서 확인해요.";
Object.assign(nearbyPlaces, {
  haidilaoPeople: ["하이디라오 인민광장점", "훠궈 · 난징동루 제일백화점 B관 5층", "海底捞火锅(人民广场店)", "上海市黄浦区南京东路830号第一百货商业中心B馆五楼", "1일차 난징동루에서 저녁 대안을 찾을 때의 훠궈 후보예요. 난징동루 지점을 다녀온 한국어 방문기에는 맑은 탕과 마라탕을 반씩 고르고 소고기와 새우완자를 먹었다는 이야기가 있어요. 지점 전화 021-63617188.", "ref_hdl_people ref_hdl_triple ref_hdl_blog"],
  haidilaoBund: ["하이디라오 와이탄점", "훠궈 · 난징동루 123호 중앙상장 5층", "海底捞火锅(外滩店)", "上海市黄浦区南京东路123号中央商场5楼", "와이탄에서 난징동루로 들어오는 쪽에 있는 다른 지점이에요. 지점명과 주소는 12월 2일 고덕지도 지점 페이지에서 확인한 값이에요. 그날 영업과 7명 자리는 따로 확인해요. 인민광장점의 예약 안내를 이 지점에 그대로 쓰지 않아요.", "ref_hdl_bund"],
  qzZhengda: ["칭즈 핸드크림 정대광장점", "핸드크림 · 정대광장 3층 L40", "青稚护手霜(上海正大广场店)", "上海市浦东新区陆家嘴西路168号1幢正大广场03F-L40号", QZ_WHY + " 점심 먹는 건물 3층이에요.", "ref_qz_zhengda ref_qz_guide"],
  qzNanjing: ["칭즈 핸드크림 난징동루점", "핸드크림 · 난징동루 66호(보행가 강변 쪽)", "青稚护手霜(上海南京东路店)", "上海市黄浦区南京东路66号", QZ_WHY + " 와이탄에서 보행가로 들어오는 쪽이에요. 호텔 앞 한 블록 산책과는 다른 구간이에요.", "ref_qz_nanjing ref_qz_guide"],
  qzYuyuan: ["칭즈 핸드크림 예원점", "핸드크림 · 예원 옛거리 43호", "青稚护手霜(上海豫园店)", "上海市黄浦区豫园老街43号", QZ_WHY + " 예원 옛거리의 가게예요(표를 사서 들어가는 정원 안이 아니에요).", "ref_qz_yuyuan ref_qz_guide"],
  qzTian1: ["칭즈 핸드크림 티엔즈팡 1호점", "핸드크림 · 타이캉루 248농 15호", "青稚护手霜(上海田子坊一店)", "上海市黄浦区泰康路248弄15号", QZ_WHY, "ref_qz_t1 ref_qz_guide"],
  qzTian3: ["칭즈 핸드크림 티엔즈팡 3호점", "핸드크림 · 타이캉루 248호 44호(지도 표기 그대로)", "青稚护手霜(上海田子坊三店)", "上海市黄浦区泰康路248号44号", QZ_WHY + " 주소의 ‘248号44号’는 지도에 적힌 그대로예요. 골목 번호가 헷갈리면 장소명을 복사해 지도 핀으로 찾아 주세요.", "ref_qz_t3 ref_qz_guide"],
  qzTian4: ["칭즈 핸드크림 티엔즈팡 4호점", "핸드크림 · 타이캉루 210농 2-5호", "青稚护手霜(上海田子坊四店)", "上海市黄浦区打浦桥街道泰康路210弄2-5号", QZ_WHY, "ref_qz_t4 ref_qz_guide"],
  holiZhengda: ["홀리랜드 정대광장점", "디저트 · 정대광장 3층 41·42호", "好利来(正大广场店)", "上海市浦东新区陆家嘴西路168号正大广场3F层3F41、3F42", "수건케이크(毛巾卷)로 알려진 베이커리예요. 칭즈와 같은 3층이에요. 이날 수건케이크가 있는지는 매장에 물어봐요.", "ref_holi_zhengda"],
  holiRiyue: ["홀리랜드 일월광점", "디저트 · 일월광중심 1층 XJH05-06", "好利来(日月光店)", "上海市黄浦区徐家汇路618号日月光中心商场1F-XJH05-06", "좌정우원 점심이 있는 몰 1층이에요. 한국인 방문자가 이 지점에서 수건케이크(毛巾卷)를 샀다는 기록이 있어요. 오늘 있는지는 매장에 물어봐요.", "ref_holi_riyue ref_holi_blog"],
  chageeZhengda: ["차지 정대광장점", "밀크티 · 정대광장 3층 L49A", "CHAGEE霸王茶姬(上海正大广场店)", "上海市浦东新区陆家嘴西路168号正大广场3F-L49A", "점심 먹는 건물 3층의 차지예요. 지점명과 주소는 12월 2일 고덕지도 지점 페이지에서 확인한 값이에요. 메뉴는 난징동루 차지 카드의 백아절현(伯牙绝弦)과 같아요.", "ref_cg_zhengda"],
  chageeDept: ["차지 제일백화점점", "밀크티 · 난징동루 제일백화점 C관 1층", "CHAGEE霸王茶姬(上海第一百货商业中心店)", "上海市黄浦区南京东路800号第一百货C馆1层G10-03F01-01-0006铺", "난징동루 보행가의 제일백화점 C관 1층이에요. 지점명과 주소는 12월 2일 고덕지도 지점 페이지에서 확인한 값이에요. 양꼬치집·하이디라오가 있는 B관과 같은 백화점이에요.", "ref_cg_dept"],
  chageeYuyuan: ["차지 예원점", "밀크티 · 예원 푸유루 234호", "CHAGEE霸王茶姬(上海豫园店)", "上海市黄浦区福佑路234号", "예원 상가 북쪽 푸유루 쪽 지점이에요. 지점명과 번지는 12월 2일 고덕지도 지점 페이지에서 확인했어요. 호실은 자료마다 달라서(105 / 203) 번지까지만 적었어요. 걷는 길은 현장 지도에서 확인해 주세요.", "ref_cg_yuyuan"],
  rtmart: ["따룬파 핑싱관점", "마트 · 따로 시간을 내서 갈 곳", "大润发(平型关店)", "上海市静安区俞泾港路11号B1层", "선물용 간식을 한 번에 사기 좋은 대형 마트예요. 우리 산책 구간에서 걸어서 들를 수 있는 지점은 확인하지 못해서 ‘따로 시간을 내서 갈 곳’이에요. 상하이시 한국어 안내에 한국 여행객이 이 매장에서 삼지송서 마카다미아를 샀다는 사례가 있어요.", "ref_rt_official ref_rt_amap ref_rt_gov"]
});
nearbyPlaces.ytMuseum[1] = "전시·미술관 · 따로 시간을 내서 갈 곳";
signatureDishes.haidilaoPeople = [["hotpot-half", "반반 훠궈(맑은 탕·마라탕)"], ["beef", "소고기"], ["shrimp-ball", "새우완자"]];
signatureDishes.haidilaoBund = [["hotpot", "훠궈"]];
signatureDishes.holiZhengda = [["towel-roll", "수건케이크"]]; signatureDishes.holiRiyue = [["towel-roll", "수건케이크"]];

/* 푸둥미술관은 동방명주의 주변 추천에서 빼고 검색·‘따로 시간을 내서 갈 곳’에만 둬요(영상 원자료 7곳은 그대로). */
placeGuides.pearl.places = placeGuides.pearl.places.filter(k => k !== "ytMuseum");
for (const p of extraPicks) if (p.id === "ytMuseum") p.stops = [];
extraPicks.push({ id: "haidilaoPeople", stops: ["nanjing"], scope: "food" }, { id: "haidilaoBund", stops: ["nanjing"], scope: "food" });
/* 동방명주: 가족이 볼 곳은 탑 아래 역사전시관이 먼저 */
placeGuides.pearl.points = ["먼저 탑 아래 상하이 도시역사발전진열관(上海城市历史发展陈列馆)으로 가요. 옛 상하이의 가게 간판을 아이들과 찾아보세요.", "옛 탈것 전시(车马春秋)에서는 오늘 탄 자기부상열차와 무엇이 다른지 비교해 봐요.", ...placeGuides.pearl.points.filter(p => !/진열관|전시관/.test(p)), "전망층은 표와 시간이 따로 드는 선택지예요. 52층 서점 예약 시각이 먼저예요."];

/* ───────── 체인: 이번 일정에서 만나는 지점 [지점 ID, 날짜 순번, 일정 ID] ───────── */
const brands = {
  qingzhi: { name: "칭즈 핸드크림", cn: "青稚", aliases: ["칭즈", "칭츠", "Qingzhi", "핸드크림", "护手霜", "青稚"], branches: [["qzZhengda", 0, "lunch1"], ["qzNanjing", 0, "nanjing"], ["qzYuyuan", 1, "yuyuan"], ["qzTian1", 2, "tian"], ["qzTian3", 2, "tian"], ["qzTian4", 2, "tian"]] },
  holiland: { name: "홀리랜드", cn: "好利来", aliases: ["홀리랜드", "홀리란드", "Holiland", "好利来", "수건케이크", "수건 케이크", "毛巾卷"], phrase: ["请问今天有毛巾卷吗？", "오늘 수건케이크 있나요?"], branches: [["holiZhengda", 0, "lunch1"], ["holiRiyue", 2, "hotpot"]] },
  chagee: { name: "차지", cn: "霸王茶姬", aliases: ["차지", "CHAGEE", "霸王茶姬", "자스민 밀크티", "백아절현"], branches: [["chageeZhengda", 0, "lunch1"], ["chagee", 0, "nanjing"], ["chageeDept", 0, "nanjing"], ["chageeYuyuan", 1, "yuyuan"]] },
  haidilao: { name: "하이디라오", cn: "海底捞", aliases: ["하이디라오", "해저로", "海底捞", "훠궈"], branches: [["haidilaoBund", 0, "nanjing"], ["haidilaoPeople", 0, "nanjing"]] },
  diandude: { name: "점도덕", cn: "点都德", aliases: [], branches: [["dim", 0, "lunch1"], ["dimXtd", 2, "xintiandi"]] }
};
const brandOf = id => Object.keys(brands).find(b => brands[b].branches.some(x => x[0] === id));
for (const b of Object.values(brands)) for (const [id] of b.branches) if (b.aliases.length) searchAliases[id] = [...(searchAliases[id] || []), ...b.aliases, b.name];
for (const [id, extra] of Object.entries({ nanxiang: ["샤오롱바오", "샤오룽바오", "샤오룽포", "小笼包", "만두"], hopeKaweh: ["샤오롱바오", "샤오룽바오", "샤오룽포", "小笼包", "만두"], yang: ["성젠", "생전", "生煎", "만두"], ytDumpling: ["성젠", "생전", "生煎", "만두"], dim: ["딤섬", "만두", "창펀"], dimXtd: ["딤섬", "만두", "창펀"] })) searchAliases[id] = [...(searchAliases[id] || []), ...extra];
Object.assign(searchAliases, { rtmart: ["따룬파", "다룬파", "RT-Mart", "RTMart", "大润发", "마트"], haidilaoPeople: [...(searchAliases.haidilaoPeople || []), "인민광장"], ytMuseum: [...(searchAliases.ytMuseum || []), "미술관", "전시"] });
const spotName = id => ({ lunch1: "정대광장", nanjing: "난징동루 보행가", yuyuan: "예원 옛거리", tian: "티엔즈팡", hotpot: "일월광중심", xintiandi: "신천지" })[id] || byId[id].name;
const stopOrder = id => all.findIndex(x => x.id === id);
function branchLine(id, day, stop) { const np = nearbyPlaces[id]; return row(food[id] ? "food" : "near", id, np[0], days[day].date + " · " + spotName(stop) + " · " + np[1].split(" · ").slice(1).join(" · ")); }
/* 일정 상세: 여기서 들를 수 있는 매장 + 우리 일정의 다른 지점(이 방문 뒤 순서대로) */
function brandStopHTML(stopId) {
  const here = [], later = [];
  for (const [bk, b] of Object.entries(brands)) {
    if (bk === "diandude") continue;
    const mine = b.branches.filter(x => x[2] === stopId); if (!mine.length) continue;
    here.push(...mine.map(x => branchLine(...x)));
    const rest = b.branches.filter(x => x[2] !== stopId && stopOrder(x[2]) > stopOrder(stopId));
    if (rest.length) later.push('<p class="brand-next-h"><b>' + H(b.name) + '</b> — 여기서 놓쳤다면</p>' + rest.map(x => branchLine(...x)).join(""));
  }
  if (!here.length) return "";
  return '<section class="brand-here" data-brand-stop="' + H(stopId) + '"><h3 class="section">여기서 들를 수 있는 매장</h3>' + here.join("") + (later.length ? '<details class="edit brand-later"><summary>우리 일정의 다른 지점</summary>' + later.join("") + '</details>' : "") + '<p class="muted">지도에 등록된 지점이에요. 여행일 영업과 그날 상품은 매장에서 확인해요.</p></section>';
}
/* 지점 상세: 브랜드 안내 + 이번 일정의 다른 지점 */
function brandShopHTML(id) {
  const bk = brandOf(id); if (!bk) return ""; const b = brands[bk], rest = b.branches.filter(x => x[0] !== id);
  const mine = b.branches.find(x => x[0] === id);
  return '<section class="brand-here" data-brand="' + bk + '"><p class="brand-when"><b>우리 일정</b> ' + H(days[mine[1]].date + " · " + spotName(mine[2])) + '</p>' +
    (b.phrase ? '<details class="phrase" open><summary>' + H(b.phrase[1]) + '</summary><div class="phrase-cn" lang="zh-CN">' + H(b.phrase[0]) + '</div>' + speechControls(b.phrase[0]) + btn("copy", b.phrase[0], "중국어 복사", "lite") + '</details>' : "") +
    (rest.length ? '<h3 class="section">이번 일정의 다른 ' + H(b.name) + ' 지점</h3>' + rest.map(x => branchLine(...x)).join("") : "") + '</section>';
}

/* ───────── 예약·줄서기 안내(지점별로 확인된 방식만) ───────── */
const ASK_BOOK = ["我们一共七位，包括小朋友。请问可以提前订位吗？", "아이 포함 일곱 명인데 미리 예약할 수 있나요?"], ASK_QUEUE = ["请问可以取号排队吗？", "대기표를 받을 수 있나요?"];
const shopBooking = {
  haidilaoPeople: { mode: "reserve", label: "예약 시간 확인", lead: "하이디라오 공식 앱에서 날짜·시간·인원을 골라 자리를 예약할 수 있다고 안내돼 있어요(2026-12-01 확인).", steps: ["공식 앱(海底捞)에서 도시 ‘上海’을 골라요.", "‘海底捞火锅(人民广场店)’을 찾고 주소가 제일백화점 B관 5층인지 대조해요.", "‘预订 / 订座’에서 방문일과 아이 포함 7명을 넣어요.", "고를 수 있는 시각과 확인 화면을 봐요."], copy: "海底捞火锅(人民广场店)", tel: "021-63617188", caveat: "여행일에 7명 자리가 있는지, 한국 휴대폰 번호로 인증되는지는 확인하지 못했어요. 미니프로그램에서는 지점 화면에 보이는 기능만 쓰세요.", refs: "ref_hdl_app ref_hdl_triple" },
  lamb: { mode: "queue", label: "당일 대기표 확인", lead: "위챗 미니프로그램 ‘很久以前羊肉串’에서 지점을 골라 멀리서 대기표를 받았다는 방문기가 있어요(위챗에서 줄서기).", steps: ["위챗에서 ‘很久以前羊肉串’ 미니프로그램을 찾아요.", "제일백화점 지점(南京路第一百货店)을 골라요.", "‘排队取号 / 取号’로 순번을 받아요."], copy: "很久以前羊肉串", caveat: "7명 한 테이블, 멀리서 접수되는지, 호출 상태는 그날 화면에서 확인해요. 입장 시각이나 대기 시간을 약속하는 것이 아니에요.", refs: "ref_lamb_queue" }
};
for (const id of ["hotpot", "dim", "dimXtd", "fei", "weishui", "laoji", "crab", "dongbei", "haidilaoBund", "yulan", "nanxiang", "ytGrand", "ytFish", "dashidai", "yang", "ytDumpling"]) shopBooking[id] = { mode: "ask", label: "현장에서 문의" };
function bookingHTML(id) {
  const b = shopBooking[id]; if (!b) return "";
  const phrase = ([cn, ko]) => '<details class="phrase"><summary>' + H(ko) + '</summary><div class="phrase-cn" lang="zh-CN">' + H(cn) + '</div>' + speechControls(cn) + btn("copy", cn, "중국어 복사", "lite") + '</details>';
  const off = navigator.onLine === false ? '<p class="note book-offline" id="bookOffline">예약하려면 인터넷을 연결해 주세요. 주소·전화·순서·중국어 문장은 지금도 볼 수 있어요.</p>' : "";
  if (b.mode === "ask") return '<details class="edit booking" data-book="ask"><summary>예약·줄서기 · ' + b.label + '</summary><p>이 지점은 앱 예약이나 대기표 받는 길을 확인하지 못했어요. 도착해서 물어봐요.</p>' + phrase(ASK_BOOK) + phrase(ASK_QUEUE) + '</details>';
  return '<section class="booking" data-book="' + b.mode + '"><h3 class="section">예약·줄서기 · ' + b.label + '</h3>' + off + '<p>' + H(b.lead) + '</p><ol class="book-steps">' + b.steps.map(s => '<li>' + H(s) + '</li>').join("") + '</ol><div class="btns">' + btn("copy", b.copy, (b.mode === "reserve" ? "지점명 복사" : "미니프로그램 이름 복사"), "btn subbtn") + '</div>' + (b.tel ? '<p class="muted">지점 전화 ' + H(b.tel) + '</p>' : "") + '<p class="note">' + H(b.caveat) + '</p>' + phrase(b.mode === "reserve" ? ASK_BOOK : ASK_QUEUE) + sourceLinks(guideSources(b.refs), "예약 안내 출처") + '</section>';
}

/* ───────── 따룬파 쇼핑리스트 ───────── */
const shopList = [
  { key: "dabaitu", ko: "다바이투 크리미 캔디", cn: "大白兔奶糖", desc: "흰 토끼 그림이 있는 밀크캔디예요. 진한 우유 맛에 쫀득해요. 나눠 줄 선물이라면 봉지 용량과 낱개 포장을 봐요.", alias: ["다바이투", "大白兔", "밀크캔디", "토끼 사탕"] },
  { key: "wangwang", ko: "왕왕 설병", cn: "旺旺雪饼", desc: "달콤한 흰 설탕 무늬가 있는 바삭한 쌀과자예요. 왕왕의 다른 과자와 헷갈리면 포장의 雪饼 두 글자를 찾아요. 개별 포장은 나눠 주기 편해요.", alias: ["왕왕", "旺旺", "설병", "쌀과자"] },
  { key: "squirrels", ko: "삼지송서 견과류", cn: "三只松鼠", desc: "다람쥐 세 마리가 그려진 브랜드예요. 여러 종류를 조금씩 사려면 혼합 견과나 소포장을 봐요.", more: [["开心果", "피스타치오"], ["腰果", "캐슈너트"], ["夏威夷果", "마카다미아"], ["果干", "건과일"]], alias: ["삼지송서", "三只松鼠", "견과류", "피스타치오", "开心果", "캐슈너트", "마카다미아"] },
  { key: "jasmine", ko: "자스민차", cn: "茉莉花茶", optional: true, desc: "유리님이 좋아하는 향을 기준으로 고르는 선택 품목이에요. 브랜드와 지점에 있는지는 현장에서 확인해요.", more: [["茉莉花茶包", "자스민차 티백"]], alias: ["자스민차", "茉莉花茶", "티백"] }
];
function boughtMap() { try { const b = JSON.parse(localStorage.getItem("shTripBought") || "{}"); return b && typeof b === "object" ? b : {}; } catch { return {}; } }
function shopListHTML() {
  const got = boughtMap();
  const item = (it, i) => '<div class="buy-item" data-buy="' + it.key + '"><div class="buy-head"><span class="buy-rank">' + (it.optional ? "취향" : i + 1) + '</span><button class="buy-name" data-act="bigCopy" data-id="' + H(it.cn) + '" aria-label="' + H(it.ko) + ' 한자 크게 보고 복사"><b>' + H(it.ko) + '</b><span lang="zh-CN">' + H(it.cn) + '</span></button><label class="buy-check"><input type="checkbox" data-bought="' + it.key + '"' + (got[it.key] ? " checked" : "") + '><span>샀어요</span></label></div><p>' + H(it.desc) + '</p>' +
    (it.more ? '<div class="buy-more">' + it.more.map(([cn, ko]) => '<button class="lite" data-act="bigCopy" data-id="' + H(cn) + '"><span lang="zh-CN">' + H(cn) + '</span> ' + H(ko) + '</button>').join("") + '</div>' : "") +
    '<details class="phrase"><summary>' + H(it.ko.split(" ")[0]) + '는 어디 있나요?</summary><div class="phrase-cn" lang="zh-CN">请问，' + H(it.cn) + '在哪儿？</div>' + speechControls("请问，" + it.cn + "在哪儿？") + btn("copy", "请问，" + it.cn + "在哪儿？", "중국어 복사", "lite") + '</details></div>';
  return '<span class="kicker">선물용 간식 · 마트나 슈퍼에서</span><h2>따룬파 쇼핑리스트</h2><p>제품 이름을 누르면 한자가 크게 뜨고 바로 복사돼요. ‘샀어요’는 이 휴대폰에 저장돼서 다른 매장에서 열어도 이어져요.</p>' + shopList.map(item).join("") +
    '<details class="phrase"><summary>개별 포장된 제품이 있나요?</summary><div class="phrase-cn" lang="zh-CN">请问，有独立小包装的吗？</div>' + speechControls("请问，有独立小包装的吗？") + btn("copy", "请问，有独立小包装的吗？", "중국어 복사", "lite") + '</details>' +
    '<p class="muted">가격·재고·낱개 수량은 매장마다 달라요. 주문 수량·먹었어요·바우처와는 따로 저장해요.</p><h3 class="section">어디서 살까</h3>' + row("near", "rtmart", nearbyPlaces.rtmart[0], nearbyPlaces.rtmart[1]) + '<p class="muted">가까운 슈퍼에서도 같은 한자를 보여 주면 돼요.</p>';
}
const listSearchEntries = () => [{ key: "list:shopping", type: "list", act: "shoplist", id: "", kidId: null, title: "따룬파 쇼핑리스트", sub: "다바이투 · 왕왕 설병 · 삼지송서", cn: "", addr: "", days: [], aliasesRaw: ["따룬파 쇼핑리스트", "쇼핑리스트", "쇼핑", "간식 선물", "따룬파", "다룬파", "RT-Mart", "大润发", ...shopList.flatMap(i => [i.ko, i.cn, ...i.alias])] }];

/* ───────── 장소 탭의 쇼핑·따로 갈 곳 ───────── */
const placeExtras = [
  ["쇼핑·마트·기념품", [["shoplist", "", "따룬파 쇼핑리스트", "다바이투 · 왕왕 설병 · 삼지송서 견과류"], ["near", "rtmart"], ...brands.qingzhi.branches.map(x => ["near", x[0]])]],
  ["따로 시간을 내서 갈 곳 · 전시·미술관", [["near", "ytMuseum"]]]
];
function placeExtrasHTML(q) {
  const hit = (...t) => !q || t.some(s => s && matchRank(searchNorm(s), q) >= 0);
  return placeExtras.map(([title, items]) => { const rows = items.filter(([act, id, t, s]) => act === "shoplist" ? hit(t, s, "쇼핑", "마트", "따룬파", "大润发", ...shopList.flatMap(i => [i.ko, i.cn])) : hit(nearbyPlaces[id][0], nearbyPlaces[id][2], nearbyPlaces[id][1], title, ...(searchAliases[id] || []))).map(([act, id, t, s]) => act === "shoplist" ? row("shoplist", "", t, s) : row("near", id, nearbyPlaces[id][0], nearbyPlaces[id][1], (() => { const bk = brandOf(id), x = bk && brands[bk].branches.find(b => b[0] === id); return x ? '<span class="count">' + days[x[1]].date + '</span>' : ""; })())); return rows.length ? '<h2 class="section place-extra" data-extra="' + H(title) + '">' + H(title) + ' <small>' + rows.length + '곳</small></h2>' + rows.join("") : ""; }).join("");
}

/* ───────── 후기와 출처는 한 번만 ─────────
   옛 ‘다녀온 사람들의 후기’ 메모(diningNotes)와 새 후기 상자(placeReviews)가 같은 지점에 함께 있으면 새 상자 하나만 보여 주고,
   옛 메모의 출처 가운데 새 목록에 없는 것만 ‘후기와 메뉴 출처’에 덧붙여요. 주소가 같고 추적용 매개변수만 다른 링크는 같은 글로 봐요. */
function normUrl(u) { try { const x = new URL(u); const keep = /(^|\.)youtube\.com$|(^|\.)youtu\.be$/.test(x.hostname) ? ["v", "t"].filter(k => x.searchParams.has(k)).map(k => k + "=" + x.searchParams.get(k)).join("&") : ""; return (x.hostname.replace(/^www\.|^m\./, "") + decodeURIComponent(x.pathname).replace(/\/+$/, "") + (keep ? "?" + keep : "")).toLowerCase(); } catch { return String(u); } }
const reviewUrlSet = id => { const r = placeReviews[id]; if (!r) return new Set(); const ids = [...reviewSrcOf(id), ...((r.other || "").split(" ").filter(Boolean))]; return new Set(ids.map(i => reviewSources[i] && reviewSources[i][3]).filter(Boolean).map(normUrl)); };
const isOldReviewNote = id => !!(diningNotes[id] && placeReviews[id] && /후기/.test(diningNotes[id][0]));
const oldNoteExtraLinks = id => { const n = diningNotes[id]; if (!n) return []; const have = reviewUrlSet(id), seen = new Set(); return guideSources(n[2]).filter(l => { const k = normUrl(l[1]); if (have.has(k) || seen.has(k)) return false; seen.add(k); return true; }); };
function diningPanel(id) {   // trip-content.js의 같은 이름 함수를 대신해요
  const note = diningNotes[id]; if (!note || isOldReviewNote(id)) return "";
  const links = oldNoteExtraLinks(id);
  return '<div class="food-reading"><h3>' + H(note[0]) + '</h3><p>' + H(note[1]) + '</p>' + (links.length || note[3] ? sourceLinks(links, "메뉴와 후기 출처").replace("</summary>", "</summary>" + (note[3] ? "<p>" + H(note[3]) + "</p>" : "")) : "") + '</div>';
}

/* ───────── 메뉴·교통 단계에서 여는 기존 사진(새 파일이 아니에요) ───────── */
const menuPhotos = {
  lamb: [["양꼬치", "03-l46", "음식 사진"], ["가게 입구", "01-l39", "찾아가는 길"]],
  crab: [["게살국수 · 섞기 전", "05-c9", "음식 사진"], ["게살국수 · 비빈 뒤", "06-c10", "음식 사진"], ["가게 입구(59번지)", "04-c2", "찾아가는 길"]],
  ytGrand: [["훙사오러우", "12-g51", "음식 사진"], ["마파두부", "13-g52", "음식 사진"], ["가게 입구", "11-g48", "찾아가는 길"]],
  firstTea: [["금목서 아이스티", "10-t10", "음식 사진"], ["차와 다과", "09-t8", "음식 사진"], ["찻집 입구 안내판", "07-t3", "찾아가는 길"]]
};
function menuPhotosHTML(id) {
  const list = menuPhotos[id]; if (!list) return ""; const ids = photosOf(id);
  const b = kind => list.filter(x => x[2] === kind && ids.includes(x[1])).map(([name, pid]) => { const p = photoBank[pid]; return '<button class="menu-photo" data-act="photos" data-id="' + H(id + ":" + ids.indexOf(pid)) + '" data-key="mp-' + pid + '"><img src="' + H(p.file) + '" alt="" width="56" height="56" loading="lazy"><span>' + H(name) + '<small>사진 보기</small></span></button>'; }).join("");
  const foodBtns = b("음식 사진"), wayBtns = b("찾아가는 길");
  return '<section class="menu-photos" data-menu-photos="' + H(id) + '">' + (foodBtns ? '<h3 class="section">음식 사진</h3><div class="mp-row">' + foodBtns + '</div>' : "") + (wayBtns ? '<h3 class="section">찾아가는 길</h3><div class="mp-row">' + wayBtns + '</div>' : "") + '</section>';
}
/* 자기부상열차 → 2호선 → 호텔: 단계 번호가 아니라 뜻으로 사진을 연결해요. look = 사진에서 눈으로 찾을 것 */
const rideStepPhotos = [
  { step: "findMaglev", photo: "maglev-sign", look: "파란 표지에서 磁浮 · Maglev 글자와 기차 그림을 찾아요. 화살표 방향은 그날 표지를 따라가요." },
  { step: "rideMaglev", photo: "maglev-pvg", look: "승강장의 유리 난간과 흰 열차 옆모습이에요. 종점 롱양루(龙阳路)에서 내려요." },
  { step: "buyMetro", photo: "longyang-hall", look: "내려서 지나는 롱양루역 대합실이에요. 바닥의 화살표와 개찰구를 지나 지하철 표지(地铁)를 따라가요." },
  { step: "rideLine2", photo: "longyang-metro2", look: "초록색 띠와 역 이름 龙阳路가 보이면 2호선 승강장이에요. 노선도에서 南京东路가 있는 쪽 열차를 타요." }
];
const rideStepsMissing = [["buyMaglev", "발권: 매표소·발매기 사진"], ["exitToHotel", "난징동루역 출구와 호텔 간판 사진"]];

/* ───────── 일정별 ‘내 메모’ ─────────
   저장: localStorage shTripNotes = {format:1, notes:[{id, stop, text, shop, addr, updated}]}. 일정 키는 days[].items[].id예요. */
const NOTE_KEY = "shTripNotes";
function noteAll() { try { const d = JSON.parse(localStorage.getItem(NOTE_KEY) || "{}"); return Array.isArray(d.notes) ? d.notes.filter(n => n && typeof n.id === "string" && typeof n.stop === "string" && typeof n.text === "string") : []; } catch { return []; } }
function noteWrite(list) { try { localStorage.setItem(NOTE_KEY, JSON.stringify({ format: 1, notes: list })); return true; } catch { return false; } }
const notesOf = stop => noteAll().filter(n => n.stop === stop);
/* 작성 중인 메모(초안): 일정마다 하나씩 기억해요. {id|null, text, shop, addr, orig:{text,shop,addr}}
   글자를 칠 때마다 메모리와 localStorage(shTripNoteDraft)에 옮겨 적어서, 매장 상세·사진을 다녀오거나
   뒤로·닫기·새로고침을 해도 그대로 남아요. ‘저장’이나 ‘변경 취소’를 눌러야만 없어져요. */
const NOTE_DRAFT_KEY = "shTripNoteDraft";
let noteDrafts = (() => { try { const d = JSON.parse(localStorage.getItem(NOTE_DRAFT_KEY) || "{}"), out = {}; if (d && typeof d === "object") for (const [k, v] of Object.entries(d)) if (v && typeof v.text === "string" && v.orig && typeof v.orig.text === "string") out[k] = { id: typeof v.id === "string" ? v.id : null, text: v.text, shop: String(v.shop || ""), addr: String(v.addr || ""), orig: { text: v.orig.text, shop: String(v.orig.shop || ""), addr: String(v.orig.addr || "") } }; return out; } catch { return {}; } })();
function noteDraftKeep() { try { if (Object.keys(noteDrafts).length) localStorage.setItem(NOTE_DRAFT_KEY, JSON.stringify(noteDrafts)); else localStorage.removeItem(NOTE_DRAFT_KEY); } catch { /* 저장 공간이 없어도 화면을 떠나기 전까지는 메모리에 남아요 */ } }
const noteDraftDirty = d => !!d && (d.text !== d.orig.text || d.shop !== d.orig.shop || d.addr !== d.orig.addr);
function noteCapture() { const box = el("myNotes"), t = el("noteText"); if (!box || !t) return; const d = noteDrafts[box.dataset.stop]; if (!d) return; d.text = t.value; d.shop = el("noteShop").value; d.addr = el("noteAddr").value; noteDraftKeep(); }
document.addEventListener("input", e => { if (e.target && (e.target.id === "noteText" || e.target.id === "noteShop" || e.target.id === "noteAddr")) noteCapture(); });
const noteBadge = stop => { const n = notesOf(stop).length; return (n ? '<span class="memo-badge">메모 ' + n + '개</span>' : "") + (noteDraftDirty(noteDrafts[stop]) ? '<span class="memo-badge memo-draft">메모 작성 중</span>' : ""); };
function notesHTML(stop) {
  const list = notesOf(stop), ed = noteDrafts[stop] || null;
  const form = () => '<div class="note-form" id="noteForm">' + (noteDraftDirty(ed) ? '<p class="note-draft-hint" id="noteDraftHint">작성 중이던 내용이에요. 저장하거나 ‘변경 취소’를 누를 때까지 그대로 있어요.</p>' : "") + '<label for="noteText">메모</label><textarea id="noteText" class="search" rows="4" maxlength="2000" placeholder="예: 점심 먹고 시간이 남으면 같은 건물의 홀리랜드에서 수건케이크 물어보기">' + H(ed.text) + '</textarea><label for="noteShop">상점 이름 <small>선택</small></label><input id="noteShop" class="search" type="text" maxlength="80" autocomplete="off" value="' + H(ed.shop) + '"><label for="noteAddr">한자 주소 <small>선택</small></label><input id="noteAddr" class="search" type="text" maxlength="160" autocomplete="off" lang="zh-CN" value="' + H(ed.addr) + '"><div class="btns">' + btn("noteSave", stop, "저장") + btn("noteCancel", stop, "변경 취소", "btn subbtn") + '</div><p class="note" id="noteError" hidden></p></div>';
  const one = n => ed && ed.id === n.id ? form() : '<article class="note-item" data-note="' + H(n.id) + '"><p class="note-text">' + H(n.text) + '</p>' + (n.shop ? '<p class="note-extra"><span>' + H(n.shop) + '</span>' + btn("copy", n.shop, "상점 이름 복사", "lite") + '</p>' : "") + (n.addr ? '<p class="note-extra"><span lang="zh-CN">' + H(n.addr) + '</span>' + btn("copy", n.addr, "주소 복사", "lite") + '</p>' : "") + (ed ? "" : '<div class="note-acts"><button class="lite" data-act="noteEdit" data-id="' + H(n.id) + '">수정</button><button class="lite" data-act="noteDel" data-id="' + H(n.id) + '">삭제</button></div>') + '</article>';
  const loose = ed && !(ed.id && list.some(n => n.id === ed.id));   // 새 메모이거나, 고치던 메모가 그 사이 지워진 경우
  return '<section class="my-notes" id="myNotes" data-stop="' + H(stop) + '"><h3 class="section">내 메모 <small>' + (list.length ? list.length + "개" : "직접 적는 메모") + '</small></h3>' + list.map(one).join("") + (loose ? form() : "") + (ed ? "" : '<div class="btns">' + btn("noteAdd", stop, "메모 추가", "btn subbtn") + '</div>') + '<p class="muted">메모는 이 휴대폰에 저장돼요. 여행수첩의 안내·추천과는 따로예요.</p></section>';
}
function noteRerender(focusId) { if (!sheet) return; const y = el("modal").scrollTop; showSheet(sheet[0], sheet[1]); el("modal").scrollTop = y; const f = focusId && el(focusId); if (f) f.focus({ preventScroll: true }); const box = el("myNotes"); if (box && focusId === "noteText") box.scrollIntoView({ block: "nearest" }); }
function noteSaveNow(stop) {
  noteCapture(); const d = noteDrafts[stop]; if (!d) return true;
  const fail = msg => { const e = el("noteError"); if (e) { e.hidden = false; e.textContent = msg; } return false; };
  if (!d.text.trim()) return fail("메모 내용을 적어 주세요. 상점 이름과 주소는 그대로 있어요.");
  const list = noteAll(), now = new Date().toISOString();
  const rec = { id: d.id || "n" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), stop, text: d.text.replace(/\r\n/g, "\n").slice(0, 2000), shop: d.shop.trim().slice(0, 80), addr: d.addr.trim().slice(0, 160), updated: now };
  const next = list.some(n => n.id === rec.id) ? list.map(n => n.id === rec.id ? rec : n) : [...list, rec];
  if (!noteWrite(next)) { notify("메모를 저장하지 못했어요"); return fail("저장하지 못했어요. 휴대폰 저장 공간을 확인한 뒤 다시 눌러 주세요. 적은 내용은 그대로 있어요."); }
  delete noteDrafts[stop]; noteDraftKeep(); return true;
}
/* 상세 화면을 떠날 때(앱 뒤로·브라우저 뒤로·닫기 모두 같은 규칙): 작성 중인 내용은 묻지 않고 그대로 둬요.
   target = 옮겨 갈 화면의 기록. 그 일정 상세가 아직 아래에 깔려 있으면(매장·사진으로 들어가는 경우) 안내도 하지 않아요. */
function noteGuard(target) {
  noteCapture();
  const stop = sheet && sheet[0] === "stop" ? sheet[1] : null, d = stop && noteDrafts[stop]; if (!d) return true;
  if (target && (target.sheets || []).some(s => s[0] === "stop" && s[1] === stop)) return true;
  if (noteDraftDirty(d)) notify("작성 중인 메모는 그대로 뒀어요. 이 일정을 다시 열면 이어서 쓸 수 있어요");
  else { delete noteDrafts[stop]; noteDraftKeep(); }
  return true;
}
function noteAct(a, id) {
  const blank = { text: "", shop: "", addr: "" };
  if (a === "noteAdd") { noteDrafts[id] = { id: null, ...blank, orig: { ...blank } }; noteDraftKeep(); noteRerender("noteText"); return true; }
  if (a === "noteEdit") { const n = noteAll().find(x => x.id === id); if (n) { const o = { text: n.text, shop: n.shop || "", addr: n.addr || "" }; noteDrafts[n.stop] = { id: n.id, ...o, orig: { ...o } }; noteDraftKeep(); noteRerender("noteText"); } return true; }
  if (a === "noteCancel") { noteCapture(); if (noteDraftDirty(noteDrafts[id]) && !confirm("적던 내용을 버릴까요?\n확인: 버리기 · 취소: 계속 작성")) return true; delete noteDrafts[id]; noteDraftKeep(); render(); noteRerender(); return true; }
  if (a === "noteSave") { if (noteSaveNow(id)) { render(); noteRerender(); notify("메모를 저장했어요"); } return true; }
  if (a === "noteDel") { const n = noteAll().find(x => x.id === id); if (n && confirm("이 메모 한 건을 지울까요?\n" + n.text.slice(0, 40))) { if (noteWrite(noteAll().filter(x => x.id !== id))) { render(); noteRerender(); notify("메모를 지웠어요"); } else notify("지우지 못했어요"); } return true; }
  if (a === "noteExport") { noteExport(); return true; }
  if (a === "noteImport") { el("noteFile").click(); return true; }
  if (a === "noteImportApply") { noteImportApply(); return true; }
  if (a === "notePick") { const [nid, side] = id.split("|"); if (noteImportState && noteImportState.pick) { noteImportState.pick[nid] = side; const y = el("modal").scrollTop; showSheet("noteImport", ""); el("modal").scrollTop = y; } return true; }
  return false;
}
function notesSettingsHTML() {
  const n = noteAll().length;
  return '<section class="set-sec" id="setNotes" tabindex="-1" aria-labelledby="setNotesH"><h2 id="setNotesH">일정 메모 내보내기 / 가져오기</h2><p id="noteCount"><b>' + (n ? "이 휴대폰의 메모 " + n + "개" : "아직 적은 메모가 없어요") + '</b></p><div class="btns"><button class="btn" id="noteExportBtn" data-act="noteExport" data-id=""' + (n ? "" : " disabled") + '>메모 파일로 저장</button>' + btn("noteImport", "", "메모 파일 가져오기", "btn subbtn") + '</div><p class="muted">메모는 이 휴대폰에 저장돼요. 파일에는 메모만 담고 이름·주문·시간·바우처는 넣지 않아요. 같은 파일을 다시 가져와도 메모가 늘지 않아요.</p></section>';
}
function noteExport() {
  const notes = noteAll(); if (!notes.length) { notify("아직 적은 메모가 없어요"); return; }
  const text = JSON.stringify({ trip: "shanghai-family-2026-12-26", format: 1, kind: "schedule-notes", notes: notes.map(n => ({ id: n.id, stop: n.stop, text: n.text, shop: n.shop || "", addr: n.addr || "", updated: n.updated || "" })) }, null, 2);
  const a = document.createElement("a"), url = URL.createObjectURL(new Blob([text], { type: "application/json" })); a.href = url; a.download = "shanghai-trip-notes.json"; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 5000); notify("메모 " + notes.length + "개를 파일로 저장했어요");
}
/* 가져오기: 여행·형식을 먼저 확인하고, 메모 ID마다 한 건만 남겨요.
   같은 ID에 내용(본문·상점·주소·일정)이 다른 것이 파일 안이나 이 휴대폰에 있으면 순서대로 덮지 않고 고르게 해요. */
const NOTE_TRIP = "shanghai-family-2026-12-26";
const noteSame = (a, b) => a.stop === b.stop && a.text === b.text && (a.shop || "") === (b.shop || "") && (a.addr || "") === (b.addr || "");
let noteImportState = null;
function noteImportRead(text) {
  let d; try { d = JSON.parse(text); } catch { return { error: "메모 파일을 읽지 못했어요(JSON 형식이 아니에요). 기존 메모는 그대로예요." }; }
  if (!d || d.kind !== "schedule-notes" || !Array.isArray(d.notes)) return { error: d && d.kind === "schedule-time-changes" ? "이 파일은 ‘바꾼 일정’ 파일이에요. 메모 파일을 골라 주세요. 기존 메모는 그대로예요." : "메모 파일 형식이 아니에요. 기존 메모는 그대로예요." };
  if (d.format !== 1) return { error: "이 앱이 모르는 메모 파일 버전(" + String(d.format) + ")이에요. 기존 메모는 그대로예요." };
  if (d.trip !== NOTE_TRIP) return { error: (d.trip ? "다른 여행(" + String(d.trip).slice(0, 40) + ")의 메모 파일이에요." : "어느 여행의 메모인지 적혀 있지 않은 파일이에요.") + " 일정 이름이 같아도 넣지 않아요. 기존 메모는 그대로예요." };
  const mine = noteAll(), st = { raw: text, add: [], same: 0, repeat: 0, conflict: [], unknown: 0, bad: 0, pick: {}, base: {}, total: mine.length }, groups = new Map();
  for (const n of d.notes) {
    if (!n || typeof n.id !== "string" || !n.id || typeof n.stop !== "string" || typeof n.text !== "string" || !n.text.trim()) { st.bad++; continue; }
    if (!byId[n.stop]) { st.unknown++; continue; }
    const rec = { id: n.id.slice(0, 40), stop: n.stop, text: n.text.slice(0, 2000), shop: String(n.shop || "").slice(0, 80), addr: String(n.addr || "").slice(0, 160), updated: String(n.updated || "") };
    const g = groups.get(rec.id) || []; if (g.some(x => noteSame(x, rec))) st.repeat++; else g.push(rec); groups.set(rec.id, g);
  }
  for (const [id, vars] of groups) {
    const cur = mine.find(m => m.id === id) || null; st.base[id] = cur ? JSON.stringify(cur) : "";
    const fresh = cur ? vars.filter(v => !noteSame(v, cur)) : vars;
    if (fresh.length < vars.length) st.same++;
    if (!fresh.length) continue;
    if (!cur && fresh.length === 1) { st.add.push(fresh[0]); continue; }
    const options = [...(cur ? [["mine", cur]] : []), ...fresh.map((v, i) => [fresh.length === 1 ? "file" : "file" + (i + 1), v])];
    const byNew = [...options].sort((a, b) => (b[1].updated || "").localeCompare(a[1].updated || ""));
    st.conflict.push({ id, options });
    st.pick[id] = byNew[0][1].updated && byNew[0][1].updated !== (byNew[1][1].updated || "") ? byNew[0][0] : cur ? "mine" : "";   // 고친 때가 같거나 없으면 먼저 고르게 해요
  }
  return st;
}
const noteImportChosen = (s, c) => { const o = c.options.find(o => o[0] === s.pick[c.id]); return o ? o[1] : null; };
function noteImportHTML() {
  const s = noteImportState; if (!s) return '<p class="empty">가져올 파일을 다시 골라 주세요.</p>';
  if (s.error) return '<h2>메모 가져오기</h2><p class="note" id="noteImportError">' + H(s.error) + '</p>';
  const label = k => k === "mine" ? "이 휴대폰" : k === "file" ? "파일" : "파일의 " + k.slice(4) + "번째 내용";
  const field = (name, val, diff, zh) => '<span class="cf-line' + (diff ? " cf-diff" : "") + '"><i>' + name + '</i> <span' + (zh ? ' lang="zh-CN"' : "") + '>' + (val ? H(val) : "(없음)") + '</span></span>';
  const block = c => {
    const vals = k => new Set(c.options.map(o => k === "stop" ? o[1].stop : o[1][k] || "")), diff = { stop: vals("stop").size > 1, text: vals("text").size > 1, shop: vals("shop").size > 1, addr: vals("addr").size > 1 };
    const names = [diff.text && "메모 내용", diff.shop && "상점 이름", diff.addr && "한자 주소", diff.stop && "일정"].filter(Boolean).join(" · ");
    const chosen = noteImportChosen(s, c);
    return '<div class="note-conflict" data-conflict="' + H(c.id) + '"><p class="muted">' + H(byId[c.options[0][1].stop].name) + '</p><p class="cf-what" data-diff="' + H(Object.keys(diff).filter(k => diff[k]).join(" ")) + '">달라진 곳: <b>' + H(names) + '</b></p><div class="conflict-seg" role="group" aria-label="남길 내용 고르기">' +
      c.options.map(([k, n]) => '<button data-act="notePick" data-id="' + H(c.id + "|" + k) + '" data-side="' + k + '" aria-pressed="' + (s.pick[c.id] === k) + '"><b>' + label(k) + (n.updated ? ' <small>' + H(n.updated.slice(0, 16).replace("T", " ")) + ' 고침</small>' : "") + '</b>' + (diff.stop ? field("일정", byId[n.stop].name, true) : "") + field("메모", n.text.slice(0, 80) + (n.text.length > 80 ? "…" : ""), diff.text) + field("상점", n.shop, diff.shop) + field("주소", n.addr, diff.addr, true) + '</button>').join("") +
      '</div><p class="cf-result" data-result="' + H(s.pick[c.id] || "") + '">' + (chosen ? '가져온 뒤 남는 내용(' + label(s.pick[c.id]) + '): <b>' + H(chosen.text.slice(0, 40)) + '</b> · 상점 ' + (chosen.shop ? H(chosen.shop) : "(없음)") + ' · 주소 <span lang="zh-CN">' + (chosen.addr ? H(chosen.addr) : "(없음)") + '</span>' : "아직 고르지 않았어요. 남길 내용을 눌러 주세요.") + '</p></div>';
  };
  const unpicked = s.conflict.filter(c => !noteImportChosen(s, c)).length, swap = s.conflict.filter(c => s.pick[c.id] !== "mine" && s.base[c.id] && noteImportChosen(s, c)).length, fresh = s.add.length + s.conflict.filter(c => !s.base[c.id] && noteImportChosen(s, c)).length;
  return '<h2>메모 가져오기</h2><ul class="import-sum" id="noteImportSum"><li>새로 넣을 메모 <b>' + s.add.length + '개</b></li><li>이미 같은 메모 <b>' + s.same + '개</b> (다시 넣지 않아요)</li>' + (s.repeat ? '<li>파일 안에서 되풀이된 메모 <b>' + s.repeat + '개</b> (한 번만 넣어요)</li>' : "") + '<li>내용이 서로 다른 메모 <b>' + s.conflict.length + '개</b></li><li>이 앱에 없는 일정의 메모 <b>' + s.unknown + '개</b> (넣지 않아요)</li>' + (s.bad ? '<li>읽을 수 없는 항목 <b>' + s.bad + '개</b></li>' : "") + '</ul>' +
    (s.conflict.length ? '<h3 class="section">어느 내용을 남길까요?</h3>' + s.conflict.map(block).join("") : "") +
    '<p class="import-preview" id="noteImportPreview" data-total="' + (s.total + fresh) + '">' + (unpicked ? "고르지 않은 메모가 " + unpicked + "개 있어요." : "이대로 가져오면 이 휴대폰의 메모는 <b>" + (s.total + fresh) + "개</b>가 돼요 (지금 " + s.total + "개 · 새로 " + fresh + "개 · 내용이 바뀌는 메모 " + swap + "개).") + '</p>' +
    '<div class="btns"><button class="btn" id="noteImportGo" data-act="noteImportApply" data-id=""' + (unpicked ? " disabled" : "") + '>' + (s.add.length || s.conflict.length ? "가져오기" : "닫기") + '</button></div><p class="muted">고르지 않은 쪽은 바뀌지 않아요. 지금 있는 메모는 지워지지 않아요.</p>';
}
function noteImportApply() {
  const s = noteImportState; if (!s || s.error) { sheetBack(); return; }
  let list = noteAll();
  /* 확인 화면을 보는 사이에 이 휴대폰의 메모가 바뀌었으면 다시 비교해요 */
  if (Object.keys(s.base).some(id => { const cur = list.find(n => n.id === id); return (cur ? JSON.stringify(cur) : "") !== s.base[id]; })) { noteImportState = noteImportRead(s.raw); showSheet("noteImport", ""); notify("그 사이 이 휴대폰의 메모가 바뀌어 다시 비교했어요. 한 번 더 확인해 주세요"); return; }
  if (s.conflict.some(c => !noteImportChosen(s, c))) { notify("남길 내용을 먼저 골라 주세요"); return; }
  let changed = 0;
  for (const rec of s.add) { list = [...list, rec]; changed++; }
  for (const c of s.conflict) { if (s.pick[c.id] === "mine") continue; const rec = noteImportChosen(s, c); list = list.some(n => n.id === c.id) ? list.map(n => n.id === c.id ? rec : n) : [...list, rec]; changed++; }
  if (changed && !noteWrite(list)) { notify("저장하지 못했어요. 기존 메모는 그대로예요"); return; }
  noteImportState = null; render(); sheetBack(); notify(changed ? "메모 " + changed + "개를 반영했어요" : "새로 넣을 메모가 없었어요");
}

/* ───────── 상세 화면에 덧붙이기(app.js의 showSheet가 불러요) ───────── */
function v27AfterCopy(type, id) { return type === "food" || type === "near" ? bookingHTML(id) + menuPhotosHTML(id) : ""; }
function v27Sheet(type, id, html) {
  const beforeTime = k => { const i = html.lastIndexOf('<details class="edit"><summary>일정 시간 수정'); html = i >= 0 ? html.slice(0, i) + k + html.slice(i) : html + k; };
  if (type === "stop" && byId[id]) { const b = brandStopHTML(id); if (b) beforeTime(b); if (id === "shop") beforeTime('<div class="btns">' + btn("shoplist", "", "따룬파 쇼핑리스트 · 다바이투", "btn subbtn") + '</div>'); if (mode !== "kid") beforeTime(notesHTML(id)); }
  if (type === "near" || type === "food") { const b = brandShopHTML(id); if (b) html = html.includes('<details class="edit dining-fold">') ? html.replace('<details class="edit dining-fold">', b + '<details class="edit dining-fold">') : html + b; if (id === "rtmart" || id === "souvenir") html += '<div class="btns">' + btn("shoplist", "", "따룬파 쇼핑리스트 열기") + '</div>'; }
  return html;
}

/* ───────── 관광지 상세: 걸어서 들를 곳 / 따로 시간을 내서 갈 곳 / 다음 일정 ───────── */
const stopLater = { pearl: ["disney"] };   // 디즈니 스토어 루자주이점: 보행 출입구를 확인하지 못해 ‘따로’에 둬요
placeGuides.pearl.places = placeGuides.pearl.places.filter(k => k !== "disney");
/* ‘이 일정 → 후보’ 한 쌍마다의 분류와 근거. same = 두 곳의 주소가 같은 건물, walk = 걷는 길을 확인함(현재 0쌍),
   check = 가는 길 확인 필요(기본값), later = 따로 방문. 도보 분·엘리베이터·유모차 표시는 근거가 생기기 전에는 쓰지 않아요. */
const PAIR_DATE = "2026-12-02 주소 대조";
const walkPairs = {
  "lunch1>fei": ["same", "두 곳 모두 주소가 正大广场(陆家嘴西路168号)이에요. 식당은 6층이에요. 층을 옮기는 엘리베이터 자리는 현장 안내도에서 확인해요."],
  "lunch1>dim": ["same", "두 곳 모두 주소가 正大广场(陆家嘴西路168号)이에요. 식당은 서관 6층 614호예요. 층을 옮기는 엘리베이터 자리는 현장 안내도에서 확인해요."],
  "tower>books": ["same", "서점과 같은 上海中心大厦 52층이에요."],
  "bfc>laoji": ["same", "저녁 일정의 식당 그 자체예요(BFC外滩金融中心 南区 4층 S415)."],
  "bfc>paris": ["same", "같은 BFC外滩金融中心 南区예요. 식당은 4층, 빵집은 1층이라 층을 옮겨야 해요."],
  "bfcview>paris": ["same", "같은 BFC外滩金融中心(中山东二路600号)의 南区 1층이에요. 루프탑에서 내려오는 길은 현장에서 확인해요."],
  "hotpot>hotpot": ["same", "점심 일정의 식당 그 자체예요(日月光中心 泰康区 4층)."],
  "shop>candy": ["same", "이 일정의 주소와 같은 南京东路720号예요."],
  "tea>firstTea": ["same", "이 일정의 주소와 같은 北大街208号예요."],
  "parade>pvk": ["check", "같은 파크 안이에요. 구역 사이를 걷는 길과 시간은 그날 파크 지도에서 확인해요."],
  "caval>gifts3": ["check", "같은 파크 안이에요. 구역 사이를 걷는 길과 시간은 그날 파크 지도에서 확인해요."],
  "caval>sweets3": ["check", "같은 파크 안이에요. 구역 사이를 걷는 길과 시간은 그날 파크 지도에서 확인해요."],
  "dinner3>pvk": ["check", "같은 파크 안이에요. 구역 사이를 걷는 길과 시간은 그날 파크 지도에서 확인해요."],
  "dinner3>bbq": ["check", "같은 파크 안이에요. 구역 사이를 걷는 길과 시간은 그날 파크 지도에서 확인해요."],
  "airport>hopeKaweh": ["check", "T1 보안검색을 지난 뒤의 탑승장 안이에요. 수속과 보안검색을 마치기 전에는 갈 수 없어요. 우리 탑승구에서 얼마나 먼지는 확인하지 못했어요."],
  "maglev>railMuseum": ["check", "환승하는 롱양루역 쪽이에요. 개찰구를 나간 뒤의 길과 유모차 동선은 확인하지 못했어요."],
  "pearl>dim": ["check", "점심을 먹은 정대광장으로 되돌아가는 방향이에요. 두 건물 사이 보행 통로는 확인하지 못했어요."],
  "bfcview>artShop": ["check", "같은 번지(中山东二路600号)의 다른 건물(复星艺术中心)이에요. 건물 사이 입구는 확인하지 못했어요."],
  "tian>tgift": ["check", "같은 泰康路210 번지대예요. 골목(弄) 안에서 가게까지의 길은 확인하지 못했어요."]
};
function pairInfo(stop, key) {
  if ((stopLater[stop] || []).includes(key)) return ["later", "보행 출입구를 확인하지 못해서 따로 시간을 낼 때 가는 곳으로 뒀어요."];
  const p = walkPairs[stop + ">" + key]; return p ? [p[0], p[1] + (p[0] === "same" ? " (" + PAIR_DATE + ")" : "")] : ["check", ""];
}
/* 다음 일정: 시간표와 같은 순서(바꾼 시각 기준, 같은 시각이면 원래 순서)로 찾아요. 그날의 마지막이면 끝이라고 알려요. */
function dayOrder(d) { return d.items.filter(i => !i.optional).map((it, k) => [getTime(it), k, it]).sort((a, b) => a[0].localeCompare(b[0]) || a[1] - b[1]).map(x => x[2]); }
function nextStopLine(id) {
  const d = days.find(d => d.items.some(i => i.id === id)); if (!d) return "";
  const list = dayOrder(d), k = list.findIndex(i => i.id === id); if (k < 0) return "";
  const n = list[k + 1];
  return n ? '<p class="next-stop" id="nextStop" data-next="' + n.id + '"><span>다음 일정</span> <b>' + H(getTime(n)) + ' ' + H(n.name) + '</b></p>' : '<p class="next-stop day-end" id="nextStop" data-next=""><span>다음 일정</span> <b>오늘 일정은 여기까지예요</b></p>';
}
