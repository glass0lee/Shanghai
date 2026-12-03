/* v2.8 (12월 2일 구현자료): 첫날 저녁은 양꼬치 먼저 · 한국어 여행책 원고 · 새 지점 네 곳 · 일정별 후보 83쌍 ·
   교통 사진 6단계 · 가족 책 사진 가져오기. 표시값은 모두 js/v28-data.js(V28)에서 읽어요.
   days의 일정 53개와 기본 시각(trip-content.js)은 그대로 두고, 화면에 보이는 이름·순서만 여기서 바꿔요. */
const DIN = V28.copy.dinner;

/* ───────── 1. 첫날 저녁: 표시 계층 ───────── */
{ const d1 = days[0].items.find(i => i.id === "dinner1"); d1.planName = d1.name;   // 계획표의 원래 이름(와이탄 저녁 식사)은 보관해요
  d1.name = DIN.name; d1.desc = DIN.lede; d1.flag = "가족 1순위"; }
{ const s = routeMaps[0].stops.find(s => s.id === "dinner1"); if (s) { s.label = DIN.routeLabel; s.note = DIN.routeNote; } }
kidIntro.dinner1 = DIN.family;   // 아이용 짧은 이름(양꼬치 저녁)은 app.js의 shortName에 있어요
dayGreeting[0].adult = "동방명주와 와이탄을 둘러보고, 저녁은 헌지우이첸 양꼬치예요."; dayGreeting[0].kid = "빠른 기차를 타고 동방명주에 갈 거야! 저녁은 양꼬치야.";
days[0].sub = "도착 · 루자주이 · 와이탄 · 양꼬치 저녁";
/* 주문기 네 줄: [중국어 저장 키, 한국어 메뉴명, 중국어 단위(기본 份), 한국어 표시 단위]. 수량은 중국어 이름으로 저장돼 있어 순서가 바뀌어도 그대로예요. */
food.lamb[3] = DIN.menu.map(([cn, ko, unit]) => [cn, ko, undefined, unit || undefined]);
nearbyPlaces.lamb[1] = "저녁 1순위 · " + DIN.routeNote;
searchAliases.lamb = [...new Set([...(searchAliases.lamb || []), ...DIN.aliases])];
function dinnerSheetHTML(x) {
  const alt = DIN.ids.filter(k => k !== "lamb");
  return '<span class="kicker">' + H(getTime(x)) + ' · 1일 차 · ' + H(DIN.routeNote) + '</span><h2>' + H(DIN.name) + '</h2><p id="dinnerLede">' + H(DIN.lede) + '</p>' +
    '<section class="first-pick" id="firstPick" data-shop="lamb"><span class="pick-tag">가족 1순위</span><h3>' + H(food.lamb[0]) + '</h3>' + address({ cn: DIN.copyName, addr: DIN.copyAddress }) + '<p>' + H(DIN.wait) + '</p><p>' + H(DIN.family) + '</p><div class="btns">' + btn("food", "lamb", DIN.firstButton) + '</div></section>' +
    '<h3 class="section" id="altShopsH">' + H(DIN.alternativesTitle) + '</h3><div id="altShops">' + alt.map(k => row(pickAct(k), k, nearbyPlaces[k][0], nearbyPlaces[k][1])).join("") + '</div>' +
    nextStopLine("dinner1") + sourceLinks(DIN.sources.map((u, i) => [i ? "고덕지도 · 헌지우이첸 제일백화점점" : "헌지우이첸 공식 안내", u]), "식당 정보 출처");
}

/* ───────── 2. 주소 교정 네 곳 · 새 지점 네 곳 · 브랜드 ───────── */
const AMAP_TIP = "장소명을 복사해 고덕지도 검색창에 붙여넣으세요.";
for (const [id, c] of Object.entries(V28.copy.correctExisting)) { const p = nearbyPlaces[id]; p[2] = c.copyName; p[3] = c.copyAddress; p[4] = p[4].replace(/고덕지도에서[^.]*\. ?|지점명과 [^.]*확인[^.]*\. ?|호실은[^.]*\. ?|그날 영업[^.]*\. ?/g, "").trim() + " " + AMAP_TIP; }
const bookText = {};   // "stop:pearl" → [문장…] (원본 순서)
for (const r of V28.copy.stopCopy) for (const t of r.targets) (bookText[t] = bookText[t] || []).push(r.text);
for (const [id, p] of Object.entries(V28.copy.newPlaces)) {
  placeReferences["ref_" + id] = ["고덕지도 · " + p.title, p.source];
  nearbyPlaces[id] = [p.title, p.subtitle, p.copyName, p.copyAddress, AMAP_TIP + " 오늘 영업과 메뉴는 매장에서 확인해요.", "ref_" + id];
  shopMeta[id] = [p.groupLabel, p.subtitle];
  extraPicks.push({ id, stops: V28.copy.branchLinks[id] || [], scope: "food" });
}
shopIconFiles.dahuchunSichuan = shopIconFiles.ytDumpling;
Object.assign(searchAliases, { ahmaRaffles: ["아마수작", "아마슈쭤"], ytAhma: [...(searchAliases.ytAhma || []), "아마수작", "아마슈쭤"], dahuchunSichuan: ["다후춘", "대호춘", "성젠"], ytDumpling: [...(searchAliases.ytDumpling || []), "다후춘", "대호춘", "성젠"], lillianPeople: ["릴리안", "릴리언", "에그타르트"], lillianRiyue: ["릴리안", "릴리언", "에그타르트"] });
Object.assign(brands, {
  ahma: { name: "아마수작", cn: "阿嬷手作", aliases: ["아마수작", "아마슈쭤", "阿嬷手作"], branches: [["ahmaRaffles", 0, "nanjing"], ["ytAhma", 2, "xintiandi"]] },
  dahuchun: { name: "다후춘", cn: "大壶春", aliases: ["다후춘", "대호춘", "성젠", "大壶春"], branches: [["ytDumpling", 0, "nanjing"], ["dahuchunSichuan", 0, "bund"]], differ: "두 지점은 주소가 달라요(저장중루 136호 / 쓰촨중루 136호). 시식기와 입구 사진은 그 지점 것만 보여요." },
  lillian: { name: "릴리안", cn: "莉莲蛋挞", aliases: ["릴리안", "릴리언", "에그타르트", "莉莲蛋挞"], branches: [["lillianPeople", 0, "nanjing"], ["lillianRiyue", 2, "hotpot"]] }
});
brands.holiland.aliases.push("毛巾蛋糕");   // 책 표기. 주문명은 앱의 毛巾卷 그대로예요
const brandKey = id => Object.keys(brands).find(k => brands[k].branches.some(b => b[0] === id)) || null;

/* ───────── 2. 일정별 후보 83쌍: 분류별로 묶고 같은 지점은 한 번만 ───────── */
const PAIR_ORDER = ["저녁 식당", "이번 일정의 식당·찻집", "같은 건물", "파크 안의 후보", "푸동공항 T1 · 보안검색 후", "주변 후보 · 가는 길 확인 필요", "따로 시간을 내서 갈 곳"];
const PAIR_KIND = { "저녁 식당": "dinner", "이번 일정의 식당·찻집": "here", "같은 건물": "same", "파크 안의 후보": "park", "푸동공항 T1 · 보안검색 후": "airside", "주변 후보 · 가는 길 확인 필요": "check", "따로 시간을 내서 갈 곳": "later" };
function stopPairs(stop) { const seen = new Set(); return V28.pairs.filter(r => r.stop === stop && nearbyPlaces[r.destination] && !seen.has(r.destination) && seen.add(r.destination)).sort((a, b) => PAIR_ORDER.indexOf(a.label) - PAIR_ORDER.indexOf(b.label)); }
const stopCovered = stop => stop === "dinner1" || V28.pairs.some(r => r.stop === (stop === "home1" ? "bag" : stop));
/* 날짜 계산(검색·장소식당 목록)이 새 표를 따르도록 기존 연결에 없는 쌍만 보태요 */
for (const r of V28.pairs) { const g = placeGuides[r.stop]; if (g && !(g.places || []).includes(r.destination) && !extraPicks.some(p => p.id === r.destination && p.stops.includes(r.stop))) extraPicks.push({ id: r.destination, stops: [r.stop], scope: food[r.destination] ? "food" : "near" }); }

/* ───────── 2. 한국어 여행책 원고 · 연결 문장 · 물어볼 말 ───────── */
const B = V28.copy.extraCopy.bindings, OFFICIAL = V28.copy.extraCopy.official;
const officialLinks = key => { const u = OFFICIAL[key]; if (!u) return ""; const list = [].concat(u); return sourceLinks(list.map((x, i) => [list.length > 1 ? "지점·지도 자료 " + (i + 1) : "공식 자료", x]), "공식·지도 자료"); };
const bindHTML = (key, title) => '<div class="bind-note" data-bind="' + key + '">' + (title ? '<b>' + H(title) + '</b> ' : "") + H(B[key]) + officialLinks(key) + '</div>';
function bookHTML(keys, shown) {
  const ps = []; for (const k of keys) for (const t of bookText[k] || []) if (!shown.has(t)) { shown.add(t); ps.push('<p data-book="' + k + '">' + H(t) + '</p>'); }
  return ps.length ? '<aside class="book-copy" id="bookCopy"><b class="book-tag">한국어 여행책</b>' + ps.join("") + keys.map(k => OFFICIAL[k.split(":")[1]] && !B[k.split(":")[1]] ? officialLinks(k.split(":")[1]) : "").join("") + '</aside>' : "";
}
const phraseList = target => V28.copy.phrases.filter(p => p.target === target);
const askHTML = (list, title) => list.length ? '<section class="ask-shop" id="askShop"><h3 class="section">' + (title || "가게에서 물어볼 말") + '</h3>' + list.map(p => '<details class="phrase"><summary>' + H(p.ko) + '</summary><p lang="zh-CN" class="phrase-cn">' + H(p.cn) + '</p>' + speechControls(p.cn) + btn("copy", p.cn, "중국어 복사", "lite") + '</details>').join("") + '</section>' : "";
/* 발권 질문은 같은 뜻의 기존 질문을 바꾸고, 나룻배 질문 두 개는 선착장에, 공통 요청 두 개는 주문 화면에 더해요 */
{ const p = phraseList("ride:pvg-ticket")[0]; rideSteps[1][3] = p.cn; rideSteps[1][4] = p.ko; }
placeGuides.boat.phrases = [...(placeGuides.boat.phrases || []), ...phraseList("stop:boat").map(p => [p.ko, p.cn])];
for (const p of phraseList("all:order")) if (!mealRequests.some(m => m[1] === p.cn)) mealRequests.push([p.ko, p.cn]);
{ const it = shopList.find(i => i.key === "dabaitu"); if (it) it.book = bookText["shop:dabaitu"][0]; }

/* ───────── 3. 교통 6단계 사진(단계 ID는 trip-content.js의 rideStepIds) ───────── */
const RIDE_LOOK = { "pvg-sign": "파란 표지에서 磁浮 · Maglev 글자와 기차 그림을 찾아요. 화살표 방향은 그날 표지를 따라가요.", "pvg-ticket": "2015년에 찍은 발매기예요. 지금의 화면 버튼·요금·결제 방법은 이 사진으로 알 수 없어요. 현장 안내를 따라요.", "maglev-board": "승강장의 유리 난간과 흰 열차 옆모습이에요. 종점 롱양루(龙阳路)에서 내려요.", "longyang-transfer": "내려서 지나는 롱양루역 대합실이에요. 바닥의 화살표와 개찰구를 지나 지하철 표지(地铁)를 따라가요.", "metro-city": "초록색 띠와 역 이름 龙阳路가 보이면 2호선 승강장이에요. 노선도에서 南京东路가 있는 쪽 열차를 타요.", "nanjing-exit": B.metroExit + " 이 사진에는 호텔 간판이 없어요." };
const rideStepPhotos = V28.copy.stagePhotos.map(s => ({ step: s.id, photo: s.photo, look: RIDE_LOOK[s.id] }));
function rideExtras() {   // 자기부상열차 화면이 그려진 뒤(app.js)에 불러요
  const b = el("body"), last = b.querySelector('.ride-step[data-step="nanjing-exit"]'), list = b.querySelector(".ride-list");
  if (last && !last.querySelector('[data-bind="hotelSign"]')) last.insertAdjacentHTML("beforeend", bindHTML("hotelSign"));
  if (list && !b.querySelector('[data-bind="maglevFacts"]')) list.insertAdjacentHTML("beforebegin", bindHTML("maglevFacts") + famAlbumHTML(["ref:airportMetro"], "공항에서 지하철을 바로 탈 때"));
  const board = b.querySelector('.ride-step[data-step="maglev-board"]'); if (board && !board.querySelector(".fam-album")) board.insertAdjacentHTML("beforeend", famAlbumHTML(["ride:maglev-board"]));
}

/* ───────── 3. 가족 책 사진: 이 휴대폰에만 저장(IndexedDB shTripFamilyPhotos/photos, 키 id, 값 Blob) ───────── */
const FAM_TRIP = "shanghai-family-2026-12-26", FAM_DB = "shTripFamilyPhotos", FAM_NONE = "이 휴대폰에 저장한 가족 책 사진이 없어요.";
/* 검증표는 앱에 들어 있는 연결표만 써요. 개발 시험(localhost)에서만 시험용 표를 미리 넣을 수 있고, 고른 파일이나 주소 매개변수로는 바꿀 수 없어요. */
const famTable = (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && Array.isArray(window.__SH_TEST_FAM_TABLE)) ? window.__SH_TEST_FAM_TABLE : V28.fam;
const famBlobs = new Map(); let famUrls = [], famStatus = "", famBusy = false;
function famOpen() { return new Promise((ok, no) => { const r = indexedDB.open(FAM_DB, 1); r.onupgradeneeded = () => r.result.createObjectStore("photos"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); }
async function famLoad() { try { const db = await famOpen(); await new Promise((ok, no) => { const st = db.transaction("photos").objectStore("photos"), k = st.getAllKeys(), v = st.getAll(); v.onsuccess = () => { famBlobs.clear(); k.result.forEach((id, i) => { if (v.result[i] instanceof Blob) famBlobs.set(id, v.result[i]); }); ok(); }; v.onerror = () => no(v.error); }); db.close(); } catch { /* 저장소를 열 수 없으면 사진 없이 계속해요 */ } }
function famRelease() { for (const u of famUrls) URL.revokeObjectURL(u); famUrls = []; }
const famUrl = id => { const u = URL.createObjectURL(famBlobs.get(id)); famUrls.push(u); return u; };
/* v2.9: 2형식 팩(예원 19장·책 사진 9장)의 행은 famExtra에 더해요. 대상 대신 ‘id=사진ID’로도 고를 수 있어요.
   같은 장면(sameSubjectExisting)을 두 팩이 모두 갖고 있으면 한 장만 보여요. */
const famExtra = [], famPacks = {};
function famRows(targets) {
  const all = [...famTable, ...famExtra], hidden = new Set(all.filter(r => r.sameSubjectExisting && famBlobs.has(r.id)).map(r => r.sameSubjectExisting)), seen = new Set();
  return all.filter(r => famBlobs.has(r.id) && !hidden.has(r.id) && (targets.includes("id=" + r.id) || (r.targets || []).some(t => targets.includes(t))) && !seen.has(r.id) && seen.add(r.id));
}
function famAlbumHTML(targets, title) {
  const rows = famRows(targets); if (!rows.length) return "";
  const key = targets.join(",");
  return '<section class="fam-album" data-fam="' + H(key) + '"><h3 class="section">' + H(title || "가족 책 사진") + ' <small>' + rows.length + '장 · 이 휴대폰에만 있어요</small></h3><div class="fam-row">' + rows.map((r, i) => '<button class="fam-thumb" data-act="famPhotos" data-id="' + H(key + "#" + i) + '" data-key="' + H(r.id) + '" aria-label="' + H(r.caption) + ' 크게 보기"><img src="' + famUrl(r.id) + '" alt="" width="' + r.width + '" height="' + r.height + '"><span>' + H(r.caption) + '</span></button>').join("") + '</div></section>';
}
function famViewer(id) {
  const [key, idx] = String(id).split("#"), rows = famRows(key.split(",")), index = Math.min(Number(idx) || 0, Math.max(0, rows.length - 1)), many = rows.length > 1;
  if (!rows.length) return '<p class="empty">' + FAM_NONE + '</p>';
  return '<div class="photo-view fam-view" id="photoView" data-index="' + index + '"><div class="kid-photos photo-roll" id="photoRoll">' + rows.map(r => '<figure data-fam-id="' + H(r.id) + '"><img src="' + famUrl(r.id) + '" alt="' + H(r.caption) + '" width="' + r.width + '" height="' + r.height + '" draggable="false"><figcaption><b>' + H(r.caption) + '</b> 가족이 가져온 한국어 여행책 사진이에요.</figcaption></figure>').join("") + '</div>' +
    (many ? '<div class="kid-row"><button class="kid-btn" data-act="photoGo" data-id="-1" aria-label="이전 사진">◀ 이전</button><b id="photoCount" aria-live="polite">' + (index + 1) + ' / ' + rows.length + '</b><button class="kid-btn" data-act="photoGo" data-id="1" aria-label="다음 사진">다음 ▶</button></div>' : '<b id="photoCount" hidden>1 / 1</b>') + '</div>';
}
function famSettingsHTML() {
  const n = famBlobs.size;
  return '<section class="set-sec" id="setFam" tabindex="-1" aria-labelledby="setFamH"><h2 id="setFamH">가족 책 사진</h2><p id="famCount"><b>' + (n ? "이 휴대폰에 저장한 가족 책 사진 " + n + "장" : FAM_NONE) + '</b></p><div class="btns"><button class="btn" id="famImportBtn" data-act="famImport" data-id=""' + (famBusy ? " disabled" : "") + '>가족 책 사진 가져오기</button></div><p class="note" id="famStatus"' + (famStatus ? "" : " hidden") + '>' + H(famStatus) + '</p><p class="muted">가족이 받은 ‘상하이_가족폰_책사진39장.json’ 파일을 한 번 고르면 인터넷 없이 저장돼요. 사진은 이 휴대폰 안에만 있고, 앱의 ‘오프라인 준비’ 파일 수에는 들어가지 않아요.</p></section>';
}
async function famImportFile(file) {
  const fail = msg => { famStatus = msg + " 전에 저장한 사진은 그대로예요."; return false; };
  let d; try { d = JSON.parse(await file.text()); } catch { return fail("가족 책 사진 파일을 읽지 못했어요(JSON 형식이 아니에요)."); }
  if (!d || d.kind !== "family-book-photos" || (d.format !== 1 && d.format !== 2) || !Array.isArray(d.entries)) return fail("가족 책 사진 파일 형식이 아니에요.");
  if (d.trip !== FAM_TRIP) return fail("다른 여행의 사진 파일이에요.");
  const pack = d.format === 2 ? famPacks[d.pack] : null;
  if (d.format === 2 && !pack) return fail("이 앱이 모르는 사진 묶음(" + String(d.pack || "이름 없음").slice(0, 40) + ")이에요.");
  const table = pack ? pack.rows : famTable;
  const ids = d.entries.map(e => e && e.id), want = table.map(r => r.id);
  if (new Set(ids).size !== ids.length) return fail("같은 사진 ID가 두 번 들어 있어요.");
  if (ids.some(id => !want.includes(id))) return fail("이 묶음에 없는 사진 ID가 들어 있어요.");
  if (ids.length !== want.length || want.some(id => !ids.includes(id))) return fail("사진 " + want.length + "장이 모두 들어 있어야 해요(파일에는 " + ids.length + "장).");
  const blobs = [];
  for (const row of table) {
    const e = d.entries.find(x => x.id === row.id); let blob;
    try { const bin = atob(String(e.bytesBase64 || "")), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); blob = new Blob([u], { type: "image/webp" }); } catch { return fail("사진 ‘" + row.id + "’을 읽지 못했어요."); }
    if (await sha256Hex(blob) !== row.sha256) return fail("사진 ‘" + row.id + "’이 원본과 달라요(손상됐거나 다른 파일이에요).");
    try { const bm = await createImageBitmap(blob); const ok = bm.width === row.width && bm.height === row.height; bm.close(); if (!ok) return fail("사진 ‘" + row.id + "’의 크기가 연결표와 달라요."); } catch { return fail("사진 ‘" + row.id + "’을 열 수 없어요."); }
    blobs.push([row.id, blob]);
  }
  try { const db = await famOpen(); await new Promise((ok, no) => { const tx = db.transaction("photos", "readwrite"), st = tx.objectStore("photos"); for (const [id, b] of blobs) st.put(b, id); tx.oncomplete = ok; tx.onerror = () => no(tx.error); tx.onabort = () => no(tx.error); }); db.close(); } catch { return fail("저장하지 못했어요. 휴대폰 저장 공간을 확인해 주세요."); }
  await famLoad(); famStatus = pack ? pack.done(blobs.length, famBlobs.size) : "가족 책 사진 " + famBlobs.size + "장을 이 휴대폰에 저장했어요."; return true;
}
document.addEventListener("change", async e => {
  if (!e.target || e.target.id !== "famFile") return; const f = e.target.files[0]; e.target.value = ""; if (!f) return;
  famBusy = true; famStatus = "사진을 확인하고 있어요…"; if (tab === "settings" && !sheet) render();
  const ok = await famImportFile(f).catch(() => { famStatus = "가져오지 못했어요. 전에 저장한 사진은 그대로예요."; return false; }); famBusy = false;
  const y = window.scrollY; render(); window.scrollTo(0, y); notify(ok ? famStatus : "가족 책 사진을 가져오지 못했어요");
});
famLoad().then(() => { if (famBlobs.size && typeof render === "function" && el("nav").children.length) { render(); if (sheet) showSheet(sheet[0], sheet[1]); } });

/* ───────── 상세 화면에 덧붙이기(app.js의 showSheet가 v27Sheet 다음에 불러요) ───────── */
function v28Act(a, id, t) {
  if (a === "famImport") { el("famFile").click(); return true; }
  if (a === "famPhotos") { openSheet("famPhotos", id, true, t); return true; }
  return false;
}
function v28Sheet(type, id, html) {
  const shown = new Set(), before = (mark, add) => { const i = html.indexOf(mark); html = i >= 0 ? html.slice(0, i) + add + html.slice(i) : html + add; }, afterCopy = add => { /* 복사 카드(장소명·주소) 바로 아래. 카드가 없으면 제목 아래 */ const c = html.indexOf('<div class="copy-btns">'), e = c >= 0 ? html.indexOf("</div></div>", c) : -1, h = html.indexOf("</h2>"); const i = e >= 0 ? e + 12 : h >= 0 ? h + 5 : 0; html = html.slice(0, i) + add + html.slice(i); };
  const TIME = '<details class="edit"><summary>일정 시간 수정', NOTES = '<section class="my-notes"';
  const tail = add => { if (!add) return; const i = html.indexOf(NOTES) >= 0 ? html.indexOf(NOTES) : html.lastIndexOf(TIME); html = i >= 0 ? html.slice(0, i) + add + html.slice(i) : html + add; };
  if (type === "stop" && byId[id]) {
    const gid = id === "home1" ? "bag" : id;
    let add = bookHTML(["stop:" + id], shown);
    if (id === "zooland") add += bindHTML("hotPursuit", "핫 퍼슈트");
    if (id === "tian") add += bindHTML("tianMeet", "다시 만나는 곳");
    if (id === "gozhou") add += bindHTML("travelAlternatives") + famAlbumHTML(["ref:zhouAccess"], "주가각역에서 마을로 올 때");
    if (id === "yuyuan") add += bindHTML("otherNoodles");
    if (id !== "yuyuan") add += famAlbumHTML(["stop:" + id]);   // 예원은 v29가 관람 포인트마다 붙여요
    if (html.includes('<section class="place-story">') && id !== "maglev") before('<section class="place-story">', add); else tail(add);
    void gid;
  }
  if (type === "stop" && BREAKFAST_TITLE[id]) tail(breakfastHTML(id));
  if (type === "stop" && (id === "bag" || id === "lunch1")) tail(toZhengdaHTML());
  if (type === "kid" && byId[id]) {   // 아이 문장이 정해진 세 곳은 기존 소개 한 줄을 그 문장으로 바꿔요
    const k = V28.copy.extraCopy.kid["stop:" + id], fam = famAlbumHTML(["stop:" + id]), lede = /<p class="kid-lede">[\s\S]*?<\/p>/;
    if (k) { const p = '<p class="kid-lede kid-book" id="kidBook">' + H(k) + '</p>'; if (lede.test(html)) html = html.replace(lede, () => p); else { const i = html.indexOf("</h2>"); html = html.slice(0, i + 5) + p + html.slice(i + 5); } }
    if (fam) { const i = html.indexOf("</h2>"); html = html.slice(0, i + 5) + fam + html.slice(i + 5); }
  }
  if (type === "near" || type === "food") {
    const bk = brandKey(id), keys = ["near:" + id, "food:" + id, ...(bk ? ["brand:" + bk] : [])];
    let add = bookHTML(keys, shown);
    if (id === "lamb") add += '<section class="book-menu" id="bookMenu"><h3 class="section">책에 소개된 메뉴 <small>주문기에는 없어요</small></h3>' + DIN.readOnly.map(([cn, ko]) => '<p class="menu-ro"><b>' + H(ko) + '</b> <span lang="zh-CN">' + H(cn) + '</span></p>').join("") + '</section>';
    add += askHTML([...phraseList("near:" + id), ...phraseList("food:" + id), ...(bk ? phraseList("brand:" + bk) : [])]);
    if (id === "candy") add += bindHTML("otherYang", "건물 안의 양스덤플링");
    if (bk && brands[bk] && brands[bk].differ) add += '<p class="note" id="brandDiffer">' + H(brands[bk].differ) + '</p>';
    add += famAlbumHTML(keys, bk === "lillian" ? "가족 책 사진 · 릴리안 공통 예시" : "");
    if (bk === "chagee") add += famAlbumHTML(["ref:teaBrands"], "다른 차 브랜드 간판");
    if (id === "candy" || id === "rtmart") add += famAlbumHTML(["shop:dabaitu"], "가족 책 사진 · 다바이투");
    const fold = '<details class="edit dining-fold">';
    if (add) { if (type === "food" && lunchShops[id] && html.includes('<h3 class="section">직원에게 보여줄 말</h3>')) before('<h3 class="section">직원에게 보여줄 말</h3>', add); else if (html.includes(fold)) before(fold, add); else afterCopy(add); }
  }
  if (type === "friends3") html = bindHTML("park") + html;
  if (type === "shoplist") { const it = shopList.find(i => i.key === "dabaitu"), m = '<div class="buy-item" data-buy="dabaitu">'; if (it && it.book && html.includes(m)) { const j = html.indexOf("</p>", html.indexOf(m)); html = html.slice(0, j + 4) + '<aside class="book-copy"><b class="book-tag">한국어 여행책</b><p data-book="shop:dabaitu">' + H(it.book) + '</p></aside>' + famAlbumHTML(["shop:dabaitu"]) + html.slice(j + 4); } }
  return html;
}

/* ───────── 12월 3일 지시서: 2·3·4일차 첫 일정의 조식(새 일정 없이 제목·상세만) ─────────
   일정 ID·시각·원래 할 일은 그대로 두고 제목 앞에 ‘조식’을 붙여요. 문구는 지시서 본문의 확정값이에요. */
const BREAKFAST_TITLE = { breakfast2: "조식 · 호텔 로비 집합", prep3: "조식 · 실물 여권 7개 챙기기", pack: "조식 · 짐 정리" };
for (const [id, name] of Object.entries(BREAKFAST_TITLE)) {
  const it = days.flatMap(d => d.items).find(i => i.id === id); if (!it) continue;
  it.planName = it.planName || it.name; it.name = name;
  for (const m of routeMaps) for (const s of m.stops) if (s.id === id) s.label = name;
}
const BREAKFAST_MENU = [["热豆浆", "따뜻한 두유(또우장)"], ["油条", "유탸오 · 길게 튀긴 빵"], ["包子", "바오쯔 · 찐빵"], ["白粥", "흰죽"], ["鸡蛋", "달걀"], ["煎饼", "지엔빙 · 얇게 부친 전병"]];
const BREAKFAST_ASK = [["아이 것을 따로 담아 주세요", "请把孩子吃的单独装一下。"], ["매운 소스는 빼 주세요", "不要放辣酱。"], ["설탕을 넣지 않은 따뜻한 두유가 있나요", "有不加糖的热豆浆吗？"]];
function breakfastHTML() {
  const menu = BREAKFAST_MENU.map(([cn, ko]) => '<button class="bf-item" data-act="bigCopy" data-id="' + H(cn) + '" aria-label="' + H(ko) + ' 한자 크게 보고 복사"><b lang="zh-CN">' + H(cn) + '</b><span>' + H(ko) + '</span></button>').join("");
  const order = "您好，我们想要：" + BREAKFAST_MENU.map(m => m[0]).join("、") + "。";
  return '<section class="breakfast" id="breakfastBox"><h3 class="section">아침 먹기</h3><p>따뜻한 두유(豆浆)에 유탸오(油条)를 곁들여요.</p>' +
    '<h4>메뉴 이름 <small>누르면 크게 보고 복사</small></h4><div class="bf-menu">' + menu + '</div>' +
    '<details class="phrase"><summary>메뉴 여섯 가지를 한 번에 보여 주기</summary><div class="phrase-cn" lang="zh-CN">' + H(order) + '</div>' + speechControls(order) + btn("copy", order, "중국어 복사", "lite") + '</details>' +
    '<h4>가게에서 물어볼 말</h4>' + BREAKFAST_ASK.map(([ko, cn]) => '<details class="phrase"><summary>' + H(ko) + '</summary><div class="phrase-cn" lang="zh-CN">' + H(cn) + '</div>' + speechControls(cn) + btn("copy", cn, "중국어 복사", "lite") + '</details>').join("") +
    '<h4>근처에서 먹기·포장</h4>' + ["ytPancake", "shen"].filter(k => nearbyPlaces[k]).map(k => row(pickAct(k), k, nearbyPlaces[k][0], nearbyPlaces[k][1])).join("") +
    '<h4>객실로 배달시키기</h4><ol class="bf-steps"><li>호텔 주소를 복사해 배달 앱에 넣어요.</li><li>가게가 지금 영업 중인지, 예상 도착 시각을 확인해요.</li><li>프런트에서 받는지, 객실 앞까지 오는지 수령 장소를 확인해요.</li></ol>' +
    '<div class="btns">' + btn("copy", hotel.addr, "호텔 주소 복사", "btn subbtn") + btn("delivery4", "", "호텔 배달 메뉴") + '</div>' +
    '<p class="muted">특정 가게가 아침에 배달된다는 확인은 아직 없어요. 07시 식사에 늦게 여는 곳은 ‘늦은 아침’으로 생각해 주세요. 호텔 유료 조식은 별도 선택이에요.</p></section>';
}

/* ───────── 12월 3일 지시서: 첫날 호텔(짐 맡긴 뒤) → 정대광장 ───────── */
const TO_ZHENGDA_ADDR = "上海市浦东新区陆家嘴西路168号正大广场";
function toZhengdaHTML() {
  const ask = "请问，无障碍电梯在哪里？";
  return '<section class="go-card" id="toZhengda"><h3 class="section">다음 장소 가는 법 · 호텔 → 정대광장</h3><p class="muted">11:40 짐을 맡기고 12:00 루자주이로 이동, 13시 무렵 점심이에요.</p>' +
    '<ol class="go-steps"><li>호텔(山西南路200号)에서 <b lang="zh-CN">南京东路站</b>으로 걸어가요.</li><li><b>2호선</b>을 타요. 다음 역이 <b lang="zh-CN">陆家嘴</b>, 한 정거장이에요.</li><li><b lang="zh-CN">陆家嘴站 2号口</b>로 나가요.</li><li><b lang="zh-CN">正大广场</b> 6층 식당가로 올라가요.</li></ol>' +
    '<div class="btns">' + btn("copy", TO_ZHENGDA_ADDR, "택시 목적지 복사", "btn subbtn") + '</div>' +
    '<details class="phrase"><summary>유모차용 엘리베이터는 어디예요?</summary><div class="phrase-cn" lang="zh-CN">' + H(ask) + '</div>' + speechControls(ask) + btn("copy", ask, "중국어 복사", "lite") + '</details>' +
    '<p class="muted">정대광장 운영사가 2번 출구를 안내해요. 그 출구의 계단 없는 길과 호텔 앞 보행 경로는 현장에서 확인해요.</p>' + sourceLinks([["정대광장 교통 안내", "https://www.superbrandmall.com/en/contact-us"]], "출처") + '</section>';
}
