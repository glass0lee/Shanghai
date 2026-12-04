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
    b.setAttribute("aria-label", nbName(b.dataset.id) + (on ? " 앱 방문 도장 취소" : " 앱 방문 도장 찍기"));
  });
  document.querySelectorAll(".nb-tally").forEach(t => { t.textContent = "앱 도장 " + s.size + "/" + nbAllIds().length; });
  document.querySelectorAll("[data-collect]").forEach(c => {
    const on = s.has(c.dataset.collect);
    c.classList.toggle("nb-off", !on);
    const st = c.querySelector(".nb-col-state"); if (st) st.textContent = on ? "찍었어요" : "아직 빈칸";
  });
}
const nbName = id => (mode === "kid" ? NB.cards[id].kidName : NB.cards[id].name) || byId[id]?.name || id;

/* ── v2.12 하루 전체 수첩: 그날 첫 일정부터 마지막 일정까지 한 줄기로, 일정마다 한 번씩 ──
   순서는 visitOrder(디즈니 순서·가족이 고친 시각 반영), 이동 구간은 legsFor(이동수단·식당 선택 반영)를 그대로 써요.
   - 장소·식사·체험(핀): 수첩 카드. 사진은 수첩 사진(NB.cards) → 기존 장소 사진(placePhotos) 순서, 없으면 기존 아이콘
   - 이동 일정(나룻배처럼 사진이 있는 것은 카드): 짧은 이동표 한 장(누르면 기존 이동 안내)
   - 그 장소로 걸어가는 구간은 그 카드 바로 위 이동표로 한 번만
   - 미키 만나기는 지금 순서 자리에, 선택 공연·이번 선택에서 빠진 일정은 작은 줄로 */
const NB_TEA = { tea: "firstTea" };
function nbPhotoOf(id) {
  if (NB.cards[id]) return null;
  let keys = placePhotos[id];
  if (!keys) {
    const shop = id === "dinner1" ? DIN1() : id === "bfc" ? (din2Get() || {}).shop : id === "dinner3" ? DIN3() : NB_TEA[id];
    keys = shop && placePhotos[shop];
  }
  const k = keys && keys.find(k => photoBank[k]);
  return k ? { key: k, p: photoBank[k] } : null;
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
/* 일정별로 기존 지도·바로가기에 있던 조작(주문·표·놀이기구·승차 지점·배달) */
const NB_ACTIONS = {
  lunch1: [["stop", "lunch1", "메뉴·수량·주문"]], dinner1: [["stop", "dinner1", "식당 고르기·주문"]],
  boat: [["stop", "boat", "나룻배 표 사기"]], riverlunch: [["stop", "riverlunch", "식당·메뉴·주문"]], bfc: [["stop", "bfc", "식당 고르기·주문"]],
  hotpot: [["stop", "hotpot", "식당·메뉴·주문"]], zooland: [["rides3", "allThree", "키별 놀이기구"]], dinner3: [["stop", "dinner3", "식당·주문"]],
  leave3: [["stop", "leave3", "저녁 밴 타는 곳"]], pack: [["delivery4", "", "호텔 배달 메뉴"]], out: [["stop", "out", "호텔 → 푸동공항"]], maglev: [["stop", "maglev", "공항 → 호텔 가는 길"]]
};
function nbActs(e, mainLeg) {
  const a = (mode === "kid" ? [] : NB_ACTIONS[e.id] || []).map(([act, id, t]) => btn(act, id, t, "nb-act"));
  if (mainLeg) a.push('<button class="nb-act nb-act-move" data-act="move" data-id="' + H(mainLeg.key) + '" data-leg="' + H(mainLeg.key) + '" data-item="' + H(mainLeg.item) + '">' + H((mainLeg.time ? mainLeg.time + " " : "") + mainLeg.label) + ' ›</button>');
  return a.length ? '<div class="nb-acts">' + a.join("") + '</div>' : "";
}
function nbSlip(l, item) {
  if (!l) return "";
  const words = [l.time, l.label].filter(Boolean).join(" · ");
  return '<div class="nb-link"><button class="nb-slip" data-act="move" data-id="' + H(l.key) + '" data-leg="' + H(l.key) + '" data-item="' + H(l.item) + '" aria-label="' + H(words + (l.sub ? " " + l.sub : "")) + ' · 이동 안내"><span class="nb-slip-ico">' + (mapIcons[l.icon] || mapIcons.walk) + '</span><span class="nb-slip-t"><b>' + H(words) + '</b>' + (l.sub ? '<small>' + H(l.sub) + '</small>' : "") + '</span><span class="nb-arr" aria-hidden="true">›</span></button></div>';
}
const nbMain = legs => [...legs].reverse().find(l => l.icon !== "walk") || legs.find(l => l.time) || legs[legs.length - 1];
function nbStampButton(id) {
  const c = NB.cards[id], on = nbStamps().has(id);
  const signed = c.imprint
    ? '<span class="nb-imprint nb-ink-' + id + '"><img src="' + NB_DIR + 'stamp-' + id + '.webp" alt=""><span class="nb-imprint-zh" lang="zh-CN">' + H(c.zh) + '</span></span>'
    : '<span class="nb-ink">' + H(c.name) + '</span>';
  return '<button class="nb-stamp" data-act="stamp" data-id="' + id + '" aria-pressed="' + on + '" aria-label="' + H(nbName(id)) + (on ? " 앱 방문 도장 취소" : " 앱 방문 도장 찍기") + '"><span class="nb-blank">' + nbIcon.stamp + '<span>앱 방문 도장</span></span><span class="nb-signed" aria-hidden="true">' + signed + '</span></button>';
}
/* 카드에 보이는 시각·이름: 지도 핀과 같은 값(정대광장 ‘13시 무렵(계획)’, 바꾼 저녁 식당 이름) */
function nbWhen(e) { return e.s && e.s.when ? e.s.when : timeLabel(e.x); }
function nbTitle(e) {
  const x = e.x, s = e.s;
  if (mode === "kid") return { name: NB.cards[e.id] ? NB.cards[e.id].kidName : nbKidName(e.id, x), memo: "" };
  /* 식당을 바꾼 끼니는 지도 핀과 같은 이름(‘와이탄 저녁 · 고른 식당’, ‘예원 저녁 · 고른 식당’) */
  const swapped = s && s.note && ((e.id === "dinner1" && DIN1() !== "lamb") || (e.id === "bfc" && s.label === "예원 저녁"));
  const meal = s && s.kind === "meal" && typeof mealBranches === "function" && mealBranches(x).length ? "식당 후보 " + mealBranches(x).length + "곳" : "";
  const note = e.id === "dinner3" && s && s.note ? (DIN3() === "pvk" ? "피노키오 키친 우선" : "바보사 바운티(대체)") : s && s.note;   // 파크 저녁은 고른 식당
  return { name: swapped ? s.label + " · " + s.note : x.name, memo: swapped ? "" : note || meal || (NB.cards[e.id] && NB.cards[e.id].memo) || "" };
}
function nbCard(d, e, k) {
  const id = e.id, x = e.x, kid = mode === "kid", c = NB.cards[id], ph = nbPhotoOf(id), t = nbTitle(e);
  const main = e.kind === "move" ? nbMain(e.legs) : null, before = e.legs.filter(l => l !== main);
  const open = c ? 'data-act="nbOpen" data-id="' + id + '"' : 'data-act="stop" data-id="' + id + '"';
  let pic;
  if (c) pic = '<button class="nb-photo" ' + open + ' aria-label="' + H(t.name) + ' 사진과 장소 안내"><span class="nb-print"><img class="nb-scene nb-scene-' + id + '" src="' + NB_DIR + 'photo-' + id + '.webp" alt="' + H(c.alt) + '" width="590" height="392" decoding="async"><span class="nb-foot">' + H(c.label) + '</span></span></button><img class="nb-sticker" src="' + NB_DIR + 'sticker-' + id + '.webp" alt="" width="72" height="72">';
  else if (ph) pic = '<button class="nb-photo" ' + open + ' aria-label="' + H(t.name) + ' 사진과 장소 안내"><span class="nb-print"><img class="nb-scene" src="' + H(ph.p.file) + '" alt="' + H(ph.p.alt || ph.p.label) + '" width="' + ph.p.w + '" height="' + ph.p.h + '" decoding="async"><span class="nb-foot">' + H(ph.p.label) + '</span></span></button>';
  else { const kind = e.s ? e.s.kind : (transitInfo[id] || ["place"])[0];
    pic = '<button class="nb-tile" ' + open + ' aria-label="' + H(t.name) + ' 안내"><span class="nb-tile-ico' + ((iconFiles.byId[id] || iconFiles.byKind[kind]) && !(typeof stopSvg !== "undefined" && stopSvg[id]) ? " has-art" : "") + '">' + iconFor(id, kind) + '</span></button>'; }
  const star = kid && hasKidStuff(id) ? '<span class="kidstar" aria-label="아이용 자료 있음">★</span>' : "";
  const note = '<button class="nb-title" ' + open + '><time class="nb-clock">' + H(nbWhen(e)) + '</time><strong>' + star + H(t.name) + '</strong>' + (t.memo ? '<span class="nb-memo">' + H(t.memo) + '</span>' : "") + '</button>' +
    (kid ? "" : (x.flag ? '<span class="tag">' + H(x.flag) + '</span>' : "") + noteBadge(id)) +
    (kid && c ? '<p class="nb-prompt">' + H(c.prompt) + '</p><button class="nb-listen" data-act="nbListen" data-id="' + id + '" aria-pressed="false" aria-label="' + H(c.kidName) + ' 이야기 듣기">' + nbIcon.speak + '<span>듣기</span></button>' : "") +
    (c ? nbStampButton(id) : "") + nbActs(e, main);
  return before.map(l => nbSlip(l)).join("") +
    '<article class="nb-entry nb-e' + (k % 2) + (c || ph ? "" : " nb-plain") + '" id="nb-' + id + '" tabindex="-1" data-item="' + id + '">' + pic + '<div class="nb-note">' + note + '</div></article>';
}
/* 사진 없는 이동 일정: 이동표 한 장(시각·일정 이름 + 기존 이동 안내). 접근 도보는 그 위 작은 줄 */
function nbMoveCard(e) {
  const id = e.id, x = e.x, main = nbMain(e.legs), kid = mode === "kid", ti = transitInfo[id] || [main ? main.icon : "car"];
  const nm = kid ? nbKidName(id, x) : x.name, sub = main && main.label !== x.name ? main.label + (main.sub ? " · " + main.sub : "") : (main && main.sub) || "";
  return e.legs.filter(l => l !== main).map(l => nbSlip(l)).join("") +
    '<div class="nb-entry nb-move" id="nb-' + id + '" tabindex="-1" data-item="' + id + '"><button class="nb-slip nb-slip-main" data-act="move" data-id="' + H(main.key) + '" data-leg="' + H(main.key) + '" data-item="' + H(main.item) + '" aria-label="' + H(timeLabel(x) + " " + nm + (sub ? " · " + sub : "")) + ' · 이동 안내"><span class="nb-slip-ico">' + iconFor(id, ti[0]) + '</span><span class="nb-slip-t"><b><time>' + H(timeLabel(x)) + '</time> ' + H(nm) + '</b>' + (sub ? '<small>' + H(sub) + '</small>' : "") + (kid ? "" : noteBadge(id)) + '</span><span class="nb-arr" aria-hidden="true">›</span></button>' + nbActs(e, null) + '</div>';
}
function nbMickeyCard(e, k) {
  return e.legs.map(l => nbSlip(l)).join("") + '<article class="nb-entry nb-e' + (k % 2) + ' nb-plain" id="nb-mickey" tabindex="-1" data-item="friends3"><button class="nb-tile" data-act="friends3" data-id="" aria-label="미키 만나기 안내"><span class="nb-tile-ico">' + mapIcons.meet + '</span></button><div class="nb-note"><button class="nb-title" data-act="friends3" data-id=""><time class="nb-clock">' + H(mickeyTime()) + '</time><strong>' + (mode === "kid" ? "미키 만나기" : "상상의 정원 · 미키 만나기") + '</strong><span class="nb-memo">상세 안 활동 · ' + H(DROUTES[droute()].name) + '</span></button></div></article>';
}
function nbMini(e) {
  const x = e.x, why = e.kind === "optional" ? (x.id === "familyrides" ? "대기가 길면 건너뛰기로 했어요 · 시간이 남으면" : "시간이 남으면 보는 공연") : "이번 선택에서는 빠졌어요 · 눌러서 바꿀 수 있어요";
  return '<div class="nb-entry nb-mini" id="nb-' + x.id + '" tabindex="-1" data-item="' + x.id + '" data-state="' + e.kind + '"><button class="nb-mini-btn" data-act="stop" data-id="' + x.id + '"><time>' + H(timeLabel(x)) + '</time><b>' + H(mode === "kid" ? nbKidName(x.id, x) : x.name) + '</b><small>' + H(why) + '</small></button></div>';
}
function nbSpreadHTML(d) {
  let k = 0;
  const html = nbDayPlan(d).map(e => e.kind === "mickey" ? nbMickeyCard(e, k++) : e.kind === "optional" || e.kind === "skip" ? nbMini(e) : e.kind === "move" && !NB.cards[e.id] && !nbPhotoOf(e.id) && e.legs.length ? nbMoveCard(e) : nbCard(d, e, k++)).join("");
  return '<section class="nb-spread" id="nbSpread" aria-label="' + kidDayNames[d] + ' 전체 일정 수첩">' + html + '<p class="nb-end" aria-hidden="true">— ' + H(days[d].date) + ' 끝 —</p></section>';
}
function nbHeadHTML(d) {
  const dd = days[d], n = nbStamps().size;
  return '<section class="nb-head" aria-labelledby="nbH"><img class="nb-lantern" src="' + NB_DIR + 'lantern.webp" alt="" width="84" height="76"><h1 class="nb-h" id="nbH">' + H(mode === "kid" ? NB.kidTitles[d] : dd.title) + '</h1><span class="nb-rule" aria-hidden="true"></span>' +
    '<div class="nb-bar"><span class="nb-date">' + H(dd.date + " " + dd.dow + " · " + kidDayNames[d]) + '</span><button class="nb-album" data-act="stampbook" data-id="">' + nbIcon.stamp + '현장 도장 찾기<span class="nb-arr" aria-hidden="true"> ›</span></button></div>' +
    nbToolsHTML(d) + '<p class="nb-tally" aria-live="polite">앱 도장 ' + n + '/' + nbAllIds().length + '</p></section>';
}
/* 예전 홈 지도 구역에 있던 것 중 지도가 아닌 기능(그날 요약 안내·표지 그림 크게 보기·계획표 동선 지도)은 수첩 제목 아래에 그대로 */
function nbToolsHTML(d) {
  const dd = days[d], cover = artBank["cover" + d], kid = mode === "kid";
  return '<div class="nb-tools">' + (kid ? "" : '<details class="nb-brief"><summary>' + H(dd.cue) + '</summary><p>' + H(dd.brief) + '</p></details>') +
    '<div class="nb-tool-btns"><button class="nb-cover" data-act="art" data-id="cover' + d + '" aria-label="' + H(cover.title) + ' 크게 보기"><img src="' + H(cover.file) + '" alt="" width="40" height="' + Math.round(40 * cover.h / cover.w) + '"><span>그날 그림</span></button>' +
    (kid ? "" : btn("maps", "", "계획표 동선 지도 " + dd.maps.length + "장", "nb-act nb-maps")) + '</div></div>';
}
function nbCreditsHTML(d) {
  const plan = nbDayPlan(d), ids = plan.filter(e => NB.cards[e.id]).map(e => e.id);
  const ph = [...new Set(plan.map(e => e.x && nbPhotoOf(e.id)).filter(Boolean).map(p => p.key))].map(k => photoBank[k]);
  const li = (label, a, lic, url, src) => '<li>' + H(label) + ' · ' + H(a) + ' · <a href="' + H(url) + '" target="_blank" rel="noopener">' + H(lic) + '</a> · <a href="' + H(src) + '" target="_blank" rel="noopener">원본</a></li>';
  return '<details class="nb-credits"><summary>사진·그림 출처</summary><p>' + H(NB.artNote) + '</p><ul>' + ids.map(id => { const c = NB.cards[id], r = c.credit; return li(c.label, r.author, r.license, r.licenseUrl, r.source); }).join("") + ph.map(p => li(p.label, p.author, p.license, p.licenseUrl, p.source)).join("") + '</ul>' + (ph.length ? '<p class="muted">' + H(photoRightsNote) + '</p>' : "") + '<p><a href="media/notebook/OFL-NanumPen.txt" target="_blank" rel="noopener">나눔손글씨 펜 글꼴 라이선스</a></p></details>';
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
    return '<div class="nb-col' + (on ? "" : " nb-off") + '" data-collect="' + id + '"><span class="nb-col-mark" aria-hidden="true">' + (c.imprint ? '<span class="nb-imprint nb-ink-' + id + '"><img src="' + NB_DIR + 'stamp-' + id + '.webp" alt=""><span class="nb-imprint-zh" lang="zh-CN">' + H(c.zh) + '</span></span>' : '<span class="nb-ink">' + H(c.name) + '</span>') + '</span><b>' + H(nbName(id)) + '</b><small class="nb-col-state">' + (on ? "찍었어요" : "아직 빈칸") + '</small></div>'; }).join("") + '</div>').join("");
  return ["현장 도장 찾기", '<h2>종이 도장 찾으러</h2>' +
    '<div class="nb-kinds"><p><b class="nb-k-paper">종이 도장</b> 현장 안내소·우체국·파크 기계에서 가져간 수첩이나 엽서에 직접 찍어요.</p><p><b class="nb-k-app">앱 도장</b> 홈 사진 수첩의 ‘앱 방문 도장’ 버튼으로 이 휴대폰에만 기록해요.</p></div>' +
    '<h3 class="section">현장에서 종이 도장 찍는 곳</h3>' + field + nearby + ask +
    '<h3 class="section">앱 방문 도장 모음 <span class="nb-tally">앱 도장 ' + s.size + '/' + nbAllIds().length + '</span></h3><p class="muted">사진 수첩에서 누른 도장이에요. 다시 누르면 취소돼요.</p>' + app +
    '<details class="nb-credits"><summary>도장 사진과 디자인 출처</summary><p>2019년 상하이에서 찍은 난징루 건물 도장과 상하이시의 푸둥 도장 소개 자료를 참고해, 가족 여행용 도안 세 가지를 새로 그렸어요.</p><p><a href="https://www.chuor.org/zh/page/上海旅游咨询服务中心" target="_blank" rel="noopener">수집가가 올린 상하이 도장 사진 ↗</a></p></details>'];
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
