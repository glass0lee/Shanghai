/* 아이용 장소 화면: 사진 넘기기 · 한국어 이야기 듣기 · 눌러서 색칠하기(20색+지우개) · 세 언어 따라쓰기
   사진·음성·놀이는 따로 판정해요. 사진만 있는 곳은 사진과 ‘어른용 안내 보기’를 보여줘요. */
const kidColors = [
  ["#e4572e", "빨강"], ["#f0703a", "주홍"], ["#f39a1e", "주황"], ["#f7c59f", "살구"], ["#f6d743", "노랑"],
  ["#a8d05a", "연두"], ["#4f9d69", "초록"], ["#1f8a8a", "청록"], ["#7fd6c2", "민트"], ["#8ecdf0", "하늘"],
  ["#3d7ea6", "파랑"], ["#27408b", "남색"], ["#8e5fa8", "보라"], ["#c7a6e0", "연보라"], ["#f4a6c6", "분홍"],
  ["#d6457f", "진분홍"], ["#8a5a3c", "갈색"], ["#c9a55a", "황토"], ["#9aa0a6", "회색"], ["#1b1b1b", "검정"]
];
const KID_ERASER = "eraser";
const traceLangs = [["ko", "한글"], ["en", "영어"], ["zh", "중국어"]];
/* 같은 상세를 보는 동안 유지하는 상태(언어를 바꿔도 사진·색칠·획이 남아요) */
let kidColor = kidColors[0][0], kidPhoto = 0, kidLang = "ko", kidStrokes = {}, kidBase = null, kidPlayMode = "";
/* 도안마다 칠한 그림(이 탭을 쓰는 동안 유지). 다른 도안의 색은 옮겨 가지 않아요. */
const kidFilledBy = {}; let kidDrawToken = 0;
const kidBoardKey = id => (placeMedia[id] && placeMedia[id].coloring) ? (colorFor[id] || id) : colorFor[id] || null;
const kidBoard = id => { const k = kidBoardKey(id); return k ? colorBoards[k] : null; };
/* 아이가 소리 내 읽기 좋은 장소 소개 */
const kidIntro = {
  gov: "이곳은 대한민국 임시정부가 상하이에서 활동하던 청사예요. 독립운동가들이 이곳에 모여 우리나라의 독립을 준비했어요."
};

/* 자료 종류(photo · audio · coloring)와 상태에 맞는 임시 표시 */
function kidBadge(kind, status) {
  if (status === "final" || !status) return "";
  const text = ({
    photo: "임시 테스트 그림 · 실제 사진 준비 중",
    audio: "샘플 음성(기계 합성) · 정식 녹음 준비 중",
    coloring: "테스트 색칠 도안 · 정식 도안 준비 중"
  })[kind];
  return text ? '<span class="kid-badge" data-kind="' + kind + '">' + text + '</span>' : "";
}
const kidWords = m => m.words || (m.word ? { ko: m.word } : null);
const hasKidStuff = id => !!(placeMedia[id] || colorFor[id] || (typeof placePhotos !== "undefined" && placePhotos[id]));

/* 사진 상자는 높이를 고정해 가로·세로 사진이 섞여도 빈 칸이 생기지 않아요(사진 전체가 보여요).
   지금 보는 사진의 설명 바로 아래에 ‘이전 · 2 / 3 · 다음’, 긴 출처는 그 뒤 ‘사진 출처’에 접어 둬요. */
let kidPhotoIds = [];
function kidPhotosHTML(id) {
  const ids = (typeof placePhotos !== "undefined" && placePhotos[id]) || [];
  kidPhotoIds = ids;
  if (!ids.length) return "";
  const many = ids.length > 1, cur = Math.max(0, Math.min(ids.length - 1, kidPhoto)), p0 = photoBank[ids[cur]] || photoBank[ids[0]];
  return '<section class="kid-card kid-photocard" aria-label="사진"><div class="kid-photos" id="kidPhotos" tabindex="0" aria-label="사진 ' + ids.length + '장. 옆으로 넘겨 볼 수 있어요">' + ids.map((pid, i) => { const p = photoBank[pid]; return '<figure><img src="' + H(p.file) + '" alt="' + H(p.alt) + '" width="' + p.w + '" height="' + p.h + '" draggable="false"' + (i ? ' loading="lazy"' : "") + '></figure>'; }).join("") + '</div>' +
    '<p class="kid-cap" id="kidCap" aria-live="polite"><b>' + H(p0.label) + '</b><span>' + H(p0.child || p0.adult) + '</span></p>' +
    (many ? '<div class="kid-row kid-photonav"><button class="kid-btn kid-nav" data-act="kidPhoto" data-id="-1" aria-label="이전 사진">◀ 이전</button><b id="kidPhotoCount" aria-live="polite">' + (cur + 1) + ' / ' + ids.length + '</b><button class="kid-btn kid-nav kid-next" data-act="kidPhoto" data-id="1" aria-label="다음 사진">다음 ▶</button></div>' : '<b id="kidPhotoCount" hidden>1 / 1</b>') +
    '<details class="kid-credit"><summary>사진 출처</summary><div id="kidCredit">' + photoCredit(p0) + '</div></details></section>';
}
function kidShowPhoto(i) {
  const n = kidPhotoIds.length; if (!n) return;
  kidPhoto = Math.max(0, Math.min(n - 1, i));
  const p = photoBank[kidPhotoIds[kidPhoto]], cap = el("kidCap"), cr = el("kidCredit"), c = el("kidPhotoCount");
  if (cap) cap.innerHTML = '<b>' + H(p.label) + '</b><span>' + H(p.child || p.adult) + '</span>';
  if (cr) cr.innerHTML = photoCredit(p);
  if (c) c.textContent = (kidPhoto + 1) + " / " + n;
  const prev = document.querySelector('#body [data-act="kidPhoto"][data-id="-1"]'), next = document.querySelector('#body [data-act="kidPhoto"][data-id="1"]');
  if (prev) prev.setAttribute("aria-disabled", String(kidPhoto === 0)); if (next) next.setAttribute("aria-disabled", String(kidPhoto === n - 1));
}

function kidSheet(id) {
  const x = byId[id], m = placeMedia[id], photos = kidPhotosHTML(id);
  const adultBtn = '<div class="btns">' + btn("adult", id, "어른용 안내 보기", m ? "btn subbtn" : "btn") + '</div>';
  if (!m) {
    const intro = '<p class="kid-lede">' + H(kidIntro[id] || x.desc) + '</p>';
    const art = kidArtHTML(id);
    /* 색칠 도안만 있는 곳(나룻배·순찰차·성·비행기)도 사진 바로 아래 ‘○○ 색칠하기’로 그 자리에서 칠해요 */
    return '<div class="kid"><h2 class="kid-title">' + H(shortName[id] || x.name) + '</h2>' + photos + kidColorHTML(id, null) + art + intro + adultBtn + '</div>';
  }
  let html = '<div class="kid"><h2 class="kid-title">' + H(m.title || x.name) + '</h2>' + photos;
  if (m.audio) {
    /* 사진 바로 아래에 큰 ‘이야기 듣기’. 샘플 음성 표시는 듣기 전에 보이고, 긴 이야기 글은 필요할 때 펼쳐요. */
    html += '<section class="kid-card kid-listen" aria-label="이야기 듣기"><audio id="kidAudio" preload="auto" src="' + H(m.audio.src) + '"></audio><div class="kid-row kid-listenrow"><button class="kid-btn kid-main" data-act="kidPlay" data-id="" id="kidPlayBtn" aria-pressed="false">▶ 이야기 듣기</button><button class="kid-btn kid-again" data-act="kidReplay" data-id="">다시 듣기</button></div>' + kidBadge("audio", m.audio.status) + '<p class="kid-status" id="kidAudioStatus" role="status"></p><details class="kid-script"><summary>이야기 글 보기</summary><p class="kid-story">' + H(m.audio.text) + '</p></details></section>';
  }
  html += kidColorHTML(id, kidWords(m));
  const words = kidWords(m);
  if (words) {
    const langs = traceLangs.filter(([k]) => words[k]);
    html += '<section class="kid-card kid-playbox" id="kidPlayTrace" aria-label="따라쓰기"' + (kidPlayMode === "trace" ? "" : " hidden") + '><h3>따라 쓰기</h3><p class="kid-story">손가락으로 글자를 따라 써 보세요.</p>' +
      (langs.length > 1 ? '<div class="kid-langs" role="group" aria-label="따라 쓸 글자">' + langs.map(([k, n]) => '<button data-act="kidLang" data-id="' + k + '" aria-pressed="' + (k === kidLang) + '" lang="' + (k === "zh" ? "zh-CN" : k) + '">' + n + ' · ' + H(words[k]) + '</button>').join("") + '</div>' : "") +
      '<canvas id="kidTrace" class="kid-canvas kid-trace" width="800" height="440" role="img" aria-label="따라쓰기 판"></canvas><div class="kid-row"><button class="kid-btn" data-act="kidResetTrace" data-id="">지우고 다시 쓰기</button></div></section>';
  }
  return html + kidArtHTML(id) + adultBtn + '</div>';
}
/* 색칠판(같은 그림·20색·지우개·처음부터·칠할 곳 버튼). 따라쓰기 단어가 있으면 놀이 고르기에 함께 나와요. */
function kidColorHTML(id, words) {
  const b = kidBoard(id); if (!b) return "";
  const key = kidBoardKey(id), size = b.size || [800, 600];
  let html = "";
    html += '<div class="kid-plays" role="group" aria-label="놀이 고르기"><button class="kid-btn kid-play" data-act="kidPlayMode" data-id="color" aria-pressed="' + (kidPlayMode === "color") + '" aria-controls="kidPlayColor">🖍 ' + H(key === "maglev" ? "색칠하기" : b.label) + '</button>' + (words ? '<button class="kid-btn kid-play" data-act="kidPlayMode" data-id="trace" aria-pressed="' + (kidPlayMode === "trace") + '" aria-controls="kidPlayTrace">✏ 따라쓰기</button>' : "") + '</div>';
    html += '<section class="kid-card kid-playbox" id="kidPlayColor" aria-label="색칠하기"' + (kidPlayMode === "color" ? "" : " hidden") + '><h3>' + H(key === "maglev" ? "색칠하기" : b.label) + '</h3>' + kidBadge("coloring", b.status) + '<p class="kid-story">' + H(b.hint || "색을 고르고 그림을 눌러 보세요.") + '</p><canvas id="kidColoring" class="kid-canvas" width="' + size[0] + '" height="' + size[1] + '" data-src="' + H(b.src) + '" data-board="' + H(key) + '" role="img" aria-label="색칠 도안. 아래의 색과 칠할 곳 버튼으로도 칠할 수 있어요"></canvas>' +
      '<p class="kid-picked" id="kidPicked" aria-live="polite">고른 색: ' + H((kidColors.find(c => c[0] === kidColor) || ["", "지우개"])[1]) + '</p>' +
      '<div class="kid-palette" role="group" aria-label="색 고르기">' + kidColors.map(([c, n]) => '<button data-act="kidColor" data-id="' + c + '" aria-label="' + n + '" title="' + n + '" aria-pressed="' + (c === kidColor) + '"><i style="background:' + c + '"></i><span>' + n + '</span></button>').join("") + '</div>' +
      '<div class="kid-row"><button class="kid-btn kid-eraser" data-act="kidColor" data-id="' + KID_ERASER + '" aria-pressed="' + (kidColor === KID_ERASER) + '">지우개</button><button class="kid-btn" data-act="kidResetColoring" data-id="">처음부터 다시 칠하기</button></div>' +
      (b.regions && b.regions.length ? '<div class="kid-regions" role="group" aria-label="칠할 곳 고르기">' + b.regions.map((r, i) => '<button class="kid-region" data-act="kidFill" data-id="' + i + '">' + H(r.name) + '</button>').join("") + '</div>' : "") + '<p class="kid-status" id="kidFillStatus" role="status"></p></section>';  return html;
  return html;
}
/* 놀이를 고르면 같은 카드에서 그 판만 크게 펼쳐요. 다른 놀이로 옮겨도 사진·색칠·획은 그대로 남아요. */
function kidSetPlay(which) {
  kidPlayMode = kidPlayMode === which ? "" : which;
  el("body").querySelectorAll('[data-act="kidPlayMode"]').forEach(b => b.setAttribute("aria-pressed", String(b.dataset.id === kidPlayMode)));
  [["color", "kidPlayColor"], ["trace", "kidPlayTrace"]].forEach(([k, id]) => { const s = el(id); if (s) s.hidden = kidPlayMode !== k; });
  if (kidPlayMode === "trace") drawTraceGuide();
  const open = el(kidPlayMode === "color" ? "kidPlayColor" : kidPlayMode === "trace" ? "kidPlayTrace" : "");
  if (open) open.scrollIntoView({ block: "nearest" });
}
/* 받침에 맞는 조사: 옆 창문을 / 앞 유리를, 남색으로 / 하늘로 */
function josa(word, withFinal, noFinal, rieulAsNoFinal) {
  const c = String(word).charCodeAt(String(word).length - 1);
  if (c < 0xac00 || c > 0xd7a3) return word + noFinal;
  const jong = (c - 0xac00) % 28;
  return word + (jong === 0 || (rieulAsNoFinal && jong === 8) ? noFinal : withFinal);
}

function stopKidAudio() { const a = el("kidAudio"); if (a) { try { a.pause(); } catch {} } }

function kidAudioUI() {
  const a = el("kidAudio"), b = el("kidPlayBtn"), s = el("kidAudioStatus");
  if (!a || !b) return;
  const playing = !a.paused && !a.ended;
  b.textContent = playing ? "⏸ 멈추기" : "▶ 이야기 듣기";
  b.setAttribute("aria-pressed", String(playing));
  if (a.error) s.textContent = "음성 파일을 열지 못했어요. 오프라인 준비 상태를 확인해 주세요.";
  else if (a.ended) s.textContent = "끝까지 들었어요.";
  else if (playing) s.textContent = "듣는 중…";
  else if (a.currentTime > 0) s.textContent = "잠시 멈췄어요.";
  else s.textContent = "";
}

function kidPlay(restart) {
  const a = el("kidAudio"); if (!a) return;
  if (restart) { a.currentTime = 0; a.play().catch(kidAudioUI); return; }
  if (a.paused || a.ended) { if (a.ended) a.currentTime = 0; a.play().catch(kidAudioUI); } else a.pause();
}

function kidGoPhoto(delta) {
  const box = el("kidPhotos"); if (!box) return;
  kidShowPhoto(kidPhoto + delta);
  box.scrollTo({ left: box.clientWidth * kidPhoto, behavior: "smooth" });
}

function kidPickColor(id) {
  kidColor = id;
  el("body").querySelectorAll('[data-act="kidColor"]').forEach(b => b.setAttribute("aria-pressed", String(b.dataset.id === id)));
  const p = el("kidPicked"); if (p) p.textContent = "고른 색: " + (id === KID_ERASER ? "지우개" : (kidColors.find(c => c[0] === id) || ["", ""])[1]);
}

function drawColoring() {
  const c = el("kidColoring"); if (!c) return;
  const ctx = c.getContext("2d", { willReadFrequently: true }), img = new Image();
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
  c.dataset.ready = "0"; kidBase = null;
  const key = c.dataset.board || "", token = ++kidDrawToken;
  img.onload = () => {
    if (token !== kidDrawToken || !c.isConnected) return;   // 그사이 다른 카드를 열었으면 늦게 온 그림은 버려요
    const r = Math.min(c.width / img.width, c.height / img.height), w = img.width * r, h = img.height * r;
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, (c.width - w) / 2, (c.height - h) / 2, w, h);
    try { kidBase = ctx.getImageData(0, 0, c.width, c.height); } catch { kidBase = null; }   // 원본 도안(윤곽·영역 판정용)
    /* 그림 크게 보기·어른용 안내에 다녀와도 칠한 색이 남아요 */
    const done = kidFilledBy[key];
    if (kidBase && done && done.width === c.width && done.height === c.height) { ctx.putImageData(done, 0, 0); c.dataset.restored = "1"; }
    c.dataset.ready = "1";
  };
  img.onerror = () => { ctx.fillStyle = "#596860"; ctx.font = "32px sans-serif"; ctx.textAlign = "center"; ctx.fillText("도안을 열지 못했어요", c.width / 2, c.height / 2); };
  img.src = c.dataset.src;
}

/* 누른 자리가 속한 영역을 '원본 도안'에서 찾아 칠해요. 그래서 검정·남색으로 칠한 곳도 다시 칠할 수 있고,
   지우개는 그 영역만 원래 도안으로 되돌려요. 윤곽선과 다른 영역은 건드리지 않아요. */
function floodFill(c, px, py, color) {
  if (!kidBase) return false;
  const ctx = c.getContext("2d", { willReadFrequently: true }), w = c.width, h = c.height, b = kidBase.data;
  const light = i => b[i] + b[i + 1] + b[i + 2] > 380;
  const at = (x, y) => (y * w + x) * 4;
  if (!light(at(px, py))) return false;
  const image = ctx.getImageData(0, 0, w, h), d = image.data;
  const erase = color === KID_ERASER;
  const fr = erase ? 0 : parseInt(color.slice(1, 3), 16), fg = erase ? 0 : parseInt(color.slice(3, 5), 16), fb = erase ? 0 : parseInt(color.slice(5, 7), 16);
  const seen = new Uint8Array(w * h), stack = [px, py];
  let changed = false;
  while (stack.length) {
    const y = stack.pop(), x0 = stack.pop();
    let x = x0;
    while (x >= 0 && !seen[y * w + x] && light(at(x, y))) x--;
    x++;
    let up = false, down = false;
    for (; x < w && !seen[y * w + x] && light(at(x, y)); x++) {
      const i = at(x, y), r = erase ? b[i] : fr, g = erase ? b[i + 1] : fg, bl = erase ? b[i + 2] : fb;
      if (d[i] !== r || d[i + 1] !== g || d[i + 2] !== bl) changed = true;
      d[i] = r; d[i + 1] = g; d[i + 2] = bl; d[i + 3] = 255; seen[y * w + x] = 1;
      if (y > 0) { const ok = !seen[(y - 1) * w + x] && light(at(x, y - 1)); if (ok && !up) stack.push(x, y - 1); up = ok; }
      if (y < h - 1) { const ok = !seen[(y + 1) * w + x] && light(at(x, y + 1)); if (ok && !down) stack.push(x, y + 1); down = ok; }
    }
  }
  ctx.putImageData(image, 0, 0);
  if (changed) kidFilledBy[c.dataset.board || ""] = image;
  return changed;
}

/* 이름으로 고른 영역을 지금 고른 색으로 칠해요(키보드·화면 낭독용) */
function kidFillRegion(index) {
  const c = el("kidColoring"), b = sheet && kidBoard(sheet[1]);
  const r = b && b.regions && b.regions[index];
  if (!c || !r) return;
  const say = t => { const s = el("kidFillStatus"); if (s) s.textContent = t; };
  if (c.dataset.ready !== "1") { say("도안을 여는 중이에요. 잠시 뒤 다시 눌러 주세요."); return; }
  const erase = kidColor === KID_ERASER, name = erase ? "" : (kidColors.find(k => k[0] === kidColor) || ["", "고른 색"])[1];
  if (floodFill(c, Math.round(r.x), Math.round(r.y), kidColor)) { c.dataset.fills = String(Number(c.dataset.fills || 0) + 1); say(erase ? josa(r.name, "을", "를") + " 지웠어요." : josa(r.name, "을", "를") + " " + josa(name, "으로", "로", true) + " 칠했어요."); }
  else say(erase ? josa(r.name, "은", "는") + " 지울 색이 없어요." : josa(r.name, "은", "는") + " 이미 " + josa(name, "이에요", "예요") + ".");
}

const kidTraceWord = () => { const m = sheet && placeMedia[sheet[1]]; const w = m && kidWords(m); return w ? (w[kidLang] || w.ko || "") : ""; };
/* 본보기 글자를 판 안에 잘리지 않게 맞춰 그리고, 그 언어에서 아이가 쓴 획을 다시 그려요 */
function drawTraceGuide() {
  const c = el("kidTrace"); if (!c) return;
  const ctx = c.getContext("2d"), word = kidTraceWord();
  ctx.setLineDash([]);
  ctx.fillStyle = "#fffdf6"; ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = "#e6dfcb"; ctx.lineWidth = 3; ctx.setLineDash([14, 12]);
  ctx.beginPath(); ctx.moveTo(0, c.height / 2); ctx.lineTo(c.width, c.height / 2); ctx.stroke();
  const family = "'Noto Sans KR','Noto Sans CJK KR','Noto Sans SC','Noto Sans CJK SC','Malgun Gothic','NanumGothic','WenQuanYi Zen Hei',sans-serif";
  let size = 320;
  ctx.font = "700 " + size + "px " + family;
  const wide = ctx.measureText(word).width;
  if (wide > c.width - 80) size = Math.floor(size * (c.width - 80) / wide);
  ctx.font = "700 " + size + "px " + family;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = "#ece6d4"; ctx.fillText(word, c.width / 2, c.height / 2 + size * 0.04);
  ctx.strokeStyle = "#b9ae90"; ctx.lineWidth = 4; ctx.setLineDash([10, 10]);
  ctx.strokeText(word, c.width / 2, c.height / 2 + size * 0.04);
  ctx.setLineDash([]);
  c.dataset.lang = kidLang; c.dataset.word = word; c.dataset.fit = String(ctx.measureText(word).width <= c.width - 40);
  const strokes = kidStrokes[kidLang] || [];
  c.dataset.strokes = String(strokes.length);
  ctx.strokeStyle = "#a23b29"; ctx.lineWidth = 26; ctx.lineCap = "round"; ctx.lineJoin = "round";
  for (const s of strokes) { ctx.beginPath(); ctx.moveTo(s[0][0], s[0][1]); for (const p of s) ctx.lineTo(p[0], p[1]); if (s.length === 1) ctx.lineTo(s[0][0] + 0.1, s[0][1]); ctx.stroke(); }
}
function kidSetLang(lang) {
  kidLang = lang;
  el("body").querySelectorAll('[data-act="kidLang"]').forEach(b => b.setAttribute("aria-pressed", String(b.dataset.id === lang)));
  drawTraceGuide();
}
function kidResetTrace() { kidStrokes[kidLang] = []; drawTraceGuide(); }

function canvasPoint(c, e) {
  const r = c.getBoundingClientRect();
  return [Math.max(0, Math.min(c.width - 1, Math.round((e.clientX - r.left) * c.width / r.width))), Math.max(0, Math.min(c.height - 1, Math.round((e.clientY - r.top) * c.height / r.height)))];
}

/* fresh=true: 상세를 새로 열었을 때(사진 번호·언어·획을 처음으로). 새로고침·복귀로 다시 그릴 때도 같은 함수를 써요. */
function initKid(fresh) {
  if (fresh) { kidPhoto = 0; kidLang = "ko"; kidStrokes = {}; kidPlayMode = ""; }   // 칠한 색은 도안별로 이 탭에 남아요(kidFilledBy)
  const a = el("kidAudio");
  if (a) ["play", "pause", "ended", "error", "playing"].forEach(t => a.addEventListener(t, kidAudioUI));
  const photos = el("kidPhotos");
  if (photos) photos.addEventListener("scroll", () => {
    const i = Math.round(photos.scrollLeft / Math.max(1, photos.clientWidth));
    if (i !== kidPhoto) kidShowPhoto(i);
  }, { passive: true });
  const col = el("kidColoring");
  if (col) {
    drawColoring();
    col.addEventListener("click", e => {
      if (col.dataset.ready !== "1") return;
      const [x, y] = canvasPoint(col, e);
      if (floodFill(col, x, y, kidColor)) col.dataset.fills = String(Number(col.dataset.fills || 0) + 1);
    });
  }
  const tr = el("kidTrace");
  if (tr) {
    drawTraceGuide();
    const ctx = tr.getContext("2d");
    let cur = null;
    const line = (p, q) => { ctx.strokeStyle = "#a23b29"; ctx.lineWidth = 26; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); };
    tr.addEventListener("pointerdown", e => { e.preventDefault(); try { tr.setPointerCapture(e.pointerId); } catch {} const p = canvasPoint(tr, e); cur = [p]; (kidStrokes[kidLang] = kidStrokes[kidLang] || []).push(cur); line(p, [p[0] + 0.1, p[1]]); tr.dataset.strokes = String(kidStrokes[kidLang].length); });
    tr.addEventListener("pointermove", e => { if (!cur) return; e.preventDefault(); const p = canvasPoint(tr, e); line(cur[cur.length - 1], p); cur.push(p); });
    ["pointerup", "pointercancel", "pointerleave"].forEach(t => tr.addEventListener(t, () => { cur = null; }));
  }
}
