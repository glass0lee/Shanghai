/* 세로 동선 지도: 번호 핀 · 기본 아이콘 · 이동선. 위치·번호·이름은 모두 코드(route-data.js)로 관리해요. */
const mapIcons = (() => {
  const s = d => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  return {
    place: s('<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>'),
    hotel: s('<path d="M3 20V7"/><path d="M3 15h18v5"/><path d="M7 15v-3a2 2 0 0 1 2-2h8a4 4 0 0 1 4 4v1"/><circle cx="7.5" cy="9.5" r="1.5"/>'),
    meal: s('<path d="M6 3v8a2 2 0 0 0 4 0V3"/><path d="M8 3v18"/><path d="M17 3c-2 2-3 5-3 9h3z"/><path d="M17 3v18"/>'),
    airport: s('<path d="M2 20h20"/><path d="M4 14l4 1 11-5a2 2 0 0 0-2-3l-4 2-6-3-2 1 4 4-3 1-2-2z"/>'),
    park: s('<path d="M4 21V10l3-2 2 3 3-8 3 8 2-3 3 2v11z"/><path d="M10 21v-4a2 2 0 0 1 4 0v4"/>'),
    plane: s('<path d="M21 4c-1.5-1-3 0-4 1l-3 3-9-2-2 2 7 4-3 3-3-.5L3 16l4 1.5L8.500 21l1.5-1-.5-3 3-3 4 7 2-2-2-9 3-3c1-1 2-2.500 1.500-3z"/>'),
    train: s('<path d="M3 16l1-6a4 4 0 0 1 4-3h6c4 0 7 4 7 9z"/><path d="M3.500 13H20"/><path d="M8 7v6"/><path d="M13 7v6"/><path d="M2 20h20"/>'),
    metro: s('<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14"/><path d="M8 21l2-4"/><path d="M16 21l-2-4"/><path d="M9 14h.01"/><path d="M15 14h.01"/>'),
    tram: s('<rect x="4" y="7" width="16" height="11" rx="3"/><path d="M4 12h16"/><path d="M9 3h6"/><path d="M12 3v4"/><path d="M8 21l1-3"/><path d="M16 21l-1-3"/>'),
    car: s('<path d="M4 17h16v-4l-2-5a2 2 0 0 0-2-1H8a2 2 0 0 0-2 1l-2 5z"/><path d="M4 13h16"/><circle cx="7.500" cy="17.500" r="1.500"/><circle cx="16.500" cy="17.500" r="1.500"/>'),
    boat: s('<path d="M3 14h18l-3 5H6z"/><path d="M12 14V4"/><path d="M12 5l6 6h-6"/><path d="M2 22c2-1 3-1 5 0s3 1 5 0 3-1 5 0 3 1 5 0"/>'),
    /* v2.14 도보: 옆에서 본 낮은 운동화 한 짝(밑창·발등·끈) — 사람 모양 대신 */
    walk: s('<path d="M3.2 15.2 3.5 8.9c0-.6.5-1 1.1-.9l3.9.7c.6 1.6 2 2.4 3.6 2.8l5.1 1.2c2.3.5 3.8 1.6 3.9 3.4"/><path d="M2.6 15.2h18.8v1.3c0 .9-.6 1.5-1.5 1.5H4.1c-.9 0-1.5-.6-1.5-1.5z"/><path d="m10.4 11.1 1.1-1.7m1.6 2.4 1.1-1.7m1.6 2.3 1-1.6"/>'),
    meet: s('<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.500"/><path d="M16 14a5 5 0 0 1 5 5"/>')
  };
})();

function iconFor(id, kind) {
  if (typeof stopSvg !== "undefined" && stopSvg[id]) return mapIcons[stopSvg[id]] || mapIcons.place;   // v2.9: 그림이 아직 없는 5종 등은 지정된 기존 기호
  const custom = iconFiles.byId[id] || iconFiles.byKind[kind];
  if (custom) return '<img class="rm-custom" src="' + H(custom) + '" alt="" onerror="this.replaceWith(Object.assign(document.createElement(\'span\'),{innerHTML:mapIcons[\'' + kind + '\']}))">';
  return mapIcons[kind] || mapIcons.place;
}

/* 그날의 그림 한 장을 지도 전체 바탕에 깔아요(장식: 터치·포커스·화면 낭독에서 제외).
   가족 요청(12월 1일): 가장자리 종이 장식은 빼고 그림만, 더 진하게, 중간에 끊기는 띠 없이.
   경로 선과 화살촉 아래에는 밝은 띠를 한 겹 깔아, 어두운 그림 위에서도 선이 3:1 이상으로 구분돼요(v2.8).
   그림은 비율을 지킨 채 지도 높이에 맞추고 좌우만 잘라요. 그래서 그림의 위·가운데·아래 장면이 그날의 처음·중간·끝 일정 뒤에 와요. */
const DAY_ART_OPACITY = [0.45, 0.42, 0.45, 0.45], DAY_ART_X = ["78%", "42%", "74%", "62%"];
function dayArtBands(dayIndex, W, height) {
  const a = typeof artBank !== "undefined" && artBank["cover" + dayIndex]; if (!a) return "";
  const natural = W * a.h / a.w;   // 지도보다 그림이 길면 폭에 맞추고(위쪽부터), 짧으면 높이에 맞춰 좌우를 잘라요
  return '<div class="rm-art" id="rmArt" aria-hidden="true" data-art="' + H(a.file.split("/").pop()) + '" style="opacity:' + DAY_ART_OPACITY[dayIndex] + '"><span class="rm-band" style="top:0;height:' + height + 'px;background-image:url(' + H(a.file) + ');background-size:' + (natural >= height ? "100% auto" : "auto 100%") + ';background-position:' + DAY_ART_X[dayIndex] + ' 0"></span></div>';
}

function routeMapHTML(dayIndex) {
  const map = routeMaps[dayIndex], stops = typeof mapStops === "function" ? mapStops(dayIndex) : map.stops;   // 3일차는 방문 순서표(v29.js 9절)
  const W = Math.max(280, Math.min(el("content").clientWidth || 328, 560));
  const xL = 34, xR = W - 34, top = 44;
  const pts = [], legs = typeof legsFor === "function" ? legsFor(dayIndex, stops) : null;   // v2.10: 두 방문지 사이의 실제 이동(가운데 버튼)
  let y = top;
  stops.forEach((s, i) => {
    const chips = legs ? legs[i].length : (s.via || []).length;
    if (i > 0) y += 104 + chips * 66;
    const side = s.side || (i % 2 ? "R" : "L");
    pts.push({ x: side === "L" ? xL : xR, y, side });
  });
  const height = y + 64;
  let lines = "", buttons = "";
  stops.forEach((s, i) => {
    const p = pts[i], item = s.act ? { name: s.label } : byId[s.id], tl = x => (typeof timeLabel === "function" ? timeLabel(x) : getTime(x)), when = s.when || (s.act ? s.time : tl(item));
    if (i > 0) {
      const a = pts[i - 1], dx = p.x - a.x, dy = p.y - a.y, len = Math.hypot(dx, dy);
      const ux = dx / len, uy = dy / len;
      lines += '<line x1="' + (a.x + ux * 30).toFixed(1) + '" y1="' + (a.y + uy * 30).toFixed(1) + '" x2="' + (p.x - ux * 36).toFixed(1) + '" y2="' + (p.y - uy * 36).toFixed(1) + '" marker-end="url(#rm-arrow)"/>';
      if (legs) legs[i].forEach((l, k, arr) => { buttons += legChipHTML(l, W, a.y + dy * (k + 1) / (arr.length + 1)); });
      else (s.via || []).forEach((vid, k, arr) => {
        const t = (k + 1) / (arr.length + 1), v = byId[vid], info = transitInfo[vid] || ["car", v.name], vt = typeof timeLabel === "function" ? timeLabel(v) : getTime(v);
        const kid = mode === "kid" && hasKidStuff(vid);
        buttons += '<button class="rm-chip' + (kid ? " has-kid" : "") + '" data-act="stop" data-id="' + vid + '" data-map="1" style="left:' + Math.max(W * 0.32, Math.min(W * 0.6, a.x + dx * t)).toFixed(1) + 'px;top:' + (a.y + dy * t).toFixed(1) + 'px" aria-label="' + H(info[1]) + ' ' + H(vt) + ' 이동 안내"><span class="rm-chip-icon' + ((iconFiles.byId[vid] || iconFiles.byKind[info[0]]) && !(typeof stopSvg !== "undefined" && stopSvg[vid]) ? " has-art" : "") + '">' + iconFor(vid, info[0]) + '</span><span class="rm-chip-text"><time>' + H(vt) + '</time><b>' + H(info[1]) + '</b></span></button>';
      });
    }
    const kid = mode === "kid" && !s.act && hasKidStuff(s.id);
    buttons += '<button class="rm-stop rm-' + p.side + ' rm-kind-' + s.kind + (kid ? " has-kid" : "") + '" data-act="' + (s.act || "stop") + '" data-id="' + (s.act ? "" : s.id) + '" data-map="1" data-si="' + i + '" data-x="' + p.x + '" style="top:' + p.y + 'px" aria-label="' + (i + 1) + '번 ' + H((mode === "kid" && ((placeMedia[s.id] && placeMedia[s.id].title) || shortName[s.id])) || s.label || item.name) + ' ' + H(when) + ' 상세"><span class="rm-pin' + ((iconFiles.byId[s.id] || iconFiles.byKind[s.kind]) && !(typeof stopSvg !== "undefined" && stopSvg[s.id]) ? " has-art" : "") + '">' + iconFor(s.id, s.kind) + '<b class="rm-num">' + (i + 1) + '</b></span><span class="rm-label"><time>' + H(when) + '</time><b>' + H((mode === "kid" && ((placeMedia[s.id] && placeMedia[s.id].title) || shortName[s.id])) || s.label || item.name) + '</b>' + (s.note ? '<small>' + H(s.note) + '</small>' : s.kind === "meal" && !s.act && mealBranches(item).length ? '<small>식당 후보 ' + mealBranches(item).length + '곳</small>' : "") + '</span></button>';
  });
  const bg = map.background ? ' style="background-image:url(' + H(map.background) + ')"' : "";
  return '<div class="route-map' + (map.background ? " has-art" : "") + '" id="routeMap" data-w="' + W + '"' + bg + ' data-day="' + dayIndex + '" role="group" aria-label="' + H(days[dayIndex].date) + ' 방문 순서 지도">' +
    dayArtBands(dayIndex, W, height) +
    '<svg class="rm-lines" width="' + W + '" height="' + height + '" viewBox="0 0 ' + W + ' ' + height + '" aria-hidden="true"><defs><marker id="rm-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1.500 8.500 5 1 8.500" fill="none" stroke="#fff9ee" stroke-width="4.600" stroke-linecap="round" stroke-linejoin="round"/><path d="M1 1.500 8.500 5 1 8.500" fill="none" stroke="#502a20" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></marker></defs><g class="rm-halo" stroke="#fff9ee" stroke-width="6" stroke-linecap="round">' + lines.replace(/ marker-end="[^"]*"/g, "") + '</g><g class="rm-path" stroke="#502a20" stroke-width="2.500" stroke-dasharray="1 8" stroke-linecap="round">' + lines + '</g></svg>' +
    '<div class="rm-layer" style="height:' + height + 'px">' + buttons + '</div></div>' +
    '<p class="rm-note">' + (mode === "kid" ? "그림을 누르면 사진과 이야기가 나와요. 가운데 버튼은 가는 길이에요." : "번호는 방문 순서, 가운데 버튼은 그 사이의 이동이에요. 누르면 가는 법이 바로 나와요. 식사 기호는 ‘어디서 먹을까’를 고르는 끼니예요.") + '</p>' +
""; 
}

/* v2.10: 실제 높이로 다시 배치해요. 360px·글꼴 확대로 이름이 두 줄이 되어도 핀·번호·가운데 버튼이 겹치지 않게
   위에서부터 차례로 쌓고, 그만큼 지도 길이를 늘려요. 선·화살표·바탕 그림도 같은 자리로 다시 그려요. */
function routeMapLayout() {
  const m = el("routeMap"); if (!m || m.dataset.laid === "1") return;
  const layer = m.querySelector(".rm-layer"), W = Number(m.dataset.w), stops = [...layer.querySelectorAll(".rm-stop")];
  if (!stops.length || !stops[0].offsetHeight) return;
  const GAP = 10, MIN = 96, pts = [];
  let y = 44, prevH = stops[0].offsetHeight;
  stops.forEach((st, i) => {
    if (i > 0) {
      let cur = y + prevH / 2 + GAP;
      const chips = [...layer.querySelectorAll('.rm-chip[data-si="' + i + '"]')];
      chips.forEach(c => { const h = c.offsetHeight; c.style.top = (cur + h / 2).toFixed(1) + "px"; cur += h + GAP; });
      const h = st.offsetHeight;
      y = Math.max(cur + h / 2, y + MIN);
      prevH = h;
    }
    st.style.top = y.toFixed(1) + "px";
    pts.push({ x: Number(st.dataset.x), y });
  });
  const height = Math.ceil(y + prevH / 2 + 20);
  let lines = "";
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], p = pts[i], dx = p.x - a.x, dy = p.y - a.y, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
    lines += '<line x1="' + (a.x + ux * 30).toFixed(1) + '" y1="' + (a.y + uy * 30).toFixed(1) + '" x2="' + (p.x - ux * 36).toFixed(1) + '" y2="' + (p.y - uy * 36).toFixed(1) + '" marker-end="url(#rm-arrow)"/>';
  }
  const svg = m.querySelector(".rm-lines");
  svg.setAttribute("height", height); svg.setAttribute("viewBox", "0 0 " + W + " " + height);
  svg.querySelector(".rm-halo").innerHTML = lines.replace(/ marker-end="[^"]*"/g, "");
  svg.querySelector(".rm-path").innerHTML = lines;
  layer.style.height = height + "px";
  const band = m.querySelector(".rm-band"); if (band) band.style.height = height + "px";
  m.dataset.laid = "1";
}

let rmResizeTimer = 0;
window.addEventListener("resize", () => {
  clearTimeout(rmResizeTimer);
  rmResizeTimer = setTimeout(() => {
    const m = el("routeMap");
    if (m && tab === "home" && Number(m.dataset.w) !== Math.max(280, Math.min(el("content").clientWidth || 328, 560))) {
      const y = window.scrollY; render(); window.scrollTo(0, y);
    }
  }, 150);
});
/* 글꼴을 늦게 받아 글자 폭이 바뀌면 한 번 더 맞춰요 */
try { document.fonts && document.fonts.ready.then(() => { const m = document.getElementById("routeMap"); if (m) { m.dataset.laid = ""; routeMapLayout(); } }); } catch {}
