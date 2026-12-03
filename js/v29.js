/* v2.9 (12월 3일 통합지시서): 아이콘 29개 · 끼니별 실제 식당 · 이동 49구간 · 책 문구 40건 · 예원 저녁 화면 ·
   예원/책 사진 2형식 팩 · 디즈니 가족 동선과 지도 · 색칠 도안 좌표. 표시값은 js/v29-data.js(V29)에서 읽어요.
   일정 53개의 ID·기본 시각, 바우처·바꾼 시각·주문·먹은 기록·메모·쇼핑 체크의 저장 형식은 그대로예요. */

/* ═════════ 1. 아이콘: 연결표 한 장을 지도·장소 목록·식당 줄·검색·상세가 함께 읽어요 ═════════ */
const ICON_OF = (() => {
  const m = {}, key = (act, id) => act === "hotel" ? "hotel:" : act === "shoplist" ? "shoplist:" : act === "stop" ? "stop:" + id : "shop:" + id;
  for (const r of V29.icons.places) m[key(r.act, r.id)] = r.icon;
  for (const r of V29.icons.restaurants) m["shop:" + r.id] = r.icon;
  for (const [k, v] of Object.entries(V29.icons.other)) { const [t, id] = k.split(":"); if (t === "stop") m["stop:" + id] = v; else if (t === "near" || t === "food" || t === "shop") m["shop:" + id] = v; else if (t === "shoplist") m["shoplist:"] = v; else m[k] = v; }
  for (const r of V29.icons.placeExtras) m[key(r.act, r.id)] = r.icon;
  return m;
})();
const iconSvg = n => n && n.startsWith("svg:") ? n.slice(4) : null;
const iconFile = n => n && !iconSvg(n) ? "media/icons/" + n + ".webp" : null;
const iconKeyOf = (act, id) => act === "hotel" ? "hotel:" : act === "shoplist" ? "shoplist:" : act === "stop" ? "stop:" + id : "shop:" + id;
/* 기존 표(지도 byId · 식당 shopIconFiles)를 연결표 값으로 맞춰요. 아직 그림이 없는 5종은 기존 기호(car·meet·metro·park·walk)를 써요. */
const stopSvg = {};
for (const [k, n] of Object.entries(ICON_OF)) {
  const [t, id] = k.split(":"), f = iconFile(n);
  if (t === "shop") { if (f) shopIconFiles[id] = f; else delete shopIconFiles[id]; }
  if (t === "stop") { if (f) { iconFiles.byId[id] = f; delete stopSvg[id]; } else { delete iconFiles.byId[id]; stopSvg[id] = iconSvg(n); } }
}
function placeIconHTML(act, id, cls) {
  const n = ICON_OF[iconKeyOf(act, id)]; if (!n) return "";
  const c = cls || "shop-ico", f = iconFile(n);
  return f ? '<img class="' + c + '" src="' + H(f) + '" alt="" width="48" height="48" data-icon="' + H(n) + '">' : '<span class="' + c + ' neutral" aria-hidden="true" data-icon="' + H(n) + '">' + (mapIcons[iconSvg(n)] || mapIcons.place) + '</span>';
}
/* 장소식당 → 장소의 아래쪽 쇼핑·마트·칭즈·미술관 줄에도 같은 그림 */
const placeExtrasHTMLv27 = placeExtrasHTML;
placeExtrasHTML = function (q) {
  return placeExtrasHTMLv27(q).replace(/<button class="listing( shop-card)?" data-act="(near|shoplist)" data-id="([^"]*)">(?!<img|<span class="shop-ico)/g, (m, sc, act, id) => m + placeIconHTML(act, id));
};

/* ═════════ 2. 끼니별 실제 식당 ═════════ */
const MEAL = V29.meals;
const MEAL_WHERE = {
  zhejiangBreakfast: "저장중루 149호 · 포장", hexianZj: "주가각 북대가 357호", tangBfc: "BFC몰 북구 N3동 5층", yangRiyue: "일월광중심 타이캉 구역 B2층",
  songhelouYuyuan: "예원상가 5호문 안 1~2층", icnParisCroissant: "인천 T2 1층 일반구역(보안검색 전)", icnLinas: "인천 T2 3층 면세구역 266번 게이트 부근",
  pvgGate16: "푸동 T1 국제선 16번 게이트 부근", pvgGate21: "푸동 T1 국제선 21번 게이트 부근"
};
const MEAL_GROUP = { zhejiangBreakfast: "면·한 끼 식사", hexianZj: "중국 가정식·요리", tangBfc: "중국 가정식·요리", yangRiyue: "만두·딤섬", songhelouYuyuan: "면·한 끼 식사", icnParisCroissant: "디저트·간식", icnLinas: "면·한 끼 식사", pvgGate16: "면·한 끼 식사", pvgGate21: "면·한 끼 식사" };
const refKeyOf = u => { if (u.startsWith("existing:")) { const k = u.slice(9); return placeReferences[k] ? k : null; } const k = "ref29_" + Math.abs([...u].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7)).toString(36); placeReferences[k] = placeReferences[k] || ["지점·지도 자료", u]; return k; };
for (const b of MEAL.branches) {
  const refs = b.sources.map(refKeyOf).filter(Boolean).join(" ");
  if (nearbyPlaces[b.id]) { const p = nearbyPlaces[b.id]; p[2] = b.copyName; p[3] = b.copyAddress; if (refs && !String(p[5] || "").includes(refs)) p[5] = [p[5], refs].filter(Boolean).join(" "); }
  else nearbyPlaces[b.id] = [b.name, MEAL_WHERE[b.id] || "", b.copyName, b.copyAddress, b.note, refs];
  if (!shopMeta[b.id]) shopMeta[b.id] = [MEAL_GROUP[b.id] || "면·한 끼 식사", b.menuOrCategory];
  if (food[b.id]) food[b.id][1] = food[b.id][1] || b.copyName;
}
nearbyPlaces.nanxiang[1] = "예원 · 구곡교 앞(豫园路87号)";
if (placeReviews.yulan) placeReviews.yulan.why = "예원 상가에서 일곱 명이 요리를 나눌 때 먼저 볼 곳이에요. 저녁을 여기서 먹으면 BFC는 야경만 보거나 숙소로 바로 돌아가도 돼요.";
if (nearbyPlaces.yulan && /BFC몰 저녁 계획은 그대로/.test(nearbyPlaces.yulan[4])) nearbyPlaces.yulan[4] = nearbyPlaces.yulan[4].replace(/BFC몰 저녁 계획은 그대로예요\.?/, "저녁을 여기서 먹으면 BFC는 야경만 보거나 숙소로 바로 돌아가도 돼요.");
Object.assign(searchAliases, { zhejiangBreakfast: ["라오스다빙유탸오", "대병유조", "유탸오", "또우장", "老式大饼油条"], hexianZj: ["허셴관", "荷鲜馆"], tangBfc: ["상하이탄", "上海滩"], yangRiyue: ["양스덤플링 일월광", "小杨生煎"], songhelouYuyuan: ["송학루", "송학루면관", "松鹤楼"], icnParisCroissant: ["파리크라상"], icnLinas: ["리나스"], pvgGate16: ["위안란즈", "源兰制"], pvgGate21: ["르상찬팅", "日上餐厅"] });
/* 2일 저녁: 기존 bfc ID의 제목만 바꾸고, 예원·BFC 두 선택을 같은 크기로 보여요 */
{ const b = days[1].items.find(i => i.id === "bfc"); b.planName = b.planName || b.name; b.name = "저녁 · 예원 또는 BFC몰"; b.desc = "예원 근처(옥란상·송학루면관·남상만두점) 또는 BFC몰(라오지탕·상하이탄)에서 먹어요. 실제로 식사하는 그룹만 고르면 돼요."; }
for (const m of routeMaps) for (const s of m.stops) {
  if (s.id === "bfc") { s.label = "저녁 · 예원 또는 BFC몰"; s.note = "예원 3곳 · BFC 2곳"; }
  if (MEAL.groups[s.id] && Array.isArray(MEAL.groups[s.id]) && s.kind === "meal" && s.id !== "dinner1") s.note = "식당 후보 " + MEAL.groups[s.id].length + "곳";
}
const MEAL_TITLE = { depart: "출국 전 아침 · 인천 T2", lunch1: "점심 식당 고르기", breakfast2: "근처에서 먹기·포장", prep3: "근처에서 먹기·포장", pack: "근처에서 먹기·포장", riverlunch: "강변 점심 고르기", tea: "찻집 고르기", hotpot: "점심 고르기 · 일월광중심", dinner3: "파크 저녁 고르기", airport: "탑승구 근처 식당" };
const mealGroupOf = stop => MEAL.groups[stop] ? stop : MEAL.alsoShow[stop] || null;
const mealIdsOn = stop => { const g = mealGroupOf(stop); if (!g) return []; const v = MEAL.groups[g]; return Array.isArray(v) ? v : [...v["예원"], ...v["BFC"]]; };
function mealGroupHTML(stop) {
  const g = mealGroupOf(stop); if (!g || g === "dinner1" || g === "lunch1" || BREAKFAST_TITLE[g]) return "";
  if (g === "bfc") return dinner2HTML();
  const ids = MEAL.groups[g], vd = days.findIndex(d => d.items.some(i => i.id === stop)), order = typeof ateOrder === "function" ? ateOrder(ids, vd) : ids.map(id => ({ id, why: "" }));
  const lead = g === "airport" ? '<p class="note">탑승권의 실제 게이트를 먼저 확인한 뒤 가까운 곳을 골라요. 예전 D71 후기는 이 두 곳의 근거로 쓰지 않아요.</p>' : g === "depart" ? '<p class="muted">공항 공식 목록에 24시간으로 안내된 두 곳이에요.</p>' : "";
  return '<section class="meal-group" id="mealGroup" data-meal="' + g + '"><h3 class="section">' + H(MEAL_TITLE[g] || "식당 고르기") + ' <small>' + ids.length + '곳</small></h3>' + lead + order.map(o => row(pickAct(o.id), o.id, nearbyPlaces[o.id] ? nearbyPlaces[o.id][0] : shopName(o.id), (nearbyPlaces[o.id] ? nearbyPlaces[o.id][1] : shopWhere(o.id)) + (o.why ? " · " + o.why : ""))).join("") + guideRefs(stop) + '</section>';
}
/* ‘강변 식당 메뉴 참고’처럼 지점이 정해지지 않은 안내는 끼니 후보 수에 넣지 않고 참고로만 둬요 */
function guideRefs(stop) {
  const x = byId[stop]; if (!x || typeof mealGuides !== "function") return "";
  const g = mealGuides(x).filter(k => food[k]); return g.length ? '<h4 class="meal-ref">참고 <small>지점 미정 · 후보 수에 넣지 않아요</small></h4>' + g.map(k => row("food", k, foodGuides[k], food[k][2] + " · 지점 미정")).join("") : "";
}
/* 같은 화면에 식당 카드가 있으면 아래 ‘주변 후보’ 표에서는 빼요(같은 지점을 두 번 출력하지 않아요) */
const stopPairsV28 = stopPairs;
stopPairs = function (stop) { const skip = new Set(mealIdsOn(stop)); return stopPairsV28(stop).filter(r => !skip.has(r.destination)); };
/* 2일 저녁 선택(이 휴대폰에만 저장): {shop} */
const DIN2_KEY = "shTripDinner2";
const din2Get = () => { try { const v = JSON.parse(localStorage.getItem(DIN2_KEY) || "null"); return v && mealIdsOn("bfc").includes(v.shop) ? v : null; } catch { return null; } };
const din2Side = shop => MEAL.groups.bfc["예원"].includes(shop) ? "예원" : "BFC";
function dinner2HTML() {
  const pick = din2Get(), block = side => '<div class="din2-side" data-side="' + side + '"><h4>' + (side === "예원" ? "예원 근처에서 먹기" : "BFC몰에서 먹기") + ' <small>' + MEAL.groups.bfc[side].length + '곳</small></h4>' +
    MEAL.groups.bfc[side].map(id => '<div class="din2-row' + (pick && pick.shop === id ? " picked" : "") + '" data-shop="' + id + '">' + row(pickAct(id), id, nearbyPlaces[id][0], nearbyPlaces[id][1]) + '<button class="lite din2-pick" data-act="din2Pick" data-id="' + id + '" aria-pressed="' + !!(pick && pick.shop === id) + '">' + (pick && pick.shop === id ? "✓ 여기서 먹기로 했어요" : "여기서 저녁 먹기") + '</button></div>').join("") + '</div>';
  let chosen = '<p class="muted" id="din2None">아직 고르지 않았어요. 실제로 식사하는 그룹만 골라도 돼요.</p>';
  if (pick) {
    const p = nearbyPlaces[pick.shop], side = din2Side(pick.shop);
    const next = side === "예원" ? ["구곡교", p[0], "BFC 야경을 보러 가기 / 숙소로 돌아가기"] : ["예원", p[0] + " (" + p[1] + ")", "야경 / 숙소"];
    chosen = '<div class="din2-chosen" id="din2Chosen" data-shop="' + pick.shop + '"><b>우리 가족 저녁: ' + H(p[0]) + '</b> <small>' + side + '</small>' + address({ cn: p[2], addr: p[3] }) + '<p class="din2-next" id="din2Next">' + next.map(H).join(" → ") + '</p><div class="btns">' + btn("din2Pick", "", "선택 지우기", "btn subbtn") + '</div></div>';
  }
  return '<section class="din2" id="din2"><h3 class="section">2일차 저녁 · 예원 또는 BFC몰</h3>' + chosen + '<div class="din2-grid">' + block("예원") + block("BFC") + '</div><p class="muted">고른 곳은 예원과 저녁 화면에 함께 보여요. 일정과 메모는 그대로예요.</p></section>';
}
/* 조식: 지점은 끼니별 선택 순서대로, 책 문구(B12·B13)와 메뉴 한자·물어볼 말·배달 순서 */
function breakfastHTML(id) {
  const ids = MEAL.groups[id] || ["ytPancake", "zhejiangBreakfast", "shen"];
  const menu = BREAKFAST_MENU.map(([cn, ko]) => '<button class="bf-item" data-act="bigCopy" data-id="' + H(cn) + '" aria-label="' + H(ko) + ' 한자 크게 보고 복사"><b lang="zh-CN">' + H(cn) + '</b><span>' + H(ko) + '</span></button>').join("");
  const order = "您好，我们想要：" + BREAKFAST_MENU.map(m => m[0]).join("、") + "。";
  const say = ([ko, cn]) => '<details class="phrase"><summary>' + H(ko) + '</summary><div class="phrase-cn" lang="zh-CN">' + H(cn) + '</div>' + speechControls(cn) + btn("copy", cn, "중국어 복사", "lite") + '</details>';
  return '<section class="breakfast" id="breakfastBox"><h3 class="section">아침 먹기</h3><p>따뜻한 두유(豆浆)에 유탸오(油条)를 곁들여요.</p>' +
    '<h4>메뉴 이름 <small>누르면 크게 보고 복사</small></h4><div class="bf-menu">' + menu + '</div>' +
    '<details class="phrase"><summary>메뉴 여섯 가지를 한 번에 보여 주기</summary><div class="phrase-cn" lang="zh-CN">' + H(order) + '</div>' + speechControls(order) + btn("copy", order, "중국어 복사", "lite") + '</details>' +
    '<h4>가게에서 물어볼 말</h4>' + BREAKFAST_ASK.map(say).join("") +
    '<h4>' + H(MEAL_TITLE[id] || "근처에서 먹기·포장") + ' <small>' + ids.length + '곳</small></h4><div id="bfShops">' + ids.map(k => row(pickAct(k), k, nearbyPlaces[k][0], nearbyPlaces[k][1])).join("") + '</div>' +
    '<p class="muted">선다청은 07:30 개점 안내가 있어 07시 바로 앉아 먹을 곳으로는 뒤에 뒀어요. 지점마다 파는 것(지엔빙 포장 / 전통 간식·완탕 / 두유·유탸오)이 달라요.</p>' +
    '<h4>객실로 배달시키기</h4><ol class="bf-steps"><li>호텔 주소를 복사해 배달 앱에 넣어요.</li><li>가게가 지금 영업 중인지, 예상 도착 시각을 확인해요.</li><li>프런트에서 받는지, 객실 앞까지 오는지 수령 장소를 확인해요.</li></ol>' +
    '<div class="btns">' + btn("copy", hotel.addr, "호텔 주소 복사", "btn subbtn") + btn("delivery4", "", "호텔 배달 메뉴") + '</div>' +
    '<p class="muted">특정 가게가 아침에 배달된다는 확인은 아직 없어요. 07시 식사에 늦게 여는 곳은 ‘늦은 아침’으로 생각해 주세요. 호텔 유료 조식은 별도 선택이에요.</p></section>';
}

/* ═════════ 3. 같은 날 이웃한 49구간의 이동 안내 ═════════
   지금 시간표(바꾼 시각 기준) 순서로 바로 앞·뒤 일정을 찾고, 표에 그 쌍이 있을 때만 보여요. 시각을 바꿔 순서가 바뀌면 엉뚱한 구간을 띄우지 않아요. */
const MOVES = V29.moves;
const moveOf = (a, b) => MOVES.find(m => m.fromId === a && m.toId === b) || null;
const fullDayOrder = d => visitOrder(d, true);   // 3일차는 방문 순서표(9절)를 따라요
function neighbors(id) { const d = days.find(d => d.items.some(i => i.id === id)); if (!d) return [null, null]; const l = fullDayOrder(d), k = l.findIndex(i => i.id === id); return [l[k - 1] || null, l[k + 1] || null]; }
/* 표의 문장 가운데 앱 작업자에게 쓴 문장(‘~하지 마세요’, ‘~표시해요’ 등)은 화면에 내지 않아요 */
const MOVE_DEV = /(쓰지 마세요|열 수 있게 해요|따로 표시해요|같은 주소를 보여줘요|매장별 출발점을 쓰고|기본 경로로 잡지 않아요|단정하지 않아요|되돌아가서 먹도록 안내하지 않아요|화살표|기본 순서를|승인안)/;
const moveText = m => m.copy.split(/(?<=[.요])\s+/).filter(s => !MOVE_DEV.test(s)).join(" ");
const MOVE_DETAIL = new Set(["maglev", "sub", "gozhou", "van2", "van", "returnvan", "walk3", "out", "home2", "meet3", "leave3", "flightout", "flyhome"]);
const DISNEY_ROUTE_IDS = new Set(["disney", "zooland", "parade", "break3", "familyrides", "tree", "caval", "dinner3", "castle"]);
function moveCard(m, side, here, html) {
  if (!m) return "";
  if (m.fromId === "bag" && m.toId === "lunch1") return "";   // 호텔→정대광장은 아래 단계별 카드 하나로 보여요
  const head = side === "next" ? "다음 장소 가는 법 · " + (byId[m.toId] ? byId[m.toId].name : m.toTitle) : "여기 오는 길 · " + (byId[m.fromId] ? byId[m.fromId].name : m.fromTitle) + "에서";
  const route = m.review === "승인 동선으로 대체" || (DISNEY_ROUTE_IDS.has(m.fromId) && DISNEY_ROUTE_IDS.has(m.toId));
  const body = route ? '<p>파크 안에서는 ‘우리 가족 동선’ 순서(입장 → 오후 퍼레이드 → 주토피아·핫 퍼슈트 → 곰돌이 푸 → 피노키오 키친 → 미키 만나기 → 성 앞 야간 공연)로 움직여요. 당일 공연·마감 시각에 맞춰 순서를 바꿀 수 있어요.</p><div class="btns">' + btn("dmap", "route", "우리 가족 동선 보기", "btn subbtn") + '</div>' : '<p>' + H(moveText(m)) + '</p>';
  const other = side === "next" ? m.toId : m.fromId, det = [m.fromId, m.toId].find(x => MOVE_DETAIL.has(x) && x !== here);
  return '<section class="move-card" data-move="' + H(m.fromId + ">" + m.toId) + '" data-side="' + side + '"><h3 class="section">' + H(head) + '</h3>' + body + (det ? '<div class="btns">' + btn("stop", det, "자세한 이동 안내 열기", "btn subbtn") + '</div>' : "") + (!route && other !== det && byId[other] && !(html || "").includes('data-act="stop" data-id="' + other + '"') ? '<div class="btns">' + btn("stop", other, (side === "next" ? "다음 일정 열기: " : "앞 일정 열기: ") + byId[other].name, "lite") + '</div>' : "") + '</section>';
}
function movesHTML(id, html) { if (DISNEY_BLOCK.includes(id) && disneySeq().includes(id)) { const [p] = neighbors(id); return (id === "disney" && p ? moveCard(moveOf(p.id, id), "arrive", id, html) : "") + (id === "home3" && p ? moveCard(moveOf(p.id, id), "arrive", id, html) : "") + (disneyMoveHTML(id) || ""); }
  const [p, n] = neighbors(id); return (p ? moveCard(moveOf(p.id, id), "arrive", id, html) : "") + (n ? moveCard(moveOf(id, n.id), "next", id, html) : ""); }
function toZhengdaHTML() {
  const ask = "请问，无障碍电梯在哪里？", bd = V29.book.find(b => b.key === "bd-26"), m = moveOf("bag", "lunch1");
  return '<section class="go-card" id="toZhengda" data-move="bag>lunch1"><h3 class="section">호텔 → 정대광장 가는 법</h3><p class="muted">11:40 짐을 맡기고 12:00 루자주이로 이동, 13시 무렵 점심이에요.</p>' +
    '<ol class="go-steps"><li>호텔(山西南路200号)에서 <b lang="zh-CN">南京东路站</b>으로 걸어가요.</li><li><b>2호선</b>을 타요. 다음 역이 <b lang="zh-CN">陆家嘴</b>, 한 정거장이에요.</li><li><b lang="zh-CN">陆家嘴站 2号口</b>로 나가요.</li><li><b lang="zh-CN">正大广场</b> 6층 식당가로 올라가요.</li></ol>' +
    (m ? '<p>' + H(moveText(m)) + '</p>' : "") +
    '<div class="btns">' + btn("copy", TO_ZHENGDA_ADDR, "택시 목적지 복사", "btn subbtn") + '</div>' +
    '<details class="phrase"><summary>유모차용 엘리베이터는 어디예요?</summary><div class="phrase-cn" lang="zh-CN">' + H(ask) + '</div>' + speechControls(ask) + btn("copy", ask, "중국어 복사", "lite") + '</details>' +
    (bd ? '<aside class="book-copy"><p data-book="bd-26"><b>' + H(bd.title) + '</b> ' + H(bd.adult) + ' <small>(한국어 여행책)</small></p></aside>' : "") +
    '<p class="muted">정대광장 운영사가 2번 출구를 안내해요. 그 출구의 계단 없는 길과 호텔 앞 보행 경로는 현장에서 확인해요.</p>' + sourceLinks([["정대광장 교통 안내", "https://www.superbrandmall.com/en/contact-us"]], "출처") + '</section>';
}

/* ═════════ 4. 책 문구 40건: 대상 화면의 ‘한국어 여행책’ 상자 한 곳에 ═════════
   12월 3일 문구가 있는 대상은 그 문구로 바꾸고(같은 설명을 두 번 붙이지 않아요), 없는 대상은 12월 2일 원고를 그대로 써요. */
const BOOK29 = {};
for (const b of V29.book) for (const t of b.targets) (BOOK29[t] = BOOK29[t] || []).push(b);
for (const t of Object.keys(BOOK29)) bookText[t] = [];
bookText["stop:yuyuan"] = [];   // 예원은 원고 카드 11개가 같은 내용을 나눠 담아요
function bookHTML(keys, shown) {
  const ps = [];
  for (const k of keys) {
    for (const b of BOOK29[k] || []) if (!shown.has(b.key)) { shown.add(b.key); ps.push('<p data-book="' + b.key + '"><b>' + H(b.title) + '</b> ' + H(b.adult) + '</p>'); }
    for (const t of bookText[k] || []) if (!shown.has(t)) { shown.add(t); ps.push('<p data-book="' + k + '">' + H(t) + '</p>'); }
  }
  if (!ps.length || shown.has("@tag")) return ps.length ? '<aside class="book-copy">' + ps.join("") + '</aside>' : "";
  shown.add("@tag");
  return '<aside class="book-copy" id="bookCopy"><b class="book-tag">한국어 여행책</b>' + ps.join("") + keys.map(k => OFFICIAL[k.split(":")[1]] && !B[k.split(":")[1]] ? officialLinks(k.split(":")[1]) : "").join("") + '</aside>';
}
const bookFeature = (name, cls) => (BOOK29["feature:" + name] || BOOK29["reference:" + name] || []).map(b => '<details class="book-help ' + (cls || "") + '" data-book="' + b.key + '"><summary>' + H(b.title) + '</summary><p>' + H(b.adult) + '</p></details>').join("");
{ const it = shopList.find(i => i.key === "dabaitu"), b = V29.book.find(x => x.key === "bd-23"); if (it && b) it.book = b.adult; }
/* 장소식당 → 식당의 두 그룹 제목 아래에 알아두기 한 줄(app.js의 renderGuide가 불러요) */
function guideExtras() {
  /* 그룹의 마지막 식당 줄 뒤에 붙여요(제목과 식당 줄은 이어진 채로) */
  if (scope === "food") for (const [g, f] of [["중국 가정식·요리", "중국가정식"], ["만두·딤섬", "만두·딤섬"]]) { const h = document.querySelector('#results .food-group[data-group="' + g + '"]'); if (!h) continue; let last = h; while (last.nextElementSibling && last.nextElementSibling.classList.contains("shop-card")) last = last.nextElementSibling; last.insertAdjacentHTML("afterend", bookFeature(f, "group-help")); }
}

/* ═════════ 5. 예원: 저녁에 실제로 보는 곳부터 ═════════ */
const YU = V29.yuCards;
const YU_PHOTOS = [["yu-book-bridge", "b54-yuyuan-pond"], ["yu-book-lane", "b59-yuyuan-lane", "yu-book-night"], ["yu-book-courtyard"], ["yu-book-pond"], ["yu-book-plan"], ["yu-book-sansui", "yu-book-rockery"], ["yu-book-wanhua"], ["yu-book-dianchun", "yu-book-dragon"], ["yu-book-huijing", "yu-book-jade"], ["yu-book-inner", "yu-book-stage"], ["yu-book-dumplings", "b58-nanxiang-basket", "yu-book-shopfront", "b58-nanxiang-shop", "yu-book-noodleshop", "yu-book-noodles"]];
const yuCard = (i, kid) => { const c = YU[i]; return '<article class="yu-card" data-yu="' + i + '"><h4>' + H(c.title) + '</h4><p>' + H(kid ? c.child : c.adult) + '</p>' + famAlbumHTML(YU_PHOTOS[i].map(x => "id=" + x), "가족 책 사진") + '</article>'; };
function yuyuanHTML() {
  return '<section class="yu-evening" id="yuEvening"><h3 class="section">오늘 저녁에 보는 곳</h3><p class="muted">17시쯤 도착해요. 구곡교 → 호심정 외관 → 예원 옛거리·야경 → 저녁 선택 순서예요.</p>' + yuCard(0) + yuCard(1) + '<p class="book-src muted">한국어 여행책 B53~B59를 대조해 정리했어요.</p></section>' +
    '<section class="yu-dinner"><h3 class="section">저녁</h3>' + yuCard(10) + dinner2HTML() + '</section>' +
    '<details class="yu-garden" id="yuGarden"><summary>낮에 정원에 들어간다면 <small>유료 정원 · 통상 09:00~16:30</small></summary><p class="note">구곡교와 호심정은 정원 밖이에요. 정원은 표를 사서 들어가고, 시 공개자료의 통상 운영은 09:00~16:30이에요. 특별 야간 개방·조명 행사는 12월 27일 운영이 확인될 때만 일정으로 보세요.</p>' + [2, 3, 4, 5, 6, 7, 8, 9].map(i => yuCard(i)).join("") + sourceLinks([["상하이시 예원 안내", "https://www.shanghai.gov.cn/citywalk/20260625/3a8ac74e088f4d468d9c3434b0b43d94.html"], ["시 공개자료의 통상 운영시간", "https://portuguese.shanghai.gov.cn/cmsres/21/215358590a7a4774b13510018a69b9f8/ddfcf27fd2280dcc79e826926865b83e.pdf#page=13"]], "운영 시간 출처") + '</details>';
}
/* 아이용 예원: ‘다리 찾기 · 용 찾기 · 만두 찾기’ 세 장에서 출발(가족 사진이 없으면 공개 사진과 원고로) */
function yuKidHTML() {
  const three = [["다리 찾기", "yu-book-bridge", "구곡교가 몇 번 꺾이는지 세어 볼까?"], ["용 찾기", "yu-book-dragon", "담장 위 용의 머리를 찾아볼까?"], ["만두 찾기", "yu-book-dumplings", "찜통 속 작은 만두와 접시 위 큰 만두를 찾아볼까?"]];
  const have = three.filter(t => famBlobs.has(t[1]));
  return '<section class="kid-card yu-kid" id="yuKid"><h3>예원에서 찾아볼 것</h3>' + three.map(([t, , q]) => '<p class="yu-kid-q"><b>' + H(t) + '</b> ' + H(q) + '</p>').join("") + (have.length ? famAlbumHTML(have.map(t => "id=" + t[1]), "사진으로 먼저 찾아봐요") : '<p class="muted">가족 책 사진을 가져오면 다리·용·만두 사진이 여기에 보여요.</p>') + '</section>';
}

/* ═════════ 6. 가족 책 사진 2형식 팩: 예원 19장 · 조식·와이탄·톈쯔팡·과식원 9장 ═════════ */
const localTest = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
famPacks["yuyuan-book-20261203"] = { rows: (localTest && Array.isArray(window.__SH_TEST_YU_TABLE)) ? window.__SH_TEST_YU_TABLE : V29.yuPhotos, done: (n, all) => "예원 책 사진 " + n + "장을 이 휴대폰에 저장했어요. 가족 책 사진은 모두 " + all + "장이에요." };
famPacks["book-details-20261203"] = { rows: (localTest && Array.isArray(window.__SH_TEST_BD_TABLE)) ? window.__SH_TEST_BD_TABLE : V29.bookPhotos, done: (n, all) => "조식·와이탄·톈쯔팡·과식원 책 사진 " + n + "장을 이 휴대폰에 저장했어요. 가족 책 사진은 모두 " + all + "장이에요." };
famExtra.push(...famPacks["yuyuan-book-20261203"].rows, ...famPacks["book-details-20261203"].rows.map(r => ({ ...r, kindNote: /^b1[23]-/.test(r.id) ? "음식 종류를 알아보는 책 사진이에요. 이 가게에서 받은 음식 사진이 아니에요." : "" })));
const famAlbumHTMLv28 = famAlbumHTML;
famAlbumHTML = function (targets, title) { const h = famAlbumHTMLv28(targets, title); if (!h) return ""; const note = famRows(targets).find(r => r.kindNote); return note ? h.replace("</h3>", '</h3><p class="muted fam-note">' + H(note.kindNote) + '</p>') : h; };
function famSettingsHTML() {
  const n = famBlobs.size, count = rows => rows.filter(r => famBlobs.has(r.id)).length;
  const packs = [["기본 39장", famTable], ["예원 19장", famPacks["yuyuan-book-20261203"].rows], ["조식·와이탄·톈쯔팡·과식원 9장", famPacks["book-details-20261203"].rows]];
  return '<section class="set-sec" id="setFam" tabindex="-1" aria-labelledby="setFamH"><h2 id="setFamH">가족 책 사진</h2><p id="famCount"><b>' + (n ? "이 휴대폰에 저장한 가족 책 사진 " + n + "장" : FAM_NONE) + '</b></p>' +
    '<ul class="fam-packs" id="famPacks">' + packs.map(([t, rows]) => '<li>' + H(t) + ' <b>' + count(rows) + ' / ' + rows.length + '</b></li>').join("") + '</ul>' +
    '<div class="btns"><button class="btn" id="famImportBtn" data-act="famImport" data-id=""' + (famBusy ? " disabled" : "") + '>가족 책 사진 가져오기</button></div><p class="note" id="famStatus"' + (famStatus ? "" : " hidden") + '>' + H(famStatus) + '</p>' +
    '<p class="muted">가족이 받은 파일(‘상하이_가족폰_책사진39장.json’, 예원 사진, 조식·와이탄 사진)을 하나씩 고르면 인터넷 없이 저장돼요. 순서는 상관없고, 같은 파일을 다시 골라도 장수가 늘지 않아요. 사진은 이 휴대폰 안에만 있고 앱의 ‘오프라인 준비’ 파일 수에는 들어가지 않아요.</p></section>' + helpHTML() + disneyFileSettingsHTML();
}
function helpHTML() { const h = bookFeature("한자주소 복사") + bookFeature("예약·줄서기") + bookFeature("점원에게 보여주기"); return h ? '<section class="set-sec" id="setHelp"><h2>앱으로 지도·주문 쓰기 <small>한국어 여행책</small></h2>' + h + '</section>' : ""; }

/* ═════════ 7. 디즈니: 우리 가족 동선 · 가족용 한국어 구역도 · 공식 지도(중·영문) ═════════ */
const DMAP = {
  route: { file: "media/maps/shanghai-disney-route.png", w: 1140, h: 1155, title: "우리 가족 동선(기본 동선 그림)", alt: "상하이 디즈니랜드 구역 위에 1번부터 7번까지 방문 순서를 그린 가족 동선도" },
  zones: { file: "media/maps/disney-park-ko.png", w: 1170, h: 1275, title: "가족용 한국어 구역도", alt: "상하이 디즈니랜드 여덟 구역을 한국어와 영어로 적은 가족용 구역도" }
};
const ROUTE_STEPS = [["1", "입장·퇴장", "disney", "정문"], ["2", "오후 퍼레이드", "parade", "판타지랜드·보물만 경계의 지정 관람 구간"], ["3", "핫 퍼슈트", "zooland", "주토피아"], ["4", "곰돌이 푸", "familyrides", "판타지랜드 · 대기가 짧을 때"], ["5", "피노키오 키친", "dinner3", "판타지랜드"], ["6", "미키 만나기", "friends3", "상상의 정원 · 만남 마감 시각을 먼저 확인"], ["7", "성 앞 야간 공연", "castle", "상상의 정원"]];
const ZONES = [["토이 스토리 랜드", "Toy Story Land"], ["판타지랜드", "Fantasyland"], ["주토피아", "Zootopia"], ["투모로우랜드", "Tomorrowland"], ["보물만", "Treasure Cove"], ["상상의 정원", "Gardens of Imagination"], ["어드벤처 아일", "Adventure Isle"], ["미키 애비뉴", "Mickey Avenue"]];
const SIGNS = [["화장실", "洗手间"], ["유모차·휠체어 대여", "童车及轮椅租赁"], ["아기 돌봄 센터", "母婴中心"], ["안내소", "游客服务"]];
const DISNEY_PDF_URL = "https://static.shanghaidisneyresort.com/web-img-gallery/park-map-260227.pdf";
function dmapImg(k) { const m = DMAP[k]; return '<button class="dmap-img" data-act="dmapBig" data-id="' + k + '" aria-label="' + H(m.title) + ' 크게 보기"><img src="' + m.file + '" alt="' + H(m.alt) + '" width="' + m.w + '" height="' + m.h + '" loading="lazy"></button>'; }
function dmapBody(k) {
  if (k === "route") return '<p class="muted dmap-base">그림은 기본 동선이에요. 아래 목록이 지금 쓰는 순서예요.</p>' + dmapImg("route") + disneyStepsHTML();
  if (k === "zones") return dmapImg("zones") + '<ul class="dmap-zones" id="zoneList">' + ZONES.map(([ko, en]) => '<li><b>' + H(ko) + '</b> <span lang="en">' + H(en) + '</span></li>').join("") + '</ul><h4>가족이 자주 찾는 현장 표지</h4><ul class="dmap-signs">' + SIGNS.map(([ko, cn]) => '<li>' + H(ko) + ' ' + btn("bigCopy", cn, cn, "lite") + '</li>').join("") + '</ul><p class="muted">공식 중·영문 지도를 참고해 만든 구역 개략도예요. 시설 위치와 통로는 공식 원본을 보세요.</p>';
  return officialPdfHTML();
}
function disneyMapsHTML(full) {
  if (!full) return '<div class="btns dmap-links" id="dmapLinks">' + btn("dmap", "route", "우리 가족 동선", "btn subbtn") + btn("dmap", "zones", "한국어 구역도", "btn subbtn") + btn("dmap", "official", "공식 지도(중·영문)", "lite") + '</div>';
  return '<section class="dmaps" id="disneyMaps"><h3 class="section">디즈니 지도</h3><div class="seg dmap-seg" role="group" aria-label="지도 고르기">' + [["route", "가족 동선"], ["zones", "구역도"], ["official", "공식 지도"]].map(([k, t]) => '<button data-act="dmapTab" data-id="' + k + '" aria-pressed="' + (dmapTab === k) + '">' + t + '</button>').join("") + '</div><div id="dmapBody">' + dmapBody(dmapTab) + '</div></section>' + disneyPlanHTML();
}
let dmapTab = "route";
/* 공식 PDF: 가족이 ‘공식 PDF 담기’로 고른 파일을 이 휴대폰에 따로 저장(바우처와 섞지 않아요) */
const DFILE_DB = "shTripFamilyFiles", DFILE_KEY = "disney-official";
let dfile = null, dfileUrl = null, dfileStatus = "";
function dfileOpen() { return new Promise((ok, no) => { const r = indexedDB.open(DFILE_DB, 1); r.onupgradeneeded = () => r.result.createObjectStore("files"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); }
async function dfileLoad() { try { const db = await dfileOpen(); dfile = await new Promise((ok, no) => { const q = db.transaction("files").objectStore("files").get(DFILE_KEY); q.onsuccess = () => ok(q.result || null); q.onerror = () => no(q.error); }); db.close(); } catch { dfile = null; } }
async function dfileSave(f) {
  const head = new Uint8Array(await f.slice(0, 5).arrayBuffer()), isPdf = String.fromCharCode(...head) === "%PDF-";
  if (!isPdf || (f.type && f.type !== "application/pdf" && f.type !== "application/octet-stream")) { dfileStatus = "PDF 파일이 아니에요. 저장한 지도는 그대로예요."; return false; }
  const rec = { name: f.name, size: f.size, blob: new Blob([await f.arrayBuffer()], { type: "application/pdf" }), saved: new Date().toISOString() };
  try { const db = await dfileOpen(); await new Promise((ok, no) => { const tx = db.transaction("files", "readwrite"); tx.objectStore("files").put(rec, DFILE_KEY); tx.oncomplete = ok; tx.onerror = () => no(tx.error); tx.onabort = () => no(tx.error); }); db.close(); } catch { dfileStatus = "저장하지 못했어요. 휴대폰 저장 공간을 확인해 주세요."; return false; }
  await dfileLoad(); dfileStatus = "디즈니 공식 지도 PDF를 이 휴대폰에 저장했어요."; return true;
}
function officialPdfHTML() {
  if (dfileUrl) { URL.revokeObjectURL(dfileUrl); dfileUrl = null; }
  let html = '<p>사진으로 확인한 공식 파크 지도는 중국어·영어판이에요. 공식 한국어판은 확인하지 못했어요.</p>';
  if (dfile) { dfileUrl = URL.createObjectURL(dfile.blob); html += '<p id="dfileSaved"><b>이 휴대폰에 저장한 공식 지도</b> · ' + Math.round(dfile.size / 1024) + 'KB</p><div class="btns"><a class="btn" id="dfileOpenBtn" href="' + dfileUrl + '" target="_blank" rel="noopener">공식 PDF 열기(오프라인)</a></div>'; }
  else html += '<p class="muted" id="dfileNone">아직 저장하지 않았어요. 가족이 받은 공식 PDF를 담아 두면 비행기 모드에서도 열려요.</p>';
  html += '<div class="btns"><button class="btn subbtn" data-act="dfileImport" data-id="">' + (dfile ? "공식 PDF 다시 담기" : "공식 PDF 담기") + '</button></div>' + (dfileStatus ? '<p class="note" id="dfileStatus">' + H(dfileStatus) + '</p>' : "");
  html += (navigator.onLine === false ? '<p class="muted">인터넷에 연결되면 공식 사이트의 원본도 열 수 있어요.</p>' : '<p><a href="' + DISNEY_PDF_URL + '" target="_blank" rel="noopener" id="dfileOnline">공식 사이트에서 열기(인터넷 필요)</a></p>');
  return '<div class="dmap-official" id="dmapOfficial">' + html + '</div>';
}
function disneyFileSettingsHTML() { return '<section class="set-sec" id="setDisneyPdf"><h2>디즈니 공식 지도 PDF</h2>' + officialPdfHTML() + '</section>'; }
document.addEventListener("change", async e => {
  if (!e.target || e.target.id !== "dfileInput") return; const f = e.target.files[0]; e.target.value = ""; if (!f) return;
  const ok = await dfileSave(f).catch(() => { dfileStatus = "저장하지 못했어요."; return false; });
  notify(ok ? dfileStatus : "공식 지도를 저장하지 못했어요"); const y = window.scrollY; if (sheet) showSheet(sheet[0], sheet[1]); else render(); window.scrollTo(0, y);
});
dfileLoad();
/* 당일 판단(가족이 입장 때 확인한 시각을 넣으면 순서를 제안해요). 60분/20분은 가족이 정한 기준이에요. 일정의 시각은 바꾸지 않아요. */
const DPLAN_KEY = "shTripDisneyDay";
const toMin = t => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(t || "")); return m ? +m[1] * 60 + +m[2] : null; };
function disneyAdvice(t) {
  const entry = toMin(t.entry) ?? toMin("14:00"), parade = toMin(t.parade), close = toMin(t.mickeyClose), wait = Number.isFinite(+t.mickeyWait) && t.mickeyWait !== "" ? +t.mickeyWait : null, show = toMin(t.show), van = toMin(t.van) ?? toMin("21:00");
  const steps = ["입장", "오후 퍼레이드", "주토피아·핫 퍼슈트", "곰돌이 푸 또는 회전목마(대기가 짧으면)", "피노키오 키친 저녁", "상상의 정원에서 미키 만나기", "성 앞 마지막 야간 공연", "귀가 밴"];
  const notes = []; let first = "parade";
  const dinnerAt = toMin("19:00");
  if (parade !== null && parade - entry < 30 && parade >= entry) { first = "parade-now"; notes.push("퍼레이드가 곧 시작해요. 입장하자마자 지정 관람 구간으로 가요."); }
  if (close !== null && close < dinnerAt + 30) { first = "mickey"; steps.splice(steps.indexOf("상상의 정원에서 미키 만나기"), 1); steps.splice(1, 0, "상상의 정원에서 미키 만나기(마감이 일러 먼저)"); notes.push("미키 만남이 일찍 끝나요(" + t.mickeyClose + "). 입장 직후 미키부터 만나요."); }
  else if (parade !== null && wait !== null && parade - entry >= 60 && wait <= 20) { first = "mickey"; steps.splice(steps.indexOf("상상의 정원에서 미키 만나기"), 1); steps.splice(1, 0, "상상의 정원에서 미키 만나기(퍼레이드까지 60분 이상 · 대기 20분 이하)"); notes.push("퍼레이드까지 " + (parade - entry) + "분, 미키 대기 " + wait + "분이에요. 입장 직후 미키를 먼저 봐요."); }
  if (show !== null && show + 25 > van) notes.push("마지막 공연과 " + (t.van || "21:00") + " 귀가 차량이 겹쳐요. 차량 예약 여부, 실제 승차점, 기사가 시간을 바꿀 수 있는지부터 확인해요.");
  notes.push("늦어지면 곰돌이 푸·회전목마·트리 점등·카발케이드부터 빼요. 주토피아가 가장 먼저예요.");
  return { first, steps, notes };
}
function disneyPlanHTML() {
  const t = dday(), a = disneyAdvice(t), cur = droute(), f = (k, label, type) => '<label class="dp-field"><span>' + label + '</span><input data-dplan="' + k + '" type="' + (type || "time") + '"' + (type === "number" ? ' inputmode="numeric" min="0" max="240"' : "") + ' value="' + H(t[k] || "") + '"></label>';
  const offer = a.first === "mickey" && cur !== "mickeyFirst" ? '<div class="btns">' + btn("drouteSet", "mickeyFirst", "이 추천(미키 먼저)으로 바꾸기", "btn") + '</div><p class="muted">바꾸면 홈 지도·시간표·상세가 같은 순서로 바뀌어요. 입력한 시각은 일정 시각으로 저장하지 않아요.</p>' : "";
  const back = cur !== "base" ? '<div class="btns">' + btn("drouteSet", "base", "기본 동선으로 되돌리기", "btn subbtn") + '</div>' : "";
  return '<section class="dplan" id="disneyPlan"><h3 class="section">오늘 확인한 시각으로 순서 정하기</h3><p class="dp-now" id="dpNow">지금 쓰는 순서: <b>' + H(DROUTES[cur].name) + '</b></p><p class="muted">공식 앱에서 확인한 시각을 적으면 순서를 제안해요. 시간표의 일정 시각은 바뀌지 않아요.</p><div class="dp-grid">' + f("entry", "정문 통과") + f("parade", "퍼레이드 시작") + f("mickeyClose", "미키 만남 마감") + f("mickeyWait", "미키 대기(분)", "number") + f("show", "마지막 야간 공연") + f("van", "귀가 차량") + '</div><h4>오늘의 추천</h4><ol class="dp-steps" id="dpSteps" data-first="' + a.first + '">' + a.steps.map(s => '<li>' + H(s) + '</li>').join("") + '</ol>' + a.notes.map(n => '<p class="note dp-note">' + H(n) + '</p>').join("") + offer + back + '<p class="muted">핫 퍼슈트는 키 81cm 이상이라 90cm·110cm 아이 모두 기준에 들어요. 당일 현장 측정과 동반 안내를 따르세요. 공연 시각은 방문일 공식 편성을 보세요.</p>' + sourceLinks([["공식 지도 원본", DISNEY_PDF_URL], ["미키 만남", "https://www.shanghaidisneyresort.com/en/experience/entertainment/characters-meet-mickey-mouse-gardens-imagination"], ["퍼레이드", "https://www.shanghaidisneyresort.com/en/experience/entertainment/mickeys-storybook-express"], ["핫 퍼슈트", "https://www.shanghaidisneyresort.com/en/experience/attraction/zootopia-hot-pursuit"]], "디즈니 공식 자료") + '</section>';
}
let dplanBusy = false;   /* 다시 그리는 동안 빠지는 입력칸이 change를 또 보내도 한 번만 처리 */
document.addEventListener("change", e => {
  const k = e.target && e.target.dataset && e.target.dataset.dplan; if (!k || dplanBusy) return;
  dplanBusy = true; try {
  let t = {}; try { t = JSON.parse(localStorage.getItem(DPLAN_KEY) || "{}") || {}; } catch {}
  t[k] = e.target.value; try { localStorage.setItem(DPLAN_KEY, JSON.stringify(t)); } catch {}
  if (typeof disneyCopy === "function") disneyCopy();
  const box = el("disneyPlan"); if (box) { const y = el("modal").scrollTop; box.outerHTML = disneyPlanHTML(); const rs = el("routeSteps"), now = el("dmapNow"); if (rs) { const h = disneyStepsHTML(); if (now) now.remove(); rs.outerHTML = h; } el("modal").scrollTop = y; }
  } finally { dplanBusy = false; }
});

/* ═════════ 8. 색칠 도안: 구현자료의 이름·좌표·문구 ═════════ */
for (const b of V29.coloring) {
  const cur = colorBoards[b.key]; if (!cur) continue;
  Object.assign(cur, { label: b.label, hint: b.hint, src: b.src, size: b.size, regions: b.regions.map(r => ({ name: r.name, x: r.x, y: r.y, expect: r.expectedPixelCount })) });
  for (const s of b.stops) colorFor[s] = b.key;
}

/* ═════════ 화면 연결 ═════════ */
function v29Act(a, id, t) {
  if (a === "din2Pick") { try { if (id) localStorage.setItem(DIN2_KEY, JSON.stringify({ shop: id, at: new Date().toISOString() })); else localStorage.removeItem(DIN2_KEY); } catch { notify("저장하지 못했어요"); return true; } const y = el("modal").scrollTop; showSheet(sheet[0], sheet[1]); el("modal").scrollTop = y; notify(id ? "2일차 저녁: " + nearbyPlaces[id][0] : "저녁 선택을 지웠어요"); return true; }
  if (a === "dmap") { openSheet("dmap", id, true, t); return true; }
  if (a === "dmapBig") { openSheet("dmapBig", id, true, t); return true; }
  if (a === "dmapTab") { dmapTab = id; const b = el("dmapBody"); if (b) b.innerHTML = dmapBody(id); el("body").querySelectorAll('[data-act="dmapTab"]').forEach(x => x.setAttribute("aria-pressed", String(x.dataset.id === id))); return true; }
  if (a === "dfileImport") { el("dfileInput").click(); return true; }
  return false;
}
function v29SheetFor(type, id) {   // app.js의 showSheet가 새 화면 종류를 물어봐요
  if (type === "dmap") return ["디즈니 지도", '<h2>' + H(id === "official" ? "디즈니 공식 지도(중·영문)" : DMAP[id].title) + '</h2>' + dmapBody(id)];
  if (type === "dmapBig") { const m = DMAP[id]; return [m.title, '<h2>' + H(m.title) + '</h2><details class="map-detail" open><summary>원본 크기로 확대</summary><div class="map-scroll"><img src="' + m.file + '" alt="' + H(m.alt) + ' 확대" width="' + m.w + '" height="' + m.h + '"></div></details>' + (id === "route" ? dmapBody("route").replace(/<button class="dmap-img"[\s\S]*?<\/button>/, "") : "")]; }
  return null;
}
function v29Sheet(type, id, html) {
  const TIME = '<details class="edit"><summary>일정 시간 수정', NOTES = '<section class="my-notes"';
  const tail = add => { if (!add) return; const i = html.indexOf(NOTES) >= 0 ? html.indexOf(NOTES) : html.lastIndexOf(TIME); html = i >= 0 ? html.slice(0, i) + add + html.slice(i) : html + add; };
  const afterH2 = add => { const i = html.indexOf("</h2>"); html = i >= 0 ? html.slice(0, i + 5) + add + html.slice(i + 5) : add + html; };
  if ((type === "stop" || type === "hotel") && mode !== "kid") {
    const ic = placeIconHTML(type === "hotel" ? "hotel" : "stop", id, "shop-icon shop-float stop-float"); if (ic && !html.includes("stop-float")) html = ic + html;
  }
  if (type === "stop" && byId[id]) {
    if (id === "yuyuan") { html = html.replace(/<div class="bind-note" data-bind="otherNoodles">[\s\S]*?<\/div>/, ""); const i = html.indexOf('<section class="place-story">'), add = yuyuanHTML(); html = i >= 0 ? html.slice(0, i) + add + html.slice(i) : html + add; }
    else tail(mealGroupHTML(id));
    if (id === "disney") tail(disneyMapsHTML(true));
    else if (["zooland", "parade", "familyrides", "dinner3", "castle", "leave3", "break3", "tree", "caval"].includes(id)) tail('<section class="dmaps-mini"><h3 class="section">디즈니 지도</h3>' + disneyMapsHTML(false) + '</section>');
    if (id === "nanjing" || id === "walk4") tail(bookFeature("카페안내") + bookFeature("난징동루 포장간식"));
    if (id === "castle" || id === "returnvan" || id === "leave3") tail(vanClashHTML());
    tail(movesHTML(id, html));
  }
  if (type === "kid" && byId[id]) {
    const kids = (BOOK29["stop:" + id] || []).map(b => b.child).filter(Boolean);
    if (kids.length && !html.includes('id="kidBook"')) afterH2('<p class="kid-lede kid-book" id="kidBook">' + H(kids[0]) + '</p>');
    if (id === "yuyuan") afterH2(yuKidHTML());
  }
  if (type === "near" || type === "food") {
    if (["yang", "ytDumpling", "yangRiyue"].includes(id)) html = html.replace('<details class="edit dining-fold">', bookFeature("만두·딤섬") + '<details class="edit dining-fold">');
    if (html.includes('<section class="booking')) html = html.replace(/(<section class="booking[^>]*>[\s\S]*?)(<\/section>)/, (m, a, b) => a + bookFeature("예약·줄서기") + b);
  }
  if (type === "showOrder") html += bookFeature("점원에게 보여주기");
  if (type === "friends3") html += disneyMoveHTML(MICKEY) || "";   // 미키 만나기도 지금 순서의 다음 단계를 보여요
  if (type === "ride") html = html.replace('<ol class="ride-list">', bookHTML(["feature:호텔이동"], new Set()) + '<ol class="ride-list">');
  return html;
}

/* ═════════ 9. 12월 28일 방문 순서(v2.9 후속): 홈 지도·시간표·상세·다음 장소 안내가 같은 순서를 읽어요 ═════════
   일정 ID·기본 시각·가족이 고친 시각과 메모는 그대로 두고, 디즈니 구간의 ‘순서’만 이 표에서 정해요.
   미키 만나기는 일정이 아니라 기존 friends3 안내를 여는 활동(@mickey)이에요. */
const DROUTE_KEY = "shTripDisneyRoute", MICKEY = "@mickey";
const DISNEY_BLOCK = ["disney", "parade", "zooland", "break3", "familyrides", "tree", "caval", "dinner3", "castle", "leave3", "returnvan", "home3"];
const DROUTES = {
  base: { name: "기본 동선", seq: ["disney", "parade", "zooland", "break3", "familyrides", "dinner3", MICKEY, "castle", "leave3", "returnvan", "home3"] },
  mickeyFirst: { name: "오늘의 추천 · 미키 먼저", seq: ["disney", MICKEY, "parade", "zooland", "break3", "familyrides", "dinner3", "castle", "leave3", "returnvan", "home3"] }
};
const droute = () => { try { const v = JSON.parse(localStorage.getItem(DROUTE_KEY) || "null"); return v && DROUTES[v.route] ? v.route : "base"; } catch { return "base"; } };
/* v2.10 이동 선택(홈 가운데 버튼의 분기): 저녁 식당·선택 놀이 생략·귀국일 산책/휴식·차량/철도. 일정 53개와 시각 수정은 건드리지 않아요. */
const LEG_KEY = "shTripLegPick";
const legPick = () => { try { const v = JSON.parse(localStorage.getItem(LEG_KEY) || "{}"); return v && typeof v === "object" ? v : {}; } catch { return {}; } };
const legSkip = () => legPick().skipRides === true;
const disneySeq = () => legSkip() ? DROUTES[droute()].seq.filter(x => x !== "familyrides") : DROUTES[droute()].seq;
const dday = () => { try { return JSON.parse(localStorage.getItem(DPLAN_KEY) || "{}") || {}; } catch { return {}; } };
const DSTEP = { disney: "디즈니 정문", parade: "오후 퍼레이드", zooland: "주토피아 핫 퍼슈트", break3: "주토피아 거리", familyrides: "선택 놀이(대기가 짧으면)", dinner3: "파크 저녁 · 피노키오 키친 우선", [MICKEY]: "상상의 정원 · 미키 만나기", castle: "성 앞 마지막 야간 공연", leave3: "정문 → 승차 지점", returnvan: "귀가 밴", home3: "호텔 복귀" };
const DPIC = { disney: 1, parade: 2, zooland: 3, familyrides: 4, dinner3: 5, [MICKEY]: 6, castle: 7 };   // 기본 동선 그림의 번호
/* 퍼레이드와 성 앞 야간 공연은 데이터에는 ‘선택 공연’으로 남아 있지만 12월 28일 기본 동선의 중심이에요. 트리 점등·카발케이드만 선택이에요. */
const DCORE = ["parade", "castle"];
const isOptionalShow = x => (!!x.optional && !(DCORE.includes(x.id) && days[2].items.includes(x))) || (x.id === "familyrides" && legSkip());   // 선택 놀이를 건너뛰면 ‘시간이 남으면’ 칸으로
function visitOrder(d, withOptional) {
  if (d === days[2]) disneyCopy();
  const items = d.items.filter(i => withOptional || !isOptionalShow(i));
  const sorted = items.map((it, k) => [getTime(it), k, it]).sort((a, b) => a[0].localeCompare(b[0]) || a[1] - b[1]).map(x => x[2]);
  if (d !== days[2]) return sorted;
  const blk = [];
  for (const id of DROUTES[droute()].seq) { if (id === MICKEY) continue; const it = items.find(i => i.id === id); if (it) blk.push(it); if (id === "familyrides") for (const o of ["tree", "caval"]) { const t = items.find(i => i.id === o); if (t) blk.push(t); } }
  return [...sorted.filter(i => !DISNEY_BLOCK.includes(i.id)), ...blk];
}
const showVanClash = () => { const t = dday(), show = toMin(t.show), van = toMin(t.van) ?? toMin(timeEdits.returnvan || "21:00"); return show !== null && van !== null && show + 25 > van; };
const SHOW_TBD = "당일 공연 시각 확인";
/* 시각 칸: 가족이 고친 시각은 그대로, 정해지지 않은 공연은 ‘당일 공연 시각 확인’, 순서만 있는 곳은 ‘퍼레이드 관람 후’처럼 */
function timeLabel(x) {
  if (!x || !DISNEY_BLOCK.includes(x.id) || !days[2].items.includes(x) || timeEdits[x.id]) return getTime(x);
  const t = dday(), mf = droute() === "mickeyFirst";
  return { parade: t.parade || SHOW_TBD, zooland: "퍼레이드 관람 후", break3: "핫 퍼슈트 후", familyrides: "대기가 짧으면", castle: t.show || SHOW_TBD, leave3: "공연 후", tree: SHOW_TBD, caval: SHOW_TBD, disney: getTime(x) + (mf ? "" : "") }[x.id] || getTime(x);
}
const mickeyTime = () => { const t = dday(); return t.mickeyClose ? "마감 " + t.mickeyClose : droute() === "mickeyFirst" ? "입장 직후" : "저녁 후 · 마감 확인"; };
/* 홈 지도: 3일차는 정문까지 기존 핀(밴 집합·전용밴 칩 포함)을 두고, 그 뒤는 방문 순서표로 그려요 */
function mapStops(dayIndex) {
  const base = routeMaps[dayIndex].stops; if (dayIndex !== 2) return base;
  const k = base.findIndex(s => s.id === "disney"), head = base.slice(0, k + 1).map(s => s.id === "disney" ? { ...s, label: "디즈니 정문" } : s);
  const kind = { parade: "park", zooland: "park", break3: "park", familyrides: "park", dinner3: "meal", castle: "park" };
  const out = [...head];
  for (const id of disneySeq().slice(1)) {
    if (id === MICKEY) out.push({ act: "friends3", id: "", kind: "meet", label: "미키 만나기", time: mickeyTime() });
    else if (id === "leave3" || id === "returnvan") continue;   // 정문 → 승차 지점 · 귀가 밴은 호텔 앞 이동 칩으로
    else if (id === "home3") out.push({ id: "home3", kind: "hotel", label: "호텔 복귀", via: ["leave3", "returnvan"] });
    else out.push({ id, kind: kind[id], label: { parade: "오후 퍼레이드", zooland: "주토피아 핫 퍼슈트", break3: "주토피아 거리", familyrides: "선택 놀이", dinner3: "파크 저녁", castle: "성 앞 야간 공연" }[id], note: id === "castle" && showVanClash() ? "귀가 차량 시각과 겹쳐요 · 확인" : id === "dinner3" ? "피노키오 키친 우선" : undefined });
  }
  return out;
}
/* 시간표: 같은 순서로, 미키 만나기는 별도 활동 줄 */
const mickeyRowHTML = () => '<button class="stop plan-activity" data-act="friends3" data-id=""><time>' + H(mickeyTime()) + '</time><span class="name"><strong>상상의 정원 · 미키 만나기</strong><span class="tag">상세 안 활동</span></span>' + arrow + '</button>';
const mickeyAfter = id => { const s = disneySeq(), k = s.indexOf(MICKEY); return k > 0 && s[k - 1] === id; };
function disneyNextLine(id) {
  const s = disneySeq(), k = s.indexOf(id); if (k < 0 || !days[2].items.some(i => i.id === id)) return null;
  const n = s[k + 1]; if (!n) return null;
  const label = n === MICKEY ? mickeyTime() + " 미키 만나기" : timeLabel(byId[n]) + " " + byId[n].name;
  return '<p class="next-stop" id="nextStop" data-next="' + (n === MICKEY ? "friends3" : n) + '"><span>다음 일정</span> <b>' + H(label) + '</b></p>';
}
/* 디즈니 구간의 ‘다음 순서’ 카드: 예전 순서로 만든 이동 설명은 지금 순서에서 실제로 이웃할 때만 붙여요 */
function disneyMoveHTML(id) {
  const s = disneySeq(), k = s.indexOf(id); if (k < 0 || id === "home3") return null;
  const n = s[k + 1], m = n && n !== MICKEY ? moveOf(id, n) : null;
  const text = m && m.review !== "승인 동선으로 대체" ? moveText(m) : "";
  const open = n === MICKEY ? btn("friends3", "", "미키 만나기 안내 열기", "btn subbtn") : btn("stop", n, "다음 순서 열기: " + byId[n].name, "btn subbtn");
  return '<section class="dnext-card" data-route="' + H((id === MICKEY ? "friends3" : id) + ">" + (n === MICKEY ? "friends3" : n)) + '"><h3 class="section">다음 순서 · ' + H(DSTEP[n]) + '</h3><p class="muted">' + H(DROUTES[droute()].name) + '의 ' + (k + 2) + '번째예요.</p>' + (text ? '<p>' + H(text) + '</p>' : "") + '<div class="btns">' + open + '</div></section>';
}
function disneyStepsHTML() {
  const s = disneySeq();
  return '<p class="dmap-now" id="dmapNow">지금 쓰는 순서: <b>' + H(DROUTES[droute()].name) + '</b></p><ol class="dmap-steps" id="routeSteps">' + s.map((id, i) => '<li><button class="lite" data-act="' + (id === MICKEY ? "friends3" : "stop") + '" data-id="' + (id === MICKEY ? "" : id) + '" data-step="' + (id === MICKEY ? "friends3" : id) + '"><b>' + (i + 1) + '. ' + H(DSTEP[id]) + '</b> <span>' + H(id === MICKEY ? mickeyTime() : timeLabel(byId[id])) + (DPIC[id] ? ' · 그림 ' + DPIC[id] + '번' : "") + '</span></button></li>').join("") + '</ol>';
}
function vanClashHTML() { return showVanClash() ? '<p class="note van-clash" id="vanClash">마지막 공연(' + H(dday().show) + ')과 귀가 차량(' + H(dday().van || timeEdits.returnvan || "21:00") + ')이 겹쳐요. 차량 예약 여부, 실제 승차점, 기사가 시간을 바꿀 수 있는지부터 확인해요.</p>' : ""; }
/* 12월 28일 문구: 채택한 순서와 당일 입력 시각을 따라요. 일정 ID·저장 자료는 그대로이고 화면 문구만 바꿔요 */
const DCOPY0 = (() => { const g = id => placeGuides[id] || {}, it = id => days[2].items.find(i => i.id === id) || {};
  return { brief: days[2].brief, sub: days[2].sub, disney: { ...it("disney") }, parade: { ...it("parade") }, castle: { ...it("castle") }, gd: { ...g("disney"), points: (g("disney").points || []).slice() }, gp: { ...g("parade") }, gc: { ...g("castle") }, gl: { ...g("leave3") } }; })();
function disneyCopy() {
  const te = (() => { try { return timeEdits; } catch { return {}; } })();   /* app.js보다 먼저 불릴 때 */
  const t = dday(), mf = droute() === "mickeyFirst", it = id => days[2].items.find(i => i.id === id), g = id => placeGuides[id];
  const show = te.castle || t.show || "", parade = te.parade || t.parade || "";
  const first = mf ? "상상의 정원으로 가서 미키를 먼저 만나요" : "먼저 오후 퍼레이드 관람 자리(피노키오 키친 앞 또는 토이스토리 랜드 입구)로 가요";
  days[2].brief = DCOPY0.brief.replace("파크에서는 주토피아부터 가요.", mf ? "파크에서는 미키를 먼저 만나고 퍼레이드를 봐요." : "파크에서는 퍼레이드부터 보고 주토피아로 가요.");
  days[2].sub = "임시정부 청사 · 티엔즈팡 · 퍼레이드 · 주토피아 · 성 야간 공연";
  const d = it("disney"); if (d) { d.name = "디즈니 정문 도착"; d.desc = "도착 목표 시각이에요. 입장하면 " + first + "."; }
  for (const [id, v] of [["parade", parade], ["castle", show]]) { const x = it(id); if (x) x.flag = v ? "오늘 확인한 시각" : "공식 앱에서 회차 확인"; }
  if (g("disney")) Object.assign(g("disney"), { aboutTitle: mf ? "입장하면 미키부터" : "입장하면 퍼레이드 자리부터", about: (DCOPY0.gd.about || "").replace("입장 뒤 공식 지도에서 疯狂动物城을 찾고, 일행이 함께 주토피아 입구로 가요.", mf ? "입장 뒤 공식 지도에서 奇想花园을 찾고, 일행이 함께 상상의 정원으로 가서 미키를 먼저 만나요." : "입장 뒤 공식 앱에서 오늘 퍼레이드 경로를 확인하고, 일행이 함께 관람 자리로 가요. 주토피아(疯狂动物城)는 퍼레이드 다음이에요."), points: DCOPY0.gd.points.map(x => x.replace("입장이나 탑승이 늦어지면 낮 퍼레이드를 건너뛰고 주토피아 시간을 지켜요.", "입장이 늦어 퍼레이드를 놓치면 바로 주토피아 핫 퍼슈트로 가요.")) });
  if (g("parade")) g("parade").aboutTitle = (parade ? parade + " 계획" : SHOW_TBD) + " · 미키의 스토리북 익스프레스";
  if (g("castle")) Object.assign(g("castle"), { aboutTitle: (show ? show + " 계획" : SHOW_TBD) + " · 성 야간 조명", about: (DCOPY0.gc.about || "").replace("20:00은 가족 계획이고, 12월 28일의 실제 공연명·시각은 당일 표와 대조해요.", show ? show + "은 오늘 확인해 적은 시각이에요. 공연명도 당일 공식 앱 표와 대조해요." : "12월 28일의 실제 공연명과 시각은 당일 공식 앱 표와 대조해요.") });
  if (g("leave3")) Object.assign(g("leave3"), { aboutTitle: (te.leave3 ? te.leave3 + " 전후" : "공연 후") + " · 출구로 이동하는 제안", about: (DCOPY0.gl.about || "").replace("20:20은 21시 승차를 위한 가족용 여유 시각이에요. 픽업 장소가 멀거나 퇴장 인파가 많으면 더 일찍 나가요.", "공연이 끝나면 바로 정문 쪽으로 걸어요. 21시 승차까지 여유가 적거나 픽업 장소가 멀면 공연을 짧게 보고 더 일찍 나가요.") });
}
disneyCopy();
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest('[data-act="drouteSet"]'); if (!b) return;
  e.stopPropagation();
  try { if (b.dataset.id === "base") localStorage.removeItem(DROUTE_KEY); else localStorage.setItem(DROUTE_KEY, JSON.stringify({ route: b.dataset.id, at: new Date().toISOString() })); } catch { notify("저장하지 못했어요"); return; }
  disneyCopy();
  const y = el("modal").scrollTop; if (sheet) showSheet(sheet[0], sheet[1]); el("modal").scrollTop = y; notify(b.dataset.id === "base" ? "기본 동선으로 되돌렸어요" : "오늘의 추천 순서로 바꿨어요. 홈과 시간표에도 같은 순서예요");
}, true);
