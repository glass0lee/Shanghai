/* v2.10 · 홈 지도 가운데 이동 버튼과 이동 안내(통합지시서 12월 3일 ‘네 날짜 홈 지도에서 이동 안내 바로 열기’)
   + 지하철역을 한글로 읽고 영문 표지에서 찾기(역명 사전 V210.stations).
   - 좌우 번호 핀은 방문지, 두 방문지 사이 가운데 버튼은 실제 이동이에요. 버튼 한 번이면 그 구간의 가는 법이 첫 화면에 떠요.
   - 가운데 버튼용 가상 일정은 53개 원본에 넣지 않아요. 구간 열쇠는 ‘날짜:출발>도착:순번’이에요.
   - 시간 수정·메모·주문·바우처·디즈니 채택값은 읽기만 해요. 새로 저장하는 값은 shTripLegPick(이동 선택) 하나예요.
   - 한자 복사값은 역 사전의 한자 그대로예요(한글·영문이 끼지 않아요). 화면 전체 문자열 치환은 하지 않아요. */

/* ═════════ 1. 역 이름: 한국어 이름(한글 읽기) · 영문 · 한자 ═════════ */
const ST = V210.stations;
const stReadOf = k => String(ST[k].read || "").split(" · ")[0];
/* 길 안내에서는 차이가 나는 이름에만 한글 읽기를 덧붙여요: 난징동루역(난징둥루), 푸둥난루역 */
function stName(k) {
  const s = ST[k], base = s.ko.replace(/역$/, ""), r = stReadOf(k);
  return r && r.replace(/\s/g, "") !== base.replace(/\s/g, "") ? s.ko + "(" + r + ")" : s.ko;
}
const stShort = k => ST[k].ko.replace(/역$/, "");
function stEnHTML(k) {
  const en = H(ST[k].en);
  return k === "xtd" ? en.replace("Xintiandi", "<b>Xintiandi</b>") : en;
}
/* 역 한 줄: 역할(타는 곳·다음 역·여기서 내려요) · 이름 · 영문 · 한자 · 한자 복사 */
function stRow(k, role, opt = {}) {
  const s = ST[k], full = String(s.read || "").split(" · ")[1];
  return '<li class="st-row' + (opt.cls ? " " + opt.cls : "") + '" data-st="' + k + '">' + (opt.num ? '<span class="st-num" aria-hidden="true">' + opt.num + '</span>' : "") +
    '<span class="st-body">' + (role ? '<span class="st-role">' + H(role) + '</span>' : "") +
    '<b class="st-ko">' + H(opt.name || stName(k)) + '</b>' +
    '<span class="st-sign"><span class="st-en" lang="en">' + stEnHTML(k) + '</span> · <span class="st-zh" lang="zh-CN">' + H(s.zh) + '</span></span>' +
    (full ? '<small class="st-full">' + H(full) + '</small>' : "") +
    (s.enAlt ? '<small class="st-alt">다른 표기: <span lang="en">' + H(s.enAlt) + '</span></small>' : "") +
    (opt.note ? '<small class="st-note">' + H(opt.note) + '</small>' : "") + '</span>' +
    (opt.copy === false ? "" : btn("copy", s.zh, "한자 복사", "lite st-copy")) + '</li>';
}
/* 출입구 표지: Exit 2 / 2号口처럼 같은 번호를 짝지어요 */
const exitSign = n => '출구 ' + n + '번(<span lang="en">Exit ' + n + '</span> · <span lang="zh-CN">' + n + '号口</span>)';

/* 네 경로의 역 순서(지시서 ‘각 화면에 들어갈 실제 순서’) */
const STATION_ROUTES = {
  r1: {   // 첫날 공항 → 호텔: 자기부상열차 롱양루 하차 → 2호선 시내 방향
    title: "롱양루에서 2호선 · 난징동루까지",
    rows: () =>
      stRow("longyang", "자기부상열차에서 내려 환승", { cls: "st-on", note: "자기부상열차 종점이에요. 초록색 2号线 표지를 따라가요." }) +
      stRow("panxiang", "2호선 시내 방향 · 승강장 표지", { cls: "st-dir", name: "판샹루·국가회계학원 방면", note: "‘방면’은 열차가 가는 끝 역이에요. 여기까지 가지 않아요.", copy: false }) +
      stRow("century", "다음 역 · 승강장에서 먼저 확인", { cls: "st-next", num: "①", note: "다음 역은 세기공원(Century Park · 世纪公园)이에요." }) +
      '<li class="st-fold"><details><summary>지나가는 역 4곳 보기 (②~⑤)</summary><ol class="st-list">' +
      stRow("sstm", "", { num: "②" }) + stRow("cave", "", { num: "③" }) + stRow("pdnr", "", { num: "④" }) + stRow("ljz", "", { num: "⑤", note: "다음 역에서 내려요." }) +
      '</ol></details></li>' +
      stRow("njdl", "여기서 내려요", { cls: "st-off", num: "⑥", note: "여섯 번째 역이에요." }),
    ticket: "njdl"
  },
  r2: {   // 호텔 → 정대광장: 난징동루에서 2호선, 다음 역 루자주이 하차
    title: "난징동루에서 2호선 · 한 정거장",
    rows: () =>
      stRow("njdl", "타는 곳", { cls: "st-on", note: "호텔에서 걸어가요. 다음 역이 루자주이인 승강장으로 가요. 첫날 공항에서 올 때와 반대 방향이에요." }) +
      stRow("ljz", "내리는 곳 · 다음 역", { cls: "st-off", num: "①" })
  },
  r3: {   // 셋째 날 10호선: 예원 → 라오시먼 → 신천지 하차
    title: "난징동루에서 10호선 · 세 정거장",
    rows: () =>
      stRow("njdl", "타는 곳", { cls: "st-on", note: "10호선 표지로 들어가요. 다음 역이 예원인 승강장이면 맞아요." }) +
      stRow("yuyuan", "다음 역 · 승강장에서 먼저 확인", { cls: "st-next", num: "①" }) +
      stRow("lxm", "지나가요", { num: "②", note: "여기서 내리면 한 정거장 일러요." }) +
      stRow("xtd", "여기서 내려요", { cls: "st-off", num: "③" }) +
      '<li class="st-aux"><small>보조 안내 · 열차 앞 표시가 <b>훙차오 기차역행</b>(<span lang="en">Hongqiao Railway Station</span> · <span lang="zh-CN">虹桥火车站</span>)이든 <b>항중루행</b>(<span lang="en">Hangzhong Road</span> · <span lang="zh-CN">航中路</span>)이든 모두 세 번째 역에 서요.</small></li>',
    ticket: "xtd"
  },
  r4: {   // 귀국일 철도: 2호선 루자주이 방면 → 롱양루 자기부상열차 → 공항
    title: "난징동루 → 롱양루 → 푸동공항 T1",
    rows: () =>
      stRow("njdl", "타는 곳 · 2호선", { cls: "st-on", note: "다음 역이 루자주이인 승강장이에요." }) +
      stRow("ljz", "다음 역 · 루자주이 방면", { cls: "st-next", num: "①" }) +
      '<li class="st-fold"><details><summary>지나가는 역 4곳 보기 (②~⑤)</summary><ol class="st-list">' +
      stRow("pdnr", "", { num: "②" }) + stRow("cave", "", { num: "③" }) + stRow("sstm", "", { num: "④" }) + stRow("century", "", { num: "⑤", note: "다음 역에서 내려요." }) +
      '</ol></details></li>' +
      stRow("longyang", "여기서 내려 자기부상열차로 환승", { cls: "st-off", num: "⑥", note: "磁浮 · Maglev 표지를 따라 매표소로 가요. 자기부상열차표는 따로 사요." }) +
      stRow("pvgT12", "자기부상열차 종점 · 공항", { cls: "st-off", note: "중간 정차 없이 공항 종점까지 가요." }) +
      '<li class="st-row st-gate"><span class="st-body"><span class="st-role">마지막 걸음 · 비행기 타는 터미널</span><b class="st-ko">T1 국제선 출발</b><span class="st-sign"><span lang="en">Terminal 1 · International Departures</span> · <span lang="zh-CN">1号航站楼·国际出发</span></span><small class="st-note">공항철도 역 이름의 ‘Terminal 1 &amp; 2’와 가족이 비행기를 타는 ‘Terminal 1’은 다른 단계예요.</small></span>' + btn("copy", "1号航站楼·国际出发", "한자 복사", "lite st-copy") + '</li>',
    direct: true,
    ticket: "longyang"
  }
};
function stationRouteHTML(r, open = true) {
  const R = STATION_ROUTES[r];
  return '<section class="st-route" data-route="' + r + '"><h3 class="section">' + H(R.title) + '</h3><ol class="st-list">' + R.rows() + '</ol>' +
    (R.ticket ? '<p class="st-ticket"><span class="st-role">발매기에서 고를 목적지</span> <b>' + H(stShort(R.ticket)) + '</b> · <span lang="en">' + stEnHTML(R.ticket) + '</span> · <span lang="zh-CN">' + H(ST[R.ticket].zh) + '</span></p>' : "") +
    (R.direct ? '<p class="st-direct"><b>2호선 공항행 직통 대안</b> · 열차 앞 표시가 <b>푸동공항 1·2터미널역</b>(<span lang="en">Pudong Airport Terminal 1 &amp; 2</span> · <span lang="zh-CN">浦东1号2号航站楼</span>)이면 롱양루에서 내리지 않고 공항역까지 계속 타요. 그 뒤 T1 국제선 출발 표지를 따라가요.</p>' : "") +
    '<p class="st-hint">한글 읽기는 중국 표준어에 가까운 소리예요. 역명 옆 ‘站’은 ‘역’이라는 뜻이에요. 실제 표지의 대문자·간격·약칭은 조금 다를 수 있어요.</p>' +
    sourceLinks(V210.sources, "역 이름 출처") + '</section>';
}

/* ═════════ 2. 이동 선택(분기) ═════════ */
function legPickSet(field, value) {
  const v = legPick();
  if (value === "" || value == null) delete v[field]; else v[field] = value;
  try { localStorage.setItem(LEG_KEY, JSON.stringify(v)); return true; } catch { return false; }
}
const DIN1 = () => { const v = legPick().dinner1; return MEAL.groups.dinner1.includes(v) ? v : "lamb"; };
const DIN3 = () => legPick().dinner3 === "bbq" ? "bbq" : "pvk";
const D4REST = () => legPick().d4walk === "rest";
const D4RAIL = () => legPick().d4go === "rail";
/* 받침에 맞춘 ‘로/으로’ (ㄹ 받침과 받침 없는 말은 ‘로’) */
const ro = w => { const t = String(w).replace(/[)\]\s]+$/, ""), c = t.charCodeAt(t.length - 1); if (c >= 0xac00 && c <= 0xd7a3) { const j = (c - 0xac00) % 28; return w + (j === 0 || j === 8 ? "로" : "으로"); } return w + (/[1278lLrR]$/.test(t) ? "로" : /[0-9]$/.test(t) ? "으로" : "로"); };
const shopRec = id => nearbyPlaces[id] || [shopName(id), "", "", ""];
function pickRow(field, cur, opts, title) {
  return '<div class="leg-pick" role="group" aria-label="' + H(title) + '"><p class="leg-pick-h">' + H(title) + '</p><div class="btns">' +
    opts.map(([v, t]) => '<button class="btn subbtn leg-opt" data-act="legPick" data-id="' + H(field + ":" + v) + '" aria-pressed="' + String(cur === v) + '">' + H(t) + '</button>').join("") + '</div></div>';
}

/* ═════════ 3. 날짜별 이동 구간 ═════════
   leg: { icon, time, label, sub, from, to, item(원래 교통 일정), kid(아이와 보기 일정), walk(도보 시간표 열쇠), route(역 경로), body() } */
const walkOf = k => V210.walk[k];
const W = k => (walkOf(k) || {}).home || "";
const tOf = id => (typeof timeLabel === "function" ? timeLabel(byId[id]) : getTime(byId[id]));
const HOTEL_TO = { cn: () => hotel.cn, addr: () => hotel.addr };

function legsBetween(d, a, b) {
  const din2 = typeof din2Get === "function" ? din2Get() : null, yuSide = din2 && din2Side(din2.shop) === "예원";
  const L = [];
  const P = o => L.push(o);
  if (d === 0) {
    if (a === "depart" && b === "bag") {
      P({ icon: "plane", time: tOf("flightout"), label: "KE881 · 푸동 T1로", sub: "09:45 도착 · 입국·짐 찾기", from: "인천공항 T2", to: "푸동공항 T1", item: "flightout", kid: "flightout", dest: ["浦东国际机场1号航站楼", ""] });
      P({ icon: "train", time: tOf("maglev"), label: "자기부상열차 · 2호선", sub: "롱양루 환승 · 난징동루 하차", from: "푸동공항 T1", to: "호텔", item: "maglev", kid: "maglev", route: "r1", dest: [hotel.cn, hotel.addr], ride: true });
    }
    if (a === "bag" && b === "lunch1") P({ icon: "metro", time: getTime(byId.lunch1) + " 출발", label: "지하철 2호선 · 정대광장으로", sub: "역까지 도보 약 3~8분 · 1정거장", from: "호텔", to: "정대광장", item: "lunch1", route: "r2", zd: true, dest: ["正大广场", "上海市浦东新区陆家嘴西路168号"] });
    if (a === "lunch1" && b === "pearl") P({ icon: "walk", label: "도보 · 동방명주로", sub: W("lunch1>pearl"), from: "정대광장", to: "동방명주", walk: "lunch1>pearl", item: "pearl", dest: [byId.pearl.cn, byId.pearl.addr] });
    if (a === "pearl" && b === "tower") P({ icon: "walk", label: "도보 · 상하이타워로", sub: W("pearl>tower"), from: "동방명주", to: "상하이타워", walk: "pearl>tower", item: "tower", dest: [byId.tower.cn, byId.tower.addr] });
    if (a === "tower" && b === "bund") {
      P({ icon: "walk", label: "도보 · 관광터널 푸동 입구로", sub: W("tower>tunnel"), from: "상하이타워", to: "관광터널 푸동 쪽", walk: "tower>tunnel", item: "tunnel", dest: ["外滩观光隧道(浦东站)", "上海市浦东新区滨江大道2789号"] });
      P({ icon: "tram", time: tOf("tunnel"), label: "관광터널 · 와이탄으로", sub: "푸시 쪽→천이광장 " + W("tunnel>bund").replace("지상에서 ", ""), from: "관광터널 푸동 쪽", to: "천이광장(와이탄)", walk: "tunnel>bund", item: "tunnel", kid: "tunnel", tunnel: true, dest: [byId.bund.cn, byId.bund.addr] });
    }
    if (a === "bund" && b === "dinner1") {
      const s = DIN1(), r = shopRec(s);
      P(s === "lamb" ? { icon: "walk", label: "도보 · 양꼬치 B관 6층으로", sub: W("bund>dinner1"), from: "천이광장", to: "양꼬치 · 제일백화점 B관 6층", walk: "bund>dinner1", item: "dinner1", pick: "dinner1", dest: [r[2], r[3]] }
        : { icon: "walk", label: "도보 · " + ro(r[0]), sub: "지점 출입구 기준 · 지도에서 도보 확인", from: "천이광장", to: r[0], item: "dinner1", pick: "dinner1", dest: [r[2], r[3]], nowalk: "이 식당까지의 도보 시간은 아직 계산하지 않았어요. 아래 주소를 지도 앱에 붙여 넣어 출입구까지 확인해요." });
    }
    if (a === "dinner1" && b === "nanjing") {
      const s = DIN1(), r = shopRec(s);
      P({ icon: "walk", label: "도보 · 난징동루 보행가로", sub: s === "lamb" ? "B관 6층에서 내려가면 보행가" : r[0] + "에서 보행가로", from: r[0], to: "난징동루 보행가", item: "nanjing", dest: [byId.nanjing.cn, byId.nanjing.addr], nowalk: s === "lamb" ? "식당 건물(南京东路830号)이 보행가에 있어요. 6층에서 엘리베이터로 내려오는 시간만 따로 잡아요." : "보행가까지의 도보 시간은 지점마다 달라요. 지도 앱에서 지점 출입구 기준으로 확인해요." });
    }
    if (a === "nanjing" && b === "home1") P({ icon: "walk", time: tOf("home1"), label: "도보 · 호텔로", sub: "보행가를 나온 지점 기준", from: "난징동루 보행가", to: "호텔", walk: "dinner1>home1", item: "home1", hotel: true, dest: [hotel.cn, hotel.addr], nowalk: "보행가에서는 실제로 산책을 마친 지점에서 호텔까지 걸어요. 양꼬치 B관에서 호텔로 바로 가면 " + W("dinner1>home1") + "예요." });
  }
  if (d === 1) {
    if (a === "breakfast2" && b === "garden") P({ icon: "car", time: tOf("gozhou"), label: "오전 차 · 주가각으로", sub: "하차점→과식원은 걸어서", from: "호텔", to: "주가각 과식원", item: "gozhou", dest: [byId.garden.cn, byId.garden.addr], nowalk: "기사가 내려 주는 지점에 따라 과식원까지 걷는 거리가 달라요. 하차 지점을 받으면 그 지점에서 과식원 입구까지 확인해요." });
    if (a === "garden" && b === "bridge") {
      P({ icon: "walk", label: "도보 · 과식원 선착장으로", sub: "선착장까지 도보 약 3분", from: "과식원", to: "과식원 선착장", item: "boat", ref: ["zjjTour"], dest: ["课植园码头", ""], nowalk: "주가각 공식 추천 코스의 과식원→화신원 약 2분, 화신원→과식원 선착장 약 1분을 이어 ‘선착장까지 도보 약 3분’으로 적었어요. 관람·매표·승선 대기는 빼고 계산했어요." });
      P({ icon: "boat", time: tOf("boat"), label: "나룻배 · 북대가에서 내려요", sub: "하선점→방생교는 현장 확인", from: "과식원 선착장", to: "북대가 하선점 → 방생교", item: "boat", kid: "boat", ref: ["zjjBoat"], dest: [byId.bridge.cn, byId.bridge.addr], nowalk: "A코스는 방생교를 지나 북대가에서 내려요. 하선점에서 방생교까지는 계산 결과가 175m와 2.88km로 갈려 도보 시간을 비워 두었어요. 계단을 피해 같은 강변에서 만날 지점을 먼저 정해요." });
    }
    if (a === "bridge" && b === "riverlunch") P({ icon: "walk", label: "방생교 옆 · 웨이수이위안", sub: "北大街182号 · 다리 바로 옆", from: "방생교", to: "웨이수이위안", item: "riverlunch", ref: ["weishui"], dest: [shopRec("weishui")[2], shopRec("weishui")[3]], nowalk: "웨이수이위안은 방생교 바로 옆 北大街182号예요. 357호의 다른 식당(허셴관)이나 다른 강변의 아포차루에는 이 거리를 적용하지 않아요." });
    if (a === "riverlunch" && b === "tea") P({ icon: "walk", label: "도보 · 강남제일다루로", sub: "같은 북대가 · 208호", from: "웨이수이위안(182호)", to: "강남제일다루(208호)", item: "tea", dest: [shopRec("firstTea")[2], shopRec("firstTea")[3]], nowalk: "같은 북대가 거리의 182호에서 208호로 가요. 도보 분은 계산하지 않았어요. 아포차루(东井街)를 고르면 다른 길이에요." });
    if (a === "tea" && b === "yuyuan") {
      P({ icon: "walk", label: "도보 · 기사 승차점으로", sub: "승차 위치를 정하면 도보 시간 확인", from: "강변 찻집", to: "기사 승차점", item: "van2", dest: ["", ""], nowalk: "기사가 승차 지점을 정하면 찻집에서 그곳까지의 도보 시간을 확인해요. 정해지기 전에는 분을 적지 않아요." });
      P({ icon: "car", time: tOf("van2"), label: "오후 차 · 주가각→예원", sub: "예원 하차점→구곡교는 걸어서", from: "주가각", to: "예원 · 구곡교", item: "van2", dest: [byId.yuyuan.cn, byId.yuyuan.addr], nowalk: "예원 하차 지점에서 구곡교까지 걷는 시간은 하차 위치에 따라 달라요." });
    }
    if (a === "yuyuan" && b === "bfc") {
      if (yuSide) { const r = shopRec(din2.shop); P({ icon: "walk", label: "도보 · " + ro(r[0]), sub: r[1] || "예원 상가 안", from: "예원 · 구곡교", to: r[0], item: "bfc", pick: "din2", dest: [r[2], r[3]], nowalk: "예원 상가 안에서 식당 건물과 층을 찾아가요. 도보 분은 계산하지 않았어요." }); }
      else { const r = din2 ? shopRec(din2.shop) : null; P({ icon: "walk", label: "도보 · BFC몰로", sub: W("yuyuan>bfc"), from: "구곡교 광장", to: r ? "BFC몰 · " + r[0] : "BFC몰", walk: "yuyuan>bfc", item: "bfc", pick: "din2", dest: r ? [r[2], r[3]] : ["外滩金融中心", "上海市黄浦区中山东二路600号"] }); }
    }
    if (a === "bfc" && b === "bfcview") {
      if (yuSide) P({ icon: "walk", label: "도보 · BFC 야경으로", sub: "예원 식당→BFC " + W("yuyuan>bfc").replace("도보 ", ""), from: shopRec(din2.shop)[0], to: "BFC 루프탑", walk: "yuyuan>bfc", item: "bfcview", pick: "din2", dest: ["外滩金融中心", "上海市黄浦区中山东二路600号"], alt: "야경을 건너뛰면 예원에서 디디를 불러 호텔로 바로 가요." });
      else P({ icon: "walk", label: "건물 안 · 루프탑으로", sub: "같은 BFC · 층·엘리베이터 이동", from: din2 ? shopRec(din2.shop)[0] : "BFC 식당", to: "BFC 루프탑", item: "bfcview", pick: "din2", dest: ["外滩金融中心", "上海市黄浦区中山东二路600号"], nowalk: "같은 건물 안에서 층만 옮겨요. 식당 층(라오지탕 남구 4층, 상하이탄 북구 N3동 5층)에서 엘리베이터로 루프탑 층을 찾아가요." });
    }
    if (a === "bfcview" && b === "rest2") P({ icon: "car", time: tOf("home2"), label: "디디로 호텔 복귀", sub: "호텔 주소를 기사에게 보여줘요", from: "BFC", to: "호텔", item: "home2", hotel: true, dest: [hotel.cn, hotel.addr] });
  }
  if (d === 2) {
    if (a === "prep3" && b === "gov") P({ icon: "metro", time: tOf("sub"), label: "지하철 10호선 · 청사로", sub: "3정거장 · 신천지역 하차", from: "호텔", to: "임시정부 청사", item: "sub", route: "r3", dest: [byId.gov.cn, byId.gov.addr] });
    if (a === "gov" && b === "xintiandi") P({ icon: "walk", label: "도보 · 신천지 북리로", sub: W("gov>xintiandi"), from: "임시정부 청사", to: "신천지 북리", walk: "gov>xintiandi", item: "xintiandi", dest: [byId.xintiandi.cn, byId.xintiandi.addr] });
    if (a === "xintiandi" && b === "tian") P({ icon: "walk", time: tOf("walk3"), label: "도보 · 티엔즈팡 1호문으로", sub: W("xintiandi>tian") + " · 가족 30~40분", from: "신천지 북리", to: "티엔즈팡 1호문", walk: "xintiandi>tian", item: "walk3", ref: ["xtdTzf"], dest: [byId.tian.cn, byId.tian.addr], note: "10:40 출발·11:00 관광은 일정 목표예요." });
    if (a === "tian" && b === "hotpot") P({ icon: "walk", label: "도보 · 일월광중심으로", sub: W("tian>hotpot") + " · 식당 4층", from: "티엔즈팡 1호문", to: "좌정우원 · 일월광중심 4층", walk: "tian>hotpot", item: "hotpot", dest: [shopRec("hotpot")[2], shopRec("hotpot")[3]], note: "1호문 앞 지상 횡단보도를 건너 몰로 들어간 뒤, 엘리베이터로 식당 층(4층)에 올라가요. 건물 사이 걷기와 층 이동을 따로 생각해요." });
    if (a === "hotpot" && b === "disney") {
      P({ icon: "meet", time: tOf("meet3"), label: "밴 집합 · 식당 층→승차 문", sub: "기사와 정한 문 · 층 이동 포함", from: "식당 4층", to: "밴 승차 지점", item: "meet3", dest: [shopRec("hotpot")[2], shopRec("hotpot")[3]], nowalk: "4층에서 엘리베이터로 내려와 기사와 정한 문으로 가요. 승차 위치를 정하면 도보 시간을 확인해요." });
      P({ icon: "car", time: tOf("van"), label: "디즈니행 밴", sub: "하차점→정문 도보·보안검색 별도", from: "일월광중심", to: "디즈니 정문", item: "van", dest: [byId.disney.cn, byId.disney.addr], nowalk: "밴 하차 지점에서 정문까지 걷는 시간과 보안검색·입장 줄은 이동 시간과 따로예요." });
    }
    parkLegs(a, b, P);
  }
  if (d === 3) {
    if (a === "pack" && b === "walk4") P({ icon: "walk", time: tOf("walk4"), label: "도보 · 보행가 초입으로", sub: "호텔에서 약 1분", from: "호텔", to: "난징동루 보행가 초입", item: "walk4", dest: [byId.walk4.cn, byId.walk4.addr] });
    if (a === "walk4" && b === "shop") P({ icon: "walk", label: "도보 · 제일식품상점으로", sub: "호텔에서 편도 약 10분(초입 포함)", from: "보행가 초입", to: "제일식품상점", walk: "shop>hotel", item: "shop", dest: ["上海市第一食品商店", "上海市黄浦区南京东路720号"], note: "호텔→제일식품상점 편도 약 10분 안에 보행가 초입까지의 1분이 들어 있어요. 1분을 또 더하지 않아요. 매장 체류 시간은 따로예요." });
    if (b === "airport") {
      if (a !== "pack") P({ icon: "walk", lobby: true, label: "도보 · 호텔 로비로", sub: a === "shop" ? "편도 약 10분 · " + (D4RAIL() ? "09:25" : "09:45") + " 합류" : "로비 " + (D4RAIL() ? "09:25" : "09:45") + " 합류", from: a === "shop" ? "제일식품상점" : "보행가", to: "호텔 로비", walk: a === "shop" ? "shop>hotel" : "", item: "out", hotel: true, dest: [hotel.cn, hotel.addr], note: D4RAIL() ? "철도안은 09:25 로비 합류예요. 쇼핑을 하면 시간이 빠듯해 건너뛰는 편이 나아요." : "차량안은 09:45 로비 합류예요. 09:30 쇼핑 뒤 걸어오면 쇼핑과 층 이동 여유가 적어요." });
      P(D4RAIL() ? { icon: "train", time: "09:40", label: "철도 · 푸동 T1로", sub: "2호선 → 롱양루 자기부상열차", from: "호텔", to: "푸동공항 T1 국제선 출발", item: "out", route: "r4", rail: true, dest: ["浦东国际机场1号航站楼", ""] }
        : { icon: "car", time: tOf("out"), label: "차량 · 푸동 T1로", sub: "09:45 로비 합류 · 체크아웃", from: "호텔", to: "푸동공항 T1 출발층", item: "out", rail: false, dest: ["浦东国际机场1号航站楼", ""], nowalk: "기사 승차 지점과 차량번호는 당일 받은 뒤 확인해요." });
    }
    if (a === "airport" && b === "incheon") {
      P({ icon: "walk", label: "수속 후 탑승구로", sub: "탑승권에서 게이트 확인", from: "출국 수속", to: "탑승구", item: "airport", dest: ["", ""], nowalk: "게이트 번호는 탑승권에 나와요. 번호를 확인한 뒤 공항 안내 표지로 걷는 시간을 확인해요." });
      P({ icon: "plane", time: tOf("flyhome"), label: "KE888 · 인천으로", sub: "인천 T2 17:10 도착", from: "푸동공항 T1", to: "인천공항 T2", item: "flyhome", kid: "flyhome", dest: ["", ""] });
    }
  }
  return L;
}
/* 12월 28일 파크 안: 채택한 순서(기본/미키 먼저)·선택 놀이 생략·피노키오/바보사에 맞춰 도보 시간표의 구간만 써요 */
function parkLegs(a, b, P) {
  const d3 = DIN3(), dn = d3 === "pvk" ? "피노키오 키친" : "바보사 바운티", mf = droute() === "mickeyFirst";
  const pk = (k, o) => P({ icon: "walk", walk: walkOf(k) ? k : "", sub: walkOf(k) ? W(k) : o.sub, dest: [byId.disney.cn, byId.disney.addr], disneyMap: true, ...o });
  const A = a, B = b === "friends3" ? MICKEY : b;
  if (A === "disney" && B === "parade") pk("disney>parade", { label: "도보 · 퍼레이드 관람 위치로", from: "정문 안 안내소", to: "피노키오 키친 앞(관람 후보)", item: "parade", note: "퍼레이드를 피노키오 앞에서 보기로 한 경우예요. 토이스토리 쪽 등 다른 곳에서 보면 이 시간을 쓰지 않아요." });
  if (A === "disney" && B === MICKEY) pk("disney>friends3", { label: "도보 · 상상의 정원 미키로", from: "정문 안", to: "상상의 정원(미키)", item: "friends3", act: "friends3", ref: ["mickey"] });
  if (A === "friends3" && B === "parade") pk("friends3>parade", { label: "도보 · 피노키오 앞 퍼레이드", from: "상상의 정원", to: "피노키오 키친 앞", item: "parade" });
  if (A === "parade" && B === "zooland") pk("parade>zooland", { label: "도보 · 주토피아 핫 퍼슈트로", from: "피노키오 앞", to: "주토피아 경찰서 부근", item: "zooland", note: "퍼레이드 통제가 풀린 뒤 움직여요. 구역 대기와 탑승 대기는 따로예요." });
  if (A === "zooland" && B === "break3") pk("", { label: "주토피아 안 · 거리로", sub: "같은 구역 안", from: "핫 퍼슈트", to: "주토피아 거리", item: "break3", nowalk: "같은 주토피아 구역 안에서 움직여요." });
  if (A === "break3" && B === "familyrides") pk("", { label: "판타지랜드의 곰돌이 푸로", sub: "입구 경로 확인", from: "주토피아", to: "곰돌이 푸(판타지랜드)", item: "familyrides", pick: "skip", nowalk: "주토피아 경찰서와 곰돌이 푸 건물 중심 사이는 지도에서 1~2분으로 나오지만 출입구 기준이 아니에요. 열린 길과 실제 입구를 맞춰 보기 전에는 분을 적지 않아요." });
  if (A === "familyrides" && B === "dinner3") pk("familyrides>dinner3:" + d3, { label: "도보 · " + ro(dn), from: "곰돌이 푸", to: dn, item: "dinner3", pick: "dinner3", dest: [shopRec(d3)[2], shopRec(d3)[3]] });
  if (A === "break3" && B === "dinner3") pk(d3 === "pvk" ? "break3>dinner3:pvk" : "", { label: "도보 · " + ro(dn), sub: "주토피아→" + dn + " · 지도에서 확인", from: "주토피아 경찰서 부근", to: dn, item: "dinner3", pick: "dinner3", dest: [shopRec(d3)[2], shopRec(d3)[3]], ...(d3 === "pvk" ? {} : { nowalk: "주토피아에서 바보사 바운티로 바로 가는 도보 시간은 계산하지 않았어요." }) });
  if (A === "dinner3" && B === MICKEY) pk("dinner3>friends3:" + d3, { label: "도보 · 상상의 정원 미키로", from: dn, to: "상상의 정원(미키)", item: "friends3", act: "friends3", pick: "dinner3", ref: ["mickey"] });
  if (A === "friends3" && B === "castle") pk("friends3>castle", { label: "도보 · 성 앞 공연 자리로", from: "상상의 정원", to: "성 부근", item: "castle" });
  if (A === "dinner3" && B === "castle") pk("", { label: "도보 · 성 앞 관람 구역으로", sub: "당일 지정 구역 확인", from: dn, to: "성 앞 관람 구역", item: "castle", pick: "dinner3", nowalk: "당일 지정 관람 구역이 정해지면 " + dn + "에서 그곳까지의 시간을 확인해요." });
  if (B === "home3") {
    pk("castle>gate", { time: tOf("leave3"), label: "도보 · 정문 쪽 승차 지점으로", sub: "평상시 5~10분 · 승차 위치 정하면 확인", from: "성 부근", to: "정문 → 기사 승차 지점", item: "leave3", clash: true });
    P({ icon: "car", time: tOf("returnvan"), label: "귀가 밴 · 호텔로", sub: "승차 위치는 기사 지정", from: "승차 지점", to: "호텔", item: "returnvan", hotel: true, dest: [hotel.cn, hotel.addr], clash: true });
  }
}
/* 하루의 핀 순서(분기 반영)와 구간 버튼 */
function legsFor(d, stops) {
  return stops.map((s, i) => i === 0 ? [] : legsBetween(d, stops[i - 1].act || stops[i - 1].id, s.act || s.id).map((l, k) => ({ ...l, si: i, key: d + ":" + (stops[i - 1].act || stops[i - 1].id) + ">" + (s.act || s.id) + ":" + k })));
}
const _mapStops0 = mapStops;
mapStops = function (d) {
  let s = _mapStops0(d);
  if (d === 0) s = s.map(x => x.id === "lunch1" ? { ...x, when: lunchWhen() } : x.id === "dinner1" && DIN1() !== "lamb" ? { ...x, label: "와이탄 저녁", note: shopRec(DIN1())[0] } : x);
  if (d === 1) { const p = din2Get(); if (p && din2Side(p.shop) === "예원") s = s.map(x => x.id === "bfc" ? { ...x, label: "예원 저녁", note: shopRec(p.shop)[0] } : x); }
  if (d === 3 && (D4REST() || D4RAIL())) s = s.filter(x => !(x.id === "shop" || (D4REST() && x.id === "walk4")));
  return s;
};
/* 정대광장 핀: 12:00은 출발, 점심은 13시 무렵(계획). 가족이 고친 시각은 그대로 둬요. */
function lunchWhen() {
  const t = getTime(byId.lunch1);
  return t === "12:00" ? "13시 무렵(계획)" : t + " 출발 뒤";
}
function legByKey(key) {
  const [d, pair] = String(key).split(":"), di = Number(d), stops = mapStops(di);
  if (!stops) return null;
  const all = legsFor(di, stops).flat();
  return all.find(l => l.key === key) || all.find(l => l.key.startsWith(di + ":" + pair + ":")) || null;
}

/* ═════════ 4. 이동 안내 화면 ═════════ */
const LEG_ICON = { walk: "도보", metro: "지하철", train: "열차", car: "차량", plane: "비행기", boat: "나룻배", tram: "관광터널", meet: "집합" };
function legChipHTML(l, W0, y) {
  const kid = mode === "kid" && l.kid && hasKidStuff(l.kid);
  const mw = LEG_ICON[l.icon] || "이동", tline = l.time || (l.label.startsWith(mw) ? "" : mw);   // 이름이 ‘도보 · …’이면 수단을 두 번 쓰지 않아요
  const words = [tline, l.label, l.sub].filter(Boolean).join(" ");   // 낭독 이름 = 버튼에 보이는 글자
  /* 원래 교통 일정을 대표하는 버튼은 승인된 아이콘 연결표의 그림을 그대로 써요(도보 접근 버튼은 걷기 기호) */
  const ti = transitInfo[l.item], main = !!ti && (ti[0] === l.icon || (l.item === "home2" && l.icon === "car"));
  const art = main && (iconFiles.byId[l.item] || iconFiles.byKind[ti[0]]) && !(typeof stopSvg !== "undefined" && stopSvg[l.item]);
  return '<button class="rm-chip rm-move' + (kid ? " has-kid" : "") + '" data-act="move" data-id="' + H(l.key) + '" data-map="1" data-leg="' + H(l.key) + '" data-si="' + l.si + '"' + (main ? ' data-item="' + l.item + '"' : "") + ' style="left:' + (W0 / 2).toFixed(1) + 'px;top:' + y.toFixed(1) + 'px" aria-label="' + H(words) + ' · 이동 안내"><span class="rm-chip-icon' + (art ? " has-art" : "") + '">' + (main ? iconFor(l.item, ti[0]) : (mapIcons[l.icon] || mapIcons.walk)) + '</span><span class="rm-chip-text">' + (tline ? '<time>' + H(tline) + '</time>' : "") + '<b>' + H(l.label) + '</b>' + (l.sub ? '<small>' + H(l.sub) + '</small>' : "") + '</span></button>';
}
function walkBasisHTML(k) {
  const w = walkOf(k); if (!w) return "";
  return '<details class="leg-basis"><summary>도보 시간 근거 · ' + H(w.seg) + '</summary><p>지도 경로 추정(대표 지점 사이): ' + w.routes.map(r => '<a target="_blank" rel="noopener" href="' + H(r.url) + '">' + H(r.name) + ' ' + r.m.toLocaleString("ko-KR") + 'm · ' + r.min + '분</a>').join(" / ") + '</p><p class="muted">' + H(w.cond) + '</p><p class="muted">혼잡·매장 층·승강장·보안검색·유모차 우회 시간은 넣지 않았어요. 가족 걸음 여유는 따로 잡아요.</p></details>';
}
function destHTML(l) {
  const [cn, addr] = l.dest || ["", ""]; if (!cn && !addr) return "";
  return '<div class="leg-dest"><p class="leg-dest-h">도착지 · ' + H(l.to) + '</p>' + (cn ? '<p class="leg-cn" lang="zh-CN">' + H(cn) + '</p>' : "") + (addr ? '<p class="leg-addr" lang="zh-CN">' + H(addr) + '</p>' : "") +
    '<div class="btns">' + (cn ? btn("copy", cn, "이름 한자 복사", "lite") : "") + (addr ? btn("copy", addr, "주소 복사", "lite") : "") + '</div></div>';
}
const STROLLER = {
  r1: "유모차 두 대는 역 안의 无障碍电梯(엘리베이터) 표지를 따라 지상으로 올라가요. 계단을 이용할 일행과 출구에서 다시 만나요.",
  r2: "출구 번호가 같아도 계단 없는 길은 따로 확인해요. 유모차는 无障碍电梯 표지를 따라가고, 2번 출구 지상에서 만나요.",
  r3: "6번 출구가 청사 매표소에 가까워요. 유모차는 5번 출구 쪽 지상 엘리베이터(无障碍电梯)를 이용하고, 두 팀이 나뉘면 马当路304号 매표소 앞에서 만나요.",
  r4: "캐리어 7개와 유모차 2대라 엘리베이터 위치를 먼저 찾아요. 환승 통로가 길면 일행을 두 팀으로 나눠 움직여요."
};
function legStepsHTML(l) {
  const li = [];
  if (l.zd) {
    li.push('<li><b class="leg-k">도보 약 3~8분</b> 호텔에서 난징동루역(<span lang="zh-CN">南京东路站</span>)으로 걸어가요.</li>');
    li.push('<li><b class="leg-k">지하철 1정거장</b> 다음 역이 루자주이(<span lang="zh-CN">陆家嘴</span>)인 2호선을 타세요.</li>');
    li.push('<li><b class="leg-k">약 3분 뒤 하차</b> 2번 출구의 <span lang="zh-CN">正大广场</span> 표지를 따라가요. 점심은 6층이에요.</li>');
  } else if (l.route === "r1") {
    li.push('<li><b class="leg-k">자기부상열차 약 8분</b> 푸동공항에서 롱양루역(룽양루)까지 중간 정차 없이 가요.</li>');
    li.push('<li><b class="leg-k">환승</b> 롱양루역에서 2호선 표를 사고 시내 방향 승강장으로 가요.</li>');
    li.push('<li><b class="leg-k">지하철 6정거장</b> 난징동루역(난징둥루)에서 내려요.</li>');
    li.push('<li><b class="leg-k">도보</b> 난징동루역에서 호텔 입구(<span lang="zh-CN">山西南路200号</span>)까지 걸어요.</li>');
  } else if (l.route === "r3") {
    li.push('<li><b class="leg-k">도보 약 3~8분</b> 호텔에서 난징동루역으로 걸어가요.</li>');
    li.push('<li><b class="leg-k">지하철 3정거장</b> 10호선을 타고 신천지역(신톈디)에서 내려요.</li>');
    li.push('<li><b class="leg-k">도보</b> 출구에서 청사 매표소(<span lang="zh-CN">马当路304号</span>)로 가요.</li>');
  } else if (l.route === "r4") {
    li.push('<li><b class="leg-k">09:25 로비 합류</b> 체크아웃 뒤 09:40경 출발해요.</li>');
    li.push('<li><b class="leg-k">도보 약 3~8분</b> 호텔에서 난징동루역으로 걸어가요.</li>');
    li.push('<li><b class="leg-k">지하철 6정거장</b> 2호선 루자주이 방면을 타고 롱양루역(룽양루)에서 내려요.</li>');
    li.push('<li><b class="leg-k">환승 · 자기부상열차</b> 매표소에서 당일 항공 예약을 보여주고 공항행 편도를 사요.</li>');
    li.push('<li><b class="leg-k">도보</b> 1号航站楼 → 国际出发 표지를 따라 T1 국제선 출발로 가요.</li>');
  } else if (l.tunnel) {
    li.push('<li><b class="leg-k">줄·탑승</b> 푸동 쪽 입구에서 표를 사고 강 밑 객차를 타요.</li>');
    li.push('<li><b class="leg-k">' + H(W("tunnel>bund")) + '</b> 푸시(와이탄) 쪽에서 지상으로 올라와 천이광장으로 걸어요.</li>');
  } else if (l.walk && walkOf(l.walk)) {
    li.push('<li><b class="leg-k">' + H(W(l.walk)) + '</b> ' + H(l.from) + '에서 ' + H(l.to) + '까지 걸어요.</li>');
  } else if (l.time) {
    li.push('<li><b class="leg-k">' + H(l.time) + '</b> ' + H(LEG_ICON[l.icon] || "이동") + ' · ' + H(l.from) + ' → ' + H(l.to) + '</li>');
  }
  if (l.note) li.push('<li class="leg-note">' + H(l.note) + '</li>');
  if (l.nowalk) li.push('<li class="leg-note">' + H(l.nowalk) + '</li>');
  if (l.alt) li.push('<li class="leg-note">' + H(l.alt) + '</li>');
  return li.length ? '<ol class="leg-steps">' + li.join("") + '</ol>' : "";
}
function legPicksHTML(l) {
  if (l.pick === "dinner1") return pickRow("dinner1", DIN1(), MEAL.groups.dinner1.map(id => [id, shopRec(id)[0]]), "와이탄 저녁 식당");
  if (l.pick === "din2") return '<p class="muted leg-pick-h">예원 저녁과 BFC 저녁은 ‘BFC몰 저녁’ 상세의 식당 고르기에서 바꿔요.</p><div class="btns">' + btn("adult", "bfc", "저녁 식당 고르기 열기", "btn subbtn") + '</div>';
  if (l.pick === "dinner3" && /:(break3|familyrides)>/.test(l.key)) return pickRow("skipRides", legSkip() ? "1" : "", [["", "선택 놀이 하기"], ["1", "선택 놀이 건너뛰기"]], "대기가 길면") + pickRow("dinner3", DIN3(), [["pvk", "피노키오 키친(우선)"], ["bbq", "바보사 바운티(대체)"]], "파크 저녁 식당");
  if (l.pick === "dinner3") return pickRow("dinner3", DIN3(), [["pvk", "피노키오 키친(우선)"], ["bbq", "바보사 바운티(대체)"]], "파크 저녁 식당");
  if (l.pick === "skip") return pickRow("skipRides", legSkip() ? "1" : "", [["", "선택 놀이 하기"], ["1", "선택 놀이 건너뛰기"]], "대기가 길면");
  if (l.item === "walk4" || (l.item === "shop") || (l.item === "out")) return pickRow("d4walk", D4REST() ? "rest" : "", [["", "아침 산책"], ["rest", "객실 휴식"]], "12월 29일 아침") + pickRow("d4go", D4RAIL() ? "rail" : "", [["", "차량(10:00)"], ["rail", "철도(09:40)"]], "공항 가는 방법");
  return "";
}
function moveSheet(key, embed) {
  const l = legByKey(key);
  if (!l) return ["이동 안내", '<h2>이 구간은 지금 선택에서 쓰지 않아요</h2><p class="muted">홈 지도에서 지금 순서의 가운데 버튼을 눌러 주세요.</p>' + btn("close", "", "홈으로", "btn subbtn")];
  const it = byId[l.item], R = l.route;
  let html = '<p class="kicker leg-kicker">' + H(days[Number(key.split(":")[0])].date) + ' · ' + H(LEG_ICON[l.icon] || "이동") + (l.time ? ' · ' + H(l.time) : "") + '</p>' +
    (embed ? '<p class="leg-h">' : '<h2 class="leg-h">') + H(l.from) + ' → ' + H(l.to) + (embed ? '</p>' : '</h2>') +
    '<p class="leg-sub"><b>' + H(l.label) + '</b>' + (l.sub ? ' · ' + H(l.sub) : "") + '</p>';
  if (l.zd) {
    /* 첫 화면: 타는 곳 / 내리는 곳 / 출구 / 복사 — 아래로 내리지 않아도 보이게 */
    html += '<ol class="st-list st-top">' + stRow("njdl", "타는 곳", { cls: "st-on" }) + stRow("ljz", "내리는 곳 · 1정거장", { cls: "st-off" }) + '</ol>' +
      '<p class="leg-exit">한 정거장 뒤 내려 2번 출구(<span lang="en">Exit 2</span> · <span lang="zh-CN">2号口</span>)로 가세요.</p>';
  }
  html += legStepsHTML(l);
  if (R && !l.zd) html += stationRouteHTML(R);
  if (l.zd) html += '<p class="muted">호텔 안내의 역까지 도보 3분/8분은 출입구를 정하지 않은 자료예요. 탑승 대기·개찰구·엘리베이터·6층 이동은 따로예요. 루자주이 2번 출구는 몰 운영사 안내이고, 계단 없는 길은 현장에서 확인해요.</p>' + sourceLinks([V210.refs.hotelStation, V210.refs.njdlLjz, V210.refs.zdExit], "근거");
  html += destHTML(l);
  if (R) html += '<p class="leg-stroller"><b>유모차</b> ' + H(STROLLER[R]) + '</p>';
  if (l.zd) html += '<details class="phrase"><summary>유모차용 엘리베이터는 어디예요?</summary><div class="phrase-cn" lang="zh-CN">请问，无障碍电梯在哪里？</div>' + speechControls("请问，无障碍电梯在哪里？") + btn("copy", "请问，无障碍电梯在哪里？", "중국어 복사", "lite") + '</details>';
  if (l.zd) { const bd = typeof V29 !== "undefined" && V29.book.find(b => b.key === "bd-26"); if (bd) html += '<aside class="book-copy"><p data-book="bd-26"><b>' + H(bd.title) + '</b> ' + H(bd.adult) + ' <small>(한국어 여행책)</small></p></aside>'; }   // 기존 카드의 책 문구 유지
  if (l.walk) html += walkBasisHTML(l.walk);
  if (l.ref) html += sourceLinks(l.ref.map(k => V210.refs[k]), "근거");
  if (l.clash && typeof vanClashHTML === "function") html += vanClashHTML();
  html += legPicksHTML(l);
  if (l.disneyMap && typeof disneyMapsHTML === "function") html += '<section class="dmaps-mini"><h3 class="section">디즈니 지도</h3>' + disneyMapsHTML(false) + '</section>';
  const links = [];
  if (l.act === "friends3") links.push(btn("friends3", "", "미키 만나기 안내 열기", "btn subbtn"));
  else if (it) links.push(btn("adult", l.item, "일정 상세 · 시간 수정 · 메모: " + it.name, "btn subbtn"));
  if (l.ride) links.push(btn("ride", "", "발권·환승 단계 사진으로 보기", "btn subbtn"));
  if (l.kid && hasKidStuff(l.kid)) links.push(btn("kid", l.kid, "아이와 보기", "btn subbtn kid-open"));
  if (!embed) html += '<div class="btns leg-links">' + links.join("") + '</div>';
  return [l.label, '<section class="leg-card" id="legCard" data-leg="' + H(key) + '">' + html + '</section>'];
}

/* ═════════ 5. 연결: 화면 종류·버튼·장소 상세 ═════════ */
const _v29SheetFor0 = v29SheetFor;
v29SheetFor = function (type, id) { return type === "move" ? moveSheet(id) : _v29SheetFor0(type, id); };
const _v29Act0 = v29Act;
v29Act = function (a, id, t) {
  if (a === "legPick") {
    const [f, v] = String(id).split(":"), legWas = sheet && sheet[0] === "move" ? legByKey(sheet[1]) : null, ok = legPickSet(f, f === "skipRides" ? (v ? true : "") : v);
    if (!ok) { notify("저장하지 못했어요"); return true; }
    render();
    if (sheet && sheet[0] === "move") {
      const k0 = sheet[1], d = Number(k0.split(":")[0]), from = k0.split(":")[1].split(">")[0], y = el("modal").scrollTop;
      const all = legsFor(d, mapStops(d)).flat(), was = legWas;
      const k = (all.find(x => x.key === k0 && (!was || (x.item === was.item && !!x.lobby === !!was.lobby))) ||
        (was && all.find(x => x.item === was.item && !!x.lobby === !!was.lobby)) || all.find(x => x.key.startsWith(d + ":" + from + ">")) || { key: k0 }).key;
      openSheet("move", k, false);
      el("modal").scrollTop = y;
      el("body").querySelector('[data-act="legPick"][data-id="' + CSS.escape(id) + '"]')?.focus({ preventScroll: true });
    }
    notify("이동 안내를 바꿨어요");
    return true;
  }
  return _v29Act0(a, id, t);
};
/* 장소 상세: 호텔 짐 맡기기·정대광장은 같은 이동 카드를, 교통 일정은 역 이름 경로를 붙여요 */
const _v29Sheet0 = v29Sheet;
v29Sheet = function (type, id, html) {
  html = _v29Sheet0(type, id, html);
  if (type !== "stop" || !byId[id]) return html;
  if (id === "bag" || id === "lunch1") {
    const card = '<section class="go-card" id="toZhengda" data-move="bag>lunch1"><h3 class="section">호텔 → 정대광장 가는 법</h3>' + moveSheet("0:bag>lunch1:0", true)[1] + '</section>';
    html = html.replace(/<section class="go-card" id="toZhengda"[\s\S]*?<\/section>/, () => card);
    if (!html.includes('id="toZhengda"')) html += card;
  }
  const add = { maglev: "r1", sub: "r3" }[id];
  if (add && !html.includes('data-route="' + add + '"')) {
    const i = html.indexOf('<section class="my-notes"'), s = stationRouteHTML(add);
    html = i >= 0 ? html.slice(0, i) + s + html.slice(i) : html + s;
  }
  if (id === "out" && !html.includes('data-route="r4"')) {
    const s = D4RAIL() ? stationRouteHTML("r4") : '<details class="st-rail-alt"><summary>철도를 고르면 · 역 이름 보기</summary>' + stationRouteHTML("r4") + '</details>';
    const i = html.indexOf('<section class="my-notes"');
    html = i >= 0 ? html.slice(0, i) + s + html.slice(i) : html + s;
  }
  return html;
};
/* 장소·식당 검색: 가족에게 익숙한 역 이름(롱양루·루자주이·푸동·신천지·예원)도 찾아요. 앱 안 사전이라 오프라인에서도 같아요. */
const ST_SEARCH = { njdl: "0:bag>lunch1:0", ljz: "0:bag>lunch1:0", longyang: "0:depart>bag:1", century: "0:depart>bag:1", sstm: "0:depart>bag:1", cave: "0:depart>bag:1", pdnr: "0:depart>bag:1", pvgT12: "3:@out", yuyuan: "2:prep3>gov:0", lxm: "2:prep3>gov:0", xtd: "2:prep3>gov:0" };
const ST_ALIAS = { longyang: ["롱양루", "룽양루"], ljz: ["루자주이", "루자쭈이"], pvgT12: ["푸동", "푸둥", "푸동공항", "공항역"], xtd: ["신천지", "신톈디", "Xintiandi"], yuyuan: ["예원", "위위안"], njdl: ["난징동루", "난징둥루"], pdnr: ["Pudong Road (South)"], sstm: ["Science & Technology Museum"] };
window.addEventListener("DOMContentLoaded", () => {
  if (typeof buildSearchIndex !== "function") return;
  const base = buildSearchIndex;
  buildSearchIndex = function () {
    const e = base(), norm = typeof searchNorm === "function" ? searchNorm : x => String(x).toLowerCase();
    for (const [k, leg] of Object.entries(ST_SEARCH)) {
      const s = ST[k], set = new Set([s.ko, s.ko.replace(/역$/, ""), stReadOf(k), s.en, s.zh, s.enAlt, ...(ST_ALIAS[k] || [])].filter(Boolean).map(norm));
      e.push({ key: "station:" + k, type: "station", act: leg.includes("@") ? "adult" : "move", id: leg.includes("@") ? leg.split("@")[1] : leg, kidId: null, title: stName(k), sub: s.en + " · " + s.zh, cn: s.zh, addr: "", days: [Number(leg[0])], aliases: [...set], order: e.length, dayText: days[Number(leg[0])].date });
    }
    return e;
  };
});
/* 12월 27일 밤 이동은 디디(차량)로 호텔 복귀예요(장소 상세 문구와 같은 이름). 시각·메모는 그대로예요. */
for (const d of days) for (const it of d.items) if (it.id === "home2") { it.name = "디디로 호텔 복귀"; it.desc = "BFC몰에서 디디로 호텔에 돌아가요. 21시 숙소 복귀가 목표예요."; }
