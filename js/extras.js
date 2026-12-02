/* v2.3 추가 기능: 실제 사진 보기 · ‘먹었어요’ 식사 기록과 다음 날 추천 순서 · 밴 메모 · 유모차 안내 · 출발 전 확인
   개인 기록은 localStorage에 따로 저장해요(shTripAte, shTripVan). 바우처·시각·주문 수량 저장소는 건드리지 않아요. */

/* ── 사진 ── */
const safeUrl = u => /^https:\/\//.test(String(u || "")) ? u : "";
function photoCredit(p) {
  const when = p.published ? "글 게시 " + p.published : p.takenDate ? "촬영 " + p.takenDate : p.taken ? "촬영 " + p.taken + "년" : "";
  const src = safeUrl(p.source), lic = safeUrl(p.licenseUrl);
  return '<p class="photo-credit">사진 ' + H(p.author) + (when ? ' · ' + H(when) : "") + ' · ' + (lic ? '<a href="' + H(lic) + '" target="_blank" rel="noopener">' + H(p.license) + '</a>' : H(p.license)) + (src ? ' · <a href="' + H(src) + '" target="_blank" rel="noopener">출처: ' + H(p.sourceTitle || "원문") + '</a>' : "") + (p.changes ? ' · 바꾼 점: ' + H(p.changes) : "") + '</p>';
}
const photosOf = key => (typeof placePhotos !== "undefined" && placePhotos[key]) || [];
/* 어른용 상세: 작은 대표 사진 + ‘사진 모두 보기’. 누르면 그 사진부터 크게 봐요. */
function photoStrip(key) {
  const ids = photosOf(key); if (!ids.length) return "";
  const p = photoBank[ids[0]];
  return '<button class="photo-strip" data-act="photos" data-id="' + H(key) + ':0" aria-label="' + H(p.label) + ' 사진 크게 보기' + (ids.length > 1 ? ', 모두 ' + ids.length + '장' : "") + '"><img src="' + H(p.file) + '" alt="" width="' + p.w + '" height="' + p.h + '"><span><b>' + H(p.label) + '</b><small>' + (ids.length > 1 ? '사진 ' + ids.length + '장 모두 보기' : '사진 크게 보기') + '</small></span></button>';
}
function photoThumb(key, index) {
  const p = photoBank[photosOf(key)[index]]; if (!p) return "";
  return '<button class="photo-step" data-act="photos" data-id="' + H(key) + ':' + index + '" aria-label="' + H(p.label) + ' 사진 크게 보기"><img src="' + H(p.file) + '" alt="" width="' + p.w + '" height="' + p.h + '" loading="lazy"><span>' + H(p.label) + '</span></button>';
}
/* 크게 보기: 원래 비율 그대로, 설명과 저작자 표시는 사진 밖에 둬요. */
function photoViewer(key, index) {
  const ids = photosOf(key), many = ids.length > 1;
  return '<div class="photo-view" id="photoView" data-index="' + index + '"><div class="kid-photos photo-roll" id="photoRoll">' + ids.map((pid, i) => { const p = photoBank[pid]; return '<figure><img src="' + H(p.file) + '" alt="' + H(p.alt) + '" width="' + p.w + '" height="' + p.h + '" draggable="false"><figcaption><b>' + H(p.label) + '</b>' + H(p.adult) + (p.kind ? ' <small>(' + H(p.kind) + ')</small>' : "") + '</figcaption>' + photoCredit(p) + '</figure>'; }).join("") + '</div>' +
    (many ? '<div class="kid-row"><button class="kid-btn" data-act="photoGo" data-id="-1" aria-label="이전 사진">◀ 이전</button><b id="photoCount" aria-live="polite">' + (index + 1) + ' / ' + ids.length + '</b><button class="kid-btn" data-act="photoGo" data-id="1" aria-label="다음 사진">다음 ▶</button></div>' : '<b id="photoCount" hidden>1 / 1</b>') +
    '<p class="muted photo-rights">' + H(photoRightsNote) + '</p></div>';
}
function initPhotoViewer(index) {
  const roll = el("photoRoll"); if (!roll) return;
  const set = i => { el("photoView").dataset.index = i; const c = el("photoCount"); if (c) c.textContent = (i + 1) + " / " + roll.children.length; };
  requestAnimationFrame(() => { roll.scrollLeft = roll.clientWidth * index; });
  roll.addEventListener("scroll", () => { const i = Math.round(roll.scrollLeft / Math.max(1, roll.clientWidth)); if (String(i) !== el("photoView").dataset.index) set(i); }, { passive: true });
}
function photoGo(delta) {
  const roll = el("photoRoll"); if (!roll) return;
  const i = Math.max(0, Math.min(roll.children.length - 1, Number(el("photoView").dataset.index) + delta));
  roll.scrollTo({ left: roll.clientWidth * i, behavior: "smooth" });
  el("photoView").dataset.index = i; const c = el("photoCount"); if (c) c.textContent = (i + 1) + " / " + roll.children.length;
}

/* ── 유모차 메모 ── */
function strollerHTML(stopId) {
  const list = (typeof strollerNotes !== "undefined" ? strollerNotes : []).filter(n => n.stops.includes(stopId));
  return list.map(n => '<section class="stroller-note"><h3>유모차 두 대 · ' + H(n.label) + '</h3><p>' + H(n.text) + '</p><details class="phrase"><summary>' + H(n.ko) + '</summary><div class="phrase-cn" lang="zh-CN">' + H(n.zh) + '</div>' + speechControls(n.zh) + btn("copy", n.zh, "중국어 복사", "lite") + '</details>' + (n.source.length ? sourceLinks(n.source.filter(s => safeUrl(s[1])), "공식 안내") : "") + '</section>').join("");
}

/* ── 밴 출발·귀가 메모(이 기기에만 저장) ── */
const vanCards = { meet3: "go", van: "go", leave3: "back", returnvan: "back" };
function vanMemo() { try { const v = JSON.parse(localStorage.getItem("shTripVan") || "{}"); return v && typeof v === "object" ? v : {}; } catch { return {}; } }
function vanHTML(stopId) {
  const kind = vanCards[stopId]; if (!kind) return "";
  const m = vanMemo()[kind] || {}, go = kind === "go";
  return '<section class="van-card" data-van="' + kind + '"><h3>' + (go ? "디즈니행 밴 · 출발" : "귀가 밴 · 돌아올 때") + '</h3><p>' + (go ? "12:45 일월광중심에서 모여 13:00에 출발하는 계획이에요. 어느 문 앞에서 탈지는 기사와 정해요." : "21:00 탑승 계획이에요. 타는 곳은 기사가 정해 줘요. 20:20쯤 정문에서 걷기 시작해요.") + '</p>' +
    '<p class="van-plate">차량번호 <b id="vanPlate">' + H(m.plate || "배차 후 확인") + '</b></p>' + (m.memo ? '<p class="van-memo" id="vanMemoText">' + H(m.memo) + '</p>' : "") +
    '<details class="edit"' + (m.plate || m.memo ? "" : " open") + '><summary>차량번호·집합 메모 적기</summary><label for="vanPlateIn">차량번호</label><input id="vanPlateIn" class="search" type="text" maxlength="20" autocomplete="off" value="' + H(m.plate || "") + '"><label for="vanMemoIn">집합 메모(예: 3번 문 앞, 기사 연락처)</label><textarea id="vanMemoIn" class="search" rows="2" maxlength="200">' + H(m.memo || "") + '</textarea><div class="btns">' + btn("vanSave", kind, "이 기기에 저장") + '</div><p class="muted">이 휴대폰에만 저장돼요. 다른 가족에게는 채팅으로 알려 주세요.</p></details>' +
    '<div class="btns">' + btn("voucher", "van", "밴 바우처 보기", "btn subbtn") + '</div></section>';
}
function vanSave(kind) {
  const all = vanMemo();
  all[kind] = { plate: el("vanPlateIn").value.trim().slice(0, 20), memo: el("vanMemoIn").value.trim().slice(0, 200) };
  let ok = true; try { localStorage.setItem("shTripVan", JSON.stringify(all)); } catch { ok = false; }
  notify(ok ? "밴 메모를 저장했어요" : "저장하지 못했어요");
  if (sheet) showSheet(sheet[0], sheet[1]);
}

/* ── ‘먹었어요’: 주문 수량과 별개인 식사 기록 ── */
/* 대표 음식 종류. 메뉴의 고정 ID는 중국어 메뉴명(주문 수량 저장과 같은 키)이에요. 밥·음료 같은 곁들임은 넣지 않아요. */
const dishKinds = {
  yang: { "经典鲜肉生煎": "성젠", "蟹粉生煎": "성젠" },
  ytDumpling: { "pork-shengjian": "성젠", "pork-shrimp-shengjian": "성젠" },
  ytPancake: { "zaliang-jianbing": "전병" },
  lamb: { "呼伦贝尔羊肉串": "양꼬치" }
};
/* 주문 메뉴가 없는 추천 카드에서 기록할 수 있는 대표 메뉴(영상·후기에서 확인된 것만) */
const signatureDishes = {
  ytDumpling: [["pork-shengjian", "돼지고기 성젠"], ["pork-shrimp-shengjian", "돼지고기·새우 성젠"]],
  ytPancake: [["zaliang-jianbing", "잡곡전병"]],
  ytGrand: [["hongshaorou", "훙사오러우"], ["mapo-tofu", "마파두부"]],
  ytFish: [["kaoyu", "카오위(생선구이)"]],
  ytAhma: [["mochi-milk-tea", "쌀모찌 밀크티"]]
};
function ateList() { try { const a = JSON.parse(localStorage.getItem("shTripAte") || "[]"); return Array.isArray(a) ? a.filter(r => r && Number.isInteger(r.day) && r.day >= 0 && r.day < 4 && typeof r.shop === "string" && typeof r.item === "string") : []; } catch { return []; } }
function ateSave(list) { try { localStorage.setItem("shTripAte", JSON.stringify(list)); return true; } catch { return false; } }
let ateDay = null;   // 식사 기록에 쓸 날짜(날짜 화면에서 열면 그날, 홈 검색에서 열면 직접 고름)
const ateItemsOf = shop => food[shop] && food[shop][3].length ? food[shop][3].map(d => [d[0], d[1]]) : (signatureDishes[shop] || []);
function ateHTML(shop) {
  const items = ateItemsOf(shop).filter((it, i, a) => a.findIndex(x => x[0] === it[0]) === i); if (!items.length) return "";   // 같은 메뉴 키는 한 줄만
  const list = ateList();
  const chips = days.map((d, i) => '<button data-act="ateDay" data-id="' + i + '" aria-pressed="' + (ateDay === i) + '">' + (i + 1) + '일차 <small>' + d.date + '</small></button>').join("");
  const rows = items.map(([id, ko]) => { const on = ateDay !== null && list.some(r => r.day === ateDay && r.shop === shop && r.item === id); const other = list.filter(r => r.shop === shop && r.item === id && r.day !== ateDay).map(r => (r.day + 1) + "일차").join(", "); return '<label class="ate-row"><input type="checkbox" data-ate="' + H(id) + '" data-shop="' + H(shop) + '"' + (on ? " checked" : "") + '><span><b>' + H(ko) + '</b>' + (other ? '<small>' + H(other) + '에 먹었어요</small>' : "") + '</span><em>먹었어요</em></label>'; }).join("");
  return '<details class="edit ate-box" id="ateBox"' + (list.some(r => r.shop === shop) ? " open" : "") + '><summary>먹었어요 기록</summary><p class="muted">주문 수량과는 따로 남기는 기록이에요. 먹은 음식 종류에 따라 다음 날 식당 추천 순서가 바뀌어요.</p><div class="ate-days" role="group" aria-label="먹은 날">' + chips + '</div>' + (ateDay === null ? '<p class="note" id="ateNeedDay">먹은 날을 먼저 골라 주세요.</p>' : "") + rows + '</details>';
}
function ateToggle(input) {
  if (ateDay === null) { input.checked = false; notify("먹은 날을 먼저 골라 주세요"); return; }
  const shop = input.dataset.shop, item = input.dataset.ate;
  let list = ateList().filter(r => !(r.day === ateDay && r.shop === shop && r.item === item));
  if (input.checked) list.push({ day: ateDay, shop, item });
  notify(ateSave(list) ? (input.checked ? (ateDay + 1) + "일차에 먹었다고 기록했어요" : "기록을 지웠어요") : "저장하지 못했어요");
}
function ateRefresh() { const box = el("ateBox"); if (!box || !sheet) return; const open = box.open, shop = sheet[1]; box.outerHTML = ateHTML(shop); const nb = el("ateBox"); if (nb) nb.open = open; }
/* 보는 날(viewDay)보다 앞선 날에, 그 식당의 대표 음식 종류를 모두 먹었으면 뒤로 보낼 이유를 돌려줘요. 아니면 "". */
function ateReason(shop, viewDay) {
  const kinds = [...new Set(Object.values(dishKinds[shop] || {}))];
  if (!kinds.length) return "";
  const before = ateList().filter(r => r.day < viewDay), reasons = [];
  for (const kind of kinds) {
    const hit = before.filter(r => dishKinds[r.shop] && dishKinds[r.shop][r.item] === kind).sort((a, b) => a.day - b.day)[0];
    if (!hit) return "";
    reasons.push((hit.day + 1) + "일차에 " + kind + "을(를) 먹었어요");
  }
  return reasons.join(" · ");
}
/* 식당 후보 묶음 안에서만 순서를 바꿔요(원래 순서 유지, 먹은 종류뿐인 식당만 뒤로). 숨기지 않아요. */
function ateOrder(shopIds, viewDay) {
  const tagged = shopIds.map((id, i) => ({ id, i, why: ateReason(id, viewDay) }));
  return tagged.sort((a, b) => (a.why ? 1 : 0) - (b.why ? 1 : 0) || a.i - b.i);
}

/* ── 출발 전 확인할 것 ── */
function precheckHTML() {
  const van = vanMemo();
  const line = (act, id, title, sub, tag) => '<button class="listing" data-act="' + act + '" data-id="' + H(id) + '"><span class="name"><strong>' + H(title) + '</strong><span class="muted">' + H(sub) + '</span></span>' + (tag ? '<span class="count">' + H(tag) + '</span>' : "") + arrow + '</button>';
  return '<span class="kicker">출국 전 · 그날 아침</span><h2>출발 전 확인할 것</h2>' +
    line("offline", "", "오프라인 준비", offlineLabel(), "") +
    line("wallet", "", "바우처", "항공권 · 호텔 · 서점 예약 · 밴 · 디즈니 입장권", files.length ? "원본 " + files.length + "개" : "원본 미등록") +
    '<h3 class="section">예약과 집합</h3>' +
    line("stop", "tower", "12.26 · 52층 서점", "12월 19일 위챗으로 예약할 계획이에요", "예약 예정") +
    line("stop", "meet3", "12.28 · 디즈니행 밴", "12:45 일월광중심 집합 · 13:00 출발 계획 · 차량번호 " + ((van.go || {}).plate || "배차 후 확인"), "예약 계획") +
    line("stop", "returnvan", "12.28 · 귀가 밴", "21:00 탑승 계획 · 차량번호 " + ((van.back || {}).plate || "배차 후 확인"), "예약 계획") +
    line("stop", "prep3", "12.28 · 실물 여권 7개", "디즈니 입장에 필요해요", "당일 확인") +
    line("stop", "parade", "12.28 · 공연과 캐릭터 만남", "회차와 운영 여부는 그날 공식 앱에서 확인해요", "당일 확인") +
    line("stop", "out", "12.29 · 공항 가는 차", "10:00 출발 제안 · 가족 원안은 10:45", "차량 미확정");
}
