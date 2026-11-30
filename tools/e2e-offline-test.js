/* 상하이 여행수첩 회귀 테스트 (Playwright + 내장 시험 서버)
   실행: node tools/e2e-offline-test.js [v1 원본 폴더]
   - v1 원본 폴더를 주면 "v1 사용 기기 → 수정본 업데이트" 시험(D)도 실행해요. 없으면 '미실행'으로 기록해요.
   - 기대값은 02 일정 원고와 기존 시안에서 정한 값을 이 파일에 직접 적어 두었어요(앱의 routeMaps를 기대값으로 쓰지 않아요).
   - 결과는 test-results/RESULTS.md, results.json, 화면 캡처로 남겨요. */
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const APP = path.join(__dirname, '..');
const dirArg = i => process.argv[i] && fs.existsSync(path.join(process.argv[i], 'index.html')) ? path.resolve(process.argv[i]) : null;
const V1 = dirArg(2), V21 = dirArg(3), VIDEO = dirArg(4), V22 = dirArg(5), V23 = dirArg(6);   // v1 원본, v2.1, 영상 추천본 폴더(업데이트 시험용)
/* 실행할 때마다 새 폴더에 써요. 이전 증빙은 지우지 않아요. */
const OUT = path.join(APP, 'test-results', 'run-' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15));
fs.mkdirSync(OUT, { recursive: true });
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'shtrip-'));
const PORT = 8765, ORIGIN = `http://localhost:${PORT}`, URL0 = ORIGIN + '/index.html';
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ── 02 원고의 시간표에서 옮긴 기대값 ── */
const EXPECT_ALL = [12, 13, 21, 7];
const EXPECT_BASIC = [
  ['depart', 'flightout', 'maglev', 'bag', 'lunch1', 'pearl', 'tower', 'tunnel', 'bund', 'dinner1', 'nanjing', 'home1'],
  ['breakfast2', 'gozhou', 'garden', 'boat', 'bridge', 'riverlunch', 'tea', 'van2', 'yuyuan', 'bfc', 'bfcview', 'home2', 'rest2'],
  ['prep3', 'sub', 'gov', 'xintiandi', 'walk3', 'tian', 'hotpot', 'meet3', 'van', 'disney', 'zooland', 'break3', 'familyrides', 'dinner3', 'leave3', 'returnvan', 'home3'],
  ['pack', 'walk4', 'shop', 'out', 'airport', 'flyhome', 'incheon']
];
/* 지도 버튼 순서대로 본 그림 아이콘(지시서 표 기준) */
const EXPECT_ART = [
  ['airliner', 'airliner', 'maglev', 'hotel', 'meal', 'pearl-tower', 'duoyun-books', 'bund-view', 'meal', 'nanjing-road', 'hotel'],
  ['hotel', 'garden-pavilion', 'water-town-boat', 'fangsheng-bridge', 'meal', 'huxinting', 'meal', 'hotel'],
  ['hotel', 'provisional-gov', 'shikumen', 'meal', 'disneyland-castle', 'zootopia-patrol-car', 'meal', 'hotel'],
  ['hotel', 'nanjing-road', 'pudong-airport', 'airliner', 'airliner']
];
const EXPECT_OPTIONAL = ['parade', 'tree', 'caval', 'castle'];
const EXPECT_MEALS = { lunch1: 2, dinner1: 3, riverlunch: 1, bfc: 1, hotpot: 1, dinner3: 2 };
/* 02 원고의 웨이수이위안 메뉴에서 옮긴 기대 주문문(새우 2·흰밥 1, 요청 없음) */
const WEISHUI_ORDER = ['您好，我们想点以下菜品：', '油爆河虾 2份', '米饭 1份', '谢谢！'];
const MAGLEV_ASK = '请问，磁浮列车售票处怎么走？';
const orderLines = t => t.split(/\n+/).map(l => l.replace(/[\s\u3000]+/g, ' ').trim()).filter(Boolean);
/* 통합 과업지시서와 영상 추천본 원본에서 옮긴 기대값 */
const PICKS = {
  ytGrand: ['上海姥姥家常饭馆(福州路店)', '上海市黄浦区福州路70号', ['dinner1'], 'food'],
  ytFish: ['江边城外烤全鱼(上海世茂店)', '上海市黄浦区南京东路789号上海世茂广场L4层L410', ['nanjing'], 'food'],
  ytDumpling: ['大壶春(福州路文化街店)', '上海市黄浦区浙江中路136号', ['nanjing', 'walk4'], 'food'],
  ytPancake: ['山东杂粮煎饼(德仁里店)', '上海市黄浦区广西北路430号', ['walk4'], 'food'],
  ytMini: ['名创优品IP乐园(全球壹号店)', '上海市黄浦区南京东路479号', ['nanjing'], 'places'],
  ytAhma: ['阿嬷手作·珍藏(上海新天地店)', '上海市黄浦区兴业路123弄6号1楼', ['xintiandi'], 'food'],
  ytMuseum: ['浦东美术馆', '上海市浦东新区滨江大道2777号', ['pearl'], 'places']
};
const NOTE_LINKS = { crab: ['food', 't=1468s'], yuyuan: ['stop', 't=2226s'], tunnel: ['stop', 't=1735s'], gov: ['stop', 't=452s'], shop: ['stop', 't=978s'] };
const LAMB_NAME = '很久以前羊肉串(南京路第一百货店)', LAMB_ADDR = '上海市黄浦区南京东路830号第一百货商业中心B馆6楼';
const LAMB_ORDER = ['您好，我们想点以下菜品：', '呼伦贝尔羊肉串 2份', '烤茄子 1份', '谢谢！'];
const HOTEL_ADDR = '上海市黄浦区山西南路200号';
const MP3 = 'media/places/maglev/story-ko.mp3', MAP3 = 'media/maps/map3.webp';

/* ── 결과 기록 ── */
const results = [];
let ENV = '';
function rec(group, cond, expect, observed, pass) {
  const status = pass === null ? '미실행' : pass ? '통과' : '실패';
  results.push({ env: ENV, group, cond, expect, observed: String(observed), status });
  console.log(`[${status}] ${group} · ${cond} → ${String(observed).replace(/\s+/g, ' ').slice(0, 150)}`);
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
const OPTS = { viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, locale: 'ko-KR', permissions: ['clipboard-read', 'clipboard-write'] };
let profileN = 0;
const newProfile = () => path.join(TMP, 'profile-' + (++profileN));
async function launch(profile, offline) {
  const ctx = await chromium.launchPersistentContext(profile, OPTS);
  if (offline) await ctx.setOffline(true);
  const page = ctx.pages()[0] || await ctx.newPage();
  page._errors = []; page.on('pageerror', e => page._errors.push(e.message));
  return { ctx, page };
}
/* 앱 완전 종료 + 일반 HTTP 캐시만 비우기(서비스워커·Cache Storage·IndexedDB·localStorage는 남김) */
async function quit(ctx, page, profile) {
  try { const cdp = await ctx.newCDPSession(page); await cdp.send('Network.clearBrowserCache'); } catch {}
  await ctx.close();
  for (const d of ['Default/Cache', 'Default/Code Cache', 'Cache', 'Code Cache']) fs.rmSync(path.join(profile, d), { recursive: true, force: true });
}
const state = page => page.evaluate(() => offlineState());
const waitState = (page, want, ms = 30000) => page.waitForFunction(w => w.includes(offlineState()), [].concat(want), { timeout: ms });
const pill = page => page.textContent('#offlinePill');
async function panel(page) {
  if (!(await page.evaluate(() => document.getElementById('modal').open && sheet && sheet[0] === 'offline'))) await page.click('#offlinePill');
  await page.waitForSelector('#offlineTitle');
  return page.evaluate(() => ({ title: document.getElementById('offlineTitle').textContent, count: document.getElementById('offlineCount').textContent, active: document.getElementById('offlineActive').textContent, bad: [...document.querySelectorAll('#offlineBad li')].map(l => l.textContent), error: (document.getElementById('offlineError') || {}).textContent || '' }));
}
/* '자료 내려받기'를 n번 누르고, 작업이 실제로 끝날 때까지 기다려요(탭 뒤 click은 조금 늦게 도착해요) */
const tapGet = async (page, n = 1) => { for (let i = 0; i < n; i++) await page.tap('#body [data-act=offlineGet]', { timeout: 3000 }).catch(() => {}); await sleep(600); await page.waitForFunction(() => !offline.busy, null, { timeout: 150000 }); await sleep(300); await page.waitForFunction(() => !offline.busy, null, { timeout: 150000 }); };
const closeSheet = async page => { if (await page.evaluate(() => document.getElementById('modal').open)) { await page.click('#modal [data-act=close]'); await page.waitForFunction(() => !document.getElementById('modal').open); } };
const enter = async (page, m) => { await page.tap(`[data-act=pick][data-id=${m}]`); await page.tap('[data-act=dates]'); await page.waitForSelector('#routeMap'); };
const precacheOf = dir => { const s = {}; new Function('self', fs.readFileSync(path.join(dir, 'offline-files.js'), 'utf8'))(s); return s.PRECACHE; };
/* 검수 캡처는 용량을 줄이려고 JPEG로 남겨요 */
const shot = (page, name, full) => page.screenshot({ path: path.join(OUT, name + '.jpg'), type: 'jpeg', quality: 62, fullPage: !!full });
/* 새 실행 흉내: 빈 페이지를 거쳐 새 기록 항목으로 열기 */
const fresh = async page => { await page.goto('about:blank'); await page.goto(URL0); };
const titleOf = page => page.textContent('#sheetTitle');
const modalOpen = page => page.evaluate(() => document.getElementById('modal').open);

/* ── 공통 확인: 지도·아이용 음성·PDF가 열리는지 ── */
async function coreWorks(page) {
  const out = {};
  if (await page.locator('[data-act=dates]').count()) await enter(page, 'kid');
  await page.tap('[data-act=day][data-id="1"]');
  out.pins = await page.locator('.rm-stop,.rm-chip').count();
  await page.tap('[data-act=maps]'); await page.waitForSelector('.panelmap');
  out.maps = await page.evaluate(async () => { const a = [...document.querySelectorAll('.panelmap')]; await Promise.all(a.map(i => i.decode().catch(() => {}))); return a.map(i => i.getAttribute('src').split('/').pop() + ':' + i.naturalWidth); });
  await closeSheet(page);
  await page.tap('[data-act=day][data-id="0"]');
  await page.tap('.rm-chip[data-id=maglev]'); await page.waitForSelector('#kidPlayBtn');
  await page.tap('#kidPlayBtn'); await sleep(1300);
  out.audio = await page.evaluate(() => { const a = document.getElementById('kidAudio'); return { t: +a.currentTime.toFixed(2), paused: a.paused, err: a.error ? a.error.code : null }; });
  await page.evaluate(() => document.getElementById('kidAudio').pause());
  await page.locator('#kidColoring').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.getElementById('kidColoring').dataset.ready === '1');
  await page.tap('[data-act=kidColor][data-id="#4f9d69"]'); await page.tap('.kid-region >> text=기차 몸통'); await sleep(200);
  out.color = await page.evaluate(() => { const g = (x, y) => [...document.getElementById('kidColoring').getContext('2d').getImageData(x, y, 1, 1).data].slice(0, 3).join(','); return { body: g(414, 257), windshield: g(265, 352), corner: g(5, 5), src: document.getElementById('kidColoring').dataset.src.split('/').pop() }; });
  await closeSheet(page);
  out.icons = [];
  for (let d = 0; d < 4; d++) { await page.tap(`[data-act=day][data-id="${d}"]`); out.icons.push(await page.evaluate(async () => { const a = [...document.querySelectorAll('#routeMap img.rm-custom')]; await Promise.all(a.map(i => i.decode().catch(() => {}))); return a.filter(i => i.naturalWidth === 144).length + '/' + a.length; })); }
  await page.tap('[data-act=tab][data-id=wallet]');
  out.pdf = await page.evaluate(async () => { await readFiles(); const f = files.find(f => f.type === 'application/pdf'); if (!f) return null; return { size: f.blob.size, head: new TextDecoder().decode(await f.blob.slice(0, 5).arrayBuffer()) }; });
  await page.tap('[data-act=tab][data-id=route]'); await page.waitForSelector('#routeMap');
  return out;
}

/* ══ A. 정상 설치 → 서버·브라우저 종료 → HTTP 캐시만 비우고 오프라인 재실행 ══ */
async function scenarioA() {
  const G = 'A. 정상 설치 후 오프라인 재실행';
  const PRE = precacheOf(APP), N = PRE.files.length;
  root = APP; faults = {}; await startServer();
  const profile = newProfile();
  let { ctx, page } = await launch(profile);
  ENV = `Playwright Chromium ${ctx.browser() ? ctx.browser().version() : (await page.evaluate(() => navigator.userAgent.match(/Chrome\/[\d.]+/)[0]))} (headless, Linux) · 360×740 터치 에뮬레이션`;
  await page.goto(URL0);
  const seen = new Set();
  for (const t0 = Date.now(); Date.now() - t0 < 30000;) { seen.add((await pill(page)).replace(/\d+ \/ \d+/, 'n / N')); if (await state(page) === 'ready') break; await sleep(25); }
  let p = await panel(page);
  rec(G, '새 프로필로 처음 열기(온라인)', `진행 표시 후 '오프라인 준비 완료', ${N} / ${N}, 버전 ${PRE.version}`, `${[...seen].join(' → ')} · ${p.count} · ${p.active}`, p.title === '오프라인 준비 완료' && p.count === `${N} / ${N}` && p.active === PRE.version);
  await shot(page, 'A1-first-install-ready');
  await closeSheet(page);
  await navFlow(page, 'E. 메인·뒤로·앞으로·새로고침 (온라인)');
  await searchFlow(page, 'H. 홈 검색·장소 복사 (온라인, 360×740)');
  await mergeFlow(page, 'V. 영상 추천·양꼬치 통합 (온라인, 360×740)');
  await photoFlow(page, 'P. 사진·식사 기록·아이 활동·현장 메모 (온라인, 360×740)');
  await reviewFlow(page, 'R. 한국어 후기 반영 (온라인, 360×740)');
  await regression(page);
  await quit(ctx, page, profile); await stopServer();

  ({ ctx, page } = await launch(profile, true));
  const resp = await page.goto(URL0).catch(() => null);
  rec(G, '서버·브라우저 종료, HTTP 캐시만 비움, 연결 끊고 재실행', '앱이 서비스워커에서 열림', resp ? `status ${resp.status()}, fromServiceWorker=${resp.fromServiceWorker()}` : '열리지 않음', !!resp && resp.ok() && resp.fromServiceWorker());
  rec(G, '재실행 직후 화면', '어른용·아이용 선택, 장소 검색, 날짜별로 보기가 있는 메인', await page.locator('.home-card').count() + '개 선택 버튼, 검색칸 ' + await page.locator('#placeQuery').count() + ', 날짜 버튼 ' + await page.locator('[data-act=dates]').count() + ', 지도 ' + await page.locator('#routeMap').count(), await page.locator('.home-card').count() === 2 && await page.locator('#placeQuery').count() === 1 && await page.locator('[data-act=dates]').count() === 1 && await page.locator('#routeMap').count() === 0);
  await waitState(page, ['ready', 'missing', 'failed', 'unsupported']).catch(() => {});
  p = await panel(page);
  rec(G, '오프라인 재실행 후 준비 상태', `'오프라인 준비 완료', ${N} / ${N}, 버전 ${PRE.version}`, `${p.title} · ${p.count} · ${p.active}`, p.title === '오프라인 준비 완료' && p.count === `${N} / ${N}` && p.active === PRE.version);
  await shot(page, 'A2-offline-restart-ready');
  await closeSheet(page);
  const core = await coreWorks(page);
  rec(G, '오프라인: 2일차 계획표 지도 2장', 'map2.webp:946, map3.webp:1292', core.maps.join(', '), core.maps.join() === 'map2.webp:946,map3.webp:1292');
  rec(G, '오프라인: 아이용 음성(사용자 탭으로 재생)', '재생 위치 > 0.5초, 오류 없음', JSON.stringify(core.audio), core.audio.t > 0.5 && !core.audio.paused && core.audio.err === null);
  rec(G, '오프라인: 지도 그림 아이콘(1~4일차)', '모든 그림이 144px로 로드: 11/11, 8/8, 8/8, 5/5', core.icons.join(', '), core.icons.join() === '11/11,8/8,8/8,5/5');
  rec(G, '오프라인: 기차 색칠(정식 도안, 초록으로 기차 몸통)', 'maglev-coloring.png · 몸통 79,157,105 · 앞 유리와 바깥 모서리는 흰색', JSON.stringify(core.color), core.color.src === 'maglev-coloring.png' && core.color.body === '79,157,105' && core.color.windshield === '255,255,255' && core.color.corner === '255,255,255');
  rec(G, '오프라인: 저장해 둔 예시 PDF', '%PDF- 로 시작, 29,481바이트', JSON.stringify(core.pdf), !!core.pdf && core.pdf.head === '%PDF-' && core.pdf.size === 29481);
  await page.tap('[data-act=home]'); await page.waitForSelector('[data-act=dates]');
  await navFlow(page, 'E. 메인·뒤로·앞으로·새로고침 (오프라인)');
  await searchFlow(page, 'H. 홈 검색·장소 복사 (오프라인, 360×740)');
  await mergeFlow(page, 'V. 영상 추천·양꼬치 통합 (오프라인, 360×740)');
  await photoFlow(page, 'P. 사진·식사 기록·아이 활동·현장 메모 (오프라인, 360×740)');
  await reviewFlow(page, 'R. 한국어 후기 반영 (오프라인, 360×740)');
  // 1. 이미 활성 워커가 있는데 이번 등록 호출만 실패하는 경우
  const pr = await ctx.newPage(); await pr.addInitScript(() => { navigator.serviceWorker.register = () => Promise.reject(new Error('등록 차단(시험)')); });
  await pr.goto(URL0); await pr.waitForSelector('#placeQuery'); await waitState(pr, ['ready', 'missing', 'failed']).catch(() => {});
  const cold = await pr.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); const w = await askWorker(r.active, 'sh-status', 20000); return { pill: document.getElementById('offlinePill').textContent, worker: w.done + ' / ' + w.total }; });
  const pp = await panel(pr); const note = await pr.evaluate(() => (document.getElementById('offlineUpdateNote') || {}).textContent || '');
  rec(G, '오프라인 재실행 + 서비스워커 등록 호출 실패', `다운로드를 누르지 않아도 준비 완료, 워커 ${N} / ${N}와 화면 ${N} / ${N} 일치, 새 버전 확인 실패는 따로 표시, 오류 문구 없음`, `${cold.pill} · 워커 ${cold.worker} · 화면 ${pp.count} · "${note}" · 오류 "${pp.error}"`, cold.pill === '오프라인 준비 완료' && cold.worker === `${N} / ${N}` && pp.count === `${N} / ${N}` && note.includes('확인하지 못했어요') && pp.error === '');
  await pr.close();
  await speechTests(ctx, 'S. 중국어 듣기 (오프라인, 모의 음성)');
  rec(G, '오프라인 실행 중 스크립트 오류', '0건', page._errors.length + '건 ' + page._errors.join(' | '), page._errors.length === 0);
  await ctx.close();
}

/* ══ E. 메인 → 아이용 → 기차 → 어른용 → 뒤로… ══ */
async function navFlow(page, G) {
  await fresh(page); await page.waitForSelector('[data-act=dates]');
  const home = await page.evaluate(() => ({ cards: [...document.querySelectorAll('.home-card')].map(c => c.querySelector('b').textContent + ':' + Math.round(c.getBoundingClientRect().height) + 'px:' + (c.querySelector('img.home-pic') && c.querySelector('img.home-pic').naturalWidth > 0 ? '그림' : '그림없음')), search: !!document.getElementById('placeQuery') && document.getElementById('placeQuery').getBoundingClientRect().bottom <= innerHeight, dates: !!document.querySelector('[data-act=dates]') && document.querySelector('[data-act=dates]').getBoundingClientRect().bottom <= innerHeight, map: !!document.getElementById('routeMap'), overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth }));
  rec(G, '앱을 새로 열기', "메인에 큰 '어른용'·'아이용' 버튼(그림+글씨, 높이 48px 이상), 장소 검색과 '날짜별로 보기'가 스크롤 없이 함께 보임, 지도 없음, 가로 넘침 0", JSON.stringify(home), home.search && home.dates && home.cards.length === 2 && home.cards.every(c => Number(c.split(':')[1].replace('px', '')) >= 48 && c.endsWith(':그림')) && !home.map && home.overflow <= 0);
  if (G.includes('온라인')) await shot(page, 'E1-home');
  await enter(page, 'kid');
  await page.tap('[data-act=day][data-id="0"]');
  rec(G, "메인에서 '아이용' 선택", '아이용 1일차 지도', await page.textContent('#modeName') + ' · day=' + await page.evaluate(() => day), await page.textContent('#modeName') === '아이용' && await page.evaluate(() => day) === 0);
  await page.locator('.rm-chip[data-id=maglev]').scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, 41)); await sleep(250);
  const y0 = await page.evaluate(() => window.scrollY);
  await page.tap('.rm-chip[data-id=maglev]'); await page.waitForSelector('#kidPhotos');
  const t1 = await titleOf(page);
  await page.tap('#body [data-act=adult]'); await page.waitForSelector('.ride-list');
  const t2 = await titleOf(page);
  rec(G, '1일차 기차 → 어른용 안내', '아이용 · 자기부상열차 → 공항에서 호텔 가는 길', `${t1} → ${t2}`, t1.includes('아이용') && t1.includes('자기부상열차') && t2 === '공항에서 호텔 가는 길');
  await page.goBack(); await page.waitForSelector('#kidPhotos');
  const t3 = await titleOf(page);
  await page.goBack(); await page.waitForFunction(() => !document.getElementById('modal').open);
  const b = await page.evaluate(() => ({ y: window.scrollY, day, mode, focus: document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.id : null }));
  rec(G, '뒤로 → 뒤로', `기차 아이 화면 → 원래 지도 위치(y=${y0}), 1일차, 포커스는 기차 버튼`, `${t3} → ${JSON.stringify(b)}`, t3.includes('아이용') && Math.abs(b.y - y0) < 2 && b.day === 0 && b.mode === 'kid' && b.focus === 'maglev');
  await page.goForward(); await page.waitForSelector('#kidPhotos');
  const f = await page.evaluate(() => ({ title: document.getElementById('sheetTitle').textContent, sheet, ready: !!document.getElementById('kidAudio') }));
  rec(G, '앞으로', '같은 기차 아이 화면', JSON.stringify(f), f.title.includes('자기부상열차') && f.sheet[0] === 'kid' && f.sheet[1] === 'maglev');
  const len1 = await page.evaluate(() => history.length);
  await page.reload(); await page.waitForSelector('#kidPhotos');
  const r = await page.evaluate(() => ({ title: document.getElementById('sheetTitle').textContent, sheet, day, mode, len: history.length, open: document.getElementById('modal').open }));
  rec(G, '상세에서 새로고침', '같은 기차 아이 화면, 기록 길이 그대로', JSON.stringify(r) + ' 이전 길이 ' + len1, r.open && r.sheet[0] === 'kid' && r.sheet[1] === 'maglev' && r.day === 0 && r.mode === 'kid' && r.len === len1);
  await page.goBack(); await page.waitForFunction(() => !document.getElementById('modal').open);
  const b2 = await page.evaluate(() => ({ y: window.scrollY, map: !!document.getElementById('routeMap') }));
  rec(G, '새로고침 뒤 뒤로', `원래 지도 위치(y=${y0})`, JSON.stringify(b2), b2.map && Math.abs(b2.y - y0) < 2);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.tap('[data-act=day][data-id="1"]');
  await page.tap('[data-act=tab][data-id=guide]'); await page.waitForSelector('#query');
  await page.goBack(); await page.waitForSelector('#routeMap');
  const d2 = await page.evaluate(() => ({ day, tab, first: document.querySelector('.rm-stop').dataset.id }));
  rec(G, '2일차로 바꾸고 장소·식당 탭 → 뒤로', '2일차 지도(첫 핀 breakfast2)', JSON.stringify(d2), d2.day === 1 && d2.tab === 'route' && d2.first === 'breakfast2');
  await page.tap('[data-act=home]'); await page.waitForSelector('[data-act=dates]');
  const hint = await page.evaluate(() => document.querySelector('.home-kid').getAttribute('aria-pressed') === 'true' ? '아이용 선택 표시' : '표시 없음');
  await enter(page, 'adult');
  await page.tap('[data-act=day][data-id="0"]');
  await page.tap('.rm-chip[data-id=maglev]'); await page.waitForSelector('.ride-list');
  const a = await page.evaluate(() => ({ mode, title: document.getElementById('sheetTitle').textContent, labelled: document.getElementById('modal').getAttribute('aria-labelledby') }));
  rec(G, '홈 → 어른용 → 같은 기차 아이콘', "메인으로 돌아옴(마지막 모드 '아이용'에 선택 표시), 어른용 환승 안내, 대화상자 제목 연결", `힌트 "${hint}" · ${JSON.stringify(a)}`, hint === '아이용 선택 표시' && a.mode === 'adult' && a.title === '공항에서 호텔 가는 길' && a.labelled === 'sheetTitle');
  await closeSheet(page);
  const c = await page.evaluate(() => ({ focus: document.activeElement.dataset ? document.activeElement.dataset.id : null, map: !!document.getElementById('routeMap') }));
  rec(G, "상세의 '닫기'", '지도로 돌아오고 포커스는 열었던 기차 버튼', JSON.stringify(c), c.map && c.focus === 'maglev');
}

/* ══ H. 홈 검색 · 장소 복사 · 진입 경로별 뒤로 ══ */
async function searchFlow(page, G) {
  const NAME = '渭水园', ADDR = '上海市青浦区朱家角镇北大街182号';
  await fresh(page); await page.waitForSelector('#placeQuery');
  await page.tap('[data-act=pick][data-id=adult]');
  const keys = () => page.locator('#searchResults .search-hit').evaluateAll(a => a.map(b => b.dataset.key));
  const type = async q => { await page.fill('#placeQuery', ''); await page.focus('#placeQuery'); await page.keyboard.insertText(q); await sleep(120); return keys(); };
  const len0 = await page.evaluate(() => history.length);
  for (const q of ['웨', 'ㅇㅇㅅ', NAME]) {
    const k = await type(q);
    const focused = await page.evaluate(() => document.activeElement.id);
    rec(G, `'${q}' 입력(엔터 없이)`, 'shop:weishui 한 건 포함, 입력칸 포커스 유지', `${k.length}건: ${k.slice(0, 6).join(', ')}${k.length > 6 ? ' …' : ''} · 포커스 ${focused}`, k.filter(x => x === 'shop:weishui').length === 1 && focused === 'placeQuery');
  }
  for (const q of ['ㅂ', 'ㅂㅅㄱ', '방생', 'ᄇᄉᄀ']) {
    const k = await type(q);
    rec(G, `'${q}' 입력${q === 'ᄇᄉᄀ' ? '(입력기 초성 자모)' : ''}`, 'stop:bridge(방생교) 포함', `${k.length}건: ${k.slice(0, 6).join(', ')}${k.length > 6 ? ' …' : ''}`, k.includes('stop:bridge'));
  }
  for (const [q, want] of [['동북인가', 'shop:dongbei'], ['둥베이런자', 'shop:dongbei'], ['차지', 'shop:chagee'], ['CHAGEE', 'shop:chagee'], ['chagee', 'shop:chagee']]) {
    const k = await type(q);
    rec(G, `'${q}' 입력`, want + ' 한 건', k.join(', '), k.filter(x => x === want).length === 1);
  }
  const none = await type('ㅋㅋㅋㅋ');
  rec(G, "결과 없는 검색어 'ㅋㅋㅋㅋ'", "'일치하는 장소가 없어요'와 지우기 버튼", `${none.length}건 · ${await page.textContent('#searchResults')}`, none.length === 0 && (await page.textContent('#searchEmpty')).includes('일치하는 장소가 없어요') && await page.locator('#searchResults [data-act=searchClear]').count() === 1);
  const river = await type('강변 식당');
  rec(G, "지역 음식 안내 '강변 식당'", 'shop:river는 독립 가게로 나오지 않음', river.join(', ') || '0건', !river.includes('shop:river'));
  rec(G, '검색어를 여러 번 입력한 뒤 브라우저 기록 길이', `입력 전과 같음(${len0})`, await page.evaluate(() => history.length), (await page.evaluate(() => history.length)) === len0);

  // 방생교: 주소가 없으면 장소명 버튼만
  await type('ㅂㅅㄱ'); await page.tap('.search-hit[data-key="stop:bridge"]'); await page.waitForFunction(() => document.getElementById('modal').open);
  const br = await page.evaluate(() => { const c = document.querySelector('#body .place-copy'); return { h2: document.querySelector('#body h2').textContent, name: c.querySelectorAll('[data-act=copyName]').length, addr: c.querySelectorAll('[data-act=copyAddr]').length, text: c.querySelector('.copy-text').textContent }; });
  rec(G, "'ㅂㅅㄱ' 결과에서 방생교 열기", '방생교 상세, 장소명 복사만 있고 주소 버튼 없음', JSON.stringify(br), br.h2.includes('방생교') && br.name === 1 && br.addr === 0 && br.text === '朱家角放生桥');
  await page.goBack(); await page.waitForFunction(() => !document.getElementById('modal').open);

  // 웨이수이위안: 스크롤 없이 두 버튼, 복사 값
  await type('웨'); await page.evaluate(() => window.scrollTo(0, 60)); await sleep(250);
  const before = await page.evaluate(() => ({ q: document.getElementById('placeQuery').value, y: window.scrollY, n: document.querySelectorAll('.search-hit').length }));
  await page.tap('.search-hit[data-key="shop:weishui"]'); await page.waitForSelector('#body .place-copy');
  const lay = await page.evaluate(() => { const b = document.getElementById('body'), c = b.querySelector('.place-copy'), nb = c.querySelector('[data-act=copyName]'), ab = c.querySelector('[data-act=copyAddr]'), n = nb.getBoundingClientRect(), a = ab.getBoundingClientRect(); return { vw: innerWidth, vh: innerHeight, back: document.querySelector('#modal .sheethead .sheet-back').textContent, title: document.getElementById('sheetTitle').textContent, h2: b.querySelector('h2').textContent, order: [...b.children].map(e => e.className.split(' ')[0] || e.tagName).join('>'), scrollTop: document.getElementById('modal').scrollTop, nameBtn: [Math.round(n.left), Math.round(n.top), Math.round(n.right), Math.round(n.bottom)], addrBtn: [Math.round(a.left), Math.round(a.top), Math.round(a.right), Math.round(a.bottom)], apart: n.right <= a.left || a.right <= n.left || n.bottom <= a.top || a.bottom <= n.top, nameBg: getComputedStyle(nb).backgroundColor, addrBg: getComputedStyle(ab).backgroundColor, addrShown: [...b.querySelectorAll('.copy-text')].filter(t => t.textContent === '上海市青浦区朱家角镇北大街182号').length, clipped: [...c.querySelectorAll('.copy-text, .copy-btn')].some(t => t.scrollWidth > t.clientWidth + 1), bar: getComputedStyle(b.querySelector('.order-bar')).display, hOverflow: document.getElementById('modal').scrollWidth - document.getElementById('modal').clientWidth }; });
  rec(G, "'웨' 결과에서 웨이수이위안 열기(360×740)", "순서: 지역·식당명 > 고덕지도 복사 > 메뉴와 수량 > 함께 전할 말 > 메뉴 설명과 출처. 스크롤 없이 두 복사 버튼의 아랫변이 300px 이내(시안 290px), 높이 48px 이상, 서로 겹치지 않음, 장소명은 진한 녹색·주소는 흰 테두리 버튼, 뒤로 문구 '검색 결과'", JSON.stringify(lay), lay.vw === 360 && lay.vh === 740 && lay.h2 === '웨이수이위안' && lay.back.includes('검색 결과') && lay.order.startsWith('shop-head>address>order-head>dish') && /dish>req-fold>edit>edit>order-bar$/.test(lay.order) && lay.scrollTop === 0 && lay.nameBtn[3] <= 300 && lay.addrBtn[3] <= 300 && lay.nameBtn[3] - lay.nameBtn[1] >= 48 && lay.addrBtn[3] - lay.addrBtn[1] >= 48 && lay.apart && lay.nameBg === 'rgb(34, 84, 76)' && lay.addrBg === 'rgb(255, 255, 255)' && lay.addrShown === 1 && !lay.clipped && lay.hOverflow <= 0);
  await shot(page, G.includes('온라인') ? 'H2-weishui-copy' : 'H2-weishui-copy-offline');
  await page.tap('#body [data-act=copyName]'); await sleep(150);
  const c1 = await page.evaluate(() => navigator.clipboard.readText()), t1 = await page.textContent('#toast');
  await page.tap('#body [data-act=copyAddr]'); await sleep(150);
  const c2 = await page.evaluate(() => navigator.clipboard.readText()), t2 = await page.textContent('#toast');
  rec(G, "웨이수이위안 '장소명 복사'", NAME, `클립보드 "${c1}" · 알림 "${t1}"`, c1 === NAME && t1 === '장소명을 복사했어요');
  rec(G, "웨이수이위안 '주소 복사'", ADDR, `클립보드 "${c2}" · 알림 "${t2}"`, c2 === ADDR && t2 === '주소를 복사했어요');
  await page.evaluate(() => localStorage.removeItem('shMealDraft:weishui')); await page.reload(); await page.waitForSelector('.dish');
  const menu = await page.evaluate(() => food.weishui[3].map(d => ({ cn: d[0], ko: d[1] })));
  const iS = menu.findIndex(m => m.ko.includes('새우')), iR = menu.findIndex(m => m.ko.includes('밥'));
  const bar0 = await page.evaluate(() => ({ display: getComputedStyle(document.querySelector('.order-bar')).display, qty: [...document.querySelectorAll('.dish-qty')].map(i => i.value).join(''), btn: Math.round(Math.min(...[...document.querySelectorAll('.stepper button')].map(b => Math.min(b.getBoundingClientRect().width, b.getBoundingClientRect().height)))) }));
  rec(G, '웨이수이위안 새 주문(담기 전)', '모든 수량 0이 보이고 합계 바는 숨김, 수량 버튼 48px 이상', JSON.stringify(bar0), /^0+$/.test(bar0.qty) && bar0.display === 'none' && bar0.btn >= 48);
  const plusW = i => page.tap(`#body button[data-delta="1"][data-index="${i}"]`);
  await plusW(iS); await sleep(80); const h1 = await page.evaluate(() => document.querySelector('.order-bar').hidden);
  await page.tap(`#body button[data-delta="-1"][data-index="${iS}"]`); await sleep(80); const h0 = await page.evaluate(() => document.querySelector('.order-bar').hidden);
  const units = await page.evaluate(() => { const w = document.getElementById('orderUnits').textContent; showSheet('food', 'laoji'); const l = document.getElementById('orderUnits').textContent; showSheet('food', 'weishui'); return w + ' / 라오지탕 ' + l; });
  rec(G, '주문 바 전환과 단위 표시', '0개 숨김 → 1개 표시 → 다시 0개 숨김(hidden 속성), 라오지탕 단위에 마리 포함', `1개일 때 hidden=${h1}, 다시 0개 hidden=${h0} · ${units}`, h1 === false && h0 === true && units.includes('마리'));
  await plusW(iS); await plusW(iS); await plusW(iR); await sleep(100);
  const bar1 = await page.evaluate(() => { const m = document.getElementById('modal'); m.scrollTop = m.scrollHeight; const bar = document.querySelector('.order-bar').getBoundingClientRect(), last = [...document.querySelectorAll('#body .dining-fold, #body .req-fold')].map(e => e.getBoundingClientRect().bottom); return { text: document.getElementById('orderTotal').textContent, display: getComputedStyle(document.querySelector('.order-bar')).display, barTop: Math.round(bar.top), barBottom: Math.round(bar.bottom), lastBottom: Math.round(Math.max(...last)), vh: innerHeight }; });
  rec(G, '민물새우 2 · 흰밥 1 담기', "하단에 '총 3개 선택 · 점원에게 보여주기', 끝까지 내리면 요청문·출처가 바에 가려지지 않음", JSON.stringify(bar1), bar1.text === '총 3개 선택' && bar1.display !== 'none' && bar1.barBottom <= bar1.vh && bar1.lastBottom <= bar1.barTop + 1);
  await page.evaluate(() => { document.getElementById('modal').scrollTop = 0; });
  await shot(page, G.includes('온라인') ? 'H3-weishui-order-bar' : 'H3-weishui-order-bar-offline');
  await page.tap('#body [data-act=showOrder]'); await page.waitForSelector('.order-text');
  const orderRaw = await page.evaluate(() => document.querySelector('.order-text').innerText);
  const order = orderRaw.replace(/\s+/g, ' ');
  rec(G, '웨이수이위안 중국어 주문문(전체 줄 비교)', WEISHUI_ORDER.join(' / '), orderLines(orderRaw).join(' / '), JSON.stringify(orderLines(orderRaw)) === JSON.stringify(WEISHUI_ORDER));
  await page.goBack(); await page.waitForSelector('.dish');
  await page.fill('#body .dish-qty[data-index="' + iS + '"]', '1'); await sleep(100);
  const bar2 = await page.textContent('#orderTotal');
  await page.tap('#body [data-act=showOrder]'); await page.waitForSelector('.order-text');
  const order2 = (await page.textContent('.order-text')).replace(/\s+/g, ' ');
  rec(G, '새우 수량을 입력칸에서 1로 수정', `합계 2개, 주문문 ${menu[iS].cn} 1`, `${bar2} · ${order2}`, bar2 === '총 2개 선택' && new RegExp(menu[iS].cn + '\\s*1').test(order2) && order2 !== order);
  await page.goBack(); await page.waitForSelector('.dish');
  await page.goBack(); await page.waitForFunction(() => !document.getElementById('modal').open);
  const after = await page.evaluate(() => ({ q: document.getElementById('placeQuery').value, y: window.scrollY, n: document.querySelectorAll('.search-hit').length, mode, home: !!document.querySelector('[data-act=dates]'), focus: document.activeElement.dataset ? document.activeElement.dataset.key : '' }));
  rec(G, '검색에서 연 상세(새로고침·주문문 거친 뒤) → 뒤로', `검색어 '웨', 결과 ${before.n}건, 스크롤 ${before.y}, 어른용, 포커스는 눌렀던 결과`, JSON.stringify(after), after.home && after.q === '웨' && after.n === before.n && Math.abs(after.y - before.y) < 2 && after.mode === 'adult' && after.focus === 'shop:weishui');
  await page.goForward(); await page.waitForSelector('#body .place-copy');
  const fw = await page.evaluate(() => sheet.join(':'));
  await page.goBack(); await page.waitForFunction(() => !document.getElementById('modal').open);
  rec(G, '앞으로 → 다시 뒤로', "food:weishui 상세 → 검색어 '웨' 복원", `${fw} → "${await page.inputValue('#placeQuery')}"`, fw === 'food:weishui' && (await page.inputValue('#placeQuery')) === '웨');

  // 복사 영역 위치: 여러 종류의 상세에서 제목 바로 아래
  const spots = await page.evaluate(() => { const out = {}; for (const [t, i] of [['stop', 'pearl'], ['hotel', ''], ['food', 'yang'], ['food', 'dim'], ['food', 'chagee'], ['food', 'cafe'], ['near', 'railMuseum'], ['stop', 'tea'], ['stop', 'lunch1']]) { showSheet(t, i); const b = document.getElementById('body'), h = b.querySelector('h2'), c = b.querySelector('.place-copy'); out[t + ':' + i] = !!c && (h.nextElementSibling === c || (h.closest('.shop-head') || {}).nextElementSibling === c) && b.querySelectorAll(':scope > .place-copy').length === 1; } closeModal(); return out; });
  rec(G, '관광지·호텔·일반 식당·주문 식당·밀크티·찻집·인근 가게 상세', '모두 제목 바로 아래에 고덕지도 복사 영역이 하나(인근 가게 목록 안의 주소는 별도)', JSON.stringify(spots), Object.values(spots).every(Boolean));

  // 아이용: 검색과 지도 두 경로
  await page.tap('[data-act=pick][data-id=kid]');
  const kk = await type('자기부상');
  await page.tap('.search-hit[data-key="stop:maglev"]'); await page.waitForSelector('#kidPhotos');
  const ks = await titleOf(page);
  await page.goBack(); await page.waitForFunction(() => !document.getElementById('modal').open);
  const kb = await page.evaluate(() => ({ q: document.getElementById('placeQuery').value, mode, pressed: document.querySelector('.home-kid').getAttribute('aria-pressed'), n: document.querySelectorAll('.search-hit').length }));
  rec(G, "아이용 선택 → '자기부상' 검색 → 결과 열기 → 뒤로", "아이용 기차 화면 → 검색어 '자기부상'과 결과, 아이용 선택 표시", `${kk.join(', ')} → ${ks} → ${JSON.stringify(kb)}`, kk.includes('stop:maglev') && ks.includes('아이용') && kb.q === '자기부상' && kb.mode === 'kid' && kb.pressed === 'true' && kb.n === kk.length);
  await page.tap('[data-act=dates]'); await page.waitForSelector('#routeMap'); await page.tap('[data-act=day][data-id="0"]');
  await page.locator('.rm-chip[data-id=maglev]').scrollIntoViewIfNeeded(); await page.evaluate(() => window.scrollBy(0, 23)); await sleep(250);
  const my = await page.evaluate(() => window.scrollY);
  await page.tap('.rm-chip[data-id=maglev]'); await page.waitForSelector('#kidPhotos');
  const ms = await titleOf(page);
  await page.goBack(); await page.waitForFunction(() => !document.getElementById('modal').open);
  const mb = await page.evaluate(() => ({ map: !!document.getElementById('routeMap'), day, y: window.scrollY }));
  rec(G, '날짜별로 보기 → 1일차 지도의 기차 → 뒤로', `아이용 기차 화면 → 1일차 지도 위치 y=${my}`, `${ms} → ${JSON.stringify(mb)}`, ms.includes('아이용') && mb.map && mb.day === 0 && Math.abs(mb.y - my) < 2);
  await page.tap('[data-act=day][data-id="1"]'); await page.tap('.rm-stop[data-id=breakfast2]'); await page.waitForFunction(() => document.getElementById('modal').open);
  const prep = await page.evaluate(() => ({ back: document.querySelector('#modal .sheethead .sheet-back').textContent, text: document.getElementById('body').textContent, adult: !!document.querySelector('#body [data-act=adult]'), icon: !!document.querySelector('.rm-stop[data-id=breakfast2] img.rm-custom'), photos: !!document.getElementById('kidPhotos') }));
  rec(G, '아이용: 그림 아이콘만 있는 호텔 조식', "준비 중 안내와 '어른용 안내 보기', 뒤로 문구 '2일차 지도'", JSON.stringify({ ...prep, text: prep.text.slice(0, 60) }), prep.icon && !prep.photos && prep.text.includes('준비 중') && prep.adult && prep.back.includes('2일차 지도'));
  await closeSheet(page); await page.tap('[data-act=day][data-id="0"]');
  await page.tap('[data-act=home]'); await page.waitForSelector('#placeQuery');
  rec(G, '지도의 홈 → 메인', "검색어 '자기부상'이 남아 있음", await page.inputValue('#placeQuery'), (await page.inputValue('#placeQuery')) === '자기부상');
  // 4b. 아이용 검색에서 가게를 고르면 준비 안내가 먼저
  const kw = await type('웨');
  await page.tap('.search-hit[data-key="shop:weishui"]'); await page.waitForFunction(() => document.getElementById('modal').open);
  const ki = await page.evaluate(() => ({ sheet: sheet.join('|'), text: document.getElementById('body').textContent, adult: !!document.querySelector('#body [data-act=food][data-id=weishui]') }));
  await page.tap('#body [data-act=food][data-id=weishui]'); await page.waitForSelector('#body .place-copy');
  const ka = await page.evaluate(() => sheet.join('|'));
  rec(G, "아이용에서 '웨' 검색 → 웨이수이위안", "준비 안내와 '어른용 안내 보기'가 먼저, 누르면 food|weishui 상세", `${ki.sheet} · ${ki.text.slice(0, 40)} → ${ka}`, ki.sheet === 'kidinfo|food:weishui' && ki.text.includes('준비 중') && ki.adult && ka === 'food|weishui');
  await closeSheet(page);
  await page.tap('[data-act=pick][data-id=adult]');
  // 4c. 강남제일다루는 지점 카드 한 건
  const tea = await type('강남제일');
  await page.tap('.search-hit[data-key="shop:firstTea"]'); await page.waitForFunction(() => document.getElementById('modal').open);
  const teaIn = await page.evaluate(() => ({ h2: document.querySelector('#body h2').textContent, more: !!document.querySelector('#body [data-act=food][data-id=cafe]') }));
  await closeSheet(page);
  const apo = await type('아포');
  rec(G, "'강남제일' · '아포' 검색", '강남제일다루는 shop:firstTea 한 건(주변 찻집은 그 안에서), 아포차루는 별도 지점', `${tea.join(', ')} · ${JSON.stringify(teaIn)} · ${apo.join(', ')}`, JSON.stringify(tea) === '["shop:firstTea"]' && teaIn.h2 === '강남제일다루' && teaIn.more && apo.includes('shop:apoTea'));
  const pol = [await type('ㅇㅇㅅ'), await type('차지')];
  rec(G, "정렬 정책('ㅇㅇㅅ', '차지')", '앞부분이 일치하는 지점을 맨 위에, 다른 일정의 부분 일치는 그 뒤에 표시', pol.map(k => k.join(', ')).join(' / '), pol[0][0] === 'shop:weishui' && pol[1][0] === 'shop:chagee' && pol[0].slice(1).every(k => k.startsWith('stop:')) && pol[1].slice(1).every(k => k.startsWith('stop:')));
  // 4a. 입력 직후 새로고침
  await type('웨'); await page.reload(); await page.waitForSelector('#placeQuery');
  rec(G, "'웨' 입력 직후 새로고침", "검색어 '웨'와 결과가 남음", `"${await page.inputValue('#placeQuery')}" · ${(await keys()).join(', ')}`, (await page.inputValue('#placeQuery')) === '웨' && (await keys()).includes('shop:weishui'));
  // 3. 바꾼 시각이 지도·시간표·검색에 함께 반영
  const timeIn = async () => { await type('동방명주'); const s = await page.textContent('.search-hit[data-key="stop:pearl"] .muted'); await page.tap('[data-act=dates]'); await page.waitForSelector('#routeMap'); await page.tap('[data-act=day][data-id="0"]'); const r = await page.evaluate(() => ({ map: document.querySelector('.rm-stop[data-id=pearl] time').textContent, list: document.querySelector('.stop[data-id=pearl] time').textContent })); return { search: s, ...r }; };
  await page.tap('[data-act=dates]'); await page.waitForSelector('#routeMap'); await page.tap('[data-act=day][data-id="0"]');
  await page.tap('.stop[data-id=pearl]'); await page.waitForSelector('#edtime', { state: 'attached' });
  await page.evaluate(() => { document.querySelector('details.edit:has(#edtime)').open = true; }); await page.fill('#edtime', '16:17'); await page.tap('[data-act=saveTime]'); await sleep(200); await closeSheet(page);
  await page.tap('[data-act=home]'); await page.waitForSelector('#placeQuery');
  const tm1 = await timeIn();
  await page.tap('.stop[data-id=pearl]'); await page.waitForSelector('#edtime', { state: 'attached' }); await page.evaluate(() => { document.querySelector('details.edit:has(#edtime)').open = true; }); await page.tap('[data-act=resetTime]'); await sleep(200); await closeSheet(page);
  await page.tap('[data-act=home]'); await page.waitForSelector('#placeQuery');
  const tm0 = await timeIn();
  rec(G, '동방명주 시각을 16:17로 바꾼 뒤 → 원래 시각 복원', '지도·시간표·홈 검색 모두 16:17 → 모두 14:00', `${JSON.stringify(tm1)} → ${JSON.stringify(tm0)}`, tm1.map === "16:17" && tm1.list === "16:17" && tm1.search.includes("16:17") && tm0.map === "14:00" && tm0.list === "14:00" && tm0.search.includes("14:00"));
  // 2. 마지막으로 본 날짜 이어 열기
  await page.tap('[data-act=day][data-id="2"]'); await page.tap('[data-act=home]'); await page.waitForSelector('#placeQuery');
  await page.tap('[data-act=dates]'); await page.waitForSelector('#routeMap');
  const d3 = await page.evaluate(() => ({ day, first: document.querySelector('.rm-stop').dataset.id }));
  rec(G, "1일차 → 3일차 → 홈 → '날짜별로 보기'", '3일차 지도(첫 핀 prep3)', JSON.stringify(d3), d3.day === 2 && d3.first === 'prep3');
  // 5. 중첩 상세의 포커스 복귀 + 장소·식당 탭 상태
  await page.tap('[data-act=day][data-id="1"]'); await page.tap('.rm-stop[data-id=riverlunch]'); await page.waitForFunction(() => document.getElementById('modal').open);
  await page.tap('#body .listing[data-act=food][data-id=weishui]'); await page.waitForSelector('#body .place-copy');
  await page.goBack(); await page.waitForSelector('#body .listing[data-act=food][data-id=weishui]');
  const nf = await page.evaluate(() => { const a = document.activeElement; return { inBody: !!a.closest('#body'), act: a.dataset.act, id: a.dataset.id, sheet: sheet.join('|') }; });
  await page.goBack(); await page.waitForFunction(() => !document.getElementById('modal').open);
  const nf2 = await page.evaluate(() => document.activeElement.dataset.id);
  rec(G, '강변 점심 → 웨이수이위안 → 뒤로 → 뒤로', '포커스가 상위 상세의 웨이수이위안 버튼으로, 다시 뒤로 가면 지도의 강변 점심 핀으로', `${JSON.stringify(nf)} → ${nf2}`, nf.inBody && nf.act === 'food' && nf.id === 'weishui' && nf.sheet === 'stop|riverlunch' && nf2 === 'riverlunch');
  await page.tap('[data-act=tab][data-id=guide]'); await page.waitForSelector('#query'); await page.tap('[data-act=scope][data-id=food]');
  await page.focus('#query'); await page.keyboard.insertText('웨'); await sleep(120);
  await page.tap('#results .listing[data-id=weishui]'); await page.waitForSelector('#body .place-copy');
  const gb = await page.evaluate(() => document.querySelector('#modal .sheethead .sheet-back').textContent);
  await page.goBack(); await page.waitForFunction(() => !document.getElementById('modal').open);
  const gs = await page.evaluate(() => ({ tab, scope, q: document.getElementById('query').value, rows: document.querySelectorAll('#results .listing').length, day }));
  rec(G, "2일차 '장소·식당' 탭 → 주변 식당 → '웨' → 상세 → 뒤로", "뒤로 문구 '장소·식당', 주변 식당·검색어 '웨'·결과가 그대로", `${gb} → ${JSON.stringify(gs)}`, gb.includes('장소·식당') && gs.tab === 'guide' && gs.scope === 'food' && gs.q === '웨' && gs.rows === 1 && gs.day === 1);
  await page.tap('[data-act=tab][data-id=route]'); await page.waitForSelector('#routeMap'); await page.tap('[data-act=day][data-id="0"]');
  await page.tap('[data-act=home]'); await page.waitForSelector('#placeQuery');
  await page.tap('[data-act=searchClear]'); await page.tap('[data-act=pick][data-id=adult]');
}

/* ══ V. 영상 추천본 통합과 헌지우이첸 양꼬치 ══ */
async function mergeFlow(page, G) {
  await fresh(page); await page.waitForSelector('#placeQuery'); await page.tap('[data-act=pick][data-id=adult]');
  const keys = () => page.locator('#searchResults .search-hit').evaluateAll(a => a.map(b => b.dataset.key));
  const type = async q => { await page.fill('#placeQuery', ''); await page.focus('#placeQuery'); await page.keyboard.insertText(q); await sleep(120); return keys(); };
  if (VIDEO) { const same = fs.readFileSync(path.join(VIDEO, 'js/video-picks.js')).equals(fs.readFileSync(path.join(APP, 'js/video-picks.js'))); rec(G, '영상 추천본의 js/video-picks.js', '원본과 바이트 단위로 같음(출처·후보 7곳·메모 5건 전부)', same ? '같음' : '다름', same); }
  const data = await page.evaluate(() => ({ picks: Object.fromEntries(videoCandidates.map(c => [c.id, [nearbyPlaces[c.id][2], nearbyPlaces[c.id][3], c.stops, c.scope, c.stops.every(s => placeGuides[s].places.includes(c.id)), nearbyPlaces[c.id][0].length > 0 && nearbyPlaces[c.id][4].length > 20, guideSources(nearbyPlaces[c.id][5]).length]])), items: days.map(d => d.items.length).join('·'), foods1: byId.dinner1.foods.join(','), notes: Object.keys(videoNotes).join(',') }));
  const okPicks = Object.entries(PICKS).every(([id, [cn, addr, stops, scope]]) => { const d = data.picks[id]; return d && d[0] === cn && d[1] === addr && JSON.stringify(d[2]) === JSON.stringify(stops) && d[3] === scope && d[4] && d[5] && d[6] >= 2; });
  rec(G, '영상 추천 7곳의 중국어명·주소·연결 일정·분류·설명·출처', Object.entries(PICKS).map(([id, v]) => id + '→' + v[2].join('+')).join(', '), Object.entries(data.picks).map(([id, v]) => `${id}:${v[0]}→${v[2].join('+')}(${v[3]}, 출처 ${v[6]})`).join(' / '), okPicks && Object.keys(data.picks).length === 7);
  rec(G, '가족 확정 일정과 기본 저녁 후보', '일정 12·13·21·7, 1일차 저녁 후보 yang,crab,dongbei 그대로, 메모 5건', `${data.items} · ${data.foods1} · ${data.notes}`, data.items === '12·13·21·7' && data.foods1 === 'yang,crab,dongbei' && data.notes === 'crab,yuyuan,tunnel,gov,shop');
  // 날짜별 목록
  await page.tap('[data-act=dates]'); await page.waitForSelector('#routeMap');
  const listOf = async (d, sc) => { await page.tap(`[data-act=day][data-id="${d}"]`); if (!(await page.locator('#query').count())) { await page.tap('[data-act=tab][data-id=guide]'); await page.waitForSelector('#query'); } await page.tap(`[data-act=scope][data-id=${sc}]`); return page.evaluate(() => { const rows = [...document.querySelectorAll('#results > *')]; const h = rows.findIndex(r => r.classList.contains('picks-head')); return { head: h >= 0 ? rows[h].textContent : '', picks: h >= 0 ? rows.slice(h + 1).map(r => r.dataset.id) : [], all: rows.filter(r => r.dataset.id).map(r => r.dataset.id) }; }); };
  const d1f = await listOf(0, 'food'), d1p = await listOf(0, 'places'), d4f = await listOf(3, 'food'), d3f = await listOf(2, 'food');
  rec(G, '날짜별 목록의 추천', "제목 '근처에서 더 가볼 곳'. 1일차 식당: ytGrand, ytFish, ytDumpling, lamb / 1일차 장소: ytMini, ytMuseum / 4일차 식당: ytDumpling, ytPancake, hopeKaweh / 3일차 식당: ytAhma, dashidai, dimXtd. 같은 지점은 한 번만", `${d1f.head} · ${d1f.picks.join(',')} / ${d1p.picks.join(',')} / ${d4f.picks.join(',')} / ${d3f.picks.join(',')}`, d1f.head === '근처에서 더 가볼 곳' && d1f.picks.slice().sort().join() === 'lamb,ytDumpling,ytFish,ytGrand' && d1p.picks.slice().sort().join() === 'ytMini,ytMuseum' && d4f.picks.slice().sort().join() === 'hopeKaweh,ytDumpling,ytPancake' && d3f.picks.join() === 'ytAhma,dashidai,dimXtd' && [d1f, d1p, d4f, d3f].every(l => new Set(l.all).size === l.all.length));
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await sleep(250); const gy = await page.evaluate(() => window.scrollY);
  await page.tap('#results .listing[data-id=ytAhma]'); await page.waitForSelector('#body .place-copy');
  const ah = await page.evaluate(() => ({ h2: document.querySelector('#body h2').textContent, text: document.getElementById('body').textContent.includes('쌀떡이 들어간 밀크티') && document.getElementById('body').textContent.includes('打·米麻薯'), links: [...document.querySelectorAll('#body details.field-sources a')].map(a => a.href).filter(h => h.includes('t=349s') || h.includes('B0I67HOYT9')).length }));
  await page.tap('#body [data-act=copyName]'); await sleep(120); const ahc = await page.evaluate(() => navigator.clipboard.readText());
  await page.goBack(); await page.waitForFunction(() => !document.getElementById('modal').open);
  const gb = await page.evaluate(() => ({ tab, scope, day, y: window.scrollY }));
  rec(G, '3일차 주변 식당 → 아마수작 → 뒤로', `쌀모찌 밀크티 설명과 영상 시각·지점 출처, 장소명 복사 ${PICKS.ytAhma[0]}, 돌아오면 3일차 주변 식당 목록 위치(y=${gy})`, `${JSON.stringify(ah)} · 복사 "${ahc}" · ${JSON.stringify(gb)}`, ah.h2 === '아마수작 신천지점' && ah.text && ah.links === 2 && ahc === PICKS.ytAhma[0] && gb.tab === 'guide' && gb.scope === 'food' && gb.day === 2 && Math.abs(gb.y - gy) < 2);
  // 기존 카드의 영상 메모 5건
  const notes = await page.evaluate(L => { const out = {}; for (const [id, [t, tm]] of Object.entries(L)) { showSheet(t, id); const sec = document.querySelector('#body .video-note'); out[id] = !!sec && sec.querySelector('p').textContent === videoNotes[id][0] && [...sec.querySelectorAll('a')].some(a => a.href.includes(tm)); } closeModal(); return out; }, NOTE_LINKS);
  rec(G, '기존 카드의 영상 메모 5건(해가대원·예원·관광터널·임시정부·마지막 날 간식)', '각 상세에 메모 본문과 재생 시각 링크(24:28, 37:06, 28:55, 07:32, 16:18)', JSON.stringify(notes), Object.values(notes).length === 5 && Object.values(notes).every(Boolean));
  // 1일차 저녁 상세
  await page.tap('[data-act=tab][data-id=route]'); await page.waitForSelector('#routeMap'); await page.tap('[data-act=day][data-id="0"]');
  const pin = await page.textContent('.rm-stop[data-id=dinner1] small');
  await page.tap('.rm-stop[data-id=dinner1]'); await page.waitForFunction(() => document.getElementById('modal').open);
  const din = await page.evaluate(() => { const hs = [...document.querySelectorAll('#body > h3.section')]; const after = h => { const o = []; for (let e = h.nextElementSibling; e && e.classList.contains('listing'); e = e.nextElementSibling) o.push(e.dataset.id); return o; }; const fam = hs.find(h => h.textContent.includes('가족 계획')), more = hs.find(h => h.textContent === '주변에서 더 고르기'); return { fam: fam ? after(fam).join(',') : '', more: more ? after(more).join(',') : '' }; });
  await page.tap('#body .listing[data-id=ytGrand]'); await page.waitForSelector('#body .place-copy'); const gr = await page.textContent('#body h2'); await closeSheet(page);
  rec(G, '1일차 와이탄 저녁', "지도 핀 '가족 계획 식당 3곳', 상세의 '가족 계획' 3곳(yang,crab,dongbei)과 '주변에서 더 고르기'(ytGrand,lamb), 추천 카드가 실제로 열림", `${pin} · ${JSON.stringify(din)} · ${gr}`, pin === '가족 계획 식당 3곳' && din.fam === 'yang,crab,dongbei' && din.more === 'ytGrand,lamb' && gr === '상하이 라오라오 가정식');
  // 검색
  await page.tap('[data-act=home]'); await page.waitForSelector('#placeQuery');
  const dh = await type('다후춘'); const dhDays = dh.length ? await page.textContent('.search-hit[data-key="shop:ytDumpling"] .count') : '';
  const al = {}; for (const q of ['양꼬치', '헌지우이첸', '헌지우이치엔', '옛날옛적에', '很久以前羊肉串']) al[q] = (await type(q)).join(',');
  rec(G, "검색: '다후춘'과 양꼬치 별칭 5개", '다후춘은 한 지점(shop:ytDumpling)에 두 날짜 12.26 · 12.29, 별칭은 모두 shop:lamb', `${dh.join(',')} (${dhDays}) · ${JSON.stringify(al)}`, dh.join() === 'shop:ytDumpling' && dhDays === '12.26 · 12.29' && Object.values(al).every(v => v.split(',')[0] === 'shop:lamb' && v.split(',').filter(k => k === 'shop:lamb').length === 1));
  // 양꼬치 주문과 복사
  await page.evaluate(() => localStorage.removeItem('shMealDraft:lamb')); await page.reload(); await page.waitForSelector('#placeQuery');
  await type('양꼬치'); await page.tap('.search-hit[data-key="shop:lamb"]'); await page.waitForSelector('#body .place-copy');
  const ll = await page.evaluate(() => { const b = document.getElementById('body'), n = b.querySelector('[data-act=copyName]').getBoundingClientRect(), a = b.querySelector('[data-act=copyAddr]').getBoundingClientRect(), d = b.querySelector('.dish').getBoundingClientRect(); return { vw: innerWidth, vh: innerHeight, h2: b.querySelector('h2').textContent, kicker: b.querySelector('.shop-head .kicker').textContent, nameBottom: Math.round(n.bottom), addrBottom: Math.round(a.bottom), firstDish: Math.round(d.top), dishes: [...b.querySelectorAll('.dish-name')].map(x => x.querySelector('b').textContent + '/' + x.querySelector('small').textContent).join(', '), qty: [...b.querySelectorAll('.dish-qty')].map(i => i.value).join(''), barHidden: b.querySelector('.order-bar').hidden, note: b.textContent.includes('전달받은 영상 다섯 편에서는 이 지점 방문을 확인하지 못했어요'), hOverflow: document.getElementById('modal').scrollWidth - document.getElementById('modal').clientWidth }; });
  await page.tap('#body [data-act=copyName]'); await sleep(120); const c1 = await page.evaluate(() => navigator.clipboard.readText());
  await page.tap('#body [data-act=copyAddr]'); await sleep(120); const c2 = await page.evaluate(() => navigator.clipboard.readText());
  rec(G, "'양꼬치' 검색 → 헌지우이첸 상세(360×740)", `복사 버튼이 메뉴보다 위, 새 주문은 모두 0, 메뉴 3개(양꼬치는 세트 단위), 출처 안내 문장. 복사 값 ${LAMB_NAME} / ${LAMB_ADDR}`, `${JSON.stringify(ll)} · "${c1}" / "${c2}"`, ll.vw === 360 && ll.h2.startsWith('헌지우이첸 양꼬치') && ll.kicker === '난징동루 · 제일백화점 B관 6층' && ll.nameBottom < ll.firstDish && ll.addrBottom < ll.firstDish && ll.addrBottom <= 740 && ll.dishes === '후룬베이얼 양꼬치 (세트)/呼伦贝尔羊肉串, 가지구이/烤茄子, 옥수수알구이/烤玉米粒' && ll.qty === '000' && ll.barHidden && ll.note && ll.hOverflow <= 0 && c1 === LAMB_NAME && c2 === LAMB_ADDR);
  await shot(page, G.includes('온라인') ? 'V1-lamb-detail' : 'V1-lamb-detail-offline');
  const plus = i => page.tap(`#body button[data-delta="1"][data-index="${i}"]`);
  await plus(0); await plus(0); await plus(1); await sleep(100); const tot = await page.textContent('#orderTotal');
  const ph = await page.evaluate(() => [...document.querySelectorAll('#body details.phrase')].map(d => d.querySelector('summary').textContent + ':' + d.querySelector('.phrase-cn').textContent + ':' + !!d.querySelector('[data-speak]') + ':' + !!d.querySelector('[data-act=copy]')));
  await page.tap('#body [data-act=showOrder]'); await page.waitForSelector('.order-text');
  const lo = orderLines(await page.evaluate(() => document.querySelector('.order-text').innerText));
  await page.tap('#body [data-act=copy]'); const lc = orderLines(await page.evaluate(() => navigator.clipboard.readText()));
  rec(G, '양꼬치 2세트 · 가지구이 1개', `총 3개 선택, 주문문 ${LAMB_ORDER.join(' / ')}(옥수수알구이는 빠짐), 복사 값 동일, 아이 몫·대기 질문 2개`, `${tot} · ${lo.join(' / ')} · 복사 ${JSON.stringify(lc) === JSON.stringify(lo) ? '동일' : '다름'} · ${ph.join(' | ')}`, tot === '총 3개 선택' && JSON.stringify(lo) === JSON.stringify(LAMB_ORDER) && JSON.stringify(lc) === JSON.stringify(LAMB_ORDER) && ph.length === 2 && ph[0].includes('小朋友吃的，请不要放辣椒。:true:true') && ph[1].includes('我们一共七位，可以坐一桌吗？大概要等多久？:true:true'));
  await shot(page, G.includes('온라인') ? 'V2-lamb-order' : 'V2-lamb-order-offline');
  await closeSheet(page); await page.evaluate(() => localStorage.removeItem('shMealDraft:lamb'));
  await page.tap('[data-act=pick][data-id=kid]'); await type('양꼬치'); await page.tap('.search-hit[data-key="shop:lamb"]'); await page.waitForFunction(() => document.getElementById('modal').open);
  const kl = await page.evaluate(() => sheet.join('|') + ' · ' + document.getElementById('body').textContent.includes('준비 중'));
  await closeSheet(page); await page.tap('[data-act=searchClear]'); await page.tap('[data-act=pick][data-id=adult]');
  rec(G, "아이용에서 '양꼬치' 검색", '준비 안내가 먼저(kidinfo|food:lamb)', kl, kl === 'kidinfo|food:lamb · true');
}

/* ══ P. 실제 사진 · ‘먹었어요’ · 아이용 기차 · 밴/유모차 메모 ══ */
/* 지시서 2절과 사진 묶음의 연결표에서 옮긴 기대값(장소 → 사진 파일 순서) */
const PHOTO_MAP = {
  maglev: ['maglev-sign', 'maglev-pvg', 'longyang-hall', 'longyang-metro2'], break3: ['nick-judy', '14-z9', '15-signal', '17-paw'], zooland: ['hot-pursuit', '16-officer'],
  disney: ['mickey-fountain'], familyrides: ['mickey-fountain', 'donald'], pearl: ['oriental-pearl'], bund: ['bund'], nanjing: ['nanjing-east'], walk4: ['nanjing-east'],
  garden: ['kezhi-garden'], boat: ['zhujiajiao-boats'], bridge: ['fangsheng-bridge'], yuyuan: ['jiuqu-bridge'], gov: ['provisional-sign', 'provisional-entry', 'kim-gu'], xintiandi: ['xintiandi'], tian: ['tianzifang'],
  lamb: ['01-l39', '02-l40', '03-l46'], crab: ['04-c2', '05-c9', '06-c10'], firstTea: ['07-t3', '08-t11', '09-t8', '10-t10'], ytGrand: ['11-g48', '12-g51', '13-g52']
};
async function photoFlow(page, G) {
  await fresh(page); await page.waitForSelector('#placeQuery'); await page.tap('[data-act=pick][data-id=adult]');
  await page.evaluate(() => { localStorage.removeItem('shTripAte'); localStorage.removeItem('shTripVan'); localStorage.removeItem('shMealDraft:yang'); });
  const keys = () => page.locator('#searchResults .search-hit').evaluateAll(a => a.map(b => b.dataset.key));
  const type = async q => { await page.fill('#placeQuery', ''); await page.focus('#placeQuery'); await page.keyboard.insertText(q); await sleep(120); return keys(); };
  const home = await page.evaluate(() => ({ pre: document.querySelector('[data-act=precheck]').getBoundingClientRect().bottom <= innerHeight, search: document.getElementById('placeQuery').getBoundingClientRect().bottom <= innerHeight, dates: document.querySelector('[data-act=dates]').getBoundingClientRect().bottom <= innerHeight }));
  // 사진 37장
  const ph = await page.evaluate(async () => { const files = [...new Set(Object.values(photoBank).map(p => p.file))]; let ok = 0, bytes = 0; for (const f of files) { const r = await fetch(f); const b = await r.blob(); if (r.ok && b.type === 'image/webp' && b.size > 5000) ok++; bytes += b.size; } const fields = Object.values(photoBank).filter(p => p.label && p.adult && p.author && p.license && /^https:/.test(p.licenseUrl) && /^https:/.test(p.source) && (p.published || p.taken)).length; const nd = Object.values(photoBank).filter(p => p.license === 'CC BY-NC-ND 4.0').length; return { files: files.length, ok, bytes, fields, nd, map: Object.fromEntries(Object.entries(placePhotos).map(([k, v]) => [k, v])) }; });
  const mapOk = JSON.stringify(Object.keys(PHOTO_MAP).sort().map(k => [k, PHOTO_MAP[k]])) === JSON.stringify(Object.keys(ph.map).sort().map(k => [k, ph.map[k]]));
  rec(G, '실제 사진 파일과 장소 연결', '고유 파일 37개가 모두 열리고(WebP), 37장 모두 설명·촬영자·이용 조건·출처·시기 표시, CC BY-NC-ND 17장, 장소 20곳 연결이 기대표와 같음', `파일 ${ph.files}개 중 ${ph.ok}개 열림(${ph.bytes}B) · 표기 완비 ${ph.fields}장 · ND ${ph.nd}장 · 연결 ${Object.keys(ph.map).length}곳 ${mapOk ? '일치' : '불일치'}`, ph.files === 37 && ph.ok === 37 && ph.fields === 37 && ph.nd === 17 && mapOk);
  rec(G, '첫 화면', "'출발 전 확인할 것' 버튼이 장소 검색·날짜별로 보기와 함께 한 화면에 보임", JSON.stringify(home), home.pre && home.search && home.dates);
  const gm = await type('상하이 그랜드마더');
  await page.tap('.search-hit[data-key="shop:ytGrand"]'); await page.waitForSelector('#body .place-copy');
  const g1 = await page.evaluate(() => ({ strip: document.querySelector('#body .photo-strip small').textContent, copyTop: Math.round(document.querySelector('#body [data-act=copyName]').getBoundingClientRect().bottom), stripTop: Math.round(document.querySelector('#body .photo-strip').getBoundingClientRect().top), ate: [...document.querySelectorAll('#body .ate-row b')].map(b => b.textContent).join(',') }));
  await page.tap('#body .photo-strip'); await page.waitForSelector('#photoRoll');
  await page.tap('[data-act=photoGo][data-id="1"]'); await sleep(500);
  const v = await page.evaluate(() => { const i = Number(document.getElementById('photoView').dataset.index), f = document.querySelectorAll('#photoRoll figure')[i], im = f.querySelector('img'); return { count: document.getElementById('photoCount').textContent, label: f.querySelector('figcaption b').textContent, credit: f.querySelector('.photo-credit').textContent, ratio: Math.abs(im.clientWidth / im.clientHeight - im.naturalWidth / im.naturalHeight) < 0.03, alt: im.alt.length > 5 }; });
  await page.goBack(); await page.waitForSelector('#body .place-copy');
  rec(G, "'상하이 그랜드마더' 검색 → 라오라오 카드 → 사진 모두 보기", '카드 한 건, 복사 버튼 아래에 대표 사진과 사진 3장, 다음 → 2 / 3 훙사오러우, 원래 비율·대체 설명·촬영자·CC BY-NC-ND·출처, 뒤로 가면 같은 카드', `${gm.join(',')} · ${JSON.stringify(g1)} · ${JSON.stringify(v)} · ${await page.evaluate(() => sheet.join('|'))}`, gm.join() === 'shop:ytGrand' && g1.strip === '사진 3장 모두 보기' && g1.copyTop <= g1.stripTop && g1.ate === '훙사오러우,마파두부' && v.count === '2 / 3' && v.label.includes('훙사오러우') && v.ratio && v.alt && v.credit.includes('CC BY-NC-ND 4.0') && v.credit.includes('글 게시') && (await page.evaluate(() => sheet.join('|'))) === 'near|ytGrand');
  if (G.includes('온라인')) await shot(page, 'P1-photo-strip');
  // 홈 검색에서 열면 먹은 날을 직접 골라야 함
  await page.evaluate(() => { document.getElementById('ateBox').open = true; }); await page.tap('#body .ate-row input'); await sleep(150);
  const needDay = await page.evaluate(() => ({ checked: document.querySelector('#body .ate-row input').checked, note: !!document.getElementById('ateNeedDay'), saved: localStorage.getItem('shTripAte') }));
  rec(G, "홈 검색에서 연 카드의 '먹었어요'", '날짜를 고르기 전에는 체크되지 않고 안내가 보임', JSON.stringify(needDay), !needDay.checked && needDay.note && !needDay.saved);
  await closeSheet(page);
  // 식사 기록과 다음 날 순서
  await page.tap('[data-act=dates]'); await page.waitForSelector('#routeMap');
  const picks = async d => { await page.tap(`[data-act=day][data-id="${d}"]`); if (!(await page.locator('#query').count())) { await page.tap('[data-act=tab][data-id=guide]'); await page.waitForSelector('#query'); } await page.tap('[data-act=scope][data-id=food]'); return page.evaluate(() => { const rows = [...document.querySelectorAll('#results > *')], h = rows.findIndex(r => r.classList.contains('picks-head')); return { base: rows.slice(0, h < 0 ? rows.length : h).map(r => r.dataset.id).join(','), picks: rows.slice(h + 1).map(r => r.dataset.id + (r.textContent.includes('먹었어요') ? '*' : '')).join(','), why: (rows.find(r => r.dataset.id === 'ytDumpling') || { textContent: '' }).textContent.match(/\d일차에 [^ ]+ 먹었어요/g) || [] }; }); };
  const ate = async (d, shop, itemIdx, on) => { await page.tap(`[data-act=day][data-id="${d}"]`); await page.evaluate(([sh]) => openSheet(food[sh] ? 'food' : 'near', sh), [shop]); await page.waitForSelector('#ateBox'); await page.evaluate(() => { document.getElementById('ateBox').open = true; }); const sel = `#body .ate-row:nth-of-type(${itemIdx + 1}) input`; const box = page.locator('#body .ate-row input').nth(itemIdx); if ((await box.isChecked()) !== on) await box.tap(); await sleep(120); const st = await page.evaluate(() => ({ day: ateDay, on: [...document.querySelectorAll('#body .ate-row input')].map(i => i.checked ? 1 : 0).join('') })); await closeSheet(page); return st; };
  const o0 = await picks(3);
  await page.evaluate(() => localStorage.setItem('shMealDraft:yang', JSON.stringify({ quantities: { '经典鲜肉生煎': 2 }, requests: [] })));
  const o1 = await picks(3);
  const a1 = await ate(0, 'yang', 0, true); const o2 = await picks(3); const d1 = await picks(0);
  rec(G, '1일차 양스덤플링 성젠: 수량만 2 → 먹었어요 체크', "수량만 올리면 4일차 순서 그대로(ytDumpling,ytPancake,hopeKaweh). 체크하면 다후춘이 산둥 잡곡전병 뒤로 가고 이유 '1일차에 성젠을(를) 먹었어요' 표시. 같은 날(1일차) 목록은 그대로", `처음 ${o0.picks} → 수량만 ${o1.picks} → 체크(${a1.day + 1}일차) ${o2.picks} ${o2.why.join()} · 1일차 ${d1.base} / ${d1.picks}`, o0.picks === 'ytDumpling,ytPancake,hopeKaweh' && o1.picks === 'ytDumpling,ytPancake,hopeKaweh' && a1.day === 0 && o2.picks === 'ytPancake,hopeKaweh,ytDumpling*' && o2.why.join() === '1일차에 성젠을(를) 먹었어요' && !d1.picks.includes('*') && !d1.base.includes('*'));
  await ate(0, 'yang', 0, false); await ate(0, 'weishui', 3, true); const o3 = await picks(3);
  await ate(0, 'weishui', 3, false); await ate(3, 'ytPancake', 0, true); await ate(3, 'yang', 0, true); const o4 = await picks(3); const o4b = await picks(1);
  rec(G, '흰밥만 체크 · 같은 날과 미래 기록', '흰밥(곁들임)은 영향 없음. 4일차에 남긴 기록은 4일차 목록과 그보다 앞선 2일차 목록을 바꾸지 않음', `흰밥 ${o3.picks} · 4일차 기록 후 4일차 ${o4.picks} · 2일차 ${o4b.base}`, o3.picks === 'ytDumpling,ytPancake,hopeKaweh' && o4.picks === 'ytDumpling,ytPancake,hopeKaweh' && !o4b.base.includes('*'));
  await ate(3, 'ytPancake', 0, false); await ate(3, 'yang', 0, false);
  await ate(0, 'yang', 0, true); await ate(2, 'ytDumpling', 0, true); await ate(0, 'yang', 0, false);
  await page.reload(); await page.waitForSelector('#query');
  const left = await page.evaluate(() => localStorage.getItem('shTripAte')); const o5 = await picks(3);
  await ate(2, 'ytDumpling', 0, false); const o6 = await picks(3);
  rec(G, '1일차·3일차 기록 중 1일차만 해제 → 다시 열기 → 3일차도 해제', "3일차 기록만 남고 4일차에서 다후춘이 뒤(이유 '3일차에…'), 모두 해제하면 원래 순서", `${left} · ${o5.picks} ${o5.why.join()} → ${o6.picks}`, left === '[{"day":2,"shop":"ytDumpling","item":"pork-shengjian"}]' && o5.picks === 'ytPancake,hopeKaweh,ytDumpling*' && o5.why.join() === '3일차에 성젠을(를) 먹었어요' && o6.picks === 'ytDumpling,ytPancake,hopeKaweh');
  await page.evaluate(() => { localStorage.removeItem('shMealDraft:yang'); localStorage.removeItem('shTripAte'); });
  // 어른용 자기부상열차: 단계별 사진과 유모차 메모
  await page.tap('[data-act=tab][data-id=route]'); await page.waitForSelector('#routeMap'); await page.tap('[data-act=day][data-id="0"]');
  await page.tap('.rm-chip[data-id=maglev]'); await page.waitForSelector('.ride-list');
  const ad = await page.evaluate(() => ({ steps: [...document.querySelectorAll('#body .ride-step')].map((li, i) => (li.querySelector('.photo-step span') || { textContent: '-' }).textContent).join(' | '), stroller: (document.querySelector('#body .stroller-note .phrase-cn') || {}).textContent, copy: !!document.querySelector('#body .stroller-note [data-act=copy]') }));
  await page.tap('#body .ride-step:nth-child(4) .photo-step'); await page.waitForSelector('#photoRoll'); await sleep(300);
  const st3 = await page.evaluate(() => document.getElementById('photoCount').textContent + ' ' + document.querySelectorAll('#photoRoll figure')[Number(document.getElementById('photoView').dataset.index)].querySelector('b').textContent);
  await page.goBack(); await page.waitForSelector('.ride-list'); await closeSheet(page);
  rec(G, '어른용 자기부상열차: 단계별 사진 · 유모차 메모', '1단계 표지 → 3단계 공항 승강장 → 4단계 롱양루 대합실 → 5단계 2호선 순서, 4단계 사진을 누르면 3 / 4, 엘리베이터 질문과 복사', `${ad.steps} · ${st3} · ${ad.stroller}`, ad.steps === '공항에서 찾을 두 글자, 磁浮 | - | 푸동공항 자기부상열차 승강장 | 롱양루역 자기부상열차 대합실 | 롱양루역 지하철 2호선 승강장 | -' && st3.startsWith('3 / 4 롱양루역 자기부상열차 대합실') && ad.stroller === '请问，去站台的电梯在哪里？' && ad.copy);
  // 밴 메모
  await page.tap('[data-act=day][data-id="2"]'); await page.evaluate(() => openSheet('stop', 'meet3')); await page.waitForSelector('#vanPlateIn', { state: 'attached' });
  const v0 = await page.textContent('#vanPlate');
  await page.evaluate(() => { document.querySelector('.van-card details').open = true; }); await page.fill('#vanPlateIn', '沪A·12345 <b>'); await page.fill('#vanMemoIn', '3번 문 앞 & 흰색 밴'); await page.tap('[data-act=vanSave]'); await sleep(200);
  const v1 = await page.evaluate(() => ({ plate: document.getElementById('vanPlate').textContent, tags: document.getElementById('vanPlate').children.length, memo: document.getElementById('vanMemoText').textContent })); await closeSheet(page);
  await page.reload(); await page.waitForSelector('#routeMap'); await page.evaluate(() => openSheet('stop', 'returnvan')); await page.waitForSelector('#vanPlate'); const vb = await page.textContent('#vanPlate'); await closeSheet(page);
  await page.evaluate(() => openSheet('precheck', '')); await page.waitForSelector('#body .listing'); const pc = await page.evaluate(() => [...document.querySelectorAll('#body .listing')].map(r => r.querySelector('strong').textContent + ':' + (r.querySelector('.count') || { textContent: '' }).textContent + ':' + r.textContent.includes('沪A·12345')).join(' | ')); await closeSheet(page);
  rec(G, '밴 출발·귀가 메모와 출발 전 확인', "배차 전 '배차 후 확인' → 번호·메모 저장(기호는 글자 그대로) → 새로고침 후 유지, 귀가 밴은 따로 '배차 후 확인', 출발 전 확인에 예약 예정·당일 확인 구분", `${v0} → ${JSON.stringify(v1)} · 귀가 ${vb} · ${pc}`, v0 === '배차 후 확인' && v1.plate === '沪A·12345 <b>' && v1.tags === 0 && v1.memo === '3번 문 앞 & 흰색 밴' && vb === '배차 후 확인' && pc.includes('12.28 · 디즈니행 밴:예약 계획:true') && pc.includes('52층 서점:예약 예정') && pc.includes('공연과 캐릭터 만남:당일 확인'));
  // 유모차(나룻배·디즈니), 놀이기구 키 문구
  const so = await page.evaluate(() => { const o = {}; for (const id of ['boat', 'disney', 'zooland']) { showSheet('stop', id); o[id] = (document.querySelector('#body .stroller-note .phrase-cn') || {}).textContent; } showSheet('rides3', 'later'); o.rides = [...document.querySelectorAll('#body .park-ride small')].map(s => s.textContent.split(' · ').pop()).join(','); o.tab = [...document.querySelectorAll('#body .park-filters button')].map(b => b.textContent).join(','); closeModal(); return o; });
  rec(G, '유모차 메모(나룻배·디즈니)와 키별 놀이기구 문구', '나룻배·디즈니·주토피아 상세에 유모차 질문, 탭 세 아이 모두/110cm 아이만/다음에 탈 놀이기구, 카드에 실제 키', JSON.stringify(so), so.boat === '我们有两辆可以折叠的婴儿车，可以带上船吗？' && so.disney === '请问，离这里最近的婴儿车停放区在哪里？' && so.zooland === so.disney && so.tab === '세 아이 모두,110cm 아이만,다음에 탈 놀이기구' && /^키 1\d\dcm부터 탈 수 있어요(,키 1\d\dcm부터 탈 수 있어요)*$/.test(so.rides));
  // 아이용
  await page.tap('[data-act=home]'); await page.waitForSelector('#placeQuery'); await page.tap('[data-act=pick][data-id=kid]'); await page.tap('[data-act=dates]'); await page.waitForSelector('#routeMap');
  const kidOf = async (d, sel) => { await page.tap(`[data-act=day][data-id="${d}"]`); await page.tap(sel); await page.waitForFunction(() => document.getElementById('modal').open); const r = await page.evaluate(() => ({ photos: [...document.querySelectorAll('#kidPhotos img')].map(i => i.getAttribute('src').split('/').pop().replace('.webp', '')).join(','), caps: [...document.querySelectorAll('#kidPhotos figcaption')].map(f => f.textContent).join(' / '), prep: document.getElementById('body').textContent.includes('준비 중'), adult: !!document.querySelector('#body [data-act=adult]'), nav: !!document.querySelector('#body [data-act=kidPhoto]'), text: (document.querySelector('#body .kid-lede') || { textContent: '' }).textContent })); await closeSheet(page); return r; };
  const kb = await kidOf(2, '.rm-stop[data-id=break3]'), kz = await kidOf(2, '.rm-stop[data-id=zooland]'), kg = await kidOf(2, '.rm-stop[data-id=gov]'), kp = await kidOf(0, '.rm-stop[data-id=pearl]');
  rec(G, '아이용: 사진만 있는 곳(주토피아 거리·핫 퍼슈트·청사·동방명주)', "거리 4장(닉·주디, 친구들 표지, 신호등, 발바닥 아이스크림), 핫 퍼슈트 2장(브리핑실, 클로하우저), 청사 3장과 독립운동 설명, 한 장뿐이면 이전·다음 없음. '준비 중' 없이 '어른용 안내 보기'", `${kb.photos} · ${kz.photos} · ${kg.photos} · ${kg.text.slice(0, 40)} · 동방명주 nav ${kp.nav}`, kb.photos === PHOTO_MAP.break3.join() && kz.photos === PHOTO_MAP.zooland.join() && kg.photos === PHOTO_MAP.gov.join() && kg.text.startsWith('이곳은 대한민국 임시정부가 상하이에서 활동하던 청사예요.') && kg.text.includes('독립운동가들이') && !kp.nav && [kb, kz, kg, kp].every(k => !k.prep && k.adult) && kb.caps.includes('찾아'));
  await page.tap('[data-act=day][data-id="0"]'); await page.tap('.rm-chip[data-id=maglev]'); await page.waitForSelector('#kidTrace');
  const km = await page.evaluate(() => ({ photos: [...document.querySelectorAll('#kidPhotos img')].map(i => i.getAttribute('src').split('/').pop().replace('.webp', '')).join(','), colors: document.querySelectorAll('.kid-palette button').length, cols: getComputedStyle(document.querySelector('.kid-palette')).gridTemplateColumns.split(' ').length, minBtn: Math.round(Math.min(...[...document.querySelectorAll('.kid-palette button')].map(b => Math.min(b.getBoundingClientRect().width, b.getBoundingClientRect().height)))), names: [...document.querySelectorAll('.kid-palette button span')].map(s => s.textContent).join(''), eraser: !!document.querySelector('.kid-eraser'), langs: [...document.querySelectorAll('.kid-langs button')].map(b => b.textContent + (b.getAttribute('aria-pressed') === 'true' ? '✓' : '')).join(' | '), overflow: document.getElementById('modal').scrollWidth - document.getElementById('modal').clientWidth }));
  rec(G, '아이용 기차: 사진 4장 · 색 20개와 지우개 · 세 언어', '표지→공항 열차→롱양루 역사→2호선 순서, 5개씩 4줄 20색(이름 표시, 48px 이상)과 별도 지우개, 한글 · 기차(기본)/영어 · train/중국어 · 火车', JSON.stringify(km), km.photos === PHOTO_MAP.maglev.join() && km.colors === 20 && km.cols === 5 && km.minBtn >= 48 && km.names.startsWith('빨강주홍주황살구노랑연두초록청록민트하늘파랑남색보라연보라분홍진분홍갈색황토회색검정') && km.eraser && km.langs === '한글 · 기차✓ | 영어 · train | 중국어 · 火车' && km.overflow <= 0);
  await page.locator('#kidColoring').scrollIntoViewIfNeeded(); await page.waitForFunction(() => document.getElementById('kidColoring').dataset.ready === '1');
  const pxc = (x, y) => page.evaluate(([x, y]) => [...document.getElementById('kidColoring').getContext('2d').getImageData(x, y, 1, 1).data].slice(0, 3).join(','), [x, y]);
  const seq = [];
  for (const c of ['#1b1b1b', '#f6d743', '#27408b', 'eraser']) { await page.tap(`[data-act=kidColor][data-id="${c}"]`); if (c === '#27408b') { const b = await page.locator('#kidColoring').boundingBox(); await page.locator('#kidColoring').tap({ position: { x: b.width * 265 / 800, y: b.height * 352 / 800 } }); } else await page.tap('.kid-region >> text=앞 유리'); await sleep(150); seq.push(await pxc(265, 352)); }
  await page.tap('[data-act=kidColor][data-id="#e4572e"]'); await page.tap('.kid-region >> text=옆 창문'); await sleep(150);
  const other = { side: await pxc(451, 369), body: await pxc(414, 257), line: await page.evaluate(() => { const d = document.getElementById('kidColoring').getContext('2d').getImageData(0, 0, 800, 800).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] < 120) n++; return n > 5000; }) };
  rec(G, '색칠: 앞 유리에 검정 → 노랑 → 남색(손가락) → 지우개', '27,27,27 → 246,215,67 → 39,64,139 → 255,255,255. 검정·남색 위에도 다시 칠해지고 지우개는 그 영역만 되돌림. 옆 창문(빨강)과 윤곽선은 그대로', `${seq.join(' → ')} · ${JSON.stringify(other)}`, seq.join('|') === '27,27,27|246,215,67|39,64,139|255,255,255' && other.side === '228,87,46' && other.body === '255,255,255' && other.line);
  // 음성 재생 중 언어 전환
  await page.tap('[data-act=kidPhoto][data-id="1"]'); await sleep(450); await page.tap('[data-act=kidPhoto][data-id="1"]'); await sleep(450);
  await page.locator('#kidPlayBtn').scrollIntoViewIfNeeded(); await page.tap('#kidPlayBtn'); await sleep(500);
  const tr = page.locator('#kidTrace'); await tr.scrollIntoViewIfNeeded(); const tb = await tr.boundingBox();
  const draw = async () => { await page.mouse.move(tb.x + tb.width * 0.2, tb.y + tb.height * 0.3); await page.mouse.down(); await page.mouse.move(tb.x + tb.width * 0.5, tb.y + tb.height * 0.6, { steps: 6 }); await page.mouse.up(); };
  const ts = () => page.evaluate(() => { const c = document.getElementById('kidTrace'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] === 162 && d[i + 1] === 59 && d[i + 2] === 41) n++; return { lang: c.dataset.lang, word: c.dataset.word, fit: c.dataset.fit, strokes: c.dataset.strokes, ink: n > 1000 }; });
  await draw(); const t1 = await ts(); const y0 = await page.evaluate(() => document.getElementById('modal').scrollTop);
  await page.tap('[data-act=kidLang][data-id=en]'); const t2 = await ts(); await draw(); const t2b = await ts();
  await page.tap('[data-act=kidLang][data-id=zh]'); const t3 = await ts();
  await page.tap('[data-act=kidLang][data-id=ko]'); const t4 = await ts();
  await page.tap('[data-act=kidLang][data-id=en]'); await page.tap('[data-act=kidResetTrace]'); const t5 = await ts();
  await page.tap('[data-act=kidLang][data-id=ko]'); const t6 = await ts();
  const keep = await page.evaluate(() => ({ photo: document.getElementById('kidPhotoCount').textContent, glass: [...document.getElementById('kidColoring').getContext('2d').getImageData(451, 369, 1, 1).data].slice(0, 3).join(','), color: document.querySelector('.kid-palette [aria-pressed="true"]').getAttribute('aria-label'), audio: (() => { const a = document.getElementById('kidAudio'); return !a.paused && a.currentTime > 0.5; })(), y: document.getElementById('modal').scrollTop }));
  await page.evaluate(() => document.getElementById('kidAudio').pause());
  rec(G, '음성 재생 중 따라쓰기 언어 전환', '한글에 획 → 영어 train(빈 판, 잘리지 않음) → 중국어 火车(잘리지 않음) → 한글 획 복원 → 영어만 지우기 → 한글 획 그대로. 사진 3 / 4, 옆 창문 빨강, 고른 색, 재생, 스크롤 유지', `${JSON.stringify(t1)} → ${JSON.stringify(t2)} → 영어에 쓴 뒤 ${t2b.strokes} → ${JSON.stringify(t3)} → 한글 ${t4.strokes}/${t4.ink} → 영어 지움 ${t5.strokes}/${t5.ink} → 한글 ${t6.strokes}/${t6.ink} · ${JSON.stringify(keep)} (전 스크롤 ${y0})`, t1.lang === 'ko' && t1.word === '기차' && t1.strokes === '1' && t2.lang === 'en' && t2.word === 'train' && t2.fit === 'true' && t2.strokes === '0' && !t2.ink && t2b.strokes === '1' && t3.word === '火车' && t3.fit === 'true' && t3.strokes === '0' && t4.strokes === '1' && t4.ink && t5.strokes === '0' && !t5.ink && t6.strokes === '1' && t6.ink && keep.photo === '3 / 4' && keep.glass === '228,87,46' && keep.color === '빨강' && keep.audio && Math.abs(keep.y - y0) < 3);
  await shot(page, G.includes('온라인') ? 'P2-kid-trace-langs' : 'P2-kid-trace-langs-offline');
  await closeSheet(page);
  await page.tap('[data-act=home]'); await page.waitForSelector('#placeQuery'); await page.tap('[data-act=pick][data-id=adult]');
  await page.evaluate(() => { localStorage.removeItem('shTripVan'); });
}

/* ══ R. 한국어 후기(최종 통합 지시서 3절·5절) ══ */
async function reviewFlow(page, G) {
  await fresh(page); await page.waitForSelector('#placeQuery'); await page.tap('[data-act=pick][data-id=adult]');
  await page.evaluate(() => localStorage.removeItem('shTripAte'));
  const keys = () => page.locator('#searchResults .search-hit').evaluateAll(a => a.map(b => b.dataset.key));
  const type = async q => { await page.fill('#placeQuery', ''); await page.focus('#placeQuery'); await page.keyboard.insertText(q); await sleep(120); return keys(); };
  const card = (t, id) => page.evaluate(([t, id]) => { showSheet(t, id); const b = document.getElementById('body'), box = b.querySelector('.review-box'); const out = { has: !!box, lead: box ? box.querySelector('.rv-lead').textContent : '', items: box ? [...box.querySelectorAll('.rv-item')].map(li => li.dataset.menu + '|' + li.querySelector('.rv-tag').textContent + '|' + (li.querySelector('small') || { textContent: '' }).textContent) : [], cn: box ? [...box.querySelectorAll('.rv-cn')].map(c => c.textContent) : [], links: box ? [...box.querySelectorAll('.rv-src a')].map(a => a.href) : [], srcIds: box ? [...box.querySelectorAll('.rv-src:not(.rv-other) li b')].map(x => x.textContent) : [], other: box ? [...box.querySelectorAll('.rv-other li b')].map(x => x.textContent) : [], note: box ? (box.querySelector('.note') || { textContent: '' }).textContent : '', dishes: [...b.querySelectorAll('.dish-name small')].map(x => x.textContent), text: b.textContent }; closeModal(); return out; }, [t, id]);
  // 1. 점도덕과 양꼬치
  const dim = await card('food', 'dim'); const dm = await type('점도덕'); const lamb = await card('food', 'lamb');
  rec(G, '1일차 점도덕 정대광장점 · 신천지점 · 양꼬치 대기 안내', "홍미창펀은 후기 한 항목(S01·R1), 주문 행은 기존 4개 그대로(金莎海虾红米肠 한 줄), 후기 표기 金莎红米肠은 따로. '점도덕' 검색에 정대광장점과 신천지점이 별도. 양꼬치는 위챗 대기표 안내가 있고 예약 필수로 읽히지 않음", `${dim.items.filter(i => i.startsWith('hongmi|')).join()} · 주문 ${dim.dishes.join(',')} · 후기 표기 ${dim.cn.slice(0, 2).join(',')} · 검색 ${dm.join(',')} · ${lamb.lead.slice(-48)} / ${lamb.note}`, dim.items.filter(i => i.startsWith('hongmi|')).length === 1 && dim.items.find(i => i.startsWith('hongmi|')) === 'hongmi|추천|S01 · R1' && dim.dishes.join() === '水晶三色虾饺,金莎海虾红米肠,蜜汁叉烧包,干炒牛河' && dim.cn.includes('金莎红米肠') && !dim.dishes.includes('金莎红米肠') && dim.srcIds.join() === 'S01,R1' && dm.includes('shop:dim') && dm.includes('shop:dimXtd') && lamb.lead.includes('위챗 대기표를 받을 수 있는지 확인하세요') && lamb.note.includes('예약이 꼭 필요하다는 뜻은 아니에요') && lamb.dishes.join() === '呼伦贝尔羊肉串,烤茄子,烤玉米粒' && !/예약 필수|예약해야/.test(lamb.text));
  // 2. 동북인가 · 웨이수이위안
  const k1 = await type('동북인가'), k2 = await type('둥베이런자'); const db = await card('food', 'dongbei'); const ws = await card('food', 'weishui');
  rec(G, '동북인가 206호와 웨이수이위안', "두 이름 모두 shop:dongbei. 꿔바로우는 N1(푸젠중루 206호 글 링크), 지삼선은 R2로 지점 미확인 표시, 번지 미상 글 O4는 참고로 분리. 웨이수이위안에는 후기 상자가 추가되지 않음", `${k1.join()} / ${k2.join()} · ${db.items.join(' ; ')} · 링크 ${db.links.filter(l => l.includes('marujjing.tistory.com/64')).length} · 참고 ${db.other.join()} · 웨이수이위안 후기 상자 ${ws.has}`, k1[0] === 'shop:dongbei' && k2[0] === 'shop:dongbei' && k1.filter(k => k === 'shop:dongbei').length === 1 && db.items.includes('guobaorou|추천|N1') && db.items.includes('disanxian|먹어본 메뉴|R2') && db.text.includes('어느 지점인지는 확인하지 못했어요') && db.links.filter(l => l.includes('marujjing.tistory.com/64')).length === 1 && db.other.join() === 'O4' && !ws.has && ws.dishes.join() === '油爆河虾,银鱼炒蛋,扎肉,米饭');
  // 3. 주토피아 간식 · 트론 인근 · 공항
  const st = await page.evaluate(() => { const o = {}; for (const id of ['break3', 'dinner3']) { showSheet('stop', id); o[id] = (document.querySelector('#body [data-review-stop]') || { textContent: '' }).textContent; } for (const id of ['pvk', 'bbq']) { showSheet('food', id); o[id] = document.getElementById('body').textContent.includes('햄버거'); } showSheet('near', 'hopeKaweh'); o.hk = document.getElementById('body').textContent; showSheet('stop', 'airport'); o.air = [...document.querySelectorAll('#body .listing')].map(r => r.dataset.id).join(','); closeModal(); return o; });
  rec(G, '3일차 주토피아 간식 · 트론 인근 식당 · 귀국일 공항', "주토피아 거리에 마시멜로 바와 발바닥 아이스크림이 따로, 햄버거 평은 파크 저녁 메모에만 있고 피노키오·바보사 카드에는 없음. 공항 카드에 HOPE KAWEH 후보, D71은 2023년 당시 위치 단서로만", `${st.break3.slice(0, 60)}… · 저녁 ${st.dinner3.includes('햄버거')} · pvk ${st.pvk} bbq ${st.bbq} · 공항 ${st.air}`, st.break3.includes('라즈베리 마시멜로 바') && st.break3.includes('발바닥 아이스크림') && st.break3.includes('어느 매대에서 파는지는 글에 없어요') && st.dinner3.includes('햄버거') && st.dinner3.includes('상호 미상') && !st.pvk && !st.bbq && st.air.split(',').includes('hopeKaweh') && st.hk.includes('2023년 글에서는 D71 탑승구 근처였어요') && st.hk.includes('우리 항공편 탑승구나 지금 영업 여부를 뜻하지 않아요'));
  // 나머지 지점별 적용 확인
  const more = {}; for (const [t, id] of [['food', 'fei'], ['near', 'books'], ['food', 'crab'], ['food', 'yang'], ['food', 'chagee'], ['near', 'shen'], ['near', 'firstTea'], ['food', 'river'], ['near', 'ytAhma'], ['food', 'hotpot'], ['food', 'laoji'], ['food', 'bbq'], ['near', 'yulan'], ['near', 'nanxiang'], ['near', 'dashidai'], ['near', 'dimXtd'], ['near', 'hopeKaweh']]) more[id] = await card(t, id);
  const srcs = Object.fromEntries(Object.entries(more).map(([k, v]) => [k, v.srcIds.join('+') + (v.other.length ? '(참고 ' + v.other.join('+') + ')' : '')]));
  const WANT = { fei: 'S02(참고 O3)', books: 'S03', crab: 'S06', yang: 'S07', chagee: 'S08', shen: 'S09', firstTea: 'S10', river: 'S11', ytAhma: 'S16(참고 O5)', hotpot: '(참고 O1+O2)', laoji: '', bbq: 'R3', yulan: 'S14', nanxiang: 'S12+S13', dashidai: 'S15', dimXtd: 'S16', hopeKaweh: 'S19' };
  const yl = await page.evaluate(() => { showSheet('near', 'yulan'); const b = document.getElementById('body'); const o = { name: b.querySelector('[data-act=copyName]').dataset.id, addr: b.querySelector('[data-act=copyAddr]').dataset.id, order: !!b.querySelector('.dish'), ate: [...b.querySelectorAll('.ate-row b')].map(x => x.textContent).join(',') }; closeModal(); return o; });
  rec(G, '지점별 후기 연결(S01~S19·R1~R3·N1)과 다른 지점 글 분리', JSON.stringify(WANT), JSON.stringify(srcs), JSON.stringify(srcs) === JSON.stringify(WANT) && more.crab.items.some(i => i.startsWith('crab-noodle|아쉬웠다는 평|S06')) && more.crab.cn.includes('蟹黄面') && more.yang.note.includes('다른 매장') && more.chagee.note.includes('같은 매장인지는 확인하지 못했어요') && more.firstTea.note.includes('자스민차가 있는지는 가게에서 물어보세요') && more.hotpot.lead.includes('이 지점 후기는 확인하지 못했어요') && more.nanxiang.items.some(i => i.startsWith('straw-bun|아쉬웠다는 평|S12 · S13')) && more.dashidai.note.includes('확인하지 못했어요'));
  rec(G, '옥란상: 후기에 있는 한자만 표시', '장소명 玉兰厢·上海老味道, 주소 上海市黄浦区方浜中路265号豫园商城和丰楼3楼 복사 가능, 수량 주문 행은 없음(단위 미확인), 대표 메뉴는 먹었어요로 기록 가능, 후기 표기 6개', `${JSON.stringify(yl)} · ${more.yulan.cn.join(',')}`, yl.name === '玉兰厢·上海老味道' && yl.addr === '上海市黄浦区方浜中路265号豫园商城和丰楼3楼' && !yl.order && yl.ate.startsWith('메이간채 훙사오러우,파기름 비빔면') && more.yulan.cn.join() === '梅干菜经典红烧肉,老上海葱油拌面,热锅葱油鸡,生煎葱蓉包,崇明香米饭,风味秧草包');
  // 4. 두 번 반영해도 늘지 않음 · 후기를 읽는 것만으로는 순서가 바뀌지 않음
  const idem = await page.evaluate(() => { const snap = () => [extraPicks.length, Object.keys(nearbyPlaces).length, placeGuides.yuyuan.places.length, placeGuides.xintiandi.places.length, food.dim[3].length, Object.keys(reviewSources).length, Object.keys(placeReviews).length].join(','); const a = snap(); registerReviews(); registerReviews(); return { before: a, after: snap(), items: days.map(d => d.items.length).join('·'), ate: localStorage.getItem('shTripAte') }; });
  await page.tap('[data-act=dates]'); await page.waitForSelector('#routeMap');
  const picks = async d => { await page.tap(`[data-act=day][data-id="${d}"]`); if (!(await page.locator('#query').count())) { await page.tap('[data-act=tab][data-id=guide]'); await page.waitForSelector('#query'); } await page.tap('[data-act=scope][data-id=food]'); return page.evaluate(() => { const rows = [...document.querySelectorAll('#results > *')], h = rows.findIndex(r => r.classList.contains('picks-head')); return rows.slice(h + 1).map(r => r.dataset.id + (r.textContent.includes('먹었어요') ? '*' : '')).join(','); }); };
  const p2 = await picks(1), p3 = await picks(2);
  await page.evaluate(() => localStorage.setItem('shTripAte', JSON.stringify([{ day: 0, shop: 'dim', item: '金莎海虾红米肠' }]))); const p3b = await picks(2);
  await page.evaluate(() => localStorage.setItem('shTripAte', JSON.stringify([{ day: 0, shop: 'dim', item: '金莎海虾红米肠' }, { day: 1, shop: 'dimXtd', item: 'hagao' }]))); const p3c = await picks(2);
  await page.evaluate(() => localStorage.removeItem('shTripAte'));
  rec(G, '두 번 반영 · 후기와 식사 기록의 분리', "두 번 등록해도 후보·출처·주문 행 수가 같고 일정은 12·13·21·7. 후기를 열어 읽기만 하면 식사 기록 없음. 2일차 후보에 yulan·nanxiang, 3일차에 dashidai·dimXtd. 1일차에 홍미창펀만 먹었으면 신천지점은 그대로, 하가우까지 먹은 기록이 있어야 뒤로", `${idem.before} → ${idem.after} · ${idem.items} · 기록 ${idem.ate} · 2일차 ${p2} · 3일차 ${p3} → 홍미창펀만 ${p3b} → 하가우까지 ${p3c}`, idem.before === idem.after && idem.items === '12·13·21·7' && idem.ate === null && p2 === 'yulan,nanxiang' && p3 === 'ytAhma,dashidai,dimXtd' && p3b === p3 && p3c === 'ytAhma,dashidai,dimXtd*');
  await page.tap('[data-act=tab][data-id=route]'); await page.waitForSelector('#routeMap'); await page.tap('[data-act=day][data-id="0"]');
  await page.tap('[data-act=home]'); await page.waitForSelector('#placeQuery');
  if (G.includes('온라인')) { await type('점도덕'); await page.tap('.search-hit[data-key="shop:dim"]'); await page.waitForSelector('#body .review-box'); await page.locator('#body .review-box').scrollIntoViewIfNeeded(); await shot(page, 'R1-dim-reviews'); await closeSheet(page); await page.tap('[data-act=searchClear]'); }
}

/* ══ U. v2.1 · 영상 추천본을 쓰던 기기 → 통합본 업데이트 ══ */
async function scenarioUpgrade(fromDir, label, faultFile = 'js/local-picks.js') {
  const G = `U. ${label} 설치 기기 → 통합본 업데이트`;
  if (!fromDir) { rec(G, '이전 버전 폴더가 주어지지 않음', '업데이트 전후 저장 자료 비교', '폴더 없이 실행', null); return; }
  const PRE = precacheOf(APP), OLD = precacheOf(fromDir);
  root = fromDir; faults = {}; hits = {}; await startServer();
  const profile = newProfile(); let { ctx, page } = await launch(profile);
  await page.goto(URL0); await waitState(page, ['ready']);
  await page.evaluate(async () => { await addSampleVouchers(); timeEdits.pearl = '14:27'; localStorage.setItem('shTripTimes', JSON.stringify(timeEdits)); localStorage.setItem('shMealDraft:weishui', JSON.stringify({ quantities: { '油爆河虾': 2, '米饭': 1 }, requests: [] })); });
  const snap = () => page.evaluate(async () => { await readFiles(); const out = []; for (const f of files) { const d = new Uint8Array(await crypto.subtle.digest('SHA-256', await f.blob.arrayBuffer())); out.push(f.type.split('/')[1] + ':' + f.blob.size + ':' + [...d].slice(0, 6).map(b => b.toString(16).padStart(2, '0')).join('')); } return out.sort().join(',') + ' · ' + localStorage.getItem('shTripTimes') + ' · ' + localStorage.getItem('shMealDraft:weishui'); });
  const before = await snap();
  root = APP; faults = { [faultFile]: 'html200' }; await page.reload(); await sleep(2500);
  const mid = await page.evaluate(async () => ({ state: offlineState(), active: offline.active && offline.active.version, lamb: typeof reviewSources !== 'undefined' })); const midSnap = await snap();
  rec(G, `새 버전을 받는 중 ${faultFile} 대신 오류 페이지(HTTP 200 HTML)`, `기존 버전 ${OLD.version}이 계속 사용 가능, 저장 자료 그대로`, `${JSON.stringify(mid)} · ${midSnap === before ? '저장 자료 동일' : '저장 자료 다름'}`, mid.active === OLD.version && mid.state.startsWith('ready') && !mid.lamb && midSnap === before);
  faults = {}; await page.reload();
  for (const t0 = Date.now(); Date.now() - t0 < 40000;) { if (await page.evaluate(async ([v, o]) => { const r = await navigator.serviceWorker.getRegistration(), k = await caches.keys(); return k.includes('sh-trip-' + v) && !k.includes('sh-trip-' + o) && !!r.active && !r.installing && !r.waiting; }, [PRE.version, OLD.version]).catch(() => false)) break; await sleep(300); }
  await sleep(500); await page.reload(); await page.waitForSelector('#placeQuery'); await waitState(page, ['ready']);
  const after = await snap(); const p = await panel(page); await closeSheet(page);
  rec(G, '서버 정상화 후 업데이트', `버전 ${PRE.version}, ${PRE.files.length} / ${PRE.files.length}, PDF·이미지 본문 해시·수정 시각 14:27·웨이수이위안 수량 그대로`, `${p.active} · ${p.count} · ${before === after ? '전후 동일: ' + after.slice(0, 70) : '다름: ' + before + ' → ' + after}`, p.active === PRE.version && p.count === `${PRE.files.length} / ${PRE.files.length}` && before === after && before.split(',').length >= 2);
  await quit(ctx, page, profile); await stopServer();
  ({ ctx, page } = await launch(profile, true));
  await page.goto(URL0); await page.waitForSelector('#placeQuery'); await waitState(page, ['ready', 'missing', 'failed']).catch(() => {});
  const off = await page.evaluate(() => ({ pill: document.getElementById('offlinePill').textContent, lamb: !!food.lamb, picks: videoCandidates.length, photos: Object.keys(photoBank).length, time: getTime(byId.pearl), draft: draftFor('weishui').quantities.join('') }));
  const afterOff = await snap();
  rec(G, '서버·브라우저 종료 후 오프라인 재실행', '준비 완료, 양꼬치·영상 추천 7곳 포함, 시각 14:27·웨이수이위안 수량(새우 2·흰밥 1)·바우처 그대로', `${JSON.stringify(off)} · ${afterOff === before ? '저장 자료 동일' : '다름'}`, off.pill === '오프라인 준비 완료' && off.lamb && off.picks === 7 && off.photos === 37 && off.time === '14:27' && off.draft === '2001' && afterOff === before);
  await ctx.close();
}

/* ══ S. 중국어 듣기: 음성이 있을 때·늦을 때·없을 때 ══ */
function speechMock(cfg) {
  if (cfg.mode === 'unsupported') { Object.defineProperty(window, 'speechSynthesis', { value: undefined, configurable: true }); window.SpeechSynthesisUtterance = undefined; return; }
  const local = { lang: 'zh-CN', localService: true, name: '기기 중국어' }, remote = { lang: 'zh-CN', localService: false, name: '온라인 중국어' }, ko = { lang: 'ko-KR', localService: true, name: '한국어' };
  const t0 = Date.now(), listeners = []; window.__spoken = []; window.__voiceOn = false;
  const synth = {
    getVoices() { if (cfg.mode === 'late') return Date.now() - t0 < cfg.delay ? [] : [ko, local]; if (cfg.mode === 'none') return [ko]; if (cfg.mode === 'remote') return [ko, remote]; if (cfg.mode === 'afterSettings') return window.__voiceOn ? [ko, local] : [ko]; return [ko, local]; },
    addEventListener(t, f) { listeners.push(f); }, removeEventListener(t, f) { const i = listeners.indexOf(f); if (i >= 0) listeners.splice(i, 1); },
    speak(u) { window.__spoken.push(u.text + '@' + (u.voice && u.voice.name)); if (cfg.mode === 'error') { setTimeout(() => u.onerror && u.onerror({ error: 'synthesis-failed' }), 60); return; } if (cfg.mode === 'nostart') return; setTimeout(() => { u.onstart && u.onstart(); setTimeout(() => u.onend && u.onend(), 120); }, 40); },
    cancel() {}
  };
  if (cfg.mode === 'late') setTimeout(() => { listeners.slice().forEach(f => f()); listeners.slice().forEach(f => f()); }, cfg.delay + 60);   // 늦게 도착 + 중복 이벤트
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  window.SpeechSynthesisUtterance = function (t) { this.text = t; };
}
async function speechTests(ctx, G) {
  const open = async cfg => { const page = await ctx.newPage(); await page.addInitScript(speechMock, cfg); await page.goto(URL0); await page.waitForSelector('#placeQuery'); await page.evaluate(() => { localStorage.setItem('shMealDraft:weishui', JSON.stringify({ quantities: { '油爆河虾': 2, '米饭': 1 }, requests: [] })); }); await page.reload(); await page.waitForSelector('#placeQuery'); return page; };
  const toOrder = async page => { await page.evaluate(() => { if (document.getElementById('modal').open) closeModal(); openSheet('food', 'weishui'); openSheet('showOrder', 'weishui'); }); await page.waitForSelector('.order-text'); };
  const toAsk = async page => { await page.evaluate(() => { closeModal(); mode = 'adult'; openSheet('stop', 'maglev'); document.querySelector('#body details.phrase').open = true; }); await page.waitForSelector('#body details.phrase[open] [data-speak]'); };
  const st = (page, root) => page.evaluate(r => { const b = document.querySelector(r + ' .speech-actions'); return { state: b.dataset.state || '', btn: b.querySelector('[data-speak]').textContent, msg: b.querySelector('.speech-status').textContent, retry: !b.querySelector('.speech-retry').hidden, help: !b.querySelector('.speech-help').hidden, helpOpen: b.querySelector('.speech-help').open, spoken: (window.__spoken || []).length, big: (() => { const sh = b.querySelector('.speech-show'); return !!sh && !sh.hidden && sh.querySelector('.speech-big').textContent === b.querySelector('[data-speak]').dataset.speak && !!sh.querySelector('[data-act=copy]'); })() }; }, root);
  /* 어떤 경우든 주문서·질문이 바로 보이고 복사되는지 */
  const shown = async page => { await toOrder(page); const lines = orderLines(await page.evaluate(() => document.querySelector('.order-text').innerText)); await page.tap('#body [data-act=copy]'); const c1 = orderLines(await page.evaluate(() => navigator.clipboard.readText())); await toAsk(page); const ask = await page.textContent('#body details.phrase[open] .phrase-cn'); await page.tap('#body details.phrase[open] [data-act=copy]'); const c2 = await page.evaluate(() => navigator.clipboard.readText()); return { ok: JSON.stringify(lines) === JSON.stringify(WEISHUI_ORDER) && JSON.stringify(c1) === JSON.stringify(WEISHUI_ORDER) && ask === MAGLEV_ASK && c2 === MAGLEV_ASK, text: lines.slice(1, 3).join(' / ') + ' · 질문 ' + ask + ' · 복사 ' + (c2 === MAGLEV_ASK && JSON.stringify(c1) === JSON.stringify(WEISHUI_ORDER) ? '일치' : '불일치') }; };
  const ORDER = '#body', ASK = '#body details.phrase[open]';

  let page = await open({ mode: 'ok' });                                   // ① 처음부터 기기 음성 있음
  await toOrder(page); await page.tap('#body [data-speak]'); await sleep(250); const p1 = await st(page, ORDER); await sleep(1200); const e1 = await st(page, ORDER);
  rec(G, '① 처음부터 기기 중국어 음성이 있음', "누르면 '멈추기'로 바뀌고 주문서 4줄을 기기 음성으로 한 번씩 읽은 뒤 '끝까지 읽었어요'", `${p1.btn}/${p1.state} → ${e1.btn}/${e1.msg} · 읽은 줄 ${e1.spoken} · ${(await page.evaluate(() => window.__spoken[1]))}`, p1.btn === '멈추기' && e1.btn === '중국어로 듣기' && e1.msg === '끝까지 읽었어요.' && e1.spoken === 4 && (await page.evaluate(() => window.__spoken.every(s => s.endsWith('@기기 중국어')))) && !e1.help);
  await page.close();

  page = await open({ mode: 'late', delay: 2200 });                        // ② 첫 조회는 비고 2.2초 뒤 제공
  await page.waitForTimeout(0); await toOrder(page);
  const t0 = Date.now(); await page.evaluate(() => { window.__lateStart = Date.now(); });
  await page.tap('#body [data-speak]'); await sleep(400); const p2 = await st(page, ORDER); await sleep(4200); const e2 = await st(page, ORDER);
  rec(G, '② 음성 목록이 2.2초 뒤에 도착(중복 이벤트 포함)', "기다리는 동안 '음성을 확인하고 있어요', 첫 시도에서 재생되고 4줄을 한 번씩만 읽음, 설치 안내 없음", `${p2.state}/${p2.msg} → ${e2.msg} · 읽은 줄 ${e2.spoken} · 안내 ${e2.help}`, p2.state === 'checking' && p2.spoken === 0 && e2.msg === '끝까지 읽었어요.' && e2.spoken === 4 && !e2.help && !e2.retry);
  await page.reload(); await page.waitForSelector('#placeQuery'); await toOrder(page); await page.tap('#body [data-speak]'); await sleep(300); await page.evaluate(() => closeModal()); await sleep(3200);
  rec(G, '② 확인 중에 상세를 닫음', '닫은 뒤에는 뒤늦게 소리가 나지 않음(읽은 줄 0)', '읽은 줄 ' + await page.evaluate(() => window.__spoken.length), (await page.evaluate(() => window.__spoken.length)) === 0);
  await page.close();

  for (const [mode, name] of [['none', '③ 기기에 중국어 음성이 없음'], ['remote', '③ 온라인 전용 중국어 음성만 있음']]) {
    page = await open({ mode }); await toOrder(page); await page.tap('#body [data-speak]'); await sleep(5600); const o = await st(page, ORDER);
    const s3 = await shown(page); await page.tap(ASK + ' [data-speak]'); await sleep(5600); const a = await st(page, ASK);
    rec(G, name, "온라인·한국어 음성으로 바꾸지 않음(읽은 줄 0). '이 휴대폰에서는 지금 중국어를 읽어 드릴 수 없어요. 아래 중국어를 직원에게 보여주세요.' 안내 바로 아래에 큰 중국어 문장과 복사 버튼, '다시 시도'와 접힌 '음성 설정 도움말'. 주문서·질문 표시와 복사는 그대로", `${o.state}: ${o.msg} · 다시 시도 ${o.retry} · 설정 방법 ${o.help}(펼침 ${o.helpOpen}) / ${a.msg} / ${s3.text}`, o.state === 'novoice' && o.msg === '이 휴대폰에서는 지금 중국어를 읽어 드릴 수 없어요. 아래 중국어를 직원에게 보여주세요.' && o.retry && o.help && !o.helpOpen && o.spoken === 0 && o.big && a.msg === '이 휴대폰에서는 지금 중국어를 읽어 드릴 수 없어요. 아래 중국어를 직원에게 보여주세요.' && a.big && a.spoken === 0 && s3.ok);
    if (mode === 'none') await shot(page, G.includes('오프라인') ? 'S3-no-voice-offline' : 'S3-no-voice');
    await page.close();
  }

  page = await open({ mode: 'unsupported' });                              // ④ API 미지원
  await toOrder(page); await page.tap('#body [data-speak]'); await sleep(200); const o4 = await st(page, ORDER); const s4 = await shown(page);
  rec(G, '④ 브라우저가 음성 읽기를 지원하지 않음', '바로 안내가 나오고 주문서·질문 표시와 복사는 그대로', `${o4.state}: ${o4.msg} / ${s4.text}`, o4.state === 'unsupported' && o4.msg.includes('지원하지 않아요') && o4.msg.includes('아래 중국어를 직원에게 보여주세요') && o4.big && s4.ok);
  await page.close();

  page = await open({ mode: 'error' });                                    // ⑤ 재생 오류
  await toOrder(page); await page.tap('#body [data-speak]'); await sleep(500); const o5 = await st(page, ORDER); const s5 = await shown(page); await page.close();
  page = await open({ mode: 'nostart' });                                  // ⑤ 시작 시간 초과
  await toOrder(page); await page.tap('#body [data-speak]'); await sleep(4700); const o5b = await st(page, ORDER); const s5b = await shown(page); await page.close();
  rec(G, '⑤ 재생 오류 · 시작 시간 초과', "둘 다 '재생 시작 실패' 상태로 끝나고 다시 시도 가능, 주문서·질문 표시와 복사는 그대로", `오류 ${o5.state}: ${o5.msg} · 시간 초과 ${o5b.state}(읽기 요청 ${o5b.spoken}회) / ${s5.text}`, o5.state === 'starterror' && o5.retry && o5b.state === 'starterror' && o5b.retry && o5b.spoken === 1 && o5.msg.includes('아래 중국어를 직원에게 보여주세요') && o5.big && s5.ok && s5b.ok);

  page = await open({ mode: 'afterSettings' });                            // ⑥ 설정 복귀 후 재시도
  await toOrder(page); await page.tap('#body [data-speak]'); await sleep(5600); const a6 = await st(page, ORDER);
  await page.evaluate(() => { window.__voiceOn = true; }); await page.tap('#body [data-speak-retry]'); await sleep(300); const b6 = await st(page, ORDER);
  await page.tap('#body [data-speak]'); await sleep(1300); const c6 = await st(page, ORDER);
  rec(G, '⑥ 음성을 내려받고 돌아와 다시 시도', "'다시 시도'는 목록만 다시 읽고 소리는 내지 않음 → '중국어로 듣기'를 누르면 재생", `${a6.state} → ${b6.msg}(읽은 줄 ${b6.spoken}) → ${c6.msg}(읽은 줄 ${c6.spoken})`, a6.state === 'novoice' && b6.msg.includes('중국어 음성을 찾았어요') && b6.spoken === 0 && !b6.retry && c6.msg === '끝까지 읽었어요.' && c6.spoken === 4);
  await page.close();
}

/* ══ F. 일정·지도·기차·주문·바우처 회귀 ══ */
async function regression(page) {
  const G = 'F. 회귀(온라인, 360px)';
  await fresh(page); await enter(page, 'adult');
  const data = await page.evaluate(() => ({ all: days.map(d => d.items.length), basic: days.map(d => d.items.filter(x => !x.optional).map(x => x.id)), optional: days[2].items.filter(x => x.optional).map(x => x.id) }));
  rec(G, '일정 개수(전체)', EXPECT_ALL.join('·'), data.all.join('·'), data.all.join() === EXPECT_ALL.join());
  rec(G, '기본 시간표 순서(4일)', '02 원고의 기본 일정 ' + EXPECT_BASIC.map(a => a.length).join('·') + '개와 같은 ID·순서', data.basic.map(a => a.length).join('·') + (JSON.stringify(data.basic) === JSON.stringify(EXPECT_BASIC) ? ' · 순서 일치' : ' · 불일치'), JSON.stringify(data.basic) === JSON.stringify(EXPECT_BASIC));
  let total = 0;
  for (let d = 0; d < 4; d++) {
    await page.tap(`[data-act=day][data-id="${d}"]`);
    const m = await page.evaluate(() => {
      const map = document.getElementById('routeMap').getBoundingClientRect();
      const btns = [...document.querySelectorAll('#routeMap .rm-stop, #routeMap .rm-chip')];
      const order = btns.map(b => b.dataset.id);
      const rects = btns.map(b => b.getBoundingClientRect());
      let overlap = 0;
      for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) { const a = rects[i], c = rects[j]; if (a.left < c.right - 0.5 && c.left < a.right - 0.5 && a.top < c.bottom - 0.5 && c.top < a.bottom - 0.5) overlap++; }
      const outside = rects.filter(r => r.left < map.left - 0.5 || r.right > map.right + 0.5 || r.top < map.top - 0.5 || r.bottom > map.bottom + 0.5).length;
      const clipped = [...document.querySelectorAll('#routeMap .rm-label b, #routeMap .rm-chip-text b, #routeMap time')].filter(e => e.scrollWidth > e.clientWidth + 1).length;
      const nums = [...document.querySelectorAll('.rm-num')].map(n => n.textContent).join(',');
      const sameLine = [...document.querySelectorAll('#routeMap .rm-label')].filter(l => { const t = l.querySelector('time').getBoundingClientRect(), b = l.querySelector('b').getClientRects()[0]; return Math.abs(t.top - b.top) > 6; }).length;
      const art = [...document.querySelectorAll('#routeMap img.rm-custom')].map(i => i.getAttribute('src').split('/').pop().replace('-icon.webp', ''));
      const tiles = [...document.querySelectorAll('#routeMap .has-art')].map(e => Math.round(Math.min(e.getBoundingClientRect().width, e.getBoundingClientRect().height)));
      return { order, overlap, outside, clipped, nums, sameLine, art, minTile: Math.min(...tiles), minH: Math.round(Math.min(...rects.map(r => r.height))), pageOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth };
    });
    total += m.order.length;
    const okOrder = JSON.stringify(m.order) === JSON.stringify(EXPECT_BASIC[d]);
    rec(G, `${d + 1}일차 지도의 방문·이동 순서`, EXPECT_BASIC[d].join(' → '), m.order.join(' → '), okOrder);
    rec(G, `${d + 1}일차 지도 배치(360px)`, '버튼 겹침 0, 지도 밖 0, 글자 잘림 0, 가로 넘침 0, 최소 높이 48px 이상, 시각과 장소명이 같은 줄에서 시작, 그림 칸 48px 이상', JSON.stringify({ overlap: m.overlap, outside: m.outside, clipped: m.clipped, pageOverflow: m.pageOverflow, minH: m.minH, sameLine: m.sameLine, minTile: m.minTile }), m.overlap === 0 && m.outside === 0 && m.clipped === 0 && m.pageOverflow <= 0 && m.minH >= 48 && m.sameLine === 0 && m.minTile >= 48);
    rec(G, `${d + 1}일차 지도의 그림 아이콘`, EXPECT_ART[d].join(', '), m.art.join(', '), JSON.stringify(m.art) === JSON.stringify(EXPECT_ART[d]));
    await shot(page, `F-map-day${d + 1}`, true);
    if (d === 2) {
      await page.tap('.optional-shows summary');
      const opt = await page.locator('.optional-shows .stop').evaluateAll(a => a.map(b => b.dataset.id));
      await page.tap('.optional-shows .stop[data-id=parade]'); await page.waitForFunction(() => document.getElementById('modal').open);
      const body = await page.textContent('#body');
      rec(G, '3일차 선택 공연', `지도에는 없고 선택 목록에 ${EXPECT_OPTIONAL.join(', ')}, 눌러서 열림`, opt.join(', ') + ' · 열림: ' + body.includes('스토리북'), JSON.stringify(opt) === JSON.stringify(EXPECT_OPTIONAL) && body.includes('스토리북') && !m.order.some(i => EXPECT_OPTIONAL.includes(i)));
      await closeSheet(page);
    }
  }
  rec(G, '지도 버튼 총수', '49', total, total === 49);

  // 끼니 후보 수와 강변 점심
  const meals = {};
  for (const [d, ids] of [[0, ['lunch1', 'dinner1']], [1, ['riverlunch', 'bfc']], [2, ['hotpot', 'dinner3']]]) {
    await page.tap(`[data-act=day][data-id="${d}"]`);
    for (const id of ids) meals[id] = Number(((await page.textContent(`.rm-stop[data-id=${id}] small`)) || '').replace(/\D/g, ''));
  }
  rec(G, "지도의 '식당 후보 n곳'", JSON.stringify(EXPECT_MEALS), JSON.stringify(meals), JSON.stringify(meals) === JSON.stringify(EXPECT_MEALS));
  await page.tap('[data-act=day][data-id="1"]');
  await page.tap('.rm-stop[data-id=riverlunch]'); await page.waitForFunction(() => document.getElementById('modal').open);
  const rows = await page.locator('#body .listing[data-act=food]').evaluateAll(a => a.map(b => b.dataset.id + ':' + b.querySelector('strong').textContent));
  await page.tap('#body .listing[data-act=food][data-id=river]'); await sleep(200);
  const guide = await page.textContent('#body');
  rec(G, '강변 점심 상세', "실제 지점 '웨이수이위안' 1곳 + 별도 '강변 식당 메뉴 참고'(清蒸鲈鱼·东坡肉 보존)", rows.join(' / ') + ' · 가이드 메뉴: ' + ['清蒸鲈鱼', '东坡肉'].filter(k => guide.includes(k)).join(','), rows.join('|') === 'weishui:웨이수이위안|river:강변 식당 메뉴 참고' && guide.includes('清蒸鲈鱼') && guide.includes('东坡肉'));
  await closeSheet(page);

  // 어른용 기차 안내 · 주소 복사
  await page.tap('[data-act=day][data-id="0"]');
  await page.tap('.rm-chip[data-id=maglev]'); await page.waitForSelector('.ride-list');
  const steps = await page.locator('.ride-step h3').allTextContents();
  const keys = ['매표소', '롱양루행 편도표', '종점 하차', '지하철표', '2호선 시내 방향', '호텔 입구'];
  rec(G, '기차 어른용 안내', keys.join(' → '), steps.join(' → '), steps.length === 6 && keys.every((k, i) => steps[i].includes(k)));
  await page.tap(`#body [data-act=copyAddr][data-id="${HOTEL_ADDR}"]`);
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  rec(G, '호텔 주소 복사', HOTEL_ADDR, clip, clip === HOTEL_ADDR);
  await closeSheet(page);

  // 주문문: 점도덕 새우 2 · 차슈 1, 페이다추는 비어 있음
  await page.tap('.rm-stop[data-id=lunch1]'); await page.waitForFunction(() => document.getElementById('modal').open);
  await page.locator('#body [data-act=food][data-id=dim]').first().tap();
  const dish = await page.evaluate(() => ({ ko: food.dim[3].map(d => d[1]), cn: food.dim[3].map(d => d[0]) }));
  const iS = dish.ko.findIndex(n => n.includes('새우')), iB = dish.ko.findIndex(n => n.includes('차슈'));
  await page.evaluate(() => { localStorage.removeItem('shMealDraft:dim'); localStorage.removeItem('shMealDraft:fei'); });
  await page.reload(); await page.waitForSelector('.dish');
  const plus = i => page.tap(`#body button[data-delta="1"][data-index="${i}"]`);
  await plus(iS); await plus(iS); await plus(iB);
  await page.tap('#body [data-act=showOrder]'); await page.waitForSelector('.order-text');
  const order = await page.textContent('.order-text');
  rec(G, '점도덕 주문문(새우 딤섬 2·차슈 찐빵 1)', `${dish.cn[iS]} 2份, ${dish.cn[iB]} 1份만`, order.replace(/\s+/g, ' '), new RegExp(dish.cn[iS] + '\\s*2份').test(order) && new RegExp(dish.cn[iB] + '\\s*1份').test(order) && dish.cn.filter((c, i) => i !== iS && i !== iB).every(c => !order.includes(c)));
  await page.tap('#body [data-act=copy]');
  rec(G, '주문문 복사', '화면의 주문문과 같음', (await page.evaluate(() => navigator.clipboard.readText())) === order ? '일치' : '불일치', (await page.evaluate(() => navigator.clipboard.readText())) === order);
  await page.goBack(); await page.goBack(); await sleep(200);
  await page.locator('#body [data-act=food][data-id=fei]').first().tap(); await page.waitForSelector('.dish');
  const fei = await page.evaluate(() => ({ qty: [...document.querySelectorAll('.dish-qty')].map(i => i.value).join(''), disabled: document.querySelector('[data-act=showOrder]').disabled, dim: Object.values(JSON.parse(localStorage.getItem('shMealDraft:dim')).quantities).join('') }));
  rec(G, '식당별 수량 분리', '페이다추는 모두 0(주문 버튼 비활성), 점도덕 수량은 유지', JSON.stringify(fei), /^0+$/.test(fei.qty) && fei.disabled && fei.dim.includes('2'));
  await closeSheet(page);

  // 아이용 기차
  await page.tap('[data-act=home]'); await page.waitForSelector('[data-act=dates]'); await enter(page, 'kid');
  await page.tap('[data-act=day][data-id="0"]');
  await page.tap('.stop[data-id=maglev]'); await page.waitForSelector('#kidPhotos');
  rec(G, '시간표의 자기부상열차(아이용)', '지도 아이콘과 같은 아이 화면', await titleOf(page), (await titleOf(page)).includes('아이용'));
  const badges = await page.evaluate(() => [...document.querySelectorAll('.kid-card')].map(c => c.getAttribute('aria-label') + '=' + [...new Set([...c.querySelectorAll('.kid-badge')].map(b => b.textContent.split(' · ')[0]))].join('/')));
  rec(G, '자료별 임시 표시', '실제 사진과 정식 도안에는 표시 없음, 합성 음성에만 샘플 음성(기계 합성)', badges.join(', '), badges.join('|') === '사진=|이야기 듣기=샘플 음성(기계 합성)|색칠하기=|따라쓰기=');
  const imgs = await page.evaluate(async () => { const a = [...document.querySelectorAll('#kidPhotos img')]; await Promise.all(a.map(i => i.decode().catch(() => {}))); return a.map(i => i.naturalWidth > 0); });
  for (let k = 0; k < 3; k++) { await page.tap('[data-act=kidPhoto][data-id="1"]'); await sleep(550); }
  const ph = await page.evaluate(() => ({ count: document.getElementById('kidPhotoCount').textContent, x: Math.round(document.getElementById('kidPhotos').scrollLeft), w: document.getElementById('kidPhotos').clientWidth }));
  rec(G, '아이용 사진 4장 넘기기', '4장 로드, 다음 세 번 → 4 / 4', `${imgs.join(',')} · ${JSON.stringify(ph)}`, imgs.length === 4 && imgs.every(Boolean) && ph.count === '4 / 4' && Math.abs(ph.x - ph.w * 3) < 4);
  // 음성: 자동재생 허용 옵션 없이 사용자 탭으로
  await page.tap('#kidPlayBtn'); await sleep(1500);
  const a1 = await page.evaluate(() => { const a = document.getElementById('kidAudio'); return { t: +a.currentTime.toFixed(2), paused: a.paused, err: a.error ? a.error.code : null, btn: document.getElementById('kidPlayBtn').textContent }; });
  await page.tap('#kidPlayBtn'); await sleep(300);
  const a2 = await page.evaluate(() => { const a = document.getElementById('kidAudio'); return { t: +a.currentTime.toFixed(2), paused: a.paused }; });
  await page.tap('[data-act=kidReplay]'); await sleep(600);
  const a3 = await page.evaluate(() => { const a = document.getElementById('kidAudio'); return { t: +a.currentTime.toFixed(2), paused: a.paused }; });
  await page.evaluate(() => document.getElementById('kidAudio').pause());
  rec(G, '한국어 음성: 탭으로 재생 → 멈춤 → 다시 듣기', '재생 중(>0.8초) → 멈춤 → 처음부터 다시 재생', `${JSON.stringify(a1)} → ${JSON.stringify(a2)} → ${JSON.stringify(a3)}`, a1.t > 0.8 && !a1.paused && a1.err === null && a2.paused && !a3.paused && a3.t < a2.t);
  // 색칠: 터치
  await page.locator('#kidColoring').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.getElementById('kidColoring').dataset.ready === '1');
  const px = (x, y) => page.evaluate(([x, y]) => [...document.getElementById('kidColoring').getContext('2d').getImageData(x, y, 1, 1).data].slice(0, 3).join(','), [x, y]);
  await page.tap('[data-act=kidColor][data-id="#3d7ea6"]');
  const box = await page.locator('#kidColoring').boundingBox();
  await page.locator('#kidColoring').tap({ position: { x: box.width * 451 / 800, y: box.height * 369 / 800 } }); await sleep(200);
  const touch = { second: await px(451, 369), first: await px(265, 352), body: await px(414, 257) };
  rec(G, '색칠: 손가락으로 옆 창문(파랑) · 정식 기차 도안', '옆 창문만 61,126,166, 앞 유리·몸통은 흰색', JSON.stringify(touch), touch.second === '61,126,166' && touch.first === '255,255,255' && touch.body === '255,255,255');
  // 색칠: 키보드만으로 '빨강 → 첫 번째 창문'
  await page.focus('[data-act=kidColor][data-id="#3d7ea6"]');
  let tabs = 0, label = '';
  const active = () => page.evaluate(() => { const e = document.activeElement; return (e.getAttribute('aria-label') || e.textContent || '').trim(); });
  while (tabs < 12 && (label = await active()) !== '빨강') { await page.keyboard.press('Shift+Tab'); tabs++; }
  await page.keyboard.press('Enter');
  while (tabs < 60 && (label = await active()) !== '앞 유리') { await page.keyboard.press('Tab'); tabs++; }
  await page.keyboard.press('Enter'); await sleep(200);
  const kb = { first: await px(265, 352), status: await page.textContent('#kidFillStatus'), pressed: await page.getAttribute('[data-act=kidColor][data-id="#e4572e"]', 'aria-pressed') };
  rec(G, "색칠: 키보드만으로 '빨강 → 앞 유리'", '앞 유리 228,87,46, 결과 문구 표시', JSON.stringify(kb) + ` (Tab ${tabs}회)`, kb.first === '228,87,46' && kb.status.includes('앞 유리') && kb.pressed === 'true');
  await page.locator('#kidColoring').screenshot({ path: path.join(OUT, 'F-coloring.jpg'), type: 'jpeg', quality: 62 });
  // 따라쓰기
  const tr = page.locator('#kidTrace'); await tr.scrollIntoViewIfNeeded();
  const tb = await tr.boundingBox();
  const ink = () => page.evaluate(() => { const c = document.getElementById('kidTrace'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] === 162 && d[i + 1] === 59 && d[i + 2] === 41) n++; return n; });
  const i0 = await ink();
  await page.mouse.move(tb.x + tb.width * 0.2, tb.y + tb.height * 0.3); await page.mouse.down();
  await page.mouse.move(tb.x + tb.width * 0.4, tb.y + tb.height * 0.3, { steps: 6 }); await page.mouse.move(tb.x + tb.width * 0.4, tb.y + tb.height * 0.7, { steps: 6 }); await page.mouse.up();
  const i1 = await ink(); await page.tap('[data-act=kidResetTrace]'); const i2 = await ink();
  rec(G, "'기차' 따라쓰기 · 지우기", '획이 그려지고(>2000px) 지우면 0', `${i0} → ${i1} → ${i2}px`, i0 === 0 && i1 > 2000 && i2 === 0);
  await closeSheet(page);

  // 바우처: 예시 저장 → 다시 열기
  await page.tap('[data-act=tab][data-id=wallet]');
  await page.tap('[data-act=sampleVoucher]'); await page.waitForFunction(() => files.filter(f => f.sample).length === 2);
  await page.tap('[data-act=voucher][data-id=book]'); await page.waitForSelector('#body [data-act=viewfile]');
  await page.locator('#body [data-act=viewfile]', { hasText: '.png' }).tap(); await page.waitForSelector('#fileImage');
  const im = await page.evaluate(async () => { const i = document.getElementById('fileImage'); await i.decode(); return i.naturalWidth + 'x' + i.naturalHeight; });
  await page.goBack(); await page.waitForSelector('#body [data-act=viewfile]');
  await page.locator('#body [data-act=viewfile]', { hasText: '.pdf' }).tap(); await page.waitForSelector('#fileOpen');
  const pdf = await page.evaluate(async () => { const b = await (await fetch(document.getElementById('fileOpen').href)).blob(); return b.size + 'B ' + b.type + ' ' + new TextDecoder().decode(await b.slice(0, 5).arrayBuffer()); });
  rec(G, '바우처 이미지·PDF 다시 열기', '720x640 이미지 · 29481B application/pdf %PDF-', `${im} · ${pdf}`, im === '720x640' && pdf === '29481B application/pdf %PDF-');
  await closeSheet(page);
  const uname = '가족 & 여행 <1>.pdf';
  await page.tap('[data-act=voucher][data-id=hotel]'); await page.waitForSelector('#body [data-act=attach]');
  await page.evaluate(() => { activeUpload = 'hotel'; });
  await page.setInputFiles('#file', { name: uname, mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4\n% 사용자 파일 시험\n') }); await page.waitForSelector('#body [data-act=viewfile]');
  const uf = await page.evaluate(() => { const r = document.querySelector('#body [data-act=viewfile] strong'); return { text: r.textContent, tags: r.querySelectorAll('*').length }; });
  await page.tap('#body [data-act=viewfile]'); await page.waitForSelector('#fileOpen');
  const ub = await page.evaluate(async () => { const b = await (await fetch(document.getElementById('fileOpen').href)).blob(); return document.querySelector('#body h2').textContent + ' · ' + b.size + 'B ' + new TextDecoder().decode(await b.slice(0, 5).arrayBuffer()); });
  page.once('dialog', d => d.accept()); await page.tap('#body [data-act=delfile]'); await sleep(400);
  rec(G, '사용자가 올린 파일(한글·기호 파일명)', `이름 "${uname}"이 글자 그대로 보이고(태그로 해석되지 않음) 원본을 다시 읽음`, `${JSON.stringify(uf)} · ${ub}`, uf.text === uname && uf.tags === 0 && ub.startsWith(uname) && ub.endsWith('%PDF-'));
  await closeSheet(page);
  rec(G, '실행 중 스크립트 오류', '0건', page._errors.length + '건 ' + page._errors.join(' | '), page._errors.length === 0);
}

/* ══ B·C. 오류 페이지 응답 · 같은 버전 복구 · 업데이트 중 손상 ══ */
async function scenarioBC() {
  const PRE = precacheOf(APP), N = PRE.files.length;
  let G = 'B. 음성 파일 대신 오류 페이지(HTTP 200 HTML)';
  root = APP; faults = { [MP3]: 'html200' }; hits = {}; await startServer();
  const profile = newProfile();
  let { ctx, page } = await launch(profile);
  await page.goto(URL0);
  await waitState(page, ['failed']).catch(() => {});
  let p = await panel(page);
  rec(G, '첫 설치에서 MP3 요청에 200 HTML 반환', `준비 완료가 아님, 사용 중인 버전 없음, 실패 파일로 ${MP3} 지목`, `${p.title} · ${p.count} · 버전 ${p.active} · ${p.bad.join('; ')}`, !p.title.includes('준비 완료') && p.active === '없음' && p.bad.some(b => b.includes(MP3)) && p.count !== `${N} / ${N}`);
  await shot(page, 'B1-first-install-corrupt-mp3');
  // 연결이 계속 나쁜 상태에서 연달아 세 번 누르기
  await tapGet(page, 3);
  p = await panel(page);
  rec(G, "오류가 계속될 때 '자료 내려받기' 3회 연타", '실패 상태로 끝나고 다시 시도 가능', `${p.title} · ${p.bad.join('; ')} · 버튼 ${await page.textContent('#body [data-act=offlineGet]')}`, p.title.includes('실패') && (await page.textContent('#body [data-act=offlineGet]')) === '자료 내려받기');
  faults = {};
  await tapGet(page);
  await waitState(page, ['ready']);
  p = await panel(page);
  rec(G, "서버 정상화 후 '자료 내려받기'", `오프라인 준비 완료 ${N} / ${N}`, `${p.title} · ${p.count} · ${p.active}`, p.title === '오프라인 준비 완료' && p.count === `${N} / ${N}` && p.active === PRE.version);
  await closeSheet(page);

  G = 'C. 지도 한 장 누락 → 같은 버전에서 복구';
  await page.evaluate(async v => { const c = await caches.open('sh-trip-' + v); await c.delete(new URL('media/maps/map3.webp', location.href).href); }, PRE.version);
  await panel(page); await page.tap('#body [data-act=offlineCheck]');
  await waitState(page, ['missing']);
  p = await panel(page);
  rec(G, `정상 캐시에서 ${MAP3} 삭제 후 '다시 확인'`, `준비 필요 ${N - 1} / ${N}, 빠진 파일로 ${MAP3} 표시`, `${p.title} · ${p.count} · ${p.bad.join('; ')}`, p.title.includes('준비 필요') && p.count === `${N - 1} / ${N}` && p.bad.join() === '빠짐: ' + MAP3);
  await shot(page, 'C1-one-map-missing');
  faults = { [MAP3]: 503 };
  await tapGet(page);
  p = await panel(page);
  rec(G, "서버가 503인 동안 '자료 내려받기'", `${N - 1} / ${N}에서 재시도 가능한 실패(이유 표시)`, `${p.title} · ${p.count} · ${p.error}`, p.title.includes('준비 필요') && p.count === `${N - 1} / ${N}` && p.error.includes('503') && await page.locator('#body [data-act=offlineGet]').count() === 1);
  await shot(page, 'C2-repair-failed-503');
  faults = {};
  await tapGet(page, 2);
  await waitState(page, ['ready']);
  p = await panel(page);
  rec(G, "서버 정상화 후 '자료 내려받기'(같은 배포, 새 버전 없음)", `오프라인 준비 완료 ${N} / ${N}`, `${p.title} · ${p.count} · ${p.active}`, p.title === '오프라인 준비 완료' && p.count === `${N} / ${N}` && p.active === PRE.version);
  await shot(page, 'C3-repaired');
  await page.evaluate(async v => { const c = await caches.open('sh-trip-' + v); await c.delete(new URL('js/video-picks.js', location.href).href); }, PRE.version);
  await page.tap('#body [data-act=offlineCheck]'); await waitState(page, ['missing']); const pm = await panel(page);
  await tapGet(page); await waitState(page, ['ready']); const pr2 = await panel(page);
  rec(G, '같은 버전에서 추천 데이터 파일(js/video-picks.js) 누락', `준비 화면이 빠진 파일을 지목 → '자료 내려받기'로 ${N} / ${N} 복구`, `${pm.title} · ${pm.bad.join('; ')} → ${pr2.title} · ${pr2.count}`, pm.count === `${N - 1} / ${N}` && pm.bad.join() === '빠짐: js/video-picks.js' && pr2.title === '오프라인 준비 완료' && pr2.count === `${N} / ${N}`);
  await closeSheet(page);
  await quit(ctx, page, profile); await stopServer();
  ({ ctx, page } = await launch(profile, true));
  await page.goto(URL0); await enter(page, 'adult');
  await page.tap('[data-act=day][data-id="1"]'); await page.tap('[data-act=maps]'); await page.waitForSelector('.panelmap');
  const maps = await page.evaluate(async () => { const a = [...document.querySelectorAll('.panelmap')]; await Promise.all(a.map(i => i.decode().catch(() => {}))); return a.map(i => i.getAttribute('src').split('/').pop() + ':' + i.naturalWidth); });
  rec(G, '서버·브라우저 종료 후 오프라인으로 그 지도 열기', 'map3.webp:1292', maps.join(', '), maps.includes('map3.webp:1292'));
  await ctx.close();

  // 업데이트에서 손상: 음성 파일이 바뀐 새 버전을 배포하되 오류 페이지를 돌려줌
  G = 'B. 업데이트에서 음성 파일 대신 오류 페이지';
  const next = path.join(TMP, 'next');
  fs.cpSync(APP, next, { recursive: true, filter: s => !/(^|[\\/])(\.git|test-results|node_modules)([\\/]|$)/.test(path.relative(APP, s)) });
  fs.appendFileSync(path.join(next, MP3), Buffer.alloc(64));
  execFileSync('python3', [path.join(next, 'tools/build-precache.py'), next]);
  const PRE2 = precacheOf(next);
  root = next; faults = { [MP3]: 'html200' }; await startServer();
  ({ ctx, page } = await launch(profile));
  await page.goto(URL0);
  await waitState(page, ['ready-update-failed']).catch(() => {});
  p = await panel(page);
  rec(G, '정상 버전 사용 중 새 버전의 MP3가 200 HTML', `기존 버전 ${PRE.version} 사용 가능 표시, ${MP3} 지목`, `${p.title} · 사용 중 ${p.active} · ${p.bad.join('; ')}`, p.title.includes('기존 버전 사용 가능') && p.active === PRE.version && p.bad.some(b => b.includes(MP3)));
  await shot(page, 'B2-update-corrupt-old-still-works');
  await closeSheet(page);
  const core = await coreWorks(page);
  rec(G, '업데이트 실패 뒤 기존 버전 동작', '지도 2장, 음성 재생', `${core.maps.join(', ')} · ${JSON.stringify(core.audio)}`, core.maps.length === 2 && core.audio.t > 0.5 && core.audio.err === null);
  faults = {};
  await panel(page); await tapGet(page);
  await waitState(page, ['ready-reload', 'ready'], 40000);
  p = await panel(page);
  rec(G, "서버 정상화 후 '자료 내려받기'", `새 버전 ${PRE2.version} 검증 완료, 다시 열기 안내`, `${p.title} · 사용 중 ${p.active} · 다시 열기 버튼 ${await page.locator('#body [data-act=reload]').count()}`, p.active === PRE2.version && p.title.includes('준비 완료') && await page.locator('#body [data-act=reload]').count() === 1);
  await ctx.close(); await stopServer();
}

/* ══ D. v1을 쓰던 기기에 수정본 배포(503으로 한 번 중단) ══ */
async function scenarioD() {
  const G = 'D. v1 사용 기기 → 수정본 업데이트(개인 자료 보존)';
  if (!V1) { rec(G, 'v1 원본 폴더가 주어지지 않음', 'v1 → 수정본 업데이트 시험', 'v1 폴더 없이 실행', null); return; }
  const PRE = precacheOf(APP);
  root = V1; faults = {}; hits = {}; await startServer();
  const profile = newProfile();
  let { ctx, page } = await launch(profile);
  await page.goto(URL0);
  await page.waitForFunction(() => document.getElementById('offlinePill') && document.getElementById('offlinePill').textContent.includes('준비 완료'), null, { timeout: 30000 });
  await page.tap('[data-act=tab][data-id=wallet]'); await page.tap('[data-act=sampleVoucher]');
  await page.waitForFunction(() => files.filter(f => f.sample).length === 2);
  await page.tap('[data-act=tab][data-id=route]'); await page.tap('[data-act=day][data-id="0"]');
  await page.tap('.stop[data-id=pearl]'); await page.waitForSelector('#edtime', { state: 'attached' });
  await page.evaluate(() => { document.querySelector('details.edit').open = true; });
  await page.fill('#edtime', '14:27'); await page.tap('[data-act=saveTime]'); await sleep(200);
  await page.tap('#modal [data-act=close]'); await sleep(300);
  await page.tap('.rm-stop[data-id=lunch1]'); await sleep(300);
  await page.locator('#body [data-act=food][data-id=dim]').first().tap(); await page.waitForSelector('.dish');
  const iS = await page.evaluate(() => food.dim[3].findIndex(d => d[1].includes('새우')));
  await page.tap(`#body button[data-delta="1"][data-index="${iS}"]`); await page.tap(`#body button[data-delta="1"][data-index="${iS}"]`);
  await page.tap('#modal [data-act=close]'); await sleep(300);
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
  let s = await page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); return { v1ui: !!document.querySelector('.modes'), map: !!document.getElementById('routeMap'), installing: !!r.installing, caches: (await caches.keys()).length }; });
  ps = await personal();
  rec(G, '수정본 배포 중 js/app.js가 HTTP 503', '설치 중단, 기존 v1 화면이 계속 작동, 개인 자료 그대로', `503 요청 ${hits['js/app.js'] || 0}회 · ${JSON.stringify(s)} · ${JSON.stringify(ps)}`, (hits['js/app.js'] || 0) >= 1 && s.v1ui && s.map && same(ps));
  faults = {};
  await page.reload();
  for (const t0 = Date.now(); Date.now() - t0 < 40000;) { if (await page.evaluate(async v => { const r = await navigator.serviceWorker.getRegistration(); return (await caches.keys()).includes('sh-trip-' + v) && !!r.active && !r.installing && !r.waiting && r.active.state === 'activated' && (await caches.keys()).filter(k => k !== 'sh-trip-' + v).every(k => false) ; }, PRE.version).catch(() => false)) break; await sleep(300); }
  await sleep(500); await page.reload(); await page.waitForSelector('[data-act=dates]');
  await waitState(page, ['ready']);
  let p = await panel(page); await closeSheet(page);
  ps = await personal();
  rec(G, '서버 정상화 후 다시 열기', `수정본 메인 화면, 준비 완료, 버전 ${PRE.version}, 개인 자료 그대로`, `${p.title} · ${p.count} · ${p.active} · ${JSON.stringify(ps)}`, p.title === '오프라인 준비 완료' && p.active === PRE.version && same(ps));
  await quit(ctx, page, profile); await stopServer();
  ({ ctx, page } = await launch(profile, true));
  await page.goto(URL0); await page.waitForSelector('#placeQuery'); await waitState(page, ['ready', 'missing', 'failed']).catch(() => {});
  const coldD = await page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); const w = await askWorker(r.active, 'sh-status', 20000); return { pill: document.getElementById('offlinePill').textContent, worker: w.done + ' / ' + w.total }; });
  const pd = await panel(page); await closeSheet(page); const hash1 = await hashes();
  rec(G, 'v1에서 올라온 기기의 오프라인 콜드 시작', `다운로드를 누르기 전에 준비 완료, 워커와 화면 모두 ${PRE.files.length} / ${PRE.files.length}, 바우처 본문 해시 전후 동일`, `${coldD.pill} · 워커 ${coldD.worker} · 화면 ${pd.count} · 해시 ${hash0} → ${hash1}`, coldD.pill === '오프라인 준비 완료' && coldD.worker === `${PRE.files.length} / ${PRE.files.length}` && pd.count === coldD.worker && hash0 === hash1 && hash0.split(',').length === 2);
  await enter(page, 'adult'); await page.tap('[data-act=day][data-id="0"]');
  ps = await personal();
  const label = await page.textContent('.rm-stop[data-id=pearl] time');
  await page.tap('.rm-stop[data-id=lunch1]'); await sleep(300);
  await page.locator('#body [data-act=food][data-id=dim]').first().tap(); await page.waitForSelector('.dish');
  await page.tap('#body [data-act=showOrder]'); await page.waitForSelector('.order-text');
  const order = (await page.textContent('.order-text')).replace(/\s+/g, ' ');
  await closeSheet(page);
  await page.tap('[data-act=tab][data-id=wallet]'); await page.tap('[data-act=voucher][data-id=book]'); await page.waitForSelector('#body [data-act=viewfile]');
  await page.locator('#body [data-act=viewfile]', { hasText: '.pdf' }).tap(); await page.waitForSelector('#fileOpen');
  const pdf = await page.evaluate(async () => { const b = await (await fetch(document.getElementById('fileOpen').href)).blob(); return new TextDecoder().decode(await b.slice(0, 5).arrayBuffer()) + b.size; });
  rec(G, '서버·브라우저 종료 후 오프라인 재실행', '바우처 원본 %PDF-29481, 지도 라벨 14:27, 주문문에 새우 딤섬 2份', `${pdf} · 라벨 ${label} · ${order} · ${JSON.stringify(ps)}`, pdf === '%PDF-29481' && label === '14:27' && /虾饺\s*2份/.test(order) && same(ps));
  await ctx.close();
}

(async () => {
  try {
    await scenarioA();
    await scenarioBC();
    await scenarioD();
    await scenarioUpgrade(V23, 'v2.3', 'js/reviews.js');
    await scenarioUpgrade(V22, 'v2.2', 'media/photos/01-l39.webp');
    await scenarioUpgrade(V21, 'v2.1');
    await scenarioUpgrade(VIDEO, '영상 추천본');
  } catch (e) {
    rec('실행 오류', '테스트 스크립트가 중단됨', '끝까지 실행', (e && e.stack || String(e)).split('\n').slice(0, 4).join(' '), false);
  } finally {
    await stopServer();
    for (const item of ['홈 화면 설치·홈 아이콘으로 실행', '시스템 뒤로 버튼·제스처', 'TalkBack 낭독·포커스', '중국어 TTS 실제 발화', '고덕지도에 주소 붙여넣기', '외부 PDF 뷰어로 바우처 표시', '스피커로 한국어 음성 청취', '손가락·펜으로 색칠·따라쓰기 감촉'])
      results.push({ env: '갤럭시 실기기(Android Chrome)', group: 'G. 실기기', cond: item, expect: '-', observed: '기기와 HTTPS 배포 주소에서 실행하지 못함', status: '실기기 미확인' });
    const count = k => results.filter(r => r.status === k).length;
    const esc = s => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
    const md = ['# 테스트 실행 결과', '', `- 실행 시각: ${new Date().toISOString()}`, `- 자료 버전: ${precacheOf(APP).version} (필수 파일 ${precacheOf(APP).files.length}개)`, `- 브라우저 실행 환경: ${ENV}`, `- 업데이트 시험: v1 ${V1 ? '실행' : '미실행'} · v2.3 ${V23 ? '실행' : '미실행'} · v2.2 ${V22 ? '실행' : '미실행'} · v2.1 ${V21 ? '실행' : '미실행'} · 영상 추천본 ${VIDEO ? '실행' : '미실행'}`, `- 시험한 앱 폴더: ${APP}`, `- 합계: 통과 ${count('통과')} · 실패 ${count('실패')} · 미실행 ${count('미실행')} · 실기기 미확인 ${count('실기기 미확인')}`, '', '| 실행 환경 | 묶음 | 재현 조건 | 기대값 | 관찰값 | 결과 |', '|---|---|---|---|---|---|', ...results.map(r => `| ${esc(r.env)} | ${esc(r.group)} | ${esc(r.cond)} | ${esc(r.expect)} | ${esc(r.observed)} | ${r.status} |`), ''].join('\n');
    fs.writeFileSync(path.join(OUT, 'RESULTS.md'), md);
    fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(results, null, 1));
    fs.rmSync(TMP, { recursive: true, force: true });
    console.log(`\n통과 ${count('통과')} · 실패 ${count('실패')} · 미실행 ${count('미실행')}`);
    process.exit(count('실패') ? 1 : 0);
  }
})();
