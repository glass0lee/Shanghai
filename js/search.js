/* 홈 화면 장소 검색 — 여행 4일 전체를 기기 안에서 찾아요(오프라인 동작).
   한글 한 글자·앞부분·부분 문자열, 초성(ㅂㅅㄱ), 중국어 원명, 영문 대소문자 구분 없이 찾아요. */
const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
/* 띄어쓰기·가운뎃점·괄호 등을 없애고, 입력기가 보내는 초성 자모(ᄀ…)를 호환 자모(ㄱ…)로 맞춰요 */
function searchNorm(s) {
  return String(s || "").normalize("NFC").toLowerCase()
    .replace(/[ᄀ-ᄒ]/g, c => CHO[c.charCodeAt(0) - 0x1100])
    .replace(/[\s·・.,，、()（）\[\]［］\-–—_/'’"“”:：]/g, "");
}
const isHangul = c => c >= "가" && c <= "힣";
const choOf = c => isHangul(c) ? CHO[Math.floor((c.charCodeAt(0) - 0xac00) / 588)] : c;
const isCho = c => CHO.includes(c);
/* q가 name의 pos 위치에서 맞는지. 초성 글자는 그 초성으로 시작하는 음절과 맞고,
   받침 없는 마지막 글자(조합 중인 '새')는 같은 초성·중성의 음절('생')과도 맞아요. */
function matchAt(name, q, pos) {
  if (pos + q.length > name.length) return false;
  for (let i = 0; i < q.length; i++) {
    const a = q[i], b = name[pos + i];
    if (a === b) continue;
    if (isCho(a) && choOf(b) === a) continue;
    if (i === q.length - 1 && isHangul(a) && isHangul(b) && (a.charCodeAt(0) - 0xac00) % 28 === 0 && Math.floor((a.charCodeAt(0) - 0xac00) / 28) === Math.floor((b.charCodeAt(0) - 0xac00) / 28)) continue;
    return false;
  }
  return true;
}
/* 0 = 정확히 일치, 1 = 앞부분 일치, 2 = 부분 일치, -1 = 불일치 */
function matchRank(alias, q) {
  if (matchAt(alias, q, 0)) return alias.length === q.length ? 0 : 1;
  for (let p = 1; p + q.length <= alias.length; p++) if (matchAt(alias, q, p)) return 2;
  return -1;
}

let searchIndex = null;
function buildSearchIndex() {
  const entries = [], dayLabel = i => days[i].date;
  const aliasesOf = (...texts) => {
    const set = new Set();
    for (const t of texts) {
      if (!t) continue;
      set.add(searchNorm(t));
      String(t).split(/[·()（）]/).forEach(part => set.add(searchNorm(part)));
    }
    set.delete("");
    return [...set];
  };
  /* 식당·카페·가게: 음식 사전(food)과 인근 가게(nearbyPlaces)를 같은 키로 합쳐 한 번만 실어요 */
  const shopDays = {};
  days.forEach((d, di) => d.items.forEach(x => {
    const guideId = x.id === "home1" ? "bag" : x.id;
    const keys = new Set([...(x.foods || []), ...((placeGuides[guideId] && placeGuides[guideId].places) || [])]);
    keys.forEach(k => (shopDays[k] = shopDays[k] || new Set()).add(di));
  }));
  for (const b of Object.values(brands)) for (const [bid, d] of b.branches) (shopDays[bid] = shopDays[bid] || new Set()).add(d);   // 체인 지점은 이번 일정에서 만나는 날짜
  for (const p of extraPicks) for (const sid of p.stops) { const di = days.findIndex(d => d.items.some(i => i.id === sid)); if (di >= 0) (shopDays[p.id] = shopDays[p.id] || new Set()).add(di); }
  const shopKeys = new Set([...Object.keys(nearbyPlaces), ...Object.keys(food)]);
  shopKeys.forEach(k => {
    if (typeof foodGuides !== "undefined" && foodGuides[k]) return;   // 지역 음식 안내는 독립된 가게로 세지 않아요
    if (k === "cafe") return;
    if (typeof hiddenShops !== "undefined" && hiddenShops.has(k)) return;   // 화면에서 뺀 추천(스타벅스)은 검색에서도 빼요   // '강남제일다루와 주변 찻집'은 강남제일다루 지점 카드 안에서 열어요
    const np = nearbyPlaces[k], f = food[k];
    const title = np ? np[0] : f[0];
    const cn = np ? np[2] : f[1];
    const addr = np ? np[3] : (lunchShops[k] && lunchShops[k].address) || "";
    entries.push({
      key: "shop:" + k, type: "shop", act: f ? "food" : "near", id: k, kidId: null,
      title, sub: np ? np[1] : f[2], cn, addr,
      days: [...(shopDays[k] || [])].sort(),
      aliases: aliasesOf(title, f && f[0], cn, k === "firstTea" ? "주변 찻집" : "", ...(isShop(k) ? [shopMeta[k][0], shopMeta[k][1]] : []), ...((typeof searchAliases !== "undefined" && searchAliases[k]) || []))
    });
  });
  /* 숙소 */
  entries.push({ key: "hotel", type: "hotel", act: "hotel", id: "", kidId: null, title: hotel.name, sub: "가족 숙소 · 난징동루", cn: hotel.cn, addr: hotel.addr, days: [0, 1, 2, 3], aliases: aliasesOf(hotel.name, hotel.cn, "호텔", "숙소", "난징호텔", "南京饭店") });
  /* 일정 항목(관광지·교통 체험·끼니): 같은 장소도 방문 시각마다 상세가 달라 날짜·시각으로 구분해요 */
  days.forEach((d, di) => d.items.forEach(x => {
    entries.push({
      key: "stop:" + x.id, type: "stop", act: "stop", id: x.id, kidId: x.id,
      title: x.name, date: d.date, sub: "", cn: x.cn, addr: x.addr || "",
      days: [di], aliases: aliasesOf(x.name, x.cn !== hotel.cn ? x.cn : "", shortName[x.id], placeMedia[x.id] && placeMedia[x.id].title, ...(x.id === "dinner1" && typeof DIN !== "undefined" ? DIN.aliases : []))
    });
  }));
  for (const e of listSearchEntries()) { e.aliases = aliasesOf(...e.aliasesRaw); entries.push(e); }
  entries.forEach((e, i) => { e.order = i; e.dayText = e.days.map(dayLabel).join(" · "); });
  return entries;
}

function searchPlaces(query) {
  const q = searchNorm(query);
  if (!q) return [];
  if (!searchIndex) searchIndex = buildSearchIndex();
  const out = [];
  for (const e of searchIndex) {
    let best = -1;
    for (const a of e.aliases) { const r = matchRank(a, q); if (r >= 0 && (best < 0 || r < best)) best = r; if (best === 0) break; }
    if (best >= 0) out.push({ e, rank: best });
  }
  /* 정렬: 정확 → 앞부분 → 부분 일치. 같은 등급이면 지점(가게·숙소)을 일정보다 먼저 보여줘요. */
  out.sort((a, b) => a.rank - b.rank || (a.e.type === "stop") - (b.e.type === "stop") || a.e.order - b.e.order);
  return out.slice(0, 40).map(r => r.e);
}

function searchResultsHTML(query) {
  if (!searchNorm(query)) return "";
  const list = searchPlaces(query);
  if (!list.length) return '<p class="empty" id="searchEmpty">일치하는 장소가 없어요.</p>' + btn("searchClear", "", "검색어 지우기", "btn subbtn");
  return '<p class="muted search-count" id="searchCount">' + list.length + '곳</p>' + list.map(e => {
    const kid = mode === "kid" && e.kidId && hasKidStuff(e.kidId);
    /* 식당·카페는 목록·상세와 같은 그림과 대표 음식 줄로 보여줘요 */
    if (e.type === "shop" && isShop(e.id)) return row(e.act, e.id, e.title, shopWhere(e.id), e.dayText ? '<span class="count">' + H(e.dayText) + '</span>' : "").replace('class="listing shop-card"', 'class="listing shop-card search-hit" data-key="' + H(e.key) + '"');
    if (e.type === "list") return row(e.act, e.id, e.title, e.sub).replace('class="listing"', 'class="listing search-hit" data-key="' + H(e.key) + '"');
    return '<button class="listing search-hit" data-act="' + e.act + '" data-id="' + H(e.id) + '" data-key="' + H(e.key) + '">' + (typeof placeIconHTML === "function" && (e.type === "stop" || e.type === "hotel") ? placeIconHTML(e.type === "hotel" ? "hotel" : "stop", e.id) : "") + '<span class="name"><strong>' + (kid ? '<span class="kidstar" aria-label="아이용 자료 있음">★</span>' : "") + H(e.title) + '</strong><span class="muted">' + H(e.type === "stop" ? e.date + " " + getTime(byId[e.id]) + (e.cn && /[\u3400-\u9fff]/.test(e.cn) ? " · " + e.cn : "") : e.sub) + '</span></span>' + (e.type !== "stop" && e.dayText ? '<span class="count">' + H(e.dayText) + '</span>' : "") + arrow + '</button>';
  }).join("");
}
