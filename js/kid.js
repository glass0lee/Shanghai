/* 아이용 장소 화면: 사진 넘기기 · 한국어 이야기 듣기 · 눌러서 색칠하기 · 단어 따라쓰기 */
const kidColors = [["#e4572e", "빨강"], ["#f3a712", "노랑"], ["#4f9d69", "초록"], ["#3d7ea6", "파랑"], ["#8e5fa8", "보라"], ["#ffffff", "지우개"]];
let kidColor = kidColors[0][0], kidPhoto = 0;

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

function kidSheet(id) {
  const x = byId[id], m = placeMedia[id];
  if (!m) {
    return '<div class="kid"><h2 class="kid-title">' + H(x.name) + '</h2><p class="kid-lede">' + H(x.desc) + '</p><p class="note">이 장소의 사진과 이야기는 아직 준비 중이에요.</p><div class="btns">' + btn("adult", id, "어른용 안내 보기") + '</div></div>';
  }
  let html = '<div class="kid"><h2 class="kid-title">' + H(m.title || x.name) + '</h2>';
  if (!(m.photos && m.photos.length) && !m.audio) html += '<p class="note">사진과 이야기는 준비 중이에요. 오늘은 색칠과 따라쓰기를 해 봐요.</p>';
  if (m.photos && m.photos.length) {
    html += '<section class="kid-card" aria-label="사진"><div class="kid-photos" id="kidPhotos">' + m.photos.map((p, i) => '<figure><img src="' + H(p.src) + '" alt="' + H(p.caption || (m.title + " 사진 " + (i + 1))) + '" draggable="false">' + kidBadge("photo", p.status) + '<figcaption>' + H(p.caption || "") + (p.credit ? ' · <span class="kid-credit">출처: ' + H(p.credit) + '</span>' : "") + '</figcaption></figure>').join("") + '</div><div class="kid-row"><button class="kid-btn" data-act="kidPhoto" data-id="-1" aria-label="이전 사진">◀ 이전</button><b id="kidPhotoCount" aria-live="polite">1 / ' + m.photos.length + '</b><button class="kid-btn" data-act="kidPhoto" data-id="1" aria-label="다음 사진">다음 ▶</button></div></section>';
  }
  if (m.audio) {
    html += '<section class="kid-card" aria-label="이야기 듣기"><h3>이야기 듣기</h3>' + kidBadge("audio", m.audio.status) + '<p class="kid-story">' + H(m.audio.text) + '</p><audio id="kidAudio" preload="auto" src="' + H(m.audio.src) + '"></audio><div class="kid-row"><button class="kid-btn kid-main" data-act="kidPlay" data-id="" id="kidPlayBtn" aria-pressed="false">▶ 듣기</button><button class="kid-btn" data-act="kidReplay" data-id="">처음부터 다시 듣기</button></div><p class="kid-status" id="kidAudioStatus" role="status"></p></section>';
  }
  if (m.coloring) {
    html += '<section class="kid-card" aria-label="색칠하기"><h3>색칠하기</h3>' + kidBadge("coloring", m.coloring.status) + '<p class="kid-story">' + H(m.coloring.hint || "색을 고르고 그림을 눌러 보세요.") + '</p><canvas id="kidColoring" class="kid-canvas" width="' + ((m.coloring.size || [800, 600])[0]) + '" height="' + ((m.coloring.size || [800, 600])[1]) + '" data-src="' + H(m.coloring.src) + '" role="img" aria-label="색칠 도안. 아래의 색과 칠할 곳 버튼으로도 칠할 수 있어요"></canvas><div class="kid-palette" role="group" aria-label="색 고르기">' + kidColors.map(([c, n]) => '<button data-act="kidColor" data-id="' + c + '" aria-label="' + n + '" title="' + n + '" aria-pressed="' + (c === kidColor) + '" style="background:' + c + '"></button>').join("") + '</div>' + (m.coloring.regions && m.coloring.regions.length ? '<div class="kid-regions" role="group" aria-label="칠할 곳 고르기">' + m.coloring.regions.map((r, i) => '<button class="kid-region" data-act="kidFill" data-id="' + i + '">' + H(r.name) + '</button>').join("") + '</div>' : "") + '<p class="kid-status" id="kidFillStatus" role="status"></p><div class="kid-row"><button class="kid-btn" data-act="kidResetColoring" data-id="">처음부터 다시 칠하기</button></div></section>';
  }
  if (m.word) {
    html += '<section class="kid-card" aria-label="따라쓰기"><h3>‘' + H(m.word) + '’ 따라 쓰기</h3><p class="kid-story">손가락으로 글자를 따라 써 보세요.</p><canvas id="kidTrace" class="kid-canvas kid-trace" width="800" height="440" data-word="' + H(m.word) + '" role="img" aria-label="' + H(m.word) + ' 따라쓰기 판"></canvas><div class="kid-row"><button class="kid-btn" data-act="kidResetTrace" data-id="">지우고 다시 쓰기</button></div></section>';
  }
  return html + '<div class="btns">' + btn("adult", id, "어른용 안내 보기", "btn subbtn") + '</div></div>';
}

function stopKidAudio() { const a = el("kidAudio"); if (a) { try { a.pause(); } catch {} } }

function kidAudioUI() {
  const a = el("kidAudio"), b = el("kidPlayBtn"), s = el("kidAudioStatus");
  if (!a || !b) return;
  const playing = !a.paused && !a.ended;
  b.textContent = playing ? "⏸ 멈춤" : "▶ 듣기";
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
  const n = box.children.length;
  kidPhoto = Math.max(0, Math.min(n - 1, kidPhoto + delta));
  box.scrollTo({ left: box.clientWidth * kidPhoto, behavior: "smooth" });
  el("kidPhotoCount").textContent = (kidPhoto + 1) + " / " + n;
}

function drawColoring() {
  const c = el("kidColoring"); if (!c) return;
  const ctx = c.getContext("2d", { willReadFrequently: true }), img = new Image();
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
  c.dataset.ready = "0";
  img.onload = () => {
    const r = Math.min(c.width / img.width, c.height / img.height), w = img.width * r, h = img.height * r;
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, (c.width - w) / 2, (c.height - h) / 2, w, h);
    c.dataset.ready = "1";
  };
  img.onerror = () => { ctx.fillStyle = "#596860"; ctx.font = "32px sans-serif"; ctx.textAlign = "center"; ctx.fillText("도안을 열지 못했어요", c.width / 2, c.height / 2); };
  img.src = c.dataset.src;
}

/* 누른 자리와 이어진 밝은 영역을 고른 색으로 채워요. 검은 선에서 멈추므로 PNG 선화 도안도 그대로 쓸 수 있어요. */
function floodFill(c, px, py, hex) {
  const ctx = c.getContext("2d", { willReadFrequently: true }), w = c.width, h = c.height;
  let image;
  try { image = ctx.getImageData(0, 0, w, h); } catch { return false; }
  const d = image.data, at = (x, y) => (y * w + x) * 4;
  const s = at(px, py), sr = d[s], sg = d[s + 1], sb = d[s + 2];
  if (sr + sg + sb < 240) return false;
  const fr = parseInt(hex.slice(1, 3), 16), fg = parseInt(hex.slice(3, 5), 16), fb = parseInt(hex.slice(5, 7), 16);
  if (Math.abs(sr - fr) + Math.abs(sg - fg) + Math.abs(sb - fb) < 12) return false;
  const near = i => Math.abs(d[i] - sr) + Math.abs(d[i + 1] - sg) + Math.abs(d[i + 2] - sb) < 150;
  const seen = new Uint8Array(w * h), stack = [px, py];
  while (stack.length) {
    const y = stack.pop(), x0 = stack.pop();
    let x = x0;
    while (x >= 0 && !seen[y * w + x] && near(at(x, y))) x--;
    x++;
    let up = false, down = false;
    for (; x < w && !seen[y * w + x] && near(at(x, y)); x++) {
      const i = at(x, y); d[i] = fr; d[i + 1] = fg; d[i + 2] = fb; d[i + 3] = 255; seen[y * w + x] = 1;
      if (y > 0) { const ok = !seen[(y - 1) * w + x] && near(at(x, y - 1)); if (ok && !up) stack.push(x, y - 1); up = ok; }
      if (y < h - 1) { const ok = !seen[(y + 1) * w + x] && near(at(x, y + 1)); if (ok && !down) stack.push(x, y + 1); down = ok; }
    }
  }
  ctx.putImageData(image, 0, 0);
  return true;
}

/* 이름으로 고른 영역을 지금 고른 색으로 칠해요(키보드·화면 낭독용) */
function kidFillRegion(index) {
  const c = el("kidColoring"), m = sheet && placeMedia[sheet[1]];
  const r = m && m.coloring && m.coloring.regions && m.coloring.regions[index];
  if (!c || !r) return;
  const say = t => { const s = el("kidFillStatus"); if (s) s.textContent = t; };
  if (c.dataset.ready !== "1") { say("도안을 여는 중이에요. 잠시 뒤 다시 눌러 주세요."); return; }
  const x = Math.round(r.x), y = Math.round(r.y);
  const name = (kidColors.find(k => k[0] === kidColor) || ["", "고른 색"])[1];
  if (floodFill(c, x, y, kidColor)) { c.dataset.fills = String(Number(c.dataset.fills || 0) + 1); say(r.name + ": " + name + " 색으로 칠했어요."); }
  else say(r.name + ": 이미 " + name + " 색이에요.");
}

function drawTraceGuide() {
  const c = el("kidTrace"); if (!c) return;
  const ctx = c.getContext("2d"), word = c.dataset.word;
  ctx.setLineDash([]);
  ctx.fillStyle = "#fffdf6"; ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = "#e6dfcb"; ctx.lineWidth = 3; ctx.setLineDash([14, 12]);
  ctx.beginPath(); ctx.moveTo(0, c.height / 2); ctx.lineTo(c.width, c.height / 2); ctx.stroke();
  const size = Math.min(320, Math.floor((c.width - 60) / Math.max(1, [...word].length)));
  ctx.font = "700 " + size + "px 'Noto Sans KR','Noto Sans CJK KR','Malgun Gothic','NanumGothic',sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = "#ece6d4"; ctx.fillText(word, c.width / 2, c.height / 2 + size * 0.04);
  ctx.strokeStyle = "#b9ae90"; ctx.lineWidth = 4; ctx.setLineDash([10, 10]);
  ctx.strokeText(word, c.width / 2, c.height / 2 + size * 0.04);
  ctx.setLineDash([]);
  c.dataset.strokes = "0";
}

function canvasPoint(c, e) {
  const r = c.getBoundingClientRect();
  return [Math.max(0, Math.min(c.width - 1, Math.round((e.clientX - r.left) * c.width / r.width))), Math.max(0, Math.min(c.height - 1, Math.round((e.clientY - r.top) * c.height / r.height)))];
}

function initKid() {
  kidPhoto = 0;
  const a = el("kidAudio");
  if (a) ["play", "pause", "ended", "error", "playing"].forEach(t => a.addEventListener(t, kidAudioUI));
  const photos = el("kidPhotos");
  if (photos) photos.addEventListener("scroll", () => {
    const i = Math.round(photos.scrollLeft / Math.max(1, photos.clientWidth));
    if (i !== kidPhoto) { kidPhoto = i; el("kidPhotoCount").textContent = (i + 1) + " / " + photos.children.length; }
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
    let last = null;
    const line = (p, q) => { ctx.strokeStyle = "#a23b29"; ctx.lineWidth = 26; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); };
    tr.addEventListener("pointerdown", e => { e.preventDefault(); try { tr.setPointerCapture(e.pointerId); } catch {} last = canvasPoint(tr, e); line(last, [last[0] + 0.1, last[1]]); tr.dataset.strokes = String(Number(tr.dataset.strokes || 0) + 1); });
    tr.addEventListener("pointermove", e => { if (!last) return; e.preventDefault(); const p = canvasPoint(tr, e); line(last, p); last = p; });
    ["pointerup", "pointercancel", "pointerleave"].forEach(t => tr.addEventListener(t, () => { last = null; }));
  }
}
