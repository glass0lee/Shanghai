/* v2.11 종이 여행수첩 홈 — 「어른용과 아이용 전환 시안」을 기존 앱에 연결해요.
   1) 머리말: 어른용/아이용 전환 · 호텔 주소(어느 날짜·모드에서든 기존 호텔 상세, 맨 위 이름·주소 복사)
   2) 날짜 아래: 그날의 인사 · 4일 전체 검색(기존 search.js) · 그날 첫 일정부터 마지막 일정까지 한 줄기의 사진 수첩(v2.12)
   3) 사진 수첩: 장소 실사진 + 스티커 + 앱 방문 도장(이 기기 저장) · 아이용은 큰 사진·쉬운 이름·듣기
   4) 현장 도장 찾기: 종이 수첩에 찍는 현장 도장(실제 장소·후기 링크)과 앱 도장을 따로 보여 줘요
   일정 순서·시각·이름은 앱 자료(visitOrder·timeLabel·mapStops)를 따르고, 시안의 값을 그대로 쓰지 않아요. */

const NB_STAMP_KEY = "shTripStamps";
const NB_DIR = "media/notebook/";
const nbIcon = {
  stamp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 15.5h14l1 3H4l1-3Zm1 5h12M8 15.5c.1-2.3 2.4-3.9 2.4-6.2 0-1.5-1.7-2.5-1.7-4.1 0-1.9 1.6-3 3.3-3s3.3 1.1 3.3 3c0 1.6-1.7 2.6-1.7 4.1 0 2.3 2.3 3.9 2.4 6.2"/></svg>',
  speak: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
  map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3.5 6.5 5-2 7 2.5 5-2v13l-5 2-7-2.5-5 2z"/><path d="M8.5 4.5v13M15.5 7v13"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.3"/></svg>'
};

/* ── 앱 방문 도장: 이 기기 localStorage에만 저장(기존 저장 자료와 다른 키) ── */
function nbStamps() {
  try { const a = JSON.parse(localStorage.getItem(NB_STAMP_KEY) || "[]"); return new Set(Array.isArray(a) ? a.filter(id => NB.cards[id]) : []); } catch { return new Set(); }
}
const nbAllIds = () => NB.spreads.flat();
function nbStampToggle(id) {
  const s = nbStamps(), on = !s.has(id);
  if (on) s.add(id); else s.delete(id);
  let ok = true;
  try { localStorage.setItem(NB_STAMP_KEY, JSON.stringify([...s])); } catch { ok = false; }
  nbStampPaint();
  notify(nbName(id) + (on ? " 앱 도장을 찍었어요" : " 앱 도장을 취소했어요") + (ok ? "" : " · 저장하지 못했어요"));
}
function nbStampPaint() {
  const s = nbStamps();
  document.querySelectorAll('[data-act="stamp"]').forEach(b => {
    const on = s.has(b.dataset.id);
    b.setAttribute("aria-pressed", String(on));
    b.setAttribute("aria-label", nbStampLabel(b.dataset.id, on));
    const cap = b.querySelector(".nb-stamp-cap"); if (cap) cap.textContent = on ? "찍었어요" : "방문 도장";
  });
  document.querySelectorAll(".nb-tally").forEach(t => { t.textContent = "앱 도장 " + s.size + "/" + nbAllIds().length; });
  document.querySelectorAll("[data-collect]").forEach(c => {
    const on = s.has(c.dataset.collect);
    c.classList.toggle("nb-off", !on);
    const st = c.querySelector(".nb-col-state"); if (st) st.textContent = on ? "찍었어요" : "아직 빈칸";
    c.setAttribute("aria-label", nbName(c.dataset.collect) + " 앱 방문 도장 · " + (on ? "찍었어요" : "아직 빈칸"));
  });
}
const nbName = id => (mode === "kid" ? NB.cards[id].kidName : NB.cards[id].name) || byId[id]?.name || id;

/* ── v2.12 하루 전체 수첩: 그날 첫 일정부터 마지막 일정까지 한 줄기로, 일정마다 한 번씩 ──
   순서는 visitOrder(디즈니 순서·가족이 고친 시각 반영), 이동 구간은 legsFor(이동수단·식당 선택 반영)를 그대로 써요.
   - 장소·식사·체험(핀): 수첩 카드. 사진은 수첩 사진(NB.cards) → 기존 장소 사진(placePhotos) 순서, 없으면 기존 아이콘
   - 이동 일정(나룻배처럼 사진이 있는 것은 카드): 짧은 이동표 한 장(누르면 기존 이동 안내)
   - 그 장소로 걸어가는 구간은 그 카드 바로 위 이동표로 한 번만
   - 미키 만나기는 지금 순서 자리에, 선택 공연·이번 선택에서 빠진 일정은 작은 줄로 */
/* v2.14 일정별 홈 대표사진 한 장(나머지 사진은 장소 상세, 여행책 67장 전체는 ‘여행책 사진첩’).
   - 이 휴대폰에 여행책 사진이 저장돼 있으면 일정과 더 잘 맞는 책 사진을 먼저(서점 창가·퍼레이드·예원 식당)
   - 식당을 고르는 일정은 고른 지점 사진 → 그 권역 사진(캡션에 촬영 장소). 맞는 사진이 없으면 사진 없이 한 줄
   - 표지판·안내판·같은 날 이미 나온 사진은 홈에 두지 않아요(familyrides: 만남·놀이기구를 현장에서 골라 고정 사진이 없어요) */
const NB_NOPHOTO = new Set(["familyrides"]);
const NB_PICK = {
  flightout: ["pvg-t1-arrive"], airport: ["pvg-t1-depart"], maglev: ["maglev-front"], tunnel: ["tunnel-car"],
  tower: ["book:b09-duoyun-window", "shanghai-tower"], parade: ["book:b36-disney-parade", "parade-rapunzel"], castle: ["castle-night-show"],
  break3: ["15-signal"], riverlunch: ["08-t11"], bfcview: ["fosun-art-center"], shop: ["first-foodhall"]
};
/* 고른 식당별(지점 사진이 없으면 권역 사진) */
const NB_SHOP_PICK = {
  firstTea: ["10-t10"], apoTea: [],
  nanxiang: ["book:b58-nanxiang-shop", "nanxiang-yuyuan"], songhelouYuyuan: ["book:yu-book-noodleshop", "yuyuan-bazaar-night"], yulan: ["yuyuan-bazaar-night"],
  laoji: ["bfc-area"], tangBfc: ["bfc-area"], pvk: [], bbq: ["barbossa"]
};
/* 같은 원본을 홈에서 다르게 부를 때(사진 속 대상이 바뀌지 않는 범위) */
const NB_LABEL = { "08-t11": "주가각 강변", "10-t10": "강남제일다루의 금목서 아이스티" };
function nbBook(id) {
  if (typeof famBlobs === "undefined" || !famBlobs.has(id)) return null;
  const r = [...famTable, ...famExtra].find(r => r.id === id); if (!r) return null;
  return { file: famUrl(id), w: r.width, h: r.height, label: r.caption.split(" · ")[0], alt: r.caption + " · 가족 여행책 사진", book: true };
}
function nbPickOf(keys) {
  for (const k of keys || []) {
    if (k.startsWith("book:")) { const b = nbBook(k.slice(5)); if (b) return { key: k, p: b }; }
    else if (photoBank[k]) { const p = photoBank[k]; return { key: k, p: NB_LABEL[k] ? { ...p, label: NB_LABEL[k] } : p }; }
  }
  return null;
}
function nbPhotoOf(id) {
  if (NB.cards[id] || NB_NOPHOTO.has(id)) return null;
  const shop = id === "dinner1" ? DIN1() : id === "bfc" ? (din2Get() || {}).shop : id === "dinner3" ? DIN3() : id === "tea" ? "firstTea" : null;   // 찻집은 기본 동선(강남제일다루)
  if (id === "bfc" && !shop) return nbPickOf(["yuyuan-bazaar-night"]);   // 식당을 고르기 전: 저녁 동선의 예원 상가(구곡교와 다른 장면)
  if (shop) return nbPickOf(NB_SHOP_PICK[shop] || placePhotos[shop]);
  return nbPickOf(NB_PICK[id] || placePhotos[id]);
}
function nbDayPlan(d) {
  const stops = mapStops(d), legs = legsFor(d, stops).flat(), order = visitOrder(days[d], true);
  const stopOf = id => stops.find(s => !s.act && s.id === id);
  const inRoute = id => !!stopOf(id) || legs.some(l => l.item === id);
  const out = [], used = new Set();
  const take = f => { const r = legs.filter(l => !used.has(l.key) && f(l)); r.forEach(l => used.add(l.key)); return r; };
  for (const x of order) {
    const s = stopOf(x.id);
    if (isOptionalShow(x)) out.push({ id: x.id, x, kind: "optional", legs: [] });
    else if (!inRoute(x.id)) out.push({ id: x.id, x, kind: "skip", legs: [] });
    else out.push({ id: x.id, x, s, kind: s ? "stop" : "move", legs: take(l => l.item === x.id) });
    if (d === 2 && mickeyAfter(x.id)) out.push({ id: "mickey", kind: "mickey", s: stops.find(s => s.act === "friends3"), legs: take(l => l.item === "friends3" || l.act === "friends3") });
  }
  /* 어느 일정에도 묶이지 않은 구간은 도착하는 핀의 카드 위에 */
  legs.filter(l => !used.has(l.key)).forEach(l => {
    const st = stops[l.si], e = out.find(e => st && (st.act === "friends3" ? e.kind === "mickey" : e.id === st.id));
    if (e) { e.legs.push(l); used.add(l.key); }
  });
  return out;
}
const nbCardsFor = d => nbDayPlan(d).filter(e => NB.cards[e.id] && (e.kind === "stop" || e.kind === "move")).map(e => e.id);
const nbKidName = (id, x) => (placeMedia[id] && placeMedia[id].title) || shortName[id] || x.name;
/* v2.13 예시 사진 구도: 홈에는 ‘시간 / 이름 / 메모 한 줄’과 작은 이동표만, 주소·메뉴·주문·매표는 일정을 누르면 열리는 기존 상세에서.
   바로 쓸 동작 중 상세와 다른 화면(디즈니 키별 놀이기구·호텔 배달)과 나룻배 매표만 일정 옆 작은 링크 하나로 남겨요. */
const NB_ACTIONS = {
  boat: [["stop", "boat", "표 사기"]], zooland: [["rides3", "allThree", "키별 놀이기구"]], pack: [["delivery4", "", "호텔 배달 메뉴"]]
};
/* 날짜 제목 아래 짧은 동선 한 줄 */
const NB_ROUTE = ["난징동루에서 푸둥으로", "주가각에서 예원으로", "신천지에서 디즈니로", "난징동루에서 집으로"];
/* 아이용 이름에 보호자 메모가 붙은 일정 */
const NB_KIDNAME = { prep3: "아침 먹고 디즈니 갈 준비", breakfast2: "아침 먹고 로비에 모여요" };
function nbActs(e) {
  const a = (mode === "kid" ? [] : NB_ACTIONS[e.id] || []).map(([act, id, t]) => '<button class="nb-act" data-act="' + act + '" data-id="' + H(id) + '">' + H(t) + ' ›</button>');
  return a.length ? '<div class="nb-acts">' + a.join("") + '</div>' : "";
}
/* 이동표 글: ‘지하철 2호선 · 1정거장’, ‘도보 약 20분’처럼 한 구간 한 줄. 자세한 길·승하차는 누르면 열리는 기존 이동 안내에 */
function nbShort(l) {
  const head = l.label.split(" · ")[0], sub = (l.sub || "").split(" · ");
  const stops = sub.find(s => /정거장/.test(s)), dur = (sub.join(" · ").match(/약 ?[\d~]+분/) || [])[0];
  if (head === "도보") return dur ? "도보 " + dur : l.label;
  if (stops) return head + " · " + stops;
  if (dur) return head + " · " + dur;
  return l.label;
}
function nbSlipBtn(l, cls, words, ico) {
  return '<button class="nb-slip' + cls + '" data-act="move" data-id="' + H(l.key) + '" data-leg="' + H(l.key) + '" data-item="' + H(l.item) + '" aria-label="' + H([l.time, l.label, l.sub].filter(Boolean).join(" · ")) + ' · 이동 안내"><span class="nb-slip-ico">' + ico + '</span><span class="nb-slip-t">' + words + '</span></button>';
}
function nbSlip(l) {
  if (!l) return "";
  const t = l.time && /출발/.test(l.time) ? '<time>' + H(l.time) + '</time> ' : "";
  return '<div class="nb-link">' + nbSlipBtn(l, "", t + H(nbShort(l)), mapIcons[l.icon] || mapIcons.walk) + '</div>';
}
const nbMain = legs => [...legs].reverse().find(l => l.icon !== "walk") || legs.find(l => l.time) || legs[legs.length - 1];
/* v2.14 앱 방문 도장 11곳: 장소 그림 도장을 찍기 전엔 연하게, 찍으면 같은 그림이 선명한 인주색으로(홈·도장 모음·어른용·아이용 같은 그림).
   그림 모양(투명도)만 써서 한 가지 색으로 칠하니 기존 3개와 새 8개의 농도·틀이 같아요. */
function nbImprint(id) {
  const c = NB.cards[id], u = NB_DIR + "stamp-" + id + ".webp";
  return '<span class="nb-imp" data-stamp="' + id + '"><span class="nb-imp-art" style="-webkit-mask-image:url(' + u + ');mask-image:url(' + u + ')"></span><span class="nb-imp-zh" lang="zh-CN">' + H(c.zh || "") + '</span></span>';
}
const nbStampLabel = (id, on) => nbName(id) + " 앱 방문 도장 · " + (on ? "찍었어요 · 누르면 취소" : "아직 안 찍었어요 · 누르면 찍기");
function nbStampButton(id) {
  const on = nbStamps().has(id);
  return '<button class="nb-stamp" data-act="stamp" data-id="' + id + '" aria-pressed="' + on + '" aria-label="' + H(nbStampLabel(id, on)) + '">' + nbImprint(id) + '<span class="nb-stamp-cap" aria-hidden="true">' + (on ? "찍었어요" : "방문 도장") + '</span></button>';
}
/* 카드에 보이는 시각·이름: 지도 핀과 같은 값(정대광장 ‘13시 무렵(계획)’, 바꾼 저녁 식당 이름) */
function nbWhen(e) { return e.s && e.s.when ? e.s.when : timeLabel(e.x); }
/* 메모 한 줄: 수첩 손글씨 메모 → 고른 식당·장소 메모. 후보 수 같은 배지는 상세에서 */
const nbMemoOk = m => m && !/후보|\d곳/.test(m) ? m : "";   // 후보 수 배지는 홈에 두지 않아요
/* v2.14 공항 두 장면: 출발·도착 시각을 나눠 적고, 사진·제목은 공항 안내(도착/출국)를 먼저 여는 상세로 */
const NB_PVG = new Set(["flightout", "airport"]);
function nbAirTitle(e) {
  const kid = mode === "kid";
  if (e.id === "flightout") {
    const l = e.legs.find(l => l.item === "flightout"), arr = (((l && l.sub) || "").match(/(\d{1,2}:\d\d) 도착/) || [])[1];
    return kid ? { name: "상하이에 도착했어요", memo: "", clock: arr ? arr + " 도착" : "" } : { name: "푸동공항 T1 도착", memo: "인천 T2 " + timeLabel(e.x) + " 출발 · KE881", clock: arr ? arr + " 도착" : "" };
  }
  const fly = byId.flyhome, no = (fly.name.match(/[A-Z]{2}\d+/) || [""])[0];
  return kid ? { name: "집에 가는 비행기를 타러 가요", memo: "", clock: nbWhen(e) + " 도착" } : { name: e.x.name, memo: "귀국편 " + no + " " + timeLabel(fly) + " 출발", clock: nbWhen(e) + " 도착 목표" };
}
function nbTitle(e) {
  if (NB_PVG.has(e.id)) return nbAirTitle(e);
  const x = e.x, s = e.s;
  if (mode === "kid") return { name: NB.cards[e.id] ? NB.cards[e.id].kidName : NB_KIDNAME[e.id] || nbKidName(e.id, x), memo: "" };
  const swapped = s && s.note && ((e.id === "dinner1" && DIN1() !== "lamb") || (e.id === "bfc" && s.label === "예원 저녁"));
  const note = e.id === "dinner3" && s && s.note ? (DIN3() === "pvk" ? "피노키오 키친 우선" : "바보사 바운티(대체)") : s && s.note;   // 파크 저녁은 고른 식당
  return { name: swapped ? s.label + " · " + s.note : x.name, memo: swapped ? "" : (NB.cards[e.id] && NB.cards[e.id].memo) || nbMemoOk(note) || nbMemoOk(x.flag) || "" };
}
function nbCard(d, e, k) {
  const id = e.id, x = e.x, kid = mode === "kid", c = NB.cards[id], ph = nbPhotoOf(id), t = nbTitle(e);
  const main = e.kind === "move" ? nbMain(e.legs) : null, before = e.legs.filter(l => l !== main);
  const open = c ? 'data-act="nbOpen" data-id="' + id + '"' : NB_PVG.has(id) ? 'data-act="pvg" data-id="' + id + '"' : 'data-act="stop" data-id="' + id + '"';
  let pic = "";
  if (c) pic = '<button class="nb-photo" ' + open + ' aria-label="' + H(t.name) + ' 사진과 장소 안내"><span class="nb-print"><img class="nb-scene nb-scene-' + id + '" src="' + NB_DIR + 'photo-' + id + '.webp" alt="' + H(c.alt) + '" width="590" height="392" decoding="async"><span class="nb-foot">' + H(c.label) + '</span><img class="nb-sticker" src="' + NB_DIR + 'sticker-' + id + '.webp" alt="" width="72" height="72"></span></button>';
  else if (ph) pic = '<button class="nb-photo" ' + open + ' aria-label="' + H(t.name) + ' 사진과 장소 안내"><span class="nb-print"><img class="nb-scene" src="' + H(ph.p.file) + '" alt="' + H(ph.p.alt || ph.p.label) + '" width="' + ph.p.w + '" height="' + ph.p.h + '" decoding="async"><span class="nb-foot">' + H(ph.p.label) + '</span></span></button>';
  const star = kid && hasKidStuff(id) ? '<span class="kidstar" aria-label="아이용 자료 있음">★</span>' : "";
  const note = '<button class="nb-title" ' + open + '><time class="nb-clock">' + H(t.clock || nbWhen(e)) + '</time><strong>' + star + H(t.name) + '</strong>' + (t.memo ? '<span class="nb-memo">' + H(t.memo) + '</span>' : "") + '</button>' +
    (kid ? "" : noteBadge(id)) +
    (kid && c ? '<p class="nb-prompt">' + H(c.prompt) + '</p><button class="nb-listen" data-act="nbListen" data-id="' + id + '" aria-pressed="false" aria-label="' + H(c.kidName) + ' 이야기 듣기">' + nbIcon.speak + '<span>듣기</span></button>' : "") +
    (c ? nbStampButton(id) : "") + nbActs(e);
  /* 이동이 일정인 사진 카드(자기부상열차·나룻배·체크아웃): 타는 곳 사진 다음에 그 이동표 */
  const slip = main ? '<div class="nb-link">' + nbSlipBtn(main, "", (id === "flightout" ? '<time>' + H(timeLabel(x)) + ' 출발</time> ' : "") + H(nbShort(main)), mapIcons[main.icon] || mapIcons.walk) + '</div>' : "";
  const first = id === "flightout" ? slip : "", after = id === "flightout" ? "" : slip;   // 비행은 도착 사진 앞에
  return before.map(l => nbSlip(l)).join("") + first +
    '<article class="nb-entry' + (pic ? " nb-e" + (k % 2) : " nb-plain") + '" id="nb-' + id + '" tabindex="-1" data-item="' + id + '">' + pic + '<div class="nb-note">' + note + '</div></article>' + after;
}
/* 사진 없는 이동 일정: 시간까지 적은 작은 이동표 한 장(누르면 기존 이동 안내). 접근 도보는 그 위 작은 표 */
function nbMoveCard(e) {
  const id = e.id, x = e.x, main = nbMain(e.legs), kid = mode === "kid", ti = transitInfo[id] || [main ? main.icon : "car"];
  const nm = kid ? NB_KIDNAME[id] || nbKidName(id, x) : x.name, stops = ((main.sub || "").split(" · ").find(s => /정거장/.test(s))) || "";
  return e.legs.filter(l => l !== main).map(l => nbSlip(l)).join("") +
    '<div class="nb-entry nb-move" id="nb-' + id + '" tabindex="-1" data-item="' + id + '">' + nbSlipBtn(main, " nb-slip-main", '<time>' + H(timeLabel(x)) + '</time> ' + H(nm) + (stops && !kid ? " · " + H(stops) : ""), iconFor(id, ti[0])) + (kid ? "" : noteBadge(id)) + '</div>';
}
function nbMickeyCard(e) {
  return e.legs.map(l => nbSlip(l)).join("") + '<article class="nb-entry nb-plain" id="nb-mickey" tabindex="-1" data-item="friends3"><div class="nb-note"><button class="nb-title" data-act="friends3" data-id=""><time class="nb-clock">' + H(mickeyTime()) + '</time><strong>' + (mode === "kid" ? "미키 만나기" : "상상의 정원 · 미키 만나기") + '</strong>' + (mode === "kid" ? "" : '<span class="nb-memo">' + H(DROUTES[droute()].name) + '</span>') + '</button></div></article>';
}
function nbMini(e) {
  const x = e.x, why = e.kind === "optional" ? (x.id === "familyrides" ? "대기가 길면 건너뛰어요" : "시간이 남으면") : "이번 선택에서 빠졌어요";
  return '<div class="nb-entry nb-mini" id="nb-' + x.id + '" tabindex="-1" data-item="' + x.id + '" data-state="' + e.kind + '"><button class="nb-mini-btn" data-act="stop" data-id="' + x.id + '"><time>' + H(timeLabel(x)) + '</time> <b>' + H(mode === "kid" ? nbKidName(x.id, x) : x.name) + '</b> <small>' + H(why) + '</small></button></div>';
}
function nbSpreadHTML(d) {
  let k = 0;
  const html = nbDayPlan(d).map(e => e.kind === "mickey" ? nbMickeyCard(e) : e.kind === "optional" || e.kind === "skip" ? nbMini(e) : e.kind === "move" && !NB.cards[e.id] && !nbPhotoOf(e.id) && e.legs.length ? nbMoveCard(e) : (NB.cards[e.id] || nbPhotoOf(e.id) ? nbCard(d, e, k++) : nbCard(d, e, 0))).join("");
  return '<section class="nb-spread" id="nbSpread" aria-label="' + kidDayNames[d] + ' 전체 일정 수첩">' + html + '<p class="nb-end" id="nbEnd">' + H(days[d].date) + ' 끝</p></section>';
}
function nbHeadHTML(d) {
  const dd = days[d], n = nbStamps().size;
  return '<section class="nb-head" aria-labelledby="nbH"><img class="nb-lantern" src="' + NB_DIR + 'lantern.webp" alt="" width="84" height="76"><h1 class="nb-h" id="nbH">' + H(mode === "kid" ? NB.kidTitles[d] : dd.title) + '</h1><span class="nb-rule" aria-hidden="true"></span>' +
    '<div class="nb-bar"><span class="nb-date">' + H(kidDayNames[d] + " · " + NB_ROUTE[d]) + '</span><button class="nb-album" data-act="stampbook" data-id="">' + nbIcon.stamp + '현장 도장 찾기<span class="nb-arr" aria-hidden="true"> ›</span></button></div>' +
    '<p class="nb-tally" aria-live="polite">앱 도장 ' + n + '/' + nbAllIds().length + '</p></section>';
}
/* v2.14: 날짜 선택 바로 아래 작은 ‘동선지도 보기’ 하나(누르면 그날 계획표 지도·확대 화면). 홈에는 지도를 펼쳐 두지 않아요. */
function nbMapLineHTML(d) {
  const n = days[d].maps.length;
  return '<div class="nb-mapline" id="nbMapLine"><button class="nb-mapbtn" data-act="maps" data-id="" aria-label="' + H(days[d].date + " " + kidDayNames[d] + " 동선지도 보기 · 지도 " + n + "장") + '">' + nbIcon.map + '<span>동선지도 보기</span><small>' + n + '장</small></button></div>';
}
/* v2.14: 사진·그림·글꼴 출처는 홈 대신 설정 맨 아래(상세의 사진 캡션에도 촬영자·이용 조건) */
function creditsSettingsHTML() {
  const li = (label, a, lic, url, src) => '<li>' + H(label) + ' · ' + H(a) + ' · <a href="' + H(url) + '" target="_blank" rel="noopener">' + H(lic) + '</a>' + (src ? ' · <a href="' + H(src) + '" target="_blank" rel="noopener">원본</a>' : "") + '</li>';
  const cards = Object.values(NB.cards).map(c => li(c.label, c.credit.author, c.credit.license, c.credit.licenseUrl, c.credit.source));
  const photos = Object.values(photoBank).map(p => li(p.label, p.author, p.license, p.licenseUrl, p.source));
  return '<section class="set-sec" id="setCredits" tabindex="-1" aria-labelledby="setCreditsH"><h2 id="setCreditsH">사진·그림·글꼴 출처</h2><details class="nb-credits"><summary>사진 ' + (cards.length + photos.length) + '장의 촬영자와 이용 조건</summary><p>' + H(NB.artNote) + '</p><ul>' + cards.join("") + photos.join("") + '</ul><p class="muted">' + H(photoRightsNote) + '</p></details>' +
    '<p class="muted">손글씨 글꼴: 나눔바른펜 Regular(네이버 나눔글꼴, SIL Open Font License 1.1) · <a href="media/fonts/LICENSE-NanumBarunpen.txt" target="_blank" rel="noopener">글꼴 라이선스</a> · <a href="https://hangeul.naver.com/font" target="_blank" rel="noopener">네이버 글꼴 소개</a></p>' +
    '<p class="muted">여행책 사진 67장은 가족이 가진 한국어 여행책을 찍은 사진이라 가족 링크로 연 휴대폰에만 저장되고, 공개 출처 목록에는 싣지 않아요.</p></section>';
}

/* ── 듣기: 수첩 이야기 음성(media/notebook/audio-<id>.mp3, 오프라인 저장) ── */
const nbAudio = new Audio();
let nbPlaying = "", nbRun = 0;
function nbPaintAudio() {
  document.querySelectorAll('[data-act="nbListen"]').forEach(b => {
    const on = b.dataset.id === nbPlaying, nm = NB.cards[b.dataset.id].kidName;
    b.setAttribute("aria-pressed", String(on));
    b.setAttribute("aria-label", nm + " 이야기 " + (on ? "멈추기" : "듣기"));
    const s = b.querySelector("span"); if (s) s.textContent = on ? "멈추기" : "듣기";
  });
}
function nbStop() { ++nbRun; try { nbAudio.pause(); } catch {} nbPlaying = ""; nbPaintAudio(); }
nbAudio.addEventListener("ended", nbStop);
async function nbListen(id) {
  const same = nbPlaying === id;
  nbStop(); if (typeof stopReading === "function") stopReading();
  if (same) return;
  const run = nbRun; nbPlaying = id; nbAudio.src = NB_DIR + "audio-" + id + ".mp3"; nbPaintAudio();
  try { await nbAudio.play(); } catch { if (run === nbRun) { nbStop(); notify("소리를 재생하지 못했어요. 다시 눌러 주세요"); } }
}
/* 상세를 열거나 화면을 바꾸면 기존 아이용 소리와 함께 멈춰요 */
const _nbStopKid = stopKidAudio;
stopKidAudio = function () { nbStop(); return _nbStopKid.apply(this, arguments); };

/* ── 상세 화면: 수첩 사진·출처(아이용은 이야기·듣기)와 ‘그날 일정에서 보기’ ── */
const nbDayOf = id => days.findIndex(d => d.items.some(i => i.id === id));
function nbFigure(id, kid) {
  const c = NB.cards[id]; if (!c) return "";
  const r = c.credit;
  return '<figure class="nb-fig"><img src="' + NB_DIR + 'photo-' + id + '.webp" alt="' + H(c.alt) + '" width="590" height="392"><figcaption>' + H(c.label) + ' · ' + H(r.author) + ' · <a href="' + H(r.licenseUrl) + '" target="_blank" rel="noopener">' + H(r.license) + '</a> · <a href="' + H(r.source) + '" target="_blank" rel="noopener">원본</a></figcaption></figure>' +
    (kid ? '<p class="nb-kid-text">' + H(c.text) + '</p><button class="nb-listen nb-listen-big" data-act="nbListen" data-id="' + id + '" aria-pressed="false" aria-label="' + H(c.kidName) + ' 이야기 듣기">' + nbIcon.speak + '<span>듣기</span></button>' : "");
}
function nbToRowBtn(id) {
  const di = nbDayOf(id); if (di < 0) return "";
  return '<div class="btns nb-torow">' + btn("toRow", id, days[di].date + " " + kidDayNames[di] + " 일정에서 보기", "btn subbtn") + '</div>';
}
const _v29Sheet211 = v29Sheet;
v29Sheet = function (type, id, html) {
  html = _v29Sheet211(type, id, html);
  if ((type === "stop" || type === "kid") && byId[id]) {
    const fig = NB.cards[id] && !html.includes('class="nb-fig"') ? nbFigure(id, type === "kid") : "";
    const to = html.includes('data-act="toRow"') ? "" : nbToRowBtn(id);
    if (type === "stop") {   // 제목 바로 아래 복사 카드는 그대로 두고, 그 다음에 ‘일정에서 보기’와 수첩 사진
      /* app.js가 이 단계 전에 <!--copy-end--> 표시를 지워서, 복사 카드(place-copy)의 마지막 줄(copy-btns) 끝을 직접 찾아요 */
      const pc = html.indexOf('class="address place-copy"'), cb = pc >= 0 ? html.indexOf('class="copy-btns"', pc) : -1, ce = cb >= 0 ? html.indexOf("</div></div>", cb) : -1;
      const i = ce >= 0 ? ce + 12 : (html.indexOf("</h2>") >= 0 ? html.indexOf("</h2>") + 5 : 0);
      html = html.slice(0, i) + to + fig + html.slice(i);
    }
    else html = hasKidStuff(id) ? html + fig + to : fig + html + to;   // 아이용 첫 화면(사진·이야기 듣기)은 그대로 두고 수첩 사진은 아래에
  }
  return html;
};

/* ── v2.14 푸동공항 안내: 한 페이지를 두 날짜에서 다른 문맥으로(첫날=상하이 도착, 마지막 날=상하이 출국) ──
   기존 상세(항공편·바우처·동선·게이트 식당)는 그대로 아래에 두고, 위에 공항 머리말과 그날 안내 순서를 붙여요. */
const PVG = { ko: "상하이 푸동국제공항", zh: "上海浦东国际机场", code: "PVG", t1: "上海浦东国际机场1号航站楼" };
const PVG_STEPS = {
  arrive: { title: "상하이 도착 · 12.26", steps: [
    ["입국 심사", "入境 · 入境检查", "入境 표지를 따라가 입국 심사를 받아요. 가족 여권 일곱 개는 한 사람이 모아 들고 가면 빨라요."],
    ["짐 찾기", "行李提取", "KE881 짐이 나오는 벨트 번호는 도착 후 전광판에서 확인해요. 유모차 받는 곳은 탑승 전에 대한항공 직원에게 물어 둔 대로 가요."],
    ["세관 지나 도착 홀로", "海关 · 到达", "신고할 물건이 없으면 녹색 통로로 나가요. 관광안내대는 도착 출구 쪽에 있어요."],
    ["자기부상열차 타러 가기", "磁浮 · Maglev", "도착 홀에서 磁浮 표지를 따라가요. 표 사는 곳·롱양루 환승·호텔까지는 아래 열차 안내에 있어요."]], go: ["stop", "maglev", "자기부상열차 발권·환승 안내"] },
  depart: { title: "상하이 출국 · 12.29", steps: [
    ["체크인", "值机 · 大韩航空", "출발층 전광판에서 KE888·大韩航空 카운터 줄을 찾아 여권을 내고 캐리어를 부쳐요."],
    ["유모차 위탁 확인", "婴儿车托运", "유모차 두 대를 탑승구까지 쓸 수 있는지, 인천 어디에서 돌려받는지 카운터에서 확인해요."],
    ["출국 심사·보안검색", "出境 · 安检", "国际出发 표지를 따라 출국 심사와 보안검색을 지나요."],
    ["탑승구 찾기", "登机口", "게이트는 탑승권과 전광판으로 확인해요. 아직 배정 전이거나 바뀌면 전광판을 다시 봐요. 근처 식당은 아래 ‘탑승구 근처 식당’에 있어요."]] }
};
function pvgHead(ctx) {
  const p = photoBank[ctx === "arrive" ? "pvg-t1-arrive" : "pvg-t1-depart"];
  return '<section class="pvg-head" id="pvgHead" data-ctx="' + ctx + '"><figure class="pvg-fig"><img src="' + H(p.file) + '" alt="' + H(p.alt || p.label) + '" width="' + p.w + '" height="' + p.h + '"><figcaption>' + H(p.label) + ' · ' + H(p.author) + ' · <a href="' + H(p.licenseUrl) + '" target="_blank" rel="noopener">' + H(p.license) + '</a> · <a href="' + H(p.source) + '" target="_blank" rel="noopener">원본</a>' + (p.changes ? ' · ' + H(p.changes) : "") + '</figcaption></figure>' +
    '<h2 class="pvg-name">' + H(PVG.ko) + '</h2><p class="pvg-zh"><span lang="zh-CN">' + H(PVG.zh) + '</span> <b class="pvg-code">' + PVG.code + '</b></p>' +
    '<div class="btns">' + btn("copy", PVG.t1, "T1 중국어 목적지 복사", "btn subbtn") + '</div></section>';
}
function pvgGuide(ctx) {
  const g = PVG_STEPS[ctx];
  return '<section class="pvg-guide" id="pvgGuide-' + ctx + '"><h3 class="section">' + H(g.title) + '</h3><ol class="pvg-steps">' + g.steps.map(([t, zh, d]) => '<li><b>' + H(t) + '</b> <span lang="zh-CN">' + H(zh) + '</span><p>' + H(d) + '</p></li>').join("") + '</ol>' +
    (g.go ? '<div class="btns">' + btn(g.go[0], g.go[1], g.go[2] + " ›", "btn") + '</div>' : "") +
    '<p class="muted">공항 운영사 안내: <a href="https://www.shanghaiairport.com/enpd/jichang1/index.html" target="_blank" rel="noopener">도착 ↗</a> · <a href="https://www.shanghaiairport.com/enpd/jichangchufa/index.html" target="_blank" rel="noopener">출발 ↗</a> · 게이트·수하물 벨트는 당일 전광판이 기준이에요.</p></section>';
}
function pvgOther(ctx) {
  return ctx === "arrive" ? '<details class="pvg-other"><summary>마지막 날 출국 안내</summary><div class="btns">' + btn("stop", "airport", "12.29 푸동공항 출국 안내 열기", "btn subbtn") + '</div></details>'
    : '<details class="pvg-other"><summary>첫날 도착 안내</summary><div class="btns">' + btn("stop", "flightout", "12.26 푸동공항 도착 안내 열기", "btn subbtn") + '</div></details>';
}
const _v29SheetPvg = v29Sheet;
v29Sheet = function (type, id, html) {
  html = _v29SheetPvg(type, id, html);
  if (type !== "stop") return html;
  const kidBtn = mode === "kid" ? '<div class="btns pvg-kid">' + btn("pvgKid", id, id === "flightout" ? "아이용 이야기 · 비행기 색칠" : "아이용 이야기 · 비행기 색칠", "btn") + '</div>' : "";
  if (id === "flightout") return pvgHead("arrive") + kidBtn + pvgGuide("arrive") + html + pvgOther("arrive");
  if (id === "airport") return pvgHead("depart") + kidBtn + pvgGuide("depart") + html + pvgOther("depart");
  if (id === "flyhome") return pvgHead("depart") + '<div class="btns">' + btn("stop", "airport", "푸동공항 출국 안내(체크인·유모차·탑승구)", "btn subbtn") + '</div>' + html;
  return html;
};

/* ── 새 화면 종류: 현장 도장 찾기 ── */
function nbStampbook() {
  const s = nbStamps(), copyBtn = v => '<button class="btn subbtn copy-btn" data-act="copyAddr" data-id="' + H(v) + '">주소 복사</button>';
  const field = NB.field.map(f => '<details class="nb-field"><summary><strong>' + H(f.title) + '</strong><small>' + days[f.day].date + ' ' + kidDayNames[f.day] + ' · ' + H(f.tag) + '</small></summary>' + f.body.map(p => '<p>' + p + '</p>').join("") +
    (f.addr ? '<div class="nb-copyline"><span lang="zh-CN">' + H(f.addr) + '</span>' + copyBtn(f.addr) + '</div>' : "") +
    '<div class="nb-links">' + f.links.map(([t, u]) => '<a href="' + H(u) + '" target="_blank" rel="noopener">' + H(t) + ' ↗</a>').join("") + '</div></details>').join("");
  const nb = NB.nearby;
  const nearby = '<details class="nb-field"><summary><strong>' + H(nb.title) + '</strong><small>12.26 첫째 날 · 공식 안내</small></summary>' + nb.places.map(([k, zh, a]) => '<p><b>' + H(k) + '</b>' + (zh ? '<br><span lang="zh-CN">' + H(zh) + '</span>' : "") + '<br><span lang="zh-CN">' + H(a) + '</span></p>').join("") + '<p class="muted">' + H(nb.note) + '</p><div class="nb-links"><a href="' + H(nb.link[1]) + '" target="_blank" rel="noopener">' + H(nb.link[0]) + ' ↗</a></div></details>';
  const ask = '<div class="nb-ask"><b>직원에게 보여주세요</b><p lang="zh-CN">' + H(NB.ask.zh).replace(/\n/g, "<br>") + '</p><small>' + H(NB.ask.ko) + '</small>' + btn("copy", NB.ask.zh.replace(/\n/g, " "), "중국어 복사", "lite") + '</div>';
  const app = NB.spreads.map((ids, d) => '<div class="nb-col-day"><b>' + days[d].date + ' ' + kidDayNames[d] + '</b><span>' + ids.filter(i => s.has(i)).length + '/' + ids.length + '</span></div><div class="nb-collection">' + ids.map(id => { const c = NB.cards[id], on = s.has(id);
    return '<div class="nb-col' + (on ? "" : " nb-off") + '" data-collect="' + id + '" role="img" aria-label="' + H(nbName(id) + " 앱 방문 도장 · " + (on ? "찍었어요" : "아직 빈칸")) + '"><span class="nb-col-mark" aria-hidden="true">' + nbImprint(id) + '</span><b>' + H(nbName(id)) + '</b><small class="nb-col-state">' + (on ? "찍었어요" : "아직 빈칸") + '</small></div>'; }).join("") + '</div>').join("");
  return ["현장 도장 찾기", '<h2>종이 도장 찾으러</h2>' +
    '<div class="nb-kinds"><p><b class="nb-k-paper">종이 도장</b> 현장 안내소·우체국·파크 기계에서 가져간 수첩이나 엽서에 직접 찍어요.</p><p><b class="nb-k-app">앱 도장</b> 홈 사진 수첩의 ‘앱 방문 도장’ 버튼으로 이 휴대폰에만 기록해요.</p></div>' +
    '<h3 class="section">현장에서 종이 도장 찍는 곳</h3>' + field + nearby + ask +
    '<h3 class="section">앱 방문 도장 모음 <span class="nb-tally">앱 도장 ' + s.size + '/' + nbAllIds().length + '</span></h3><p class="muted">사진 수첩에서 누른 도장이에요. 다시 누르면 취소돼요.</p>' + app +
    '<details class="nb-credits"><summary>도장 사진과 디자인 출처</summary><p>2019년 상하이에서 찍은 난징루 건물 도장과 상하이시의 푸둥 도장 소개 자료를 참고해 가족 여행용 도안 세 가지를 새로 그렸고, 나머지 여덟 곳은 같은 판화 느낌으로 새로 그린 그림이에요. 앱에서는 모두 같은 인주색으로 찍혀요.</p><p><a href="https://www.chuor.org/zh/page/上海旅游咨询服务中心" target="_blank" rel="noopener">수집가가 올린 상하이 도장 사진 ↗</a></p></details>'];
}
const _v29SheetFor211 = v29SheetFor;
v29SheetFor = function (type, id) {
  if (type === "stampbook") return nbStampbook();
  return _v29SheetFor211(type, id);
};

/* ── 수첩 카드로 가기: 열린 상세를 닫고 그날 홈 수첩의 해당 일정 카드로 ── */
function nbGoRow(id) {
  const di = nbDayOf(id); if (di < 0) return;
  const finish = () => {
    day = di; tab = "home"; homeQuery = "";
    try { localStorage.setItem("shTripDay", String(day)); } catch {}
    pushNav({ day, tab: "home", screen: "app", q: "", sheets: [], y: 0, focus: null }, true);
    render();
    const r = el("nb-" + id); if (!r) return;
    const det = r.closest("details"); if (det) det.open = true;
    r.scrollIntoView({ block: "center" }); r.focus({ preventScroll: true });
    r.classList.add("nb-hit"); setTimeout(() => r.classList.remove("nb-hit"), 2400);
  };
  const n = curState().sheets.length;
  if (n > 0) { window.addEventListener("popstate", () => setTimeout(finish, 0), { once: true }); history.go(-n); }
  else { closeModal(); finish(); }
}

/* ── 버튼 처리(app.js 클릭 처리에서 v29Act 다음 차례) ── */
const _v29Act211 = v29Act;
v29Act = function (a, id, t) {
  if (a === "stamp") { nbStampToggle(id); return true; }
  if (a === "nbListen") { nbListen(id); return true; }
  if (a === "nbOpen") { saveQuery(); openSheet(mode === "kid" ? "kid" : "stop", id, true, t); return true; }
  if (a === "toRow") { nbGoRow(id); return true; }
  if (a === "pvgKid") { openSheet("kid", id, true, t); return true; }   // 아이용: 공항 안내에서 이야기·색칠로
  if (a === "pvg") { if (!el("modal").open) { saveQuery(); openSheet("stop", id, true, t); } return true; }   // 공항 사진·제목: 어른용·아이용 모두 공항 안내
  if (a === "modePick") {
    if (el("modal").open) return true;
    nbStop(); const y = window.scrollY; pickMode(id); window.scrollTo(0, Math.min(y, document.body.scrollHeight));
    const b = document.querySelector('.mode-pair [data-id="' + mode + '"]'); if (b) b.focus({ preventScroll: true });
    return true;
  }
  if (a === "day") nbStop();
  /* 머리말 ‘호텔 주소’: 어느 모드에서든 기존 호텔 상세(맨 위 중국어 호텔명·주소 복사 카드)를 바로 */
  if (a === "hotel" && t && t.closest("header")) { if (!el("modal").open) { saveQuery(); openSheet("hotel", "", true, t); } return true; }
  return _v29Act211(a, id, t);
};
/* 머리말의 모드 버튼은 render마다 지금 모드로 맞춰요 */
function nbPaintHeader() {
  document.querySelectorAll(".mode-pair [data-act=modePick]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.id === mode)));
}
