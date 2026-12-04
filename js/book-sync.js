/* ═════════ v2.14 여행책 사진 67장 · 가족용 링크로 한 번 열면 자동 저장 · 여행책 사진첩 ═════════
   - 공개 배포물에는 암호 묶음(media/book/*.bin)만 있어요. 사진 원본·원본 JSON·열쇠는 저장소에 없어요.
   - 가족용 링크의 주소 끝(#book=…)에만 열쇠가 있어요. 주소 끝은 서버로 가지 않아요.
     앱이 열쇠를 이 휴대폰에 기억한 뒤 주소창에서 바로 지워요(뒤로 가기·화면 기록은 그대로).
   - 파일 이름 = SHA-256(열쇠 ‖ 사진ID) 앞 32자, 내용 = IV 12바이트 ‖ AES-256-GCM(추가 인증 데이터 = 사진ID).
   - 풀어낸 사진은 연결표의 SHA-256과 맞을 때만 기존 가족 사진 저장소(IndexedDB)에 한 장씩 넣어요.
     이미 있는 사진은 다시 받지 않고, 끊기면 저장된 사진은 그대로 두고 나머지만 다시 받아요.
   - 서비스워커 필수 목록에는 넣지 않아요(열쇠 없는 기기에는 쓸모없는 파일이에요). */
const BOOK_KEY_LS = "shTripBookKey";
const BOOK_GROUPS = [["base", "기본 39장"], ["yu", "예원 19장"], ["bd", "세부 9장"]];
const BOOK_GROUP_NAME = { base: "기본", yu: "예원", bd: "세부" };
let bookKey = null, bookSt = { busy: false, done: 0, err: "", errKind: "" }, bookLast = { f: "all", i: 0 };
function bookRows() {
  return [...famTable.map(r => ({ ...r, g: "base" })), ...famPacks["yuyuan-book-20261203"].rows.map(r => ({ ...r, g: "yu" })), ...famPacks["book-details-20261203"].rows.map(r => ({ ...r, g: "bd" }))];
}
function bookFiltered(f) { const all = bookRows(); return f === "all" || !f ? all : all.filter(r => r.g === f); }
function bookReady() { return bookRows().filter(r => famBlobs.has(r.id)).length; }
function b64uBytes(s) { const t = String(s).replace(/-/g, "+").replace(/_/g, "/"), b = atob(t + "===".slice((t.length + 3) % 4)), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
/* 1) 주소 끝의 열쇠 읽기 → 이 휴대폰에 기억 → 주소창에서 지우기 */
function bookReadKey() {
  try {
    const m = /(?:^#|&)book=([A-Za-z0-9_-]{43})(?:&|$)/.exec(location.hash);
    if (m) { b64uBytes(m[1]).length === 32 && localStorage.setItem(BOOK_KEY_LS, m[1]); history.replaceState(history.state, "", location.pathname + location.search); }
    const k = localStorage.getItem(BOOK_KEY_LS); if (k && b64uBytes(k).length === 32) bookKey = k;
  } catch { /* 저장소를 못 쓰는 창(사생활 보호 모드)에서는 열쇠 없이 계속해요 */ }
}
bookReadKey();
/* 앱이 이미 열려 있을 때 가족용 링크를 다시 눌러도(주소 끝만 바뀜) 열쇠를 읽어요 */
window.addEventListener("hashchange", () => { const had = bookKey; bookReadKey(); if (bookKey && bookKey !== had) { bookSt.err = ""; if (typeof render === "function" && !el("modal").open) render(); bookSync(); } });
async function bookName(raw, id) { const id8 = new TextEncoder().encode(id), u = new Uint8Array(raw.length + id8.length); u.set(raw); u.set(id8, raw.length); return [...new Uint8Array(await crypto.subtle.digest("SHA-256", u))].map(x => x.toString(16).padStart(2, "0")).join("").slice(0, 32); }
function bookStatusText() {
  const n = bookReady(), all = bookRows().length;
  if (bookSt.err) return bookSt.err;
  if (n >= all) return all + "장 오프라인 저장 완료";
  if (bookSt.busy) return "여행책 사진 준비 중 · " + n + "/" + all;
  return bookKey ? "여행책 사진 " + n + "/" + all + "장 저장됨" : (n ? "이 휴대폰에 저장한 여행책 사진 " + n + "/" + all + "장" : "가족용 링크로 앱을 한 번 열면 여행책 사진이 저절로 저장돼요.");
}
function bookStatusHTML(where) {
  const n = bookReady(), all = bookRows().length, retry = bookSt.err && bookKey;
  return '<p class="book-sync' + (n >= all ? " book-done" : bookSt.err ? " book-err" : "") + '" data-book-status="' + where + '" role="status" aria-live="polite"><span class="book-sync-t">' + H(bookStatusText()) + '</span>' +
    '<button class="lite book-retry" data-act="bookRetry" data-id=""' + (retry ? "" : " hidden") + '>다시 받기</button></p>';
}
function bookPaint() {
  const n = bookReady(), all = bookRows().length;
  document.querySelectorAll("[data-book-status]").forEach(p => {
    p.querySelector(".book-sync-t").textContent = bookStatusText();
    p.classList.toggle("book-done", n >= all); p.classList.toggle("book-err", !!bookSt.err);
    p.querySelector(".book-retry").hidden = !(bookSt.err && bookKey);
    if (p.dataset.bookStatus === "home") p.hidden = !bookKey || (n >= all && !bookSt.justDone);
  });
  document.querySelectorAll("[data-book-count]").forEach(b => { const g = b.dataset.bookCount; b.textContent = g === "all" ? n + "/" + all : bookFiltered(g).filter(r => famBlobs.has(r.id)).length + "/" + bookFiltered(g).length; });
}
/* 사진첩·보기 화면이 열려 있으면 준비된 사진을 그 자리에서 바로 보여 줘요 */
function bookFill(id) {
  document.querySelectorAll('[data-book-slot="' + CSS.escape(id) + '"]').forEach(s => {
    const r = bookRows().find(x => x.id === id); if (!r || s.querySelector("img")) return;
    s.classList.remove("book-wait"); s.innerHTML = '<img src="' + famUrl(id) + '" alt="' + H(r.caption) + '" width="' + r.width + '" height="' + r.height + '" draggable="false"' + (s.dataset.lazy ? ' loading="lazy"' : "") + '>';
  });
}
async function bookSync() {
  if (!bookKey || bookSt.busy || !window.crypto || !crypto.subtle) return;
  const want = bookRows().filter(r => !famBlobs.has(r.id)); if (!want.length) { bookPaint(); return; }
  bookSt = { busy: true, done: 0, err: "", errKind: "" }; bookPaint();
  try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch {}
  const raw = b64uBytes(bookKey); let key, db;
  try { key = await crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["decrypt"]); db = await famOpen(); }
  catch { bookSt = { busy: false, err: "이 휴대폰에서 사진 저장소를 열 수 없어요. 저장 공간을 확인한 뒤 다시 받아 주세요.", errKind: "store" }; bookPaint(); return; }
  for (const r of want) {
    if (famBlobs.has(r.id)) continue;
    let res;
    try { res = await fetch("media/book/" + await bookName(raw, r.id) + ".bin", { cache: "no-store" }); }
    catch { bookSt = { busy: false, err: "인터넷 연결이 끊겨 여행책 사진을 다 받지 못했어요(" + bookReady() + "/" + bookRows().length + "장 저장됨). 연결되면 다시 받기를 눌러 주세요.", errKind: "net" }; break; }
    if (!res.ok) { bookSt = res.status === 404 ? { busy: false, err: "가족용 링크의 열쇠가 사진과 맞지 않아요. 가족에게 받은 링크로 다시 열어 주세요.", errKind: "key" } : { busy: false, err: "사진 파일을 받지 못했어요(" + res.status + "). 잠시 뒤 다시 받기를 눌러 주세요.", errKind: "http" }; break; }
    let blob;
    try {
      const buf = new Uint8Array(await res.arrayBuffer());
      const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: buf.slice(0, 12), additionalData: new TextEncoder().encode(r.id) }, key, buf.slice(12));
      blob = new Blob([plain], { type: "image/webp" });
    } catch (e) {
      bookSt = e && e.name === "OperationError" ? { busy: false, err: "가족용 링크의 열쇠가 사진과 맞지 않아요. 가족에게 받은 링크로 다시 열어 주세요.", errKind: "key" } : { busy: false, err: "인터넷 연결이 끊겨 여행책 사진을 다 받지 못했어요(" + bookReady() + "/" + bookRows().length + "장 저장됨). 연결되면 다시 받기를 눌러 주세요.", errKind: "net" };
      break;
    }
    if (await sha256Hex(blob) !== r.sha256) { bookSt = { busy: false, err: "사진 ‘" + r.id + "’이 원본과 달라요. 다시 받아 주세요.", errKind: "hash" }; break; }
    try { await new Promise((ok, no) => { const tx = db.transaction("photos", "readwrite"); tx.objectStore("photos").put(blob, r.id); tx.oncomplete = ok; tx.onerror = () => no(tx.error); tx.onabort = () => no(tx.error); }); }
    catch (e) { bookSt = { busy: false, err: (e && e.name === "QuotaExceededError" ? "휴대폰 저장 공간이 부족해요" : "사진을 저장하지 못했어요") + "(" + bookReady() + "/" + bookRows().length + "장 저장됨). 공간을 비운 뒤 다시 받기를 눌러 주세요.", errKind: "quota" }; break; }
    famBlobs.set(r.id, blob); bookSt.done++; bookFill(r.id); bookPaint();
  }
  try { db.close(); } catch {}
  const complete = bookReady() >= bookRows().length;
  if (bookSt.busy) bookSt.busy = false;
  if (complete) { bookSt.err = ""; bookSt.justDone = true; }
  bookPaint();
  if (bookSt.done && typeof render === "function" && el("nav") && el("nav").children.length) {
    /* 홈 대표사진(서점 창가·퍼레이드·예원 식당 등)과 상세 사진을 새 사진으로 다시 그려요. 보던 자리는 그대로예요. */
    if (!el("modal").open) { const y = window.scrollY; render(); window.scrollTo(0, y); } else bookRerenderLater = true;
  }
}
let bookRerenderLater = false;
document.getElementById("modal") && document.getElementById("modal").addEventListener("close", () => { if (bookRerenderLater && !el("modal").open) { bookRerenderLater = false; const y = window.scrollY; render(); window.scrollTo(0, y); } });
window.addEventListener("online", () => { if (bookSt.err && bookSt.errKind === "net") bookSync(); });
famLoad().then(() => bookSync());

/* ── 여행책 사진첩(2열) · 크게 보기(자르지 않음 · 확대 · 이전/다음 · 40 / 67) ── */
function bookAlbumHTML(f) {
  f = BOOK_GROUP_NAME[f] ? f : "all";
  const rows = bookFiltered(f), seg = [["all", "전체 67장"], ...BOOK_GROUPS];
  return bookStatusHTML("album") +
    '<div class="seg book-seg" role="group" aria-label="사진 묶음 고르기">' + seg.map(([k, t]) => '<button data-act="bookFilter" data-id="' + k + '" aria-pressed="' + (k === f) + '">' + H(t) + '</button>').join("") + '</div>' +
    '<ul class="book-grid" id="bookGrid" aria-label="여행책 사진 ' + rows.length + '장">' + rows.map((r, i) => {
      const have = famBlobs.has(r.id);
      return '<li><button class="book-tile" data-act="bookView" data-id="' + f + '#' + i + '" data-book-i="' + i + '" aria-label="' + (i + 1) + '번째 사진 크게 보기 · ' + H(r.caption) + (have ? "" : " · 아직 준비 중") + '">' +
        '<span class="book-ph' + (have ? "" : " book-wait") + '" data-book-slot="' + H(r.id) + '" data-lazy="1" style="aspect-ratio:' + r.width + '/' + r.height + '">' + (have ? '<img src="' + famUrl(r.id) + '" alt="' + H(r.caption) + '" width="' + r.width + '" height="' + r.height + '" loading="lazy" draggable="false">' : "") + '</span>' +
        '<span class="book-cap"><small>' + H(BOOK_GROUP_NAME[r.g]) + ' ' + (i + 1) + '</small> ' + H(r.caption) + '</span></button></li>';
    }).join("") + '</ul>' +
    '<p class="muted">가족이 가져온 한국어 여행책 사진이에요. 사진은 이 휴대폰 안에만 저장되고, 인터넷이 없어도 열려요.</p>';
}
function bookTargetLinks(r) {
  const out = [];
  for (const t of r.targets || []) {
    const [k, v] = t.split(":"); if (!v) continue;
    if (k === "stop" && byId[v]) out.push(btn("stop", v, byId[v].name + " 보기", "lite"));
    else if ((k === "near" || k === "shop" || k === "food") && typeof nearbyPlaces !== "undefined" && nearbyPlaces[v]) out.push(btn("near", v, nearbyPlaces[v][0] + " 보기", "lite"));
  }
  return out.length ? '<p class="book-links">' + out.slice(0, 3).join("") + '</p>' : "";
}
function bookViewHTML(id) {
  const [f0, idx] = String(id).split("#"), f = BOOK_GROUP_NAME[f0] ? f0 : "all", rows = bookFiltered(f), index = Math.max(0, Math.min(rows.length - 1, Number(idx) || 0));
  return '<div class="photo-view book-view" id="photoView" data-index="' + index + '" data-book-f="' + f + '"><div class="kid-photos photo-roll" id="photoRoll">' + rows.map(r => {
    const have = famBlobs.has(r.id), note = r.kindNote || (/^b1[23]-/.test(r.id) ? "음식 종류를 알아보는 책 사진이에요. 이 가게에서 받은 음식 사진이 아니에요." : "");
    return '<figure data-fam-id="' + H(r.id) + '"><div class="book-zoom" data-zoom="1"><span class="book-ph' + (have ? "" : " book-wait") + '" data-book-slot="' + H(r.id) + '">' + (have ? '<img src="' + famUrl(r.id) + '" alt="' + H(r.caption) + '" width="' + r.width + '" height="' + r.height + '" draggable="false">' : '<b>아직 준비 중이에요</b>') + '</span></div>' +
      '<figcaption><b>' + H(r.caption) + '</b>' + (r.where ? ' <small>' + H(r.where) + '</small>' : "") + (note ? '<small class="fam-note"> ' + H(note) + '</small>' : "") + '</figcaption>' + bookTargetLinks(r) + '</figure>';
  }).join("") + '</div>' +
    '<div class="kid-row book-nav"><button class="kid-btn" data-act="photoGo" data-id="-1" aria-label="이전 사진">◀ 이전</button><b id="photoCount" aria-live="polite">' + (index + 1) + ' / ' + rows.length + '</b><button class="kid-btn" data-act="photoGo" data-id="1" aria-label="다음 사진">다음 ▶</button></div>' +
    '<div class="book-zoombar"><button class="lite" data-act="bookZoom" data-id="-1" aria-label="축소">－ 축소</button><button class="lite" data-act="bookZoom" data-id="0" aria-label="원래 크기">맞춤</button><button class="lite" data-act="bookZoom" data-id="1" aria-label="확대">＋ 확대</button></div>' +
    '<p class="muted">두 손가락으로 벌리거나 사진을 두 번 누르면 크게 볼 수 있어요.</p></div>';
}
function bookCur() { const v = el("photoView"), roll = el("photoRoll"); return v && roll ? roll.children[Number(v.dataset.index) || 0] : null; }
function bookSetZoom(z, box) {
  box = box || (bookCur() && bookCur().querySelector(".book-zoom")); if (!box) return;
  z = Math.max(1, Math.min(4, Math.round(z * 100) / 100)); const old = Number(box.dataset.zoom) || 1;
  const cx = (box.scrollLeft + box.clientWidth / 2) / Math.max(1, box.scrollWidth), cy = (box.scrollTop + box.clientHeight / 2) / Math.max(1, box.scrollHeight);
  box.dataset.zoom = z; box.classList.toggle("zoomed", z > 1); const ph = box.querySelector(".book-ph"); if (ph) ph.style.width = (z * 100) + "%";
  if (z !== old) { box.scrollLeft = cx * box.scrollWidth - box.clientWidth / 2; box.scrollTop = cy * box.scrollHeight - box.clientHeight / 2; }
}
function initBookViewer(index) {
  initPhotoViewer(index);
  const roll = el("photoRoll"); if (!roll) return;
  const f = el("photoView").dataset.bookF;
  roll.addEventListener("scroll", () => { bookLast = { f, i: Number(el("photoView").dataset.index) || 0 }; roll.querySelectorAll(".book-zoom.zoomed").forEach(b => { if (b.parentElement !== bookCur()) bookSetZoom(1, b); }); }, { passive: true });
  roll.querySelectorAll(".book-zoom").forEach(box => {
    const pts = new Map(); let d0 = 0, z0 = 1, lastTap = 0;
    const dist = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    box.addEventListener("pointerdown", e => { pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 2) { d0 = dist(); z0 = Number(box.dataset.zoom) || 1; } });
    box.addEventListener("pointermove", e => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 2 && d0 > 0) { e.preventDefault(); bookSetZoom(z0 * dist() / d0, box); } });
    const up = e => { pts.delete(e.pointerId); if (pts.size < 2) d0 = 0; };
    box.addEventListener("pointerup", e => { up(e); const now = Date.now(); if (now - lastTap < 320) { bookSetZoom((Number(box.dataset.zoom) || 1) > 1 ? 1 : 2.5, box); lastTap = 0; } else lastTap = now; });
    box.addEventListener("pointercancel", up);
  });
}
/* 장소식당 탭 위쪽 · 설정 · 홈 상태 줄 */
function bookEntryHTML() { return '<button class="book-entry" data-act="bookAlbum" data-id="all"><span>여행책 사진 67장</span> <small data-book-count="all">' + bookReady() + '/' + bookRows().length + '</small></button>'; }
function famSettingsHTMLv214() {
  const count = g => bookFiltered(g).filter(r => famBlobs.has(r.id)).length;
  return '<section class="set-sec" id="setFam" tabindex="-1" aria-labelledby="setFamH"><h2 id="setFamH">여행책 사진첩</h2>' + bookStatusHTML("settings") +
    '<ul class="fam-packs" id="famPacks">' + BOOK_GROUPS.map(([g, t]) => '<li>' + H(t) + ' <b data-book-count="' + g + '">' + count(g) + ' / ' + bookFiltered(g).length + '</b></li>').join("") + '</ul>' +
    '<div class="btns"><button class="btn" id="bookAlbumBtn" data-act="bookAlbum" data-id="all">여행책 사진첩 열기</button></div>' +
    '<details class="book-aux"><summary>보조 기능 · 사진 파일(JSON)로 넣기</summary><p id="famCount" class="muted">' + (famBlobs.size ? "이 휴대폰에 저장한 가족 책 사진 " + famBlobs.size + "장" : FAM_NONE) + '</p><div class="btns"><button class="btn lite" id="famImportBtn" data-act="famImport" data-id=""' + (famBusy ? " disabled" : "") + '>사진 파일 고르기</button></div><p class="note" id="famStatus"' + (famStatus ? "" : " hidden") + '>' + H(famStatus) + '</p><p class="muted">가족용 링크로 열었다면 필요 없어요. 링크 없이 사진 파일을 받은 경우에만 써요. 같은 사진은 다시 넣어도 장수가 늘지 않아요.</p></details></section>' +
    helpHTML() + disneyFileSettingsHTML();
}
famSettingsHTML = famSettingsHTMLv214;
const nbMapLineHTMLv213 = nbMapLineHTML;
nbMapLineHTML = function (d) { const h = nbMapLineHTML_book(); return nbMapLineHTMLv213(d) + h; };
function nbMapLineHTML_book() { if (!bookKey) return ""; const done = bookReady() >= bookRows().length; return (done && !bookSt.justDone) ? "" : bookStatusHTML("home"); }
const bookSheetForPrev = v29SheetFor;
v29SheetFor = function (type, id) {
  if (type === "bookAlbum") { setTimeout(() => bookAlbumAfter(id), 0); return ["여행책 사진첩", bookAlbumHTML(id)]; }
  if (type === "bookView") { const f = String(id).split("#")[0], n = bookFiltered(BOOK_GROUP_NAME[f] ? f : "all").length; setTimeout(() => initBookViewer(Number(String(id).split("#")[1]) || 0), 0); return ["여행책 사진 " + n + "장", bookViewHTML(id)]; }
  return bookSheetForPrev(type, id);
};
function bookAlbumAfter(f) {
  /* 크게 보기에서 돌아오면 마지막으로 본 사진 자리로 돌아와요 */
  if (!sheet || sheet[0] !== "bookAlbum") return;
  if (bookLast.f === (BOOK_GROUP_NAME[f] ? f : "all") && bookLast.i) { const t = document.querySelector('#bookGrid [data-book-i="' + bookLast.i + '"]'); if (t) { t.scrollIntoView({ block: "center" }); try { t.focus({ preventScroll: true }); } catch {} } }
}
const bookActPrev = v29Act;
v29Act = function (a, id, t) {
  if (a === "bookAlbum") { if (!el("modal").open) saveQuery(); openSheet("bookAlbum", id || "all", !el("modal").open || (sheet && sheet[0] !== "bookAlbum"), t); return true; }
  if (a === "bookFilter") { bookLast = { f: id, i: 0 }; openSheet("bookAlbum", id, false); return true; }
  if (a === "bookView") { bookLast = { f: String(id).split("#")[0], i: Number(String(id).split("#")[1]) || 0 }; openSheet("bookView", id, true, t); return true; }
  if (a === "bookZoom") { const box = bookCur() && bookCur().querySelector(".book-zoom"); if (box) bookSetZoom(Number(id) === 0 ? 1 : (Number(box.dataset.zoom) || 1) * (Number(id) > 0 ? 1.6 : 1 / 1.6), box); return true; }
  if (a === "bookRetry") { bookSt.err = ""; bookSync(); return true; }
  return bookActPrev(a, id, t);
};
