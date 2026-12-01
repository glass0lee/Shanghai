/* 상하이 여행수첩 v2.5 인수 시험 (Playwright + 내장 시험 서버, 360×740 터치 에뮬레이션)
   실행: node tools/e2e-v25-test.js [v1 폴더] [v2.2 폴더] [v2.3 폴더] [v2.4 폴더]
   - 기대값은 최종 통합 지시서(0·0-1·7-1·8-1·8-3절)와 02 원고에서 옮겨 이 파일에 직접 적었어요.
     앱 데이터(routeMaps·shopMeta 등)를 기대값으로 다시 읽지 않아요.
   - 호텔 바우처는 개인정보가 없는 대체 PDF 4개(이 파일이 만들어요)로 시험해요. 가족 원본은 쓰지 않아요.
   - 결과는 test-results/run-<시각>/RESULTS.md, results.json, 화면 캡처로 남겨요. */
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const APP = path.join(__dirname, '..');
const dirArg = i => process.argv[i] && fs.existsSync(path.join(process.argv[i], 'index.html')) ? path.resolve(process.argv[i]) : null;
const V1 = dirArg(2), V22 = dirArg(3), V23 = dirArg(4), V24 = dirArg(5);
const OUT = path.join(APP, 'test-results', 'run-' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15));
fs.mkdirSync(OUT, { recursive: true });
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'shtrip-'));
const PORT = 8765, ORIGIN = `http://localhost:${PORT}`, URL0 = ORIGIN + '/index.html';
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ── 지시서·원고에서 옮긴 기대값 ── */
const EXPECT_ALL = [12, 13, 21, 7];
const TABS = [['plan', '일정'], ['guide', '장소식당'], ['home', '홈'], ['wallet', '바우처'], ['settings', '설정']];
/* 지도 버튼 순서대로 본 그림(8-1·8-3절): 끼니 핀은 중립 기호(그림 없음), 3일차 좌정우원만 훠궈 냄비 */
const EXPECT_ART = [
  ['airliner-icon', 'airliner-icon', 'maglev-icon', 'hotel-icon', 'pearl-tower-icon', 'duoyun-books-icon', 'bund-view-icon', 'nanjing-road-icon', 'hotel-icon'],
  ['hotel-icon', 'garden-pavilion-icon', 'water-town-boat-icon', 'fangsheng-bridge-icon', 'huxinting-icon', 'hotel-icon'],
  ['hotel-icon', 'provisional-gov-icon', 'shikumen-icon', 'food-hotpot', 'disneyland-castle-icon', 'zootopia-patrol-car-icon', 'hotel-icon'],
  ['hotel-icon', 'nanjing-road-icon', 'pudong-airport-icon', 'airliner-icon', 'airliner-icon']
];
const NEUTRAL_MEALS = [['lunch1', 'dinner1'], ['riverlunch', 'bfc'], ['dinner3'], []];
/* 7-1절 표: 지점 → [대표 음식 그룹, 둘째 줄] */
const SHOP_TABLE = {
  dim: ['딤섬', '홍미창펀 · 찐 새우 하가우'], hotpot: ['훠궈', '소고기 훠궈 · 소고기 완자'], lamb: ['양꼬치', '양꼬치 · 옥수수알꼬치'],
  fei: ['볶음요리', '고추 돼지고기볶음 · 양배추볶음'], chagee: ['밀크티', '백아절현(자스민 밀크티)'], shen: ['디저트·간식', '코코넛 흑임자 떡 · 쑥팥떡']
};
/* 8-1절 표: 지점 → 그림 파일 */
const SHOP_ICON = { lamb: 'food-lamb-skewers', hotpot: 'food-hotpot', yang: 'food-shengjian', ytDumpling: 'food-shengjian', crab: 'food-crab-noodles', fei: 'food-stirfry', dashidai: 'food-noodles', dim: 'meal-icon', dimXtd: 'meal-icon', chagee: 'jasmine-milk-tea' };
/* 8-3절 표: 아이용 그림 → [장소, 파일, 열기 방식] */
const KID_ART = [['flightout', 'airliner-coloring.png', 'open'], ['pearl', 'pearl-sketchbook.webp', 'inline'], ['boat', 'water-town-boat-coloring.png', 'open'], ['disney', 'disneyland-castle-coloring.png', 'open'], ['zooland', 'zootopia-patrol-car-coloring.png', 'open'], ['break3', 'animal-tracks.webp', 'inline']];
const COVERS = ['day-01-pudong.webp', 'day-02-zhujiajiao.webp', 'day-03-xintiandi.webp', 'day-04-nanjing.webp'];
const WEISHUI_ORDER = ['您好，我们想点以下菜品：', '油爆河虾 2份', '米饭 1份', '谢谢！'];
const orderLines = t => t.split(/\n+/).map(l => l.replace(/[\s　]+/g, ' ').trim()).filter(Boolean);
const MP3 = 'media/places/maglev/story-ko.mp3', MAP3 = 'media/maps/map3.webp';

/* ── 개인정보 없는 대체 호텔 PDF 4개(쪽수: 2·1·2·2 — 지시서 0-1절 표와 같은 구성) ── */
function makePdf(label, pages) {
  const objs = [];
  const kids = [];
  objs[1] = null; objs[2] = null;
  objs[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>';
  for (let p = 0; p < pages; p++) {
    const stream = `BT /F1 20 Tf 60 760 Td (TEST HOTEL VOUCHER - NOT A REAL BOOKING) Tj 0 -32 Td (${label} - page ${p + 1} of ${pages}) Tj ET`;
    const c = objs.length; objs[c] = `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`;
    const pg = objs.length; objs[pg] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents ${c} 0 R /Resources << /Font << /F1 3 0 R >> >> >>`;
    kids.push(pg + ' 0 R');
  }
  objs[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  objs[2] = `<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${pages} >>`;
  let out = '%PDF-1.4\n'; const off = [];
  for (let i = 1; i < objs.length; i++) { off[i] = out.length; out += `${i} 0 obj\n${objs[i]}\nendobj\n`; }
  const x = out.length;
  out += `xref\n0 ${objs.length}\n0000000000 65535 f \n` + off.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<< /Size ${objs.length} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF\n`;
  return Buffer.from(out, 'latin1');
}
const HOTEL_DIR = path.join(TMP, 'hotel-test'); fs.mkdirSync(HOTEL_DIR, { recursive: true });
const HOTEL_FILES = [['1-1.pdf', 'Room 1 Korean', 2, 'A', 'ko'], ['1-1CN.pdf', 'Room 1 Chinese', 1, 'A', 'zh'], ['1-2.pdf', 'Room 2 Korean', 2, 'B', 'ko'], ['1-2CN.pdf', 'Room 2 Korean extra copy', 2, 'B', 'ko']];
const HOTEL_HASH = {};
for (const [name, label, pages] of HOTEL_FILES) { const b = makePdf(label, pages); fs.writeFileSync(path.join(HOTEL_DIR, name), b); HOTEL_HASH[name] = crypto.createHash('sha256').update(b).digest('hex'); }
const hotelPaths = () => HOTEL_FILES.map(f => path.join(HOTEL_DIR, f[0]));

/* ── 결과 기록 ── */
const results = [];
let ENV = '';
function rec(group, cond, expect, observed, pass) {
  const status = pass === null ? '미실행' : pass ? '통과' : '실패';
  results.push({ env: ENV, group, cond, expect, observed: String(observed), status });
  console.log(`[${status}] ${group} · ${cond} → ${String(observed).replace(/\s+/g, ' ').slice(0, 170)}`);
}

/* ── 시험 서버: 폴더 교체와 오류 주입 ── */
let root = APP, faults = {}, hits = {}, server = null;
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', webmanifest: 'application/manifest+json', png: 'image/png', webp: 'image/webp', svg: 'image/svg+xml', mp3: 'audio/mpeg', pdf: 'application/pdf', json: 'application/json' };
function startServer() {
  return new Promise(res => {
    server = http.createServer((req, rsp) => {
      let rel = decodeURIComponent(new URL(req.url, ORIGIN).pathname).replace(/^\/+/, '') || 'index.html';
      hits[rel] = (hits[rel] || 0) + 1;
      const fault = faults[rel];
      if (fault === 503) { rsp.writeHead(503, { 'Content-Type': 'text/plain' }); rsp.end('Service Unavailable'); return; }
      if (fault === 'html200') { rsp.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); rsp.end('<!doctype html><title>Error</title><h1>일시적인 오류 페이지</h1>'); return; }
      const file = path.join(root, rel);
      if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { rsp.writeHead(404); rsp.end('not found'); return; }
      rsp.writeHead(200, { 'Content-Type': TYPES[path.extname(file).slice(1)] || 'application/octet-stream', 'Cache-Control': 'max-age=600' });
      fs.createReadStream(file).pipe(rsp);
    });
    server.listen(PORT, '127.0.0.1', res);
  });
}
function stopServer() { return new Promise(res => { if (!server) return res(); server.closeAllConnections(); server.close(() => { server = null; res(); }); }); }

/* ── 브라우저 ── */
const OPTS = { viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, locale: 'ko-KR', permissions: ['clipboard-read', 'clipboard-write'], acceptDownloads: true };
let profileN = 0;
const newProfile = () => path.join(TMP, 'profile-' + (++profileN));
async function launch(profile, offline) {
  const ctx = await chromium.launchPersistentContext(profile, OPTS);
  if (offline) await ctx.setOffline(true);
  const page = ctx.pages()[0] || await ctx.newPage();
  page._errors = []; page.on('pageerror', e => page._errors.push(e.message));
  return { ctx, page };
}
async function quit(ctx, page, profile) {
  try { const cdp = await ctx.newCDPSession(page); await cdp.send('Network.clearBrowserCache'); } catch {}
  await ctx.close();
  for (const d of ['Default/Cache', 'Default/Code Cache', 'Cache', 'Code Cache']) fs.rmSync(path.join(profile, d), { recursive: true, force: true });
}
const state = page => page.evaluate(() => offlineState());
const waitState = (page, want, ms = 30000) => page.waitForFunction(w => w.includes(offlineState()), [].concat(want), { timeout: ms });
const pill = page => page.textContent('#offlinePill');
const modalOpen = page => page.evaluate(() => document.getElementById('modal').open);
const closeSheet = async page => { if (await modalOpen(page)) { await page.click('#modal [data-act=close]'); await page.waitForFunction(() => !document.getElementById('modal').open); await sleep(120); } };
const curTab = page => page.evaluate(() => tab);
async function tabTo(page, t) { await closeSheet(page); if (await curTab(page) !== t) { await page.tap(`#nav [data-id=${t}]`); await page.waitForFunction(x => tab === x, t); await sleep(250); } }
async function setMode(page, m) { if (await page.evaluate(() => mode) === m) return; await tabTo(page, 'settings'); await page.tap(`.home-card[data-id=${m}]`); await page.waitForFunction(x => mode === x, m); await sleep(120); }
/* 설정 → 오프라인 저장 패널 읽기 */
async function panel(page) {
  await closeSheet(page);
  if (await curTab(page) !== 'settings') { await page.tap('#offlinePill'); await page.waitForFunction(() => tab === 'settings'); }
  await page.waitForSelector('#setOfflineBox #offlineTitle');
  return page.evaluate(() => ({ title: document.getElementById('offlineTitle').textContent, count: document.getElementById('offlineCount').textContent, active: document.getElementById('offlineActive').textContent, bad: [...document.querySelectorAll('#offlineBad li')].map(l => l.textContent), error: (document.getElementById('offlineError') || {}).textContent || '' }));
}
const tapGet = async (page, n = 1) => { for (let i = 0; i < n; i++) await page.tap('#setOfflineBox [data-act=offlineGet]', { timeout: 3000 }).catch(() => {}); await sleep(600); await page.waitForFunction(() => !offline.busy, null, { timeout: 150000 }); await sleep(300); await page.waitForFunction(() => !offline.busy, null, { timeout: 150000 }); };
const precacheOf = dir => { const s = {}; new Function('self', fs.readFileSync(path.join(dir, 'offline-files.js'), 'utf8'))(s); return s.PRECACHE; };
const shot = (page, name, full) => page.screenshot({ path: path.join(OUT, name + '.jpg'), type: 'jpeg', quality: 62, fullPage: !!full });
const titleOf = page => page.textContent('#sheetTitle');
const base = s => String(s || '').split('/').pop().replace(/\.(webp|png)$/, '');
const loaded = (page, sel) => page.evaluate(async s => { const a = [...document.querySelectorAll(s)]; await Promise.all(a.map(i => i.decode().catch(() => {}))); return a.map(i => i.getAttribute('src').split('/').pop() + ':' + i.naturalWidth); }, sel);
const fakeNow = iso => `{const T=new Date('${iso}').getTime(),D=Date;class F extends D{constructor(...a){if(a.length)super(...a);else super(T)}static now(){return T}};window.Date=F;}`;
const hashesOf = page => page.evaluate(async () => { await readFiles(); const out = []; for (const f of files) { const d = new Uint8Array(await crypto.subtle.digest('SHA-256', await f.blob.arrayBuffer())); out.push(f.name + ':' + [...d].map(b => b.toString(16).padStart(2, '0')).join('')); } return out.sort(); });
const overflow = page => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

/* ══ T. 하단 다섯 탭과 홈(7-1절) ══ */
async function tabsFlow(page, G, freshLaunch) {
  if (!freshLaunch) { await setMode(page, 'adult'); await tabTo(page, 'home'); await page.tap('#dates [data-id="0"]'); await sleep(200); }
  let s = await page.evaluate(() => ({ tab, map: !!document.getElementById('routeMap'), who: document.body.textContent.includes('누가 볼까요'), mode, greet: (document.getElementById('greeting') || {}).textContent, search: !!document.getElementById('placeQuery'), dates: document.querySelectorAll('#dates .date').length, idx: history.state.idx }));
  rec(G, freshLaunch ? '새로 열기(처음 쓰는 기기)' : '홈', "‘누가 볼까요?’ 없이 바로 홈 지도, 어른용, 날짜 버튼 4개, 인사 한 번, 통합 검색", JSON.stringify(s), s.tab === 'home' && s.map && !s.who && s.mode === 'adult' && s.dates === 4 && !!s.greet && s.search && s.idx === 0);
  const nav = await page.evaluate(() => [...document.querySelectorAll('#nav button')].map(b => { const r = b.getBoundingClientRect(); return { id: b.dataset.id, name: b.textContent.trim(), x: Math.round(r.left), w: Math.round(r.width), h: Math.round(r.height), cur: b.getAttribute('aria-current'), bg: getComputedStyle(b).backgroundColor, color: getComputedStyle(b).color }; }));
  const cols = await page.evaluate(() => getComputedStyle(document.getElementById('nav')).gridTemplateColumns.split(' ').map(parseFloat));
  rec(G, '하단 버튼 순서와 이름', TABS.map(t => t[1]).join(' / '), nav.map(n => n.name).join(' / '), nav.map(n => n.id + n.name).join() === TABS.map(t => t.join('')).join());
  rec(G, '360px에서 다섯 칸 폭·터치 영역', '다섯 칸 같은 폭, 각 버튼 48×48 이상, 서로 겹치지 않음', `칸 ${cols.map(c => c.toFixed(1)).join('/')} · 버튼 ${nav.map(n => n.w + '×' + n.h).join(', ')}`, cols.length === 5 && Math.max(...cols) - Math.min(...cols) < 0.6 && nav.every(n => n.w >= 48 && n.h >= 48) && nav.every((n, i) => !i || n.x >= nav[i - 1].x + nav[i - 1].w));
  const home = nav[2];
  rec(G, '가운데 집 표시', '진한 청록 바탕(rgb 14,90,85)에 흰 글자, 현재 탭은 aria-current=page', `${home.bg} · ${home.color} · current=${home.cur}`, home.bg === 'rgb(14, 90, 85)' && home.color === 'rgb(255, 255, 255)' && home.cur === 'page');
  const st = await page.evaluate(() => ({ line: document.getElementById('status').textContent, mode: document.getElementById('modeName').textContent, pill: document.getElementById('offlinePill').textContent, state: offlineState(), top: !!document.querySelector('.modebar'), statusBottom: document.getElementById('status').getBoundingClientRect().bottom <= document.getElementById('nav').getBoundingClientRect().top + 1 }));
  rec(G, '하단 상태 한 줄', "탭 바로 위에 ‘어른용 · (저장 상태)’, 상단 ‘홈/어른용/오프라인’ 줄 없음, 상태 글자가 실제 판정과 일치", JSON.stringify(st), st.mode === '어른용' && st.statusBottom && !st.top && (st.state !== 'ready' || st.pill === '오프라인 준비 완료'));

  // 홈 3일차를 보다가 다른 탭 → 가운데 집
  await page.tap('#dates [data-id="2"]'); await sleep(250);
  const len0 = await page.evaluate(() => history.length);
  const seen = [];
  for (const t of ['plan', 'guide', 'wallet', 'settings']) {
    await page.tap(`#nav [data-id=${t}]`); await page.waitForFunction(x => tab === x, t); await sleep(200);
    const info = await page.evaluate(() => ({ h1: document.querySelector('#content h1').textContent, cur: document.querySelector('#nav [aria-current=page]').dataset.id, map: !!document.getElementById('routeMap'), dates: document.querySelectorAll('#dates .date').length, ox: document.documentElement.scrollWidth - document.documentElement.clientWidth }));
    await page.tap('#nav [data-id=home]'); await page.waitForFunction(() => tab === 'home' && !!document.getElementById('routeMap')); await sleep(200);
    const back = await page.evaluate(() => ({ day, idx: history.state.idx, first: document.querySelector('.rm-stop').dataset.id }));
    seen.push(`${t}:${info.h1}/${info.cur}/넘침${info.ox} → 홈 day${back.day} idx${back.idx} ${back.first}`);
    if (!(info.cur === t && !info.map && info.ox <= 0 && back.day === 2 && back.idx === 0 && back.first === 'prep3')) seen.push('불일치');
  }
  rec(G, '일정·장소식당·바우처·설정에서 가운데 집 한 번', '네 화면 모두 3일차 지도로 복귀(첫 핀 prep3), 기록 위치 0, 가로 넘침 없음', seen.join(' | '), !seen.includes('불일치') && seen.length === 4);
  await page.tap('#nav [data-id=home]'); await page.tap('#nav [data-id=home]'); await page.tap('#nav [data-id=home]'); await sleep(200);
  const len1 = await page.evaluate(() => history.length);
  rec(G, '홈을 반복해서 누르기', '방문 기록이 늘지 않음', `history.length ${len0} → ${len1} (탭 왕복 4회 + 홈 3회)`, len1 <= len0 + 1);

  // 일정 = 4일 시간표
  await tabTo(page, 'plan');
  const plan = await page.evaluate(() => ({ heads: [...document.querySelectorAll('.plan-h')].map(h => h.textContent.replace(/\s+/g, ' ')), rows: [...document.querySelectorAll('.plan-day')].map(s => s.querySelectorAll('.stop').length), jump: document.querySelectorAll('.plan-jump .date').length, imgs: document.querySelectorAll('#content img').length, map: !!document.querySelector('#content .route-map'), cards: document.querySelectorAll('#content .shop-card').length }));
  rec(G, '일정 탭', '12월 26~29일 날짜 머리말 4개, 일정 12·13·21·7개, 날짜 바로가기 4개, 본문에 지도·사진·식당 카드 없음', JSON.stringify(plan), plan.heads.length === 4 && /12월 26일/.test(plan.heads[0]) && /12월 29일/.test(plan.heads[3]) && plan.rows.join() === EXPECT_ALL.join() && plan.jump === 4 && plan.imgs === 0 && !plan.map && plan.cards === 0);
  await shot(page, 'T2-plan-timetable');
  await page.tap('.plan-jump [data-id="3"]'); await sleep(300);
  const jumped = await page.evaluate(() => { const r = document.getElementById('plan3').getBoundingClientRect(); return Math.round(r.top); });
  rec(G, '시간표에서 12.29 바로가기', '4일차 머리말이 화면 위쪽(0~140px)에 옴', jumped + 'px', jumped >= 0 && jumped <= 140);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await sleep(150);
  const lastVis = await page.evaluate(() => { const rows = document.querySelectorAll('.plan-day .stop'); const r = rows[rows.length - 1].getBoundingClientRect(), n = document.getElementById('bottomwrap').getBoundingClientRect(); return { rowBottom: Math.round(r.bottom), navTop: Math.round(n.top) }; });
  rec(G, '맨 아래까지 스크롤', '마지막 일정(인천 도착)이 하단 탭에 가려지지 않음', JSON.stringify(lastVis), lastVis.rowBottom <= lastVis.navTop);

  // 상태 한 줄에서 설정으로
  await tabTo(page, 'home');
  await page.tap('#modeName'); await page.waitForFunction(() => tab === 'settings'); await sleep(250);
  const f1 = await page.evaluate(() => ({ focus: document.activeElement.id, top: Math.round(document.getElementById('setMode').getBoundingClientRect().top) }));
  await tabTo(page, 'home'); await page.tap('#offlinePill'); await page.waitForFunction(() => tab === 'settings'); await sleep(250);
  const f2 = await page.evaluate(() => ({ focus: document.activeElement.id, top: Math.round(document.getElementById('setOffline').getBoundingClientRect().top), secs: [...document.querySelectorAll('.set-sec > h2')].map(h => h.textContent), cards: document.querySelectorAll('.set-sec .home-card').length }));
  rec(G, '상태 줄의 모드 / 저장 상태 누르기', "모드 → 설정의 ‘이름과 사용 모드’, 저장 상태 → ‘오프라인 저장’으로 이동", `${JSON.stringify(f1)} · ${JSON.stringify(f2)}`, f1.focus === 'setMode' && f2.focus === 'setOffline' && f2.top < 300);
  rec(G, '설정 탭 구성', '이름과 사용 모드 / 일정 변경 내보내기 / 오프라인 저장, 모드 버튼 2개', f2.secs.join(' / ') + ' · 모드 버튼 ' + f2.cards, f2.secs.join() === '이름과 사용 모드,일정 변경 내보내기,오프라인 저장' && f2.cards === 2);

  // 홈 2일차 → 방생교 → 뒤로 / 앞으로 / 새로고침
  await tabTo(page, 'home'); await page.tap('#dates [data-id="1"]'); await sleep(250);
  await page.locator('.rm-stop[data-id=bridge]').scrollIntoViewIfNeeded(); await sleep(150);
  const y0 = await page.evaluate(() => window.scrollY);
  await page.tap('.rm-stop[data-id=bridge]'); await page.waitForSelector('#modal[open]'); await sleep(200);
  const head = await page.evaluate(() => ({ back: document.querySelector('.sheet-back').textContent, h2: document.querySelector('#body h2').textContent }));
  await page.goBack(); await page.waitForFunction(() => !document.getElementById('modal').open); await sleep(250);
  const b1 = await page.evaluate(() => ({ day, y: window.scrollY, focus: document.activeElement.dataset.id, tab }));
  await page.goForward(); await page.waitForSelector('#modal[open]'); await sleep(200);
  const fwd = await page.evaluate(() => document.querySelector('#body h2').textContent);
  await page.reload(); await page.waitForSelector('#modal[open]'); await sleep(300);
  const rel = await page.evaluate(() => ({ h2: document.querySelector('#body h2').textContent, day, tab }));
  await closeSheet(page); await sleep(200);
  const b2 = await page.evaluate(() => ({ day, y: window.scrollY }));
  rec(G, '홈 2일차 → 방생교 → 뒤로 → 앞으로 → 새로고침 → 닫기', '뒤로: 2일차·같은 스크롤·누른 핀 포커스 / 앞으로·새로고침: 방생교 상세 / 닫기: 2일차 같은 자리', `${JSON.stringify(head)} · 뒤로 ${JSON.stringify(b1)} (원래 y ${y0}) · 앞으로 ${fwd} · 새로고침 ${JSON.stringify(rel)} · 닫기 ${JSON.stringify(b2)}`, /방생교/.test(head.h2) && head.back.includes('2일차 지도') && b1.day === 1 && Math.abs(b1.y - y0) < 4 && b1.focus === 'bridge' && /방생교/.test(fwd) && /방생교/.test(rel.h2) && rel.day === 1 && b2.day === 1 && Math.abs(b2.y - y0) < 4);
  await page.evaluate(() => window.scrollTo(0, 0)); await page.tap('#dates [data-id="0"]'); await sleep(200);
}

/* ══ G. 장소식당(7-1절) ══ */
async function guideFlow(page, G) {
  await setMode(page, 'adult'); await tabTo(page, 'guide');
  if (await page.evaluate(() => scope) !== 'places') { await page.tap('.seg [data-id=places]'); await sleep(200); }
  let s = await page.evaluate(() => ({ pressed: document.querySelector('.seg [aria-pressed=true]').textContent, cards: document.querySelectorAll('.place-card').length, nanjing: (document.querySelector('.place-card[data-id=nanjing] .count') || {}).textContent, njCount: [...document.querySelectorAll('.place-card')].filter(c => /南京路步行街/.test(c.textContent)).length, hotel: [...document.querySelectorAll('.place-card[data-act=hotel]')].map(c => c.querySelector('.count').textContent), bridge: (document.querySelector('.place-card[data-id=bridge] .muted') || {}).textContent }));
  rec(G, '장소 목록', "‘장소’가 선택된 여행지 목록, 난징동루 보행가는 한 카드에 12.26 · 12.29, 숙소도 한 카드에 네 날짜, 방생교 카드에 지역(주가각)과 중국어 이름", JSON.stringify(s), s.pressed === '장소' && s.cards >= 25 && s.nanjing === '12.26 · 12.29' && s.njCount === 1 && s.hotel.length === 1 && s.hotel[0] === '12.26 · 12.27 · 12.28 · 12.29' && /주가각/.test(s.bridge) && /放生桥/.test(s.bridge));
  await shot(page, 'G1-places-list');
  const found = {};
  for (const q of ['ㅂㅅㄱ', '방생', '豫园', '숙소']) { await page.fill('#query', q); await sleep(150); found[q] = await page.evaluate(() => [...document.querySelectorAll('.place-card strong')].map(x => x.textContent.replace('★', ''))); }
  rec(G, "장소 검색: ‘ㅂㅅㄱ’·‘방생’·‘豫园’·‘숙소’", '방생교 / 방생교 / 예원 카드 / 숙소 카드', JSON.stringify(found), found['ㅂㅅㄱ'].some(t => t.includes('방생교')) && found['방생'].length === 1 && found['방생'][0].includes('방생교') && found['豫园'].some(t => t.includes('예원')) && found['숙소'].length === 1);
  await page.fill('#query', '방생'); await sleep(150);
  await page.tap('.place-card[data-id=bridge]'); await page.waitForSelector('#modal[open]'); await sleep(200);
  const pd = await page.evaluate(() => ({ back: document.querySelector('.sheet-back').textContent, h2: document.querySelector('#body h2').textContent, copy: document.querySelectorAll('#body .copy-btn').length, photo: document.querySelectorAll('#body .photo-strip, #body [data-act=photos]').length }));
  await closeSheet(page); await sleep(200);
  const pb = await page.evaluate(() => ({ q: document.getElementById('query').value, scope, n: document.querySelectorAll('.place-card').length, focus: document.activeElement.dataset.id }));
  rec(G, '장소 검색 → 방생교 상세 → 닫기', "기존 장소 상세(복사 버튼·사진)가 열리고, 닫으면 검색어 ‘방생’·결과 1곳·누른 카드 포커스 복원", `${JSON.stringify(pd)} → ${JSON.stringify(pb)}`, pd.back.includes('장소 목록') && /방생교/.test(pd.h2) && pd.copy >= 1 && pd.photo >= 1 && pb.q === '방생' && pb.scope === 'places' && pb.n === 1 && pb.focus === 'bridge');

  // 식당: 음식별
  await page.tap('.seg [data-id=food]'); await sleep(250);
  s = await page.evaluate(() => ({ pressed: document.querySelector('.seg [aria-pressed=true]').textContent, q: document.getElementById('query').value, groups: [...document.querySelectorAll('.food-group')].map(h => h.dataset.group), ids: [...document.querySelectorAll('#results .shop-card')].map(c => c.dataset.id) }));
  const dupIds = s.ids.filter((x, i) => s.ids.indexOf(x) !== i);
  rec(G, '식당 목록으로 전환', "‘식당’ 선택 표시, 장소 검색어(방생)는 식당 쪽에 따라오지 않음, 대표 음식 그룹(딤섬·훠궈·양꼬치·밀크티·디저트 포함), 같은 지점 중복 없음, 점도덕 두 지점은 각각", `${s.pressed} · 검색어 "${s.q}" · 그룹 ${s.groups.join(',')} · ${s.ids.length}곳 · 중복 ${dupIds.join(',') || '없음'}`, s.pressed === '식당' && s.q === '' && ['딤섬', '훠궈', '양꼬치', '밀크티', '디저트·간식', '성젠', '볶음요리'].every(g => s.groups.includes(g)) && !dupIds.length && s.ids.includes('dim') && s.ids.includes('dimXtd') && s.ids.length >= 30);
  const table = await page.evaluate(ids => Object.fromEntries(ids.map(id => { const c = document.querySelector('#results .shop-card[data-id=' + id + ']'); let h = c; while (h && !h.classList.contains('food-group')) h = h.previousElementSibling; return [id, [h ? h.dataset.group : '', (c.querySelector('.dish-line') || {}).textContent || '', c.querySelector('.name .muted').textContent, c.querySelector('strong').textContent]]; })), Object.keys(SHOP_TABLE));
  const tableOk = Object.entries(SHOP_TABLE).every(([id, [g, d]]) => table[id][0] === g && table[id][1] === d);
  rec(G, '식당 카드 3줄(7-1절 표의 6곳)', JSON.stringify(SHOP_TABLE), JSON.stringify(table), tableOk);
  rec(G, '페이다추 카드', "둘째 줄 ‘고추 돼지고기볶음 · 양배추볶음’, 셋째 줄 ‘정대광장 6층’, ‘메뉴와 주문’ 공통 부제 없음", JSON.stringify(table.fei), table.fei[1] === '고추 돼지고기볶음 · 양배추볶음' && table.fei[2] === '정대광장 6층' && !JSON.stringify(table).includes('메뉴와 주문'));
  await shot(page, 'G2-food-by-dish');
  await page.locator('.food-group[data-group="볶음요리"]').scrollIntoViewIfNeeded(); await page.evaluate(() => window.scrollBy(0, -80)); await sleep(150); await shot(page, 'G3-food-feidachu-row');

  // 홈 날짜와 무관
  const sets = [];
  for (let d = 0; d < 4; d++) { await tabTo(page, 'home'); await page.tap(`#dates [data-id="${d}"]`); await sleep(150); await tabTo(page, 'guide'); sets.push(await page.evaluate(() => ({ scope, ids: [...document.querySelectorAll('#results .shop-card')].map(c => c.dataset.id).join(), groups: [...document.querySelectorAll('.food-group')].map(h => h.dataset.group).join() }))); }
  rec(G, '홈 날짜를 1~4일차로 바꿔 가며 장소식당 열기', '네 번 모두 마지막에 고른 ‘식당’ 목록이 열리고 지점 ID 집합·순서·그룹이 같음', sets.map(x => x.scope + ':' + x.ids.split(',').length).join(' / '), sets.every(x => x.scope === 'food' && x.ids === sets[0].ids && x.groups === sets[0].groups));

  // 식당에서 '양꼬치' → 상세 → 뒤로
  await page.fill('#query', '양꼬치'); await sleep(200);
  const hit = await page.evaluate(() => [...document.querySelectorAll('#results .shop-card')].map(c => c.dataset.id));
  await page.tap('#results .shop-card[data-id=lamb]'); await page.waitForSelector('#modal[open]'); await sleep(250);
  const det = await page.evaluate(() => ({ back: document.querySelector('.sheet-back').textContent, h2: document.querySelector('#body h2').textContent, copy: document.querySelectorAll('#body .copy-btn').length, dishes: document.querySelectorAll('#body .dish').length, photos: (document.querySelector('#body .photo-strip, #body [data-act=photos]') || {}).textContent || '', ate: document.querySelectorAll('#ateBox [data-act=ateDay][aria-pressed=true]').length }));
  await page.goBack(); await page.waitForFunction(() => !document.getElementById('modal').open); await sleep(250);
  const fb = await page.evaluate(() => ({ q: document.getElementById('query').value, scope, ids: [...document.querySelectorAll('#results .shop-card')].map(c => c.dataset.id).join(), group: [...document.querySelectorAll('.food-group')].map(h => h.dataset.group).join(), focus: document.activeElement.dataset.id }));
  await page.reload(); await page.waitForSelector('#query'); await sleep(300);
  const fr = await page.evaluate(() => ({ tab, scope, q: document.getElementById('query').value, n: document.querySelectorAll('#results .shop-card').length }));
  rec(G, "식당에서 ‘양꼬치’ → 헌지우이첸 상세 → 뒤로 → 새로고침", '검색 1곳(lamb) → 상세에 복사·주문·사진 3장, 먹은 날은 직접 고름(미선택) → 뒤로: 검색어·그룹(양꼬치)·포커스 복원 → 새로고침에도 같은 목록', `${hit.join()} · ${JSON.stringify(det)} → ${JSON.stringify(fb)} → ${JSON.stringify(fr)}`, hit.join() === 'lamb' && det.back.includes('식당 목록') && det.copy === 2 && det.dishes >= 3 && /3장/.test(det.photos) && det.ate === 0 && fb.q === '양꼬치' && fb.scope === 'food' && fb.ids === 'lamb' && fb.group === '양꼬치' && fb.focus === 'lamb' && fr.tab === 'guide' && fr.scope === 'food' && fr.q === '양꼬치' && fr.n === 1);
  const alias = {};
  for (const q of ['양배추볶음', 'ㅍㅇㄷㅊ', '훠궈', 'CHAGEE', '동북인가', '둥베이런자']) { await page.fill('#query', q); await sleep(150); alias[q] = await page.evaluate(() => [...document.querySelectorAll('#results .shop-card')].map(c => c.dataset.id).join()); }
  rec(G, '식당 검색: 메뉴명·초성·그룹·영문·별칭', '양배추볶음→fei, ㅍㅇㄷㅊ→fei, 훠궈→hotpot, CHAGEE→chagee, 동북인가·둥베이런자→dongbei', JSON.stringify(alias), alias['양배추볶음'] === 'fei' && alias['ㅍㅇㄷㅊ'] === 'fei' && alias['훠궈'].split(',').includes('hotpot') && alias['CHAGEE'] === 'chagee' && alias['동북인가'] === 'dongbei' && alias['둥베이런자'] === 'dongbei');
  await page.fill('#query', '양꼬치'); await sleep(100);
  await page.tap('.seg [data-id=places]'); await sleep(200); const qp = await page.inputValue('#query');
  await page.tap('.seg [data-id=food]'); await sleep(200); const qf = await page.inputValue('#query');
  rec(G, '장소 ↔ 식당 전환 시 검색어', "장소는 ‘방생’, 식당은 ‘양꼬치’를 각각 기억", `장소 "${qp}" / 식당 "${qf}"`, qp === '방생' && qf === '양꼬치');
  await page.fill('#query', ''); await sleep(100); await page.tap('.seg [data-id=places]'); await sleep(150); await page.fill('#query', ''); await sleep(100);
}

/* ══ I. 그림 배치(8-1·8-3절) ══ */
async function artFlow(page, G) {
  await setMode(page, 'adult'); await tabTo(page, 'home');
  const pins = [], neutral = [], covers = [];
  for (let d = 0; d < 4; d++) {
    await page.tap(`#dates [data-id="${d}"]`); await sleep(250);
    const r = await page.evaluate(async meals => { const a = [...document.querySelectorAll('#routeMap img.rm-custom')]; await Promise.all(a.map(i => i.decode().catch(() => {}))); return { art: a.map(i => i.getAttribute('src').split('/').pop().replace('.webp', '') + (i.naturalWidth > 0 ? '' : '(깨짐)')), neutral: meals.map(id => { const b = document.querySelector('.rm-stop[data-id=' + id + '] .rm-pin'); return id + ':' + (b && b.querySelector('svg') && !b.querySelector('img') ? '기호' : '그림'); }), cover: (() => { const i = document.querySelector('.cover-btn img'); return i.getAttribute('src').split('/').pop() + ':' + i.naturalWidth; })(), paper: getComputedStyle(document.getElementById('routeMap')).backgroundImage.includes('route-paper.webp') }; }, NEUTRAL_MEALS[d]);
    pins.push(r.art.join()); neutral.push(...r.neutral); covers.push(r.cover + (r.paper ? '' : '(종이 없음)'));
  }
  rec(G, '지도 핀 그림(1~4일차)', EXPECT_ART.map(a => a.join()).join(' | '), pins.join(' | '), pins.every((p, i) => p === EXPECT_ART[i].join()));
  rec(G, "‘어디서 먹을까’ 끼니 핀", '정대광장 점심·와이탄 저녁·강변 점심·BFC 저녁·파크 저녁은 중립 식사 기호', neutral.join(', '), neutral.length === 5 && neutral.every(n => n.endsWith('기호')));
  rec(G, '날짜별 표지 그림과 지도 종이', COVERS.map(c => c + ':640').join(', ') + ' · 지도 배경 route-paper.webp', covers.join(', '), covers.every((c, i) => c === COVERS[i] + ':640'));
  const paperOk = await page.evaluate(async () => { const r = await fetch('media/art/route-paper.webp'); const b = await createImageBitmap(await r.blob()); return b.width + '×' + b.height; }).catch(e => String(e));
  await page.tap('#dates [data-id="1"]'); await sleep(200);
  const pinBox = await page.evaluate(() => { const lab = [...document.querySelectorAll('.rm-label')].map(l => getComputedStyle(l).backgroundColor); return [...new Set(lab)].join(); });
  rec(G, '지도 종이 그림 위의 핀·이름', '종이 그림이 열리고(560×1003), 이름표는 불투명한 밝은 바탕이라 글자가 가려지지 않음', `${paperOk} · 이름표 바탕 ${pinBox}`, paperOk === '560×1003' && pinBox === 'rgb(255, 253, 243)');
  await page.tap('.cover-btn'); await page.waitForSelector('#artImage'); await sleep(200);
  const cv = await page.evaluate(async () => { const i = document.getElementById('artImage'); await i.decode(); return { title: document.querySelector('#body h2').textContent, src: i.getAttribute('src').split('/').pop(), w: i.naturalWidth, shown: Math.round(i.getBoundingClientRect().width), back: document.querySelector('.sheet-back').textContent }; });
  await shot(page, 'I1-day2-cover-open');
  await closeSheet(page); await sleep(150);
  const stay = await page.evaluate(() => ({ day, map: !!document.getElementById('routeMap') }));
  rec(G, '2일차 표지 누르기', '주가각 그림이 크게 열리고(원본 640px), 닫으면 2일차 지도 그대로. 핀은 계속 눌림', `${JSON.stringify(cv)} → ${JSON.stringify(stay)}`, cv.src === COVERS[1] && cv.w === 640 && cv.shown >= 280 && /주가각/.test(cv.title) && stay.day === 1 && stay.map);
  await page.tap('#dates [data-id="0"]'); await sleep(200); await shot(page, 'I0-home-adult-day1'); await shot(page, 'I0-home-adult-day1-full', true);

  // 지점 그림: 검색 결과 · 끼니 후보 · 식당 목록 · 상세가 같은 그림
  const iconAt = (sel) => page.evaluate(s => { const c = document.querySelector(s); if (!c) return '없음'; const i = c.querySelector('img.shop-ico, img.shop-icon') || (c.matches('img') ? c : null); if (i) return i.getAttribute('src').split('/').pop().replace('.webp', '') + (i.naturalWidth > 0 ? '' : '(깨짐)'); return c.querySelector('span.shop-ico, span.shop-icon') ? '기호' : '없음'; }, sel);
  const got = {};
  await tabTo(page, 'guide'); if (await page.evaluate(() => scope) !== 'food') { await page.tap('.seg [data-id=food]'); await sleep(200); }
  await page.fill('#query', ''); await sleep(150);
  await page.evaluate(async () => { await Promise.all([...document.querySelectorAll('#results img')].map(i => i.decode().catch(() => {}))); });
  for (const id of [...Object.keys(SHOP_ICON), 'hopeKaweh', 'laoji']) got[id] = [await iconAt(`#results .shop-card[data-id=${id}]`)];
  for (const id of [...Object.keys(SHOP_ICON), 'hopeKaweh']) {
    await page.locator(`#results .shop-card[data-id=${id}]`).scrollIntoViewIfNeeded(); await page.tap(`#results .shop-card[data-id=${id}]`); await page.waitForSelector('#modal[open]'); await sleep(200);
    await page.evaluate(async () => { await Promise.all([...document.querySelectorAll('#body img.shop-icon')].map(i => i.decode().catch(() => {}))); });
    got[id].push(await page.evaluate(() => { const i = document.querySelector('#body img.shop-icon'); return i ? i.getAttribute('src').split('/').pop().replace('.webp', '') + (i.naturalWidth > 0 ? '' : '(깨짐)') : (document.querySelector('#body span.shop-icon') ? '기호' : '없음'); }));
    if (id === 'crab') await shot(page, 'I4-crab-detail-icon'); if (id === 'dashidai') await shot(page, 'I5-noodle-detail-icon'); if (id === 'chagee') await shot(page, 'I6-chagee-detail-icon'); if (id === 'yang') await shot(page, 'I7-shengjian-detail-icon');
    await closeSheet(page); await sleep(120);
  }
  const iconOk = Object.entries(SHOP_ICON).every(([id, f]) => got[id][0] === f && got[id][1] === f);
  rec(G, '식당 목록과 지점 상세의 대표 음식 그림', JSON.stringify(SHOP_ICON) + ' · 공항 HOPE KAWEH·라오지탕은 중립 기호', JSON.stringify(got), iconOk && got.hopeKaweh[0] === '기호' && got.hopeKaweh[1] !== 'food-noodles' && got.laoji[0] === '기호');
  for (const [g, slug] of [['양꼬치', 'lamb'], ['훠궈', 'hotpot'], ['성젠', 'shengjian'], ['게살 요리', 'crab'], ['국수', 'noodles'], ['밀크티', 'milktea']]) { await page.locator(`.food-group[data-group="${g}"]`).scrollIntoViewIfNeeded(); await page.evaluate(() => window.scrollBy(0, -70)); await sleep(120); await shot(page, 'I3-list-' + slug); }

  // 홈 검색 '양꼬치' · 1일차 저녁 후보 · 난징동루
  await tabTo(page, 'home'); await page.tap('#dates [data-id="0"]'); await sleep(150);
  await page.fill('#placeQuery', '양꼬치'); await sleep(250);
  const sIcon = await iconAt('#searchResults .shop-card[data-id=lamb]'); const sLine = await page.evaluate(() => { const c = document.querySelector('#searchResults .shop-card[data-id=lamb]'); return [c.querySelector('strong').textContent, c.querySelector('.dish-line').textContent].join(' / '); });
  await shot(page, 'I2-search-lamb');
  await page.tap('#searchResults .shop-card[data-id=lamb]'); await page.waitForSelector('#modal[open]'); await sleep(200);
  const dIcon = await page.evaluate(() => document.querySelector('#body img.shop-icon').getAttribute('src').split('/').pop().replace('.webp', '')); const dName = await page.textContent('#body h2');
  await shot(page, 'I2-lamb-detail');
  await closeSheet(page); await page.tap('[data-act=searchClear]'); await sleep(150);
  await page.locator('.rm-stop[data-id=dinner1]').scrollIntoViewIfNeeded(); await page.tap('.rm-stop[data-id=dinner1]'); await page.waitForSelector('#modal[open]'); await sleep(200);
  const d1 = await page.evaluate(() => [...document.querySelectorAll('#body .shop-card')].map(c => c.dataset.id + ':' + ((c.querySelector('img.shop-ico') || {}).src || '기호').split('/').pop().replace('.webp', '')));
  await shot(page, 'I2-dinner1-candidates'); await closeSheet(page);
  await page.locator('.rm-stop[data-id=nanjing]').scrollIntoViewIfNeeded(); await page.tap('.rm-stop[data-id=nanjing]'); await page.waitForSelector('#modal[open]'); await sleep(200);
  const nj = await page.evaluate(() => [...document.querySelectorAll('#body .shop-card')].map(c => c.dataset.id + ':' + ((c.querySelector('img.shop-ico') || {}).src || '기호').split('/').pop().replace('.webp', '')));
  await closeSheet(page);
  rec(G, "어른용 ‘양꼬치’ 검색 → 상세, 1일차 저녁 후보, 난징동루 산책", '검색·상세·저녁 후보·난징동루에서 헌지우이첸은 모두 꼬치 그림(food-lamb-skewers), 지점명 동일', `검색 ${sIcon} (${sLine}) · 상세 ${dIcon} (${dName}) · 저녁 후보 ${d1.join(',')} · 난징동루 ${nj.join(',')}`, sIcon === 'food-lamb-skewers' && dIcon === 'food-lamb-skewers' && sLine.startsWith(dName) && d1.includes('lamb:food-lamb-skewers') && d1.includes('crab:food-crab-noodles') && d1.includes('yang:food-shengjian') && nj.includes('lamb:food-lamb-skewers') && nj.includes('ytDumpling:food-shengjian'));
  await page.locator('.rm-stop[data-id=lunch1]').scrollIntoViewIfNeeded(); await page.tap('.rm-stop[data-id=lunch1]'); await page.waitForSelector('#modal[open]'); await sleep(200);
  const l1 = await page.evaluate(() => [...document.querySelectorAll('#body .shop-card')].map(c => c.dataset.id + ':' + ((c.querySelector('img.shop-ico') || {}).src || '기호').split('/').pop().replace('.webp', '') + ':' + (c.querySelector('.dish-line') || {}).textContent));
  await shot(page, 'I2-lunch1-fei-vs-dim'); await closeSheet(page);
  rec(G, '정대광장 점심 안의 두 지점', '페이다추는 볶음 웍, 점도덕은 딤섬 찜통, 페이다추 줄에 ‘고추 돼지고기볶음 · 양배추볶음’', l1.join(' | '), l1[0] === 'fei:food-stirfry:고추 돼지고기볶음 · 양배추볶음' && l1[1].startsWith('dim:meal-icon:'));
  await page.tap('#dates [data-id="2"]'); await sleep(200);
  await page.locator('.rm-stop[data-id=hotpot]').scrollIntoViewIfNeeded(); await sleep(100); await shot(page, 'I2-day3-hotpot-pin');
  await page.tap('.rm-stop[data-id=hotpot]'); await page.waitForSelector('#modal[open]'); await sleep(200);
  const hp = await page.evaluate(() => [...document.querySelectorAll('#body .shop-card[data-id=hotpot] img.shop-ico')].map(i => i.getAttribute('src').split('/').pop()).join());
  await closeSheet(page); await page.tap('#dates [data-id="0"]'); await sleep(150);
  rec(G, '3일차 좌정우원', '일정 핀·일정 상세의 지점 줄 모두 훠궈 냄비', '핀 ' + EXPECT_ART[2][3] + ' · 지점 줄 ' + hp, pins[2].split(',')[3] === 'food-hotpot' && hp.includes('food-hotpot.webp'));

  // 설정의 모드 그림
  await tabTo(page, 'settings');
  const setArt = await page.evaluate(async () => { const a = [...document.querySelectorAll('.set-sec .home-card')]; await Promise.all(a.map(c => c.querySelector('img').decode())); return a.map(c => { const i = c.querySelector('img'), r = i.getBoundingClientRect(); return c.dataset.id + ':' + i.getAttribute('src').split('/').pop() + ':' + i.naturalWidth + ':' + Math.round(r.width) + '×' + Math.round(r.height) + ':' + c.querySelector('b').textContent + ':' + c.getAttribute('aria-pressed'); }); });
  await shot(page, 'I8-settings-mode-art');
  rec(G, '설정의 모드 선택 그림', '어른용 = home-adult-notebook.webp, 아이용 = home-kids-sketchbook.webp(기차), 48~64px 정사각형, 글자 ‘어른용/아이용’, 선택 표시', setArt.join(' | '), setArt[0].startsWith('adult:home-adult-notebook.webp:192:64×64:어른용:true') && setArt[1].startsWith('kid:home-kids-sketchbook.webp:192:64×64:아이용:false'));
  const sums = ['media/icons/home-adult-notebook.webp', 'media/icons/home-kids-sketchbook.webp'].map(f => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, f))).digest('hex').slice(0, 12));
  rec(G, '모드 그림이 새 판본인지(v2.4와 다른 파일)', V24 ? 'v2.4의 두 파일과 SHA-256이 다름' : 'v2.4 폴더 없이 실행', sums.join(', ') + (V24 ? ' vs ' + ['media/icons/home-adult-notebook.webp', 'media/icons/home-kids-sketchbook.webp'].map(f => crypto.createHash('sha256').update(fs.readFileSync(path.join(V24, f))).digest('hex').slice(0, 12)).join(', ') : ''), V24 ? ['media/icons/home-adult-notebook.webp', 'media/icons/home-kids-sketchbook.webp'].every(f => !fs.readFileSync(path.join(root, f)).equals(fs.readFileSync(path.join(V24, f)))) : null);
}

/* ══ K. 아이용(0절·8-2절) ══ */
async function kidFlow(page, G) {
  await setMode(page, 'kid'); await tabTo(page, 'home'); await page.tap('#dates [data-id="0"]'); await sleep(200);
  const before = await page.evaluate(() => JSON.stringify([localStorage.getItem('shMealDraft:lamb'), localStorage.getItem('shTripAte'), localStorage.getItem('shTripTimes')]));
  const hm = await page.evaluate(() => ({ dates: [...document.querySelectorAll('#dates .date')].map(b => b.textContent.replace(/\s+/g, ' ').trim()), status: document.getElementById('modeName').textContent, map: !!document.getElementById('routeMap'), shortcuts: document.querySelectorAll('.field-shortcut').length, label: document.querySelector('.rm-chip[data-id=maglev] b').textContent, ox: document.documentElement.scrollWidth - document.documentElement.clientWidth }));
  rec(G, '아이용 홈', "쉬운 날짜 이름(첫째 날 12.26 …), 세로 지도, 하단에 ‘아이용’, 어른용 바로가기·긴 설명 없음", JSON.stringify(hm), hm.dates[0] === '첫째 날 12.26' && hm.dates[3] === '넷째 날 12.29' && hm.status === '아이용' && hm.map && hm.shortcuts === 0 && hm.ox <= 0);
  await shot(page, 'K0-home-kid-day1'); await shot(page, 'K0-home-kid-day1-full', true);

  // 검색 → 양꼬치 사진 3장
  await page.fill('#placeQuery', '양꼬치'); await sleep(250);
  await page.tap('#searchResults .shop-card[data-id=lamb]'); await page.waitForSelector('#modal[open]'); await sleep(350);
  const k1 = await page.evaluate(async () => { const imgs = [...document.querySelectorAll('#kidPhotos img')]; await Promise.all(imgs.map(i => i.decode().catch(() => {}))); return { title: document.getElementById('sheetTitle').textContent, back: document.querySelector('.sheet-back').textContent, photos: imgs.map(i => i.getAttribute('src').split('/').pop() + ':' + (i.naturalWidth > 0)), count: document.getElementById('kidPhotoCount').textContent, caps: [...document.querySelectorAll('#kidPhotos figcaption')].map(f => f.textContent), icon: document.querySelector('.kid-shophead img').getAttribute('src').split('/').pop(), prep: document.getElementById('body').textContent.includes('준비 중'), line: document.querySelector('.kid-lede').textContent, play: document.querySelectorAll('#kidPlayBtn').length, order: document.querySelectorAll('#body .dish, #body .order-bar, #body [data-ate]').length }; });
  await shot(page, 'K1-kid-lamb-photo1');
  rec(G, "아이용 홈에서 ‘양꼬치’ 검색 → 헌지우이첸", "사진 3장(01-l39·02-l40·03-l46)이 모두 열리고 ‘1 / 3’, ‘준비 중’ 문구 없음, 꼬치 그림과 한 문장, 무반응 듣기 버튼·주문 칸 없음", JSON.stringify(k1), k1.photos.join() === '01-l39.webp:true,02-l40.webp:true,03-l46.webp:true' && k1.count === '1 / 3' && !k1.prep && k1.icon === 'food-lamb-skewers.webp' && k1.line.length > 5 && k1.play === 0 && k1.order === 0 && k1.back.includes('검색 결과') && k1.caps.length === 3);
  await page.tap('[data-act=kidPhoto][data-id="1"]'); await sleep(700);
  const c2 = await page.textContent('#kidPhotoCount'); await shot(page, 'K1-kid-lamb-photo2');
  await page.tap('[data-act=kidPhoto][data-id="1"]'); await sleep(700);
  const c3 = await page.evaluate(() => ({ count: document.getElementById('kidPhotoCount').textContent, left: Math.round(document.getElementById('kidPhotos').scrollLeft / document.getElementById('kidPhotos').clientWidth) })); await shot(page, 'K1-kid-lamb-photo3');
  await page.tap('[data-act=kidPhoto][data-id="-1"]'); await sleep(700);
  rec(G, '양꼬치 사진 넘기기', '다음 → 2 / 3 → 다음 → 3 / 3(셋째 사진 위치) → 이전 → 2 / 3', `${c2} → ${JSON.stringify(c3)} → ${await page.textContent('#kidPhotoCount')}`, c2 === '2 / 3' && c3.count === '3 / 3' && c3.left === 2 && await page.textContent('#kidPhotoCount') === '2 / 3');
  await page.tap('#body [data-act=food][data-id=lamb]'); await page.waitForSelector('#body .dish'); await sleep(250);
  const ad = await page.evaluate(() => ({ title: document.getElementById('sheetTitle').textContent, photos: (document.querySelector('#body .photo-strip, #body [data-act=photos]') || {}).textContent || '', copy: document.querySelectorAll('#body .copy-btn').length, dishes: document.querySelectorAll('#body .dish').length, mode, name: document.getElementById('modeName').textContent }));
  await page.tap('#modal [data-act=back]'); await page.waitForSelector('#kidPhotos'); await sleep(500);
  const bk = await page.evaluate(() => ({ count: document.getElementById('kidPhotoCount').textContent, left: Math.round(document.getElementById('kidPhotos').scrollLeft / document.getElementById('kidPhotos').clientWidth), focus: document.activeElement.textContent }));
  await closeSheet(page); await sleep(250);
  const sr = await page.evaluate(() => ({ q: document.getElementById('placeQuery').value, hits: document.querySelectorAll('#searchResults .search-hit').length, focus: document.activeElement.dataset.id }));
  rec(G, '사진 2번에서 어른용 안내 → 뒤로 → 닫기', '어른용 안내에 같은 사진 3장·복사·주문이 있고 아이 모드 유지 → 뒤로: 보던 2 / 3 사진·누른 버튼 포커스 → 닫기: 검색어와 결과로 복귀', `${JSON.stringify(ad)} → ${JSON.stringify(bk)} → ${JSON.stringify(sr)}`, /3장/.test(ad.photos) && ad.copy === 2 && ad.dishes >= 3 && ad.mode === 'kid' && bk.count === '2 / 3' && bk.left === 1 && bk.focus.includes('어른용 안내') && sr.q === '양꼬치' && sr.hits === 1 && sr.focus === 'lamb');
  await page.tap('[data-act=searchClear]'); await sleep(150);

  // 장소식당 → 식당 → 양꼬치도 같은 카드
  await tabTo(page, 'guide'); if (await page.evaluate(() => scope) !== 'food') { await page.tap('.seg [data-id=food]'); await sleep(200); }
  await page.fill('#query', '양꼬치'); await sleep(200); await page.tap('#results .shop-card[data-id=lamb]'); await page.waitForSelector('#kidPhotos'); await sleep(300);
  const g1 = await page.evaluate(() => ({ n: document.querySelectorAll('#kidPhotos img').length, back: document.querySelector('.sheet-back').textContent, prep: document.getElementById('body').textContent.includes('준비 중') }));
  await closeSheet(page); await page.fill('#query', ''); await sleep(100);
  // 지도에서: 난징동루(사진 1장) · 정문(사진 1장 + 성 그림)
  rec(G, '아이용 장소식당 → 식당 → 양꼬치', '검색과 같은 사진 3장 카드, 뒤로 버튼은 ‘식당 목록’', JSON.stringify(g1), g1.n === 3 && g1.back.includes('식당 목록') && !g1.prep);
  const noPhoto = await (async () => { await page.fill('#query', '페이다추'); await sleep(150); await page.tap('#results .shop-card[data-id=fei]'); await page.waitForSelector('#modal[open]'); await sleep(250); const r = await page.evaluate(() => ({ text: (document.getElementById('kidNoPhoto') || {}).textContent, prep: document.getElementById('body').textContent.includes('준비 중'), adult: document.querySelectorAll('#body [data-act=food][data-id=fei]').length, icon: document.querySelector('.kid-shophead img').getAttribute('src').split('/').pop() })); await closeSheet(page); await page.fill('#query', ''); return r; })();
  rec(G, '사진이 없는 식당(페이다추)의 아이용 카드', "음식 그림(볶음 웍)·이름·‘어른용 안내 보기’만, ‘준비 중’ 대신 사진이 아직 없다고 표시", JSON.stringify(noPhoto), noPhoto.icon === 'food-stirfry.webp' && noPhoto.adult === 1 && !noPhoto.prep && /사진은 아직 없어요/.test(noPhoto.text));

  // 아이용 그림 6종
  await tabTo(page, 'home');
  const arts = [];
  for (const [id, file, how] of KID_ART) {
    await page.evaluate(i => { openSheet('kid', i); }, id); await page.waitForSelector('#modal[open]'); await sleep(350);
    const r = await page.evaluate(async ([file, how]) => { const img = [...document.querySelectorAll('#body .kid-artbtn img, #body .kid-artopen img')].find(i => i.getAttribute('src').endsWith(file)); if (!img) return { found: false }; await img.decode().catch(() => {}); const photos = document.getElementById('kidPhotos'); return { found: true, ok: img.naturalWidth > 0, label: img.closest('section, .kid-artrow').textContent.trim().slice(0, 16), afterPhotos: photos ? !!(photos.compareDocumentPosition(img) & Node.DOCUMENT_POSITION_FOLLOWING) : null, photoN: document.querySelectorAll('#kidPhotos img').length, inline: !!img.closest('.kid-artbtn') }; }, [file, how]);
    if (r.found) { await page.locator('#body [data-act=art]').first().scrollIntoViewIfNeeded(); await sleep(120); if (id === 'break3' || id === 'pearl' || id === 'disney') await shot(page, 'K3-kid-' + id + '-card'); await page.locator('#body [data-act=art]').first().tap(); await page.waitForSelector('#artImage'); await sleep(250); r.open = await page.evaluate(async f => { const i = document.getElementById('artImage'); await i.decode().catch(() => {}); return i.getAttribute('src').endsWith(f) && i.naturalWidth > 0 ? i.naturalWidth : 0; }, file); await shot(page, 'K3-art-' + id); await page.tap('#modal [data-act=back]'); await page.waitForFunction(() => sheet && sheet[0] === 'kid'); await sleep(200); r.backTitle = await page.textContent('#sheetTitle'); }
    arts.push([id, file, how, r]); await closeSheet(page); await sleep(120);
  }
  rec(G, '아이용 그림 6종이 열리는 화면(8-3절)', '출국 항공편=비행기 선화, 동방명주=탑 스케치북(카드에 바로), 나룻배=배 선화, 디즈니 정문=성 선화, 핫 퍼슈트=순찰차 선화, 주토피아 거리=발자국(실제 사진 아래) — 모두 크게 열리고 뒤로 가면 같은 아이 카드', arts.map(([id, f, how, r]) => `${id}:${r.found ? (r.ok ? '열림' : '깨짐') + '/' + (r.inline ? 'inline' : 'open') + '/크게' + r.open + (r.afterPhotos === null ? '' : '/사진뒤' + r.afterPhotos) : '없음'}`).join(' | '), arts.every(([id, f, how, r]) => r.found && r.ok && r.open > 0 && r.inline === (how === 'inline') && r.backTitle.startsWith('아이용')) && arts.find(a => a[0] === 'break3')[3].afterPhotos === true && arts.find(a => a[0] === 'break3')[3].photoN === 4);

  // 자기부상열차: 사진 4장 · 듣기 · 놀이 고르기 · 색칠 문구 · 세 언어
  await page.tap('.rm-chip[data-id=maglev]'); await page.waitForSelector('#kidPlayBtn'); await sleep(300);
  const m0 = await page.evaluate(() => ({ photos: document.querySelectorAll('#kidPhotos img').length, colorHidden: document.getElementById('kidPlayColor').hidden, traceHidden: document.getElementById('kidPlayTrace').hidden, plays: [...document.querySelectorAll('.kid-play')].map(b => b.textContent.trim() + ':' + b.getAttribute('aria-pressed')), prep: document.getElementById('body').textContent.includes('사진 준비') }));
  await shot(page, 'K2-kid-maglev');
  await page.tap('[data-act=kidPhoto][data-id="1"]'); await sleep(700);
  await page.tap('#kidPlayBtn'); await sleep(1200);
  const au = await page.evaluate(() => { const a = document.getElementById('kidAudio'); return { t: +a.currentTime.toFixed(2), paused: a.paused, btn: document.getElementById('kidPlayBtn').textContent, err: a.error ? a.error.code : null }; });
  await page.tap('#kidPlayBtn'); await sleep(250);
  const au2 = await page.evaluate(() => ({ paused: document.getElementById('kidAudio').paused, btn: document.getElementById('kidPlayBtn').textContent }));
  rec(G, '기차 카드 첫 모습', "사진 4장, 색칠판·따라쓰기판은 접혀 있고 ‘색칠하기’·‘따라쓰기’ 버튼 두 개", JSON.stringify(m0), m0.photos === 4 && m0.colorHidden && m0.traceHidden && m0.plays.length === 2 && m0.plays.every(p => p.endsWith('false')) && !m0.prep);
  rec(G, '둘째 사진에서 듣기 → 멈추기', '재생 위치 > 0.5초·버튼이 멈춤으로 바뀜 → 다시 누르면 멈춤', `${JSON.stringify(au)} → ${JSON.stringify(au2)}`, au.t > 0.5 && !au.paused && au.err === null && /멈춤/.test(au.btn) && au2.paused && /듣기/.test(au2.btn));
  await page.tap('[data-act=kidPlayMode][data-id=color]'); await sleep(300);
  await page.waitForFunction(() => document.getElementById('kidColoring').dataset.ready === '1');
  const pal = await page.evaluate(() => { const b = [...document.querySelectorAll('.kid-palette button')].map(x => x.getBoundingClientRect()); return { n: b.length, rows: new Set(b.map(r => Math.round(r.top))).size, min: Math.round(Math.min(...b.map(r => Math.min(r.width, r.height)))), traceHidden: document.getElementById('kidPlayTrace').hidden, ox: document.documentElement.scrollWidth - 360 }; });
  await page.tap('[data-act=kidColor][data-id="#27408b"]'); await page.locator('.kid-region', { hasText: '옆 창문' }).tap(); await sleep(250);
  const msg1 = await page.textContent('#kidFillStatus');
  await page.tap('[data-act=kidColor][data-id="#8ecdf0"]'); await page.locator('.kid-region', { hasText: '앞 유리' }).tap(); await sleep(250);
  const msg2 = await page.textContent('#kidFillStatus');
  await shot(page, 'K2-kid-maglev-coloring');
  rec(G, '색칠하기를 고른 뒤', '색칠판만 펼쳐짐, 색 20개 5개씩 4줄·누르는 칸 44px 이상, 가로 넘침 없음', JSON.stringify(pal), pal.n === 20 && pal.rows === 4 && pal.min >= 44 && pal.traceHidden && pal.ox <= 0);
  rec(G, '색칠 안내 문구(0절)', "‘옆 창문을 남색으로 칠했어요.’ / ‘앞 유리를 하늘로 칠했어요.’", `${msg1} / ${msg2}`, msg1 === '옆 창문을 남색으로 칠했어요.' && msg2 === '앞 유리를 하늘로 칠했어요.');
  const px = () => page.evaluate(() => { const g = (x, y) => [...document.getElementById('kidColoring').getContext('2d').getImageData(x, y, 1, 1).data].slice(0, 3).join(','); return g(451, 369) + ' / ' + g(265, 352); });
  const p1 = await px();
  await page.tap('[data-act=kidPlayMode][data-id=trace]'); await sleep(300);
  const tr0 = await page.evaluate(() => ({ colorHidden: document.getElementById('kidPlayColor').hidden, langs: [...document.querySelectorAll('.kid-langs button')].map(b => b.textContent.trim() + ':' + b.getAttribute('aria-pressed')), word: document.getElementById('kidTrace').dataset.word }));
  const box = await page.locator('#kidTrace').boundingBox();
  const stroke = async () => { await page.mouse.move(box.x + 60, box.y + 60); await page.mouse.down(); await page.mouse.move(box.x + 160, box.y + 110, { steps: 4 }); await page.mouse.up(); await sleep(120); };
  await page.locator('#kidTrace').scrollIntoViewIfNeeded(); const box2 = await page.locator('#kidTrace').boundingBox(); box.x = box2.x; box.y = box2.y;
  await stroke(); await stroke();
  await page.tap('[data-act=kidLang][data-id=en]'); await sleep(200); await stroke();
  const en = await page.evaluate(() => ({ word: document.getElementById('kidTrace').dataset.word, strokes: document.getElementById('kidTrace').dataset.strokes, fit: document.getElementById('kidTrace').dataset.fit }));
  await page.tap('[data-act=kidLang][data-id=zh]'); await sleep(200);
  const zh = await page.evaluate(() => ({ word: document.getElementById('kidTrace').dataset.word, strokes: document.getElementById('kidTrace').dataset.strokes, fit: document.getElementById('kidTrace').dataset.fit }));
  await shot(page, 'K2-kid-maglev-trace-zh');
  await page.tap('[data-act=kidLang][data-id=en]'); await sleep(150); await page.tap('[data-act=kidResetTrace]'); await sleep(150);
  const en2 = await page.evaluate(() => document.getElementById('kidTrace').dataset.strokes);
  await page.tap('[data-act=kidLang][data-id=ko]'); await sleep(200);
  const ko = await page.evaluate(() => ({ word: document.getElementById('kidTrace').dataset.word, strokes: document.getElementById('kidTrace').dataset.strokes }));
  await page.tap('[data-act=kidPlayMode][data-id=color]'); await sleep(250);
  const p2 = await px(); const cnt = await page.textContent('#kidPhotoCount');
  rec(G, '따라쓰기: 한글 2획 → 영어 1획 → 중국어 → 영어만 지우기 → 한글', '한글 · 기차 / 영어 · train / 중국어 · 火车, 영어·중국어 글자가 판 안에 맞음, 영어만 0획이 되고 한글 2획은 남음', `${JSON.stringify(tr0)} · en ${JSON.stringify(en)} · zh ${JSON.stringify(zh)} · en 지움 ${en2} · ko ${JSON.stringify(ko)}`, tr0.colorHidden && tr0.langs.join() === '한글 · 기차:true,영어 · train:false,중국어 · 火车:false' && en.word === 'train' && en.strokes === '1' && en.fit === 'true' && zh.word === '火车' && zh.strokes === '0' && zh.fit === 'true' && en2 === '0' && ko.word === '기차' && ko.strokes === '2');
  rec(G, '놀이·언어를 오간 뒤', '칠한 색(옆 창문 남색 39,64,139 · 앞 유리 하늘 142,205,240)과 보던 사진 2 / 4가 그대로', `${p1} → ${p2} · 사진 ${cnt}`, p1 === '39,64,139 / 142,205,240' && p2 === p1 && cnt === '2 / 4');
  await page.tap('#body [data-act=adult]'); await page.waitForSelector('#body .ride-step'); await sleep(250);
  await page.tap('#modal [data-act=back]'); await page.waitForSelector('#kidColoring'); await sleep(300);
  await page.waitForFunction(() => document.getElementById('kidColoring').dataset.ready === '1'); await sleep(150);
  const p3 = await px(); const cnt3 = await page.textContent('#kidPhotoCount'); const pm = await page.evaluate(() => kidPlayMode);
  rec(G, '기차에서 어른용 안내를 보고 돌아오기', '칠한 색·사진 번호·고른 놀이가 남음', `${p3} · 사진 ${cnt3} · 놀이 ${pm}`, p3 === p1 && cnt3 === '2 / 4' && pm === 'color');
  await closeSheet(page);
  await page.evaluate(() => openSheet('kid', 'gov')); await page.waitForSelector('#modal[open]'); await sleep(300);
  const gov = await page.evaluate(() => ({ photos: document.querySelectorAll('#kidPhotos img').length, play: document.querySelectorAll('#kidPlayBtn, [data-act=kidPlay]').length, lede: document.querySelector('.kid-lede').textContent.slice(0, 22), prep: document.getElementById('body').textContent.includes('준비 중') }));
  await closeSheet(page);
  rec(G, '음성이 없는 장소(임시정부 청사)', '사진 3장과 소개, 듣기 버튼 없음, ‘준비 중’ 없음', JSON.stringify(gov), gov.photos === 3 && gov.play === 0 && !gov.prep && gov.lede.startsWith('이곳은 대한민국 임시정부'));
  const after = await page.evaluate(() => JSON.stringify([localStorage.getItem('shMealDraft:lamb'), localStorage.getItem('shTripAte'), localStorage.getItem('shTripTimes')]));
  rec(G, '아이 화면을 쓴 뒤 보호자 자료', '주문 수량·먹은 기록·시각 수정이 그대로', before === after ? '변화 없음' : `${before} → ${after}`, before === after);
  await setMode(page, 'adult'); await tabTo(page, 'home');
}

/* ══ H. 호텔 바우처 두 객실·원본 4개(0-1절) ══ */
async function hotelFlow(page, G, phase) {
  await setMode(page, 'adult');
  const read = () => page.evaluate(() => ({ total: document.getElementById('hotelTotal').textContent, rooms: [...document.querySelectorAll('.room-card')].map(c => ({ head: c.querySelector('.room-head').textContent.replace(/\s+/g, ' ').trim(), state: c.querySelector('.room-state').textContent, btns: [...c.querySelectorAll('.room-btns button')].map(b => b.textContent + (b.disabled ? '(꺼짐)' : '')), all: (c.querySelector('.room-all summary') || {}).textContent || '' })), result: [...document.querySelectorAll('#hotelImportResult li')].map(l => l.textContent), loose: document.querySelectorAll('#body .listing[data-act=viewfile]').length, saved: document.getElementById('body').textContent.includes('저장 완료') }));
  const openHotel = async () => { await tabTo(page, 'wallet'); await page.tap('.listing[data-act=voucher][data-id=hotel]'); await page.waitForSelector('#hotelTotal'); await sleep(200); };
  if (phase === 'clean') {
    await tabTo(page, 'wallet');
    const w = await page.evaluate(() => ({ rows: [...document.querySelectorAll('.listing[data-act=voucher]')].map(r => r.dataset.id), hotel: document.querySelector('.listing[data-id=hotel]').textContent.replace(/\s+/g, ' ') }));
    await shot(page, 'H0-wallet-clean');
    rec(G, '바우처 탭(깨끗한 기기)', '예약 자료 5종(flight·hotel·book·van·park), 호텔은 ‘2실 · 3박’·‘원본 미등록’', JSON.stringify(w), w.rows.join() === 'flight,hotel,book,van,park' && /2실 · 3박/.test(w.hotel) && /원본 미등록/.test(w.hotel));
    await openHotel();
    let h = await read();
    const info = await page.evaluate(() => ({ stay: document.querySelector('.stay').textContent, cap: document.getElementById('hotelCap').textContent, pin: /PIN|예약번호|\d{6,}/.test(document.getElementById('body').textContent) }));
    await shot(page, 'H1-hotel-clean');
    rec(G, '호텔 바우처(원본이 없는 새 기기)', "객실 카드 2개(디럭스 투베드룸 · 싱글 침대 2개 / 부티크 비즈니스룸 · 퀸침대 1개), 둘 다 ‘원본 미등록’, ‘저장 완료’ 표시 없음, 저장 0개", JSON.stringify(h), h.rooms.length === 2 && /객실 1\s*디럭스 투베드룸 · 싱글 침대 2개/.test(h.rooms[0].head) && /객실 2\s*부티크 비즈니스룸 · 퀸침대 1개/.test(h.rooms[1].head) && h.rooms.every(r => r.state === '원본 미등록' && r.btns.every(b => b.endsWith('(꺼짐)'))) && !h.saved && /0개/.test(h.total));
    rec(G, '숙박 안내', '12월 26일 14:00 이후 체크인·12월 29일 12:00 이전 체크아웃·3박·식사 불포함, 짐 맡기는 시각과 체크인 시각 구분, 7명 투숙은 호텔 확인 사항, 예약번호·PIN 없음', `${info.stay.replace(/\s+/g, ' ')} · ${info.cap.slice(0, 60)}… · 번호 노출 ${info.pin}`, /12월 26일 14:00 이후 체크인/.test(info.stay) && /12월 29일 12:00 이전 체크아웃/.test(info.stay) && /식사 불포함/.test(info.stay) && /짐 맡기기는 11:40/.test(info.stay) && /14:00부터/.test(info.stay) && /호텔에 확인/.test(info.cap) && !info.pin);
    // 4개 한 번에
    await page.setInputFiles('#hotelFiles', hotelPaths()); await page.waitForSelector('#hotelImportResult'); await sleep(300);
    h = await read();
    await shot(page, 'H2-hotel-imported', true);
    rec(G, '‘호텔 바우처 가져오기’로 PDF 4개를 한 번에 선택', '파일별 결과 4줄 모두 저장 완료(객실 1 한국어·객실 1 중국어·객실 2 한국어 2개), 원본 4개·객실은 그대로 2개', JSON.stringify(h.result) + ' · ' + h.total + ' · 객실 ' + h.rooms.length, h.result.length === 4 && h.result.every(r => r.includes('저장 완료')) && /객실 1 · 한국어/.test(h.result[0]) && /객실 1 · 중국어/.test(h.result[1]) && /객실 2 · 한국어/.test(h.result[2]) && /객실 2 · 한국어/.test(h.result[3]) && /4개/.test(h.total) && h.rooms.length === 2);
    rec(G, '객실 카드', "객실 1: ‘중국어로 보여주기’·‘한국어로 보기’ / 객실 2: ‘한국어로 보기’·‘중국어 원본 미등록’(꺼짐)·‘원본 2개 보기’", JSON.stringify(h.rooms), h.rooms[0].btns.join() === '중국어로 보여주기,한국어로 보기' && h.rooms[0].state === '원본 2개 · 한국어 1 · 중국어 1' && h.rooms[1].btns.join() === '한국어로 보기,중국어 원본 미등록(꺼짐)' && h.rooms[1].all === '원본 2개 보기' && h.rooms[1].state === '원본 2개 · 한국어 2 · 중국어 0');
  } else await openHotel();

  // 여는 경로: 객실 1 중국어 / 한국어, 객실 2 한국어 / 원본 2개
  const view = async (tapSel, prep) => {
    if (prep) await prep();
    await page.locator(tapSel).first().scrollIntoViewIfNeeded(); await page.locator(tapSel).first().tap(); await page.waitForSelector('#fileOpen'); await sleep(200);
    const r = await page.evaluate(async () => { const b = await (await fetch(document.getElementById('fileOpen').href)).blob(); const buf = new Uint8Array(await b.arrayBuffer()); const d = new Uint8Array(await crypto.subtle.digest('SHA-256', buf)); let t = ''; for (let i = 0; i < buf.length; i++) t += String.fromCharCode(buf[i]); return { name: document.querySelector('#body h2').textContent, kicker: document.querySelector('#body .kicker').textContent, hash: [...d].map(x => x.toString(16).padStart(2, '0')).join(''), pages: (t.match(/\/Type \/Page(?!s)/g) || []).length, head: t.slice(0, 5), room: (document.querySelector('[data-act=setRoom][aria-pressed=true]') || {}).textContent, lang: (document.querySelector('[data-act=setLang][aria-pressed=true]') || {}).textContent, back: (document.querySelector('.sheet-back') || {}).textContent }; });
    await page.tap('#modal [data-act=back]'); await page.waitForSelector('#hotelTotal'); await sleep(200);
    r.focus = await page.evaluate(() => (document.activeElement.textContent || '').slice(0, 14));
    return r;
  };
  const a = await view('.room-card[data-room=A] [data-key=zhA]');
  const b = await view('.room-card[data-room=A] [data-key=koA]');
  const c = await view('.room-card[data-room=B] [data-key=koB]');
  const openAll = async () => { await page.evaluate(() => { document.querySelector('.room-card[data-room=B] .room-all').open = true; }); await sleep(100); };
  const d1 = await view('.room-card[data-room=B] .room-all .listing >> nth=0', openAll);
  const d2 = await view('.room-card[data-room=B] .room-all .listing >> nth=1', openAll);
  const want = (r, name, pages) => r.name === name && r.hash === HOTEL_HASH[name] && r.pages === pages && r.head === '%PDF-';
  rec(G, `[${phase}] 객실 1 → ‘중국어로 보여주기’`, '1-1CN.pdf · 1쪽 · 원본 해시 일치 · 객실 1 · 중국어 원본, 뒤로 가면 호텔 바우처의 같은 버튼', JSON.stringify({ ...a, hash: a.hash.slice(0, 10) }), want(a, '1-1CN.pdf', 1) && a.kicker === '객실 1 · 중국어 원본' && a.focus.includes('중국어로 보여주기'));
  rec(G, `[${phase}] 객실 1 → ‘한국어로 보기’`, '1-1.pdf · 2쪽 · 원본 해시 일치 · 객실 1 · 한국어 원본', JSON.stringify({ ...b, hash: b.hash.slice(0, 10) }), want(b, '1-1.pdf', 2) && b.kicker === '객실 1 · 한국어 원본' && b.focus.includes('한국어로 보기'));
  rec(G, `[${phase}] 객실 2 → ‘한국어로 보기’`, '1-2.pdf · 2쪽 · 원본 해시 일치 · 객실 2 · 한국어 원본', JSON.stringify({ ...c, hash: c.hash.slice(0, 10) }), want(c, '1-2.pdf', 2) && c.kicker === '객실 2 · 한국어 원본');
  rec(G, `[${phase}] 객실 2 → ‘원본 2개 보기’`, '1-2.pdf와 1-2CN.pdf(둘 다 한국어, 각 2쪽)를 각각 열 수 있음', `${d1.name}/${d1.pages}쪽/${d1.lang} · ${d2.name}/${d2.pages}쪽/${d2.lang}`, want(d1, '1-2.pdf', 2) && want(d2, '1-2CN.pdf', 2) && d1.lang === '한국어' && d2.lang === '한국어');
  if (phase !== 'clean') { await closeSheet(page); return; }

  // 같은 네 파일 다시
  await page.setInputFiles('#hotelFiles', hotelPaths()); await page.waitForFunction(() => [...document.querySelectorAll('#hotelImportResult li')].every(l => l.textContent.includes('이미 있음'))); await sleep(200);
  let h = await read();
  rec(G, '같은 네 파일을 다시 가져오기', '네 줄 모두 ‘이미 있음’, 원본 4개 그대로(중복 저장 없음)', JSON.stringify(h.result) + ' · ' + h.total, h.result.length === 4 && h.result.every(r => r.includes('이미 있음')) && /4개/.test(h.total) && h.rooms[1].all === '원본 2개 보기');
  // 이름만 다른 같은 내용 / 이름이 같고 내용이 다른 파일 / PDF가 아닌 파일
  const renamed = path.join(HOTEL_DIR, 'copy-of-room1.pdf'); fs.copyFileSync(path.join(HOTEL_DIR, '1-1.pdf'), renamed);
  const otherDir = path.join(HOTEL_DIR, 'other'); fs.mkdirSync(otherDir, { recursive: true }); const sameName = path.join(otherDir, '1-1.pdf'); fs.writeFileSync(sameName, makePdf('Different content with the same file name', 1));
  const txt = path.join(HOTEL_DIR, 'memo.txt'); fs.writeFileSync(txt, 'not a voucher');
  await page.setInputFiles('#hotelFiles', [renamed, sameName, txt]); await page.waitForFunction(() => document.querySelectorAll('#hotelImportResult li').length === 3); await sleep(250);
  h = await read();
  const orig = await page.evaluate(async hash => { await readFiles(); const f = files.filter(x => x.slot === 'hotel' && x.name === '1-1.pdf'); const hs = []; for (const x of f) hs.push(await sha256Hex(x.blob)); return { n: f.length, keepsOriginal: hs.includes(hash) }; }, HOTEL_HASH['1-1.pdf']);
  rec(G, '이름만 바꾼 같은 파일 · 이름이 같은 다른 파일 · 텍스트 파일', '같은 내용은 ‘이미 있음’, 이름이 같아도 내용이 다르면 따로 저장(기존 원본을 덮어쓰지 않음), 텍스트 파일은 ‘실패’로 파일별 표시', JSON.stringify(h.result) + ' · ' + h.total + ' · ' + JSON.stringify(orig), h.result[0].includes('이미 있음') && h.result[1].includes('저장 완료') && h.result[2].includes('실패') && /5개/.test(h.total) && orig.n === 2 && orig.keepsOriginal);
  await page.evaluate(async hash => { await readFiles(); for (const x of files.filter(x => x.slot === 'hotel' && x.name === '1-1.pdf')) if (await sha256Hex(x.blob) !== hash) await dbWrite(st => st.delete(x.id)); await readFiles(); hotelImport = null; render(); showSheet('voucher', 'hotel'); }, HOTEL_HASH['1-1.pdf']); await sleep(250);

  // 이전 버전에서 등록한(객실·언어 정보가 없는) 파일
  await page.evaluate(async () => { const pdf = new Blob(['%PDF-1.4\n% legacy test file without room metadata\n'], { type: 'application/pdf' }); await dbWrite(st => st.add({ id: 'legacy-hotel-1', slot: 'hotel', name: '옛 등록 호텔.pdf', type: 'application/pdf', blob: pdf })); await readFiles(); render(); showSheet('voucher', 'hotel'); }); await sleep(250);
  h = await read();
  await page.tap('#body .listing[data-act=viewfile][data-id=legacy-hotel-1]'); await page.waitForSelector('#hotelAssign'); await sleep(150);
  const lg0 = await page.evaluate(() => ({ open: !!document.getElementById('fileOpen'), room: document.querySelectorAll('[data-act=setRoom][aria-pressed=true]').length }));
  await page.tap('[data-act=setRoom][data-id=B]'); await sleep(350); await page.tap('[data-act=setLang][data-id=zh]'); await sleep(350);
  await page.tap('#modal [data-act=back]'); await page.waitForSelector('#hotelTotal'); await sleep(250);
  const h2 = await read();
  rec(G, '객실·언어 정보가 없는 기존 등록 파일', "‘객실을 정하지 않은 원본’으로 보이고 열 수 있음 → 객실 2·중국어로 지정하면 객실 2의 ‘중국어로 보여주기’가 켜짐(객실 수는 2 그대로)", `지정 전: 미지정 ${h.loose}개, 열기 ${JSON.stringify(lg0)}, 총 ${h.total} → 지정 후: ${JSON.stringify(h2.rooms[1])}`, h.loose >= 1 && /5개/.test(h.total) && lg0.open && lg0.room === 0 && h2.rooms.length === 2 && h2.rooms[1].btns[0] === '중국어로 보여주기' && h2.rooms[1].state === '원본 3개 · 한국어 2 · 중국어 1');
  await page.evaluate(async () => { await dbWrite(st => st.delete('legacy-hotel-1')); await readFiles(); render(); showSheet('voucher', 'hotel'); }); await sleep(250);
  h = await read();
  rec(G, '시험용 추가 파일을 지운 뒤', "객실 2는 다시 ‘중국어 원본 미등록’, 원본 4개", h.rooms[1].btns.join() + ' · ' + h.total, h.rooms[1].btns.join() === '한국어로 보기,중국어 원본 미등록(꺼짐)' && /4개/.test(h.total));
  await closeSheet(page);
  const wrow = await page.evaluate(() => document.querySelector('.listing[data-id=hotel] .count').textContent);
  rec(G, '바우처 목록의 호텔 줄', "‘2실 · 원본 4개’(파일 4개를 객실 4개로 세지 않음)", wrow, wrow === '2실 · 원본 4개');

  // 일정에서 같은 바우처로
  const routes = [];
  await page.tap('header [data-act=hotel]'); await page.waitForSelector('#modal[open]'); await sleep(200);
  await page.tap('#body [data-act=voucher][data-id=hotel]'); await page.waitForSelector('#hotelTotal'); await sleep(200);
  routes.push('호텔 주소:' + (await read()).total.replace(/\s+/g, ' ')); await page.tap('#modal [data-act=back]'); await sleep(250); routes.push('뒤로→' + await titleOf(page)); await closeSheet(page);
  await tabTo(page, 'home');
  for (const [d, id] of [[0, 'bag'], [0, 'home1'], [3, 'out']]) {
    await page.tap(`#dates [data-id="${d}"]`); await sleep(200);
    const sel = `.rm-stop[data-id=${id}], .rm-chip[data-id=${id}]`; await page.locator(sel).first().scrollIntoViewIfNeeded(); await page.locator(sel).first().tap(); await page.waitForSelector('#modal[open]'); await sleep(200);
    await page.locator('#body [data-act=voucher][data-id=hotel]').first().tap(); await page.waitForSelector('#hotelTotal'); await sleep(200);
    const t = (await read()); routes.push(id + ':' + t.total.replace(/\s+/g, ' ') + '/' + t.rooms[0].btns[0]);
    await page.tap('#modal [data-act=back]'); await sleep(250); routes.push('뒤로→' + (await page.textContent('#body h2')).slice(0, 12)); await closeSheet(page);
  }
  await page.tap('#dates [data-id="0"]'); await sleep(150);
  rec(G, "‘호텔 주소’·첫날 짐 맡기기·호텔 복귀·마지막 날 체크아웃에서 바우처 열기", '네 곳 모두 같은 원본 4개가 보이고, 뒤로 가면 원래 일정 상세', routes.join(' | '), routes.filter(r => /원본 4개/.test(r)).length === 4 && routes.filter(r => r.startsWith('뒤로→')).length === 4 && routes[1] === '뒤로→호텔 주소' && /짐 맡기기/.test(routes[3]) && /복귀/.test(routes[5]) && /체크아웃/.test(routes[7]));
}

/* ══ N. 이름 인사와 첫 날짜(7-1절) ══ */
async function nameFlow(ctx, G) {
  const open = async iso => { const p = await ctx.newPage(); await p.addInitScript(fakeNow(iso)); await p.goto(URL0); await p.waitForSelector('#greeting'); await sleep(250); return p; };
  let p = await open('2026-12-27T03:00:00Z');   // 상하이 12월 27일 11:00
  const d0 = await p.evaluate(() => day);
  await tabTo(p, 'settings'); await p.tap('.home-card[data-id=adult]'); await sleep(150); await p.fill('#name-adult', '애순'); await sleep(150);
  const prev = await p.textContent('#greetPreview');
  await tabTo(p, 'home'); const g1 = await p.textContent('#greeting'); const n1 = await p.evaluate(() => document.querySelectorAll('#greeting').length + ':' + (document.body.textContent.match(/애순님/g) || []).length);
  await shot(p, 'N1-greeting-adult');
  await tabTo(p, 'settings'); await p.tap('.home-card[data-id=kid]'); await sleep(150); await p.fill('#name-kid', '이안'); await sleep(150);
  await tabTo(p, 'home'); const g2 = await p.textContent('#greeting'); await shot(p, 'N2-greeting-kid');
  await p.evaluate(() => openSheet('kid', 'bridge')); await p.waitForSelector('#modal[open]'); await p.tap('#body [data-act=adult]'); await sleep(250); await closeSheet(p); await sleep(200);
  const keep = await p.evaluate(() => mode + ':' + document.getElementById('greeting').textContent);
  await tabTo(p, 'settings'); await p.fill('#name-kid', '민서'); await sleep(120); await tabTo(p, 'home'); const g3 = await p.textContent('#greeting');
  await tabTo(p, 'settings'); await p.fill('#name-kid', 'Ian'); await sleep(120); await tabTo(p, 'home'); const g3b = await p.textContent('#greeting');
  await tabTo(p, 'settings'); await p.tap('[data-act=nameClear][data-id=kid]'); await sleep(150); await tabTo(p, 'home'); const g4 = await p.textContent('#greeting');
  await p.tap('#dates [data-id="2"]'); await sleep(200); const g5 = await p.textContent('#greeting');
  await tabTo(p, 'settings'); await p.fill('#name-kid', '이안'); await sleep(120); await p.fill('#name-adult', '애순님'); await sleep(120); await p.tap('.home-card[data-id=adult]'); await sleep(150); await tabTo(p, 'home'); await p.tap('#dates [data-id="1"]'); await sleep(200); const g6 = await p.textContent('#greeting');
  await p.tap('#dates [data-id="2"]'); await sleep(200); const g7 = await p.textContent('#greeting');
  rec(G, '기기 날짜 12월 27일(상하이) · 첫 화면', '2일차 지도가 열림', 'day ' + d0, d0 === 1);
  rec(G, '어른 애순', '애순님, 오늘은 주가각을 둘러보고 저녁엔 예원에 가요. (인사는 한 번, 설정에 예시 표시)', `${g1} · ${n1} · 예시 ${prev}`, g1 === '애순님, 오늘은 주가각을 둘러보고 저녁엔 예원에 가요.' && n1 === '1:1' && prev.includes(g1));
  rec(G, '아이 이안 → 민서 → Ian → 빈 이름', '이안아, 오늘은 주가각에 갈 거야! / 민서야, … / Ian, … / 오늘은 주가각에 갈 거야!', [g2, g3, g3b, g4].join(' / '), g2 === '이안아, 오늘은 주가각에 갈 거야!' && g3 === '민서야, 오늘은 주가각에 갈 거야!' && g3b === 'Ian, 오늘은 주가각에 갈 거야!' && g4 === '오늘은 주가각에 갈 거야!');
  rec(G, "아이 모드에서 ‘어른용 안내 보기’를 다녀온 뒤", '아이 모드와 아이 인사 유지', keep, keep === 'kid:이안아, 오늘은 주가각에 갈 거야!');
  rec(G, '28일 미리보기(오늘이 아님)', "아이: ‘12월 28일엔 주토피아에 갈 거야!’ / 어른(‘애순님’으로 적어도 님은 한 번): ‘애순님, 12월 28일엔 …’, 27일은 ‘오늘은’", `${g5} / ${g7} / ${g6}`, g5 === '12월 28일엔 주토피아에 갈 거야!' && g7 === '애순님, 12월 28일엔 임시정부 청사에 들렀다가 디즈니랜드에 가요.' && g6.startsWith('애순님, 오늘은 주가각'));
  await p.close();
  p = await open('2026-12-01T03:00:00Z'); const before = await p.evaluate(() => day + ':' + document.getElementById('greeting').textContent); await p.close();
  p = await open('2027-01-02T03:00:00Z'); const afterTrip = await p.evaluate(() => day + ':' + document.getElementById('greeting').textContent); await p.close();
  rec(G, '여행 전(12월 1일) / 여행 뒤(1월 2일)에 처음 열기', "여행 전은 1일차·‘12월 26일엔’, 여행 뒤는 4일차·‘12월 29일엔’", `${before} / ${afterTrip}`, before.startsWith('0:애순님, 12월 26일엔') && afterTrip.startsWith('3:애순님, 12월 29일엔'));
}

/* ══ X. 시각 수정 → 지도·시간표·검색 일치 → 내보내기 ══ */
async function exportFlow(page, G) {
  await setMode(page, 'adult'); await tabTo(page, 'settings');
  const e0 = await page.evaluate(() => ({ text: document.getElementById('exportCount').textContent, disabled: document.getElementById('exportBtn').disabled }));
  rec(G, '바꾼 일정이 없을 때 설정', "‘아직 바꾼 일정이 없어요’, 저장 버튼 꺼짐", JSON.stringify(e0), e0.text === '아직 바꾼 일정이 없어요' && e0.disabled);
  await tabTo(page, 'plan'); await page.locator('.stop[data-id=pearl]').scrollIntoViewIfNeeded(); await page.tap('.stop[data-id=pearl]'); await page.waitForSelector('#edtime', { state: 'attached' });
  await page.evaluate(() => { document.querySelector('#body details.edit:last-of-type').open = true; [...document.querySelectorAll('#body details.edit')].forEach(d => { if (d.querySelector('#edtime')) d.open = true; }); });
  await page.fill('#edtime', '16:17'); await page.tap('[data-act=saveTime]'); await sleep(300); await closeSheet(page);
  const planT = await page.textContent('.stop[data-id=pearl] time');
  await tabTo(page, 'home'); await page.tap('#dates [data-id="0"]'); await sleep(200);
  const mapT = await page.textContent('.rm-stop[data-id=pearl] time');
  await page.fill('#placeQuery', '동방명주'); await sleep(250); const sT = await page.textContent('.search-hit[data-id=pearl] .muted'); await page.tap('[data-act=searchClear]');
  rec(G, '동방명주 시각을 16:17로 수정', '시간표·지도·검색 결과가 모두 16:17', `시간표 ${planT} · 지도 ${mapT} · 검색 ${sT}`, planT === '16:17' && mapT === '16:17' && sT.includes('16:17'));
  await tabTo(page, 'settings');
  const e1 = await page.evaluate(() => ({ text: document.getElementById('exportCount').textContent, list: [...document.querySelectorAll('.export-list li')].map(l => l.textContent) }));
  await page.locator('#exportBtn').scrollIntoViewIfNeeded(); await shot(page, 'X1-settings-export');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.tap('#exportBtn')]);
  const file = path.join(TMP, 'export-' + Date.now() + '.json'); await dl.saveAs(file);
  const raw = fs.readFileSync(file, 'utf8'); const data = JSON.parse(raw);
  const names = await page.evaluate(() => JSON.stringify(loadNames()));
  rec(G, '설정 → 바꾼 일정 파일로 저장', "수정 1개 표시, UTF-8 JSON에 여행 식별자·형식 버전·{id:pearl, date:2026-12-26, title:동방명주, original:14:00, edited:16:17}, 이름·주문·바우처 없음", `${e1.text} · ${dl.suggestedFilename()} · ${raw.replace(/\s+/g, ' ')} · 기기의 이름 ${names}`, e1.text.includes('1개') && dl.suggestedFilename().endsWith('.json') && data.trip === 'shanghai-family-2026-12-26' && data.format === 1 && data.changes.length === 1 && JSON.stringify(data.changes[0]) === JSON.stringify({ id: 'pearl', date: '2026-12-26', title: '동방명주', original: '14:00', edited: '16:17' }) && !/애순|이안|shMealDraft|quantities|blob|voucher/.test(raw));
  const kept = await page.evaluate(() => getTime(byId.pearl) + ':' + localStorage.getItem('shTripTimes'));
  rec(G, '내보낸 뒤', '수정 시각 16:17이 이 기기에 남음', kept, kept === '16:17:{"pearl":"16:17"}');
}

/* ══ O. 식당 복사·주문·먹었어요 회귀 ══ */
async function orderFlow(page, G) {
  await setMode(page, 'adult'); await tabTo(page, 'home'); await page.evaluate(() => { localStorage.removeItem('shMealDraft:weishui'); });
  for (const q of ['웨', 'ㅇㅇㅅ', '渭水园']) { await page.fill('#placeQuery', q); await sleep(200); const ids = await page.evaluate(() => [...document.querySelectorAll('#searchResults .search-hit')].map(h => h.dataset.key)); if (!ids.includes('shop:weishui') || ids.filter(i => i === 'shop:weishui').length !== 1) rec(G, `검색 ‘${q}’`, '웨이수이위안 한 건', ids.join(), false); }
  await page.tap('#searchResults [data-key="shop:weishui"]'); await page.waitForSelector('#body .dish'); await sleep(250);
  const vis = await page.evaluate(() => [...document.querySelectorAll('#body .copy-btn')].map(b => { const r = b.getBoundingClientRect(); return Math.round(r.bottom) <= 740 && r.top >= 0 && r.width >= 48 && r.height >= 44; }));
  await page.tap('#body [data-act=copyName]'); await sleep(250); const c1 = await page.evaluate(() => navigator.clipboard.readText());
  await page.tap('#body [data-act=copyAddr]'); await sleep(250); const c2 = await page.evaluate(() => navigator.clipboard.readText());
  rec(G, '웨이수이위안 상세 첫 화면(360×740)', '복사 버튼 2개가 스크롤 없이 보이고, 복사값 渭水园 / 上海市青浦区朱家角镇北大街182号', `보임 ${vis.join()} · ${c1} / ${c2}`, vis.length === 2 && vis.every(Boolean) && c1 === '渭水园' && c2 === '上海市青浦区朱家角镇北大街182号');
  const idx = await page.evaluate(() => [food.weishui[3].findIndex(d => d[0] === '油爆河虾'), food.weishui[3].findIndex(d => d[0] === '米饭')]);
  const bar0 = await page.evaluate(() => document.querySelector('.order-bar').hidden);
  const plus = i => page.locator(`#body button[data-delta="1"][data-index="${i}"]`);
  await plus(idx[0]).scrollIntoViewIfNeeded(); await plus(idx[0]).tap(); await plus(idx[0]).tap(); await plus(idx[1]).scrollIntoViewIfNeeded(); await plus(idx[1]).tap(); await sleep(250);
  const bar = await page.evaluate(() => { const b = document.querySelector('.order-bar'), r = b.getBoundingClientRect(); return { hidden: b.hidden, text: document.getElementById('orderTotal').textContent, bottom: Math.round(r.bottom), top: Math.round(r.top) }; });
  await shot(page, 'O1-weishui-order-bar');
  await page.tap('#body [data-act=showOrder]'); await page.waitForSelector('.order-text'); await sleep(150);
  const lines = orderLines(await page.evaluate(() => document.querySelector('.order-text').innerText));
  const closeBtn = await page.evaluate(() => [...document.querySelectorAll('.sheethead button')].map(b => b.textContent).join('|'));
  await page.tap('#modal [data-act=back]'); await page.waitForSelector('#body .dish'); await sleep(200);
  const minus = i => page.locator(`#body button[data-delta="-1"][data-index="${i}"]`);
  await minus(idx[0]).scrollIntoViewIfNeeded(); await minus(idx[0]).tap(); await minus(idx[0]).tap(); await minus(idx[1]).tap(); await sleep(250);
  const bar2 = await page.evaluate(() => document.querySelector('.order-bar').hidden);
  rec(G, '민물새우 2 · 흰밥 1 → 주문서 → 수량 0', "0개일 때 주문 바 없음 → ‘총 3개 선택’ 바가 화면 안(하단 탭에 가리지 않음) → 주문서 油爆河虾 2份·米饭 1份, 뒤로/닫기 버튼 있음 → 0으로 돌리면 바 사라짐", `처음 숨김 ${bar0} · ${JSON.stringify(bar)} · ${lines.join(' / ')} · 머리 버튼 ${closeBtn} · 0개 뒤 숨김 ${bar2}`, bar0 && !bar.hidden && bar.text === '총 3개 선택' && bar.bottom <= 740 && JSON.stringify(lines) === JSON.stringify(WEISHUI_ORDER) && /뒤로/.test(closeBtn) && /닫기/.test(closeBtn) && bar2);
  await closeSheet(page); await page.tap('[data-act=searchClear]');

  // 먹었어요: 일정에서 열면 그날, 목록에서 열면 직접 고름 / 성젠 체크는 다음 날 관련 후보에만
  const order4 = async () => { await tabTo(page, 'home'); await page.tap('#dates [data-id="3"]'); await sleep(200); await page.tap('.rm-stop[data-id=walk4]'); await page.waitForSelector('#modal[open]'); await sleep(200); const r = await page.evaluate(() => [...document.querySelectorAll('#body .picks-head ~ .shop-card, #body .picks-head ~ .listing')].map(c => c.dataset.id + (/(먹었어요|일차에)/.test(c.textContent) ? '*' : ''))); await closeSheet(page); return r.join(); };
  const listOrder = async () => { await tabTo(page, 'guide'); if (await page.evaluate(() => scope) !== 'food') { await page.tap('.seg [data-id=food]'); await sleep(150); } await page.fill('#query', ''); await sleep(120); return page.evaluate(() => [...document.querySelectorAll('#results .shop-card')].map(c => c.dataset.id).join()); };
  await page.evaluate(() => localStorage.removeItem('shTripAte'));
  const o0 = await order4(), l0 = await listOrder();
  await tabTo(page, 'home'); await page.tap('#dates [data-id="0"]'); await sleep(200);
  await page.locator('.rm-stop[data-id=dinner1]').scrollIntoViewIfNeeded(); await page.tap('.rm-stop[data-id=dinner1]'); await page.waitForSelector('#modal[open]'); await sleep(200);
  await page.locator('#body .shop-card[data-id=yang]').first().tap(); await page.waitForSelector('#ateBox'); await sleep(200);
  const ad = await page.evaluate(() => { document.getElementById('ateBox').open = true; return [...document.querySelectorAll('#ateBox [data-act=ateDay]')].map(b => b.getAttribute('aria-pressed')).join(); });
  await page.locator('#ateBox input[data-ate]').first().scrollIntoViewIfNeeded(); await page.locator('#ateBox input[data-ate]').first().check(); await sleep(200);
  await page.evaluate(() => { document.getElementById('ateBox').open = true; }); const second = page.locator('#ateBox input[data-ate]').nth(1); if (await second.count()) { await second.scrollIntoViewIfNeeded(); await second.check(); await sleep(200); }
  await closeSheet(page);
  const ate = await page.evaluate(() => localStorage.getItem('shTripAte'));
  const o1 = await order4(), l1 = await listOrder();
  rec(G, '1일차 저녁 일정에서 양스덤플링을 열어 성젠 먹었어요 체크', '먹은 날 기본값 = 1일차(일정에서 열었으므로) → 4일차 아침 후보에서 다후춘(성젠)이 산둥 잡곡전병 뒤로, 전체 식당 목록 순서는 그대로', `먹은 날 ${ad} · 기록 ${ate} · 4일차 후보 ${o0} → ${o1} · 전체 목록 ${l0 === l1 ? '동일' : '달라짐'}`, ad === 'true,false,false,false' && o0.split(',').indexOf('ytDumpling') < o0.split(',').indexOf('ytPancake') && o1.replace(/\*/g, '').split(',').indexOf('ytDumpling') > o1.replace(/\*/g, '').split(',').indexOf('ytPancake') && l0 === l1);
  await page.evaluate(() => localStorage.removeItem('shTripAte')); await tabTo(page, 'home'); await page.tap('#dates [data-id="0"]'); await sleep(150);
}

/* ══ S. 중국어 듣기(모의 음성) ══ */
function speechMock(cfg) {
  if (cfg.mode === 'unsupported') { Object.defineProperty(window, 'speechSynthesis', { value: undefined, configurable: true }); window.SpeechSynthesisUtterance = undefined; return; }
  const local = { lang: 'zh-CN', localService: true, name: '기기 중국어' }, ko = { lang: 'ko-KR', localService: true, name: '한국어' };
  window.__spoken = [];
  const synth = { getVoices() { return cfg.mode === 'none' ? [ko] : [ko, local]; }, addEventListener() {}, removeEventListener() {}, speak(u) { window.__spoken.push(u.text + '@' + (u.voice && u.voice.name)); setTimeout(() => { u.onstart && u.onstart(); setTimeout(() => u.onend && u.onend(), 120); }, 40); }, cancel() {} };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  window.SpeechSynthesisUtterance = function (t) { this.text = t; };
}
async function speechFlow(ctx, G) {
  for (const [mode, label] of [['ok', '중국어 음성이 있는 기기'], ['none', '중국어 음성이 없는 기기']]) {
    const p = await ctx.newPage(); await p.addInitScript(speechMock, { mode }); await p.goto(URL0); await p.waitForSelector('#placeQuery');
    await p.evaluate(() => { localStorage.setItem('shMealDraft:weishui', JSON.stringify({ quantities: { '油爆河虾': 2, '米饭': 1 }, requests: [] })); openSheet('food', 'weishui'); openSheet('showOrder', 'weishui'); }); await p.waitForSelector('.order-text');
    await p.locator('#body [data-speak]').first().tap();
    await sleep(mode === 'none' ? 6200 : 700);
    const r = await p.evaluate(() => ({ spoken: (window.__spoken || []).join('|'), text: document.getElementById('body').innerText.replace(/\s+/g, ' '), show: !!document.querySelector('#body .speech-show'), copy: document.querySelectorAll('#body [data-act=copy]').length, order: document.querySelector('.order-text').innerText.replace(/\s+/g, ' ') }));
    if (mode === 'ok') rec(G, label, '기기의 중국어 음성으로 주문문을 읽음(한국어 음성이 읽지 않음)', r.spoken.slice(0, 80), /油爆河虾/.test(r.spoken) && r.spoken.endsWith('@기기 중국어'));
    else rec(G, label, "‘이 휴대폰에서는 지금 중국어를 읽어 드릴 수 없어요…’ 안내, 발화 0회, 주문서와 복사 버튼은 그대로", `발화 "${r.spoken}" · 안내 ${r.text.includes('이 휴대폰에서는 지금 중국어를 읽어 드릴 수 없어요')} · 큰 글씨 ${r.show} · 복사 ${r.copy} · ${r.order.slice(0, 40)}`, r.spoken === '' && r.text.includes('이 휴대폰에서는 지금 중국어를 읽어 드릴 수 없어요') && r.copy >= 1 && /油爆河虾 2份/.test(r.order));
    await p.evaluate(() => localStorage.removeItem('shMealDraft:weishui')); await p.close();
  }
}

/* ── 공통: 오프라인에서 핵심 자료가 열리는지 ── */
async function coreWorks(page) {
  const out = {};
  await setMode(page, 'adult'); await tabTo(page, 'home'); await page.tap('#dates [data-id="1"]'); await sleep(200);
  await page.tap('[data-act=maps]'); await page.waitForSelector('.panelmap'); out.maps = await loaded(page, '.panelmap'); await closeSheet(page);
  out.icons = [];
  for (let d = 0; d < 4; d++) { await page.tap(`#dates [data-id="${d}"]`); await sleep(200); out.icons.push(await page.evaluate(async () => { const a = [...document.querySelectorAll('#routeMap img.rm-custom, .cover-btn img')]; await Promise.all(a.map(i => i.decode().catch(() => {}))); return a.filter(i => i.naturalWidth > 0).length + '/' + a.length; })); }
  await page.tap('#dates [data-id="0"]'); await sleep(150);
  out.assets = await page.evaluate(async () => { const list = [...Object.values(shopIconFiles), ...Object.values(artBank).map(a => a.file), 'media/art/route-paper.webp', 'media/icons/home-adult-notebook.webp', 'media/icons/home-kids-sketchbook.webp', ...Object.values(photoBank).map(p => p.file)]; const uniq = [...new Set(list)]; let ok = 0; for (const f of uniq) { try { const r = await fetch(f); if (r.ok) { await createImageBitmap(await r.blob()); ok++; } } catch {} } return ok + '/' + uniq.length; });
  return out;
}

/* ══ A. 정상 설치 → 온라인 인수 시험 → 종료 → 오프라인 재실행 ══ */
async function scenarioA() {
  let G = 'A. 설치와 오프라인 재실행';
  const PRE = precacheOf(APP), N = PRE.files.length;
  root = APP; faults = {}; await startServer();
  const profile = newProfile();
  let { ctx, page } = await launch(profile);
  ENV = `Playwright Chromium ${ctx.browser() ? ctx.browser().version() : (await page.evaluate(() => navigator.userAgent.match(/Chrome\/[\d.]+/)[0]))} (headless, Linux) · 360×740 터치 에뮬레이션`;
  await page.goto(URL0);
  const seen = new Set();
  for (const t0 = Date.now(); Date.now() - t0 < 40000;) { seen.add((await pill(page)).replace(/\d+ \/ \d+/, 'n / N')); if (await state(page) === 'ready') break; await sleep(25); }
  await tabsFlow(page, 'T. 하단 다섯 탭과 홈 (온라인)', true);
  let p = await panel(page);
  rec(G, '새 프로필로 처음 열기(온라인)', `진행 표시 후 '오프라인 준비 완료', ${N} / ${N}, 버전 ${PRE.version}, 하단 상태와 설정 패널이 같은 판정`, `${[...seen].join(' → ')} · ${p.count} · ${p.active} · 하단 ${await pill(page)}`, p.title === '오프라인 준비 완료' && p.count === `${N} / ${N}` && p.active === PRE.version && await pill(page) === p.title);
  await page.locator('#setOffline').scrollIntoViewIfNeeded(); await shot(page, 'A1-settings-offline-ready');
  await tabTo(page, 'home'); await shot(page, 'T1-home-first-launch');
  await guideFlow(page, 'G. 장소식당 (온라인)');
  await artFlow(page, 'I. 그림 배치 (온라인)');
  await kidFlow(page, 'K. 아이용 (온라인)');
  await hotelFlow(page, 'H. 호텔 바우처 두 객실 (온라인)', 'clean');
  await exportFlow(page, 'X. 시각 수정과 내보내기 (온라인)');
  await orderFlow(page, 'O. 복사·주문·식사 기록 (온라인)');
  await nameFlow(ctx, 'N. 이름 인사와 첫 날짜 (온라인, 기기 시각 모의)');
  await tabTo(page, 'settings'); await shot(page, 'T3-settings', true);
  await tabTo(page, 'wallet'); await shot(page, 'T4-wallet');
  const hashOnline = await hashesOf(page);
  rec(G, '온라인 실행 중 스크립트 오류', '0건', page._errors.length + '건 ' + page._errors.join(' | '), page._errors.length === 0);
  await quit(ctx, page, profile); await stopServer();

  G = 'A. 설치와 오프라인 재실행';
  ({ ctx, page } = await launch(profile, true));
  const resp = await page.goto(URL0).catch(() => null);
  rec(G, '서버·브라우저 종료, HTTP 캐시만 비움, 연결 끊고 재실행', '앱이 서비스워커에서 열림', resp ? `status ${resp.status()}, fromServiceWorker=${resp.fromServiceWorker()}` : '열리지 않음', !!resp && resp.ok() && resp.fromServiceWorker());
  await page.waitForSelector('#greeting'); await waitState(page, ['ready', 'missing', 'failed', 'unsupported']).catch(() => {});
  const cold = await page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); const w = await askWorker(r.active, 'sh-status', 20000); return { tab, map: !!document.getElementById('routeMap'), pill: document.getElementById('offlinePill').textContent, worker: w.done + ' / ' + w.total, mode, names: JSON.stringify(loadNames()), time: getTime(byId.pearl), greet: document.getElementById('greeting').textContent }; });
  rec(G, '오프라인 재실행 직후', `바로 홈 지도, 하단 ‘오프라인 준비 완료’, 워커 ${N} / ${N}, 마지막 모드(어른용)·두 이름(애순님/이안)·동방명주 16:17 유지`, JSON.stringify(cold), cold.tab === 'home' && cold.map && cold.pill === '오프라인 준비 완료' && cold.worker === `${N} / ${N}` && cold.mode === 'adult' && cold.names === '{"adult":"애순님","kid":"이안"}' && cold.time === '16:17' && cold.greet.startsWith('애순님, '));
  p = await panel(page);
  rec(G, '오프라인: 설정의 오프라인 저장', `'오프라인 준비 완료' ${N} / ${N} · ${PRE.version}`, `${p.title} · ${p.count} · ${p.active}`, p.title === '오프라인 준비 완료' && p.count === `${N} / ${N}` && p.active === PRE.version);
  const core = await coreWorks(page);
  rec(G, '오프라인: 계획표 지도·핀 그림·표지', 'map2.webp:946, map3.webp:1292 · 날짜별 그림 전부 로드', core.maps.join(', ') + ' · ' + core.icons.join(', '), core.maps.join() === 'map2.webp:946,map3.webp:1292' && core.icons.every(i => i.split('/')[0] === i.split('/')[1] && Number(i.split('/')[0]) >= 6));
  rec(G, '오프라인: 음식 그림·삽화·종이·모드 그림·실사진 37장', '모든 파일이 이미지로 열림', core.assets, core.assets.split('/')[0] === core.assets.split('/')[1] && Number(core.assets.split('/')[1]) >= 57);
  const hashOff = await hashesOf(page);
  rec(G, '오프라인: 저장한 호텔 PDF 4개', '온라인에서 저장한 해시와 동일, 시험 원본 4개의 SHA-256과 일치', hashOff.map(h => h.slice(0, 22)).join(', '), JSON.stringify(hashOff) === JSON.stringify(hashOnline) && HOTEL_FILES.every(f => hashOff.includes(f[0] + ':' + HOTEL_HASH[f[0]])) && hashOff.length === 4);
  await hotelFlow(page, 'H. 호텔 바우처 두 객실 (오프라인 재실행)', 'offline');
  await tabsFlow(page, 'T. 하단 다섯 탭과 홈 (오프라인)');
  await guideFlow(page, 'G. 장소식당 (오프라인)');
  await kidFlow(page, 'K. 아이용 (오프라인)');
  await orderFlow(page, 'O. 복사·주문·식사 기록 (오프라인)');
  await speechFlow(ctx, 'S. 중국어 듣기 (오프라인, 모의 음성)');
  rec(G, '오프라인 실행 중 스크립트 오류', '0건', page._errors.length + '건 ' + page._errors.join(' | '), page._errors.length === 0);
  await ctx.close();
}

/* ══ B·C. 손상된 응답·누락·503 ══ */
async function scenarioBC() {
  const PRE = precacheOf(APP), N = PRE.files.length;
  let G = 'B. 음성 파일 대신 오류 페이지(HTTP 200 HTML)';
  root = APP; faults = { [MP3]: 'html200' }; hits = {}; await startServer();
  const profile = newProfile();
  let { ctx, page } = await launch(profile);
  await page.goto(URL0);
  await waitState(page, ['failed']).catch(() => {});
  let p = await panel(page);
  rec(G, '첫 설치에서 MP3 요청에 200 HTML 반환', `준비 완료가 아님, 사용 중인 버전 없음, 실패 파일로 ${MP3} 지목, 하단 상태도 준비 완료가 아님`, `${p.title} · ${p.count} · 버전 ${p.active} · ${p.bad.join('; ')} · 하단 ${await pill(page)}`, !p.title.includes('준비 완료') && p.active === '없음' && p.bad.some(b => b.includes(MP3)) && p.count !== `${N} / ${N}` && !(await pill(page)).includes('준비 완료'));
  await page.locator('#setOffline').scrollIntoViewIfNeeded(); await shot(page, 'B1-first-install-corrupt-mp3');
  faults = {}; await tapGet(page); await waitState(page, ['ready']);
  p = await panel(page);
  rec(G, "서버 정상화 후 '자료 내려받기'", `오프라인 준비 완료 ${N} / ${N}`, `${p.title} · ${p.count} · ${p.active}`, p.title === '오프라인 준비 완료' && p.count === `${N} / ${N}` && p.active === PRE.version);

  G = 'C. 그림 한 장 누락 → 같은 버전에서 복구';
  const FOOD = 'media/icons/food-lamb-skewers.webp';
  await page.evaluate(async ([v, f]) => { const c = await caches.open('sh-trip-' + v); await c.delete(new URL(f, location.href).href); }, [PRE.version, FOOD]);
  await panel(page); await page.tap('#setOfflineBox [data-act=offlineCheck]'); await waitState(page, ['missing']);
  p = await panel(page);
  rec(G, `정상 캐시에서 새 음식 그림(${FOOD}) 삭제 후 '다시 확인'`, `준비 필요 ${N - 1} / ${N}, 빠진 파일 표시 — 새 그림이 없으면 준비 완료로 보이지 않음`, `${p.title} · ${p.count} · ${p.bad.join('; ')} · 하단 ${await pill(page)}`, p.title.includes('준비 필요') && p.count === `${N - 1} / ${N}` && p.bad.join() === '빠짐: ' + FOOD && !(await pill(page)).includes('준비 완료'));
  faults = { [FOOD]: 503 }; await tapGet(page); p = await panel(page);
  rec(G, "서버가 503인 동안 '자료 내려받기'", `${N - 1} / ${N}에서 재시도 가능한 실패`, `${p.title} · ${p.count} · ${p.error}`, p.title.includes('준비 필요') && p.count === `${N - 1} / ${N}` && p.error.includes('503'));
  faults = {}; await tapGet(page, 2); await waitState(page, ['ready']); p = await panel(page);
  rec(G, "서버 정상화 후 '자료 내려받기'", `오프라인 준비 완료 ${N} / ${N}`, `${p.title} · ${p.count}`, p.title === '오프라인 준비 완료' && p.count === `${N} / ${N}`);
  await quit(ctx, page, profile); await stopServer();

  G = 'B. 업데이트에서 음성 파일 대신 오류 페이지';
  const next = path.join(TMP, 'next');
  fs.cpSync(APP, next, { recursive: true, filter: s => !/(^|[\\/])(\.git|test-results|node_modules)([\\/]|$)/.test(path.relative(APP, s)) });
  fs.appendFileSync(path.join(next, MP3), Buffer.alloc(64));
  execFileSync('python3', [path.join(next, 'tools/build-precache.py'), next]);
  const PRE2 = precacheOf(next);
  root = next; faults = { [MP3]: 'html200' }; await startServer();
  ({ ctx, page } = await launch(profile));
  await page.goto(URL0); await waitState(page, ['ready-update-failed']).catch(() => {});
  p = await panel(page);
  rec(G, '정상 버전 사용 중 새 버전의 MP3가 200 HTML', `기존 버전 ${PRE.version} 사용 가능 표시, ${MP3} 지목`, `${p.title} · 사용 중 ${p.active} · ${p.bad.join('; ')}`, p.title.includes('기존 버전 사용 가능') && p.active === PRE.version && p.bad.some(b => b.includes(MP3)));
  const core = await coreWorks(page);
  rec(G, '업데이트 실패 뒤 기존 버전 동작', '지도 2장·그림 전부 열림', `${core.maps.join(', ')} · ${core.assets}`, core.maps.length === 2 && core.assets.split('/')[0] === core.assets.split('/')[1]);
  faults = {}; await panel(page); await tapGet(page); await waitState(page, ['ready-reload', 'ready'], 40000);
  p = await panel(page);
  rec(G, "서버 정상화 후 '자료 내려받기'", `새 버전 ${PRE2.version} 검증 완료, 다시 열기 안내`, `${p.title} · 사용 중 ${p.active} · 다시 열기 버튼 ${await page.locator('#setOfflineBox [data-act=reload]').count()}`, p.active === PRE2.version && p.title.includes('준비 완료') && await page.locator('#setOfflineBox [data-act=reload]').count() === 1);
  await ctx.close(); await stopServer();
}

/* ══ U. 이전 버전(v2.2~v2.4) 설치 기기 → 새 버전 ══ */
async function scenarioUpgrade(fromDir, label, faultFile) {
  const G = `U. ${label} 설치 기기 → v2.5 업데이트`;
  if (!fromDir) { rec(G, '이전 버전 폴더가 주어지지 않음', '업데이트 전후 저장 자료 비교', '폴더 없이 실행', null); return; }
  const PRE = precacheOf(APP), OLD = precacheOf(fromDir), N = PRE.files.length;
  root = fromDir; faults = {}; hits = {}; await startServer();
  const profile = newProfile(); let { ctx, page } = await launch(profile);
  await page.goto(URL0); await waitState(page, ['ready']);
  /* 이전 버전의 기능으로 저장: 예시 바우처 2개, 호텔 칸에 PDF 1개(객실 정보 없음), 시각 수정, 주문 수량, 먹은 기록 */
  await page.evaluate(async () => { await addSampleVouchers(); const pdf = new Blob(['%PDF-1.4\n% hotel file saved by an older version (test)\n'], { type: 'application/pdf' }); await dbWrite(st => st.put({ id: 'old-hotel-file', slot: 'hotel', name: '이전 버전에서 넣은 호텔.pdf', type: 'application/pdf', blob: pdf })); timeEdits.pearl = '14:27'; localStorage.setItem('shTripTimes', JSON.stringify(timeEdits)); localStorage.setItem('shMealDraft:weishui', JSON.stringify({ quantities: { '油爆河虾': 2, '米饭': 1 }, requests: [] })); if (typeof ateSave === 'function') ateSave([{ day: 0, shop: 'ytDumpling', item: 'pork-shengjian' }]); localStorage.setItem('shTripMode', 'kid'); });
  const snap = () => page.evaluate(async () => { await readFiles(); const out = []; for (const f of files) { const d = new Uint8Array(await crypto.subtle.digest('SHA-256', await f.blob.arrayBuffer())); out.push(f.slot + ':' + f.type.split('/')[1] + ':' + f.blob.size + ':' + [...d].slice(0, 6).map(b => b.toString(16).padStart(2, '0')).join('')); } return out.sort().join(',') + ' · ' + localStorage.getItem('shTripTimes') + ' · ' + localStorage.getItem('shMealDraft:weishui') + ' · ' + localStorage.getItem('shTripAte'); });
  const before = await snap();
  root = APP; faults = { [faultFile]: 'html200' }; await page.reload(); await sleep(2500);
  const mid = await page.evaluate(() => ({ state: offlineState(), active: offline.active && offline.active.version, isNew: typeof shopMeta !== 'undefined' })); const midSnap = await snap();
  rec(G, `새 버전을 받는 중 ${faultFile} 대신 오류 페이지(HTTP 200 HTML)`, `기존 버전 ${OLD.version}이 계속 사용 가능, 저장 자료 그대로`, `${JSON.stringify(mid)} · ${midSnap === before ? '저장 자료 동일' : '저장 자료 다름'}`, mid.active === OLD.version && mid.state.startsWith('ready') && !mid.isNew && midSnap === before);
  faults = {}; await page.reload();
  for (const t0 = Date.now(); Date.now() - t0 < 40000;) { if (await page.evaluate(async ([v, o]) => { const r = await navigator.serviceWorker.getRegistration(), k = await caches.keys(); return k.includes('sh-trip-' + v) && !k.includes('sh-trip-' + o) && !!r.active && !r.installing && !r.waiting; }, [PRE.version, OLD.version]).catch(() => false)) break; await sleep(300); }
  await sleep(500); await page.reload(); await page.waitForSelector('#greeting'); await waitState(page, ['ready']);
  const after = await snap(); const p = await panel(page);
  const ui = await page.evaluate(() => ({ tabs: document.querySelectorAll('#nav button').length, mode, who: document.body.textContent.includes('누가 볼까요') }));
  rec(G, '서버 정상화 후 업데이트', `버전 ${PRE.version}, ${N} / ${N}, 다섯 탭 화면, 쓰던 모드(아이용) 유지, 바우처 본문 해시·수정 시각 14:27·웨이수이위안 수량·먹은 기록 그대로`, `${p.active} · ${p.count} · ${JSON.stringify(ui)} · ${before === after ? '전후 동일: ' + after.slice(0, 90) : '다름: ' + before + ' → ' + after}`, p.active === PRE.version && p.count === `${N} / ${N}` && ui.tabs === 5 && ui.mode === 'kid' && !ui.who && before === after && before.split(',').length >= 3);
  await setMode(page, 'adult'); await tabTo(page, 'wallet'); await page.tap('.listing[data-act=voucher][data-id=hotel]'); await page.waitForSelector('#hotelTotal'); await sleep(200);
  const legacy = await page.evaluate(() => ({ total: document.getElementById('hotelTotal').textContent, loose: [...document.querySelectorAll('#body .listing[data-act=viewfile]')].map(l => l.querySelector('strong').textContent) }));
  await page.setInputFiles('#hotelFiles', hotelPaths()); await page.waitForSelector('#hotelImportResult'); await sleep(300);
  const imp = await page.evaluate(() => ({ total: document.getElementById('hotelTotal').textContent, ok: [...document.querySelectorAll('#hotelImportResult li')].filter(l => l.textContent.includes('저장 완료')).length, loose: document.querySelectorAll('#body .listing[data-act=viewfile][data-id=old-hotel-file]').length }));
  await closeSheet(page);
  rec(G, '이전 버전에서 호텔 칸에 넣은 파일', '새 버전에서도 보이고(객실 미지정 원본), 네 파일을 가져와도 지워지지 않아 원본 5개', `${JSON.stringify(legacy)} → ${JSON.stringify(imp)}`, /1개/.test(legacy.total) && legacy.loose.includes('이전 버전에서 넣은 호텔.pdf') && imp.ok === 4 && /5개/.test(imp.total) && imp.loose >= 1);
  const afterImport = await hashesOf(page);
  await quit(ctx, page, profile); await stopServer();
  ({ ctx, page } = await launch(profile, true));
  await page.goto(URL0); await page.waitForSelector('#greeting'); await waitState(page, ['ready', 'missing', 'failed']).catch(() => {});
  const off = await page.evaluate(() => ({ pill: document.getElementById('offlinePill').textContent, time: getTime(byId.pearl), draft: draftFor('weishui').quantities.join(''), photos: Object.keys(photoBank).length, ate: localStorage.getItem('shTripAte') }));
  const offHash = await hashesOf(page);
  await tabTo(page, 'wallet'); await page.tap('.listing[data-act=voucher][data-id=hotel]'); await page.waitForSelector('#hotelTotal'); await sleep(200);
  await page.tap('.room-card[data-room=A] [data-key=zhA]'); await page.waitForSelector('#fileOpen'); await sleep(150);
  const zh = await page.evaluate(async () => { const b = await (await fetch(document.getElementById('fileOpen').href)).blob(); return document.querySelector('#body h2').textContent + ':' + await sha256Hex(b); });
  rec(G, '서버·브라우저 종료 후 오프라인 재실행', '준비 완료, 시각 14:27·웨이수이위안 수량(새우 2·흰밥 1)·실사진 37장, 호텔 PDF 4개와 이전 파일의 해시 동일, 객실 1 중국어 원본이 열림', `${JSON.stringify(off)} · 해시 ${JSON.stringify(offHash) === JSON.stringify(afterImport) ? '동일(' + offHash.length + '개)' : '다름'} · ${zh.slice(0, 30)}`, off.pill === '오프라인 준비 완료' && off.time === '14:27' && off.draft.replace(/0/g, '') === '21' && off.photos === 37 && JSON.stringify(offHash) === JSON.stringify(afterImport) && zh === '1-1CN.pdf:' + HOTEL_HASH['1-1CN.pdf']);
  await ctx.close();
}

/* ══ D. v1을 쓰던 기기 → 새 버전(503으로 한 번 중단) ══ */
async function scenarioD() {
  const G = 'D. v1 사용 기기 → v2.5 업데이트(개인 자료 보존)';
  if (!V1) { rec(G, 'v1 원본 폴더가 주어지지 않음', 'v1 → 새 버전 업데이트 시험', 'v1 폴더 없이 실행', null); return; }
  const PRE = precacheOf(APP), N = PRE.files.length;
  root = V1; faults = {}; hits = {}; await startServer();
  const profile = newProfile();
  let { ctx, page } = await launch(profile);
  await page.goto(URL0);
  await page.waitForFunction(() => document.getElementById('offlinePill') && document.getElementById('offlinePill').textContent.includes('준비 완료'), null, { timeout: 30000 });
  await page.tap('[data-act=tab][data-id=wallet]'); await page.tap('[data-act=sampleVoucher]');
  await page.waitForFunction(() => files.filter(f => f.sample).length === 2);
  await page.evaluate(() => { timeEdits.pearl = '14:27'; localStorage.setItem('shTripTimes', JSON.stringify(timeEdits)); });
  const iS = await page.evaluate(() => food.dim[3].findIndex(d => d[1].includes('새우')));
  await page.evaluate(i => { const q = {}; q[food.dim[3][i][0]] = 2; localStorage.setItem('shMealDraft:dim', JSON.stringify({ quantities: q, requests: [] })); }, iS);
  const personal = () => page.evaluate(async i => { await readFiles(); return { files: files.map(f => f.type.split('/')[1] + ':' + f.blob.size).sort().join(','), time: JSON.parse(localStorage.getItem('shTripTimes') || '{}').pearl, shrimp: (JSON.parse(localStorage.getItem('shMealDraft:dim') || '{}').quantities || {})[food.dim[3][i][0]] }; }, iS);
  const hashes = () => page.evaluate(async () => { await readFiles(); const out = []; for (const f of files) { const d = new Uint8Array(await crypto.subtle.digest('SHA-256', await f.blob.arrayBuffer())); out.push(f.type.split('/')[1] + ':' + [...d].slice(0, 6).map(b => b.toString(16).padStart(2, '0')).join('')); } return out.sort().join(','); });
  const hash0 = await hashes();
  const WANT = { files: 'pdf:29481,png:62942', time: '14:27', shrimp: 2 };
  const same = o => JSON.stringify(o) === JSON.stringify(WANT);
  let ps = await personal();
  rec(G, '원본 v1에 PDF·이미지, 동방명주 14:27, 점도덕 새우 딤섬 2접시 저장', JSON.stringify(WANT), JSON.stringify(ps), same(ps));
  root = APP; faults = { 'js/app.js': 503 }; hits = {};
  await page.reload(); await sleep(300);
  for (const t0 = Date.now(); Date.now() - t0 < 15000 && !hits['js/app.js'];) await sleep(100);
  await sleep(1200);
  const s = await page.evaluate(() => ({ v1ui: !!document.querySelector('.modes'), map: !!document.getElementById('routeMap') }));
  ps = await personal();
  rec(G, '새 버전 배포 중 js/app.js가 HTTP 503', '설치 중단, 기존 v1 화면이 계속 작동, 개인 자료 그대로', `503 요청 ${hits['js/app.js'] || 0}회 · ${JSON.stringify(s)} · ${JSON.stringify(ps)}`, (hits['js/app.js'] || 0) >= 1 && s.v1ui && s.map && same(ps));
  faults = {}; await page.reload();
  for (const t0 = Date.now(); Date.now() - t0 < 40000;) { if (await page.evaluate(async v => { const r = await navigator.serviceWorker.getRegistration(); const k = await caches.keys(); return k.includes('sh-trip-' + v) && k.every(x => x === 'sh-trip-' + v) && !!r.active && !r.installing && !r.waiting && r.active.state === 'activated'; }, PRE.version).catch(() => false)) break; await sleep(300); }
  await sleep(500);
  for (let i = 0; i < 6; i++) { await page.reload(); await sleep(700); if (await page.locator('#status').count()) break; await sleep(1500); }
  await page.waitForSelector('#status'); await waitState(page, ['ready']);
  const p = await panel(page); ps = await personal();
  rec(G, '서버 정상화 후 다시 열기', `새 홈 지도, 준비 완료 ${N} / ${N}, 버전 ${PRE.version}, 개인 자료 그대로`, `${p.title} · ${p.count} · ${p.active} · ${JSON.stringify(ps)}`, p.title === '오프라인 준비 완료' && p.active === PRE.version && p.count === `${N} / ${N}` && same(ps));
  await quit(ctx, page, profile); await stopServer();
  ({ ctx, page } = await launch(profile, true));
  await page.goto(URL0); await page.waitForSelector('#status'); await waitState(page, ['ready', 'missing', 'failed']).catch(() => {});
  const hash1 = await hashes(); ps = await personal();
  await tabTo(page, 'home'); await page.tap('#dates [data-id="0"]'); await sleep(200);
  const label = await page.textContent('.rm-stop[data-id=pearl] time');
  await page.evaluate(() => { openSheet('food', 'dim'); openSheet('showOrder', 'dim'); }); await page.waitForSelector('.order-text');
  const order = (await page.textContent('.order-text')).replace(/\s+/g, ' '); await closeSheet(page);
  await tabTo(page, 'wallet'); await page.tap('.listing[data-act=voucher][data-id=book]'); await page.waitForSelector('#body [data-act=viewfile]');
  await page.locator('#body [data-act=viewfile]', { hasText: '.pdf' }).tap(); await page.waitForSelector('#fileOpen');
  const pdf = await page.evaluate(async () => { const b = await (await fetch(document.getElementById('fileOpen').href)).blob(); return new TextDecoder().decode(await b.slice(0, 5).arrayBuffer()) + b.size; });
  rec(G, '서버·브라우저 종료 후 오프라인 재실행', '바우처 원본 %PDF-29481·해시 전후 동일, 지도 라벨 14:27, 주문문에 새우 딤섬 2份', `${pdf} · 해시 ${hash0 === hash1 ? '동일' : '다름'} · 라벨 ${label} · ${order.slice(0, 60)} · ${JSON.stringify(ps)}`, pdf === '%PDF-29481' && hash0 === hash1 && label === '14:27' && /虾饺\s*2份/.test(order) && same(ps));
  await ctx.close();
}

(async () => {
  try {
    await scenarioA();
    await scenarioBC();
    await scenarioUpgrade(V24, 'v2.4', 'js/shops.js');
    await scenarioUpgrade(V23, 'v2.3', 'media/icons/food-hotpot.webp');
    await scenarioUpgrade(V22, 'v2.2', 'js/app.js');
    await scenarioD();
  } catch (e) {
    rec('실행 오류', '테스트 스크립트가 중단됨', '끝까지 실행', (e && e.stack || String(e)).split('\n').slice(0, 5).join(' '), false);
  } finally {
    await stopServer();
    for (const item of ['홈 화면 설치·홈 아이콘으로 실행(설치 아이콘 여백)', '시스템 뒤로 버튼·제스처', 'TalkBack 낭독·포커스', '큰 글씨(시스템 글꼴 크기) 설정에서 줄바꿈·버튼', '검색 키보드를 연 상태의 하단 탭', '중국어 TTS 실제 발화', '고덕지도에 주소 붙여넣기', '외부 PDF 뷰어로 호텔 바우처 표시', '가족 원본 PDF 4개의 개별 열람(가족 휴대폰에서 진행)', '스피커로 한국어 음성 청취', '손가락·펜으로 색칠·따라쓰기 감촉', '실제 배포 주소(HTTPS)에서 준비 완료 → 비행기 모드 → 앱 종료·재실행'])
      results.push({ env: '갤럭시 실기기(Android Chrome)', group: 'Z. 실기기', cond: item, expect: '-', observed: '기기와 HTTPS 배포 주소에서 실행하지 못함', status: '실기기 미확인' });
    const count = k => results.filter(r => r.status === k).length;
    const esc = s => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
    const md = ['# v2.5 테스트 실행 결과', '', `- 실행 시각: ${new Date().toISOString()}`, `- 자료 버전: ${precacheOf(APP).version} (필수 파일 ${precacheOf(APP).files.length}개)`, `- 브라우저 실행 환경: ${ENV}`, `- 업데이트 시험: v2.4 ${V24 ? '실행' : '미실행'} · v2.3 ${V23 ? '실행' : '미실행'} · v2.2 ${V22 ? '실행' : '미실행'} · v1 ${V1 ? '실행' : '미실행'}`, `- 시험한 앱 폴더: ${APP}`, '- 호텔 바우처 시험 파일: 개인정보가 없는 대체 PDF 4개(1-1.pdf 2쪽 · 1-1CN.pdf 1쪽 · 1-2.pdf 2쪽 · 1-2CN.pdf 2쪽). 가족 원본은 시험·캡처에 쓰지 않았어요.', `- 결과: 통과 ${count('통과')} · 실패 ${count('실패')} · 미실행 ${count('미실행')} · 실기기 미확인 ${count('실기기 미확인')}`, '', '| 환경 | 묶음 | 조건 | 기대값 | 관찰값 | 결과 |', '| --- | --- | --- | --- | --- | --- |', ...results.map(r => `| ${esc(r.env)} | ${esc(r.group)} | ${esc(r.cond)} | ${esc(r.expect)} | ${esc(r.observed)} | ${r.status} |`), ''].join('\n');
    fs.writeFileSync(path.join(OUT, 'RESULTS.md'), md);
    fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(results, null, 1));
    fs.rmSync(TMP, { recursive: true, force: true });
    console.log(`\n통과 ${count('통과')} · 실패 ${count('실패')} · 미실행 ${count('미실행')} → ${OUT}`);
    process.exit(count('실패') ? 1 : 0);
  }
})();
