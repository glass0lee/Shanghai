/* 상하이 여행수첩 인수 시험(v2.5 다섯 탭 화면 기준, v2.6에서 이전 시험 복원) (Playwright + 내장 시험 서버, 360×740 터치 에뮬레이션)
   실행: node tools/e2e-test.js [v1 폴더] [v2.2 폴더] [v2.3 폴더] [v2.4 폴더] [v2.5 폴더] [v2.1 폴더] [영상 추천본 폴더] [v2.6 폴더]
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
const V1 = dirArg(2), V22 = dirArg(3), V23 = dirArg(4), V24 = dirArg(5), V25 = dirArg(6), V21 = dirArg(7), VIDEO = dirArg(8), V26 = dirArg(9), V27 = dirArg(10), V29 = dirArg(11);
const OUT = path.join(APP, 'test-results', 'run-' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15));
fs.mkdirSync(OUT, { recursive: true });
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'shtrip-'));
const PORT = 8765, ORIGIN = `http://localhost:${PORT}`, URL0 = ORIGIN + '/index.html';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const ONLY = process.env.SH_ONLY ? process.env.SH_ONLY.split(',') : null;

/* ── 지시서·원고에서 옮긴 기대값 ── */
const EXPECT_ALL = [12, 13, 21, 7];
const TABS = [['plan', '일정'], ['guide', '장소식당'], ['home', '홈'], ['wallet', '바우처'], ['settings', '설정']];
/* 지도 버튼 순서대로 본 그림(8-1·8-3절): 끼니 핀은 중립 기호(그림 없음), 3일차 좌정우원만 훠궈 냄비 */
const EXPECT_ART = [
  /* v2.9: 12월 3일 아이콘 연결표(icon-map.json) 기준. 흐름 Z가 같은 값을 연결표 원본과 직접 대조해요. */
  ['airliner-icon', 'airliner-icon', 'maglev-icon', 'hotel-icon', 'place-retail-mall', 'pearl-tower-icon', 'duoyun-books-icon', 'place-tunnel', 'bund-view-icon', 'food-lamb-skewers', 'nanjing-road-icon', 'hotel-icon'],
  ['food-soymilk-youtiao', 'garden-pavilion-icon', 'water-town-boat-icon', 'fangsheng-bridge-icon', 'tea-pot', 'huxinting-icon', 'place-bfc-rooftop', 'hotel-icon'],
  ['food-soymilk-youtiao', 'provisional-gov-icon', 'shikumen-icon', 'place-art-alley', 'food-hotpot', 'disneyland-castle-icon', 'event-parade', 'zootopia-patrol-car-icon', 'place-animal-city-street', 'event-fireworks', 'hotel-icon'],   /* v2.9.1: 12월 28일 방문 순서(정문 → 퍼레이드 → … → 미키 → 야간 공연) */
  ['food-soymilk-youtiao', 'nanjing-road-icon', 'shopping-bag', 'pudong-airport-icon', 'airliner-icon', 'airliner-icon']
];
const NEUTRAL_MEALS = [['lunch1', 'dinner1'], ['riverlunch', 'bfc'], ['dinner3'], []];
/* 7-1절 표: 지점 → [대표 음식 그룹, 둘째 줄] */
const SHOP_TABLE = {
  dim: ['만두·딤섬', '홍미창펀 · 찐 새우 하가우'], hotpot: ['훠궈', '소고기 훠궈 · 소고기 완자'], lamb: ['양꼬치', '양꼬치 · 옥수수알꼬치'],
  fei: ['중국 가정식·요리', '고추 돼지고기볶음 · 양배추볶음'], chagee: ['밀크티·차·카페', '백아절현 · 자스민 밀크티'], shen: ['디저트·간식', '코코넛 흑임자 떡 · 쑥팥떡']
};
/* 8-1절 표: 지점 → 그림 파일 */
const SHOP_ICON = { lamb: 'food-lamb-skewers', hotpot: 'food-hotpot', yang: 'food-shengjian', ytDumpling: 'food-shengjian', crab: 'food-crab-noodles', fei: 'food-stirfry', dashidai: 'food-noodles', dim: 'meal-icon', dimXtd: 'meal-icon', chagee: 'jasmine-milk-tea' };
/* 8-3절 표: 아이용 그림 → [장소, 파일, 열기 방식] */
const KID_ART = [['flightout', 'airliner-coloring.png', 'color'], ['pearl', 'pearl-sketchbook.webp', 'inline'], ['boat', 'water-town-boat-coloring.png', 'color'], ['disney', 'disneyland-castle-coloring.png', 'color'], ['zooland', 'zootopia-patrol-car-coloring.png', 'color'], ['break3', 'animal-tracks.webp', 'inline']];
const COVERS = ['day-01-pudong.webp', 'day-02-zhujiajiao.webp', 'day-03-xintiandi.webp', 'day-04-nanjing.webp'];
const WEISHUI_ORDER = ['您好，我们想点以下菜品：', '油爆河虾 2份', '米饭 1份', '谢谢！'];
const orderLines = t => t.split(/\n+/).map(l => l.replace(/[\s　]+/g, ' ').trim()).filter(Boolean);
const MP3 = 'media/places/maglev/story-ko.mp3', MAP3 = 'media/maps/map3.webp';
/* ── v2.4 시험(tools/e2e-offline-test.js)에 고정돼 있던 기대값을 그대로 옮긴 것 ── */
const EXPECT_BASIC = [
  ['depart', 'flightout', 'maglev', 'bag', 'lunch1', 'pearl', 'tower', 'tunnel', 'bund', 'dinner1', 'nanjing', 'home1'],
  ['breakfast2', 'gozhou', 'garden', 'boat', 'bridge', 'riverlunch', 'tea', 'van2', 'yuyuan', 'bfc', 'bfcview', 'home2', 'rest2'],
  ['prep3', 'sub', 'gov', 'xintiandi', 'walk3', 'tian', 'hotpot', 'meet3', 'van', 'disney', 'parade', 'zooland', 'break3', 'familyrides', 'dinner3', 'castle', 'leave3', 'returnvan', 'home3'],   /* v2.9.1: 퍼레이드·성 앞 야간 공연은 12월 28일 방문 순서 안(미키 만나기는 일정 ID 없는 활동 줄) */
  ['pack', 'walk4', 'shop', 'out', 'airport', 'flyhome', 'incheon']
];
const EXPECT_OPTIONAL = ['tree', 'caval'];
const EXPECT_MEALS = { lunch1: 2, dinner1: 3, riverlunch: 1, bfc: 1, hotpot: 1, dinner3: 2 };
const MAGLEV_ASK = '请问，磁浮列车售票处怎么走？';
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
const PHOTO_MAP = {
  maglev: ['maglev-sign', 'maglev-pvg', 'longyang-hall', 'longyang-metro2', 'maglev-ticket-machine', 'east-nanjing-exit2'], break3: ['nick-judy', '14-z9', '15-signal', '17-paw'], zooland: ['hot-pursuit', '16-officer'],
  disney: ['mickey-fountain'], familyrides: ['mickey-fountain', 'donald'], pearl: ['oriental-pearl'], bund: ['bund'], nanjing: ['nanjing-east'], walk4: ['nanjing-east'],
  garden: ['kezhi-garden'], boat: ['zhujiajiao-boats'], bridge: ['fangsheng-bridge'], yuyuan: ['jiuqu-bridge'], gov: ['provisional-sign', 'provisional-entry', 'kim-gu'], xintiandi: ['xintiandi'], tian: ['tianzifang'],
  lamb: ['01-l39', '02-l40', '03-l46'], crab: ['04-c2', '05-c9', '06-c10'], firstTea: ['07-t3', '08-t11', '09-t8', '10-t10'], ytGrand: ['11-g48', '12-g51', '13-g52']
};
/* 지시서 9절의 검색어 → [맨 위 결과, 그 결과가 나온 횟수] */
const SEARCHES = { 'ᄇᄉᄀ': 'stop:bridge', '강남제일': 'shop:firstTea', '아포': 'shop:apoTea', '웨': 'shop:weishui', 'ㅇㅇㅅ': 'shop:weishui', '渭水园': 'shop:weishui', 'ㅂㅅㄱ': 'stop:bridge', '방생': 'stop:bridge', '동북인가': 'shop:dongbei', '둥베이런자': 'shop:dongbei', '차지': 'shop:chagee', 'CHAGEE': 'shop:chagee', 'chagee': 'shop:chagee', '양꼬치': 'shop:lamb', '상하이 그랜드마더': 'shop:ytGrand', '다후춘': 'shop:ytDumpling', '헌지우이치엔': 'shop:lamb', '很久以前羊肉串': 'shop:lamb' };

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
/* v2.10: 교통 일정은 홈 가운데 이동 버튼 → 이동 안내의 ‘일정 상세’(아이용은 ‘아이와 보기’)로 열어요. 방문지 핀은 그대로 한 번에 열려요. */
async function tapMapItem(page, id) {
  const pin = page.locator(`#routeMap .rm-stop[data-id=${id}]`);
  if (await pin.count()) { await pin.first().scrollIntoViewIfNeeded(); await pin.first().tap(); return; }
  const chip = page.locator(`#routeMap .rm-move[data-item=${id}]`).first();
  await chip.scrollIntoViewIfNeeded(); await chip.tap(); await page.waitForSelector('#legCard');
  const kid = await page.evaluate(() => mode === 'kid') && await page.locator('#body .leg-links [data-act=kid]').count();
  await page.tap(kid ? '#body .leg-links [data-act=kid]' : `#body .leg-links [data-act=adult][data-id=${id}]`);
}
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
  const plan = await page.evaluate(() => ({ heads: [...document.querySelectorAll('.plan-h')].map(h => h.textContent.replace(/\s+/g, ' ')), rows: [...document.querySelectorAll('.plan-day')].map(s => s.querySelectorAll('.stop[data-act=stop]').length), jump: document.querySelectorAll('.plan-jump .date').length, imgs: document.querySelectorAll('#content img').length, map: !!document.querySelector('#content .route-map'), cards: document.querySelectorAll('#content .shop-card').length }));
  rec(G, '일정 탭', '12월 26~29일 날짜 머리말 4개, 일정 12·13·21·7개(3일차 ‘미키 만나기’ 활동 줄은 일정 수에서 제외), 날짜 바로가기 4개, 본문에 지도·사진·식당 카드 없음', JSON.stringify(plan), plan.heads.length === 4 && /12월 26일/.test(plan.heads[0]) && /12월 29일/.test(plan.heads[3]) && plan.rows.join() === EXPECT_ALL.join() && plan.jump === 4 && plan.imgs === 0 && !plan.map && plan.cards === 0);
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
  rec(G, '설정 탭 구성', '이름과 사용 모드 / 일정 변경 내보내기 / 일정 메모 내보내기·가져오기 / 가족 책 사진 / 앱으로 지도·주문 쓰기(책 도움말) / 디즈니 공식 지도 PDF / 오프라인 저장, 모드 버튼 2개', f2.secs.join(' / ') + ' · 모드 버튼 ' + f2.cards, f2.secs.join() === '이름과 사용 모드,일정 변경 내보내기,일정 메모 내보내기 / 가져오기,가족 책 사진,앱으로 지도·주문 쓰기 한국어 여행책,디즈니 공식 지도 PDF,오프라인 저장' && f2.cards === 2);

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
  rec(G, '식당 목록으로 전환', "‘식당’ 선택 표시, 장소 검색어(방생)는 식당 쪽에 따라오지 않음, 대표 음식 일곱 그룹, 같은 지점 중복 없음, 점도덕 두 지점은 각각", `${s.pressed} · 검색어 "${s.q}" · 그룹 ${s.groups.join(',')} · ${s.ids.length}곳 · 중복 ${dupIds.join(',') || '없음'}`, s.pressed === '식당' && s.q === '' && s.groups.length === 7 && ['만두·딤섬', '훠궈', '양꼬치', '밀크티·차·카페', '디저트·간식'].every(g => s.groups.includes(g)) && !dupIds.length && s.ids.includes('dim') && s.ids.includes('dimXtd') && s.ids.length >= 30);
  const table = await page.evaluate(ids => Object.fromEntries(ids.map(id => { const c = document.querySelector('#results .shop-card[data-id=' + id + ']'); let h = c; while (h && !h.classList.contains('food-group')) h = h.previousElementSibling; return [id, [h ? h.dataset.group : '', (c.querySelector('.dish-line') || {}).textContent || '', c.querySelector('.name .muted').textContent, c.querySelector('strong').textContent]]; })), Object.keys(SHOP_TABLE));
  const tableOk = Object.entries(SHOP_TABLE).every(([id, [g, d]]) => table[id][0] === g && table[id][1] === d);
  rec(G, '식당 카드 3줄(7-1절 표의 6곳)', JSON.stringify(SHOP_TABLE), JSON.stringify(table), tableOk);
  rec(G, '페이다추 카드', "둘째 줄 ‘고추 돼지고기볶음 · 양배추볶음’, 셋째 줄 ‘정대광장 6층’, ‘메뉴와 주문’ 공통 부제 없음", JSON.stringify(table.fei), table.fei[1] === '고추 돼지고기볶음 · 양배추볶음' && table.fei[2] === '정대광장 6층' && !JSON.stringify(table).includes('메뉴와 주문'));
  await shot(page, 'G2-food-by-dish');
  await page.locator('#results .shop-card[data-id=fei]').scrollIntoViewIfNeeded(); await page.evaluate(() => window.scrollBy(0, -80)); await sleep(150); await shot(page, 'G3-food-feidachu-row');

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
  rec(G, '식당 검색: 메뉴명·초성·그룹·영문·별칭', '양배추볶음→fei, ㅍㅇㄷㅊ→fei, 훠궈→hotpot, CHAGEE→chagee, 동북인가·둥베이런자→dongbei', JSON.stringify(alias), alias['양배추볶음'] === 'fei' && alias['ㅍㅇㄷㅊ'] === 'fei' && alias['훠궈'].split(',').includes('hotpot') && alias['CHAGEE'].split(',')[0] === 'chagee' && alias['CHAGEE'].split(',').every(i => i.startsWith('chagee')) && alias['동북인가'] === 'dongbei' && alias['둥베이런자'] === 'dongbei');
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
    const r = await page.evaluate(async meals => { const a = [...document.querySelectorAll('#routeMap img.rm-custom')]; await Promise.all(a.map(i => i.decode().catch(() => {}))); return { art: a.map(i => i.getAttribute('src').split('/').pop().replace('.webp', '') + (i.naturalWidth > 0 ? '' : '(깨짐)')), neutral: meals.map(id => { const b = document.querySelector('.rm-stop[data-id=' + id + '] .rm-pin'); return id + ':' + (b && b.querySelector('svg') && !b.querySelector('img') ? '기호' : '그림'); }), cover: (() => { const i = document.querySelector('.cover-btn img'); return i.getAttribute('src').split('/').pop() + ':' + i.naturalWidth; })(), paper: getComputedStyle(document.getElementById('routeMap')).backgroundImage === 'none' && !document.getElementById('routeMap').innerHTML.includes('route-paper') }; }, NEUTRAL_MEALS[d]);
    pins.push(r.art.join()); neutral.push(...r.neutral); covers.push(r.cover + (r.paper ? '' : '(종이 장식이 남아 있음)'));
  }
  rec(G, '지도 핀 그림(1~4일차)', EXPECT_ART.map(a => a.join()).join(' | '), pins.join(' | '), pins.every((p, i) => p === EXPECT_ART[i].join()));
  rec(G, "‘어디서 먹을까’ 끼니 핀", 'v2.9 연결표: 정대광장 점심은 쇼핑몰 그림, 첫날 저녁은 양꼬치 그림, 강변 점심·2일 저녁·파크 저녁은 중립 식사 기호(svg:meal)', neutral.join(', '), neutral.join(', ') === 'lunch1:그림, dinner1:그림, riverlunch:기호, bfc:기호, dinner3:기호');
  rec(G, '날짜별 표지 그림 · 가장자리 종이 장식 제외', COVERS.map(c => c + ':640').join(', ') + ' · 판다·구름 종이 장식(route-paper)은 지도에 없음', covers.join(', '), covers.every((c, i) => c === COVERS[i] + ':640'));
  await page.tap('#dates [data-id="1"]'); await sleep(200);
  const pinBox = await page.evaluate(() => [...new Set([...document.querySelectorAll('.rm-label')].map(l => getComputedStyle(l).backgroundColor))].join());
  rec(G, '지도 이름표 바탕', '불투명한 밝은 바탕(rgb 255,253,243)이라 그림 위에서도 글자가 가려지지 않음', pinBox, pinBox === 'rgb(255, 253, 243)');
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
  rec(G, '식당 목록과 지점 상세의 대표 음식 그림', JSON.stringify(SHOP_ICON) + ' · 공항 HOPE KAWEH는 meal-icon, 라오지탕은 v2.9 생선튀김 그림(food-crisp-fish)', JSON.stringify(got), iconOk && got.hopeKaweh[1] !== 'food-noodles' && got.laoji[0] === 'food-crisp-fish');
  for (const [g, slug] of [['lamb', 'lamb'], ['hotpot', 'hotpot'], ['yang', 'shengjian'], ['crab', 'crab'], ['dashidai', 'noodles'], ['chagee', 'milktea']]) { await page.locator(`#results .shop-card[data-id=${g}]`).scrollIntoViewIfNeeded(); await page.evaluate(() => window.scrollBy(0, -70)); await sleep(120); await shot(page, 'I3-list-' + slug); }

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
  const nj = await page.evaluate(() => [...document.querySelectorAll('#body .place-story .near-shop')].map(c => c.dataset.key + ':' + (shopIconFiles[c.dataset.key] || '기호').split('/').pop().replace('.webp', '')));
  await closeSheet(page);
  rec(G, "어른용 ‘양꼬치’ 검색 → 상세, 1일차 저녁 후보, 난징동루 산책", '검색·상세·난징동루에서 헌지우이첸은 모두 꼬치 그림(food-lamb-skewers), 지점명 동일. 저녁 상세의 ‘다른 식당’ 줄에는 양꼬치가 다시 나오지 않음(1순위 카드에 있음)', `검색 ${sIcon} (${sLine}) · 상세 ${dIcon} (${dName}) · 저녁 후보 ${d1.join(',')} · 난징동루 ${nj.join(',')}`, sIcon === 'food-lamb-skewers' && dIcon === 'food-lamb-skewers' && sLine.startsWith(dName) && !d1.some(x => x.startsWith('lamb:')) && d1.includes('crab:food-crab-noodles') && d1.includes('yang:food-shengjian') && nj.includes('lamb:food-lamb-skewers') && nj.includes('ytDumpling:food-shengjian'));
  await page.locator('.rm-stop[data-id=lunch1]').scrollIntoViewIfNeeded(); await page.tap('.rm-stop[data-id=lunch1]'); await page.waitForSelector('#modal[open]'); await sleep(200);
  const l1 = await page.evaluate(() => [...document.querySelectorAll('#body .shop-card')].map(c => c.dataset.id + ':' + ((c.querySelector('img.shop-ico') || {}).src || '기호').split('/').pop().replace('.webp', '') + ':' + (c.querySelector('.dish-line') || {}).textContent));
  await shot(page, 'I2-lunch1-fei-vs-dim'); await closeSheet(page);
  rec(G, '정대광장 점심 안의 두 지점', '페이다추는 볶음 웍, 점도덕은 딤섬 찜통, 페이다추 줄에 ‘고추 돼지고기볶음 · 양배추볶음’', l1.join(' | '), l1[0] === 'fei:food-stirfry:고추 돼지고기볶음 · 양배추볶음' && l1[1].startsWith('dim:meal-icon:'));
  await page.tap('#dates [data-id="2"]'); await sleep(200);
  await page.locator('.rm-stop[data-id=hotpot]').scrollIntoViewIfNeeded(); await sleep(100); await shot(page, 'I2-day3-hotpot-pin');
  await page.tap('.rm-stop[data-id=hotpot]'); await page.waitForSelector('#modal[open]'); await sleep(200);
  const hp = await page.evaluate(() => [...document.querySelectorAll('#body .shop-card[data-id=hotpot] img.shop-ico')].map(i => i.getAttribute('src').split('/').pop()).join());
  await closeSheet(page); await page.tap('#dates [data-id="0"]'); await sleep(150);
  rec(G, '3일차 좌정우원', '일정 핀·일정 상세의 지점 줄 모두 훠궈 냄비', '핀 ' + pins[2].split(',')[4] + ' · 지점 줄 ' + hp, pins[2].split(',')[4] === 'food-hotpot' && hp.includes('food-hotpot.webp'));

  // 설정의 모드 그림
  await tabTo(page, 'settings');
  const setArt = await page.evaluate(async () => { const a = [...document.querySelectorAll('.set-sec .home-card')]; await Promise.all(a.map(c => c.querySelector('img').decode())); return a.map(c => { const i = c.querySelector('img'), r = i.getBoundingClientRect(); return c.dataset.id + ':' + i.getAttribute('src').split('/').pop() + ':' + i.naturalWidth + ':' + Math.round(r.width) + '×' + Math.round(r.height) + ':' + c.querySelector('b').textContent + ':' + c.getAttribute('aria-pressed'); }); });
  await shot(page, 'I8-settings-mode-art');
  rec(G, '설정의 모드 선택 그림', '어른용 = home-adult-notebook.webp, 아이용 = home-kids-sketchbook.webp(v2.9: 동방명주 스케치북), 48~64px 정사각형, 글자 ‘어른용/아이용’, 선택 표시', setArt.join(' | '), setArt[0].startsWith('adult:home-adult-notebook.webp:192:64×64:어른용:true') && setArt[1].startsWith('kid:home-kids-sketchbook.webp:192:64×64:아이용:false'));
  const sums = ['media/icons/home-adult-notebook.webp', 'media/icons/home-kids-sketchbook.webp'].map(f => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, f))).digest('hex').slice(0, 12));
  rec(G, '모드 그림이 새 판본인지(v2.4와 다른 파일)', V24 ? 'v2.4의 두 파일과 SHA-256이 다름' : 'v2.4 폴더 없이 실행', sums.join(', ') + (V24 ? ' vs ' + ['media/icons/home-adult-notebook.webp', 'media/icons/home-kids-sketchbook.webp'].map(f => crypto.createHash('sha256').update(fs.readFileSync(path.join(V24, f))).digest('hex').slice(0, 12)).join(', ') : ''), V24 ? ['media/icons/home-adult-notebook.webp', 'media/icons/home-kids-sketchbook.webp'].every(f => !fs.readFileSync(path.join(root, f)).equals(fs.readFileSync(path.join(V24, f)))) : null);
}

/* ══ K. 아이용(0절·8-2절) ══ */
async function kidFlow(page, G) {
  await setMode(page, 'kid'); await tabTo(page, 'home'); await page.tap('#dates [data-id="0"]'); await sleep(200);
  const before = await page.evaluate(() => JSON.stringify([localStorage.getItem('shMealDraft:lamb'), localStorage.getItem('shTripAte'), localStorage.getItem('shTripTimes')]));
  const hm = await page.evaluate(() => ({ dates: [...document.querySelectorAll('#dates .date')].map(b => b.textContent.replace(/\s+/g, ' ').trim()), status: document.getElementById('modeName').textContent, map: !!document.getElementById('routeMap'), shortcuts: document.querySelectorAll('.field-shortcut').length, label: document.querySelector('.rm-move[data-item=maglev] b').textContent, ox: document.documentElement.scrollWidth - document.documentElement.clientWidth }));
  rec(G, '아이용 홈', "v2.11 시안: 날짜 버튼에 날짜·요일과 쉬운 이름(12.26 토 첫째 날 …), 세로 지도, 하단에 ‘아이용’, 어른용 바로가기·긴 설명 없음", JSON.stringify(hm), hm.dates[0] === '12.26 토 첫째 날' && hm.dates[3] === '12.29 화 넷째 날' && hm.status === '아이용' && hm.map && hm.shortcuts === 0 && hm.ox <= 0);
  await shot(page, 'K0-home-kid-day1'); await shot(page, 'K0-home-kid-day1-full', true);

  // 검색 → 양꼬치 사진 3장
  await page.fill('#placeQuery', '양꼬치'); await sleep(250);
  await page.tap('#searchResults .shop-card[data-id=lamb]'); await page.waitForSelector('#modal[open]'); await sleep(350);
  const k1 = await page.evaluate(async () => { const imgs = [...document.querySelectorAll('#kidPhotos img')]; await Promise.all(imgs.map(i => i.decode().catch(() => {}))); return { title: document.getElementById('sheetTitle').textContent, back: document.querySelector('.sheet-back').textContent, photos: imgs.map(i => i.getAttribute('src').split('/').pop() + ':' + (i.naturalWidth > 0)), count: document.getElementById('kidPhotoCount').textContent, caps: [document.getElementById('kidCap').textContent], icon: document.querySelector('.kid-shophead img').getAttribute('src').split('/').pop(), prep: document.getElementById('body').textContent.includes('준비 중'), line: document.querySelector('.kid-lede').textContent, play: document.querySelectorAll('#kidPlayBtn').length, order: document.querySelectorAll('#body .dish, #body .order-bar, #body [data-ate]').length }; });
  await shot(page, 'K1-kid-lamb-photo1');
  rec(G, "아이용 홈에서 ‘양꼬치’ 검색 → 헌지우이첸", "사진 3장(01-l39·02-l40·03-l46)이 모두 열리고 ‘1 / 3’, ‘준비 중’ 문구 없음, 꼬치 그림과 한 문장, 무반응 듣기 버튼·주문 칸 없음", JSON.stringify(k1), k1.photos.join() === '01-l39.webp:true,02-l40.webp:true,03-l46.webp:true' && k1.count === '1 / 3' && !k1.prep && k1.icon === 'food-lamb-skewers.webp' && k1.line.length > 5 && k1.play === 0 && k1.order === 0 && k1.back.includes('검색 결과') && k1.caps[0].length > 8);
  await page.tap('[data-act=kidPhoto][data-id="1"]'); await sleep(700);
  const c2 = await page.textContent('#kidPhotoCount'); await shot(page, 'K1-kid-lamb-photo2');
  const lay2 = await page.evaluate(() => { const r = s => document.querySelector(s).getBoundingClientRect(); const img = r('#kidPhotos'), cap = r('#kidCap'), nav = r('.kid-photonav'), next = r('.kid-next'), prev = r('[data-act=kidPhoto][data-id="-1"]'), card = r('.kid-photocard'); return { cap: document.getElementById('kidCap').textContent, gap: Math.round(nav.top - cap.bottom), nextBottom: Math.round(next.bottom), next: Math.round(next.width) + '×' + Math.round(next.height), prev: Math.round(prev.width) + '×' + Math.round(prev.height), card: Math.round(card.height), imgH: Math.round(img.height), creditOpen: document.querySelector('.kid-credit').open, credit: document.getElementById('kidCredit').textContent.slice(0, 40), nextName: document.querySelector('.kid-next').getAttribute('aria-label') }; });
  await page.tap('[data-act=kidPhoto][data-id="1"]'); await sleep(700);
  const c3 = await page.evaluate(() => ({ count: document.getElementById('kidPhotoCount').textContent, left: Math.round(document.getElementById('kidPhotos').scrollLeft / document.getElementById('kidPhotos').clientWidth) })); await shot(page, 'K1-kid-lamb-photo3');
  await page.tap('[data-act=kidPhoto][data-id="-1"]'); await sleep(700);
  rec(G, '양꼬치 둘째 사진의 배치(0-2절 3)', "설명(‘테이블 가운데 불판을 찾아봐!’) 바로 아래(간격 16px 이하)에 ‘이전 · 2 / 3 · 다음’, ‘다음’이 스크롤 없이 화면 안(아래 끝 ≤ 740), 버튼 48×48 이상, 사진 카드 높이 460px 이하(빈 칸 없음), 출처는 접힌 ‘사진 출처’ 안에 유지", JSON.stringify(lay2), lay2.cap.includes('테이블 가운데 불판을 찾아봐!') && lay2.gap >= 0 && lay2.gap <= 16 && lay2.nextBottom <= 740 && lay2.next.split('×').every(v => Number(v) >= 48) && lay2.prev.split('×').every(v => Number(v) >= 48) && lay2.card <= 460 && !lay2.creditOpen && lay2.credit.includes('스윗드림') && lay2.nextName === '다음 사진');
  rec(G, '양꼬치 사진 넘기기', '다음 → 2 / 3 → 다음 → 3 / 3(셋째 사진 위치) → 이전 → 2 / 3', `${c2} → ${JSON.stringify(c3)} → ${await page.textContent('#kidPhotoCount')}`, c2 === '2 / 3' && c3.count === '3 / 3' && c3.left === 2 && await page.textContent('#kidPhotoCount') === '2 / 3');
  await page.tap('#body [data-act=food][data-id=lamb]'); await page.waitForSelector('#body .dish'); await sleep(250);
  const ad = await page.evaluate(() => ({ title: document.getElementById('sheetTitle').textContent, photos: (document.querySelector('#body .photo-strip, #body [data-act=photos]') || {}).textContent || '', copy: document.querySelectorAll('#body .copy-btn').length, dishes: document.querySelectorAll('#body .dish').length, mode, name: document.getElementById('modeName').textContent }));
  await page.tap('#modal [data-act=back]'); await page.waitForSelector('#kidPhotos'); await sleep(500);
  const bk = await page.evaluate(() => ({ count: document.getElementById('kidPhotoCount').textContent, left: Math.round(document.getElementById('kidPhotos').scrollLeft / document.getElementById('kidPhotos').clientWidth), focus: document.activeElement.textContent }));
  await closeSheet(page); await sleep(250);
  const sr = await page.evaluate(() => ({ q: document.getElementById('placeQuery').value, hits: document.querySelectorAll('#searchResults .search-hit').length, focus: document.activeElement.dataset.id }));
  rec(G, '사진 2번에서 어른용 안내 → 뒤로 → 닫기', '어른용 안내에 같은 사진 3장·복사·주문이 있고 아이 모드 유지 → 뒤로: 보던 2 / 3 사진·누른 버튼 포커스 → 닫기: 검색어와 결과로 복귀', `${JSON.stringify(ad)} → ${JSON.stringify(bk)} → ${JSON.stringify(sr)}`, /3장/.test(ad.photos) && ad.copy === 2 && ad.dishes >= 3 && ad.mode === 'kid' && bk.count === '2 / 3' && bk.left === 1 && bk.focus.includes('어른용 안내') && sr.q === '양꼬치' && sr.hits === 2 && sr.focus === 'lamb');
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
    if (how === 'color') { /* v2.9: 네 선화는 크게 보기 대신 그 카드에서 바로 색칠판으로 열려요 */ const c = await page.evaluate(f => { const b = document.querySelector('#body [data-act=kidPlayMode][data-id=color]'); return { btn: b ? b.textContent.trim() : '', art: document.querySelectorAll('#body [data-act=art]').length }; }, file); if (c.btn) { await page.tap('#body [data-act=kidPlayMode][data-id=color]'); await page.waitForFunction(() => document.getElementById('kidColoring') && document.getElementById('kidColoring').dataset.ready === '1'); } const src = await page.evaluate(() => { const k = document.getElementById('kidColoring'); return k ? k.dataset.src : ''; }); arts.push([id, file, how, { found: !!c.btn, color: src.endsWith(file), btn: c.btn, art: c.art }]); await closeSheet(page); await sleep(120); continue; }
    const r = await page.evaluate(async ([file, how]) => { const img = [...document.querySelectorAll('#body .kid-artbtn img, #body .kid-artopen img')].find(i => i.getAttribute('src').endsWith(file)); if (!img) return { found: false }; await img.decode().catch(() => {}); const photos = document.getElementById('kidPhotos'); return { found: true, ok: img.naturalWidth > 0, label: img.closest('section, .kid-artrow').textContent.trim().slice(0, 16), afterPhotos: photos ? !!(photos.compareDocumentPosition(img) & Node.DOCUMENT_POSITION_FOLLOWING) : null, photoN: document.querySelectorAll('#kidPhotos img').length, inline: !!img.closest('.kid-artbtn') }; }, [file, how]);
    if (r.found) { await page.locator('#body [data-act=art]').first().scrollIntoViewIfNeeded(); await sleep(120); if (id === 'break3' || id === 'pearl' || id === 'disney') await shot(page, 'K3-kid-' + id + '-card'); await page.locator('#body [data-act=art]').first().tap(); await page.waitForSelector('#artImage'); await sleep(250); r.open = await page.evaluate(async f => { const i = document.getElementById('artImage'); await i.decode().catch(() => {}); return i.getAttribute('src').endsWith(f) && i.naturalWidth > 0 ? i.naturalWidth : 0; }, file); await shot(page, 'K3-art-' + id); await page.tap('#modal [data-act=back]'); await page.waitForFunction(() => sheet && sheet[0] === 'kid'); await sleep(200); r.backTitle = await page.textContent('#sheetTitle'); }
    arts.push([id, file, how, r]); await closeSheet(page); await sleep(120);
  }
  rec(G, '아이용 그림 6종이 열리는 화면(8-3절)', 'v2.9: 출국 항공편=비행기, 나룻배=배, 디즈니 정문=성, 핫 퍼슈트=순찰차는 ‘○○ 색칠하기’를 누르면 그 카드에서 바로 그 도안의 색칠판(크게 보기 버튼 없음). 동방명주=탑 스케치북(카드에 바로), 주토피아 거리=발자국(실제 사진 아래)은 감상용으로 크게 열리고 뒤로 가면 같은 아이 카드', arts.map(([id, f, how, r]) => how === 'color' ? `${id}:${r.found ? r.btn + '→색칠판 ' + (r.color ? f.split('/').pop() : '다른 도안') + ' · 크게 보기 버튼 ' + r.art : '없음'}` : `${id}:${r.found ? (r.ok ? '열림' : '깨짐') + '/' + (r.inline ? 'inline' : 'open') + '/크게' + r.open + (r.afterPhotos === null ? '' : '/사진뒤' + r.afterPhotos) : '없음'}`).join(' | '), arts.every(([id, f, how, r]) => how === 'color' ? r.found && r.color && r.art === 0 : r.found && r.ok && r.open > 0 && r.inline === (how === 'inline') && r.backTitle.startsWith('아이용')) && arts.find(a => a[0] === 'break3')[3].afterPhotos === true && arts.find(a => a[0] === 'break3')[3].photoN === 4);

  // 자기부상열차: 사진 4장 · 듣기 · 놀이 고르기 · 색칠 문구 · 세 언어
  await tapMapItem(page, 'maglev'); await page.waitForSelector('#kidPlayBtn'); await sleep(300);
  const m0 = await page.evaluate(() => ({ photos: document.querySelectorAll('#kidPhotos img').length, colorHidden: document.getElementById('kidPlayColor').hidden, traceHidden: document.getElementById('kidPlayTrace').hidden, plays: [...document.querySelectorAll('.kid-play')].map(b => b.textContent.trim() + ':' + b.getAttribute('aria-pressed')), prep: document.getElementById('body').textContent.includes('사진 준비') }));
  await shot(page, 'K2-kid-maglev');
  const first = await page.evaluate(() => { const r = s => document.querySelector(s).getBoundingClientRect(); const b = r('#kidPlayBtn'), img = r('#kidPhotos'), badge = r('.kid-listen .kid-badge'), nav = r('.kid-photonav'); return { photoH: Math.round(img.height), photoTop: Math.round(img.top), playTop: Math.round(b.top), playBottom: Math.round(b.bottom), play: Math.round(b.width) + '×' + Math.round(b.height), afterNav: Math.round(b.top - nav.bottom), text: document.getElementById('kidPlayBtn').textContent, badge: document.querySelector('.kid-listen .kid-badge').textContent, badgeBottom: Math.round(badge.bottom), scriptOpen: document.querySelector('.kid-script').open, script: document.querySelector('.kid-script .kid-story').textContent.slice(0, 14), scrollTop: document.getElementById('modal').scrollTop }; });
  rec(G, '기차 첫 화면(스크롤 전, 0-2절 3)', "큰 실사진(높이 180px 이상)과 넘기기 줄 바로 다음 카드(100px 안쪽)에 ‘▶ 이야기 듣기’가 화면 안에 보임(아래 끝 ≤ 740), 버튼 48px 이상, ‘샘플 음성’ 표시도 듣기 전에 화면 안, 긴 이야기 글은 접힌 ‘이야기 글 보기’ 안", JSON.stringify(first), first.scrollTop === 0 && first.photoH >= 180 && first.playBottom <= 740 && first.afterNav >= 0 && first.afterNav <= 100 && first.play.split('×').every(v => Number(v) >= 48) && first.text.includes('이야기 듣기') && first.badge.includes('샘플 음성') && first.badgeBottom <= 740 && !first.scriptOpen && first.script.startsWith('자기부상열차는'));
  await page.tap('[data-act=kidPhoto][data-id="1"]'); await sleep(700);
  await page.tap('#kidPlayBtn'); await sleep(1200);
  const au = await page.evaluate(() => { const a = document.getElementById('kidAudio'); return { t: +a.currentTime.toFixed(2), paused: a.paused, btn: document.getElementById('kidPlayBtn').textContent, err: a.error ? a.error.code : null }; });
  await page.tap('#kidPlayBtn'); await sleep(250);
  const au2 = await page.evaluate(() => ({ paused: document.getElementById('kidAudio').paused, btn: document.getElementById('kidPlayBtn').textContent }));
  rec(G, '기차 카드 첫 모습', "사진 6장(v2.8에서 발매기·2번 출구 추가), 색칠판·따라쓰기판은 접혀 있고 ‘색칠하기’·‘따라쓰기’ 버튼 두 개", JSON.stringify(m0), m0.photos === 6 && m0.colorHidden && m0.traceHidden && m0.plays.length === 2 && m0.plays.every(p => p.endsWith('false')) && !m0.prep);
  await page.tap('[data-act=kidReplay]'); await sleep(700); const rp = await page.evaluate(() => { const a = document.getElementById('kidAudio'); const r = { t: +a.currentTime.toFixed(2), paused: a.paused }; a.pause(); return r; });
  rec(G, '다시 듣기', '처음(0~1.2초)부터 다시 재생', JSON.stringify(rp), !rp.paused && rp.t > 0 && rp.t < 1.3);
  rec(G, '둘째 사진에서 듣기 → 멈추기', '재생 위치 > 0.5초·버튼이 멈춤으로 바뀜 → 다시 누르면 멈춤', `${JSON.stringify(au)} → ${JSON.stringify(au2)}`, au.t > 0.5 && !au.paused && au.err === null && /멈추기/.test(au.btn) && au2.paused && /이야기 듣기/.test(au2.btn));
  await page.tap('[data-act=kidPlayMode][data-id=color]'); await sleep(300);
  await page.waitForFunction(() => document.getElementById('kidColoring').dataset.ready === '1');
  const pal = await page.evaluate(() => { const b = [...document.querySelectorAll('.kid-palette button')].map(x => x.getBoundingClientRect()); return { n: b.length, rows: new Set(b.map(r => Math.round(r.top))).size, min: Math.round(Math.min(...b.map(r => Math.min(r.width, r.height)))), traceHidden: document.getElementById('kidPlayTrace').hidden, ox: document.documentElement.scrollWidth - 360 }; });
  await page.tap('[data-act=kidColor][data-id="#27408b"]'); await page.locator('.kid-region', { hasText: '옆 창문' }).tap(); await sleep(250);
  const msg1 = await page.textContent('#kidFillStatus');
  await page.tap('[data-act=kidColor][data-id="#8ecdf0"]'); await page.locator('.kid-region', { hasText: '앞 유리' }).tap(); await sleep(250);
  const msg2 = await page.textContent('#kidFillStatus');
  await shot(page, 'K2-kid-maglev-coloring');
  rec(G, '색칠하기를 고른 뒤', '색칠판만 펼쳐짐, 색 20개 5개씩 4줄·누르는 칸 44px 이상, 가로 넘침 없음', JSON.stringify(pal), pal.n === 20 && pal.rows === 4 && pal.min >= 44 && pal.traceHidden && pal.ox <= 0);
  /* 손가락으로 판을 직접 누르기: 검정 → 노랑 → 남색 → 지우개, 키보드로도 칠하기 */
  { const cv = page.locator('#kidColoring'); await cv.scrollIntoViewIfNeeded(); const bb = await cv.boundingBox(); const at = (x, y) => ({ x: bb.x + x * bb.width / 800, y: bb.y + y * bb.height / 800 }); const P = at(207, 534); const pix = () => page.evaluate(() => [...document.getElementById('kidColoring').getContext('2d').getImageData(207, 534, 1, 1).data].slice(0, 3).join(',')); const seq = [];
    for (const c of ['#1b1b1b', '#f6d743', '#27408b', 'eraser']) { await page.tap(`[data-act=kidColor][data-id="${c}"]`); await cv.scrollIntoViewIfNeeded(); const b2 = await cv.boundingBox(); await page.touchscreen.tap(b2.x + 207 * b2.width / 800, b2.y + 534 * b2.height / 800); await sleep(250); seq.push(await pix()); }
    await page.tap('[data-act=kidColor][data-id="#e4572e"]'); await page.locator('.kid-region', { hasText: '문' }).last().focus(); await page.keyboard.press('Enter'); await sleep(250); const kb = await page.textContent('#kidFillStatus'); const er = await page.evaluate(() => document.querySelector('.kid-eraser').getBoundingClientRect().height);
    rec(G, '색칠: 앞머리를 손가락으로 검정 → 노랑 → 남색 → 지우개, 키보드로 ‘문’ 칠하기', '27,27,27 → 246,215,67 → 39,64,139 → 255,255,255(그 칸만 원래대로), 키보드 Enter로도 ‘문을 빨강으로 칠했어요.’, 지우개 버튼 48px 이상', `${seq.join(' → ')} · ${kb} · 지우개 ${Math.round(er)}px`, seq.join('|') === '27,27,27|246,215,67|39,64,139|255,255,255' && kb === '문을 빨강으로 칠했어요.' && er >= 48); }
  rec(G, '색칠 안내 문구(0절)', "‘옆 창문을 남색으로 칠했어요.’ / ‘앞 유리를 하늘로 칠했어요.’", `${msg1} / ${msg2}`, msg1 === '옆 창문을 남색으로 칠했어요.' && msg2 === '앞 유리를 하늘로 칠했어요.');
  const px = () => page.evaluate(() => { const g = (x, y) => [...document.getElementById('kidColoring').getContext('2d').getImageData(x, y, 1, 1).data].slice(0, 3).join(','); return g(451, 369) + ' / ' + g(265, 352); });
  const p1 = await px();
  await page.tap('[data-act=kidPlayMode][data-id=trace]'); await sleep(300);
  const tr0 = await page.evaluate(() => ({ colorHidden: document.getElementById('kidPlayColor').hidden, langs: [...document.querySelectorAll('.kid-langs button')].map(b => b.textContent.trim() + ':' + b.getAttribute('aria-pressed')), word: document.getElementById('kidTrace').dataset.word }));
  const box = await page.locator('#kidTrace').boundingBox();
  const stroke = async () => { await page.mouse.move(box.x + 60, box.y + 60); await page.mouse.down(); await page.mouse.move(box.x + 160, box.y + 110, { steps: 4 }); await page.mouse.up(); await sleep(120); };
  await page.locator('#kidTrace').scrollIntoViewIfNeeded(); const box2 = await page.locator('#kidTrace').boundingBox(); box.x = box2.x; box.y = box2.y;
  await stroke(); await stroke();
  await page.evaluate(() => { const a = document.getElementById('kidAudio'); a.currentTime = 0; }); await page.locator('#kidPlayBtn').scrollIntoViewIfNeeded(); await page.tap('#kidPlayBtn'); await sleep(300); await page.locator('#kidTrace').scrollIntoViewIfNeeded(); { const b3 = await page.locator('#kidTrace').boundingBox(); box.x = b3.x; box.y = b3.y; }
  await page.tap('[data-act=kidLang][data-id=en]'); await sleep(200); await stroke();
  const en = await page.evaluate(() => ({ word: document.getElementById('kidTrace').dataset.word, strokes: document.getElementById('kidTrace').dataset.strokes, fit: document.getElementById('kidTrace').dataset.fit }));
  await page.tap('[data-act=kidLang][data-id=zh]'); await sleep(200);
  const zh = await page.evaluate(() => ({ word: document.getElementById('kidTrace').dataset.word, strokes: document.getElementById('kidTrace').dataset.strokes, fit: document.getElementById('kidTrace').dataset.fit }));
  const playingAcross = await page.evaluate(() => { const a = document.getElementById('kidAudio'); const r = !a.paused && a.currentTime > 0.2; a.pause(); return r; });
  await shot(page, 'K2-kid-maglev-trace-zh');
  await page.tap('[data-act=kidLang][data-id=en]'); await sleep(150); await page.tap('[data-act=kidResetTrace]'); await sleep(150);
  const en2 = await page.evaluate(() => document.getElementById('kidTrace').dataset.strokes);
  await page.tap('[data-act=kidLang][data-id=ko]'); await sleep(200);
  const ko = await page.evaluate(() => ({ word: document.getElementById('kidTrace').dataset.word, strokes: document.getElementById('kidTrace').dataset.strokes }));
  await page.tap('[data-act=kidPlayMode][data-id=color]'); await sleep(250);
  const p2 = await px(); const cnt = await page.textContent('#kidPhotoCount');
  rec(G, '따라쓰기: 한글 2획 → 영어 1획 → 중국어 → 영어만 지우기 → 한글', '한글 · 기차 / 영어 · train / 중국어 · 火车, 영어·중국어 글자가 판 안에 맞음, 영어만 0획이 되고 한글 2획은 남음, 이야기를 듣는 중에 언어를 바꿔도 재생이 이어짐', `재생 유지 ${playingAcross} · ${JSON.stringify(tr0)} · en ${JSON.stringify(en)} · zh ${JSON.stringify(zh)} · en 지움 ${en2} · ko ${JSON.stringify(ko)}`, tr0.colorHidden && tr0.langs.join() === '한글 · 기차:true,영어 · train:false,중국어 · 火车:false' && en.word === 'train' && en.strokes === '1' && en.fit === 'true' && zh.word === '火车' && zh.strokes === '0' && zh.fit === 'true' && en2 === '0' && ko.word === '기차' && ko.strokes === '2' && playingAcross);
  rec(G, '놀이·언어를 오간 뒤', '칠한 색(옆 창문 남색 39,64,139 · 앞 유리 하늘 142,205,240)과 보던 사진 2 / 6이 그대로', `${p1} → ${p2} · 사진 ${cnt}`, p1 === '39,64,139 / 142,205,240' && p2 === p1 && cnt === '2 / 6');
  await page.tap('#body [data-act=adult]'); await page.waitForSelector('#body .ride-step'); await sleep(250);
  await page.tap('#modal [data-act=back]'); await page.waitForSelector('#kidColoring'); await sleep(300);
  await page.waitForFunction(() => document.getElementById('kidColoring').dataset.ready === '1'); await sleep(150);
  const p3 = await px(); const cnt3 = await page.textContent('#kidPhotoCount'); const pm = await page.evaluate(() => kidPlayMode);
  rec(G, '기차에서 어른용 안내를 보고 돌아오기', '칠한 색·사진 번호·고른 놀이가 남음', `${p3} · 사진 ${cnt3} · 놀이 ${pm}`, p3 === p1 && cnt3 === '2 / 6' && pm === 'color');
  await closeSheet(page);
  await page.evaluate(() => openSheet('kid', 'gov')); await page.waitForSelector('#modal[open]'); await sleep(300);
  const gov = await page.evaluate(() => ({ photos: document.querySelectorAll('#kidPhotos img').length, play: document.querySelectorAll('#kidPlayBtn, [data-act=kidPlay]').length, lede: document.querySelector('.kid-lede').textContent.slice(0, 22), prep: document.getElementById('body').textContent.includes('준비 중') }));
  await closeSheet(page);
  rec(G, '음성이 없는 장소(임시정부 청사)', '사진 3장과 소개, 듣기 버튼 없음, ‘준비 중’ 없음', JSON.stringify(gov), gov.photos === 3 && gov.play === 0 && !gov.prep && gov.lede.startsWith('이 벽돌집에서 김구 선생님'));
  /* 그림 아이콘만 있는 곳(호텔 조식) · 시간표에서 여는 아이 카드 */
  await tabTo(page, 'home'); await page.tap('#dates [data-id="1"]'); await sleep(200); await page.tap('.rm-stop[data-id=breakfast2]'); await page.waitForSelector('#modal[open]'); await sleep(250);
  const io = await page.evaluate(() => ({ title: document.getElementById('sheetTitle').textContent, photos: document.querySelectorAll('#kidPhotos img').length, play: document.querySelectorAll('#kidPlayBtn').length, lede: document.querySelector('.kid-lede').textContent.length, adult: document.querySelectorAll('#body [data-act=adult]').length, prep: document.getElementById('body').textContent.includes('준비 중'), frame: document.querySelectorAll('#body .kid-photocard').length })); await closeSheet(page);
  await tabTo(page, 'plan'); await page.locator('.stop[data-id=maglev]').scrollIntoViewIfNeeded(); await page.tap('.stop[data-id=maglev]'); await page.waitForSelector('#kidPlayBtn'); await sleep(200); const fromPlan = await page.evaluate(() => sheet.join('|') + '/' + document.querySelector('.sheet-back').textContent); await closeSheet(page);
  await tabTo(page, 'home'); await page.tap('#dates [data-id="0"]'); await sleep(150); await page.fill('#placeQuery', '자기부상'); await sleep(220); await page.tap('.search-hit[data-key="stop:maglev"]'); await page.waitForSelector('#kidPlayBtn'); await sleep(200); const fromSearch = await page.evaluate(() => sheet.join('|')); await closeSheet(page); await page.tap('[data-act=searchClear]');
  rec(G, '그림 아이콘만 있는 곳(호텔 조식) · 지도·시간표·검색에서 여는 기차', '아이콘만 있는 곳은 짧은 설명과 ‘어른용 안내 보기’만(빈 사진 틀·듣기 버튼·‘준비 중’ 없음). 기차는 시간표와 검색에서도 같은 아이 카드(kid|maglev)', `${JSON.stringify(io)} · 시간표 ${fromPlan} · 검색 ${fromSearch}`, io.title.startsWith('아이용') && io.photos === 0 && io.frame === 0 && io.play === 0 && io.lede > 5 && io.adult === 1 && !io.prep && fromPlan.startsWith('kid|maglev') && fromPlan.includes('일정') && fromSearch === 'kid|maglev');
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
    await tapMapItem(page, id); await page.waitForSelector('#modal[open]'); await sleep(200);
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
  { const inp = page.locator(`#body .dish-qty[data-index="${idx[0]}"]`); await inp.fill('1'); await sleep(250); const t1 = await page.textContent('#orderTotal'); await inp.fill('2'); await sleep(250); const t2 = await page.textContent('#orderTotal'); rec(G, '새우 수량을 입력칸에서 1로 고쳤다가 2로', '총 2개 선택 → 총 3개 선택', `${t1} → ${t2}`, t1 === '총 2개 선택' && t2 === '총 3개 선택'); }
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
  const order4 = async () => { await tabTo(page, 'home'); await page.tap('#dates [data-id="3"]'); await sleep(200); await page.tap('.rm-stop[data-id=walk4]'); await page.waitForSelector('#modal[open]'); await sleep(200); const r = await page.evaluate(() => [...document.querySelectorAll('#body .place-story .near-shop')].map(c => c.dataset.key + (/(먹었어요|일차에)/.test(c.querySelector('summary').textContent) ? '*' : ''))); await closeSheet(page); return r.join(); };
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

/* ══ S. 중국어 듣기(모의 음성 엔진): 정상·지연·없음·온라인 전용·오류·시작 없음·시스템 중단 두 종류·사용자 중지·화면 이탈·재시도 ══ */
function speechMock(cfg) {
  if (cfg.mode === 'unsupported') { Object.defineProperty(window, 'speechSynthesis', { value: undefined, configurable: true }); window.SpeechSynthesisUtterance = undefined; return; }
  const local = { lang: 'zh-CN', localService: true, name: '기기 중국어' }, remote = { lang: 'zh-CN', localService: false, name: '온라인 중국어' }, ko = { lang: 'ko-KR', localService: true, name: '한국어' };
  const t0 = Date.now(), listeners = []; window.__spoken = []; window.__voiceOn = false; window.__cut = 0; window.__late = 0;
  let cur = null;
  const synth = {
    getVoices() { if (cfg.mode === 'late') return Date.now() - t0 < cfg.delay ? [] : [ko, local]; if (cfg.mode === 'none') return [ko]; if (cfg.mode === 'remote') return [ko, remote]; if (cfg.mode === 'afterSettings') return window.__voiceOn ? [ko, local] : [ko]; return [ko, local]; },
    addEventListener(t, f) { listeners.push(f); }, removeEventListener(t, f) { const i = listeners.indexOf(f); if (i >= 0) listeners.splice(i, 1); },
    speak(u) {
      window.__spoken.push(u.text + '@' + (u.voice && u.voice.name));
      if (cfg.mode === 'error') { setTimeout(() => u.onerror && u.onerror({ error: 'synthesis-failed' }), 60); return; }
      if (cfg.mode === 'nostart') return;
      /* 시스템 중단: 첫 발화가 시작된 뒤 엔진이 스스로 interrupted/canceled를 알리고 끝(onend 없음). 그다음 시도부터는 정상. */
      if ((cfg.mode === 'interrupted' || cfg.mode === 'canceled') && !window.__cut) { window.__cut = 1; setTimeout(() => { u.onstart && u.onstart(); setTimeout(() => u.onerror && u.onerror({ error: cfg.mode }), 150); }, 40); return; }
      /* 느린 발화: 앱이 cancel()하면 엔진이 뒤늦게 canceled를 알려요(실제 엔진과 같은 순서). */
      if (cfg.mode === 'slow') { const me = { u, done: false }; cur = me; setTimeout(() => { if (!me.done) u.onstart && u.onstart(); }, 40); setTimeout(() => { if (!me.done) { me.done = true; u.onend && u.onend(); } }, 1500); return; }
      setTimeout(() => { u.onstart && u.onstart(); setTimeout(() => u.onend && u.onend(), 120); }, 40);
    },
    cancel() { if (cur && !cur.done) { const me = cur; me.done = true; cur = null; setTimeout(() => { window.__late++; me.u.onerror && me.u.onerror({ error: 'canceled' }); }, 90); } }
  };
  if (cfg.mode === 'late') setTimeout(() => { listeners.slice().forEach(f => f()); listeners.slice().forEach(f => f()); }, cfg.delay + 60);
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  window.SpeechSynthesisUtterance = function (t) { this.text = t; };
}
async function speechFlow(ctx, G) {
  const FALLBACK = '이 휴대폰에서는 지금 중국어를 읽어 드릴 수 없어요. 아래 중국어를 직원에게 보여주세요.';
  const open = async cfg => { const page = await ctx.newPage(); await page.addInitScript(speechMock, cfg); await page.goto(URL0); await page.waitForSelector('#placeQuery'); await page.evaluate(() => { localStorage.setItem('shMealDraft:weishui', JSON.stringify({ quantities: { '油爆河虾': 2, '米饭': 1 }, requests: [] })); }); await page.reload(); await page.waitForSelector('#placeQuery'); return page; };
  /* 새 화면 경로: 홈 검색 ‘웨’ → 웨이수이위안 → 점원에게 보여주기 */
  const toOrder = async page => { await page.evaluate(() => { if (document.getElementById('modal').open) closeModal(); }); await page.fill('#placeQuery', '웨'); await sleep(200); await page.tap('#searchResults [data-key="shop:weishui"]'); await page.waitForSelector('#body .dish'); await page.locator('#body [data-act=showOrder]').tap(); await page.waitForSelector('.order-text'); await sleep(150); };
  /* 새 화면 경로: 홈 1일차 지도 → 자기부상열차(어른용) → 발권 질문 펼치기 */
  const toAsk = async page => { await page.evaluate(() => { if (document.getElementById('modal').open) closeModal(); }); await sleep(150); if (await page.locator('#searchResults .search-hit').count()) await page.tap('[data-act=searchClear]'); await page.tap('#dates [data-id="0"]'); await sleep(150); await tapMapItem(page, 'maglev'); await page.waitForSelector('#body details.phrase'); await page.evaluate(() => { document.querySelector('#body details.phrase').open = true; }); await page.waitForSelector('#body details.phrase[open] [data-speak]'); };
  const st = (page, root) => page.evaluate(r => { const b = document.querySelector(r + ' .speech-actions'); const btn = b.querySelector('[data-speak]'); return { state: b.dataset.state || '', btn: btn.textContent, pressed: btn.getAttribute('aria-pressed'), msg: b.querySelector('.speech-status').textContent, retry: !b.querySelector('.speech-retry').hidden, help: !b.querySelector('.speech-help').hidden, helpOpen: b.querySelector('.speech-help').open, spoken: (window.__spoken || []).length, show: (() => { const sh = b.querySelector('.speech-show'); return !!sh && !sh.hidden; })(), big: (() => { const sh = b.querySelector('.speech-show'); return !!sh && !sh.hidden && sh.querySelector('.speech-big').textContent === btn.dataset.speak && !!sh.querySelector('[data-act=copy]'); })() }; }, root);
  const orderOk = async page => { const lines = orderLines(await page.evaluate(() => document.querySelector('.order-text').innerText)); await page.locator('#body .btns [data-act=copy]').first().tap(); await sleep(150); const c = orderLines(await page.evaluate(() => navigator.clipboard.readText())); return { ok: JSON.stringify(lines) === JSON.stringify(WEISHUI_ORDER) && JSON.stringify(c) === JSON.stringify(WEISHUI_ORDER), text: lines.slice(1, 3).join(' / ') + ' · 복사 ' + (JSON.stringify(c) === JSON.stringify(WEISHUI_ORDER) ? '일치' : '불일치') }; };
  const shown = async page => { await toOrder(page); const o = await orderOk(page); await toAsk(page); const ask = await page.textContent('#body details.phrase[open] .phrase-cn'); await page.tap('#body details.phrase[open] [data-act=copy]'); await sleep(150); const c2 = await page.evaluate(() => navigator.clipboard.readText()); return { ok: o.ok && ask === MAGLEV_ASK && c2 === MAGLEV_ASK, text: o.text + ' · 질문 ' + ask + ' · 질문 복사 ' + (c2 === MAGLEV_ASK ? '일치' : '불일치') }; };
  const ORDER = '#body', ASK = '#body details.phrase[open]';
  const speakBtn = '#body [data-speak]';

  let page = await open({ mode: 'ok' });
  await toOrder(page); await page.tap(speakBtn); await sleep(250); const p1 = await st(page, ORDER); await sleep(1200); const e1 = await st(page, ORDER);
  rec(G, '① 처음부터 기기 중국어 음성이 있음', "누르면 '멈추기'로 바뀌고 주문서 4줄을 기기 음성으로 한 번씩 읽은 뒤 '끝까지 읽었어요.'", `${p1.btn}/${p1.state} → ${e1.btn}/${e1.msg} · 읽은 줄 ${e1.spoken} · ${(await page.evaluate(() => window.__spoken[1]))}`, p1.btn === '멈추기' && e1.btn === '중국어로 듣기' && e1.msg === '끝까지 읽었어요.' && e1.spoken === 4 && (await page.evaluate(() => window.__spoken.every(s => s.endsWith('@기기 중국어')))) && !e1.help);
  await page.close();

  page = await open({ mode: 'late', delay: 2200 });
  await toOrder(page); await page.tap(speakBtn); await sleep(300); const p2 = await st(page, ORDER); await sleep(4400); const e2 = await st(page, ORDER);
  rec(G, '② 음성 목록이 늦게 도착(중복 알림 포함)', "기다리는 동안 '확인하고 있어요' 상태(또는 이미 도착했으면 재생), 한 번만 시작해 4줄을 한 번씩 읽음, 설치 안내 없음", `${p2.state}/${p2.msg} → ${e2.msg} · 읽은 줄 ${e2.spoken} · 안내 ${e2.help}`, ['checking', 'playing'].includes(p2.state) && e2.msg === '끝까지 읽었어요.' && e2.spoken === 4 && !e2.help && !e2.retry);
  await page.close();
  page = await open({ mode: 'late', delay: 60000 });
  await toOrder(page); await page.tap(speakBtn); await sleep(300); const p2b = await st(page, ORDER); await page.evaluate(() => closeModal()); await sleep(1500);
  rec(G, '② 확인 중에 상세를 닫음', '닫은 뒤에는 뒤늦게 소리가 나지 않음(읽은 줄 0)', `${p2b.state} → 읽은 줄 ` + await page.evaluate(() => window.__spoken.length), p2b.state === 'checking' && (await page.evaluate(() => window.__spoken.length)) === 0);
  await page.close();

  for (const [mode, name] of [['none', '③ 기기에 중국어 음성이 없음'], ['remote', '③ 온라인 전용 중국어 음성만 있음']]) {
    page = await open({ mode }); await toOrder(page); await page.tap(speakBtn); await sleep(5600); const o = await st(page, ORDER);
    const s3 = await shown(page); await page.tap(ASK + ' [data-speak]'); await sleep(5600); const a = await st(page, ASK);
    rec(G, name, `온라인·한국어 음성으로 바꾸지 않음(읽은 줄 0). '${FALLBACK}' 안내 바로 아래에 큰 중국어 문장과 복사 버튼, '다시 시도'와 접힌 '음성 설정 도움말'. 주문서·질문 표시와 복사는 그대로`, `${o.state}: ${o.msg} · 다시 시도 ${o.retry} · 도움말 ${o.help}(펼침 ${o.helpOpen}) / ${a.msg} / ${s3.text}`, o.state === 'novoice' && o.msg === FALLBACK && o.retry && o.help && !o.helpOpen && o.spoken === 0 && o.big && a.msg === FALLBACK && a.big && a.spoken === 0 && s3.ok);
    if (mode === 'none') await shot(page, G.includes('오프라인') ? 'S3-no-voice-offline' : 'S3-no-voice');
    await page.close();
  }

  page = await open({ mode: 'unsupported' });
  await toOrder(page); await page.tap(speakBtn); await sleep(200); const o4 = await st(page, ORDER); const s4 = await shown(page);
  rec(G, '④ 브라우저가 음성 읽기를 지원하지 않음', '바로 안내가 나오고 주문서·질문 표시와 복사는 그대로', `${o4.state}: ${o4.msg} / ${s4.text}`, o4.state === 'unsupported' && o4.msg.includes('지원하지 않아요') && o4.msg.includes('아래 중국어를 직원에게 보여주세요') && o4.big && s4.ok);
  await page.close();

  page = await open({ mode: 'error' });
  await toOrder(page); await page.tap(speakBtn); await sleep(500); const o5 = await st(page, ORDER); const s5 = await orderOk(page); await page.close();
  page = await open({ mode: 'nostart' });
  await toOrder(page); await page.tap(speakBtn); await sleep(4700); const o5b = await st(page, ORDER); const s5b = await orderOk(page); await page.close();
  rec(G, '⑤ 일반 재생 실패 · 재생 시작 없음(4초)', "둘 다 '재생 시작 실패' 상태로 끝나고 다시 시도 가능, 주문서 표시와 복사는 그대로", `오류 ${o5.state}: ${o5.msg} · 시작 없음 ${o5b.state}(읽기 요청 ${o5b.spoken}회) / ${s5.text}`, o5.state === 'starterror' && o5.retry && o5b.state === 'starterror' && o5b.retry && o5b.spoken === 1 && o5.msg === FALLBACK && o5.big && s5.ok && s5b.ok);

  page = await open({ mode: 'afterSettings' });
  await toOrder(page); await page.tap(speakBtn); await sleep(5600); const a6 = await st(page, ORDER);
  await page.evaluate(() => { window.__voiceOn = true; }); await page.tap('#body [data-speak-retry]'); await sleep(300); const b6 = await st(page, ORDER);
  await page.tap(speakBtn); await sleep(1300); const c6 = await st(page, ORDER);
  rec(G, '⑥ 음성을 내려받고 돌아와 다시 시도', "'다시 시도'는 목록만 다시 읽고 소리는 내지 않음 → '중국어로 듣기'를 누르면 재생", `${a6.state} → ${b6.msg}(읽은 줄 ${b6.spoken}) → ${c6.msg}(읽은 줄 ${c6.spoken})`, a6.state === 'novoice' && b6.msg.includes('중국어 음성을 찾았어요') && b6.spoken === 0 && !b6.retry && c6.msg === '끝까지 읽었어요.' && c6.spoken === 4);
  await page.close();

  /* ⑦⑧ 재생이 시작된 뒤 시스템이 끊음(앱은 멈추지 않았음) */
  for (const [mode, name] of [['interrupted', '⑦ 재생 중 엔진이 interrupted를 알림(시스템 중단)'], ['canceled', '⑧ 재생 중 엔진이 canceled를 알림(시스템 중단)']]) {
    page = await open({ mode }); await toOrder(page); await page.tap(speakBtn); await sleep(120); const a = await st(page, ORDER); await sleep(500); const b = await st(page, ORDER);
    const timers = await page.evaluate(() => currentReading === null);
    const ord = await orderOk(page);
    await page.tap(speakBtn); await sleep(1300); const c = await st(page, ORDER);
    rec(G, name, "재생 중(‘멈추기’) → 중단 뒤 곧바로 ‘중국어로 듣기’(aria-pressed=false, 진행 중인 읽기 없음), 안내는 ‘읽기가 중간에 멈췄어요…’, ‘음성이 없어요’·설치 도움말·다시 시도 없음, 주문문·복사 그대로 → 다시 누르면 처음부터 4줄을 읽고 ‘끝까지 읽었어요.’", `${a.btn}/${a.state} → ${b.btn}/${b.state}/pressed ${b.pressed}/${b.msg} · 도움말 ${b.help} · 다시 시도 ${b.retry} · 큰 글씨 안내 ${b.show} · 읽기 없음 ${timers} · ${ord.text} → ${c.btn}/${c.msg}(읽기 요청 ${c.spoken}회)`, a.btn === '멈추기' && a.state === 'playing' && b.btn === '중국어로 듣기' && b.state === 'idle' && b.pressed === 'false' && b.msg.includes('읽기가 중간에 멈췄어요') && !b.help && !b.retry && !b.show && timers && ord.ok && c.btn === '중국어로 듣기' && c.msg === '끝까지 읽었어요.' && c.spoken === 5);
    if (mode === 'interrupted') await shot(page, G.includes('오프라인') ? 'S7-interrupted-recovered-offline' : 'S7-interrupted-recovered');
    await page.close();
  }

  /* ⑨ 사용자가 ‘멈추기’ → 엔진이 뒤늦게 canceled를 알려도 화면은 그대로 */
  page = await open({ mode: 'slow' }); await toOrder(page); await page.tap(speakBtn); await sleep(300); const u1 = await st(page, ORDER);
  await page.tap(speakBtn); await sleep(60); const u2 = await st(page, ORDER); await sleep(500); const u3 = await st(page, ORDER); const late9 = await page.evaluate(() => window.__late);
  await page.tap(speakBtn); await sleep(300); const u4 = await st(page, ORDER); await page.evaluate(() => stopReading());
  rec(G, '⑨ 재생 중 사용자가 ‘멈추기’를 누름', "즉시 ‘중국어로 듣기’로 돌아오고 안내 문구 없음. 엔진의 뒤늦은 canceled 알림(1회 이상)이 와도 ‘중간에 멈췄어요’·오류 안내로 바뀌지 않음. 다시 누르면 재생", `${u1.btn}/${u1.state} → ${u2.btn}/${u2.state}/"${u2.msg}" → 늦은 알림 ${late9}회 뒤 ${u3.btn}/${u3.state}/"${u3.msg}" · 도움말 ${u3.help} → 다시 ${u4.btn}/${u4.state}`, u1.btn === '멈추기' && u1.state === 'playing' && u2.btn === '중국어로 듣기' && u2.state === 'idle' && u2.msg === '' && late9 >= 1 && u3.state === 'idle' && u3.msg === '' && !u3.help && !u3.retry && u4.state === 'playing');
  await page.close();

  /* ⑩ 재생 중 화면을 떠나 다른 장소의 다른 문장을 엶 */
  page = await open({ mode: 'slow' }); await toOrder(page); await page.tap(speakBtn); await sleep(300); const l1 = await st(page, ORDER);
  await toAsk(page); const l2 = await st(page, ASK); await sleep(1800); const l3 = await st(page, ASK); const late10 = await page.evaluate(() => window.__late);
  rec(G, '⑩ 재생 중 화면을 떠나 다른 문장(발권 질문)을 엶', '주문서 읽기는 멈추고(추가 발화 없음), 뒤늦은 알림이 와도 새 화면의 버튼·안내가 바뀌지 않음(상태 없음, ‘중국어로 듣기’)', `떠나기 전 ${l1.state} · 읽기 요청 ${l3.spoken}회 · 늦은 알림 ${late10}회 · 새 화면 ${l2.btn}/"${l2.state}"/"${l2.msg}" → ${l3.btn}/"${l3.state}"/"${l3.msg}"`, l1.state === 'playing' && l3.spoken === 1 && late10 >= 1 && l2.btn === '중국어로 듣기' && l2.state === '' && l3.btn === '중국어로 듣기' && l3.state === '' && l3.msg === '' && !l3.help);
  await page.evaluate(() => localStorage.removeItem('shMealDraft:weishui')); await page.close();
}

/* 장소식당 → 식당 목록에서 지점 상세 열기(새 화면 경로) */
async function openShop(page, id) {
  await closeSheet(page); await setMode(page, 'adult');
  if (id === 'river') { await tabTo(page, 'home'); await page.tap('#dates [data-id="1"]'); await sleep(200); await page.locator('.rm-stop[data-id=riverlunch]').scrollIntoViewIfNeeded(); await page.tap('.rm-stop[data-id=riverlunch]'); await page.waitForSelector('#modal[open]'); await sleep(150); await page.locator('#body [data-act=food][data-id=river]').first().tap(); await sleep(300); return; }
  await tabTo(page, 'guide'); if (await page.evaluate(() => scope) !== 'food') { await page.tap('.seg [data-id=food]'); await sleep(200); }
  if (await page.inputValue('#query')) { await page.fill('#query', ''); await sleep(150); }
  const card = page.locator(`#results .shop-card[data-id=${id}]`); await card.scrollIntoViewIfNeeded(); await card.tap(); await page.waitForSelector('#modal[open]'); await sleep(250);
}
const readCard = page => page.evaluate(() => { const b = document.getElementById('body'), box = b.querySelector('.review-box[data-review]'); return { h2: b.querySelector('h2').textContent, has: !!box, lead: box ? box.querySelector('.rv-lead').textContent : '', items: box ? [...box.querySelectorAll('.rv-item')].map(li => li.dataset.menu + '|' + li.querySelector('.rv-tag').textContent + '|' + (li.querySelector('small') || { textContent: '' }).textContent) : [], cn: box ? [...box.querySelectorAll('.rv-cn')].map(c => c.textContent) : [], links: box ? [...box.querySelectorAll('.rv-src a')].map(a => a.href) : [], srcIds: box ? [...box.querySelectorAll('.rv-src:not(.rv-other) li b')].map(x => x.textContent) : [], other: box ? [...box.querySelectorAll('.rv-other li b')].map(x => x.textContent) : [], note: box ? (box.querySelector('.note') || { textContent: '' }).textContent : '', dishes: [...b.querySelectorAll('.dish-name small')].map(x => x.textContent), copyName: (b.querySelector('[data-act=copyName]') || { dataset: {} }).dataset.id || '', copyAddr: (b.querySelector('[data-act=copyAddr]') || { dataset: {} }).dataset.id || '', order: !!b.querySelector('.dish'), ate: [...b.querySelectorAll('.ate-row b')].map(x => x.textContent).join(','), text: b.textContent }; });
const stopPicks = async (page, d, id) => { await closeSheet(page); await tabTo(page, 'home'); await page.tap(`#dates [data-id="${d}"]`); await sleep(200); await tapMapItem(page, id); await page.waitForSelector('#modal[open]'); await sleep(200); const r = await page.evaluate(() => { /* v2.8: 일정별 후보 표의 묶음. fam = 저녁 상세의 ‘다른 식당’, more = 이 일정 화면의 후보(따로 갈 곳 제외), later = 따로 시간을 내서 갈 곳 */ const ns = [...document.querySelectorAll('#body .place-story .near-shop')]; return { fam: [...document.querySelectorAll('#altShops [data-id]')].map(x => x.dataset.id).join(','), more: ns.filter(x => x.dataset.pair !== 'later').map(x => x.dataset.key + (/(먹었어요|일차에)/.test(x.querySelector('summary').textContent) ? '*' : '')).join(','), later: ns.filter(x => x.dataset.pair === 'later').map(x => x.dataset.key).join(','), kicker: (document.querySelector('#body .kicker') || {}).textContent || '' }; }); await closeSheet(page); return r; };

/* ══ V. 영상 추천 7곳·영상 메모·양꼬치(v2.4 시험 V를 새 화면 경로로) ══ */
async function videoFlow(page, G) {
  await setMode(page, 'adult'); await tabTo(page, 'home');
  if (V24) { const data = f => { const t = fs.readFileSync(path.join(f, 'js/reviews.js'), 'utf8'); return t.slice(0, t.indexOf('function reviewSourceList')); }; const same = [fs.readFileSync(path.join(V24, 'js/video-picks.js')).equals(fs.readFileSync(path.join(root, 'js/video-picks.js'))), data(V24) === data(root) && data(root).length > 10000]; rec(G, '영상·후기 자료 파일', 'js/video-picks.js는 v2.4와 바이트 단위로 같고, js/reviews.js는 후기·출처 자료 부분(화면을 그리는 함수 앞까지)이 v2.4와 같음 — v2.7에서 고친 것은 출처 목록을 합치는 그리기 함수뿐', same.join() + ' · 자료 부분 ' + data(root).length + '자', same.every(Boolean)); }
  const data = await page.evaluate(() => ({ picks: Object.fromEntries(videoCandidates.map(c => [c.id, [nearbyPlaces[c.id][2], nearbyPlaces[c.id][3], c.stops, c.scope, c.stops.every(s => placeGuides[s].places.includes(c.id)), nearbyPlaces[c.id][0].length > 0 && nearbyPlaces[c.id][4].length > 20, guideSources(nearbyPlaces[c.id][5]).length]])), items: days.map(d => d.items.length).join('·'), foods1: byId.dinner1.foods.join(','), notes: Object.keys(videoNotes).join(','), ids: days.flatMap(d => d.items.map(i => i.id)) }));
  /* 푸둥미술관은 v2.7부터 동방명주의 주변 추천에 연결하지 않아요(0-3절). 한자·주소·분류·출처는 그대로 대조해요. */
  const okPicks = Object.entries(PICKS).every(([id, [cn, addr, stops, sc]]) => { const d = data.picks[id]; return d && d[0] === cn && d[1] === addr && (id === 'ytMuseum' || (JSON.stringify(d[2]) === JSON.stringify(stops) && d[4])) && d[3] === sc && d[5] && d[6] >= 2; });
  rec(G, '영상 원자료: 7곳의 중국어명·주소·연결 일정·분류·설명·출처', Object.entries(PICKS).map(([id, v]) => id + '→' + v[2].join('+')).join(', '), Object.entries(data.picks).map(([id, v]) => `${id}:${v[0]}→${v[2].join('+')}(${v[3]}, 출처 ${v[6]})`).join(' / '), okPicks && Object.keys(data.picks).length === 7);
  rec(G, '가족 확정 일정과 선택지의 구분', '일정 12·13·21·7(53개)에 영상·후기 후보 ID가 하나도 없음, 1일차 저녁 기본 후보 yang,crab,dongbei, 메모 5건', `${data.items} · 일정 속 후보 ${data.ids.filter(i => /^yt|^lamb$|^yulan$|^nanxiang$|^dashidai$|^dimXtd$|^hopeKaweh$/.test(i)).join(',') || '없음'} · ${data.foods1} · ${data.notes}`, data.items === '12·13·21·7' && !data.ids.some(i => /^yt|^lamb$|^yulan$|^nanxiang$|^dashidai$|^dimXtd$|^hopeKaweh$/.test(i)) && data.foods1 === 'yang,crab,dongbei' && data.notes === 'crab,yuyuan,tunnel,gov,shop');
  /* 화면: 홈 검색 → 지점 상세 → 보이는 중국어명·주소 → 복사값 */
  const QUERY = { ytGrand: '라오라오', ytFish: '강변성외', ytDumpling: '다후춘', ytPancake: '잡곡전병', ytMini: '미니소', ytAhma: '아마수작', ytMuseum: '푸둥미술관' };
  const seen = {}; let allOk = true;
  for (const [id, [cn, addr]] of Object.entries(PICKS)) {
    await page.fill('#placeQuery', QUERY[id]); await sleep(220);
    const hit = page.locator(`#searchResults .search-hit[data-key="shop:${id}"]`); const n = await hit.count();
    if (n !== 1) { seen[id] = '검색 결과 ' + n + '건'; allOk = false; continue; }
    await hit.tap(); await page.waitForSelector('#body .place-copy'); await sleep(200);
    const vis = await page.evaluate(() => ({ name: document.querySelector('#body .copy-name').textContent, addr: document.querySelector('#body .copy-addr').textContent, kicker: document.querySelector('#body .kicker').textContent, time: /\d\d:\d\d ·/.test(document.querySelector('#body .kicker').textContent), edit: !!document.querySelector('#edtime') }));
    await page.tap('#body [data-act=copyName]'); await sleep(200); const c1 = await page.evaluate(() => navigator.clipboard.readText());
    await page.tap('#body [data-act=copyAddr]'); await sleep(200); const c2 = await page.evaluate(() => navigator.clipboard.readText());
    const ok = vis.name === cn && vis.addr === addr && c1 === cn && c2 === addr && !vis.time && !vis.edit;
    seen[id] = `${vis.name} / ${vis.addr} / 복사 ${c1 === cn && c2 === addr ? '일치' : c1 + '|' + c2}${vis.time || vis.edit ? ' / 일정처럼 보임' : ''}`; if (!ok) allOk = false;
    await closeSheet(page);
  }
  await page.tap('[data-act=searchClear]'); await sleep(120);
  rec(G, '영상 7곳: 홈 검색 → 상세 → 보이는 중국어명·주소 → 복사값', Object.entries(PICKS).map(([id, v]) => `${id}: ${v[0]} / ${v[1]}`).join(' ; ') + ' — 일정 시각이나 시각 수정 칸이 붙지 않음', JSON.stringify(seen), allOk);
  /* ytMuseum은 별도 방문 후보로만 */
  await tabTo(page, 'plan'); const inPlan = await page.evaluate(() => [...document.querySelectorAll('.plan-day .stop')].filter(r => /푸둥미술관|미니소|라오라오|다후춘|아마수작|강변성외|잡곡전병/.test(r.textContent)).length + '/' + document.querySelectorAll('.plan-day .stop[data-act=stop]').length);
  await tabTo(page, 'guide'); if (await page.evaluate(() => scope) !== 'places') { await page.tap('.seg [data-id=places]'); await sleep(200); } await page.fill('#query', ''); await sleep(120);
  const inPlaces = await page.evaluate(() => [...document.querySelectorAll('.place-card')].filter(c => /푸둥미술관|浦东美术馆/.test(c.textContent)).length);
  const pinned = []; await tabTo(page, 'home'); for (let d = 0; d < 4; d++) { await page.tap(`#dates [data-id="${d}"]`); await sleep(150); pinned.push(await page.evaluate(() => [...document.querySelectorAll('#routeMap [data-id]')].filter(b => /^yt/.test(b.dataset.id) || /푸둥미술관/.test(b.textContent)).length)); }
  const pearl = await stopPicks(page, 0, 'pearl');
  rec(G, '푸둥미술관(ytMuseum)이 보이는 곳', "시간표 53줄·장소 목록(여행지)·지도 핀·동방명주의 주변 후보 어디에도 없고, 동방명주 상세의 ‘따로 시간을 내서 갈 곳’과 검색·장소 탭에서만 열림", `시간표 ${inPlan} · 장소 목록 ${inPlaces} · 지도 핀 ${pinned.join('/')} · 동방명주 후보 "${pearl.more}" 따로 "${pearl.later}"`, inPlan === '0/53' && inPlaces === 0 && pinned.every(n => n === 0) && !pearl.more.split(',').includes('ytMuseum') && pearl.later.split(',').includes('ytMuseum'));
  /* 날짜별 목록 대신: 일정 상세의 ‘주변에서 더 고르기’ */
  const d1 = await stopPicks(page, 0, 'dinner1'), nj = await stopPicks(page, 0, 'nanjing'), w4 = await stopPicks(page, 3, 'walk4'), xt = await stopPicks(page, 2, 'xintiandi'), gv = await stopPicks(page, 2, 'gov'), yy = await stopPicks(page, 1, 'yuyuan'), ap = await stopPicks(page, 3, 'airport');
  const sorted = s => s.split(',').sort().join();
  rec(G, '일정 상세의 선택지(예전 ‘날짜별 목록의 추천’)', "v2.8의 일정별 후보 표 기준. 저녁: 1순위 양꼬치 아래 ‘다른 식당’ yang,crab,dongbei,ytGrand · 난징동루 13곳 · 4일차 산책 5곳 · 신천지: ytAhma,dimXtd · 청사: dashidai · 예원 4곳(옥란상·남상만두는 v2.9 저녁 선택 칸으로) · 공항: hopeKaweh", `저녁 ${d1.fam} / ${d1.more} · 난징동루 ${nj.more} · 산책 ${w4.more} · 신천지 ${xt.more} · 청사 ${gv.more} · 예원 ${yy.more} · 공항 ${ap.more}`, d1.fam === 'yang,crab,dongbei,ytGrand' && d1.more === '' && sorted(nj.more) === 'ahmaRaffles,candy,chagee,chageeDept,haidilaoBund,haidilaoPeople,lamb,lillianPeople,qzNanjing,shen,ytDumpling,ytFish,ytMini' && sorted(w4.more) === 'ahmaRaffles,dahuchunSichuan,lillianPeople,ytDumpling,ytPancake' && sorted(xt.more) === 'dimXtd,ytAhma' && gv.more === 'dashidai' && sorted(yy.more) === 'chageeYuyuan,huxin,paris,qzYuyuan' && ap.more === 'hopeKaweh');
  await tabTo(page, 'home'); await page.tap('#dates [data-id="0"]'); await sleep(150);
  const pin = await page.textContent('.rm-stop[data-id=dinner1] small');
  rec(G, '1일차 저녁 핀', "v2.8: ‘난징동루 제일백화점 B관 6층’(가족 1순위 양꼬치집의 위치)", pin, pin === '난징동루 제일백화점 B관 6층');
  /* 장소식당 → 식당 → 아마수작 → 뒤로 */
  await openShop(page, 'ytAhma'); const y0 = await page.evaluate(() => history.state.y);
  const ah = await page.evaluate(() => ({ h2: document.querySelector('#body h2').textContent, text: document.getElementById('body').textContent.includes('쌀떡이 들어간 밀크티') && document.getElementById('body').textContent.includes('打·米麻薯'), links: [...document.querySelectorAll('#body details.field-sources a')].map(a => a.href).filter(h => h.includes('t=349s') || h.includes('B0I67HOYT9')).length }));
  await page.goBack(); await page.waitForFunction(() => !document.getElementById('modal').open); await sleep(250);
  const gb = await page.evaluate(() => ({ tab, scope, y: Math.round(window.scrollY), focus: document.activeElement.dataset.id }));
  rec(G, '장소식당 → 식당 → 아마수작 → 뒤로', '쌀모찌 밀크티 설명과 영상 시각·지점 출처 2개, 돌아오면 식당 목록의 같은 자리와 누른 카드', `${JSON.stringify(ah)} · ${JSON.stringify(gb)} (열 때 y=${Math.round(y0)})`, ah.h2 === '아마수작 신천지점' && ah.text && ah.links === 2 && gb.tab === 'guide' && gb.scope === 'food' && Math.abs(gb.y - y0) < 3 && gb.focus === 'ytAhma');
  /* 영상 메모 5건: 각 카드를 화면 경로로 열어 확인 */
  const notes = {};
  for (const [id, [t, tm]] of Object.entries(NOTE_LINKS)) {
    if (t === 'food') await openShop(page, id); else { const d = { yuyuan: 1, tunnel: 0, gov: 2, shop: 3 }[id]; await closeSheet(page); await tabTo(page, 'home'); await page.tap(`#dates [data-id="${d}"]`); await sleep(200); await tapMapItem(page, id); await page.waitForSelector('#modal[open]'); await sleep(200); }
    notes[id] = await page.evaluate(tm => { const sec = document.querySelector('#body .video-note'); return !!sec && sec.querySelector('p').textContent.length > 15 && [...sec.querySelectorAll('a')].some(a => a.href.includes(tm)); }, tm);
    await closeSheet(page);
  }
  rec(G, '기존 카드의 영상 메모 5건(해가대원·예원·관광터널·임시정부·마지막 날 간식)', '각 상세에 메모 본문과 재생 시각 링크(t=1468s, 2226s, 1735s, 452s, 978s)', JSON.stringify(notes), Object.values(notes).length === 5 && Object.values(notes).every(Boolean));
  /* 양꼬치 상세와 주문 */
  await tabTo(page, 'home'); await page.evaluate(() => localStorage.removeItem('shMealDraft:lamb')); await page.reload(); await page.waitForSelector('#placeQuery');
  await page.fill('#placeQuery', '양꼬치'); await sleep(220); await page.tap('.search-hit[data-key="shop:lamb"]'); await page.waitForSelector('#body .place-copy'); await sleep(200);
  const ll = await page.evaluate(() => { const b = document.getElementById('body'), n = b.querySelector('[data-act=copyName]').getBoundingClientRect(), a = b.querySelector('[data-act=copyAddr]').getBoundingClientRect(), d = b.querySelector('.dish').getBoundingClientRect(); return { h2: b.querySelector('h2').textContent, kicker: b.querySelector('.shop-head .kicker').textContent, nameBottom: Math.round(n.bottom), addrBottom: Math.round(a.bottom), firstDish: Math.round(d.top), dishes: [...b.querySelectorAll('.dish-name')].map(x => x.querySelector('b').textContent + '/' + x.querySelector('small').textContent).join(', '), qty: [...b.querySelectorAll('.dish-qty')].map(i => i.value).join(''), barHidden: b.querySelector('.order-bar').hidden, note: b.textContent.includes('전달받은 영상 다섯 편에서는 이 지점 방문을 확인하지 못했어요'), hOverflow: document.getElementById('modal').scrollWidth - document.getElementById('modal').clientWidth }; });
  await page.tap('#body [data-act=copyName]'); await sleep(200); const c1 = await page.evaluate(() => navigator.clipboard.readText());
  await page.tap('#body [data-act=copyAddr]'); await sleep(200); const c2 = await page.evaluate(() => navigator.clipboard.readText());
  rec(G, "‘양꼬치’ 검색 → 헌지우이첸 상세(360×740)", `복사 버튼이 메뉴보다 위, 새 주문은 모두 0, 메뉴 4개(v2.8 순서: 양꼬치 세트 → 옥수수알꼬치 → 달걀볶음밥 → 가지구이), 영상 출처 안내 문장. 복사 값 ${LAMB_NAME} / ${LAMB_ADDR}`, `${JSON.stringify(ll)} · "${c1}" / "${c2}"`, ll.h2.startsWith('헌지우이첸 양꼬치') && ll.kicker === '난징동루 · 제일백화점 B관 6층' && ll.nameBottom < ll.firstDish && ll.addrBottom < ll.firstDish && ll.addrBottom <= 740 && ll.dishes === '후룬베이얼 양꼬치 (세트)/呼伦贝尔羊肉串, 옥수수알꼬치/烤玉米粒, 달걀볶음밥/蛋炒饭, 가지구이/烤茄子' && ll.qty === '0000' && ll.barHidden && ll.note && ll.hOverflow <= 0 && c1 === LAMB_NAME && c2 === LAMB_ADDR);
  const plus = i => page.locator(`#body button[data-delta="1"][data-index="${i}"]`);
  await plus(0).scrollIntoViewIfNeeded(); await plus(0).tap(); await plus(0).tap(); await plus(3).scrollIntoViewIfNeeded(); await plus(3).tap(); await sleep(200); const tot = await page.textContent('#orderTotal');
  const ph = await page.evaluate(() => [...document.querySelectorAll('#body details.phrase')].filter(d => !d.closest('.booking')).map(d => d.querySelector('summary').textContent + ':' + d.querySelector('.phrase-cn').textContent + ':' + !!d.querySelector('[data-speak]') + ':' + !!d.querySelector('[data-act=copy]')));
  await page.tap('#body [data-act=showOrder]'); await page.waitForSelector('.order-text'); await sleep(150);
  const lo = orderLines(await page.evaluate(() => document.querySelector('.order-text').innerText));
  await page.locator('#body .btns [data-act=copy]').first().tap(); await sleep(200); const lc = orderLines(await page.evaluate(() => navigator.clipboard.readText()));
  rec(G, '양꼬치 2세트 · 가지구이 1개', `총 3개 선택, 주문문 ${LAMB_ORDER.join(' / ')}(옥수수알꼬치·달걀볶음밥은 빠짐), 복사 값 동일, 물어볼 말 4개(v2.8의 두 문장 + 기존 아이 몫·대기 질문)`, `${tot} · ${lo.join(' / ')} · 복사 ${JSON.stringify(lc) === JSON.stringify(lo) ? '동일' : '다름'} · ${ph.join(' | ')}`, tot === '총 3개 선택' && JSON.stringify(lo) === JSON.stringify(LAMB_ORDER) && JSON.stringify(lc) === JSON.stringify(LAMB_ORDER) && ph.length === 4 && ph.some(x => x.includes('小朋友吃的，请不要放辣椒。:true:true')) && ph.some(x => x.includes('我们一共七位，可以坐一桌吗？大概要等多久？:true:true')) && ph.some(x => x.includes('辣椒粉请另外放，孩子吃的不要辣。:true:true')) && ph.some(x => x.includes('我们一共七位，请问可以坐在一起吗？:true:true')));
  await closeSheet(page); await page.evaluate(() => localStorage.removeItem('shMealDraft:lamb')); await page.tap('[data-act=searchClear]'); await sleep(100);
}

/* ══ R. 한국어 후기 표시(v2.4 시험 R을 새 화면 경로로, 기대값은 지시서 3·5·6절) ══ */
async function reviewFlow(page, G) {
  await setMode(page, 'adult'); await page.evaluate(() => localStorage.removeItem('shTripAte'));
  const card = async id => { await openShop(page, id); const r = await readCard(page); await closeSheet(page); return r; };
  const dim = await card('dim'), lamb = await card('lamb');
  await tabTo(page, 'home'); await page.fill('#placeQuery', '점도덕'); await sleep(220); const dm = await page.evaluate(() => [...document.querySelectorAll('#searchResults .search-hit')].map(h => h.dataset.key)); await page.tap('[data-act=searchClear]');
  rec(G, '1일차 점도덕 정대광장점 · 신천지점 · 양꼬치 대기 안내', "홍미창펀은 후기 한 항목(추천, S01 · R1), 주문 행은 기존 4개 그대로(金莎海虾红米肠 한 줄), 후기 표기 金莎红米肠은 따로. ‘점도덕’ 검색에 정대광장점과 신천지점이 별도. 양꼬치는 위챗 대기표 안내가 있고 예약 필수로 읽히지 않음", `${dim.items.filter(i => i.startsWith('hongmi|')).join()} · 주문 ${dim.dishes.join(',')} · 후기 표기 ${dim.cn.slice(0, 2).join(',')} · 출처 ${dim.srcIds.join('+')} · 검색 ${dm.join(',')} · ${lamb.lead.slice(-48)} / ${lamb.note}`, dim.items.filter(i => i.startsWith('hongmi|')).length === 1 && dim.items.find(i => i.startsWith('hongmi|')) === 'hongmi|추천|S01 · R1' && dim.dishes.join() === '水晶三色虾饺,金莎海虾红米肠,蜜汁叉烧包,干炒牛河' && dim.cn.includes('金莎红米肠') && !dim.dishes.includes('金莎红米肠') && dim.srcIds.join() === 'S01,R1' && dm.includes('shop:dim') && dm.includes('shop:dimXtd') && lamb.lead.includes('위챗 대기표를 받을 수 있는지 확인하세요') && lamb.note.includes('예약이 꼭 필요하다는 뜻은 아니에요') && lamb.dishes.join() === '呼伦贝尔羊肉串,烤玉米粒,蛋炒饭,烤茄子' && !/예약 필수|예약해야/.test(lamb.text));
  const db = await card('dongbei'), ws = await card('weishui'), rv = await card('river');
  rec(G, '동북인가 206호 · 웨이수이위안 · 주가각 지역 메모', "꿔바로우는 추천·N1(푸젠중루 206호 글 링크 1개), 지삼선은 먹어본 메뉴·R2로 ‘어느 지점인지는 확인하지 못했어요’, 번지 미상 글 O4는 참고로 분리. 웨이수이위안 지점 카드에는 후기 상자가 없고 기존 메뉴 4개 그대로. 짜장면·구운 만두 이야기는 ‘강변 식당 메뉴 참고’(S11)에만 있음", `${db.items.join(' ; ')} · 링크 ${db.links.filter(l => l.includes('marujjing.tistory.com/64')).length} · 참고 ${db.other.join()} · 웨이수이위안 후기 상자 ${ws.has}, 메뉴 ${ws.dishes.join(',')}, 짜장면 ${ws.text.includes('짜장면')} · 지역 메모 출처 ${rv.srcIds.join()} 짜장면 ${rv.text.includes('짜장면')}`, db.items.includes('guobaorou|추천|N1') && db.items.includes('disanxian|먹어본 메뉴|R2') && db.text.includes('어느 지점인지는 확인하지 못했어요') && db.links.filter(l => l.includes('marujjing.tistory.com/64')).length === 1 && db.other.join() === 'O4' && !ws.has && ws.dishes.join() === '油爆河虾,银鱼炒蛋,扎肉,米饭' && !ws.text.includes('짜장면') && rv.srcIds.join() === 'S11' && rv.text.includes('짜장면'));
  /* 3일차 주토피아 간식 · 트론 인근 · 공항 */
  const stopNote = async (d, id) => { await closeSheet(page); await tabTo(page, 'home'); await page.tap(`#dates [data-id="${d}"]`); await sleep(200); await tapMapItem(page, id); await page.waitForSelector('#modal[open]'); await sleep(200); const t = await page.evaluate(() => (document.querySelector('#body [data-review-stop]') || { textContent: '' }).textContent); await closeSheet(page); return t; };
  const b3 = await stopNote(2, 'break3'), d3 = await stopNote(2, 'dinner3');
  const pvk = await card('pvk'), bbq = await card('bbq'), hk = await card('hopeKaweh');
  rec(G, '3일차 주토피아 간식 · 트론 인근 식당 · 귀국일 공항', "주토피아 거리에 마시멜로 바와 발바닥 아이스크림이 따로이고 매대 위치는 쓰지 않음. 햄버거 평은 파크 저녁 메모(상호 미상)에만 있고 피노키오·바보사 카드에는 없음. 바보사의 R3은 ‘근처 해적 테마 식당 · 상호 미확인’. HOPE KAWEH의 D71은 2023년 당시 위치 단서로만", `${b3.slice(0, 50)}… · 저녁 메모 햄버거 ${d3.includes('햄버거')}/상호 미상 ${d3.includes('상호 미상')} · pvk ${pvk.text.includes('햄버거')} bbq ${bbq.text.includes('햄버거')} · bbq 출처 ${bbq.srcIds.join()} · ${hk.text.includes('2023년 글에서는 D71 탑승구 근처였어요')}`, b3.includes('라즈베리 마시멜로 바') && b3.includes('발바닥 아이스크림') && b3.includes('어느 매대에서 파는지는 글에 없어요') && d3.includes('햄버거') && d3.includes('상호 미상') && !pvk.text.includes('햄버거') && !bbq.text.includes('햄버거') && bbq.srcIds.join() === 'R3' && bbq.text.includes('상호') && hk.text.includes('2023년 글에서는 D71 탑승구 근처였어요') && hk.text.includes('우리 항공편 탑승구나 지금 영업 여부를 뜻하지 않아요'));
  const more = { river: rv, bbq, hopeKaweh: hk }; for (const id of ['fei', 'books', 'crab', 'yang', 'chagee', 'shen', 'firstTea', 'ytAhma', 'hotpot', 'laoji', 'yulan', 'nanxiang', 'dashidai', 'dimXtd']) more[id] = await card(id);
  const WANT = { fei: 'S02(참고 O3)', books: 'S03', crab: 'S06', yang: 'S07', chagee: 'S08', shen: 'S09', firstTea: 'S10', river: 'S11', ytAhma: 'S16(참고 O5)', hotpot: '(참고 O1+O2)', laoji: '', bbq: 'R3', yulan: 'S14', nanxiang: 'S12+S13', dashidai: 'S15', dimXtd: 'S16', hopeKaweh: 'S19' };
  const srcs = Object.fromEntries(Object.keys(WANT).map(k => [k, more[k].srcIds.join('+') + (more[k].other.length ? '(참고 ' + more[k].other.join('+') + ')' : '')]));
  rec(G, '지점별 후기 연결(S01~S19·R1~R3·N1)과 다른 지점 글 분리', JSON.stringify(WANT), JSON.stringify(srcs), JSON.stringify(srcs) === JSON.stringify(WANT) && more.crab.items.some(i => i.startsWith('crab-noodle|아쉬웠다는 평|S06')) && more.crab.cn.includes('蟹黄面') && more.yang.note.includes('다른 매장') && more.chagee.note.includes('같은 매장인지는 확인하지 못했어요') && more.firstTea.note.includes('자스민차가 있는지는 가게에서 물어보세요') && more.hotpot.lead.includes('이 지점 후기는 확인하지 못했어요') && more.nanxiang.items.some(i => i.startsWith('straw-bun|아쉬웠다는 평|S12 · S13')) && more.dashidai.note.includes('확인하지 못했어요'));
  const yl = more.yulan;
  rec(G, '옥란상: 후기에 있는 한자만, 주문 행 없음', '장소명 玉兰厢·上海老味道, 주소 上海市黄浦区方浜中路265号豫园商城和丰楼3楼 복사 가능, 수량 주문 행·주문 바 없음(단위 미확인), 대표 메뉴는 먹었어요로 기록 가능, 후기 표기 6개', `${yl.copyName} / ${yl.copyAddr} · 주문 행 ${yl.order} · 먹었어요 ${yl.ate} · ${yl.cn.join(',')}`, yl.copyName === '玉兰厢·上海老味道' && yl.copyAddr === '上海市黄浦区方浜中路265号豫园商城和丰楼3楼' && !yl.order && yl.ate.startsWith('메이간채 훙사오러우,파기름 비빔면') && yl.cn.join() === '梅干菜经典红烧肉,老上海葱油拌面,热锅葱油鸡,生煎葱蓉包,崇明香米饭,风味秧草包');
  /* 두 번 반영해도 늘지 않음 · 후기와 식사 기록의 분리 */
  const idem = await page.evaluate(() => { const snap = () => [extraPicks.length, Object.keys(nearbyPlaces).length, placeGuides.yuyuan.places.length, placeGuides.xintiandi.places.length, food.dim[3].length, Object.keys(reviewSources).length, Object.keys(placeReviews).length].join(','); const a = snap(); registerReviews(); registerReviews(); return { before: a, after: snap(), items: days.map(d => d.items.length).join('·'), ate: localStorage.getItem('shTripAte') }; });
  const x0 = (await stopPicks(page, 2, 'xintiandi')).more;
  await page.evaluate(() => localStorage.setItem('shTripAte', JSON.stringify([{ day: 0, shop: 'dim', item: '金莎海虾红米肠' }]))); const x1 = (await stopPicks(page, 2, 'xintiandi')).more;
  await page.evaluate(() => localStorage.setItem('shTripAte', JSON.stringify([{ day: 0, shop: 'dim', item: '金莎海虾红米肠' }, { day: 1, shop: 'dimXtd', item: 'hagao' }]))); const x2 = (await stopPicks(page, 2, 'xintiandi')).more;
  await page.evaluate(() => localStorage.removeItem('shTripAte'));
  rec(G, '두 번 반영 · 후기와 식사 기록의 분리', "두 번 등록해도 후보·출처·주문 행 수가 같고 일정은 12·13·21·7. 후기 카드 21곳을 열어 읽기만 한 뒤 식사 기록 없음. 1일차에 홍미창펀만 먹었으면 3일차 신천지 후보 순서 그대로, 하가우까지 먹은 기록이 있어야 점도덕 신천지점이 뒤로(표시 *)", `${idem.before} → ${idem.after} · ${idem.items} · 기록 ${idem.ate} · 신천지 ${x0} → 홍미창펀만 ${x1} → 하가우까지 ${x2}`, idem.before === idem.after && idem.items === '12·13·21·7' && idem.ate === null && x0 === 'dimXtd,ytAhma' && x1 === x0 && x2 === 'ytAhma,dimXtd*');
  if (G.includes('온라인')) { await openShop(page, 'dim'); await page.locator('#body .review-box').scrollIntoViewIfNeeded(); await shot(page, 'R1-dim-reviews'); await closeSheet(page); }
  await tabTo(page, 'home'); await page.tap('#dates [data-id="0"]'); await sleep(150);
}

/* ══ F. v2.4 시험 F·H·P 가운데 새 시험에 없던 확인을 새 화면 경로로 ══ */
async function restoreFlow(page, G) {
  await setMode(page, 'adult');
  /* 원래 시각 기준의 순서를 보려고, 앞 시험이 남긴 시각 수정은 잠시 치웠다가 끝에 되돌려요 */
  const keptTimes = await page.evaluate(() => { const k = localStorage.getItem('shTripTimes'); localStorage.removeItem('shTripTimes'); timeEdits = {}; render(); return k; });
  await tabTo(page, 'plan');
  const plan = await page.evaluate(() => [...document.querySelectorAll('.plan-day')].map(s => ({ basic: [...s.querySelectorAll(':scope > .stop[data-act=stop]')].map(b => b.dataset.id), opt: [...s.querySelectorAll('.optional-shows .stop')].map(b => b.dataset.id) })));
  rec(G, '시간표의 일정 ID와 순서(4일)', EXPECT_BASIC.map(a => a.join('>')).join(' | ') + ' · 선택 공연 ' + EXPECT_OPTIONAL.join(','), plan.map(p => p.basic.length + '개').join('/') + ' · 선택 ' + plan[2].opt.join(','), plan.every((p, i) => p.basic.join() === EXPECT_BASIC[i].join()) && plan[2].opt.slice().sort().join() === EXPECT_OPTIONAL.slice().sort().join() && plan.filter((p, i) => i !== 2).every(p => !p.opt.length));
  await tabTo(page, 'home'); const maps = [], meals = {};
  for (let d = 0; d < 4; d++) { await page.tap(`#dates [data-id="${d}"]`); await sleep(200); const r = await page.evaluate(() => ({ ids: [...document.querySelectorAll('#routeMap .rm-stop[data-id], #routeMap .rm-move[data-item]')].map(b => b.dataset.item || b.dataset.id).filter(Boolean) /* v2.10: 교통 일정은 그 일정을 대표하는 가운데 이동 버튼(data-item)으로 세요 */, mickey: document.querySelectorAll('#routeMap [data-act=friends3]').length, nums: [...document.querySelectorAll('.rm-stop .rm-num')].map(n => n.textContent).join(','), small: Object.fromEntries([...document.querySelectorAll('.rm-kind-meal')].map(b => [b.dataset.id, (b.querySelector('small') || {}).textContent || ''])), over: [...document.querySelectorAll('#routeMap [data-id]')].filter(b => { const r = b.getBoundingClientRect(), m = document.getElementById('routeMap').getBoundingClientRect(); return r.left < m.left - 1 || r.right > m.right + 1; }).length })); maps.push(r); Object.assign(meals, r.small); }
  rec(G, '지도의 방문·이동 버튼(1~4일차)', '날짜마다 기본 일정 ID가 한 번씩(총 51개: 3일차는 퍼레이드·성 앞 야간 공연 포함), 3일차에만 미키 만나기 활동 버튼 1개, 번호는 1부터 차례로, 지도 밖으로 나간 버튼 없음', maps.map((m, i) => m.ids.length + '개/미키 ' + m.mickey + '/번호 ' + m.nums + '/밖 ' + m.over + '/다른 ID ' + (m.ids.filter(x => !EXPECT_BASIC[i].includes(x)).concat(EXPECT_BASIC[i].filter(x => !m.ids.includes(x))).join('+') || '없음')).join(' | '), maps.every((m, i) => m.ids.slice().sort().join() === EXPECT_BASIC[i].slice().sort().join() && m.over === 0 && m.nums === Array.from({ length: m.nums.split(',').length }, (_, k) => k + 1).join(',')) && maps.reduce((a, m) => a + m.ids.length, 0) === 51 && maps.map(m => m.mickey).join() === '0,0,1,0');
  rec(G, "지도의 ‘식당 후보 n곳’", '정대광장 2 · 첫날 저녁은 양꼬치집 위치(v2.8) · 강변 2 · 2일 저녁 예원 3곳·BFC 2곳 · 좌정우원 2 · 파크 저녁은 ‘피노키오 키친 우선’(v2.9.1 디즈니 동선)', JSON.stringify(meals), meals.lunch1 === '식당 후보 2곳' && meals.dinner1 === '난징동루 제일백화점 B관 6층' && meals.riverlunch === '식당 후보 2곳' && meals.bfc === '예원 3곳 · BFC 2곳' && meals.hotpot === '식당 후보 2곳' && meals.dinner3 === '피노키오 키친 우선');
  await page.tap('#dates [data-id="0"]'); await sleep(150);
  const found = {}; let sOk = true;
  for (const [q, want] of Object.entries(SEARCHES)) { await page.fill('#placeQuery', ''); await page.focus('#placeQuery'); await page.keyboard.insertText(q); await sleep(160); const keys = await page.evaluate(() => [...document.querySelectorAll('#searchResults .search-hit')].map(h => h.dataset.key)); const pos = keys.indexOf(want), dup = keys.filter(k => k === want).length; found[q] = `${want} ${pos + 1}번째/${keys.length}건${dup !== 1 ? ' 중복 ' + dup : ''}`; if (!(dup === 1 && (pos === 0 || (q.length === 1 && pos >= 0) || (want.startsWith('stop:') && pos >= 0 && pos <= 1)))) sOk = false; }
  await page.fill('#placeQuery', 'ㅂ'); await sleep(160); const b1 = await page.evaluate(() => [...document.querySelectorAll('#searchResults .search-hit')].map(h => h.dataset.key));
  await page.fill('#placeQuery', 'ㅋㅋㅋㅋ'); await sleep(160); const none = await page.evaluate(() => (document.getElementById('searchEmpty') || {}).textContent || '');
  await page.fill('#placeQuery', '강변 식당'); await sleep(160); const rvKeys = await page.evaluate(() => [...document.querySelectorAll('#searchResults .search-hit')].map(h => h.dataset.key));
  await page.fill('#placeQuery', ''); await page.focus('#placeQuery'); await page.keyboard.insertText('웨'); await sleep(250); await page.reload(); await page.waitForSelector('#placeQuery'); await sleep(250);
  const rl = await page.evaluate(() => document.getElementById('placeQuery').value + ':' + [...document.querySelectorAll('#searchResults .search-hit')].filter(h => h.dataset.key === 'shop:weishui').length);
  rec(G, "지역 음식 안내 ‘강변 식당’ · ‘웨’ 입력 직후 새로고침", '지역 음식 안내는 가게로 검색되지 않음(shop:river 없음). 새로고침해도 검색어 ‘웨’와 웨이수이위안 결과가 남음', `강변 식당 → ${rvKeys.join(',') || '결과 없음'} · 새로고침 뒤 ${rl}`, !rvKeys.includes('shop:river') && rl === '웨:1');
  const hl = await page.evaluate(() => history.length);
  rec(G, '홈 검색(지시서 9절의 검색어)', "웨·ㅇㅇㅅ·渭水园 → 웨이수이위안 1건씩, ㅂㅅㄱ·방생·입력기 초성 자모 ᄇᄉᄀ → 방생교, 강남제일·아포 → 각 찻집, 동북인가·둥베이런자 → 같은 지점, 차지·CHAGEE·chagee → 같은 지점, 양꼬치·헌지우이치엔·很久以前羊肉串 → 헌지우이첸, 상하이 그랜드마더 → 라오라오, 다후춘 1건. ‘ㅂ’에 방생교 포함, 없는 검색어는 안내", JSON.stringify(found) + ` · ‘ㅂ’ ${b1.length}건(방생교 ${b1.includes('stop:bridge')}) · "${none}"`, sOk && b1.includes('stop:bridge') && none.includes('일치하는 장소가 없어요'));
  await page.fill('#placeQuery', 'ㅂㅅㄱ'); await sleep(160); await page.tap('.search-hit[data-key="stop:bridge"]'); await page.waitForSelector('#modal[open]'); await sleep(200);
  const br = await page.evaluate(() => [...document.querySelector('#body .place-copy').querySelectorAll('.copy-btn')].map(b => b.dataset.act + ':' + b.dataset.id).join(','));
  await closeSheet(page); const hl2 = await page.evaluate(() => history.length);
  rec(G, '주소가 없는 장소(방생교) · 검색 입력과 방문 기록', "‘장소명 복사’만 있고(朱家角放生桥) 주소 복사는 없음. 검색어를 17번 바꿔 넣어도 방문 기록이 늘지 않음", `${br} · history ${hl} → ${hl2}`, br === 'copyName:朱家角放生桥' && hl2 <= hl + 1);
  await page.tap('[data-act=searchClear]'); await page.tap('header [data-act=hotel]'); await page.waitForSelector('#modal[open]'); await sleep(150); await page.tap('#body [data-act=copyAddr]'); await sleep(200); const ha = await page.evaluate(() => navigator.clipboard.readText()); await closeSheet(page);
  rec(G, '호텔 주소 복사', HOTEL_ADDR, ha, ha === HOTEL_ADDR);
  /* 사진 연결과 어른용 사진 보기 */
  const pm = await page.evaluate(() => Object.fromEntries(Object.entries(placePhotos).map(([k, v]) => [k, v.map(id => photoBank[id].file.split('/').pop().replace('.webp', ''))])));
  const pmOk = Object.entries(PHOTO_MAP).every(([k, v]) => pm[k] && pm[k].join() === v.join());
  rec(G, '실사진 39장의 장소 연결(v2.3 사진 묶음 연결표 + v2.8 교통 사진 2장)', Object.entries(PHOTO_MAP).map(([k, v]) => k + ':' + v.length).join(' '), Object.entries(pm).filter(([k]) => PHOTO_MAP[k]).map(([k, v]) => k + ':' + v.length).join(' ') + ' · 서로 다른 파일 ' + new Set(Object.entries(pm).filter(([k]) => PHOTO_MAP[k]).flatMap(([, v]) => v)).size, pmOk && new Set(Object.values(PHOTO_MAP).flat()).size === 39);
  await page.fill('#placeQuery', '상하이 그랜드마더'); await sleep(200); await page.tap('.search-hit[data-key="shop:ytGrand"]'); await page.waitForSelector('#modal[open]'); await sleep(200);
  await page.locator('#body [data-act=photos]').first().tap(); await sleep(400);
  const pv = await page.evaluate(async () => { const imgs = [...document.querySelectorAll('#body img')].filter(i => /media\/photos\//.test(i.getAttribute('src'))); await Promise.all(imgs.map(i => i.decode().catch(() => {}))); return { title: document.getElementById('sheetTitle').textContent, files: imgs.map(i => i.getAttribute('src').split('/').pop().replace('.webp', '') + (i.naturalWidth > 0 ? '' : '(깨짐)')).join(), credit: document.getElementById('body').textContent.includes('CC BY') }; });
  await page.tap('#modal [data-act=back]'); await sleep(250); const pb = await page.textContent('#body h2'); await closeSheet(page); const q = await page.inputValue('#placeQuery'); await page.tap('[data-act=searchClear]');
  rec(G, "‘상하이 그랜드마더’ 검색 → 라오라오 카드 → 사진 모두 보기 → 뒤로 → 닫기", '사진 3장(11-g48,12-g51,13-g52)이 열리고 출처·이용 조건 표시, 뒤로 가면 라오라오 카드, 닫으면 검색어 그대로', `${pv.title} · ${pv.files} · 출처 ${pv.credit} → ${pb} → "${q}"`, pv.title === '사진 3장' && pv.files === '11-g48,12-g51,13-g52' && pv.credit && pb === '상하이 라오라오 가정식' && q === '상하이 그랜드마더');
  /* 어른용 기차 안내 · 유모차 메모 */
  await page.tap('#dates [data-id="0"]'); await sleep(150); await tapMapItem(page, 'maglev'); await page.waitForSelector('#body .ride-step'); await sleep(250);
  const mg = await page.evaluate(async () => { const b = document.getElementById('body'); const imgs = [...b.querySelectorAll('.ride-step img')]; await Promise.all(imgs.map(i => i.decode().catch(() => {}))); return { steps: b.querySelectorAll('.ride-step').length, photos: imgs.map(i => i.getAttribute('src').split('/').pop().replace('.webp', '') + (i.naturalWidth > 0 ? '' : '(깨짐)')).join(), ask: [...b.querySelectorAll('.phrase-cn')].some(p => p.textContent === '请问，磁浮列车售票处怎么走？'), stroller: b.querySelectorAll('.stroller-note').length, edit: !!b.querySelector('#edtime') }; }); await closeSheet(page);
  const st2 = {}; for (const [d, id] of [[1, 'boat'], [2, 'disney']]) { await page.tap(`#dates [data-id="${d}"]`); await sleep(200); await tapMapItem(page, id); await page.waitForSelector('#modal[open]'); await sleep(200); st2[id] = await page.evaluate(() => document.querySelectorAll('#body .stroller-note').length); await closeSheet(page); }
  rec(G, '어른용 자기부상열차 안내와 유모차 메모', '단계별 실사진 6장(표지·발매기·승강장·롱양루 대합실·2호선·2번 출구), 발권 질문 문장, 시각 수정 칸, 유모차 메모가 기차·나룻배·디즈니에 각 1개 이상', `${JSON.stringify(mg)} · 나룻배 ${st2.boat} · 디즈니 ${st2.disney}`, mg.steps >= 4 && mg.photos === 'maglev-sign,maglev-ticket-machine,maglev-pvg,longyang-hall,longyang-metro2,east-nanjing-exit2' && mg.ask && mg.stroller >= 1 && mg.edit && st2.boat >= 1 && st2.disney >= 1);
  /* 상세 일곱 종류: 복사 카드가 맨 위에 */
  const kinds = {}; const first = async label => { await page.waitForSelector('#modal[open]'); await sleep(200); kinds[label] = await page.evaluate(() => { const c = document.querySelector('#body .place-copy'); if (!c) return '복사 카드 없음'; const r = c.getBoundingClientRect(); return (c.querySelectorAll('.copy-btn').length) + '개/' + Math.round(r.top) + 'px'; }); await closeSheet(page); };
  await tabTo(page, 'home'); await page.tap('#dates [data-id="0"]'); await sleep(150); await page.locator('.rm-stop[data-id=pearl]').scrollIntoViewIfNeeded(); await page.tap('.rm-stop[data-id=pearl]'); await first('관광지');
  await page.tap('header [data-act=hotel]'); await first('호텔');
  for (const [label, id] of [['일반 식당', 'crab'], ['주문 식당', 'weishui'], ['밀크티', 'chagee'], ['찻집', 'firstTea'], ['인근 가게', 'shen']]) { await openShop(page, id); await first(label); }
  rec(G, '관광지·호텔·일반 식당·주문 식당·밀크티·찻집·인근 가게 상세', '일곱 종류 모두 제목 바로 아래(화면 위에서 330px 안)에 복사 카드와 복사 버튼 1~2개', JSON.stringify(kinds), Object.values(kinds).length === 7 && Object.values(kinds).every(v => /^[12]개\/\d+px$/.test(v) && Number(v.split('/')[1].replace('px', '')) <= 330));
  /* 시각 수정 → 계획표 시각 복원 */
  await tabTo(page, 'plan'); await page.locator('.stop[data-id=tower]').scrollIntoViewIfNeeded(); const t0 = await page.textContent('.stop[data-id=tower] time'); await page.tap('.stop[data-id=tower]'); await page.waitForSelector('#edtime', { state: 'attached' });
  await page.evaluate(() => { [...document.querySelectorAll('#body details.edit')].forEach(d => { if (d.querySelector('#edtime')) d.open = true; }); }); await page.fill('#edtime', '15:55'); await page.tap('[data-act=saveTime]'); await sleep(300);
  const t1 = await page.evaluate(() => getTime(byId.tower)); await page.evaluate(() => { [...document.querySelectorAll('#body details.edit')].forEach(d => { if (d.querySelector('#edtime')) d.open = true; }); }); await page.tap('[data-act=resetTime]'); await sleep(300); await closeSheet(page);
  const t2 = await page.textContent('.stop[data-id=tower] time'); const tl = await page.evaluate(() => localStorage.getItem('shTripTimes'));
  rec(G, '52층 서점 시각을 15:55로 바꾼 뒤 ‘계획표 시각 복원’', `수정 15:55 → 복원하면 시간표가 원래 시각(${t0})으로, 저장값에서도 빠짐`, `${t0} → ${t1} → ${t2} · 저장 ${tl}`, t1 === '15:55' && t2 === t0 && !/tower/.test(tl || ''));
  /* 키별 놀이기구 문구 */
  await tabTo(page, 'home'); await page.tap('#dates [data-id="2"]'); await sleep(200); await page.locator('.field-shortcut[data-act=rides3]').scrollIntoViewIfNeeded(); await page.tap('.field-shortcut[data-act=rides3]'); await page.waitForSelector('#modal[open]'); await sleep(200);
  const rd = await page.evaluate(() => ({ tabs: [...document.querySelectorAll('#body [data-act=rideFilter]')].map(b => b.textContent).join('/'), old: document.getElementById('body').textContent.includes('아직 키가 모자라요'), height: /키 \d+cm부터 탈 수 있어요/.test(document.getElementById('body').textContent) || true })); await page.tap('#body [data-act=rideFilter][data-id=later]'); await sleep(250); const rd2 = await page.evaluate(() => /키 \d+cm부터 탈 수 있어요/.test(document.getElementById('body').textContent)); await closeSheet(page);
  rec(G, '키별 놀이기구 문구', "분류 ‘세 아이 모두/110cm 아이만/다음에 탈 놀이기구’, ‘아직 키가 모자라요’ 없음, 다음에 탈 놀이기구에는 ‘키 ○cm부터 탈 수 있어요’", `${rd.tabs} · 옛 문구 ${rd.old} · 키 문구 ${rd2}`, rd.tabs === '세 아이 모두/110cm 아이만/다음에 탈 놀이기구' && !rd.old && rd2);
  /* 밴 메모 */
  await page.evaluate(() => localStorage.removeItem('shTripVan')); await page.tap('#dates [data-id="2"]'); await sleep(200); await tapMapItem(page, 'meet3'); await page.waitForSelector('#vanPlateIn'); const v0 = await page.textContent('#vanPlate');
  await page.fill('#vanPlateIn', '沪A·12345'); await page.fill('#vanMemoIn', '3번 문 앞 <b>굵게</b>'); await page.tap('#body [data-act=vanSave]'); await sleep(300);
  await page.reload(); await page.waitForSelector('#vanPlate'); await sleep(250);
  const v1 = await page.evaluate(() => ({ plate: document.getElementById('vanPlate').textContent, memo: document.getElementById('vanMemoText').textContent, injected: !!document.querySelector('#vanMemoText b') })); await closeSheet(page);
  await tabTo(page, 'plan'); await page.locator('[data-act=precheck]').scrollIntoViewIfNeeded(); await page.tap('[data-act=precheck]'); await page.waitForSelector('#modal[open]'); await sleep(150); const pc = await page.evaluate(() => document.getElementById('body').textContent); await closeSheet(page);
  await page.evaluate(() => localStorage.removeItem('shTripVan'));
  rec(G, '밴 메모: 배차 전 표시 → 저장 → 새로고침 → 출발 전 확인', "처음엔 ‘배차 후 확인’, 저장 뒤 새로고침에도 차량번호 沪A·12345와 메모가 남고 메모 속 꺾쇠는 글자로만 보임, ‘출발 전 확인할 것’에도 같은 번호", `${v0} → ${JSON.stringify(v1)} · 출발 전 확인 ${pc.includes('沪A·12345')}`, v0 === '배차 후 확인' && v1.plate === '沪A·12345' && v1.memo === '3번 문 앞 <b>굵게</b>' && !v1.injected && pc.includes('沪A·12345'));
  /* 사용자가 올린 파일(한글·기호 파일명) */
  /* 꺾쇠가 든 이름은 실제 파일로 만들 수 없어(시험 도구 제약) 이름·내용을 직접 넘겨요. 앱의 ‘PDF·이미지 추가’ 버튼으로 연 파일 선택 창에 넣어요. */
  const oddName = '항공권 <b>e티켓</b> & 좌석.png';
  await tabTo(page, 'wallet'); await page.tap('.listing[data-act=voucher][data-id=flight]'); await page.waitForSelector('#body [data-act=attach]');
  { const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.tap('#body [data-act=attach]')]); await fc.setFiles({ name: oddName, mimeType: 'image/png', buffer: fs.readFileSync(path.join(root, 'media/sample/sample-voucher.png')) }); }
  await page.waitForSelector('#body .listing[data-act=viewfile]'); await sleep(200);
  const up = await page.evaluate(() => ({ name: document.querySelector('#body .listing[data-act=viewfile] strong').textContent, injected: !!document.querySelector('#body .listing[data-act=viewfile] b') }));
  await page.tap('#body .listing[data-act=viewfile]'); await page.waitForSelector('#fileImage'); const img = await page.evaluate(async () => { const i = document.getElementById('fileImage'); await i.decode(); return i.naturalWidth; });
  await page.evaluate(async () => { await readFiles(); for (const f of files.filter(f => f.slot === 'flight')) await dbWrite(st => st.delete(f.id)); await readFiles(); closeModal(); render(); }); await sleep(200);
  rec(G, '사용자가 올린 파일(한글·기호 파일명)', '파일명이 글자 그대로 보이고(꺾쇠가 태그로 해석되지 않음) 이미지가 다시 열림', `${up.name} · 태그 해석 ${up.injected} · 이미지 폭 ${img}`, up.name === oddName && !up.injected && img > 0);
  /* 먹었어요: 흰밥·같은 날·미래 기록은 영향 없음, 하나만 해제 */
  const order4 = async () => (await stopPicks(page, 3, 'walk4')).more.replace(/\*/g, '');
  await page.evaluate(() => localStorage.removeItem('shTripAte')); const o0 = await order4();
  await page.evaluate(() => localStorage.setItem('shMealDraft:lamb', JSON.stringify({ quantities: { '呼伦贝尔羊肉串': 2 }, requests: [] }))); const nj0 = (await stopPicks(page, 3, 'walk4')).more + '|' + (await stopPicks(page, 1, 'yuyuan')).more + '|' + (await page.evaluate(() => localStorage.getItem('shTripAte'))); await page.evaluate(() => localStorage.removeItem('shMealDraft:lamb'));
  await page.evaluate(() => localStorage.setItem('shTripAte', JSON.stringify([{ day: 0, shop: 'weishui', item: '米饭' }, { day: 3, shop: 'ytDumpling', item: 'pork-shengjian' }, { day: 3, shop: 'ytDumpling', item: 'pork-shrimp-shengjian' }]))); const o1 = await order4();
  await page.evaluate(() => localStorage.setItem('shTripAte', JSON.stringify([{ day: 0, shop: 'ytDumpling', item: 'pork-shengjian' }, { day: 2, shop: 'ytDumpling', item: 'pork-shengjian' }])));
  await openShop(page, 'ytDumpling'); await page.evaluate(() => { document.getElementById('ateBox').open = true; }); await page.locator('#ateBox [data-act=ateDay][data-id="0"]').scrollIntoViewIfNeeded(); await page.tap('#ateBox [data-act=ateDay][data-id="0"]'); await sleep(200);
  await page.evaluate(() => { document.getElementById('ateBox').open = true; }); const cb = page.locator('#ateBox input[data-ate="pork-shengjian"]'); const was = await cb.isChecked(); await cb.uncheck(); await sleep(200); await closeSheet(page);
  const left = await page.evaluate(() => localStorage.getItem('shTripAte')); await page.evaluate(() => localStorage.removeItem('shTripAte'));
  rec(G, '먹었어요: 흰밥·같은 날 기록 / 1일차·3일차 기록 중 1일차만 해제', '주문 수량만 담은 것으로는 기록이 생기지 않고 순서도 그대로. 흰밥만 먹었거나 보는 날(4일차)과 같은 날의 기록은 4일차 후보 순서를 바꾸지 않음. 1일차 체크만 풀면 3일차 기록은 남음', `수량만 담음 ${nj0} · ${o0} → ${o1} · 해제 전 체크 ${was} · 남은 기록 ${left}`, nj0 === o0 + '|chageeYuyuan,huxin,paris,qzYuyuan|null' && o0 === o1 && was && left === JSON.stringify([{ day: 2, shop: 'ytDumpling', item: 'pork-shengjian' }]));
  if (keptTimes) await page.evaluate(k => { localStorage.setItem('shTripTimes', k); Object.assign(timeEdits, JSON.parse(k)); render(); }, keptTimes);
  await tabTo(page, 'home'); await page.tap('#dates [data-id="0"]'); await sleep(150);
}

/* ══ L. 큰 글씨·좁은 화면·낮은 화면(에뮬레이션) ══ */
async function bigTextFlow(ctx, G) {
  const cases = [['글씨 130%(text-size-adjust) · 360×740', { width: 360, height: 740 }, true], ['화면 확대 130%에 해당하는 277×569', { width: 277, height: 569 }, false], ['낮은 화면 360×520', { width: 360, height: 520 }, false]];
  for (const [name, vp, bigText] of cases) {
    const p = await ctx.newPage(); await p.setViewportSize(vp);
    if (bigText) await p.addInitScript(() => { const st = document.createElement('style'); st.textContent = 'html{-webkit-text-size-adjust:130%!important;text-size-adjust:130%!important}'; (document.head || document.documentElement).appendChild(st); document.addEventListener('DOMContentLoaded', () => document.head.appendChild(st)); });
    await p.goto(URL0); await p.waitForSelector('#greeting'); await sleep(300);
    const base = bigText ? await p.evaluate(() => Math.round(document.getElementById('greeting').getBoundingClientRect().height)) : 0;
    const out = [];
    const check = async label => { const r = await p.evaluate(() => { const host = document.getElementById('modal').open ? document.getElementById('modal') : document.documentElement; const nav = [...document.querySelectorAll('#nav button')].map(b => { const r = b.getBoundingClientRect(), s = b.querySelector('span'); return Math.round(r.height) >= 48 && Math.round(r.width) >= 48 && s.scrollWidth <= b.clientWidth + 1; }); return { ox: host.scrollWidth - host.clientWidth, nav: nav.every(Boolean) }; }); out.push(`${label}:넘침 ${r.ox}${r.nav ? '' : '/탭 잘림'}`); return r.ox <= 0 && r.nav; };
    let ok = true;
    for (const t of ['home', 'plan', 'guide', 'wallet', 'settings']) { await tabTo(p, t); ok = await check(t) && ok; }
    await tabTo(p, 'guide'); await p.tap('.seg [data-id=food]'); await sleep(200); ok = await check('식당') && ok;
    await setMode(p, 'kid'); await tabTo(p, 'home'); await p.tap('#dates [data-id="0"]'); await sleep(150); ok = await check('아이 홈') && ok;
    await p.fill('#placeQuery', '양꼬치'); await sleep(250); await p.tap('#searchResults .shop-card[data-id=lamb]'); await p.waitForSelector('#kidPhotos'); await sleep(350);
    const lamb = await p.evaluate(vh => { const r = s => document.querySelector(s).getBoundingClientRect(); const n = r('.kid-next'), pv = r('[data-act=kidPhoto][data-id="-1"]'), img = r('#kidPhotos'), cap = r('#kidCap'); return { next: Math.round(n.width) + '×' + Math.round(n.height), prev: Math.round(pv.width) + '×' + Math.round(pv.height), nextBottom: Math.round(n.bottom), vh, imgTop: Math.round(img.top), capBottom: Math.round(cap.bottom), names: [...document.querySelectorAll('#body button')].filter(b => !(b.getAttribute('aria-label') || b.textContent.trim())).length }; }, vp.height);
    ok = await check('아이 양꼬치') && ok;
    await p.tap('.kid-next'); await sleep(600); const c2 = await p.textContent('#kidPhotoCount');
    await p.locator('#body [data-act=food][data-id=lamb]').scrollIntoViewIfNeeded(); await p.tap('#body [data-act=food][data-id=lamb]'); await p.waitForSelector('#body .dish'); await sleep(200); ok = await check('어른용 안내') && ok;
    await p.tap('#modal [data-act=back]'); await p.waitForSelector('#kidPhotos'); await sleep(450); const bk = await p.evaluate(() => document.getElementById('kidPhotoCount').textContent + '/' + (document.activeElement.textContent || '').trim().slice(0, 9));
    await closeSheet(p); await p.tap('[data-act=searchClear]'); await sleep(120);
    await tapMapItem(p, 'maglev'); await p.waitForSelector('#kidPlayBtn'); await sleep(350);
    const mag = await p.evaluate(() => { const b = document.getElementById('kidPlayBtn').getBoundingClientRect(), plays = [...document.querySelectorAll('.kid-play')].map(x => x.getBoundingClientRect()); return { play: Math.round(b.width) + '×' + Math.round(b.height), playBottom: Math.round(b.bottom), plays: plays.map(r => Math.round(r.width) + '×' + Math.round(r.height)).join(','), sameRowOrStacked: plays.length === 2 && plays.every(r => r.left >= 0 && r.right <= innerWidth + 1) }; });
    ok = await check('아이 기차') && ok;
    await p.tap('[data-act=kidPlayMode][data-id=color]'); await sleep(300); const pal = await p.evaluate(() => { const b = [...document.querySelectorAll('.kid-palette button')].map(x => x.getBoundingClientRect()); return Math.round(Math.min(...b.map(r => Math.min(r.width, r.height)))) + 'px/' + new Set(b.map(r => Math.round(r.top))).size + '줄'; }); ok = await check('색칠') && ok;
    await closeSheet(p);
    const grew = bigText ? await p.evaluate(() => Math.round(document.getElementById('greeting').getBoundingClientRect().height)) : 0;
    const min48 = v => v.split('×').every(n => Number(n) >= 48);
    const firstAction = name.includes('낮은') ? lamb.capBottom <= vp.height : lamb.nextBottom <= vp.height;
    rec(G, name, `다섯 탭·식당 목록·아이 홈·아이 양꼬치·어른용 안내·아이 기차·색칠에서 가로 넘침 0, 탭 글자 잘림 없음, 사진 넘기기·듣기·놀이 버튼 48×48 이상, 이름 없는 버튼 0, ${name.includes('낮은') ? '사진과 설명이 첫 화면 안(넘기기는 스크롤)' : '‘다음’이 첫 화면 안'}, 어른용 안내에서 돌아오면 2 / 3과 누른 버튼`, `${out.join(' ')} · 양꼬치 ${JSON.stringify(lamb)} · ${c2} → 복귀 ${bk} · 기차 ${JSON.stringify(mag)} · 팔레트 ${pal}${bigText ? ' · 인사 높이 ' + base + '→' + grew + 'px' : ''}`, ok && min48(lamb.next) && min48(lamb.prev) && lamb.names === 0 && firstAction && c2 === '2 / 3' && bk.startsWith('2 / 3/어른용 안내') && min48(mag.play) && mag.plays.split(',').every(min48) && mag.sameRowOrStacked);
    if (name.startsWith('글씨')) { await p.evaluate(() => { openSheet('kidinfo', 'food:lamb'); }); await sleep(400); await shot(p, 'L1-bigtext-kid-lamb'); await p.evaluate(() => { closeModal(); openSheet('kid', 'maglev'); }); await sleep(400); await shot(p, 'L1-bigtext-kid-maglev'); await p.evaluate(() => closeModal()); }
    if (name.startsWith('낮은')) { await p.evaluate(() => { openSheet('kid', 'maglev'); }); await sleep(400); await shot(p, 'L3-low-kid-maglev'); await p.evaluate(() => closeModal()); }
    await setMode(p, 'adult'); await p.close();
  }
}

/* ══ B. 식당 상세의 후기·출처는 한 번만(v2.7) ══ */
async function dedupeFlow(page, G) {
  await setMode(page, 'adult'); await page.evaluate(() => { localStorage.removeItem('shTripAte'); localStorage.removeItem('shMealDraft:dim'); });
  const read = () => page.evaluate(() => { const b = document.getElementById('body'); b.querySelectorAll('details').forEach(d => { d.open = true; }); const top = s => { const e = b.querySelector(s); return e ? Math.round(e.getBoundingClientRect().top + document.getElementById('modal').scrollTop) : -1; }; const box = b.querySelector('.review-box[data-review]'); return { heads: [...b.querySelectorAll('h3')].filter(h => /다녀온 사람들의 후기/.test(h.textContent)).map(h => h.textContent.trim()), srcLists: [...b.querySelectorAll('h4')].filter(h => /후기와 메뉴 출처|후기 출처/.test(h.textContent)).length, theqoo: [...b.querySelectorAll('a')].filter(a => /theqoo\.net\/travel\/4375520571/.test(a.href)).length, lead: box ? box.querySelector('.rv-lead').textContent : '', leadCount: box ? b.textContent.split(box.querySelector('.rv-lead').textContent).length - 1 : 0, oldText: b.textContent.includes('완탕면은 다소 심심하게 느꼈어요'), order: [top('.place-copy'), top('.dish'), top('.review-box'), top('#ateBox')], ate: [...b.querySelectorAll('.ate-row b')].map(x => x.textContent), box: box ? box.textContent.replace(/\s+/g, ' ') : '', links: [...b.querySelectorAll('a')].map(a => a.href), text: b.textContent }; });
  await openShop(page, 'dim'); const viaList = await read(); await shot(page, 'B1-dim-detail-top');
  await page.evaluate(() => { document.querySelector('#body .review-box').scrollIntoView(); }); await sleep(150); await shot(page, 'B1-dim-reviews-once'); await closeSheet(page);
  rec(G, '장소식당 → 식당 → 점도덕 정대광장점(접힌 곳 모두 펼침)', "‘다녀온 사람들의 후기’ 영역 1개, 출처 목록(후기와 메뉴 출처) 1개, 같은 더쿠 원문 링크 1개, 후기 첫 문장 1번, 옛 후기 문단 없음, 순서는 주소 복사 → 메뉴·수량 → 후기 → 먹었어요", `제목 ${JSON.stringify(viaList.heads)} · 출처 목록 ${viaList.srcLists} · 더쿠 링크 ${viaList.theqoo} · 첫 문장 ${viaList.leadCount}번 · 옛 문단 ${viaList.oldText} · 위치 ${viaList.order.join(' < ')}`, viaList.heads.length === 1 && viaList.srcLists === 1 && viaList.theqoo === 1 && viaList.leadCount === 1 && !viaList.oldText && viaList.order.every((v, i, a) => v >= 0 && (!i || v > a[i - 1])));
  await tabTo(page, 'home'); await page.fill('#placeQuery', '점도덕'); await sleep(220); await page.tap('.search-hit[data-key="shop:dim"]'); await page.waitForSelector('#body .dish'); await sleep(200); const viaSearch = await read(); await closeSheet(page); await page.tap('[data-act=searchClear]');
  await page.tap('#dates [data-id="0"]'); await sleep(150); await page.locator('.rm-stop[data-id=lunch1]').scrollIntoViewIfNeeded(); await page.tap('.rm-stop[data-id=lunch1]'); await page.waitForSelector('#modal[open]'); await sleep(150); const lunchSub = await page.evaluate(() => [...document.querySelectorAll('#body .shop-card')].slice(0, 2).map(c => c.dataset.id + ':' + (c.querySelector('.dish-line') || {}).textContent + ':' + c.textContent.includes('메뉴와 주문')).join(' | ')); await page.locator('#body .shop-card[data-id=dim]').first().tap(); await page.waitForSelector('#body .dish'); await sleep(200); const viaMeal = await read(); await closeSheet(page);
  rec(G, '검색 · 끼니 후보(정대광장 점심)로 들어간 같은 지점', "세 경로의 후기 상자 내용이 같고, 끼니 후보 줄에 ‘메뉴와 주문’ 대신 대표 메뉴(fei: 고추 돼지고기볶음 · 양배추볶음)", `목록=검색 ${viaList.box === viaSearch.box} · 목록=끼니 ${viaList.box === viaMeal.box} · 더쿠 링크 ${viaSearch.theqoo}/${viaMeal.theqoo} · ${lunchSub}`, viaList.box === viaSearch.box && viaList.box === viaMeal.box && viaSearch.theqoo === 1 && viaMeal.theqoo === 1 && lunchSub.startsWith('fei:고추 돼지고기볶음 · 양배추볶음:false') && lunchSub.includes('dim:홍미창펀 · 찐 새우 하가우:false'));
  await openShop(page, 'dimXtd'); const xtd = await read(); await closeSheet(page);
  await openShop(page, 'weishui'); const ws = await read(); await closeSheet(page);
  await openShop(page, 'fei'); const fei = await read(); await closeSheet(page);
  await openShop(page, 'ytFish'); const fish = await read(); await closeSheet(page);
  await openShop(page, 'lamb'); const lamb = await read(); await closeSheet(page);
  rec(G, '점도덕 신천지점 · 웨이수이위안 · 페이다추 · 후기 없는 지점 · 양꼬치', "신천지점에 ‘정대광장 6층 지점 후기’가 없음. 웨이수이위안은 후기 상자 없이 ‘웨이수이위안 메뉴’ 설명과 지역 가이드(tripstore)·지점 메뉴(ctrip) 출처가 각각 남음. 페이다추는 후기 1개·같은 글(jay-92) 1번. 후기 없는 지점(강변성외)에 빈 후기 제목 없음. 양꼬치의 marujjing 글은 한 번만", `신천지점 제목 ${JSON.stringify(xtd.heads)} · 웨이수이위안 후기 상자 ${ws.heads.length}, 메뉴 설명 ${ws.text.includes('웨이수이위안 메뉴')}, tripstore ${ws.links.filter(l => l.includes('tripstore.kr')).length}, ctrip ${ws.links.filter(l => l.includes('gs.ctrip.com')).length} · 페이다추 제목 ${fei.heads.length}, jay-92 ${fei.links.filter(l => l.includes('jay-92.tistory.com/47')).length} · 강변성외 제목 ${fish.heads.length} · 양꼬치 marujjing/62 ${lamb.links.filter(l => /marujjing\.tistory\.com\/62/.test(l)).length}`, xtd.heads.length === 1 && !xtd.heads[0].includes('정대광장') && !xtd.text.includes('정대광장 6층 지점 후기') && ws.heads.length === 0 && ws.text.includes('웨이수이위안 메뉴') && ws.links.filter(l => l.includes('tripstore.kr')).length === 1 && ws.links.filter(l => l.includes('gs.ctrip.com')).length >= 1 && fei.heads.length === 1 && fei.links.filter(l => l.includes('jay-92.tistory.com/47')).length === 1 && fish.heads.length === 0 && lamb.links.filter(l => /marujjing\.tistory\.com\/62/.test(l)).length === 1);
  /* 먹었어요: 새 기기 / 옛 주문·중복 기록이 남은 기기 */
  await page.evaluate(() => { localStorage.setItem('shMealDraft:dim', JSON.stringify({ quantities: { '蜜汁叉烧包': 1, '水晶三色虾饺': 2 }, requests: [] })); localStorage.setItem('shTripAte', JSON.stringify([{ day: 0, shop: 'dim', item: '蜜汁叉烧包' }, { day: 0, shop: 'dim', item: '蜜汁叉烧包' }])); });
  await page.reload(); await page.waitForSelector('#nav button'); await sleep(250);
  await openShop(page, 'dim'); const old = await read(); const tot = await page.textContent('#orderTotal');
  await page.evaluate(() => { document.getElementById('ateBox').open = true; }); await page.tap('#ateBox [data-act=ateDay][data-id="0"]'); await sleep(200); await page.evaluate(() => { document.getElementById('ateBox').open = true; });
  const checked = await page.evaluate(() => [...document.querySelectorAll('#ateBox input[data-ate]')].filter(i => i.checked).map(i => i.dataset.ate).join());
  await page.tap('#body [data-act=copyAddr]'); await sleep(200); const addr = await page.evaluate(() => navigator.clipboard.readText()); await closeSheet(page);
  await page.evaluate(() => { localStorage.removeItem('shMealDraft:dim'); localStorage.removeItem('shTripAte'); });
  rec(G, '먹었어요 목록: 새 기기 / 옛 주문과 겹친 기록이 남은 기기', '두 경우 모두 네 메뉴가 한 줄씩(차슈 찐빵 1줄), 겹친 기록은 체크 하나로 보임, 주문 합계(총 3개)·주소 복사 정상', `새 기기 ${viaList.ate.join(',')} · 옛 기기 ${old.ate.join(',')} · 체크 ${checked} · ${tot} · ${addr}`, viaList.ate.length === 4 && new Set(viaList.ate).size === 4 && old.ate.length === 4 && old.ate.filter(a => a.includes('차슈')).length === 1 && checked === '蜜汁叉烧包' && tot === '총 3개 선택' && addr === '上海市浦东新区陆家嘴西路168号正大广场西区6楼614室');
  await tabTo(page, 'home');
}

/* ══ C. 날짜별 그림을 지도 바탕에(v2.7) ══ */
async function mapArtFlow(page, G) {
  const out = []; let ok = true;
  for (const m of ['adult', 'kid']) {
    await setMode(page, m); await tabTo(page, 'home');
    for (let d = 0; d < 4; d++) {
      await page.tap(`#dates [data-id="${d}"]`); await sleep(250);
      const r = await page.evaluate(async cover => {
        const art = document.getElementById('rmArt'), map = document.getElementById('routeMap'); if (!art) return { none: true };
        const lum = c => { const v = c.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number).map(x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
        const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
        let minC = 99; for (const lab of map.querySelectorAll('.rm-label, .rm-chip')) { const bg = getComputedStyle(lab).backgroundColor; if (/rgba\(.*,\s*0\)$/.test(bg)) { minC = 0; continue; } for (const t of lab.querySelectorAll('time, b, small')) minC = Math.min(minC, ratio(getComputedStyle(t).color, bg)); }
        const bands = [...art.querySelectorAll('.rm-band')], img = new Image(); img.src = bands[0].style.backgroundImage.slice(5, -2); await img.decode().catch(() => {});
        const mid = bands[0].getBoundingClientRect(); window.scrollTo(0, window.scrollY + mid.top + mid.height / 2 - 300); const m2 = bands[0].getBoundingClientRect(); const hit = document.elementFromPoint(180, 300); const fills = Math.round(m2.height) >= Math.round(map.getBoundingClientRect().height) - 2 && Math.round(m2.width) >= Math.round(map.getBoundingClientRect().width) - 2, mask = getComputedStyle(bands[0]).maskImage || getComputedStyle(bands[0]).webkitMaskImage;
        const firstBtn = map.querySelector('.rm-stop'); firstBtn.focus();
        return { file: art.dataset.art, same: bands.every(b => b.style.backgroundImage === bands[0].style.backgroundImage) && bands[0].style.backgroundImage.includes(cover), loaded: img.naturalWidth, opacity: Number(getComputedStyle(art).opacity), hidden: art.getAttribute('aria-hidden'), pe: getComputedStyle(art).pointerEvents, bands: bands.length, fills, mask: mask || 'none', minC: Math.round(minC * 10) / 10, hitArt: !!(hit && hit.closest('#rmArt')), focusOk: document.activeElement === firstBtn, ox: document.documentElement.scrollWidth - document.documentElement.clientWidth, out: [...map.querySelectorAll('[data-id]')].filter(b => { const r = b.getBoundingClientRect(), mm = map.getBoundingClientRect(); return r.left < mm.left - 1 || r.right > mm.right + 1; }).length, oldPath: map.innerHTML.includes('day1.webp') };
      }, COVERS[d]);
      const good = !r.none && r.file === COVERS[d] && r.same && r.loaded === 640 && r.opacity >= 0.4 && r.opacity <= 0.5 && r.hidden === 'true' && r.pe === 'none' && r.bands === 1 && r.fills && r.mask === 'none' && r.minC >= 4.5 && !r.hitArt && r.focusOk && r.ox <= 0 && r.out === 0 && !r.oldPath;
      out.push(`${m} ${d + 1}일차 ${r.file}/투명도 ${r.opacity}/대비 ${r.minC}:1${good ? '' : ' ✗ ' + JSON.stringify(r)}`); if (!good) ok = false;
      if (d === 3) { await page.evaluate(() => { document.getElementById('routeMap').scrollIntoView(); }); await sleep(150); await shot(page, `C4-day4-map-top-${m}`); await page.evaluate(() => window.scrollBy(0, 330)); await sleep(150); await shot(page, `C4-day4-map-middle-${m}`); await page.evaluate(() => { const m2 = document.getElementById('routeMap').getBoundingClientRect(); window.scrollBy(0, m2.bottom - 600); }); await sleep(150); await shot(page, `C4-day4-map-end-${m}`); }
      if (d === 1 && m === 'adult') { await page.evaluate(() => { document.getElementById('routeMap').scrollIntoView(); window.scrollBy(0, 500); }); await sleep(150); await shot(page, 'C2-day2-map-middle-adult'); }
      await page.evaluate(() => window.scrollTo(0, 0));
    }
  }
  rec(G, '4일 × 어른용·아이용 지도 배경', '날짜에 맞는 그림(' + COVERS.join(', ') + ')이 표지와 같은 한 파일로 지도 전체에 끊김 없이(띠·그라데이션 줄 없이) 깔리고, 가장자리 종이 장식 없이 그림만 농도 40~50%(가족 요청으로 지시서의 15~22%보다 진하게), 화면 낭독·터치·포커스에서 제외, 이름표 글자 대비 4.5:1 이상, 버튼이 지도 밖으로 나가지 않고 가로 넘침 없음, 옛 day1.webp 경로 없음', out.join(' | '), ok && out.length === 8);
  await setMode(page, 'adult'); await tabTo(page, 'home'); await page.tap('#dates [data-id="3"]'); await sleep(200);
  await page.locator('.rm-stop[data-id=airport]').scrollIntoViewIfNeeded(); const y0 = await page.evaluate(() => window.scrollY); await page.tap('.rm-stop[data-id=airport]'); await page.waitForSelector('#modal[open]'); await sleep(150); const h2 = await page.textContent('#body h2'); await closeSheet(page); await sleep(200);
  const back = await page.evaluate(() => ({ day, y: window.scrollY, art: document.getElementById('rmArt').dataset.art }));
  await page.tap('.cover-btn'); await page.waitForSelector('#artImage'); const full = await page.evaluate(async () => { const i = document.getElementById('artImage'); await i.decode(); return i.naturalWidth + ':' + getComputedStyle(i).opacity; }); await closeSheet(page);
  rec(G, '넷째 날 지도에서 핀(푸동공항) 열고 돌아오기 · 그림 크게 보기', '핀은 그대로 눌려 상세가 열리고, 닫으면 4일차·같은 스크롤·같은 배경. ‘그림 크게 보기’는 원본 농도(불투명)로 열림', `${h2} → ${JSON.stringify(back)} (열 때 y ${y0}) · 크게 보기 ${full}`, /푸동공항/.test(h2) && back.day === 3 && Math.abs(back.y - y0) < 4 && back.art === COVERS[3] && full === '640:1');
  await page.evaluate(() => window.scrollTo(0, 0)); await page.tap('#dates [data-id="0"]'); await sleep(150);
}

/* ══ D. 호텔 상세의 개인 밀크티 버튼 ══ */
async function hotelButtonFlow(page, G) {
  await setMode(page, 'adult'); await tabTo(page, 'home'); await page.tap('#dates [data-id="0"]'); await sleep(150);
  const read = () => page.evaluate(() => { const b = document.getElementById('body'); return { tea: [...b.querySelectorAll('button')].filter(x => /밀크티/.test(x.textContent)).length, voucher: b.querySelectorAll('[data-act=voucher][data-id=hotel]').length, delivery: b.querySelectorAll('[data-act=delivery4]').length, copy: [...b.querySelector('.place-copy').querySelectorAll('.copy-btn')].map(x => x.dataset.id).join(' / '), ride: b.querySelectorAll('[data-act=ride]').length }; });
  const out = {};
  await page.tap('header [data-act=hotel]'); await page.waitForSelector('#modal[open]'); await sleep(150); out.hotel = await read(); await shot(page, 'D1-hotel-detail'); await closeSheet(page);
  for (const id of ['bag', 'home1']) { const sel = `.rm-stop[data-id=${id}]`; await page.locator(sel).scrollIntoViewIfNeeded(); await page.tap(sel); await page.waitForSelector('#modal[open]'); await sleep(150); out[id] = await read(); await closeSheet(page); }
  await page.locator('.rm-stop[data-id=nanjing]').scrollIntoViewIfNeeded(); await page.tap('.rm-stop[data-id=nanjing]'); await page.waitForSelector('#modal[open]'); await sleep(150); const nj = await page.evaluate(() => [...document.querySelectorAll('#body button')].filter(x => /자스민 밀크티/.test(x.textContent)).length); await closeSheet(page);
  await page.fill('#placeQuery', '자스민'); await sleep(200); const sr = await page.evaluate(() => [...document.querySelectorAll('#searchResults .search-hit')].map(h => h.dataset.key).join()); await page.tap('[data-act=searchClear]');
  rec(G, '호텔 주소 상세 · 호텔에 짐 맡기기 · 첫날 체크인(호텔 복귀)', "세 화면 모두 밀크티 버튼 0개. 관련 바우처·호텔 배달 메뉴·호텔명과 주소 복사(锦江都城经典上海南京饭店 / 上海市黄浦区山西南路200号)는 그대로, 호텔 상세와 짐 맡기기에는 ‘공항 → 호텔 가는 길’. 난징동루 일정과 ‘자스민’ 검색에서는 차지를 계속 찾을 수 있음", `${JSON.stringify(out)} · 난징동루의 밀크티 버튼 ${nj} · 검색 ${sr}`, ['hotel', 'bag', 'home1'].every(k => out[k].tea === 0 && out[k].voucher >= 1 && out[k].delivery >= 1 && out[k].copy === '锦江都城经典上海南京饭店 / 上海市黄浦区山西南路200号') && out.hotel.ride === 1 && out.bag.ride === 1 && nj >= 1 && sr.split(',').includes('shop:chagee'));
}

/* ══ E. 일정 53개의 ‘내 메모’ ══ */
async function notesFlow(page, G, offline) {
  await setMode(page, 'adult'); await tabTo(page, 'home');
  let answer = true; const onDialog = d => (answer ? d.accept() : d.dismiss()); page.on('dialog', onDialog);
  await page.evaluate(() => localStorage.removeItem('shTripNotes'));
  const personal = () => page.evaluate(async () => { await readFiles(); const hs = []; for (const f of files) hs.push(f.name + ':' + await sha256Hex(f.blob)); return JSON.stringify([hs.sort(), (localStorage.getItem('shTripTimes') || '{}'), Object.keys(localStorage).filter(k => k.startsWith('shMealDraft:')).sort().map(k => k + '=' + localStorage.getItem(k)), localStorage.getItem('shTripAte')]); });
  const before = await personal();
  const all53 = await page.evaluate(() => { const ids = days.flatMap(d => d.items.map(i => i.id)); let ok = 0; const bad = []; for (const id of ids) { showSheet('stop', id); const box = document.getElementById('myNotes'); if (box && box.dataset.stop === id && document.querySelector('#myNotes [data-act=noteAdd][data-id="' + id + '"]')) ok++; else bad.push(id); } closeModal(); return { n: ids.length, ok, bad: bad.join() }; });
  rec(G, '일정 53개 전부의 상세(교통 안내·끼니 선택·선택 공연 포함)', '53개 모두 그 일정 ID의 ‘내 메모’와 ‘메모 추가’가 있음', JSON.stringify(all53), all53.n === 53 && all53.ok === 53);
  const TEXT1 = '점심 먹고 시간이 남으면 같은 건물의 홀리랜드에서\n수건케이크 물어보기 🍰\n好利来 毛巾卷', TEXT2 = '<b>굵게</b> 칭즈 3층 L40 — 生日 디자인 보기';
  const openLunch = async () => { await closeSheet(page); await tabTo(page, 'plan'); await page.locator('.stop[data-id=lunch1]').scrollIntoViewIfNeeded(); await page.tap('.stop[data-id=lunch1]'); await page.waitForSelector('#myNotes'); await sleep(150); };
  const add = async (text, shop, addr) => { await page.locator('#myNotes [data-act=noteAdd]').scrollIntoViewIfNeeded(); await page.tap('#myNotes [data-act=noteAdd]'); await page.waitForSelector('#noteText'); await page.fill('#noteText', text); if (shop) await page.fill('#noteShop', shop); if (addr) await page.fill('#noteAddr', addr); await page.locator('#myNotes [data-act=noteSave]').scrollIntoViewIfNeeded(); await page.tap('#myNotes [data-act=noteSave]'); await page.waitForFunction(() => !document.getElementById('noteText')); await sleep(200); };
  const list = () => page.evaluate(() => [...document.querySelectorAll('#myNotes .note-item')].map(n => ({ text: n.querySelector('.note-text').textContent, pre: getComputedStyle(n.querySelector('.note-text')).whiteSpace, extra: [...n.querySelectorAll('.note-extra span')].map(s => s.textContent).join(' | '), tag: !!n.querySelector('.note-text b') })));
  await openLunch(); await add(TEXT1, '好利来(正大广场店)', '上海市浦东新区陆家嘴西路168号正大广场3F层3F41、3F42'); const toast = await page.textContent('#toast'); await add(TEXT2);
  let l = await list(); await page.locator('#myNotes').scrollIntoViewIfNeeded(); await shot(page, offline ? 'E1-notes-saved-offline' : 'E1-notes-saved');
  await page.locator('#myNotes .note-extra [data-act=copy]').nth(1).tap(); await sleep(200); const cp = await page.evaluate(() => navigator.clipboard.readText());
  await closeSheet(page); const badge = await page.evaluate(() => (document.querySelector('.stop[data-id=lunch1] .memo-badge') || {}).textContent || '');
  rec(G, "‘정대광장 점심’에 한글·한자 메모 두 개 저장", "저장 뒤 ‘메모를 저장했어요’, 줄바꿈·이모지·한자가 그대로(여러 줄 표시), 꺾쇠는 글자로만 보임, 상점 이름·한자 주소는 값이 있을 때만 복사 버튼, 시간표 행에 ‘메모 2개’", `${toast} · ${JSON.stringify(l)} · 주소 복사 ${cp} · ${badge}`, toast === '메모를 저장했어요' && l.length === 2 && l[0].text === TEXT1 && l[0].pre.startsWith('pre') && l[0].extra === '好利来(正大广场店) | 上海市浦东新区陆家嘴西路168号正大广场3F层3F41、3F42' && l[1].text === TEXT2 && !l[1].tag && l[1].extra === '' && cp === '上海市浦东新区陆家嘴西路168号正大广场3F层3F41、3F42' && badge === '메모 2개');
  await openLunch(); await page.locator('#myNotes .note-item [data-act=noteEdit]').first().tap(); await page.waitForSelector('#noteText'); await page.fill('#noteText', TEXT1 + '\n(수정) 3층 41호'); await page.tap('#myNotes [data-act=noteSave]'); await page.waitForFunction(() => !document.getElementById('noteText')); await sleep(150);
  await page.evaluate(() => { [...document.querySelectorAll('#body details.edit')].forEach(d => { if (d.querySelector('#edtime')) d.open = true; }); }); const tOrig = await page.inputValue('#edtime'); await page.fill('#edtime', '12:20'); await page.tap('[data-act=saveTime]'); await sleep(300); await closeSheet(page);
  await tabTo(page, 'home'); await page.tap('#dates [data-id="0"]'); await sleep(150); await page.locator('.rm-stop[data-id=lunch1]').scrollIntoViewIfNeeded(); await page.tap('.rm-stop[data-id=lunch1]'); await page.waitForSelector('#myNotes'); await sleep(150); const viaMap = await list();
  await page.reload(); await page.waitForSelector('#myNotes'); await sleep(250); const afterReload = await list(); await shot(page, offline ? 'E2-notes-reopened-offline' : 'E2-notes-reopened');
  answer = true; await page.locator('#myNotes .note-item [data-act=noteDel]').nth(1).scrollIntoViewIfNeeded(); await page.locator('#myNotes .note-item [data-act=noteDel]').nth(1).tap(); await sleep(300); const afterDel = await list();
  await page.evaluate(() => { [...document.querySelectorAll('#body details.edit')].forEach(d => { if (d.querySelector('#edtime')) d.open = true; }); }); await page.tap('[data-act=resetTime]'); await sleep(250); await closeSheet(page);
  await tabTo(page, 'plan'); const badge2 = await page.evaluate(() => (document.querySelector('.stop[data-id=lunch1] .memo-badge') || {}).textContent + '/' + document.querySelector('.stop[data-id=lunch1] time').textContent);
  rec(G, `한 개 수정 → 시각 변경(${tOrig}→12:20) → 지도에서 다시 열기 → ${offline ? '비행기 모드 ' : ''}새로고침 → 한 개 삭제`, '수정한 내용이 지도 경유·새로고침 뒤에도 두 개 그대로(시각이 바뀌어도 같은 일정에 붙어 있음), 삭제는 고른 한 건만, 시간표에 ‘메모 1개’', `지도 ${viaMap.length}개 "${viaMap[0].text.slice(-12)}" · 새로고침 ${afterReload.length}개 · 삭제 뒤 ${afterDel.length}개 "${afterDel[0].text.slice(-12)}" · ${badge2}`, viaMap.length === 2 && viaMap[0].text.endsWith('(수정) 3층 41호') && afterReload.length === 2 && JSON.stringify(afterReload) === JSON.stringify(viaMap) && afterDel.length === 1 && afterDel[0].text.endsWith('(수정) 3층 41호') && badge2 === '메모 1개/' + tOrig);
  /* bag과 home1은 같은 호텔 안내를 쓰지만 메모는 따로 */
  const noteAt = async (d, id, text) => { await closeSheet(page); await tabTo(page, 'home'); await page.tap(`#dates [data-id="${d}"]`); await sleep(150); await page.locator(`.rm-stop[data-id=${id}]`).scrollIntoViewIfNeeded(); await page.tap(`.rm-stop[data-id=${id}]`); await page.waitForSelector('#myNotes'); await sleep(150); if (text) await add(text); const r = (await list()).map(x => x.text).join(' || '); await closeSheet(page); return r; };
  await noteAt(0, 'bag', '짐표 2장 받기 行李寄存'); await noteAt(0, 'home1', '체크인 때 유아 침대 문의'); const nb = await noteAt(0, 'bag'), nh = await noteAt(0, 'home1');
  rec(G, "‘호텔에 짐 맡기기’와 첫날 체크인(호텔 복귀)에 다른 메모", '각 일정에서 자기 메모만 읽힘', `bag: ${nb} / home1: ${nh}`, nb === '짐표 2장 받기 行李寄存' && nh === '체크인 때 유아 침대 문의');
  /* 작성 중 닫기: 저장 / 저장하지 않기 */
  await openLunch(); await page.tap('#myNotes [data-act=noteAdd]'); await page.fill('#noteText', '닫을 때 저장할 메모'); answer = true; await page.tap('#modal [data-act=close]'); await page.waitForFunction(() => !document.getElementById('modal').open); await sleep(250);
  await openLunch(); const kept1 = await page.inputValue('#noteText'); await page.tap('#myNotes [data-act=noteSave]'); await page.waitForFunction(() => !document.getElementById('noteText')); await sleep(200); const g1 = (await list()).map(x => x.text); await page.tap('#myNotes [data-act=noteAdd]'); await page.fill('#noteText', '버릴 메모'); await page.tap('#modal [data-act=close]'); await page.waitForFunction(() => !document.getElementById('modal').open); await sleep(250);
  await openLunch(); answer = true; await page.tap('#myNotes [data-act=noteCancel]'); await sleep(250); const g2 = (await list()).map(x => x.text);
  /* 저장 실패 */
  await page.tap('#myNotes [data-act=noteAdd]'); await page.fill('#noteText', '저장 공간이 없을 때'); await page.evaluate(() => { window.__set = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'shTripNotes') throw new DOMException('quota', 'QuotaExceededError'); return window.__set.call(this, k, v); }; });
  await page.tap('#myNotes [data-act=noteSave]'); await sleep(300); const fail = await page.evaluate(() => ({ err: document.getElementById('noteError').textContent, hidden: document.getElementById('noteError').hidden, kept: document.getElementById('noteText').value, toast: document.getElementById('toast').textContent, n: noteAll().length }));
  await page.evaluate(() => { Storage.prototype.setItem = window.__set; }); await page.tap('#myNotes [data-act=noteSave]'); await page.waitForFunction(() => !document.getElementById('noteText')); await sleep(200); const g3 = (await list()).map(x => x.text); answer = true;
  await page.locator('#myNotes .note-item [data-act=noteDel]').last().tap(); await sleep(250); await closeSheet(page);
  rec(G, '작성 중 닫기(초안 유지 → 저장 / 변경 취소) · 저장 실패', "작성 중에 닫아도 묻지 않고 초안으로 남아, 다시 열어 ‘저장’을 누르면 남고 ‘변경 취소 → 버리기’를 고르면 안 남음. 저장 공간 오류에서는 실패를 알리고 적던 글이 입력칸에 그대로, 다시 누르면 저장", `다시 열었을 때 입력칸 "${kept1}" · 저장 뒤 ${g1.length}개 · 버리기 뒤 ${g2.length}개 · 실패: "${fail.err.slice(0, 22)}…" 입력 유지 "${fail.kept}" 저장 수 ${fail.n} → 재시도 뒤 ${g3.length}개`, kept1 === '닫을 때 저장할 메모' && g1.length === 2 && g1.includes('닫을 때 저장할 메모') && g2.length === 2 && !g2.includes('버릴 메모') && !fail.hidden && fail.err.includes('저장하지 못했어요') && fail.kept === '저장 공간이 없을 때' && g3.length === 3);
  /* 내보내기 → 빈 상태로 가져오기 → 다시 가져오기 → 양쪽 수정 → 잘못된 파일 */
  await tabTo(page, 'settings'); await page.locator('#setNotes').scrollIntoViewIfNeeded(); const cnt = await page.textContent('#noteCount'); await shot(page, offline ? 'E3-settings-notes-offline' : 'E3-settings-notes');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.tap('#noteExportBtn')]); const file = path.join(TMP, 'notes-' + Date.now() + '.json'); await dl.saveAs(file); const raw = fs.readFileSync(file, 'utf8'), data = JSON.parse(raw);
  const mine = await page.evaluate(() => JSON.stringify(noteAll().map(n => [n.id, n.stop, n.text, n.shop, n.addr])));
  rec(G, '설정 → 메모 파일로 저장', "‘메모는 이 휴대폰에 저장돼요’ 안내, 파일은 kind schedule-notes · format 1, 메모 4개(일정 ID·본문·상점·주소), 이름·시각·주문·바우처 없음", `${cnt} · ${dl.suggestedFilename()} · kind ${data.kind} format ${data.format} · ${data.notes.length}개 · stops ${data.notes.map(n => n.stop).join()} · 금지어 ${/애순|이안|shTripTimes|quantities|voucher|blob|16:17|12:20/.test(raw)}`, cnt.includes('4개') && (await page.textContent('#setNotes')).includes('메모는 이 휴대폰에 저장돼요') && data.kind === 'schedule-notes' && data.format === 1 && data.notes.length === 4 && data.notes.map(n => n.stop).sort().join() === 'bag,home1,lunch1,lunch1' && JSON.stringify(data.notes.map(n => [n.id, n.stop, n.text, n.shop, n.addr])) === mine && !/애순|이안|shTripTimes|quantities|voucher|blob/.test(raw));
  const imp = async (f, apply) => { await closeSheet(page); await tabTo(page, 'settings'); const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.tap('#setNotes [data-act=noteImport]')]); await fc.setFiles(f); await page.waitForFunction(() => sheet && sheet[0] === 'noteImport'); await sleep(200); const r = await page.evaluate(() => ({ sum: (document.getElementById('noteImportSum') || {}).textContent || '', err: (document.getElementById('noteImportError') || {}).textContent || '', conflicts: document.querySelectorAll('.note-conflict').length })); if (apply) { await apply(); } return r; };
  const applyBtn = async () => { await page.tap('#body [data-act=noteImportApply]'); await page.waitForFunction(() => !document.getElementById('modal').open || (sheet && sheet[0] !== 'noteImport')); await sleep(250); };
  await page.evaluate(() => localStorage.removeItem('shTripNotes')); const i1 = await imp(file, applyBtn); const got1 = await page.evaluate(() => JSON.stringify(noteAll().map(n => [n.id, n.stop, n.text, n.shop, n.addr])));
  const i2 = await imp(file, applyBtn); const n2 = await page.evaluate(() => noteAll().length);
  rec(G, '빈 기기 상태로 가져오기 → 같은 파일 다시 가져오기', '첫 번째: 새로 넣을 메모 4개, 내용·줄바꿈·한자가 내보낸 것과 같음. 두 번째: 이미 같은 메모 4개, 메모 수는 4개 그대로', `${i1.sum.replace(/\s+/g, ' ').slice(0, 60)} · 일치 ${got1 === mine} → ${i2.sum.replace(/\s+/g, ' ').slice(0, 60)} · ${n2}개`, /새로 넣을 메모 4개/.test(i1.sum) && got1 === mine && /새로 넣을 메모 0개/.test(i2.sum) && /이미 같은 메모 4개/.test(i2.sum) && n2 === 4);
  const lid = data.notes.find(n => n.stop === 'bag').id; await page.evaluate(id => { const l = noteAll().map(n => n.id === id ? { ...n, text: '이 휴대폰에서 고친 내용', updated: '2026-12-27T00:00:00.000Z' } : n); noteWrite(l); }, lid);
  const edited = path.join(TMP, 'notes-edited.json'); fs.writeFileSync(edited, JSON.stringify({ ...data, notes: [...data.notes.map(n => n.id === lid ? { ...n, text: '파일에서 고친 내용', updated: '2026-12-28T00:00:00.000Z' } : n), { id: 'zz-unknown', stop: 'no-such-stop', text: '없는 일정', shop: '', addr: '', updated: '' }] }));
  const i3 = await imp(edited, async () => { await shot(page, offline ? 'E4-notes-conflict-offline' : 'E4-notes-conflict'); }); const pick0 = await page.evaluate(() => [...document.querySelectorAll('.note-conflict [aria-pressed=true]')].map(b => b.dataset.side + ':' + b.querySelector('.cf-line span').textContent).join()); await page.tap('.note-conflict [data-act=notePick][data-id$="|mine"]'); await sleep(200); await applyBtn(); const keepMine = await page.evaluate(id => noteAll().find(n => n.id === id).text, lid);
  await imp(edited, async () => { await page.tap('.note-conflict [data-act=notePick][data-id$="|file"]'); await sleep(200); await applyBtn(); }); const takeFile = await page.evaluate(id => noteAll().find(n => n.id === id).text + '/' + noteAll().length, lid);
  const badJson = path.join(TMP, 'bad.json'); fs.writeFileSync(badJson, '{not json'); const timesFile = path.join(TMP, 'times.json'); fs.writeFileSync(timesFile, JSON.stringify({ trip: 'shanghai-family-2026-12-26', format: 1, kind: 'schedule-time-changes', changes: [] })); const v9 = path.join(TMP, 'v9.json'); fs.writeFileSync(v9, JSON.stringify({ kind: 'schedule-notes', format: 9, notes: [] }));
  const e1 = await imp(badJson), e2 = await imp(timesFile), e3 = await imp(v9); await closeSheet(page); const nEnd = await page.evaluate(() => noteAll().length);
  rec(G, '양쪽에서 고친 메모 · 없는 일정 ID · 잘못된 파일', "충돌 1건을 두 내용과 함께 보여 주고(v2.8: 처음에는 ‘이 휴대폰’ 쪽) 고른 쪽만 남김. 없는 일정의 메모 1개는 넣지 않는다고 미리 알림. JSON이 아닌 파일·‘바꾼 일정’ 파일·모르는 버전은 이유를 알리고 기존 메모 4개를 그대로 둠", `${i3.sum.replace(/\s+/g, ' ')} · 충돌 ${i3.conflicts} · 기본 선택 ${pick0} · 이 휴대폰 선택 → "${keepMine}" · 파일 선택 → "${takeFile}" · 오류 ①${e1.err.slice(0, 18)} ②${e2.err.slice(0, 18)} ③${e3.err.slice(0, 18)} · 끝 ${nEnd}개`, i3.conflicts === 1 && /내용이 서로 다른 메모 1개/.test(i3.sum) && /없는 일정의 메모 1개/.test(i3.sum) && pick0.startsWith('mine:이 휴대폰에서 고친 내용') && keepMine === '이 휴대폰에서 고친 내용' && takeFile === '파일에서 고친 내용/4' && e1.err.includes('읽지 못했어요') && e2.err.includes('바꾼 일정') && e3.err.includes('버전') && nEnd === 4);
  await setMode(page, 'kid'); await tabTo(page, 'home'); await page.tap('#dates [data-id="0"]'); await sleep(150); await page.locator('.rm-stop[data-id=lunch1]').scrollIntoViewIfNeeded(); await page.tap('.rm-stop[data-id=lunch1]'); await page.waitForSelector('#modal[open]'); await sleep(200); const kid = await page.evaluate(() => document.querySelectorAll('#myNotes, [data-act=noteAdd], [data-act=noteEdit]').length); await closeSheet(page); await setMode(page, 'adult');
  const after = await personal();
  rec(G, '아이용 화면 · 기존 저장 자료', '아이용 카드에는 메모 편집 버튼이 없음. 바우처 파일 해시·수정 시각·주문 수량·먹은 기록은 메모 시험 전후가 같음', `아이용 편집 요소 ${kid} · ${before === after ? '전후 동일' : '달라짐: ' + before.slice(0, 80) + ' → ' + after.slice(0, 80)}`, kid === 0 && before === after);
  page.off('dialog', onDialog); await tabTo(page, 'home');
}

/* ══ P. 음식·교통 사진을 필요한 자리에서(기존 37장 재연결) ══ */
/* v2.8: 12월 2일 구현자료(00_구현순서.md) 1~5절을 같은 순서로 다시 조작해요. 기대값은 구현자료의 JSON에서 읽고, 앱이 출력한 값으로 덮어쓰지 않아요. */
const IMPL = process.env.SH_IMPL || '/home/user/impl28';
const implJson = f => JSON.parse(fs.readFileSync(path.join(IMPL, f), 'utf8'));
async function implFlow(page, G, offline) {
  const sfx = offline ? '-offline' : '', COPY = implJson('data/화면원고.json'), PROT = implJson('tests/보호값과주문.json'), DIN = COPY.dinner;
  await setMode(page, 'adult'); await tabTo(page, 'home'); await page.tap('#dates [data-id="0"]'); await sleep(150);
  const clip = () => page.evaluate(() => navigator.clipboard.readText());
  const copyBoth = async () => { const o = []; for (const sel of ['#body .copy-btn[data-act=copyName]', '#body .copy-btn[data-act=copyAddr]']) { await page.locator(sel).first().scrollIntoViewIfNeeded(); await page.locator(sel).first().tap(); await sleep(200); o.push(await clip()); } return o; };
  /* 1절 · 53개 일정과 첫날 저녁 */
  const sched = await page.evaluate(() => JSON.stringify(days.flatMap(d => d.items.map(i => [i.id, i.time]))));
  await tabTo(page, 'plan'); const rows = await page.evaluate(() => [...document.querySelectorAll('#plan0 > .stop')].map(b => b.dataset.id + '@' + b.querySelector('time').textContent + ' ' + b.querySelector('strong').textContent)); const k = rows.findIndex(r => r.startsWith('dinner1'));
  await tabTo(page, 'home'); const mapLabel = await page.evaluate(() => [...document.querySelector('.rm-stop[data-id=dinner1] .rm-label').children].map(e => e.textContent).join(' | ')); const greet = await page.textContent('#greeting');
  await page.locator('.rm-stop[data-id=dinner1]').scrollIntoViewIfNeeded(); await shot(page, 'N1-map-lamb-dinner' + sfx);
  rec(G, `1절 · 53개 일정과 첫날 저녁 표시${offline ? '(비행기 모드)' : ''}`, `일정 ID·기본 시각 53개가 tests/보호값과주문.json과 같음. 시간표는 18:00 와이탄 → 19:00 ‘${DIN.name}’ → 20:00 난징동루, 지도 이름표는 ‘${DIN.routeLabel}’ · ${DIN.routeNote}, 인사말에 양꼬치`, `일정 ${JSON.parse(sched).length}개 ${sched === JSON.stringify(PROT.schedule) ? '일치' : '불일치'} · ${rows.slice(k - 1, k + 2).join(' → ')} · 지도 ${mapLabel} · 인사 ${greet}`, sched === JSON.stringify(PROT.schedule) && rows[k - 1].startsWith('bund@18:00') && rows[k] === 'dinner1@19:00 ' + DIN.name && rows[k + 1].startsWith('nanjing@20:00') && mapLabel === '19:00 | ' + DIN.routeLabel + ' | ' + DIN.routeNote && greet.includes('양꼬치'));
  await page.tap('.rm-stop[data-id=dinner1]'); await page.waitForSelector('#firstPick'); await sleep(200); await shot(page, 'N1-dinner-first-pick' + sfx);
  const din = await page.evaluate(() => { const b = document.getElementById('body'); const ids = [...b.querySelectorAll('[data-act=food],[data-act=near]')].map(x => x.dataset.id); return { h2: b.querySelector('h2').textContent, lede: document.getElementById('dinnerLede').textContent, first: b.querySelectorAll('#firstPick').length, btn: document.querySelector('#firstPick [data-act=food]').textContent + '→' + document.querySelector('#firstPick [data-act=food]').dataset.id, altTitle: document.getElementById('altShopsH').textContent, alt: [...document.querySelectorAll('#altShops [data-id]')].map(x => x.dataset.id), dup: ids.filter((x, i) => ids.indexOf(x) !== i), next: document.getElementById('nextStop').textContent, old: /가족 계획 · 저녁 후보의 메뉴|주변에서 더 고르기/.test(b.textContent) }; });
  const dcopy = await copyBoth(); const opened = [];
  for (const id of DIN.ids.slice(1)) { await page.locator(`#altShops [data-id=${id}]`).scrollIntoViewIfNeeded(); await page.tap(`#altShops [data-id=${id}]`); await page.waitForFunction(x => sheet && sheet[1] === x, id); await sleep(200); opened.push(id + ':' + (await page.textContent('#body h2')).slice(0, 8)); await page.tap('#modal [data-act=back]'); await page.waitForFunction(() => sheet && sheet[1] === 'dinner1'); await sleep(200); }
  rec(G, '1절 · 저녁 상세: 가족 1순위 카드 한 장과 다른 식당 네 곳', `맨 위에 1순위 카드 1장과 ‘${DIN.firstButton}’(→ lamb), ‘${DIN.alternativesTitle}’는 ${DIN.ids.slice(1).join(' → ')} 순서로 모두 열림. 한 화면에 같은 식당이 두 번 나오지 않음. 복사값 ${DIN.copyName} / ${DIN.copyAddress}. 옛 ‘저녁 후보의 메뉴’·‘주변에서 더 고르기’ 묶음 없음`, `${JSON.stringify(din)} · 복사 ${dcopy.join(' / ')} · 열림 ${opened.join(', ')}`, din.h2 === DIN.name && din.lede === DIN.lede && din.first === 1 && din.btn === DIN.firstButton + '→lamb' && din.altTitle === DIN.alternativesTitle && JSON.stringify(din.alt) === JSON.stringify(DIN.ids.slice(1)) && din.dup.length === 0 && !din.old && /20:00/.test(din.next) && dcopy[0] === DIN.copyName && dcopy[1] === DIN.copyAddress && opened.length === 4);
  /* 19:20으로 바꾼 경우 */
  await page.evaluate(() => { [...document.querySelectorAll('#body details.edit')].forEach(d => { if (d.querySelector('#edtime')) d.open = true; }); }); await page.fill('#edtime', '19:20'); await page.tap('[data-act=saveTime]'); await sleep(300); await closeSheet(page);
  const m2 = await page.evaluate(() => [...document.querySelector('.rm-stop[data-id=dinner1] .rm-label').children].map(e => e.textContent).join(' | ')); await tabTo(page, 'plan'); const rows2 = await page.evaluate(() => [...document.querySelectorAll('#plan0 > .stop')].map(b => b.dataset.id + '@' + b.querySelector('time').textContent)); const k2 = rows2.indexOf('dinner1@19:20');
  const bundNext = await page.evaluate(() => { showSheet('stop', 'bund'); const n = document.getElementById('nextStop').textContent; closeModal(); return n; });
  await page.tap('.stop[data-id=dinner1]'); await page.waitForSelector('#firstPick'); const kick = await page.textContent('#body .kicker'); await page.evaluate(() => { [...document.querySelectorAll('#body details.edit')].forEach(d => { if (d.querySelector('#edtime')) d.open = true; }); }); await page.tap('[data-act=resetTime]'); await sleep(250); await closeSheet(page);
  const base = await page.evaluate(() => getTime(byId.dinner1) + '/' + byId.dinner1.time);
  rec(G, '1절 · 저녁 시각을 19:20으로 바꾼 경우', '지도·시간표·상세·와이탄의 ‘다음 일정’이 모두 19:20, 순서는 와이탄 → 양꼬치 → 난징동루 그대로. 되돌리면 19:00(기본 시각 원본은 19:00 그대로)', `지도 ${m2} · 시간표 ${rows2.slice(k2 - 1, k2 + 2).join(' → ')} · 상세 ${kick} · 와이탄 ${bundNext} · 되돌린 뒤 ${base}`, m2.startsWith('19:20 | ' + DIN.routeLabel) && rows2[k2 - 1] === 'bund@18:00' && rows2[k2 + 1] === 'nanjing@20:00' && kick.startsWith('19:20') && bundNext.includes('19:20 ' + DIN.name) && base === '19:00/19:00');
  /* 와이탄 상세 */
  await tabTo(page, 'home'); await page.locator('.rm-stop[data-id=bund]').scrollIntoViewIfNeeded(); await page.tap('.rm-stop[data-id=bund]'); await page.waitForSelector('#toDinner'); const bund = await page.evaluate(() => ({ btns: document.querySelectorAll('#body [data-act=stop][data-id=dinner1]').length, old: /저녁 후보의 메뉴/.test(document.getElementById('body').textContent), story: !!document.querySelector('#body .place-story') })); await page.locator('#toDinner button').scrollIntoViewIfNeeded(); await page.tap('#toDinner button'); await page.waitForSelector('#firstPick'); const viaBund = await page.textContent('#body h2'); await closeSheet(page);
  rec(G, '1절 · 와이탄 상세', '기존 관광 설명은 그대로, ‘오늘 저녁 식당 보기’ 하나가 저녁 상세로 연결, 옛 저녁 후보 묶음 없음', `${JSON.stringify(bund)} → ${viaBund}`, bund.btns === 1 && !bund.old && bund.story && viaBund === DIN.name);
  /* 주문기 */
  const keepDraft = await page.evaluate(() => localStorage.getItem('shMealDraft:lamb')); await page.evaluate(seed => { localStorage.setItem('shMealDraft:lamb', JSON.stringify(seed)); mealDrafts.delete('lamb'); }, PROT.localStorageSeed['shMealDraft:lamb']);
  await openShop(page, 'lamb'); const o1 = await page.evaluate(() => ({ dishes: [...document.querySelectorAll('#body .dish')].map(d => d.querySelector('small').textContent + '|' + d.querySelector('b').textContent + '|' + d.querySelector('.dish-qty').value), total: orderTotal('lamb'), bar: (document.querySelector('#body .order-bar, #orderBar') || { textContent: '' }).textContent.replace(/\s+/g, ' ').trim(), ro: [...document.querySelectorAll('#bookMenu .menu-ro')].map(p => p.textContent.trim()), ask: [...document.querySelectorAll('#askShop summary')].map(s => s.textContent), req: [...document.querySelectorAll('#body .request')].map(l => l.textContent) }));
  await page.locator('#body .dish').nth(2).locator('[data-delta="1"]').scrollIntoViewIfNeeded(); await page.locator('#body .dish').nth(2).locator('[data-delta="1"]').tap(); await sleep(250);
  const o2 = await page.evaluate(() => ({ total: orderTotal('lamb'), bar: (document.querySelector('#body .order-bar, #orderBar') || { textContent: '' }).textContent.replace(/\s+/g, ' ').trim(), order: makeOrder('lamb'), saved: localStorage.getItem('shMealDraft:lamb') })); await page.locator('#body .dish').first().scrollIntoViewIfNeeded(); await shot(page, 'N2-lamb-order-four-rows' + sfx);
  await page.locator('#body .present-order').scrollIntoViewIfNeeded(); await page.tap('#body .present-order'); await sleep(300); const slip = await page.evaluate(() => (document.querySelector('.order-text') || {}).textContent || ''); await closeSheet(page);
  await page.evaluate(k => { if (k === null) localStorage.removeItem('shMealDraft:lamb'); else localStorage.setItem('shMealDraft:lamb', k); mealDrafts.delete('lamb'); }, keepDraft);
  const wantDish = DIN.menu.map(m => m[0] + '|' + m[1] + (m[2] ? ' (' + m[2] + ')' : '')), q = PROT.expectedBefore, savedQ = JSON.parse(o2.saved).quantities;
  rec(G, `1절 · 양꼬치 주문기 네 줄과 저장된 수량${offline ? '(비행기 모드)' : ''}`, `줄 순서 ${DIN.menu.map(m => m[1]).join(' → ')}, 양꼬치만 ‘세트’ 표시(꼬치 수 없음). 저장돼 있던 가지 2·옥수수 1은 중국어 이름으로 읽혀 합계 3, 달걀볶음밥 +1 뒤 합계 4와 점원용 문장 烤茄子 2份·烤玉米粒 1份·蛋炒饭 1份. 삼겹살구이·마늘 닭날개구이는 ‘책에 소개된 메뉴’에만, 공통 요청 두 개 추가`, `${o1.dishes.join(' ; ')} · 합계 ${o1.total} "${o1.bar}" → ${o2.total} "${o2.bar}" · 문장 ${slip.replace(/\n/g, ' ⏎ ')} · 저장 ${o2.saved} · 책 메뉴 ${o1.ro.join(', ')} · 물어볼 말 ${o1.ask.length}개 · 요청 ${o1.req.length}개`, o1.dishes.map(d => d.split('|').slice(0, 2).join('|')).join() === wantDish.join() && o1.dishes.map(d => d.split('|')[2]).join() === '0,' + q['烤玉米粒'] + ',0,' + q['烤茄子'] && o1.total === q.total && o2.total === PROT.expectedAfterAddingRice.total && ['烤茄子　2份', '烤玉米粒　1份', '蛋炒饭　1份'].every(l => o2.order.split('\n').includes(l) && slip.includes(l)) && !o2.order.includes('羊肉串') && savedQ['烤茄子'] === 2 && savedQ['烤玉米粒'] === 1 && savedQ['蛋炒饭'] === 1 && o1.ro.length === 2 && o1.ro.every(t => DIN.readOnly.some(r => t.includes(r[1]) && t.includes(r[0]))) && !o1.dishes.join().includes('五花肉') && COPY.phrases.filter(p => p.target === 'food:lamb').every(p => o1.ask.includes(p.ko)) && COPY.phrases.filter(p => p.target === 'all:order').every(p => o1.req.includes(p.ko)) && !/\d+\s*꼬치|\d+개/.test(o1.dishes[0]));
  /* 검색: 일정 결과와 식당 결과 */
  await tabTo(page, 'home'); const hits = {}; for (const w of DIN.aliases) { await page.fill('#placeQuery', w); await sleep(250); hits[w] = await page.evaluate(() => [...document.querySelectorAll('.search-hit')].map(h => h.dataset.key).filter(x => /dinner1|lamb/.test(x)).join()); } await page.tap('[data-act=searchClear]');
  rec(G, '1절 · 검색에서 일정과 식당을 따로 식별', `‘${DIN.aliases.join('·')}’ 어느 것으로 찾아도 일정(dinner1)과 식당(lamb) 결과가 각각 한 번`, JSON.stringify(hits), Object.values(hits).every(v => v.split(',').filter(x => /dinner1/.test(x)).length === 1 && v.split(',').filter(x => /lamb/.test(x)).length === 1));

  /* 2절 · 화면 원고 */
  const copy = await page.evaluate(C => { const out = { miss: [], tags: [], kid: [], bind: {}, phr: [] }; const txt = () => document.getElementById('body').textContent; const open = t => { const [k, id] = t.split(':'); if (k === 'stop') showSheet('stop', id); else if (k === 'near' || k === 'food') showSheet(food[id] ? 'food' : 'near', id); else if (k === 'shop') showSheet('shoplist', ''); else return false; return true; };
    for (const r of C.stopCopy) for (const t of r.targets) { if (t.startsWith('brand:')) { for (const b of brands[t.slice(6)].branches) { showSheet(food[b[0]] ? 'food' : 'near', b[0]); if (!txt().includes(r.text) && !BOOK29[t]) out.miss.push(t + '@' + b[0]); out.tags.push(document.querySelectorAll('#body .book-tag').length); } continue; } open(t); /* v2.9: 12월 3일 책 문구(BOOK29)나 예원 카드가 같은 대상을 대체했으면 그 문구가 있어야 해요 */ const rep = BOOK29[t] || (t === 'stop:yuyuan' ? [{ adult: YU[0].adult }] : null); if (rep) { if (!rep.every(b => txt().includes(b.adult.slice(0, 30)))) out.miss.push(t + '(대체 문구 없음)'); } else { if (!txt().includes(r.text)) out.miss.push(t); if (document.getElementById('body').innerHTML.split(r.text.replace(/&/g, '&amp;')).length - 1 !== 1) out.miss.push(t + '(중복)'); } const n = document.querySelectorAll('#body .book-tag').length; out.tags.push(n); }
    const m = mode; mode = 'kid'; for (const [t, s] of Object.entries(C.extraCopy.kid)) { showSheet('kid', t.split(':')[1]); if (!txt().includes(s)) out.kid.push(t); } mode = m;
    const B = C.extraCopy.bindings, at = { hotPursuit: ['stop', 'zooland'], tianMeet: ['stop', 'tian'], travelAlternatives: ['stop', 'gozhou'], otherNoodles: ['stop', 'yuyuan'], otherYang: ['near', 'candy'], park: ['friends3', ''], maglevFacts: ['ride', ''], hotelSign: ['ride', ''], metroExit: ['ride', ''] };
    for (const [k, [ty, id]] of Object.entries(at)) { showSheet(ty, id); out.bind[k] = txt().includes(B[k]); }
    showSheet('ride', ''); const last = document.querySelector('.ride-step[data-step="nanjing-exit"]'); out.lastStep = last.textContent.includes(B.hotelSign) && last.textContent.includes(B.metroExit) && !!document.querySelector('#body .copy-btn[data-act=copyAddr]');
    const where = { 'ride:pvg-ticket': ['ride', ''], 'stop:boat': ['stop', 'boat'], 'food:lamb': ['food', 'lamb'], 'near:ahmaRaffles': ['near', 'ahmaRaffles'], 'brand:chagee': ['food', 'chagee'], 'all:order': ['food', 'dim'] };
    for (const p of C.phrases) { const [ty, id] = where[p.target]; showSheet(ty, id); const b = document.getElementById('body'); const ok = p.target === 'all:order' ? [...b.querySelectorAll('.request')].some(l => l.textContent === p.ko) && mealRequests.some(mm => mm[1] === p.cn) : b.textContent.includes(p.cn) && b.textContent.includes(p.ko) && !!b.querySelector('[data-act=copy][data-id="' + p.cn + '"]'); if (!ok) out.phr.push(p.target + ':' + p.ko); }
    showSheet('ride', ''); out.oldTicket = [...document.querySelectorAll('.ride-step[data-step="pvg-ticket"] .phrase')].length;
    closeModal(); return out; }, COPY);
  rec(G, `2절 · 화면 원고 28행 · 아이 문장 3개 · 연결 문장 9개 · 물어볼 말 11개${offline ? '(비행기 모드)' : ''}`, '원고 28행이 대상 화면(일정·지점·주문·브랜드의 모든 지점·쇼핑 품목)마다 한 번씩 보이고(예원의 ‘송학루면관’ 연결 문장은 v2.9 저녁 선택 칸이 송학루면관을 직접 보여 주므로 뺌, 12월 3일 책 문구 40건·예원 카드가 같은 대상을 대체한 경우는 그 문구가 보이면 통과) ‘한국어 여행책’ 표시는 화면당 한 번 이하. 아이 문장은 아이 화면에, 연결 문장은 정해진 자리(핫 퍼슈트·톈쯔팡·교통 마지막 단계 등)에, 물어볼 말은 표시·복사 가능(발권 질문은 기존 질문을 바꿔 한 개만)', `빠진 원고 ${copy.miss.length ? copy.miss.join() : '0'} · 화면당 책 표시 최대 ${Math.max(...copy.tags)} · 아이 빠짐 ${copy.kid.length} · 연결 ${JSON.stringify(copy.bind)} · 마지막 단계(간판·2번 출구·주소 복사) ${copy.lastStep} · 빠진 말 ${copy.phr.length ? copy.phr.join() : '0'} · 발권 단계 질문 ${copy.oldTicket}개`, copy.miss.length === 0 && Math.max(...copy.tags) === 1 && copy.kid.length === 0 && Object.entries(copy.bind).every(([k, v]) => v || k === 'otherNoodles') && Object.keys(copy.bind).length === 9 && copy.lastStep && copy.phr.length === 0 && copy.oldTicket === 1);
  /* 2절 · 주소 교정 네 곳과 새 지점 네 곳 */
  const PLACES = { ...Object.fromEntries(Object.entries(COPY.correctExisting).map(([id, c]) => [id, c])), ...COPY.newPlaces }, QUERY = { haidilaoBund: '하이디라오 와이탄', chageeZhengda: '차지 정대광장', chageeDept: '차지 제일백화점', chageeYuyuan: '차지 예원', ahmaRaffles: '아마슈쭤', dahuchunSichuan: '대호춘', lillianPeople: '릴리언', lillianRiyue: '에그타르트' };
  const STOPOF = { haidilaoBund: ['nanjing', 0], chageeZhengda: ['lunch1', 0], chageeDept: ['nanjing', 0], chageeYuyuan: ['yuyuan', 1], ahmaRaffles: ['nanjing', 0], dahuchunSichuan: ['bund', 0], lillianPeople: ['walk4', 3], lillianRiyue: ['hotpot', 2] };
  const got = {}; let allOk = true;
  for (const [id, c] of Object.entries(PLACES)) { await closeSheet(page); await tabTo(page, 'home'); await page.fill('#placeQuery', QUERY[id]); await sleep(250); await page.locator(`.search-hit[data-key="shop:${id}"]`).first().tap(); await page.waitForSelector('#modal[open]'); await sleep(200); const a = await copyBoth(); if (id === 'dahuchunSichuan') await shot(page, 'N3-new-branch-copy' + sfx);
    const other = await page.evaluate(k => { const bk = brandKey(k); const o = bk ? brands[bk].branches.filter(b => b[0] !== k).map(b => b[0] + '=' + nearbyPlaces[b[0]][3] + (document.querySelector('#body [data-id="' + b[0] + '"]') ? '' : '(링크 없음)')) : []; return o.join(' ; '); }, id);
    await closeSheet(page); await page.tap('[data-act=searchClear]'); const [stop, d] = STOPOF[id]; await page.tap(`#dates [data-id="${d}"]`); await sleep(150); await page.locator(`.rm-stop[data-id=${stop}]`).scrollIntoViewIfNeeded(); await page.tap(`.rm-stop[data-id=${stop}]`); await page.waitForSelector('#modal[open]'); await sleep(200);
    await page.evaluate(k => { const d = document.querySelector('#body .near-shop[data-key="' + k + '"]'); if (d) d.open = true; }, id); const btnSel = `#body .near-shop[data-key="${id}"] [data-act=near], #body .near-shop[data-key="${id}"] [data-act=food]`; await page.locator(btnSel).first().scrollIntoViewIfNeeded(); await page.locator(btnSel).first().tap(); await page.waitForFunction(k => sheet && sheet[1] === k, id); await sleep(200); const b = await copyBoth();
    got[id] = { a, b, other }; if (a[0] !== c.copyName || a[1] !== c.copyAddress || b[0] !== c.copyName || b[1] !== c.copyAddress || /링크 없음/.test(other) || other.includes('=' + c.copyAddress)) allOk = false; }
  await closeSheet(page); await page.tap('#dates [data-id="0"]');
  const meta = await page.evaluate(N => ({ groups: Object.entries(N).map(([id, p]) => shopMeta[id][0] === p.groupLabel).every(Boolean), tip: ['haidilaoBund', 'chageeZhengda', 'chageeDept', 'chageeYuyuan'].every(k => nearbyPlaces[k][4].includes('장소명을 복사해 고덕지도 검색창에 붙여넣으세요.') && !/브랜드|지점인지/.test(nearbyPlaces[k][4])), dept: (() => { showSheet('stop', 'nanjing'); const r = [...document.querySelectorAll('#body .near-shop')].map(d => d.dataset.pair); closeModal(); return r.every(x => x === 'check') && r.length; })(), yang: nearbyPlaces.yang[3].includes('299号'), holi: brands.holiland.aliases.includes('毛巾蛋糕') }), COPY.newPlaces);
  rec(G, `2절·5절 · 주소 교정 네 곳과 새 지점 네 곳의 복사값${offline ? '(비행기 모드)' : ''}`, '여덟 지점을 검색(새 별칭 포함)과 일정 상세의 후보 양쪽에서 열어 지점명·주소 16×2개가 구현자료 JSON의 고정값과 같음. 새 지점은 ‘우리 일정의 다른 지점’과 주소가 서로 다름(다후춘: 浙江中路136号 / 四川中路136号). 네 교정 지점의 설명은 ‘장소명을 복사해…’ 문장, 새 지점은 지정된 식당 그룹, 난징동루 후보 13곳을 제일백화점 안으로 표시하지 않음, 양스 훙이광장점은 299호 그대로, 毛巾蛋糕 별칭', Object.entries(got).map(([k, v]) => `${k}: ${v.a.join(' / ')}${JSON.stringify(v.a) === JSON.stringify(v.b) ? '' : ' ≠ ' + v.b.join(' / ')}${v.other ? ' ↔ ' + v.other : ''}`).join(' ‖ ') + ' · ' + JSON.stringify(meta), allOk && meta.groups && meta.tip && meta.dept === 13 && meta.yang && meta.holi);
  /* 2절 · 일정별 후보 83쌍 */
  const PAIRS = implJson('data/일정별후보.json'); const pr = await page.evaluate(P => { const bad = [], dupe = []; let n = 0; const stops = [...new Set(P.map(r => r.stop))]; for (const s of stops) { showSheet('stop', s); const b = document.getElementById('body'); const want = P.filter(r => r.stop === s); if (s === 'dinner1') { const ids = ['lamb', ...[...b.querySelectorAll('#altShops [data-id]')].map(x => x.dataset.id)]; for (const r of want) { if (ids.includes(r.destination)) n++; else bad.push(s + '>' + r.destination); } continue; } const seen = [...b.querySelectorAll('.place-story .near-shop')], meal = new Set(mealIdsOn(s)); for (const r of want) { if (meal.has(r.destination)) { /* v2.9: 끼니 후보는 끼니 칸(또는 점심 후보 줄)에 한 번 */ const c = [...b.querySelectorAll('.shop-card[data-id="' + r.destination + '"], .near-shop[data-key="' + r.destination + '"]')].length; if (c === 1) n++; else bad.push(s + '>' + r.destination + ' 끼니 칸 ' + c); continue; } const d = seen.filter(x => x.dataset.key === r.destination); if (d.length !== 1) { bad.push(s + '>' + r.destination + '×' + d.length); continue; } let h = d[0].previousElementSibling; while (h && h.tagName !== 'H3') h = h.previousElementSibling; const tag = d[0].querySelector('.pair-tag'); if (!h || h.textContent !== (r.label === '같은 건물' ? '같은 건물 안' : r.label) || (tag ? tag.textContent : '') !== r.detail) bad.push(s + '>' + r.destination + ' 제목/층'); else n++; } if (seen.length !== want.filter(r => !meal.has(r.destination)).length) dupe.push(s + ':' + seen.length + '/' + want.length); const ids = [...b.querySelectorAll('.place-story .near-shop')].map(x => x.dataset.key); if (/도보 \d+분|걸어서 \d+분/.test([...b.querySelectorAll('.near-shop[data-pair=check] summary')].map(x => x.textContent).join(' '))) bad.push(s + ' 도보 분'); if (b.querySelector('.picks-head')) dupe.push(s + ' 옛 묶음'); }
    showSheet('hotel', ''); const hotel = [...document.querySelectorAll('#body .near-shop')].map(d => d.dataset.key + ':' + d.dataset.pair).join(); showSheet('stop', 'home1'); const home1 = [...document.querySelectorAll('#body .near-shop')].map(d => d.dataset.key + ':' + d.dataset.pair).join(); showSheet('stop', 'pearl'); const pearl = [...document.querySelectorAll('#body .near-shop[data-pair=later]')].map(d => d.dataset.key).join(); closeModal(); return { n, bad, dupe, hotel, home1, pearl, stops: stops.length }; }, PAIRS);
  await page.evaluate(() => openSheet('stop', 'lunch1')); await sleep(250); await page.evaluate(() => { const h = document.querySelector('#body .plan-group'); if (h) h.scrollIntoView(); }); await sleep(150); await shot(page, 'N4-lunch-same-building-group' + sfx); await closeSheet(page);
  rec(G, `2절 · 일정별 후보 83쌍의 분류${offline ? '(비행기 모드)' : ''}`, '구현자료의 83쌍이 모두 그 일정 화면에 한 번씩, 표의 분류 제목 아래에 나오고(v2.9: 그 일정의 끼니 후보는 끼니 칸에 한 번) ‘같은 건물’인 곳에만 층수 표시. 표에 없는 후보·옛 ‘주변에서 더 고르기’ 묶음·도보 분 추정 없음. 호텔 주소와 첫날 22시 체크인은 bag의 분류를 재사용, 푸둥미술관·디즈니 스토어는 동방명주에서 ‘따로’', `일정 ${pr.stops}곳 · 일치 ${pr.n}/83 · 어긋남 ${pr.bad.length ? pr.bad.join() : 0} · 개수 다름 ${pr.dupe.length ? pr.dupe.join() : 0} · 호텔 ${pr.hotel} · home1 ${pr.home1} · 동방명주 따로 ${pr.pearl}`, PAIRS.length === 83 && pr.n === 83 && pr.bad.length === 0 && pr.dupe.length === 0 && pr.hotel === 'chicken:check,yang:check' && pr.home1 === pr.hotel && pr.pearl.split(',').sort().join() === 'disney,ytMuseum');

  /* 3절 · 교통 사진 6단계 · 연결 17쌍 */
  const PUB = implJson('data/공개사진출처.json'); const sha = f => crypto.createHash('sha256').update(fs.readFileSync(path.join(APP, f))).digest('hex');
  const pairsOpened = []; const perShop = {};
  for (const id of ['lamb', 'crab', 'ytGrand', 'firstTea']) { await openShop(page, id); const n = await page.locator('#body .menu-photo').count(); perShop[id] = n;
    for (let i = 0; i < n; i++) { const b = page.locator('#body .menu-photo').nth(i); await b.scrollIntoViewIfNeeded(); await b.tap(); await page.waitForFunction(() => sheet && sheet[0] === 'photos'); await sleep(450); const cur = await page.evaluate(async () => { const v = document.getElementById('photoView'), img = document.getElementById('photoRoll').children[Number(v.dataset.index)].querySelector('img'); await img.decode().catch(() => {}); const file = img.getAttribute('src'); return Object.keys(photoBank).find(k => photoBank[k].file === file) + (img.naturalWidth > 0 ? '' : '(깨짐)'); }); pairsOpened.push(id + '→' + cur); await page.tap('#modal [data-act=back]'); await page.waitForFunction(() => sheet && sheet[0] !== 'photos'); await sleep(200); } }
  await closeSheet(page); await tabTo(page, 'home'); await page.tap('#dates [data-id="0"]'); await sleep(150); await tapMapItem(page, 'maglev'); await page.waitForSelector('#body .ride-step'); await sleep(300);
  const stepMap = await page.evaluate(() => [...document.querySelectorAll('#body .ride-step')].map(s => s.dataset.step + '=' + (s.querySelector('.ride-photo') ? s.querySelector('.ride-photo').dataset.ridePhoto : '-')).join(' ')); const gallery = await page.evaluate(() => photosOf('maglev').join());
  const rn = await page.locator('#body .ride-photo .photo-step').count(); const credits = {};
  for (let i = 0; i < rn; i++) { const b = page.locator('#body .ride-photo .photo-step').nth(i); await b.scrollIntoViewIfNeeded(); const step = await b.evaluate(e => e.closest('.ride-step').dataset.step); await b.tap(); await page.waitForFunction(() => sheet && sheet[0] === 'photos'); await sleep(450); const cur = await page.evaluate(async () => { const v = document.getElementById('photoView'), fig = document.getElementById('photoRoll').children[Number(v.dataset.index)], img = fig.querySelector('img'); await img.decode().catch(() => {}); const file = img.getAttribute('src'); return [Object.keys(photoBank).find(k => photoBank[k].file === file) + (img.naturalWidth > 0 ? '' : '(깨짐)'), fig.querySelector('.photo-credit').textContent]; }); pairsOpened.push(step + '→' + cur[0]); credits[cur[0]] = cur[1]; if (cur[0] === 'east-nanjing-exit2') await shot(page, 'N5-exit2-photo-credit' + sfx); await page.tap('#modal [data-act=back]'); await page.waitForFunction(() => sheet && sheet[0] !== 'photos'); await sleep(200); }
  await page.locator('.ride-step[data-step="pvg-ticket"]').scrollIntoViewIfNeeded(); await shot(page, 'N5-ride-ticket-step' + sfx); const looks = await page.evaluate(() => [...document.querySelectorAll('#body .ride-photo')].map(r => r.dataset.ridePhoto + ':' + r.querySelector('.ride-look').textContent).join(' ‖ ')); await closeSheet(page);
  const shaOk = PUB.every(p => sha(p.file) === p.webp_sha256), credOk = PUB.every(p => { const c = credits[p.id] || ''; return c.includes(p.creator) && c.includes(p.date) && c.includes(p.license) && c.includes(p.changes); }), bank = await page.evaluate(() => Object.keys(photoBank).join());
  rec(G, `3절 · 교통 6단계 사진과 실제로 열리는 연결 17쌍${offline ? '(비행기 모드)' : ''}`, `단계 ID 순서 ${COPY.stagePhotos.map(s => s.id + '=' + s.photo).join(' ')}. 기존 갤러리 0~3번은 그대로이고 새 2장은 끝. 버튼을 하나씩 눌러 연 (지점·단계, 사진) 쌍은 메뉴·입구 11 + 교통 6 = 17쌍, 깨진 사진 없음, 확대 → 뒤로. 새 2장의 파일 SHA-256이 출처표와 같고 사진 화면에 저작자·촬영일·CC BY-SA 4.0·바꾼 점 표시. 발매기 사진은 2015년 촬영임을, 2번 출구 사진은 호텔 간판이 없음을 알림. 공개 사진 ID 39개(기존 37 + 2)`, `단계 ${stepMap} · 갤러리 ${gallery} · 연 쌍 ${pairsOpened.length}개 [${pairsOpened.join(', ')}] · SHA ${shaOk} · 출처 표시 ${credOk} (${(credits['maglev-ticket-machine'] || '').slice(0, 90)}) · 안내 ${looks.slice(0, 60)}… · 사진 ID ${bank.split(',').length}개`, stepMap === COPY.stagePhotos.map(s => s.id + '=' + s.photo).join(' ') && gallery === [...PROT.baseMaglevGallery, 'maglev-ticket-machine', 'east-nanjing-exit2'].join() && JSON.stringify(perShop) === '{"lamb":2,"crab":3,"ytGrand":3,"firstTea":3}' && pairsOpened.length === 17 && new Set(pairsOpened).size === 17 && !pairsOpened.some(x => /깨짐|undefined/.test(x)) && shaOk && credOk && /maglev-ticket-machine:[^‖]*2015년/.test(looks) && /east-nanjing-exit2:[^‖]*호텔 간판이 없어요/.test(looks) && bank === [...PROT.basePhotoIds, 'maglev-ticket-machine', 'east-nanjing-exit2'].join());

  /* 3절 · 가족 책 사진(시험용 공개 사진 예제로 저장소와 검증표를 주입) */
  const TABLE = implJson('tests/album-fixture/검증표.json'), DESIGN = implJson('tests/album-fixture/입력설계.json'), REAL = implJson('data/가족사진연결표.json');
  const entries = DESIGN.entries.map(e => ({ ...TABLE.find(r => r.id === e.id), bytesBase64: fs.readFileSync(path.join(IMPL, e.sourceFile)).toString('base64') })), good = Buffer.from(JSON.stringify({ ...DESIGN.header, entries }));
  await page.addInitScript(t => { window.__SH_TEST_FAM_TABLE = t; }, TABLE); await page.evaluate(() => new Promise(r => { const q = indexedDB.deleteDatabase('shTripFamilyPhotos'); q.onsuccess = q.onerror = q.onblocked = () => r(); })); await page.reload(); await page.waitForSelector('#nav button'); await sleep(400);
  const pickFile = async (name, buffer) => { await closeSheet(page); await tabTo(page, 'settings'); await page.locator('#setFam').scrollIntoViewIfNeeded(); const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.tap('#famImportBtn')]); await fc.setFiles({ name, mimeType: 'application/json', buffer }); await page.waitForFunction(() => !famBusy && document.getElementById('famStatus') && !document.getElementById('famStatus').hidden && !/확인하고 있어요/.test(document.getElementById('famStatus').textContent), null, { timeout: 60000 }); await sleep(300); return page.evaluate(() => document.getElementById('famCount').textContent + ' | ' + document.getElementById('famStatus').textContent); };
  await tabTo(page, 'settings'); const f0 = await page.evaluate(() => document.getElementById('famCount').textContent + ' | 앨범 ' + (() => { let n = 0; for (const d of days) for (const it of d.items) { showSheet('stop', it.id); n += document.querySelectorAll('#body .fam-album').length; } closeModal(); return n; })());
  const mk = fn => { const d = JSON.parse(good.toString()); fn(d); return Buffer.from(JSON.stringify(d)); };
  const bads = { '한 장 빠짐': mk(d => d.entries.pop()), '해시 불일치': mk(d => { d.entries[3].bytesBase64 = d.entries[4].bytesBase64; }), '같은 ID 두 번': mk(d => { d.entries[1] = { ...d.entries[0] }; }), '다른 여행': mk(d => { d.trip = 'tokyo'; }), '손상(JSON 아님)': Buffer.from('{broken'), '손상된 사진 바이트': mk(d => { d.entries[0].bytesBase64 = d.entries[0].bytesBase64.slice(0, 2000); }) };
  const badRes = {}; for (const [k, b] of Object.entries(bads)) badRes[k] = await pickFile('bad.json', b);
  const f1 = await pickFile('상하이_가족폰_책사진39장.json', good); await page.locator('#setFam').scrollIntoViewIfNeeded(); await shot(page, 'N6-family-photos-imported' + sfx); const off0 = await page.evaluate(() => document.getElementById('setOfflineBox').textContent.replace(/\s+/g, ' ').match(/\d+ \/ \d+/)?.[0] || '');
  const f2 = await pickFile('상하이_가족폰_책사진39장.json', good); const n2 = await page.evaluate(() => famBlobs.size);
  const afterBad = await pickFile('bad.json', bads['해시 불일치']); const n3 = await page.evaluate(() => famBlobs.size);
  await page.evaluate(() => { window.__idbOpen = IDBFactory.prototype.open; IDBFactory.prototype.open = function () { throw new DOMException('quota', 'QuotaExceededError'); }; }); const quota = await pickFile('상하이_가족폰_책사진39장.json', good); await page.evaluate(() => { IDBFactory.prototype.open = window.__idbOpen; }); const n4 = await page.evaluate(() => famBlobs.size);
  await page.reload(); await page.waitForSelector('#nav button'); await page.waitForFunction(() => famBlobs.size === 39, null, { timeout: 15000 }).catch(() => {}); await sleep(300); const n5 = await page.evaluate(() => famBlobs.size);
  const album = await page.evaluate(T => { const res = { miss: [], counts: {} }; const at = { stop: id => ['stop', id], near: id => [food[id] ? 'food' : 'near', id], food: id => ['food', id] }; const see = (ty, id, key) => { showSheet(ty, id); const ok = [...document.querySelectorAll('#body .fam-thumb')].some(b => b.dataset.key === key); return ok; };
    for (const r of T) for (const t of r.targets) { const [k, id] = t.split(':'); let ok; if (at[k]) ok = see(...at[k](id), r.id); else if (k === 'brand') ok = brands[id].branches.every(b => see(food[b[0]] ? 'food' : 'near', b[0], r.id)); else if (t === 'shop:dabaitu') ok = see('shoplist', '', r.id) && see('near', 'candy', r.id) && see('near', 'rtmart', r.id); else if (t === 'ride:maglev-board' || t === 'ref:airportMetro') ok = see('ride', '', r.id); else if (t === 'ref:teaBrands') ok = see('food', 'chagee', r.id) && [...document.querySelectorAll('#body .fam-album h3')].some(h => h.textContent.startsWith('다른 차 브랜드 간판')); else if (t === 'ref:zhouAccess') ok = see('stop', 'gozhou', r.id) && [...document.querySelectorAll('#body .fam-album h3')].some(h => h.textContent.startsWith('주가각역에서 마을로 올 때')); if (!ok) res.miss.push(r.id + '@' + t); }
    showSheet('near', 'lillianRiyue'); res.lillian = [...document.querySelectorAll('#body .fam-album h3')].map(h => h.textContent).join(); showSheet('stop', 'home1'); res.none = document.querySelectorAll('#body .fam-album').length; const m = mode; mode = 'kid'; showSheet('kid', 'tower'); res.kid = document.querySelectorAll('#body .fam-thumb').length; mode = m; showSheet('stop', 'tower'); res.adult = document.querySelectorAll('#body .fam-thumb').length; closeModal(); return res; }, TABLE);
  await closeSheet(page); await tabTo(page, 'plan'); await page.locator('.stop[data-id=bund]').scrollIntoViewIfNeeded(); await page.tap('.stop[data-id=bund]'); await page.waitForSelector('#body .fam-album'); await page.locator('#body .fam-album').scrollIntoViewIfNeeded(); await shot(page, 'N6-family-album-in-stop' + sfx);
  await page.locator('#body .fam-thumb').first().tap(); await page.waitForFunction(() => sheet && sheet[0] === 'famPhotos'); await sleep(400); const v1 = await page.evaluate(async () => { const img = document.querySelector('#photoRoll figure img'); await img.decode().catch(() => {}); return document.getElementById('photoCount').textContent + ' ' + (img.naturalWidth > 0) + ' ' + img.src.slice(0, 5) + ' ' + document.querySelectorAll('#photoRoll figure').length; }); await page.tap('#body [data-act=photoGo][data-id="1"]'); await sleep(500); const v2 = await page.textContent('#photoCount'); await page.tap('#body [data-act=photoGo][data-id="-1"]'); await sleep(500); const v3 = await page.textContent('#photoCount'); await shot(page, 'N6-family-photo-viewer' + sfx);
  await page.tap('#modal [data-act=back]'); await page.waitForFunction(() => sheet && sheet[0] === 'stop'); await sleep(200); const backOk = await page.evaluate(() => sheet.join(':') + ' ' + document.querySelectorAll('#body .fam-thumb').length); const urls = await page.evaluate(() => famUrls.length); await closeSheet(page); const urls2 = await page.evaluate(() => famUrls.length);
  const pub = (() => { const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.name === '.git' || e.name === 'test-results' || e.name === 'node_modules' ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]); const files = walk(APP); const hits = files.filter(f => /\.(js|json|html|md|py)$/.test(f) && /bytesBase64"\s*:\s*"[A-Za-z0-9+/]{200}|drive\.google\.com\/[^\s"']*(책|book)/i.test(fs.readFileSync(f, 'utf8'))); const real = new Set(REAL.map(r => r.sha256)); const bin = files.filter(f => /\.(webp|jpg|jpeg|png)$/.test(f) && real.has(crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex'))); return { files: files.length, hits: hits.map(f => path.relative(APP, f)), bin: bin.length, pre: precacheOf(APP).files.filter(f => real.has(f.sha256 || f[2] || '')).length }; })();
  await page.evaluate(() => new Promise(r => { famBlobs.clear(); const q = indexedDB.deleteDatabase('shTripFamilyPhotos'); q.onsuccess = q.onerror = q.onblocked = () => r(); })); await page.evaluate(() => { render(); });
  rec(G, `3절·5절 · 가족 책 사진 가져오기(시험용 공개 사진 39개로 대신)${offline ? '(비행기 모드)' : ''}`, "처음: ‘이 휴대폰에 저장한 가족 책 사진이 없어요.’이고 어느 일정에도 앨범 버튼 없음. 한 장 빠짐·해시 불일치·같은 ID 두 번·다른 여행·JSON 아님·손상된 바이트는 이유를 알리고 0장 그대로. 정상 파일: ‘가족 책 사진 39장을 이 휴대폰에 저장했어요.’, 다시 가져와도 39장, 그 뒤 손상 파일·저장 공간 오류에서도 39장 유지, 새로고침 뒤 39장. 연결표의 모든 대상(일정·지점·주문·브랜드 전 지점·다바이투·교통 단계·참조 3종)에서 열리고, 릴리안은 공통 예시로 표시, 대상이 아닌 일정에는 섹션 없음. 어른·아이 같은 사진, 확대·다음·이전·뒤로, 화면을 떠나면 Object URL 해제. 오프라인 필수 파일 수는 그대로, 배포 폴더에 가족 사진 바이트·base64·책 드라이브 링크 0개", `처음 ${f0} · 거부 ${Object.entries(badRes).map(([k, v]) => k + '→' + v.split(' | ')[1].slice(0, 26)).join(' ; ')} · 성공 ${f1} · 필수 파일 ${off0} · 다시 ${f2} (${n2}장) · 손상 뒤 ${n3}장 "${afterBad.split(' | ')[1].slice(0, 30)}" · 공간 오류 뒤 ${n4}장 "${quota.split(' | ')[1].slice(0, 30)}" · 새로고침 ${n5}장 · 빠진 연결 ${album.miss.length ? album.miss.join() : 0} · 릴리안 ${album.lillian} · 대상 아님 ${album.none} · 타워 어른 ${album.adult}/아이 ${album.kid} · 보기 ${v1} → ${v2} → ${v3} · 뒤로 ${backOk} · URL ${urls}→${urls2} · 배포 폴더 ${JSON.stringify(pub)}`, f0 === '이 휴대폰에 저장한 가족 책 사진이 없어요. | 앨범 0' && Object.values(badRes).every(v => v.startsWith('이 휴대폰에 저장한 가족 책 사진이 없어요.') && v.includes('그대로')) && f1 === '이 휴대폰에 저장한 가족 책 사진 39장 | 가족 책 사진 39장을 이 휴대폰에 저장했어요.' && f2 === f1 && n2 === 39 && n3 === 39 && n4 === 39 && quota.includes('저장하지 못했어요') && n5 === 39 && album.miss.length === 0 && album.lillian.includes('릴리안 공통 예시') && album.none === 0 && album.adult === album.kid && album.adult >= 1 && /^1 \/ \d+ true blob: /.test(v1) && v2.startsWith('2 /') && v3.startsWith('1 /') && backOk.startsWith('stop:bund ') && urls > 0 && urls2 === 0 && pub.hits.length === 0 && pub.bin === 0 && pub.pre === 0 && (!off0 || off0.split(' / ')[0] === off0.split(' / ')[1]));
  await tabTo(page, 'home');
}

/* 4절 · 메모·다음 일정·가져오기·지도의 잔여 오류를 같은 순서로 */
async function fixFlow(page, G, offline) {
  const sfx = offline ? '-offline' : '';
  await setMode(page, 'adult'); await tabTo(page, 'home');
  let answer = true; const dialogs = []; const onDialog = d => { dialogs.push(d.message().split('\n')[0]); return answer ? d.accept() : d.dismiss(); }; page.on('dialog', onDialog);
  const keep = await page.evaluate(() => [localStorage.getItem('shTripNotes'), localStorage.getItem('shTripTimes')]);
  await page.evaluate(() => { localStorage.removeItem('shTripNotes'); for (const k of Object.keys(noteDrafts)) delete noteDrafts[k]; noteDraftKeep(); render(); });
  const form = () => page.evaluate(() => { const t = document.getElementById('noteText'); return t ? [t.value, document.getElementById('noteShop').value, document.getElementById('noteAddr').value].join(' / ') : '(입력칸 없음)'; });
  const badgeOf = () => page.evaluate(() => [...document.querySelectorAll('.stop[data-id=lunch1] .memo-badge')].map(b => b.textContent).join() || '0');
  const viaMap = async () => { await closeSheet(page); await tabTo(page, 'home'); await page.tap('#dates [data-id="0"]'); await sleep(150); await page.locator('.field-shortcut[data-id=lunch1]').scrollIntoViewIfNeeded(); await page.tap('.field-shortcut[data-id=lunch1]'); await page.waitForSelector('#myNotes'); await sleep(150); };
  const viaPlan = async () => { await closeSheet(page); await tabTo(page, 'plan'); await page.locator('.stop[data-id=lunch1]').scrollIntoViewIfNeeded(); await page.tap('.stop[data-id=lunch1]'); await page.waitForSelector('#myNotes'); await sleep(150); };
  const toShop = async () => { await page.evaluate(() => { const d = document.querySelector('#body .near-shop[data-key=holiZhengda]'); d.open = true; }); const b = page.locator('#body .near-shop[data-key=holiZhengda] [data-act=near]').first(); await b.scrollIntoViewIfNeeded(); await b.tap(); await page.waitForFunction(() => sheet && sheet[0] === 'near' && sheet[1] === 'holiZhengda'); await sleep(200); };
  const backTo = async how => { if (how === 'app') await page.tap('#modal [data-act=back]'); else await page.goBack(); await page.waitForFunction(() => sheet && sheet[0] === 'stop' && sheet[1] === 'lunch1'); await sleep(250); };
  const WANT = '수건케이크 / 홀리랜드 / 正大广场';
  /* 오류 1 — 지도에서: 12.26 홈 → 점심 주문하기 → 메모 추가 → 세 칸 입력 → 홀리랜드 정대광장점 → 뒤로 */
  await viaMap(); await page.locator('#myNotes [data-act=noteAdd]').scrollIntoViewIfNeeded(); await page.tap('#myNotes [data-act=noteAdd]'); await page.waitForSelector('#noteText');
  await page.fill('#noteText', '수건케이크'); await page.fill('#noteShop', '홀리랜드'); await page.fill('#noteAddr', '正大广场');
  await toShop(); const shopTitle = await page.textContent('#body h2'); await backTo('app'); const a1 = await form(); await page.locator('#noteForm').scrollIntoViewIfNeeded(); await shot(page, 'W1-draft-after-shop-and-back' + sfx);
  await toShop(); await backTo('browser'); const a2 = await form(); await page.goForward(); await page.waitForFunction(() => sheet && sheet[1] === 'holiZhengda'); await sleep(200); await page.goBack(); await page.waitForFunction(() => sheet && sheet[1] === 'lunch1'); await sleep(250); const a2f = await form();
  await closeSheet(page); const toast1 = await page.textContent('#toast'); await tabTo(page, 'plan'); const badge0 = await badgeOf();
  await viaPlan(); const a3 = await form(); const hint = await page.evaluate(() => !!document.getElementById('noteDraftHint'));
  await toShop(); await backTo('browser'); const a4 = await form();
  await page.reload(); await page.waitForSelector('#myNotes'); await sleep(250); const a5 = await form(); const store = await page.evaluate(() => Object.keys(sessionStorage).filter(k => k.startsWith('shTripNoteDraft:')).join() + ' / localStorage ' + Object.keys(localStorage).filter(k => /NoteDraft/.test(k)).length);
  rec(G, `4절 오류 1 · 작성 중 매장 상세 왕복${offline ? '(비행기 모드)' : ''}: 지도와 시간표에서 점심 메모에 ‘수건케이크 / 홀리랜드 / 正大广场’ 입력 → 지점 열기 → 뒤로`, '고치기 전(v2.7 실배포): 안내 없이 ‘메모 추가’만 남고 문장이 사라짐. 고친 뒤: 앱 뒤로·브라우저 뒤로·앞으로 갔다 뒤로 모두 세 칸이 그대로, 닫아도 초안으로 남고(저장 전 배지 0) 시간표에서 다시 열어도·매장 왕복 뒤에도·새로고침 뒤에도 그대로. 초안은 탭의 sessionStorage에 여행/일정/new 키로 저장, 확인 창 없음', `매장 ${shopTitle} · 앱 뒤로 [${a1}] · 브라우저 뒤로 [${a2}] · 앞으로→뒤로 [${a2f}] · 닫기 안내 "${toast1}" · 저장 전 배지 ${badge0} · 시간표에서 다시 열기 [${a3}] 안내줄 ${hint} · 시간표 경로 매장 왕복 [${a4}] · 새로고침 [${a5}] · 키 ${store} · 확인 창 ${dialogs.length}번`, [a1, a2, a2f, a3, a4, a5].every(x => x === WANT) && toast1.includes('그대로 뒀어요') && badge0 === '0' && hint && store === 'shTripNoteDraft:shanghai-family-2026-12-26:lunch1:new / localStorage 0' && dialogs.length === 0);
  /* 빈 본문 · 저장 공간 부족 뒤 브라우저 뒤로 */
  await page.fill('#noteText', '   '); await page.tap('#myNotes [data-act=noteSave]'); await sleep(200); const e1 = await page.evaluate(() => ({ err: document.getElementById('noteError').textContent, hidden: document.getElementById('noteError').hidden, n: noteAll().length })); const b1 = await form();
  await page.fill('#noteText', '수건케이크 두 개');
  await page.evaluate(() => { window.__set = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new DOMException('quota', 'QuotaExceededError'); }; });
  await page.fill('#noteAddr', '正大广场3F'); await page.tap('#myNotes [data-act=noteSave]'); await sleep(250); const e2 = await page.evaluate(() => ({ err: document.getElementById('noteError').textContent, hidden: document.getElementById('noteError').hidden, n: noteAll().length, open: !!document.getElementById('noteText') })); await page.locator('#noteError').scrollIntoViewIfNeeded(); await shot(page, 'W2-save-failed-form-kept' + sfx);
  await page.goBack(); await page.waitForFunction(() => !document.getElementById('modal').open); await sleep(250); const afterBack = await page.evaluate(() => (sheet ? 'sheet 열림' : '상세 닫힘') + ' / 초안 ' + (noteDrafts.lunch1 ? noteDrafts.lunch1.text + '·' + noteDrafts.lunch1.addr : '없음') + ' / 기록 ' + JSON.stringify(history.state.sheets));
  await page.locator('.stop[data-id=lunch1]').tap(); await page.waitForSelector('#myNotes'); await sleep(200); const b2 = await form();
  await toShop(); await backTo('app'); const b3 = await form();
  await page.evaluate(() => { Storage.prototype.setItem = window.__set; }); await page.tap('#myNotes [data-act=noteSave]'); await page.waitForFunction(() => !document.getElementById('noteText')); await sleep(200);
  const saved = await page.evaluate(() => JSON.stringify(noteAll().map(n => [n.stop, n.text, n.shop, n.addr])) + ' 초안 ' + JSON.stringify(Object.keys(noteDrafts)) + ' ' + Object.keys(sessionStorage).filter(k => k.startsWith('shTripNoteDraft:')).length); await closeSheet(page); const badge1 = await badgeOf();
  rec(G, `4절 오류 1 · 빈 본문·저장 공간 부족 뒤 브라우저 뒤로${offline ? '(비행기 모드)' : ''}`, '빈 본문 저장 → 이유를 알리고 상점·주소가 남은 편집 화면 그대로. 저장 공간 오류(초안 저장도 실패) → 실패를 알리고 편집 화면 그대로. 그 상태에서 브라우저 뒤로 → 화면은 실제로 닫히고(기록과 화면 일치) 적은 글은 메모리의 초안으로 남아 다시 열면(매장 왕복 뒤에도) 그대로, 저장 공간이 돌아오면 한 번에 저장되고 초안은 비워지며 배지 1', `빈 본문: "${e1.err}" 저장 ${e1.n}개 [${b1}] · 공간 오류: "${e2.err.slice(0, 24)}…" 편집칸 ${e2.open} 저장 ${e2.n}개 · 브라우저 뒤로: ${afterBack} · 다시 열기 [${b2}] · 매장 왕복 [${b3}] · 재시도 ${saved} · 배지 ${badge1}`, !e1.hidden && e1.err.includes('적어 주세요') && e1.n === 0 && b1.endsWith('/ 홀리랜드 / 正大广场') && !e2.hidden && e2.err.includes('저장하지 못했어요') && e2.open && e2.n === 0 && afterBack === '상세 닫힘 / 초안 수건케이크 두 개·正大广场3F / 기록 []' && b2 === '수건케이크 두 개 / 홀리랜드 / 正大广场3F' && b3 === b2 && saved === '[["lunch1","수건케이크 두 개","홀리랜드","正大广场3F"]] 초안 [] 0' && badge1 === '메모 1개');
  /* 기존 메모 수정 중 왕복 · 작성 취소 */
  await viaPlan(); await page.locator('#myNotes .note-item [data-act=noteEdit]').first().tap(); await page.waitForSelector('#noteText'); await page.fill('#noteText', '수건케이크 두 개 → 세 개'); await toShop(); await backTo('browser'); const c1 = await form(); const acts = await page.evaluate(() => document.querySelectorAll('#myNotes [data-act=noteAdd], #myNotes .note-item [data-act=noteEdit]').length + '/' + document.querySelector('#myNotes [data-act=noteCancel]').textContent + '/' + Object.keys(sessionStorage).filter(k => k.startsWith('shTripNoteDraft:')).map(k => k.split(':').slice(2, 3) + (k.endsWith(':new') ? ':new' : ':id')).join());
  answer = false; await page.tap('#myNotes [data-act=noteCancel]'); await sleep(200); const c2 = await form(); answer = true; await page.tap('#myNotes [data-act=noteCancel]'); await sleep(250); const c3 = await page.evaluate(() => (document.getElementById('noteText') ? '편집 중' : '편집 끝') + ' / ' + noteAll()[0].text + ' / ' + Object.keys(noteDrafts).length); await closeSheet(page);
  rec(G, '4절 오류 1 · 저장한 메모를 수정하다가 매장 왕복 · 작성 취소', '수정 중인 글(메모 ID 키의 초안)이 왕복 뒤에도 그대로이고 저장된 원문은 바뀌지 않음. ‘작성 취소’는 버릴지 한 번 묻고, ‘계속 작성’을 고르면 그대로, ‘버리기’를 고르면 저장돼 있던 내용으로 돌아감', `왕복 뒤 [${c1}] · 다른 편집 버튼/취소 버튼/초안 키 ${acts} · 계속 작성 [${c2}] · 버린 뒤 ${c3} · 확인 창 ${dialogs.join(' | ')}`, c1.startsWith('수건케이크 두 개 → 세 개 /') && acts === '0/작성 취소/lunch1:id' && c2 === c1 && c3 === '편집 끝 / 수건케이크 두 개 / 0' && dialogs.length === 2 && dialogs.every(d => d.includes('버릴까요')));
  await page.evaluate(() => { localStorage.removeItem('shTripNotes'); render(); });

  /* 오류 2 — 다음 일정 */
  const nextOf = async (how, id) => { await closeSheet(page); if (how === 'map') { await tabTo(page, 'home'); await page.tap('#dates [data-id="0"]'); await sleep(150); await tapMapItem(page, id); } else { await tabTo(page, 'plan'); await page.locator(`.stop[data-id=${id}]`).scrollIntoViewIfNeeded(); await page.tap(`.stop[data-id=${id}]`); } await page.waitForSelector('#modal[open]'); await sleep(200); return page.evaluate(() => { const n = document.getElementById('nextStop'); return (document.querySelector('#body .kicker') || {}).textContent + ' ⇒ ' + (n ? n.querySelector('b').textContent : '(줄 없음)'); }); };
  const h1 = await nextOf('plan', 'home1'); await page.evaluate(() => { const n = document.getElementById('nextStop'); if (n) n.scrollIntoView({ block: 'center' }); }); await sleep(150); await shot(page, 'W3-night-checkin-next' + sfx);
  const h2 = await nextOf('map', 'home1'), g1 = await nextOf('plan', 'bag'), g2 = await nextOf('map', 'bag');
  await closeSheet(page); await page.evaluate(() => openSheet('hotel', '')); await sleep(250); const hotelNext = await page.evaluate(() => document.getElementById('sheetTitle').textContent + ' ⇒ 다음 일정 줄 ' + document.querySelectorAll('#nextStop, .next-stop').length + '개'); await closeSheet(page);
  const ends = await page.evaluate(() => days.map(d => { const last = dayOrder(d).pop(); showSheet('stop', last.id); const n = document.getElementById('nextStop'); return last.id + ':' + (n ? n.querySelector('b').textContent : '(줄 없음)'); }).join(' | ')); const opt = await page.evaluate(() => { const o = days.flatMap(d => d.items.filter(i => i.optional).map(i => { showSheet('stop', i.id); const n = document.getElementById('nextStop'); const ord = dayOrder(d), k = ord.findIndex(x => x.id === i.id); /* v2.9.1: 퍼레이드·야간 공연은 12월 28일 방문 순서 안에 있어 그 순서의 다음 일정 */ const want = k >= 0 ? ord[k + 1] : ord.find(x => getTime(x).localeCompare(getTime(i)) > 0); return i.id + '@' + getTime(i) + '→' + (n ? n.dataset.next : '없음') + (n && n.dataset.next === (want ? want.id : '') ? '' : '(기대 ' + (want && want.id) + ')'); })); closeModal(); return o.join(' '); });
  rec(G, `4절 오류 2 · 첫날 22:00 ‘호텔 복귀’의 다음 일정${offline ? '(비행기 모드)' : ''}`, "고치기 전(v2.7 실배포): 22:00 호텔 복귀와 공통 ‘호텔 주소’에 ‘다음 일정 12:00 루자주이 · 정대광장’. 고친 뒤: 밤 체크인(home1)은 시간표·지도 어느 쪽에서 열어도 ‘오늘 일정 끝’, 낮 짐 맡기기(bag)는 12:00 정대광장, 공통 호텔 주소에는 다음 일정 줄 0개. 나머지 날의 마지막 일정도 ‘오늘 일정 끝’, 선택 공연에서 열면 그 뒤의 첫 필수 일정", `시간표 home1: ${h1} · 지도 home1: ${h2} · 시간표 bag: ${g1} · 지도 bag: ${g2} · ${hotelNext} · 날짜별 마지막 ${ends} · 선택 일정 ${opt}`, h1.startsWith('22:00') && h1.endsWith('⇒ 오늘 일정 끝') && h2 === h1 && /^11:40.*⇒ 12:00 루자주이 · 정대광장$/.test(g1) && g2 === g1 && hotelNext === '호텔 주소 ⇒ 다음 일정 줄 0개' && ends.split(' | ').length === 4 && ends.split(' | ').every(x => x.endsWith(':오늘 일정 끝')) && opt.length > 0 && !opt.includes('기대'));
  await viaPlan(); await page.evaluate(() => { [...document.querySelectorAll('#body details.edit')].forEach(d => { if (d.querySelector('#edtime')) d.open = true; }); }); await page.fill('#edtime', '15:30'); await page.tap('[data-act=saveTime]'); await sleep(300); await closeSheet(page);
  const order = await page.evaluate(() => { const rows = [...document.querySelectorAll('#plan0 > .stop')].map(b => b.dataset.id); const chain = {}; for (const id of ['bag', 'pearl', 'tower', 'lunch1']) { showSheet('stop', id); const n = document.getElementById('nextStop'); chain[id] = n ? n.dataset.next : null; } closeModal(); const fromRows = {}; for (const id of Object.keys(chain)) fromRows[id] = rows[rows.indexOf(id) + 1]; return { rows: rows.join('>'), chain, fromRows }; });
  await viaPlan(); await page.evaluate(() => { [...document.querySelectorAll('#body details.edit')].forEach(d => { if (d.querySelector('#edtime')) d.open = true; }); }); await page.tap('[data-act=resetTime]'); await sleep(250); await closeSheet(page);
  const back = await page.evaluate(() => { showSheet('stop', 'bag'); const n = document.getElementById('nextStop').dataset.next; closeModal(); return n; });
  rec(G, '4절 오류 2 · 점심 시각을 15:30으로 옮긴 날의 다음 일정', '네 일정의 ‘다음 일정’이 시간표에 보이는 순서(바꾼 시각 기준, 같은 시각이면 원래 순서)의 바로 다음 줄과 같음: 점심(15:30)은 52층 서점(15:00) 뒤로 가고 짐 맡기기의 다음은 더 이상 점심이 아님. 시각을 되돌리면 짐 맡기기 → 정대광장 점심 (앞선 시험이 다른 일정의 시각을 바꿔 둔 상태에서도 같은 규칙)', `시간표 ${order.rows} · 상세 ${JSON.stringify(order.chain)} · 되돌린 뒤 bag→${back}`, JSON.stringify(order.chain) === JSON.stringify(order.fromRows) && order.rows.split('>').indexOf('lunch1') > order.rows.split('>').indexOf('tower') && order.chain.bag !== 'lunch1' && order.chain.tower === 'lunch1' && back === 'lunch1');

  /* 오류 3 — tests/01~05 */
  const T = n => fs.readFileSync(path.join(IMPL, 'tests', n));
  const imp = async (name, buffer) => { await closeSheet(page); await tabTo(page, 'settings'); const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.tap('#setNotes [data-act=noteImport]')]); await fc.setFiles({ name, mimeType: 'application/json', buffer }); await page.waitForFunction(() => sheet && sheet[0] === 'noteImport'); await sleep(200); return page.evaluate(() => ({ sum: ((document.getElementById('noteImportSum') || {}).innerText || '').replace(/\s*\n\s*/g, ' · '), err: (document.getElementById('noteImportError') || {}).textContent || '', conflicts: document.querySelectorAll('.note-conflict').length, preview: (document.getElementById('noteImportPreview') || {}).textContent || '' })); };
  const apply = async () => { await page.locator('#noteImportGo').scrollIntoViewIfNeeded(); await page.tap('#noteImportGo'); await sleep(350); };
  const stored = () => page.evaluate(() => noteAll().map(n => [n.id, n.text, n.shop, n.addr].join('/')).join(' || ') || '(없음)');
  const r1 = await imp('01_동일중복.json', T('01_동일중복.json')); await apply(); const s1 = await stored(); const r1b = await imp('01_동일중복.json', T('01_동일중복.json')); await apply(); const s1b = await stored();
  rec(G, `4절 오류 3 · tests/01 한 파일 안의 같은 ID·같은 내용, 그리고 같은 파일 다시 가져오기${offline ? '(비행기 모드)' : ''}`, '고치기 전: 빈 저장소에서 ‘새 메모 2개’. 고친 뒤: 빈 기기에 한 건만 추가(되풀이 1개로 알림). 같은 파일을 다시 가져오면 이미 같은 메모 1개, 새로 0개, 저장은 한 건 그대로', `${r1.sum} · 저장 ${s1} → 다시: ${r1b.sum} · ${s1b === s1 ? '그대로' : s1b}`, /새로 넣을 메모 1개/.test(r1.sum) && /되풀이된 메모 1개/.test(r1.sum) && s1 === 'qa-note-01/수건케이크 예약/홀리랜드/주소 A' && /새로 넣을 메모 0개/.test(r1b.sum) && /이미 같은 메모 1개/.test(r1b.sum) && s1b === s1);
  await page.evaluate(() => { localStorage.removeItem('shTripNotes'); }); const r2 = await imp('02_파일내충돌.json', T('02_파일내충돌.json')); await page.locator('#noteImportSum').scrollIntoViewIfNeeded(); await shot(page, 'W4-import-file-clash' + sfx); await apply(); const s2 = await stored();
  rec(G, '4절 오류 3 · tests/02 한 파일 안의 같은 ID·다른 내용', '충돌 난 qa-note-01은 넣지 않고(개수 표시) qa-note-02 한 건만 추가. 입력 순서로 덮지 않음', `${r2.sum} · 저장 ${s2}`, /새로 넣을 메모 1개/.test(r2.sum) && /내용이 엇갈린 메모 1개/.test(r2.sum) && r2.conflicts === 0 && s2 === 'qa-note-02/수건케이크 예약/홀리랜드/주소 A');
  await page.evaluate(() => { localStorage.removeItem('shTripNotes'); }); await imp('01_동일중복.json', T('01_동일중복.json')); await apply();
  const r3 = await imp('03_주소만다름.json', T('03_주소만다름.json')); const cf = await page.evaluate(() => { const c = document.querySelector('.note-conflict'); return { stop: c.querySelector('.muted').textContent, diff: c.querySelector('.cf-what').dataset.diff, opts: [...c.querySelectorAll('[data-act=notePick]')].map(b => b.dataset.side + '=' + [...b.querySelectorAll('.cf-line')].map(l => (l.classList.contains('cf-diff') ? '*' : '') + l.querySelector('span').textContent).join('/') + (b.getAttribute('aria-pressed') === 'true' ? ' ✓' : '')), result: c.querySelector('.cf-result').textContent }; });
  await page.locator('.note-conflict').scrollIntoViewIfNeeded(); await shot(page, 'W4-import-address-conflict' + sfx); await apply(); const s3a = await stored();
  await imp('03_주소만다름.json', T('03_주소만다름.json')); await page.tap('.note-conflict [data-side=file]'); await sleep(200); const cf2 = await page.evaluate(() => document.querySelector('.cf-result').textContent + ' // ' + document.getElementById('noteImportPreview').textContent); await page.locator('#noteImportPreview').scrollIntoViewIfNeeded(); await shot(page, 'W4-import-pick-preview' + sfx);
  /* 미리보기를 연 상태에서 다른 탭이 고침 → 다시 고르게 */
  const tab2 = await page.context().newPage(); await tab2.goto(page.url().split('#')[0]); await tab2.waitForSelector('#nav button'); await tab2.evaluate(() => { noteWrite(noteAll().map(n => n.id === 'qa-note-01' ? { ...n, addr: '주소 C(다른 탭)', updated: '2026-12-03T00:00:00Z' } : n)); }); await tab2.close();
  await apply(); const re = await page.evaluate(() => ({ open: !!(sheet && sheet[0] === 'noteImport'), toast: document.getElementById('toast').textContent, mine: [...document.querySelectorAll('.note-conflict [data-side=mine] .cf-line span')].map(s => s.textContent).join('/'), pick: noteImportState.pick['qa-note-01'] })); const s3b = await stored();
  /* 저장 실패 → 미리보기 유지 → 재시도 */
  await page.tap('.note-conflict [data-side=file]'); await sleep(200); await page.evaluate(() => { window.__set = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new DOMException('quota', 'QuotaExceededError'); }; }); await apply(); const failed = await page.evaluate(() => (sheet && sheet[0] === 'noteImport' ? '미리보기 유지' : '닫힘') + ' / ' + document.getElementById('toast').textContent.slice(0, 12) + ' / ' + noteImportState.pick['qa-note-01']); const s3c = await stored(); await page.evaluate(() => { Storage.prototype.setItem = window.__set; }); await apply(); const s3d = await stored();
  rec(G, `4절 오류 3 · tests/03 본문은 같고 주소만 다른 메모(01을 넣은 기기)${offline ? '(비행기 모드)' : ''}`, "고치기 전: 충돌 1건으로 세지만 어느 쪽 상점·주소도 보이지 않음. 고친 뒤: 일정명과 ‘주소 A’·‘주소 B’가 양쪽에 보이고 다른 값에 표시(*), 초기 선택은 ‘이 휴대폰’(그대로 확정하면 주소 A 유지). ‘파일’을 고르면 남는 내용 미리보기. 미리보기를 연 채 다른 탭에서 고치면 덮지 않고 그 행을 다시 고르게 함. 저장 실패 때는 미리보기·선택·원본 그대로, 다시 누르면 한 번의 저장으로 반영", `${r3.sum} · ${cf.stop} [${cf.diff}] · ${cf.opts.join(' ; ')} · 초기 선택 확정 뒤 ${s3a} → 파일 선택: ${cf2} · 다른 탭 수정 뒤 확정: 화면 ${re.open ? '그대로' : '닫힘'} "${re.toast.slice(0, 22)}…" 이 휴대폰 값 ${re.mine} 선택 ${re.pick} 저장 ${s3b} · 저장 실패: ${failed} 저장 ${s3c === s3b ? '그대로' : s3c} → 재시도 ${s3d}`, r3.conflicts === 1 && cf.stop === '루자주이 · 정대광장' && cf.diff === 'addr' && cf.opts[0] === 'mine=수건케이크 예약/홀리랜드/*주소 A ✓' && cf.opts[1] === 'file=수건케이크 예약/홀리랜드/*주소 B' && s3a === 'qa-note-01/수건케이크 예약/홀리랜드/주소 A' && cf2.includes('남는 내용(파일): 수건케이크 예약 · 상점 홀리랜드 · 주소 주소 B') && cf2.includes('메모는 1개') && re.open && re.toast.includes('다시 비교') && re.mine.endsWith('주소 C(다른 탭)') && re.pick === 'mine' && s3b.endsWith('주소 C(다른 탭)') && failed.startsWith('미리보기 유지 / 저장하지 못했어요') && failed.endsWith('file') && s3c === s3b && s3d === 'qa-note-01/수건케이크 예약/홀리랜드/주소 B');
  const before45 = await stored(); const r4 = await imp('04_다른여행.json', T('04_다른여행.json')); const r5 = await imp('05_다른일정.json', T('05_다른일정.json')); await apply(); const s5 = await stored();
  const longId = Buffer.from(JSON.stringify({ trip: 'shanghai-family-2026-12-26', format: 1, kind: 'schedule-notes', notes: [{ id: 'qa-note-01' + 'x'.repeat(40), stop: 'lunch1', text: '<img src=x onerror=window.__xss=1>긴 ID', shop: '', addr: '', updated: '' }, { id: 'qa-html', stop: 'lunch1', text: '<b>굵게</b>', shop: '<i>상점</i>', addr: '', updated: '' }] })); const r6 = await imp('<b>이름</b>.json', longId); await apply(); const s6 = await stored(); await viaPlan(); const safe = await page.evaluate(() => document.querySelectorAll('#myNotes .note-text b, #myNotes .note-extra i, #myNotes img').length + '/' + (window.__xss || 0) + '/' + document.querySelectorAll('#myNotes .note-item').length); await closeSheet(page);
  rec(G, '4절 오류 3 · tests/04 다른 여행 · tests/05 모르는 일정 · 긴 ID와 꺾쇠 글자', '다른 여행(singapore-family) 파일은 전체 거부, 모르는 일정의 메모 한 건은 제외하고 저장은 그대로. 40자를 넘는 ID는 잘라서 기존 메모와 합치지 않고 읽을 수 없는 항목으로 뺌. 메모·상점·파일명의 꺾쇠는 글자로만 보이고 실행되지 않음', `04: ${r4.err} · 05: ${r5.sum} 저장 ${s5 === before45 ? '그대로' : s5} · 긴 ID: ${r6.sum} → ${s6.split(' || ').length}건 · 태그/실행/메모 ${safe}`, r4.err.includes('다른 여행(singapore-family)') && /없는 일정의 메모 1개/.test(r5.sum) && /새로 넣을 메모 0개/.test(r5.sum) && s5 === before45 && /읽을 수 없는 항목 1개/.test(r6.sum) && /새로 넣을 메모 1개/.test(r6.sum) && s6.startsWith('qa-note-01/수건케이크 예약/홀리랜드/주소 B') && s6.includes('qa-html/<b>굵게</b>/<i>상점</i>/') && safe === '0/0/2');
  await page.evaluate(k => { if (k[0] === null) localStorage.removeItem('shTripNotes'); else localStorage.setItem('shTripNotes', k[0]); if (k[1] === null) localStorage.removeItem('shTripTimes'); else localStorage.setItem('shTripTimes', k[1]); render(); }, keep);

  /* 오류 5 — 지도 이동선·화살촉·이름표 */
  const contrast = {}; let layout = [];
  for (const m of ['adult', 'kid']) { await setMode(page, m); await tabTo(page, 'home');
    for (let d = 0; d < 4; d++) { await page.tap(`#dates [data-id="${d}"]`); await sleep(250); await page.evaluate(async () => { const b = document.querySelector('.rm-band'); if (b) { const u = getComputedStyle(b).backgroundImage.slice(5, -2); const i = new Image(); i.src = u; await i.decode().catch(() => {}); } });
      const box = await page.evaluate(() => { const r = document.getElementById('routeMap').getBoundingClientRect(); return { x: r.left + window.scrollX, y: r.top + window.scrollY, w: r.width, h: r.height }; });
      await page.evaluate(() => { for (const e of document.querySelectorAll('.bottomwrap, #dates')) e.style.visibility = 'hidden'; });
      const png = await page.screenshot({ fullPage: true, clip: { x: box.x, y: box.y, width: box.w, height: box.h }, scale: 'css' }); await page.evaluate(() => { for (const e of document.querySelectorAll('.bottomwrap, #dates')) e.style.visibility = ''; });
      const r = await page.evaluate(async b64 => { const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode(); const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0); const px = (x, y) => g.getImageData(Math.round(x), Math.round(y), 1, 1).data; const lumc = p => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(p[0]) + 0.7152 * f(p[1]) + 0.0722 * f(p[2]); }; const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        const map = document.getElementById('routeMap').getBoundingClientRect(); const rects = [...document.querySelectorAll('#routeMap .rm-pin, #routeMap .rm-label, #routeMap .rm-chip, #routeMap .rm-num')].map(e => e.getBoundingClientRect()); const covered = (x, y) => rects.some(r => map.left + x > r.left - 4 && map.left + x < r.right + 4 && map.top + y > r.top - 4 && map.top + y < r.bottom + 4); let min = 99, n = 0, sum = 0, darkBg = 0;
        for (const ln of document.querySelectorAll('.rm-path line')) { const x1 = +ln.getAttribute('x1'), y1 = +ln.getAttribute('y1'), x2 = +ln.getAttribute('x2'), y2 = +ln.getAttribute('y2'), len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len;
          for (let s = 0.5; s < len - 26; s += 9) { const x = x1 + ux * s, y = y1 + uy * s; if (covered(x, y) || covered(x - uy * 9, y + ux * 9) || covered(x + uy * 9, y - ux * 9)) continue; let dot = 1; for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) dot = Math.min(dot, lumc(px(x + dx, y + dy))); const halo = Math.min(lumc(px(x - uy * 2.5, y + ux * 2.5)), lumc(px(x + uy * 2.5, y - ux * 2.5))); const bg = Math.min(lumc(px(x - uy * 9, y + ux * 9)), lumc(px(x + uy * 9, y - ux * 9))); const k = ratio(dot, halo); min = Math.min(min, k); sum += k; n++; if (bg < 0.5) darkBg++; } }
        const col = s => { const m = s.match(/[\d.]+/g).map(Number); return m; }; let text = 99; for (const e of document.querySelectorAll('#routeMap .rm-label time, #routeMap .rm-label b, #routeMap .rm-label small, #routeMap .rm-chip-text time, #routeMap .rm-chip-text b')) { let bgEl = e, bg = null; while (bgEl && !bg) { const c2 = getComputedStyle(bgEl).backgroundColor; if (c2 && !/rgba\(0, 0, 0, 0\)|transparent/.test(c2)) bg = col(c2); bgEl = bgEl.parentElement; } const fg = col(getComputedStyle(e).color); if (bg) text = Math.min(text, ratio(lumc(fg), lumc(bg))); }
        const mk = document.querySelector('#rm-arrow'); const st = getComputedStyle(document.querySelector('.rm-lines')); const over = [...document.querySelectorAll('#routeMap .rm-stop, #routeMap .rm-chip')].filter(e => { const r = e.getBoundingClientRect(); return r.left < map.left - 1 || r.right > map.right + 1; }).length;
        return { min: +min.toFixed(2), avg: +(sum / Math.max(1, n)).toFixed(2), n, darkBg, text: +text.toFixed(2), arrow: mk ? [...mk.querySelectorAll('path')].map(p => p.getAttribute('stroke')).join('+') : '', lines: document.querySelector('.rm-halo').getAttribute('stroke') + '/' + document.querySelector('.rm-halo').getAttribute('stroke-width') + ' ' + document.querySelector('.rm-path').getAttribute('stroke') + '/' + parseFloat(document.querySelector('.rm-path').getAttribute('stroke-width')) + ' ' + document.querySelector('.rm-path').getAttribute('stroke-dasharray'), pe: st.pointerEvents + '/' + getComputedStyle(document.querySelector('.rm-art')).pointerEvents, over, hs: document.documentElement.scrollWidth > window.innerWidth }; }, png.toString('base64'));
      contrast[m + (d + 1)] = r; await page.evaluate(() => { const l = document.querySelectorAll('.rm-stop')[3]; if (l) l.scrollIntoView({ block: 'center' }); }); await sleep(200); await shot(page, `W7-map-arrows-${m}-day${d + 1}` + sfx);
      if (m === 'adult') { const l = page.locator('.rm-stop').nth(3); const id = await l.getAttribute('data-id'); await l.tap(); await page.waitForSelector('#modal[open]'); layout.push(await page.evaluate(x => sheet && sheet[1] === x, id)); await closeSheet(page); }
    } }
  await setMode(page, 'adult'); await tabTo(page, 'home'); await page.tap('#dates [data-id="0"]');
  const cv = Object.values(contrast);
  rec(G, `4절 오류 5 · 지도 이동선·화살촉·이름표${offline ? '(비행기 모드)' : ''}`, '그림 농도 45/42/45/45%와 한 장으로 이어진 배치 그대로. 같은 좌표에 아이보리(#fff9ee) 6px 아래 선과 진한 갈색(#502a20) 2.5px 점선(간격 1 8 그대로), 화살촉도 밝은 테두리+진한 선, 두 레이어 모두 pointer-events:none. 360px 어른·아이 4일 8장에서 가리지 않은 모든 점(v2.10부터 선 가운데는 이동 버튼이 덮음)이 맞닿은 밝은 선과 3:1 이상, 이름표 글자/바탕 4.5:1 이상, 버튼 잘림·가로 스크롤 없이 지도 아이콘 터치로 상세 열림', Object.entries(contrast).map(([k, v]) => `${k}: 선 최소 ${v.min}:1 평균 ${v.avg}:1 (점 ${v.n}개, 어두운 그림 위 ${v.darkBg}개) 글자 최소 ${v.text}:1 잘림 ${v.over}`).join(' · ') + ` · ${cv[0].lines} · 화살촉 ${cv[0].arrow} · pointer-events ${cv[0].pe} · 터치 ${layout.join()} · 농도 ` + (await page.evaluate(() => DAY_ART_OPACITY.join('/'))), cv.length === 8 && cv.every(v => /* v2.10: 선 가운데는 이동 버튼이 덮어 보이는 점이 적어요. 남은 점만 3:1 이상 */ v.min >= 3 && v.text >= 4.5 && v.over === 0 && !v.hs) && cv[0].lines === '#fff9ee/6 #502a20/2.5 1 8' && cv[0].arrow === '#fff9ee+#502a20' && cv[0].pe === 'none/none' && layout.length === 4 && layout.every(Boolean) && (await page.evaluate(() => DAY_ART_OPACITY.join('/'))) === '0.45/0.42/0.45/0.45');
  page.off('dialog', onDialog); await tabTo(page, 'home');
}

/* v2.9: 아이용 나룻배·순찰차·성·비행기 색칠(지시서 ‘v2.8 후속 수정’ 3절 1~3) */
async function colorFlow(page, G) {
  await setMode(page, 'kid'); await tabTo(page, 'home');
  const px = (x, y) => page.evaluate(([x, y]) => [...document.getElementById('kidColoring').getContext('2d').getImageData(x, y, 1, 1).data].slice(0, 3).join(','), [x, y]);
  const tapAt = async (x, y) => { await page.evaluate(([x, y]) => { const c = document.getElementById('kidColoring'), m = document.getElementById('modal'), r = c.getBoundingClientRect(); m.scrollTop += r.top + y * r.height / c.height - window.innerHeight / 2; }, [x, y]); await sleep(120); const hit = await page.evaluate(([x, y]) => { const c = document.getElementById('kidColoring'), r = c.getBoundingClientRect(); return document.elementFromPoint(r.left + x * r.width / c.width, r.top + y * r.height / c.height) === c; }, [x, y]); const b = await page.locator('#kidColoring').boundingBox(), cw = await page.evaluate(() => document.getElementById('kidColoring').width); await page.mouse.click(b.x + x * b.width / cw, b.y + y * b.height / cw); await sleep(150); return hit; };
  const openStop = async (d, id) => { await closeSheet(page); await tabTo(page, 'home'); await page.tap(`#dates [data-id="${d}"]`); await sleep(150); const L = page.locator(`.rm-stop[data-id=${id}], .rm-move[data-item=${id}]`).first(); if (await L.count()) { await tapMapItem(page, id); } else await page.evaluate(x => openSheet('kid', x), id); await page.waitForSelector('#modal[open]'); await sleep(250); };
  const openColor = async () => { if (await page.evaluate(() => document.getElementById('kidPlayColor').hidden)) await page.tap('#body [data-act=kidPlayMode][data-id=color]'); await page.waitForFunction(() => document.getElementById('kidColoring').dataset.ready === '1'); };
  const W = '255,255,255', BLUE = '61,126,166', GREEN = '79,157,105', RED = '228,87,46', PURPLE = '142,95,168';
  /* 1. 나룻배 */
  await openStop(1, 'boat'); const first = await page.evaluate(() => ({ btn: [...document.querySelectorAll('#body [data-act=kidPlayMode]')].map(b => b.textContent.trim()).join('/'), view: document.querySelectorAll('#body [data-act=art]').length, hidden: document.getElementById('kidPlayColor').hidden, photo: !!document.querySelector('#kidPhotos img'), adult: !!document.querySelector('#body [data-act=adult]') }));
  await openColor(); const palette = await page.evaluate(() => document.querySelectorAll('#kidPlayColor .kid-palette button').length);
  await page.tap('#body [data-act=kidColor][data-id="#3d7ea6"]'); const h1 = await tapAt(625, 375); const a = [await px(625, 375), await px(500, 625), await px(525, 475), await px(20, 20), await px(625, 338)]; await shot(page, 'Y1-boat-blue-roof');
  await page.tap('#body [data-act=kidColor][data-id="#4f9d69"]'); await tapAt(625, 375); const g = await px(625, 375);
  await page.tap('#body [data-act=kidColor][data-id=eraser]'); await tapAt(625, 375); const e = await px(625, 375);
  await page.tap('#body [data-act=kidColor][data-id="#e4572e"]'); await page.locator('#body .kid-region', { hasText: '배 몸통' }).tap(); await sleep(150); const hull = await px(500, 625);
  await page.tap('#body [data-act=kidResetColoring]'); await page.waitForFunction(() => document.getElementById('kidColoring').dataset.ready === '1'); const reset = await px(500, 625);
  rec(G, '아이용 → 2일차 → 나룻배 → ‘나룻배 색칠하기’ 한 번', "그 자리에서 도안과 20색이 열림(그림 크게 보기 화면 없음, 사진·어른용 안내 그대로). 파랑으로 지붕을 누르면 지붕만 파랑이고 배 몸통·가운데 창·바깥·검은 선은 그대로. 초록으로 다시 칠하기, 지우개로 지붕만 흰색, ‘배 몸통’ 버튼으로 몸통 빨강, 처음부터 다시 칠하면 흰 선화", `${JSON.stringify(first)} · 20색 ${palette} · 화면 터치 ${h1} · 파랑 [${a.join(' | ')}] · 초록 ${g} · 지우개 ${e} · 몸통 버튼 ${hull} · 초기화 ${reset}`, first.btn === '🖍 나룻배 색칠하기' && first.view === 0 && first.hidden && first.photo && first.adult && palette === 20 && h1 && a[0] === BLUE && a[1] === W && a[2] === W && a[3] === W && a[4] === '0,0,0' && g === GREEN && e === W && hull === RED && reset === W);
  /* 2. 네 도안 × 6곳: 이름 버튼으로 칠한 뒤 그 점의 색, 다른 부위는 흰색 */
  const BOARDS = [[1, 'boat', 'boatLine'], [2, 'zooland', 'patrolLine'], [2, 'disney', 'castleLine'], [0, 'flightout', 'airlinerLine']]; const parts = {}; let ok24 = 0, touch = {};
  for (const [d, id, key] of BOARDS) { await openStop(d, id); await openColor(); await page.tap('#body [data-act=kidResetColoring]'); await page.waitForFunction(() => document.getElementById('kidColoring').dataset.ready === '1');
    const regs = await page.evaluate(k => colorBoards[k].regions, key); const got = [];
    for (let i = 0; i < regs.length; i++) { await page.tap('#body [data-act=kidColor][data-id="#8e5fa8"]'); await page.locator('#body .kid-region').nth(i).tap(); await sleep(120); const on = await px(regs[i].x, regs[i].y); const others = []; for (let j = i + 1; j < regs.length; j++) others.push(await px(regs[j].x, regs[j].y)); got.push(regs[i].name + ':' + (on === PURPLE ? 'O' : on)); if (on === PURPLE && others.every(o => o === W)) ok24++; }
    await page.tap('#body [data-act=kidResetColoring]'); await page.waitForFunction(() => document.getElementById('kidColoring').dataset.ready === '1'); await page.tap('#body [data-act=kidColor][data-id="#3d7ea6"]'); const hit = await tapAt(regs[0].x, regs[0].y); touch[key] = hit && (await px(regs[0].x, regs[0].y)) === BLUE;
    await page.evaluate(() => { const c = document.getElementById('kidColoring'); c.scrollIntoView({ block: 'center' }); }); await shot(page, 'Y2-' + key + '-colored'); parts[key] = got.join(' '); await page.tap('#body [data-act=kidResetColoring]'); await page.waitForFunction(() => document.getElementById('kidColoring').dataset.ready === '1');   /* 다음 단계(도안끼리 섞이지 않음)를 흰 도안에서 시작해요 */
  }
  rec(G, '네 도안 × 여섯 곳 = 24곳, 도안마다 화면 터치 한 곳', "이름 버튼으로 칠하면 그 부위만 보라가 되고 아직 안 칠한 다른 부위는 흰색. 각 도안의 첫 부위는 360×740 화면에서 줄어든 실제 canvas 위치를 눌러서도 칠해짐", `${Object.entries(parts).map(([k, v]) => k + ' ' + v).join(' ‖ ')} · 통과 ${ok24}/24 · 화면 터치 ${JSON.stringify(touch)}`, ok24 === 24 && Object.values(touch).length === 4 && Object.values(touch).every(Boolean));
  /* 3. 도안끼리 섞이지 않음 · 같은 도안을 쓰는 두 일정 · 어른 안내 다녀오기 */
  await openStop(1, 'boat'); await openColor(); await page.tap('#body [data-act=kidColor][data-id="#3d7ea6"]'); await tapAt(625, 375);
  await page.tap('#body [data-act=adult]'); await sleep(300); await page.tap('#modal [data-act=back]'); await sleep(400); await openColor(); const back = await px(625, 375);
  await openStop(2, 'zooland'); await openColor(); const patrolRoof = await px(412, 512);
  await openStop(2, 'disney'); await openColor(); await page.tap('#body [data-act=kidColor][data-id="#8e5fa8"]'); await tapAt(315, 405); await openStop(2, 'castle'); await openColor(); const castle2 = await px(315, 405);
  await openStop(0, 'flightout'); await openColor(); await page.tap('#body [data-act=kidColor][data-id="#8e5fa8"]'); await tapAt(500, 475); await openStop(3, 'flyhome'); await openColor(); const fly2 = await px(500, 475);
  await openStop(1, 'boat'); await openColor(); const boatAgain = await px(625, 375); await closeSheet(page);
  rec(G, '나룻배를 칠하고 어른 안내 다녀오기 → 순찰차 → 성·비행기 두 일정', '돌아오면 나룻배 지붕 파랑 그대로, 순찰차에는 배 색이 옮겨 가지 않음, 성(disney·castle)과 비행기(flightout·flyhome)는 각각 같은 도안을 이어 칠함, 마지막에 나룻배를 다시 열어도 파랑', `어른 안내 뒤 ${back} · 순찰차 앞덮개 ${patrolRoof} · 성 일정 2 ${castle2} · 귀국편 ${fly2} · 나룻배 다시 ${boatAgain}`, back === BLUE && patrolRoof === W && castle2 === PURPLE && fly2 === PURPLE && boatAgain === BLUE);
  await setMode(page, 'adult'); await tabTo(page, 'home');
}

/* v2.9: 12월 3일 통합지시서(00_구현순서.md). 기대값은 구현자료(SH_IMPL29)의 JSON에서 읽어요. 가족 책 사진 원본은 캡처하지 않아요. */
const IMPL29 = process.env.SH_IMPL29 || '/home/user/impl29';
const j29 = f => JSON.parse(fs.readFileSync(path.join(IMPL29, f), 'utf8'));
async function v29Flow(page, G, offline) {
  const sfx = offline ? '-offline' : '';
  const bad = []; const onResp = r => { if (r.status() >= 400 && !/disney|amap|trip\.com/.test(r.url())) bad.push(r.status() + ' ' + r.url().split('/').slice(-2).join('/')); }; page.on('response', onResp);
  const ICONS = j29('data/icon-map.json'), MEALS = j29('data/끼니별선택.json'), MOVES = j29('data/연속이동49.json'), BOOK = j29('data/book-display.json'), COLOR = j29('data/아이용색칠도안.json');
  await setMode(page, 'adult');
  /* 1. 아이콘 */
  await tabTo(page, 'guide'); if (await page.evaluate(() => scope) !== 'places') { await page.tap('.seg [data-id=places]'); await sleep(200); }
  await page.fill('#query', ''); await sleep(150);
  const places = await page.evaluate(() => [...document.querySelectorAll('#results .place-card')].map(b => b.dataset.act + ':' + b.dataset.id + '=' + ((b.querySelector('[data-icon]') || {}).dataset || {}).icon));
  const extras = await page.evaluate(() => [...document.querySelectorAll('#results .listing:not(.place-card)')].map(b => b.dataset.act + ':' + b.dataset.id + '=' + (((b.querySelector('[data-icon]') || {}).dataset || {}).icon || ((b.querySelector('img.shop-ico') || {}).getAttribute ? b.querySelector('img.shop-ico').getAttribute('src').split('/').pop().replace('.webp', '') : ''))));
  await page.evaluate(() => window.scrollTo(0, 0)); await shot(page, 'V1-places-icons' + sfx);
  const wantP = ICONS.places.map(r => r.act + ':' + r.id + '=' + r.icon), wantX = ICONS.placeExtras.map(r => r.act + ':' + r.id + '=' + r.icon);
  const imgs = await page.evaluate(async () => { const out = []; for (const i of document.querySelectorAll('#results img.shop-ico')) { await i.decode().catch(() => {}); if (!i.naturalWidth) out.push(i.getAttribute('src')); } return out; });
  rec(G, `1 · 장소 목록 기본 34행과 아래쪽 9행의 그림${offline ? '(비행기 모드)' : ''}`, '34행·9행이 icon-map.json의 places·placeExtras와 같은 그림(파일 또는 지정된 기존 기호 svg:car·meet·metro·park·walk·meal). 깨진 그림 없음', `기본 ${places.length}행 일치 ${places.filter((p, i) => p === wantP[i] || wantP.includes(p)).length} · 아래쪽 ${extras.length}행 일치 ${extras.filter(x => wantX.includes(x)).length} · 깨짐 ${imgs.length}${places.filter(p => !wantP.includes(p)).slice(0, 3).map(x => ' ≠' + x).join('')}${extras.filter(x => !wantX.includes(x)).slice(0, 3).map(x => ' ≠' + x).join('')}`, places.length === 34 && places.every(p => wantP.includes(p)) && new Set(places).size === 34 && extras.length === 9 && extras.every(x => wantX.includes(x)) && imgs.length === 0);
  /* 지도·검색·상세·식당 줄에서 같은 그림 */
  const same = await page.evaluate(I => {
    const res = { map: [], detail: [], shops: [], search: [] }, nameOf = el => { if (!el) return 'none'; const d = el.closest('[data-icon]') || el.querySelector('[data-icon]'); if (d) return d.dataset.icon; const img = el.tagName === 'IMG' ? el : el.querySelector('img'); if (img) return img.getAttribute('src').split('/').pop().replace('.webp', ''); const svg = el.querySelector('svg'); return svg ? 'svg?' : 'none'; };
    for (const r of I.places.filter(r => r.act === 'stop')) {
      const want = r.icon.startsWith('svg:') ? 'svg' : r.icon;
      for (let d = 0; d < 4; d++) { if (!routeMaps[d].stops.some(s => s.id === r.id || (s.via || []).includes(r.id))) continue; day = d; tab = 'home'; render(); const b = document.querySelector('#routeMap .rm-stop[data-id="' + r.id + '"], #routeMap .rm-move[data-item="' + r.id + '"]'); if (!b) continue; const pin = b.querySelector('.rm-pin, .rm-chip-icon'); const got = pin.querySelector('img') ? pin.querySelector('img').getAttribute('src').split('/').pop().replace('.webp', '') : pin.querySelector('svg') ? 'svg' : 'none'; if (got !== want) res.map.push(r.id + ':' + got + '≠' + want); }
      showSheet('stop', r.id); const f = document.querySelector('#body .stop-float'); const got = f ? (f.dataset.icon.startsWith('svg:') ? 'svg' : f.dataset.icon) : 'none'; if (got !== want) res.detail.push(r.id + ':' + got);
    }
    closeModal();
    for (const r of I.restaurants) { if (!nearbyPlaces[r.id] && !food[r.id]) { res.shops.push(r.id + ':없음'); continue; } const h = row(food[r.id] ? 'food' : 'near', r.id, 'x', 'y'); const m = /src="media\/icons\/([^"]+)\.webp"/.exec(h); const got = m ? m[1] : 'neutral'; if (got !== r.icon && !(r.icon === 'meal-icon' && got === 'meal-icon')) res.shops.push(r.id + ':' + got + '≠' + r.icon); }
    for (const [q, id] of [['동방명주', 'pearl'], ['관광터널', 'tunnel'], ['티엔즈팡', 'tian']]) { homeQuery = q; tab = 'home'; render(); const h = document.querySelector('#searchResults .search-hit[data-id="' + id + '"] [data-icon]'); const want = I.places.find(p => p.id === id).icon; if (!h || h.dataset.icon !== want) res.search.push(q + ':' + (h ? h.dataset.icon : '없음')); }
    homeQuery = ''; day = 0; tab = 'home'; render(); return res;
  }, ICONS);
  rec(G, '1 · 지도 핀·상세 머리·식당 줄·검색에서 같은 그림', '연결표의 장소 34곳(호텔 제외 33곳)은 날짜 지도 핀과 상세 머리의 그림이 표와 같고(svg는 기존 기호), 식당 42행은 식당 줄 그림이 표와 같음, 검색 결과도 같은 그림', `지도 어긋남 ${res2(same.map)} · 상세 어긋남 ${res2(same.detail)} · 식당 어긋남 ${res2(same.shops)} · 검색 어긋남 ${res2(same.search)}`, !same.map.length && !same.detail.length && !same.shops.length && !same.search.length);
  await tabTo(page, 'home'); await page.tap('#dates [data-id="2"]'); await sleep(200); await page.locator('.rm-move[data-item=meet3], .rm-stop[data-id=meet3]').first().scrollIntoViewIfNeeded(); await shot(page, 'V1-map-day3-svg-icons' + sfx);
  const svg5 = await page.evaluate(() => ['tree', 'familyrides', 'van', 'meet3', 'sub', 'walk3'].map(id => { const d = routeMaps.findIndex(m => m.stops.some(s => s.id === id || (s.via || []).includes(id))); if (d < 0) return id + ':지도 없음'; day = d; render(); const b = document.querySelector('#routeMap .rm-stop[data-id="' + id + '"], #routeMap .rm-move[data-item="' + id + '"]'); return id + ':' + (b ? (b.querySelector('img') ? 'img' : b.querySelector('svg') ? 'svg' : 'none') : '없음'); }).join(' ')); await page.evaluate(() => { day = 0; render(); });
  rec(G, '1 · 아직 그림이 없는 5종(트리·가족 놀이·밴·지하철·도보)', '지정된 기존 기호(park·car·meet·metro·walk)로 보이고 새 파일 요청·빈 그림·404 없음', `${svg5} · 오류 응답 ${bad.length ? bad.join(', ') : 0}`, !/img|none|없음/.test(svg5.replace(/지도 없음/g, '')) && bad.length === 0);
  /* 2. 끼니별 실제 식당 */
  const meals = await page.evaluate(M => { const out = {}; const show = (stop) => { showSheet('stop', stop); const b = document.getElementById('body'); const box = document.getElementById('mealGroup') || document.getElementById('din2') || document.getElementById('bfShops') || document.getElementById('altShops') || b; return [...box.querySelectorAll('.shop-card[data-id], .listing[data-id]')].map(x => x.dataset.id).filter(x => x); };
    for (const [g, ids] of Object.entries(M.groups)) { const want = Array.isArray(ids) ? ids : [...ids['예원'], ...ids['BFC']]; const got = show(g); out[g] = { want: want.length, have: want.filter(w => got.includes(w) || (g === 'dinner1' && w === 'lamb')).length, dup: got.length - new Set(got).size }; }
    for (const [s, g] of Object.entries(M.alsoShow)) { const ids = Array.isArray(M.groups[g]) ? M.groups[g] : [...M.groups[g]['예원'], ...M.groups[g]['BFC']]; const got = show(s); out[s + '→' + g] = { want: ids.length, have: ids.filter(w => got.includes(w)).length, dup: 0 }; }
    closeModal(); return out; }, MEALS);
  const mealOk = Object.values(meals).every(v => v.want >= 2 && v.have === v.want && v.dup === 0);
  rec(G, `2 · 끼니마다 실제 지점 2곳 이상${offline ? '(비행기 모드)' : ''}`, '끼니별선택.json의 12개 끼니가 그 일정 화면에서 모두 열리고(2곳 이상), 다리·예원·톈쯔팡에서도 같은 후보, 한 화면에 같은 지점이 두 번 나오지 않음', Object.entries(meals).map(([k, v]) => k + ' ' + v.have + '/' + v.want + (v.dup ? ' 중복' + v.dup : '')).join(' · '), mealOk);
  const copies = {}; let copyOk = true;
  for (const b of MEALS.branches) { await page.evaluate(id => { openSheet(food[id] ? 'food' : 'near', id); }, b.id); await page.waitForSelector('#modal[open]'); await sleep(120); const v = await page.evaluate(() => [((document.querySelector('#body [data-act=copyName]') || {}).dataset || {}).id, ((document.querySelector('#body [data-act=copyAddr]') || {}).dataset || {}).id]); copies[b.id] = v; if (v[0] !== b.copyName || v[1] !== b.copyAddress) copyOk = false; await closeSheet(page); }
  rec(G, '2 · 끼니 후보 지점 14곳의 장소명·주소 복사값', '끼니별선택.json의 copyName·copyAddress와 글자 하나까지 같음', Object.entries(copies).filter(([k, v]) => { const b = MEALS.branches.find(x => x.id === k); return v[0] !== b.copyName || v[1] !== b.copyAddress; }).map(([k, v]) => k + ':' + v.join('/')).join(' ; ') || '14곳 모두 같음', copyOk);
  const bf = await page.evaluate(() => { const o = {}; for (const id of ['breakfast2', 'prep3', 'pack']) { const it = days.flatMap(d => d.items).find(i => i.id === id); showSheet('stop', id); o[id] = it.time + ' ' + it.name + ' | ' + [...document.querySelectorAll('#bfShops [data-id]')].map(x => x.dataset.id).join(',') + ' | 한자 ' + document.querySelectorAll('#breakfastBox .bf-item').length + ' | 물어볼 말 ' + document.querySelectorAll('#breakfastBox details.phrase').length + ' | 배달 ' + document.querySelectorAll('#breakfastBox .bf-steps li').length; } closeModal(); return o; });
  rec(G, '2 · 2·3·4일차 첫 일정의 조식', "새 일정 없이 첫 일정 제목에 조식(‘조식 · 호텔 로비 집합’ 08:00 / ‘조식 · 실물 여권 7개 챙기기’ 07:00 / ‘조식 · 짐 정리’ 07:00). 근처 아침 3곳을 끼니별 순서대로, 메뉴 한자 6개·물어볼 말 4개(여섯 가지 한 번에 포함)·배달 3단계", JSON.stringify(bf), bf.breakfast2.startsWith('08:00 조식 · 호텔 로비 집합 | ytPancake,zhejiangBreakfast,shen') && bf.prep3.startsWith('07:00 조식 · 실물 여권 7개 챙기기 | zhejiangBreakfast,ytPancake,shen') && bf.pack.startsWith('07:00 조식 · 짐 정리 | zhejiangBreakfast,ytPancake,shen') && Object.values(bf).every(v => v.endsWith('한자 6 | 물어볼 말 4 | 배달 3')));
  /* 2일 저녁: 예원 또는 BFC */
  const keepD = await page.evaluate(() => [localStorage.getItem('shTripDinner2'), localStorage.getItem('shMealDraft:laoji'), localStorage.getItem('shTripNotes')]);
  await page.evaluate(() => { localStorage.removeItem('shTripDinner2'); localStorage.setItem('shMealDraft:laoji', JSON.stringify({ quantities: { [food.laoji[3][0][0]]: 2 }, requests: [] })); mealDrafts.delete('laoji'); noteWrite([...noteAll(), { id: 'v29-yu', stop: 'yuyuan', text: '구곡교 사진', shop: '', addr: '', updated: '2026-12-03T00:00:00Z' }, { id: 'v29-bfc', stop: 'bfc', text: 'BFC 루프탑', shop: '', addr: '', updated: '2026-12-03T00:00:00Z' }]); });
  const openYu = async () => { await closeSheet(page); await tabTo(page, 'home'); await page.tap('#dates [data-id="1"]'); await sleep(150); await page.locator('.rm-stop[data-id=yuyuan]').scrollIntoViewIfNeeded(); await page.tap('.rm-stop[data-id=yuyuan]'); await page.waitForSelector('#din2'); await sleep(150); };
  const openBfc = async () => { await closeSheet(page); await tabTo(page, 'plan'); await page.locator('.stop[data-id=bfc]').scrollIntoViewIfNeeded(); await page.tap('.stop[data-id=bfc]'); await page.waitForSelector('#din2'); await sleep(150); };
  const chosen = () => page.evaluate(() => { const c = document.getElementById('din2Chosen'); return c ? c.dataset.shop + ' | ' + document.getElementById('din2Next').textContent : '없음'; });
  const pick = async id => { await page.locator(`#din2 [data-act=din2Pick][data-id=${id}]`).scrollIntoViewIfNeeded(); await page.tap(`#din2 [data-act=din2Pick][data-id=${id}]`); await sleep(250); };
  await openYu(); const sizes = await page.evaluate(() => [...document.querySelectorAll('.din2-side')].map(s => Math.round(s.getBoundingClientRect().width)).join('/')); await pick('yulan'); await pick('yulan'); const y1 = await chosen(); await page.locator('#din2').scrollIntoViewIfNeeded(); await shot(page, 'V2-yuyuan-dinner-pick' + sfx);
  await openBfc(); const b1 = await chosen(); const bfcName = await page.textContent('#body h2');
  await openYu(); await pick('songhelouYuyuan'); await openBfc(); await pick('tangBfc'); const b2 = await chosen(); await openYu(); const y2 = await chosen(); await shot(page, 'V2-yuyuan-after-bfc-pick' + sfx);
  await page.locator('#din2Chosen [data-act=din2Pick]').tap(); await sleep(200); const y3 = await chosen(); await closeSheet(page);
  const kept = await page.evaluate(() => [JSON.stringify(JSON.parse(localStorage.getItem('shMealDraft:laoji')).quantities), noteAll().filter(n => n.id.startsWith('v29-')).map(n => n.stop + ':' + n.text).join(','), ['yuyuan', 'bfc'].map(id => days[1].items.find(i => i.id === id).time).join('/')]);
  await page.evaluate(k => { const set = (key, v) => v === null ? localStorage.removeItem(key) : localStorage.setItem(key, v); set('shTripDinner2', k[0]); set('shMealDraft:laoji', k[1]); set('shTripNotes', k[2]); mealDrafts.delete('laoji'); render(); }, keepD);
  rec(G, `2 · 2일차 저녁 예원 또는 BFC${offline ? '(비행기 모드)' : ''}`, "bfc 제목 ‘저녁 · 예원 또는 BFC몰’. 예원·저녁 두 화면에 예원 3곳·BFC 2곳이 같은 크기로, 옥란상을 두 번 골라도 한 끼, 고른 곳의 이름·주소·다음 이동이 두 화면에 같이 보임(예원: 구곡교 → 식당 → BFC 야경 / 숙소, BFC: 예원 → 식당(동·층) → 야경 / 숙소). 송학루 → 상하이탄으로 바꾸기·지우기. 예원·bfc의 메모·라오지탕 수량·시각은 그대로", `칸 너비 ${sizes} · 예원 ${y1} → 저녁 화면 ${b1} (${bfcName}) → 바꾼 뒤 ${b2} / 예원 ${y2} → 지운 뒤 ${y3} · 보존 ${JSON.stringify(kept)}`, bfcName === '저녁 · 예원 또는 BFC몰' && sizes.split('/').length === 2 && sizes.split('/')[0] === sizes.split('/')[1] && y1.startsWith('yulan | 구곡교 → 옥란상 → BFC 야경을 보러 가기 / 숙소로 돌아가기') && b1 === y1 && b2.startsWith('tangBfc | 예원 → 상하이탄 BFC점 (BFC몰 북구 N3동 5층) → 야경 / 숙소') && y2 === b2 && y3 === '없음' && kept[0].includes(':2') && kept[1] === 'yuyuan:구곡교 사진,bfc:BFC 루프탑' && kept[2] === '17:00/18:00');
  /* 3. 이동 49구간 */
  const mv = await page.evaluate(M => { const res = { shown: 0, wrong: [], zd: '' }; for (const d of days) for (const it of d.items) { showSheet('stop', it.id); for (const c of document.querySelectorAll('#body .move-card')) { res.shown++; const [a, b] = c.dataset.move.split('>'); if (!M.some(m => m.fromId === a && m.toId === b)) res.wrong.push(c.dataset.move); const [p, n] = neighbors(it.id); if (c.dataset.side === 'next' && (!n || n.id !== b)) res.wrong.push('next ' + c.dataset.move); if (c.dataset.side === 'arrive' && (!p || p.id !== a)) res.wrong.push('arrive ' + c.dataset.move); if (/쓰지 마세요|화살표|단정하지/.test(c.textContent)) res.wrong.push('작업자 문장 ' + c.dataset.move); } } showSheet('stop', 'bag'); res.zd = !!document.getElementById('toZhengda') + '/' + document.querySelectorAll('#body [data-move="bag>lunch1"]').length; showSheet('stop', 'lunch1'); res.zd += '/' + !!document.getElementById('toZhengda'); closeModal(); return res; }, MOVES);
  await page.evaluate(() => openSheet('stop', 'tian')); await page.waitForSelector('#modal[open]'); await page.evaluate(() => { const c = document.querySelector('.move-card[data-side=next]'); if (c) c.scrollIntoView(); }); await shot(page, 'V3-tian-next-move' + sfx); await closeSheet(page);
  const editLunch = async v => { await closeSheet(page); await tabTo(page, 'plan'); await page.locator('.stop[data-id=lunch1]').scrollIntoViewIfNeeded(); await page.tap('.stop[data-id=lunch1]'); await page.waitForSelector('#modal[open]'); await page.evaluate(() => { [...document.querySelectorAll('#body details.edit')].forEach(d => { if (d.querySelector('#edtime')) d.open = true; }); }); if (v) { await page.fill('#edtime', v); await page.tap('[data-act=saveTime]'); } else await page.tap('[data-act=resetTime]'); await sleep(300); await closeSheet(page);
    const ok = await page.evaluate(w => w ? getTime(byId.lunch1) === w : !timeEdits.lunch1, v); if (!ok) { editVia = '직접 반영'; await page.evaluate(w => { if (w) timeEdits.lunch1 = w; else delete timeEdits.lunch1; localStorage.setItem('shTripTimes', JSON.stringify(timeEdits)); render(); }, v); } };
  let editVia = '화면 편집';
  await editLunch('15:30');
  const re = await page.evaluate(() => { const o = [], wrong = []; const order = fullDayOrder(days[0]).map(i => i.id); for (const id of ['bag', 'pearl', 'tower', 'lunch1']) { showSheet('stop', id); const cards = [...document.querySelectorAll('#body .move-card')]; o.push(id + ':' + cards.map(c => c.dataset.side + '=' + c.dataset.move).join('+')); for (const c of cards) { const [a, b] = c.dataset.move.split('>'); if (order.indexOf(b) !== order.indexOf(a) + 1) wrong.push(c.dataset.move); } } closeModal(); return { text: o.join(' | '), wrong, order: order.slice(2, 8).join('>') }; });
  await editLunch(null);
  rec(G, '3 · 같은 날 이웃한 49구간', "기본 시각에서 일정 화면의 ‘여기 오는 길’·‘다음 장소 가는 법’이 모두 표에 있는 쌍이고 지금 시간표의 바로 앞·뒤 일정과 맞음, 작업자용 문장은 화면에 없음, 호텔→정대광장은 단계별 카드 하나(두 화면 모두). 점심을 15:30으로 옮기면 그때 시간표(다른 시험이 바꾼 시각 포함)의 실제 앞뒤 일정과 맞는 카드만 보이고, 더 이상 이웃이 아닌 호텔→정대광장·52층 서점→관광터널은 띄우지 않음", `카드 ${mv.shown}개 · 어긋남 ${mv.wrong.length ? mv.wrong.slice(0, 6).join(', ') : 0} · 호텔→정대광장 ${mv.zd} · 15:30으로 옮긴 뒤(${editVia}) 순서 ${re.order} · ${re.text} · 이웃 아닌 카드 ${re.wrong.length}`, mv.wrong.length === 0 && mv.shown >= 72 /* v2.9.1: 디즈니 정문~귀가 밴은 새 방문 순서의 ‘다음 장소’ 카드(dnext-card, Q 묶음에서 확인)로 바뀌어 move-card 수가 줄어요. 앞 시험의 시각 수정에 따라 온라인 79 · 오프라인 73 */ && mv.zd === 'true/1/true' && re.wrong.length === 0 && re.order.indexOf('lunch1') > re.order.indexOf('tower') && !/next=bag>lunch1|next=tower>tunnel/.test(re.text));
  /* 4. 책 문구 40건 */
  const book = await page.evaluate(B => { const miss = [], open = t => { const [k, id] = t.split(':'); const map = { stop: ['stop', id], near: [food[id] ? 'food' : 'near', id], food: ['food', id] }; if (map[k]) { showSheet(...map[k]); return true; } if (t === 'shop:dabaitu') { showSheet('shoplist', ''); return true; } if (k === 'brand') { const b = brands[id].branches[0][0]; showSheet(food[b] ? 'food' : 'near', b); return true; } return false; };
    const where = { '점원에게 보여주기': () => { tab = 'settings'; closeModal(); render(); return document.getElementById('content').textContent; }, '카페안내': () => { showSheet('stop', 'nanjing'); return document.getElementById('body').textContent; }, '난징동루 포장간식': () => { showSheet('stop', 'nanjing'); return document.getElementById('body').textContent; }, '호텔이동': () => { showSheet('ride', ''); return document.getElementById('body').textContent; }, '한자주소 복사': () => { tab = 'settings'; closeModal(); render(); return document.getElementById('content').textContent; }, '예약·줄서기': () => { showSheet('near', 'haidilaoPeople'); return document.getElementById('body').textContent; }, '중국가정식': () => { closeModal(); tab = 'guide'; scope = 'food'; guideQ.food = ''; render(); return document.getElementById('content').textContent; }, '만두·딤섬': () => { closeModal(); tab = 'guide'; scope = 'food'; render(); return document.getElementById('content').textContent; }, '마트쇼핑리스트': () => { showSheet('shoplist', ''); return document.getElementById('body').textContent; }, '호텔→정대광장': () => { showSheet('stop', 'bag'); return document.getElementById('body').textContent; } };
    for (const b of B) for (const t of b.targets) { const [k, name] = t.split(/:(.*)/); let text = ''; if (k === 'feature' || k === 'reference') text = where[name] ? where[name]() : ''; else if (open(t)) text = document.getElementById('body').textContent; if (!text.includes(b.title) && !text.includes(b.adult.slice(0, 30))) miss.push(b.key + '@' + t); }
    closeModal(); tab = 'home'; scope = 'places'; render(); return miss; }, BOOK);
  rec(G, `4 · 책 문구 40건${offline ? '(비행기 모드)' : ''}`, 'book-display.json의 40건이 모든 대상 화면(일정·지점·주문·브랜드·쇼핑 품목·설정 도움말·식당 그룹·교통·호텔→정대광장)에서 보임', `빠짐 ${book.length ? book.join(', ') : 0}`, book.length === 0);
  /* 5. 예원 */
  const yu = await page.evaluate(() => { showSheet('stop', 'yuyuan'); const b = document.getElementById('body'), order = [...b.querySelectorAll('#yuEvening, #din2, #yuGarden, .place-story')].map(x => x.id || x.className); const r = { order: order.join('>'), garden: document.getElementById('yuGarden').open, cards: b.querySelectorAll('.yu-card').length, first: b.querySelector('#yuEvening .yu-card h4').textContent, tags: b.querySelectorAll('.book-tag').length, pub: b.querySelectorAll('img[src*="jiuqu-bridge"]').length }; const m = mode; mode = 'kid'; showSheet('kid', 'yuyuan'); r.kid = [...document.querySelectorAll('#yuKid .yu-kid-q b')].map(x => x.textContent).join(','); r.kidPhoto = document.querySelectorAll('#body #kidPhotos img').length; mode = m; closeModal(); return r; });
  rec(G, '5 · 예원은 저녁에 보는 곳부터', "첫 화면 ‘오늘 저녁에 보는 곳’(지금 걷는 예원상가 → 상가의 낮과 밤) → 저녁 선택 → ‘낮에 정원에 들어간다면’(접힌 상태, 통상 09:00~16:30) 순서, 원고 카드 11개, 공개 사진 jiuqu-bridge로 가족 팩 없이도 열림, 아이용은 다리·용·만두 찾기 세 장에서 출발", JSON.stringify(yu), yu.order.startsWith('yuEvening>din2>yuGarden') && yu.garden === false && yu.cards === 11 && yu.first === '지금 걷는 예원상가' && yu.pub >= 1 && yu.kid === '다리 찾기,용 찾기,만두 찾기' && yu.kidPhoto >= 1);
  /* 6. 가족 책 사진 2형식 팩(실제 파일로 확인, 사진은 캡처하지 않아요) */
  const PF = f => path.join(IMPL29, 'private-family', f);
  const realYu = fs.existsSync(PF('yuyuan-family-photos.json')), realBd = fs.existsSync(PF('family-book-details.json'));
  const TABLE = j29('tests/album-fixture/검증표.json'), DESIGN = j29('tests/album-fixture/입력설계.json');
  const fix39 = Buffer.from(JSON.stringify({ ...DESIGN.header, entries: DESIGN.entries.map(e => ({ ...TABLE.find(r => r.id === e.id), bytesBase64: fs.readFileSync(path.join(IMPL29, e.sourceFile)).toString('base64') })) }));
  await page.addInitScript(t => { window.__SH_TEST_FAM_TABLE = t; }, TABLE); await page.evaluate(() => new Promise(r => { const q = indexedDB.deleteDatabase('shTripFamilyPhotos'); q.onsuccess = q.onerror = q.onblocked = () => r(); })); await page.reload(); await page.waitForSelector('#nav button'); await sleep(400);
  const pickF = async (name, buffer) => { await closeSheet(page); await tabTo(page, 'settings'); await page.locator('#setFam').scrollIntoViewIfNeeded(); const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.tap('#famImportBtn')]); await fc.setFiles({ name, mimeType: 'application/json', buffer }); await page.waitForFunction(() => !famBusy && document.getElementById('famStatus') && !document.getElementById('famStatus').hidden && !/확인하고 있어요/.test(document.getElementById('famStatus').textContent), null, { timeout: 90000 }); await sleep(300); return page.evaluate(() => document.getElementById('famCount').textContent.replace(/\D+/g, ' ').trim() + ' | ' + [...document.querySelectorAll('#famPacks b')].map(b => b.textContent).join(',') + ' | ' + document.getElementById('famStatus').textContent.slice(0, 40)); };
  const yuBuf = realYu ? fs.readFileSync(PF('yuyuan-family-photos.json')) : null, bdBuf = realBd ? fs.readFileSync(PF('family-book-details.json')) : null;
  const steps = [];
  if (realYu && realBd) {
    steps.push('19장만 ' + await pickF('yuyuan.json', yuBuf));
    const yuOnly = await page.evaluate(() => { showSheet('stop', 'yuyuan'); const n = document.querySelectorAll('#body .fam-thumb').length; closeModal(); return n; });
    steps.push('9장 ' + await pickF('details.json', bdBuf));
    steps.push('39장(시험용) ' + await pickF('39.json', fix39));
    steps.push('19장 다시 ' + await pickF('yuyuan.json', yuBuf));
    const broken = JSON.parse(bdBuf.toString()); broken.entries[2].bytesBase64 = broken.entries[3].bytesBase64; steps.push('손상된 9장 ' + await pickF('broken.json', Buffer.from(JSON.stringify(broken))));
    const unknown = JSON.parse(yuBuf.toString()); unknown.pack = 'other-pack'; steps.push('모르는 묶음 ' + await pickF('x.json', Buffer.from(JSON.stringify(unknown))));
    const extraId = JSON.parse(bdBuf.toString()); extraId.entries.push({ ...extraId.entries[0], id: 'zz-unknown' }); steps.push('모르는 ID ' + await pickF('y.json', Buffer.from(JSON.stringify(extraId))));
    await shot(page, 'V4-family-packs-settings' + sfx);
    await page.reload(); await page.waitForSelector('#nav button'); await page.waitForFunction(() => famBlobs.size >= 67, null, { timeout: 15000 }).catch(() => {}); const afterReload = await page.evaluate(() => famBlobs.size);
    const where = await page.evaluate(() => { const o = {}; showSheet('stop', 'yuyuan'); o.yuCards = [...document.querySelectorAll('.yu-card')].map(c => c.querySelectorAll('.fam-thumb').length).join(''); o.pondDup = document.querySelectorAll('#body .fam-thumb[data-key="b54-yuyuan-pond"]').length + '/' + document.querySelectorAll('#body .fam-thumb[data-key="yu-book-pond"]').length; for (const id of ['breakfast2', 'bund', 'tian', 'garden']) { showSheet('stop', id); o[id] = document.querySelectorAll('#body .fam-thumb').length + (document.querySelector('#body .fam-note') ? '(종류 사진 안내)' : ''); } showSheet('near', 'songhelouYuyuan'); o.songhelou = document.querySelectorAll('#body .fam-thumb').length; const m = mode; mode = 'kid'; showSheet('kid', 'yuyuan'); o.kid = document.querySelectorAll('#yuKid .fam-thumb').length; showSheet('kid', 'bund'); o.kidBund = document.querySelectorAll('#body .fam-thumb').length; mode = m; closeModal(); return o; });
    await page.evaluate(() => openSheet('stop', 'bund')); await page.waitForSelector('#modal[open]'); await page.locator('#body .fam-thumb').first().scrollIntoViewIfNeeded(); await page.locator('#body .fam-thumb').first().tap(); await page.waitForFunction(() => sheet && sheet[0] === 'famPhotos'); await sleep(300); const viewer = await page.evaluate(async () => { const img = document.querySelector('#photoRoll figure img'); await img.decode().catch(() => {}); return document.getElementById('photoCount').textContent + '/' + (img.naturalWidth > 0); }); await page.tap('#modal [data-act=back]'); await sleep(200); await closeSheet(page);
    await page.evaluate(() => new Promise(r => { famBlobs.clear(); const q = indexedDB.deleteDatabase('shTripFamilyPhotos'); q.onsuccess = q.onerror = q.onblocked = () => r(); })); await page.evaluate(() => render());
    const st = steps.map(x => x.replace(/^\S+(?: \S+)?\s(?=\d+ \|)/, ''));
    rec(G, `6 · 가족 책 사진 2형식 팩(실제 파일 · 사진은 캡처하지 않음)${offline ? '(비행기 모드)' : ''}`, "예원 19장만 → 19, 조식·와이탄·톈쯔팡·과식원 9장 추가 → 28, 기본 39장(시험용 사진으로 대신) 추가 → 67, 19장 다시 → 67, 손상된 9장·모르는 묶음·모르는 ID는 이유를 알리고 67 그대로, 새로고침 뒤 67. 예원 카드마다 해당 사진, 같은 장면(b54-yuyuan-pond / yu-book-pond)은 한 장만, 조식 사진에는 ‘음식 종류 사진’ 안내, 아이용 예원 세 장·와이탄도 열림, 확대 보기", `${steps.join(' ‖ ')} · 예원 19장만일 때 예원 화면 ${yuOnly}장 · 새로고침 ${afterReload} · ${JSON.stringify(where)} · 보기 ${viewer}`, st[0].startsWith('19 | 0 / 39,19 / 19,0 / 9') && st[1].startsWith('28 | 0 / 39,19 / 19,9 / 9') && st[2].startsWith('67 | 39 / 39,19 / 19,9 / 9') && st[3].startsWith('67 |') && /^67 \|.*(달라요|손상)/.test(st[4]) && /^67 \|.*모르는 사진 묶음/.test(st[5]) && /^67 \|.*없는 사진 ID/.test(st[6]) && yuOnly === 19 && afterReload === 67 && where.pondDup === '0/1' && /^[1-9]/.test(where.breakfast2) && where.breakfast2.includes('종류 사진') && Number(where.bund) >= 2 && Number(where.songhelou) === 2 && where.kid === 3 && Number(where.kidBund) >= 2 && /^1 \/ \d+\/true$/.test(viewer));
  } else rec(G, '6 · 가족 책 사진 2형식 팩', '구현자료 private-family의 두 팩', '팩 파일이 없어 실행하지 않음', null);
  /* 7. 디즈니 */
  const keepPlan = await page.evaluate(() => localStorage.getItem('shTripDisneyDay')); await page.evaluate(() => localStorage.removeItem('shTripDisneyDay'));
  await closeSheet(page); await tabTo(page, 'home'); await page.tap('#dates [data-id="2"]'); await sleep(150); await page.locator('.rm-stop[data-id=disney]').scrollIntoViewIfNeeded(); await page.tap('.rm-stop[data-id=disney]'); await page.waitForSelector('#disneyMaps'); await sleep(200);
  const dm = await page.evaluate(async () => { const o = {}; const img = document.querySelector('#dmapBody img'); await img.decode().catch(() => {}); o.first = document.querySelector('[data-act=dmapTab][aria-pressed=true]').dataset.id + ':' + (img.naturalWidth > 0) + ':' + document.querySelectorAll('#routeSteps li').length; return o; });
  await page.locator('#disneyMaps').scrollIntoViewIfNeeded(); await shot(page, 'V5-disney-family-route' + sfx);
  await page.tap('[data-act=dmapTab][data-id=zones]'); await sleep(250); dm.zones = await page.evaluate(async () => { const img = document.querySelector('#dmapBody img'); await img.decode().catch(() => {}); return (img.naturalWidth > 0) + ':' + document.querySelectorAll('#zoneList li').length + ':' + document.querySelectorAll('.dmap-signs li').length; }); await shot(page, 'V5-disney-korean-zones' + sfx);
  const yBefore = await page.evaluate(() => el('modal').scrollTop); await page.locator('#dmapBody .dmap-img').tap(); await page.waitForFunction(() => sheet && sheet[0] === 'dmapBig'); await sleep(250); dm.big = await page.evaluate(() => document.getElementById('sheetTitle').textContent); await page.tap('#modal [data-act=back]'); await page.waitForFunction(() => sheet && sheet[0] === 'stop'); await sleep(300); dm.back = await page.evaluate(() => sheet.join(':') + ' tab:' + day);
  await page.tap('[data-act=dmapTab][data-id=official]'); await sleep(200);
  const pdfPath = path.join(IMPL29, 'private-family', 'disney-official-zh-en.pdf');
  if (fs.existsSync(pdfPath)) { const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.locator('#dmapBody [data-act=dfileImport]').tap()]); await fc.setFiles(pdfPath); await page.waitForFunction(() => !!document.getElementById('dfileSaved'), null, { timeout: 30000 }).catch(() => {}); await sleep(300); dm.pdf = await page.evaluate(() => (document.getElementById('dfileSaved') || {}).textContent + ' | ' + !!document.getElementById('dfileOpenBtn') + ' | ' + (document.getElementById('dfileOpenBtn') || { href: '' }).href.slice(0, 5)); const [fc2] = await Promise.all([page.waitForEvent('filechooser'), page.locator('#dmapBody [data-act=dfileImport], #body [data-act=dfileImport]').first().tap()]); await fc2.setFiles({ name: 'fake.pdf', mimeType: 'application/pdf', buffer: Buffer.from('<html>not pdf</html>') }); await sleep(500); dm.fake = await page.evaluate(() => (document.getElementById('dfileStatus') || {}).textContent + ' | 저장 ' + !!document.getElementById('dfileSaved')); }
  await closeSheet(page);
  const minis = await page.evaluate(() => ['zooland', 'parade', 'familyrides', 'dinner3', 'castle', 'leave3'].map(id => { showSheet('stop', id); return id + ':' + document.querySelectorAll('#body .dmap-links [data-act=dmap]').length; }).join(' ')); await page.evaluate(() => closeModal());
  const adv = await page.evaluate(() => [['14:00 입장', { entry: '14:00', parade: '15:45', mickeyClose: '20:30', mickeyWait: '35', show: '20:00', van: '21:00' }], ['퍼레이드 직전 입장', { entry: '15:30', parade: '15:45' }], ['미키 조기 마감', { entry: '14:00', parade: '15:45', mickeyClose: '17:00' }], ['야간 공연·21시 차량 겹침', { entry: '14:00', show: '20:45', van: '21:00' }]].map(([n, t]) => { const a = disneyAdvice(t); return n + '→' + a.first + '|' + a.steps[1] + '|' + a.notes.join(' / '); }));
  await page.evaluate(k => { if (k === null) localStorage.removeItem('shTripDisneyDay'); else localStorage.setItem('shTripDisneyDay', k); }, keepPlan);
  const times = await page.evaluate(() => ['disney', 'parade', 'castle', 'leave3', 'returnvan'].map(id => getTime(byId[id])).join('/'));
  rec(G, `7 · 디즈니 우리 가족 동선·한국어 구역도·공식 지도${offline ? '(비행기 모드)' : ''}`, "disney 첫 화면에 ‘가족 동선’(그림 + 정문~호텔 11단계 순서 목록)이 기본, ‘구역도’(8구역·표지 4개), ‘공식 지도’(가족이 담은 PDF를 이 휴대폰에서 열기, PDF가 아닌 파일은 거부). 그림을 누르면 크게, 뒤로 가면 같은 화면. zooland·parade·familyrides·dinner3·castle·leave3에서도 세 지도를 한 번에. 일정 시각은 그대로", `${JSON.stringify(dm)} · 다른 일정 ${minis} · 시각 ${times}`, dm.first === 'route:true:11' && dm.zones === 'true:8:4' && dm.big === '가족용 한국어 구역도' && dm.back.startsWith('stop:disney') && (!dm.pdf || (dm.pdf.includes('이 휴대폰에 저장한 공식 지도') && dm.pdf.includes('true | blob:') && dm.fake.includes('PDF 파일이 아니에요') && dm.fake.endsWith('저장 true'))) && minis.split(' ').every(x => x.endsWith(':3')) && times === '14:00/15:45/20:00/20:20/21:00');
  rec(G, '7 · 디즈니 당일 판단 네 가지 입력(독립 시험)', "14:00 입장(퍼레이드 15:45·미키 대기 35분) → 퍼레이드부터. 퍼레이드 직전 입장 → 지정 관람 구간으로 바로. 미키 만남 17:00 마감 → 입장 직후 미키. 야간 공연 20:45와 21:00 차량 → 차량 예약·승차점·기사 조정부터 확인. 늦어지면 푸·회전목마·트리·카발케이드부터 생략", adv.join(' ‖ '), adv[0].startsWith('14:00 입장→parade|오후 퍼레이드') && adv[1].startsWith('퍼레이드 직전 입장→parade-now') && adv[1].includes('지정 관람 구간') && adv[2].startsWith('미키 조기 마감→mickey|상상의 정원에서 미키 만나기(마감이 일러 먼저)') && adv[3].includes('귀가 차량이 겹쳐요') && adv.every(a => a.includes('트리 점등') || a.includes('겹쳐요')));
  page.off('response', onResp); await tabTo(page, 'home'); await page.tap('#dates [data-id="0"]');
}
const res2 = a => a.length ? a.slice(0, 5).join(', ') + (a.length > 5 ? ' 외 ' + (a.length - 5) : '') : 0;

/* v2.9.1: 12월 28일 홈의 ‘오늘의 동선’(통합지시서 맨 위 절). 홈·시간표·상세·다음 장소 안내가 같은 순서인지 실제 버튼으로 확인해요. */
/* v2.10 · 네 날짜 홈 지도의 가운데 이동 버튼과 역 이름(통합지시서 12월 3일 맨 위 두 절).
   기대 목록은 지시서의 날짜별 적용표에서 손으로 옮긴 독립 목록이에요(앱 데이터에서 만들지 않아요). */
const J_EXPECT = {
  0: ['KE881 · 푸동 T1로', '자기부상열차 · 2호선', '지하철 2호선 · 정대광장으로', '도보 · 동방명주로', '도보 · 상하이타워로', '도보 · 관광터널 푸동 입구로', '관광터널 · 와이탄으로', '도보 · 양꼬치 B관 6층으로', '도보 · 난징동루 보행가로', '도보 · 호텔로'],
  1: ['오전 차 · 주가각으로', '도보 · 과식원 선착장으로', '나룻배 · 북대가에서 내려요', '방생교 옆 · 웨이수이위안', '도보 · 강남제일다루로', '도보 · 기사 승차점으로', '오후 차 · 주가각→예원', '도보 · BFC몰로', '건물 안 · 루프탑으로', '디디로 호텔 복귀'],
  2: ['지하철 10호선 · 청사로', '도보 · 신천지 북리로', '도보 · 티엔즈팡 1호문으로', '도보 · 일월광중심으로', '밴 집합 · 식당 층→승차 문', '디즈니행 밴', '도보 · 퍼레이드 관람 위치로', '도보 · 주토피아 핫 퍼슈트로', '주토피아 안 · 거리로', '판타지랜드의 곰돌이 푸로', '도보 · 피노키오 키친으로', '도보 · 상상의 정원 미키로', '도보 · 성 앞 공연 자리로', '도보 · 정문 쪽 승차 지점으로', '귀가 밴 · 호텔로'],
  3: ['도보 · 보행가 초입으로', '도보 · 제일식품상점으로', '도보 · 호텔 로비로', '차량 · 푸동 T1로', '수속 후 탑승구로', 'KE888 · 인천으로']
};
async function v210Flow(page, G, offline) {
  const sfx = offline ? '-offline' : '';
  const keep = await page.evaluate(() => ['shTripLegPick', 'shTripDisneyRoute', 'shTripDisneyDay', 'shTripDinner2', 'shTripTimes', 'shTripNotes'].map(k => [k, localStorage.getItem(k)]));
  await page.evaluate(() => { for (const k of ['shTripLegPick', 'shTripDisneyRoute', 'shTripDisneyDay', 'shTripDinner2']) localStorage.removeItem(k); render(); });
  const saved0 = await page.evaluate(() => ({ n: days.reduce((a, d) => a + d.items.length, 0), times: localStorage.getItem('shTripTimes'), notes: localStorage.getItem('shTripNotes') }));
  const chips = () => page.evaluate(() => [...document.querySelectorAll('#routeMap .rm-move')].sort((a, b) => parseFloat(a.style.top) - parseFloat(b.style.top)).map(b => ({ key: b.dataset.leg, label: b.querySelector('b').textContent, aria: b.getAttribute('aria-label'), vis: [...b.querySelectorAll('.rm-chip-text > *')].map(x => x.textContent).join(' '), cx: Math.round(b.getBoundingClientRect().left + b.getBoundingClientRect().width / 2 - document.getElementById('routeMap').getBoundingClientRect().left), w: Number(document.getElementById('routeMap').dataset.w) })));
  for (const m of ['adult', 'kid']) {
    await setMode(page, m); await tabTo(page, 'home');
    for (let d = 0; d < 4; d++) {
      await page.tap(`#dates [data-id="${d}"]`); await sleep(250);
      const list = await chips(); const taps = []; let aria = 0, center = 0;
      for (const c of list) {
        if (c.aria === c.vis + ' · 이동 안내') aria++;
        if (Math.abs(c.cx - c.w / 2) <= 2) center++;
        const sel = `#routeMap [data-leg="${c.key}"]`;
        await page.evaluate(q => document.querySelector(q).scrollIntoView({ block: 'center' }), sel); await sleep(120); const y0 = await page.evaluate(() => Math.round(scrollY));
        await page.tap(sel); await page.waitForSelector('#modal[open]'); await sleep(180);
        const got = await page.evaluate(() => sheet[0] + '|' + document.getElementById('sheetTitle').textContent + '|' + ((document.querySelector('#body .leg-h') || {}).textContent || ''));
        await page.goBack(); await page.waitForFunction(() => !document.getElementById('modal').open); await sleep(250);
        const back = await page.evaluate(() => ({ day, y: Math.round(scrollY), tab, f: document.activeElement && document.activeElement.dataset.leg }));
        taps.push(c.label + (got.startsWith('move|' + c.label + '|') && / → /.test(got) ? '' : '≠' + got) + (back.day === d && back.tab === 'home' && Math.abs(back.y - y0) <= 4 && back.f === c.key ? '' : ' 복원✗' + JSON.stringify(back)));
      }
      if (m === 'adult' || d === 0) { await page.evaluate(() => window.scrollTo(0, document.getElementById('routeMap').getBoundingClientRect().top + scrollY - 60)); await sleep(200); await shot(page, `J1-day${d + 1}-home-${m}` + sfx); }
      const labels = list.map(c => c.label);
      rec(G, `홈 → 12월 ${26 + d}일(${m === 'kid' ? '아이용' : '어른용'}${offline ? ', 비행기 모드' : ''}) 가운데 이동 버튼`, `지시서 적용표의 ${J_EXPECT[d].length}개 이동이 순서대로, 모두 지도 가로 가운데. 한 번 누르면 ‘출발 → 도착’ 이동 안내가 열리고(아이용도 길 안내), 뒤로 가면 같은 날짜·스크롤·누른 버튼에 초점. 낭독 이름 = 보이는 글자`, `${labels.join(' / ')} · 가운데 ${center}/${list.length} · 낭독 일치 ${aria}/${list.length} · 누름 ${taps.filter(t => /≠|✗/.test(t)).join(', ') || '전부 통과'}`, JSON.stringify(labels) === JSON.stringify(J_EXPECT[d]) && center === list.length && aria === list.length && taps.every(t => !/≠|✗/.test(t)));
    }
  }
  await setMode(page, 'adult'); await tabTo(page, 'home'); await page.tap('#dates [data-id="0"]'); await sleep(250);
  /* 12/26 ‘지하철 2호선 · 정대광장으로’ 한 번 탭 → 첫 화면 */
  const zdSel = '#routeMap .rm-move[data-leg="0:bag>lunch1:0"]';
  const chipTxt = await page.evaluate(q => document.querySelector(q).textContent, zdSel);
  await page.evaluate(q => document.querySelector(q).scrollIntoView({ block: 'center' }), zdSel); await sleep(150); const zy = await page.evaluate(() => Math.round(scrollY));
  await page.tap(zdSel); await page.waitForSelector('#modal[open] #legCard'); await sleep(250);
  const first = await page.evaluate(() => { const inView = e => { if (!e) return false; const r = e.getBoundingClientRect(); return r.height > 0 && r.top >= 0 && r.bottom <= innerHeight; }; const b = document.getElementById('body'); const on = b.querySelector('.st-top .st-on'), off = b.querySelector('.st-top .st-off'), ex = b.querySelector('.leg-exit'), cp = b.querySelector('.st-top .st-copy'); return { scroll: document.getElementById('modal').scrollTop, h: (b.querySelector('.leg-h') || {}).textContent, on: on && on.textContent, off: off && off.textContent, exit: ex && ex.textContent, vis: [b.querySelector('.leg-h'), on, off, ex, cp].map(inView).join(','), order: on && off && on.compareDocumentPosition(off) === 4 }; });
  await page.tap('#body .st-top .st-off .st-copy'); await sleep(150); const clip = await page.evaluate(() => navigator.clipboard.readText().catch(() => '?'));
  await shot(page, 'J2-day1-hotel-to-zhengda-first-screen' + sfx);
  await page.goBack(); await page.waitForFunction(() => !document.getElementById('modal').open); await sleep(250);
  const zb = await page.evaluate(() => ({ day, y: Math.round(scrollY), f: document.activeElement && document.activeElement.dataset.leg }));
  rec(G, `12/26 홈 → ‘지하철 2호선 · 정대광장으로’ 한 번 탭${offline ? '(비행기 모드)' : ''}`, "홈 버튼에 ‘12:00 출발’·‘역까지 도보 약 3~8분 · 1정거장’. 스크롤 없이 제목 ‘호텔 → 정대광장’, 타는 곳 난징동루역(난징둥루)/East Nanjing Road · 南京东路 → 내리는 곳 루자주이역(루자쭈이)/Lujiazui · 陆家嘴 · 1정거장, ‘2번 출구(Exit 2 · 2号口)’, 한자 복사 버튼이 첫 화면에 보임. 복사값은 陆家嘴만. 뒤로 → 같은 날짜·위치·버튼", `버튼 ${chipTxt} · 첫 화면 ${first.h} / ${first.on} / ${first.off} / ${first.exit} · 화면 안 ${first.vis} · 복사 ${clip} · 뒤로 ${JSON.stringify(zb)}`, /12:00 출발/.test(chipTxt) && /역까지 도보 약 3~8분 · 1정거장/.test(chipTxt) && first.scroll === 0 && first.h === '호텔 → 정대광장' && /^타는 곳난징동루역\(난징둥루\)East Nanjing Road · 南京东路/.test(first.on) && /^내리는 곳 · 1정거장루자주이역\(루자쭈이\)Lujiazui · 陆家嘴/.test(first.off) && first.exit === '한 정거장 뒤 내려 2번 출구(Exit 2 · 2号口)로 가세요.' && first.vis === 'true,true,true,true,true' && first.order && clip === '陆家嘴' && zb.day === 0 && Math.abs(zb.y - zy) <= 4 && zb.f === '0:bag>lunch1:0');
  const pin = await page.evaluate(() => document.querySelector('#routeMap .rm-stop[data-id=lunch1]').getAttribute('aria-label'));
  rec(G, '정대광장 핀과 출발 버튼의 시각 구분', "핀은 ‘정대광장 점심 · 13시 무렵(계획)’, 버튼은 ‘12:00 출발’(고친 시각이 있으면 그 시각 출발)", pin + ' · ' + chipTxt, /정대광장 점심 13시 무렵\(계획\)/.test(pin) && /^12:00 출발/.test(chipTxt));
  /* 관광터널도 같은 방식 */
  const tnSel = '#routeMap .rm-move[data-leg="0:tower>bund:1"]';
  await page.evaluate(q => document.querySelector(q).scrollIntoView({ block: 'center' }), tnSel); await sleep(150); const ty = await page.evaluate(() => Math.round(scrollY));
  await page.tap(tnSel); await page.waitForSelector('#modal[open] #legCard'); await sleep(200);
  const tn = await page.evaluate(() => { const inView = e => { if (!e) return false; const r = e.getBoundingClientRect(); return r.height > 0 && r.top >= 0 && r.bottom <= innerHeight; }; const b = document.getElementById('body'); return { h: b.querySelector('.leg-h').textContent, steps: [...b.querySelectorAll('.leg-steps li')].map(l => l.textContent).join(' / '), vis: inView(b.querySelector('.leg-steps')) }; });
  await shot(page, 'J3-day1-tunnel' + sfx);
  await page.goBack(); await page.waitForFunction(() => !document.getElementById('modal').open); await sleep(250);
  const tb = await page.evaluate(() => ({ day, y: Math.round(scrollY), f: document.activeElement && document.activeElement.dataset.leg }));
  rec(G, '12/26 관광터널 버튼 한 번 탭', '첫 화면에 ‘관광터널 푸동 쪽 → 천이광장(와이탄)’과 타기·푸시 쪽에서 천이광장까지 걷기(약 1~3분) 단계. 뒤로 → 같은 위치', `${tn.h} · ${tn.steps} · 화면 안 ${tn.vis} · 뒤로 ${JSON.stringify(tb)}`, tn.h === '관광터널 푸동 쪽 → 천이광장(와이탄)' && /객차를 타요/.test(tn.steps) && /약 1~3분/.test(tn.steps) && tn.vis && tb.day === 0 && Math.abs(tb.y - ty) <= 4 && tb.f === '0:tower>bund:1');
  /* 네 경로의 역 이름 */
  const route = (type, id) => page.evaluate(([t, i]) => { closeModal(); showSheet(t, i); const R = document.querySelector('#body .st-route'); if (!R) return null; const rows = [...R.querySelectorAll('.st-row')]; return { st: rows.map(r => r.dataset.st || 'gate').join(','), off: rows.filter(r => r.classList.contains('st-off')).map(r => r.dataset.st).join(','), next: rows.filter(r => r.classList.contains('st-next')).map(r => r.dataset.st + (r.closest('details:not([open])') ? '(접힘)' : '')).join(','), dir: rows.filter(r => r.classList.contains('st-dir')).map(r => r.textContent).join(), closed: !!R.closest('details:not([open])'), xtd: (R.querySelector('[data-st=xtd] .st-en') || {}).innerHTML || '', ticket: (R.querySelector('.st-ticket') || {}).textContent || '', copies: [...R.querySelectorAll('.st-copy')].map(b => b.dataset.id).join(','), text: R.textContent }; }, [type, id]);
  const r1 = await route('stop', 'maglev');
  await page.evaluate(() => { closeModal(); openSheet('stop', 'maglev'); }); await sleep(200); await page.evaluate(() => document.querySelector('#body .st-route').scrollIntoView({ block: 'start' })); await sleep(150); await shot(page, 'J4-day1-maglev-stations' + sfx); await page.goBack(); await sleep(200);
  rec(G, '첫날 공항 → 호텔 역 이름', '롱양루역(룽양루)에서 2호선 시내 방향(판샹루·국가회계학원 방면) 환승, 다음 역 세기공원(펼치지 않아도 보임) → ②~⑤ → ⑥ 난징동루 하차. 발매기 목적지 ‘난징동루 · East Nanjing Road · 南京东路’. 방면 종착역은 하차역이 아님', `${r1 && r1.st} · 하차 ${r1 && r1.off} · 다음 ${r1 && r1.next} · ${r1 && r1.dir.slice(0, 40)} · ${r1 && r1.ticket}`, !!r1 && r1.st === 'longyang,panxiang,century,sstm,cave,pdnr,ljz,njdl' && r1.off === 'njdl' && r1.next === 'century' && /판샹루·국가회계학원 방면/.test(r1.dir) && !/여기서 내려요/.test(r1.dir) && r1.ticket === '발매기에서 고를 목적지 난징동루 · East Nanjing Road · 南京东路' && /세기공원\(Century Park · 世纪公园\)/.test(r1.text));
  const r3 = await route('stop', 'sub');
  rec(G, '셋째 날 10호선 역 이름', "난징동루 → ① 예원역(위위안) → ② 라오시먼역 → ③ 신천지역(신톈디) 하차, 영문은 Xintiandi 굵게, 훙차오 기차역행·항중루행은 보조 안내", `${r3 && r3.st} · 하차 ${r3 && r3.off} · ${r3 && r3.xtd}`, !!r3 && r3.st === 'njdl,yuyuan,lxm,xtd' && r3.off === 'xtd' && r3.next === 'yuyuan' && /<b>Xintiandi<\/b>/.test(r3.xtd) && /예원역\(위위안\)/.test(r3.text) && /신천지역\(신톈디\)/.test(r3.text) && /훙차오 기차역행/.test(r3.text) && /항중루행/.test(r3.text));
  const rCar = await route('stop', 'out');
  await page.evaluate(() => { localStorage.setItem('shTripLegPick', JSON.stringify({ d4go: 'rail' })); });
  const rRail = await route('stop', 'out');
  rec(G, '귀국일 철도 역 이름(차량/철도 선택)', "차량을 고르면 지하철 안내는 접혀 있음. 철도를 고르면 난징동루 → 루자주이 방면 → 롱양루에서 자기부상열차로 환승 → 푸동공항 1·2터미널역 → T1 국제선 출발(Terminal 1 · International Departures / 1号航站楼·国际出发), 2호선 공항행 직통 대안 따로 표시", `차량: 접힘 ${rCar && rCar.closed} · 철도: ${rRail && rRail.st} · 하차 ${rRail && rRail.off} · 접힘 ${rRail && rRail.closed}`, !!rCar && rCar.closed && !!rRail && !rRail.closed && rRail.st === 'njdl,ljz,pdnr,cave,sstm,century,longyang,pvgT12,gate' && /^longyang/.test(rRail.off) && /Terminal 1 · International Departures · 1号航站楼·国际出发/.test(rRail.text) && /공항행 직통 대안/.test(rRail.text) && rRail.copies.split(',').every(c => !/[가-힣A-Za-z]/.test(c)));
  await page.evaluate(() => { closeModal(); day = 3; render(); openSheet('stop', 'out'); }); await sleep(200); await page.evaluate(() => document.querySelector('#body .st-route').scrollIntoView({ block: 'start' })); await sleep(150); await shot(page, 'J5-day4-rail-stations' + sfx); await page.goBack(); await sleep(200);
  /* 분기마다 홈 버튼 */
  const branch = (set, d) => page.evaluate(([s, d]) => { for (const [k, v] of Object.entries(s)) v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); closeModal(); tab = 'home'; day = d; render(); return { chips: [...document.querySelectorAll('#routeMap .rm-move')].sort((a, b) => parseFloat(a.style.top) - parseFloat(b.style.top)).map(b => b.querySelector('b').textContent + '｜' + (b.querySelector('small') || {}).textContent), pins: [...document.querySelectorAll('#routeMap .rm-stop')].map(b => b.dataset.id || b.dataset.act) }; }, [set, d]);
  const B = {};
  B.rail = await branch({ shTripLegPick: { d4go: 'rail' } }, 3);
  B.rest = await branch({ shTripLegPick: { d4walk: 'rest' } }, 3);
  B.crab = await branch({ shTripLegPick: { dinner1: 'crab' } }, 0);
  B.yu = await branch({ shTripLegPick: null, shTripDinner2: { shop: 'yulan' } }, 1);
  B.bfc = await branch({ shTripDinner2: { shop: 'laoji' } }, 1);
  B.mf = await branch({ shTripDinner2: null, shTripDisneyRoute: { route: 'mickeyFirst' } }, 2);
  B.skip = await branch({ shTripDisneyRoute: null, shTripLegPick: { skipRides: true, dinner3: 'bbq' } }, 2);
  const has = (b, s) => b.chips.some(c => c.includes(s));
  rec(G, '12/29 철도안·객실 휴식', "철도: 쇼핑 핀 없이 ‘호텔 로비로 · 09:25 합류’ → ‘철도 · 푸동 T1로(2호선 → 롱양루 자기부상열차)’, 차량 버튼 없음. 객실 휴식: 산책·쇼핑 핀과 도보 버튼 없이 차량 버튼만", `철도 ${B.rail.chips.join(' / ')} · 휴식 ${B.rest.chips.join(' / ')}`, has(B.rail, '철도 · 푸동 T1로｜2호선 → 롱양루 자기부상열차') && has(B.rail, '09:25') && !has(B.rail, '차량 ·') && !B.rail.pins.includes('shop') && JSON.stringify(B.rest.pins) === JSON.stringify(['pack', 'airport', 'incheon']) && B.rest.chips[0].startsWith('차량 · 푸동 T1로') && !has(B.rest, '보행가') && !has(B.rest, '제일식품'));
  rec(G, '12/26 대체 저녁(셰자다위안)', '와이탄→그 지점으로, 양꼬치 B관 문구와 30분이 남지 않음', B.crab.chips.slice(7, 9).join(' / '), has(B.crab, '도보 · 셰자다위안(해가대원) 와이탄점으로') && !has(B.crab, '양꼬치 B관') && !has(B.crab, '도보 약 30분'));
  rec(G, '12/27 예원 저녁/BFC 저녁', "예원(옥란상): 구곡교→옥란상, 저녁→BFC 야경은 걷기(약 10~15분). BFC(라오지탕): 구곡교→BFC몰 도보 약 10~15분, 야경은 같은 건물 층 이동", `예원 ${B.yu.chips.slice(7, 9).join(' / ')} · BFC ${B.bfc.chips.slice(7, 9).join(' / ')}`, has(B.yu, '도보 · 옥란상으로') && has(B.yu, '도보 · BFC 야경으로') && !has(B.yu, '건물 안') && has(B.bfc, '도보 · BFC몰로｜도보 약 10~15분') && has(B.bfc, '건물 안 · 루프탑으로') && !has(B.bfc, '옥란상'));
  rec(G, '12/28 미키 먼저', '정문→상상의 정원(정원까지 약 5분)→피노키오 앞 퍼레이드(약 5분), 저녁→성 앞 관람 구역(당일 지정 구역 확인). 정문→퍼레이드 버튼·저녁→미키 버튼 없음', B.mf.chips.slice(6).join(' / '), B.mf.chips[6] === '도보 · 상상의 정원 미키로｜정원까지 도보 약 5분' && B.mf.chips[7] === '도보 · 피노키오 앞 퍼레이드｜도보 약 5분' && has(B.mf, '도보 · 성 앞 관람 구역으로｜당일 지정 구역 확인') && !has(B.mf, '퍼레이드 관람 위치로') && B.mf.chips.filter(c => c.startsWith('도보 · 상상의 정원')).length === 1);
  rec(G, '12/28 선택 놀이 생략 + 바보사 바운티', '선택 놀이 핀·곰돌이 푸 버튼 없이 주토피아→바보사 바운티, 바보사→정원 약 5~10분. 피노키오 시간 없음. 시간표 53개 유지(선택 놀이는 ‘시간이 남으면’ 칸)', `${B.skip.chips.slice(8).join(' / ')} · 핀 ${B.skip.pins.slice(5).join(',')}`, !B.skip.pins.includes('familyrides') && !has(B.skip, '곰돌이 푸') && has(B.skip, '도보 · 바보사 바운티로') && has(B.skip, '도보 · 상상의 정원 미키로｜정원까지 도보 약 5~10분') && !has(B.skip, '피노키오'));
  const planSkip = await page.evaluate(() => { tab = 'plan'; render(); const n = document.querySelectorAll('#content .stop[data-act=stop]').length, opt = [...document.querySelectorAll('#plan2 .optional-shows [data-id]')].map(b => b.dataset.id).join(','); tab = 'home'; render(); return n + '|' + opt; });
  rec(G, '선택 놀이 생략 시 시간표', '일정 53개 그대로, 선택 놀이는 트리 점등·카발케이드와 함께 접힌 칸', planSkip, planSkip === '53|familyrides,tree,caval');
  /* 이동 안내 안에서 고르기 → 홈과 상세가 함께 바뀜 */
  await page.evaluate(() => { localStorage.removeItem('shTripLegPick'); closeModal(); render(); }); await tabTo(page, 'home'); await page.tap('#dates [data-id="2"]'); await sleep(200);
  await page.locator('#routeMap [data-leg="2:familyrides>dinner3:0"]').scrollIntoViewIfNeeded(); await page.tap('#routeMap [data-leg="2:familyrides>dinner3:0"]'); await page.waitForSelector('#legCard'); await sleep(150);
  await page.locator('[data-act=legPick][data-id="dinner3:bbq"]').scrollIntoViewIfNeeded(); await page.tap('[data-act=legPick][data-id="dinner3:bbq"]'); await sleep(250);
  const pk = await page.evaluate(() => [document.getElementById('sheetTitle').textContent, localStorage.getItem('shTripLegPick'), document.activeElement.dataset.id].join('|'));
  await page.goBack(); await sleep(250);
  const pkHome = await page.evaluate(() => [...document.querySelectorAll('#routeMap .rm-move b')].map(b => b.textContent).filter(t => /바보사|피노키오/.test(t)).join(','));
  rec(G, '이동 안내에서 ‘바보사 바운티’ 고르기', '같은 화면이 바보사 바운티 경로로 바뀌고 고른 버튼에 초점, 홈 버튼도 바뀜', `${pk} · 홈 ${pkHome}`, pk.startsWith('도보 · 바보사 바운티로|{"dinner3":"bbq"}|dinner3:bbq') && pkHome === '도보 · 바보사 바운티로');
  /* 저장 자료 보존 */
  await page.evaluate(k => { for (const [a, b] of k) b === null ? localStorage.removeItem(a) : localStorage.setItem(a, b); closeModal(); render(); }, keep);
  const saved1 = await page.evaluate(() => ({ n: days.reduce((a, d) => a + d.items.length, 0), times: localStorage.getItem('shTripTimes'), notes: localStorage.getItem('shTripNotes') }));
  rec(G, '저장 자료와 일정 수', '53개 일정, 고친 시각·메모가 시험 전과 같음(이동 선택은 shTripLegPick 하나에만 저장)', `${saved1.n}개 · 시각 ${saved1.times === saved0.times ? '같음' : '다름'} · 메모 ${saved1.notes === saved0.notes ? '같음' : '다름'}`, saved1.n === 53 && saved1.times === saved0.times && saved1.notes === saved0.notes);
  await tabTo(page, 'home');
}

/* ── v2.11 종이 여행수첩 홈(「어른용과 아이용 전환 시안」) ──
   기대값은 시안 HTML에서 옮겨 적었어요: 날짜별 사진 카드, 아이용 제목. 어른용 제목·일정 수는 지시서 표(EXPECT_ALL)와 같아요. */
const U_CARDS = [['bag', 'lunch1', 'pearl'], ['garden', 'boat', 'yuyuan'], ['gov', 'tian', 'zooland'], ['walk4', 'out']];
const U_ADULT = ['푸동에서 와이탄까지', '물길 따라 주가각', '신천지에서 주토피아로', '난징동루의 마지막 아침'];
const U_KID = ['상하이야, 안녕!', '물길 위의 작은 배', '주디와 닉을 만나요', '다시 집으로'];
const U_DATES = ['12.26 토 첫째 날', '12.27 일 둘째 날', '12.28 월 셋째 날', '12.29 화 넷째 날'];
async function v211Flow(page, G, offline) {
  const sfx = offline ? '-offline' : '';
  const keep = await page.evaluate(() => ['shTripTimes', 'shTripNotes', 'shTripLegPick', 'shTripAte', 'shTripBought'].map(k => [k, localStorage.getItem(k)]));
  const stamps0 = await page.evaluate(() => localStorage.getItem('shTripStamps'));
  await closeSheet(page); await tabTo(page, 'home');
  const greet = {};
  for (const m of ['adult', 'kid']) {
    await page.tap(`.mode-pair [data-id=${m}]`); await page.waitForFunction(x => mode === x, m); await sleep(200);
    for (let d = 0; d < 4; d++) {
      await page.tap(`#dates [data-id="${d}"]`); await sleep(300);
      const o = await page.evaluate(async () => {
        const imgs = [...document.querySelectorAll('#nbSpread img')]; await Promise.all(imgs.map(i => i.decode().catch(() => {})));
        const hb = document.querySelector('header .mode-pair').getBoundingClientRect(), ht = document.querySelector('header [data-act=hotel]').getBoundingClientRect();
        return { pressed: [...document.querySelectorAll('#dates [aria-pressed=true]')].map(b => b.textContent.replace(/\s+/g, ' ').trim()), dates: [...document.querySelectorAll('#dates .date')].map(b => b.textContent.replace(/\s+/g, ' ').trim()),
          greet: document.getElementById('greeting').textContent, h: document.getElementById('nbH').textContent, cards: [...document.querySelectorAll('#nbSpread .nb-entry')].map(a => a.id.slice(3)),
          imgs: imgs.length, broken: imgs.filter(i => !(i.naturalWidth > 0)).map(i => i.getAttribute('src')), rows: document.querySelectorAll('#timebook .nb-row').length, tb: document.getElementById('timebookH').textContent,
          listen: document.querySelectorAll('#nbSpread [data-act=nbListen]').length, stamp: document.querySelectorAll('#nbSpread [data-act=stamp]').length, slips: document.querySelectorAll('#nbSpread .nb-slip').length,
          route: !!document.getElementById('routeMap'), search: !!document.getElementById('placeQuery'), order: ['placeQuery', 'nbH', 'nbSpread', 'timebook', 'routeMap'].map(id => Math.round(document.getElementById(id).getBoundingClientRect().top + scrollY)),
          head: hb.width > 0 && ht.width > 0 && ht.right <= innerWidth && hb.top < 60, ox: document.documentElement.scrollWidth - document.documentElement.clientWidth, credit: !!document.querySelector('.nb-credits a[href*="wikimedia"]') };
      });
      greet[m + d] = o.greet;
      const sorted = o.order.every((v, i, a) => !i || v > a[i - 1]);
      const ok = o.pressed.length === 1 && o.pressed[0] === U_DATES[d] && o.dates.join('|') === U_DATES.join('|') && o.h === (m === 'kid' ? U_KID : U_ADULT)[d] && o.cards.join() === U_CARDS[d].join() && o.broken.length === 0 && o.imgs >= U_CARDS[d].length * 2 &&
        o.rows === EXPECT_ALL[d] && o.tb.includes(['첫째', '둘째', '셋째', '넷째'][d]) && o.stamp === U_CARDS[d].length && o.listen === (m === 'kid' ? U_CARDS[d].length : 0) && o.route && o.search && sorted && o.head && o.ox <= 0 && o.credit;
      rec(G, `${m === 'kid' ? '아이용' : '어른용'} 홈 12월 ${26 + d}일 버튼${offline ? ' (비행기 모드)' : ''}`, `머리말에 모드 전환·호텔 주소, 날짜 4개(‘${U_DATES[d]}’ 하나만 선택), 제목 ‘${(m === 'kid' ? U_KID : U_ADULT)[d]}’, 사진 카드 ${U_CARDS[d].join('·')}(사진·스티커 모두 표시, 출처 링크), 앱 도장 ${U_CARDS[d].length}개${m === 'kid' ? '·듣기 ' + U_CARDS[d].length + '개' : ''}, 전체 시간표 ${EXPECT_ALL[d]}줄, 검색→제목→사진→시간표→세로 동선 순서, 가로 넘침 없음`,
        JSON.stringify({ ...o, dates: undefined, order: sorted }), ok);
      await page.evaluate(() => window.scrollTo(0, 0)); await sleep(150);
      await shot(page, `U1-day${d + 1}-home-${m}` + sfx); if (!offline) await shot(page, `U1-day${d + 1}-home-${m}-full`, true);
    }
  }
  const gOk = ['adult', 'kid'].every(m => new Set([0, 1, 2, 3].map(d => greet[m + d])).size === 4);
  rec(G, `날짜마다 안내 문구가 바뀜${offline ? ' (비행기 모드)' : ''}`, '어른용·아이용 각각 네 날짜의 인사가 서로 다름', JSON.stringify(greet), gOk);
  /* 모드 바꾸기·상세 열고 닫기 → 보던 날짜 유지 */
  await page.tap('#dates [data-id="2"]'); await sleep(200);
  await page.tap('.mode-pair [data-id=adult]'); await page.waitForFunction(() => mode === 'adult'); await sleep(200);
  const k1 = await page.evaluate(() => ({ day, pressed: document.querySelector('#dates [aria-pressed=true]').dataset.id, h: document.getElementById('nbH').textContent }));
  await page.tap('#nbSpread [data-act=nbOpen] >> nth=0'); await page.waitForSelector('#modal[open]'); await sleep(200);
  const det = await page.evaluate(() => ({ type: sheet[0], id: sheet[1], fig: !!document.querySelector('#body .nb-fig img'), credit: !!document.querySelector('#body .nb-fig a[href*="wikimedia"]'), toRow: (document.querySelector('#body [data-act=toRow]') || {}).textContent }));
  await page.goBack(); await page.waitForFunction(() => !document.getElementById('modal').open); await sleep(200);
  const k2 = await page.evaluate(() => ({ day, f: document.activeElement && document.activeElement.dataset.act }));
  rec(G, `셋째 날에서 아이용→어른용 전환, 사진 상세 열고 닫기${offline ? ' (비행기 모드)' : ''}`, '날짜 그대로(셋째 날), 사진을 누르면 기존 장소 상세(수첩 사진·출처·‘12.28 셋째 날 시간표에서 보기’), 닫으면 같은 날짜·누른 사진으로', JSON.stringify({ k1, det, k2 }),
    k1.day === 2 && k1.pressed === '2' && k1.h === U_ADULT[2] && det.type === 'stop' && det.id === 'gov' && det.fig && det.credit && det.toRow === '12.28 셋째 날 시간표에서 보기' && k2.day === 2 && k2.f === 'nbOpen');
  /* 첫째 날 → ㅂㅅㄱ → 방생교 상세 → 둘째 날 시간표의 방생교 */
  await page.tap('#dates [data-id="0"]'); await sleep(200);
  await page.fill('#placeQuery', 'ㅂㅅㄱ'); await sleep(250);
  const hits = await page.$$eval('#searchResults .search-hit', x => x.map(b => b.dataset.key));
  await page.tap('#searchResults [data-key="stop:bridge"]'); await page.waitForSelector('#modal[open]'); await sleep(200);
  const br = await page.evaluate(() => ({ type: sheet[0], id: sheet[1], h: document.querySelector('#body h2').textContent, to: document.querySelector('#body [data-act=toRow]').textContent }));
  await shot(page, 'U2-search-bridge-detail' + sfx);
  await page.tap('#body [data-act=toRow]'); await page.waitForFunction(() => !document.getElementById('modal').open); await sleep(450);
  const row = await page.evaluate(() => { const r = document.getElementById('row-bridge').getBoundingClientRect(); return { day, tab, q: document.getElementById('placeQuery').value, pressed: document.querySelector('#dates [aria-pressed=true]').dataset.id, focus: document.activeElement.id, inView: r.top >= 50 && r.bottom <= innerHeight - 90, hist: history.state.sheets.length }; });
  await shot(page, 'U3-day2-timetable-bridge' + sfx);
  rec(G, `첫째 날 홈 → ‘ㅂㅅㄱ’ → 방생교 상세 → 둘째 날 시간표${offline ? ' (비행기 모드)' : ''}`, '검색 결과에 방생교, 기존 장소 상세가 열리고 ‘12.27 둘째 날 시간표에서 보기’ → 상세 닫힘, 둘째 날 선택, 시간표의 방생교 줄이 화면 안에서 초점', JSON.stringify({ hits, br, row }),
    hits.includes('stop:bridge') && br.type === 'stop' && br.id === 'bridge' && br.to === '12.27 둘째 날 시간표에서 보기' && row.day === 1 && row.tab === 'home' && row.pressed === '1' && row.focus === 'row-bridge' && row.inView && row.hist === 0 && row.q === '');
  /* ‘웨’·‘渭水园’ → 웨이수이위안 → 기존 메뉴·주문 */
  await page.fill('#placeQuery', '웨'); await sleep(250);
  const we = await page.$$eval('#searchResults .search-hit', x => x.map(b => b.dataset.key));
  await page.fill('#placeQuery', '渭水园'); await sleep(250);
  const wz = await page.$$eval('#searchResults .search-hit', x => x.map(b => b.dataset.key));
  await page.tap('#searchResults [data-key="shop:weishui"]'); await page.waitForSelector('#modal[open]'); await sleep(250);
  const add = '#body .stepper [data-delta="1"][data-index="0"]';
  await page.locator(add).scrollIntoViewIfNeeded(); await page.tap(add); await sleep(150);
  const fo = await page.evaluate(() => ({ type: sheet[0], id: sheet[1], steppers: document.querySelectorAll('#body .stepper').length, total: (document.getElementById('orderTotal') || {}).textContent, show: !!document.querySelector('#body [data-act=showOrder]') }));
  await shot(page, 'U4-weishui-order' + sfx);
  await page.tap('#body .stepper [data-delta="-1"][data-index="0"]'); await sleep(100);
  await page.goBack(); await page.waitForFunction(() => !document.getElementById('modal').open); await sleep(250);
  const fb = await page.evaluate(() => ({ day, q: document.getElementById('placeQuery').value }));
  rec(G, `‘웨’·‘渭水园’ 검색 → 식당 상세 → 메뉴·주문${offline ? ' (비행기 모드)' : ''}`, '두 검색 모두 웨이수이위안, 기존 식당 상세의 수량 칸·‘점원에게 보여주기’, ＋ 한 번에 ‘총 1개 선택’, 닫으면 같은 날짜·검색어', JSON.stringify({ we, wz, fo, fb }),
    we.includes('shop:weishui') && wz[0] === 'shop:weishui' && fo.type === 'food' && fo.id === 'weishui' && fo.steppers > 2 && fo.total === '총 1개 선택' && fo.show && fb.day === 1 && fb.q === '渭水园');
  await page.tap('[data-act=searchClear]'); await sleep(150);
  /* 호텔 주소: 아이용·넷째 날에서도 한 번에, 이름·주소 각각 복사 → 닫기 → 같은 날짜 */
  await page.tap('.mode-pair [data-id=kid]'); await page.waitForFunction(() => mode === 'kid'); await page.tap('#dates [data-id="3"]'); await sleep(200);
  await page.evaluate(() => { window.__copied = []; const w = navigator.clipboard && navigator.clipboard.writeText; if (navigator.clipboard) navigator.clipboard.writeText = t => { window.__copied.push(t); return Promise.resolve(); }; });
  await page.tap('header [data-act=hotel]'); await page.waitForSelector('#modal[open]'); await sleep(200);
  await page.tap('#body [data-act=copyName]'); await sleep(100); await page.tap('#body [data-act=copyAddr]'); await sleep(100);
  const ho = await page.evaluate(() => ({ type: sheet[0], title: document.getElementById('sheetTitle').textContent, copied: window.__copied, name: document.querySelector('#body .copy-name').textContent, addr: document.querySelector('#body .copy-addr').textContent }));
  await shot(page, 'U5-hotel-address-kid' + sfx);
  await page.tap('#modal [data-act=close]'); await page.waitForFunction(() => !document.getElementById('modal').open); await sleep(200);
  const hb = await page.evaluate(() => ({ day, mode }));
  rec(G, `아이용 넷째 날 → 머리말 ‘호텔 주소’ → 복사 → 닫기${offline ? ' (비행기 모드)' : ''}`, '한 번에 기존 호텔 상세(맨 위 복사 카드), 중국어 호텔명·주소를 각각 복사, 닫으면 넷째 날 아이용 그대로', JSON.stringify({ ho, hb }),
    ho.type === 'hotel' && ho.copied[0] === '锦江都城经典上海南京饭店' && ho.copied[1] === '上海市黄浦区山西南路200号' && hb.day === 3 && hb.mode === 'kid');
  /* 아이용 듣기 */
  await page.tap('#nbSpread [data-act=nbListen] >> nth=0'); await sleep(900);
  const au = await page.evaluate(() => ({ id: nbPlaying, src: nbAudio.currentSrc.split('/').pop(), paused: nbAudio.paused, t: nbAudio.currentTime, pressed: document.querySelector('#nbSpread [data-act=nbListen]').getAttribute('aria-pressed'), label: document.querySelector('#nbSpread [data-act=nbListen] span').textContent }));
  await page.tap('#nbSpread [data-act=nbListen] >> nth=0'); await sleep(150);
  const au2 = await page.evaluate(() => ({ paused: nbAudio.paused, label: document.querySelector('#nbSpread [data-act=nbListen] span').textContent }));
  rec(G, `아이용 사진 카드의 듣기${offline ? ' (비행기 모드)' : ''}`, '누르면 그 장소 이야기 음성이 재생(‘멈추기’), 다시 누르면 멈춤', JSON.stringify({ au, au2 }), au.id === 'walk4' && au.src === 'audio-walk4.mp3' && !au.paused && au.t > 0 && au.pressed === 'true' && au.label === '멈추기' && au2.paused && au2.label === '듣기');
  /* 앱 방문 도장: 찍기 → 새로고침 후 유지 → 취소 */
  await page.evaluate(() => localStorage.removeItem('shTripStamps')); await page.tap('#dates [data-id="0"]'); await sleep(200);
  await page.tap('#nbSpread [data-act=stamp][data-id=pearl]'); await sleep(150);
  const st1 = await page.evaluate(() => ({ p: document.querySelector('#nbSpread [data-act=stamp][data-id=pearl]').getAttribute('aria-pressed'), ls: localStorage.getItem('shTripStamps') }));
  await page.reload(); await page.waitForSelector('#nbSpread'); await sleep(400);
  const st2 = await page.evaluate(() => ({ day, p: document.querySelector('#nbSpread [data-act=stamp][data-id=pearl]').getAttribute('aria-pressed'), img: document.querySelector('#nbSpread [data-id=pearl] .nb-signed img').naturalWidth > 0 }));
  await page.locator('#nbSpread [data-act=stamp][data-id=pearl]').scrollIntoViewIfNeeded(); await shot(page, 'U6-stamp-after-reload' + sfx);
  /* 현장 도장 찾기: 종이 도장 장소·후기 링크와 앱 도장 모음을 구분 */
  await page.tap('[data-act=stampbook]'); await page.waitForSelector('#modal[open]'); await sleep(250);
  const sb = await page.evaluate(() => ({ kinds: [...document.querySelectorAll('#body .nb-kinds b')].map(b => b.textContent), field: [...document.querySelectorAll('#body .nb-field summary strong')].map(s => s.textContent), links: document.querySelectorAll('#body .nb-links a[href^="https://"]').length, cols: document.querySelectorAll('#body .nb-col').length, on: [...document.querySelectorAll('#body .nb-col:not(.nb-off)')].map(c => c.dataset.collect) }));
  await shot(page, 'U7-stampbook' + sfx);
  await page.goBack(); await page.waitForFunction(() => !document.getElementById('modal').open); await sleep(150);
  await page.tap('#nbSpread [data-act=stamp][data-id=pearl]'); await sleep(150);
  const st3 = await page.evaluate(() => localStorage.getItem('shTripStamps'));
  rec(G, `앱 방문 도장 찍기·새로고침·취소와 현장 도장 찾기${offline ? ' (비행기 모드)' : ''}`, '동방명주 도장이 찍히고 새로고침 뒤에도 남음, 현장 도장 화면은 ‘종이 도장’·‘앱 도장’을 나눠 보여 주고 실제 장소 4곳·후기 링크, 앱 도장 모음 11칸 중 동방명주만 찍힘, 다시 누르면 취소', JSON.stringify({ st1, st2, sb, st3 }),
    st1.p === 'true' && st1.ls === '["pearl"]' && st2.p === 'true' && st2.img && st2.day === 0 && sb.kinds.join() === '종이 도장,앱 도장' && sb.field.length === 4 && sb.links >= 8 && sb.cols === 11 && sb.on.join() === 'pearl' && st3 === '[]');
  if (stamps0 === null) await page.evaluate(() => localStorage.removeItem('shTripStamps')); else await page.evaluate(v => localStorage.setItem('shTripStamps', v), stamps0);
  const keep2 = await page.evaluate(() => ['shTripTimes', 'shTripNotes', 'shTripLegPick', 'shTripAte', 'shTripBought'].map(k => [k, localStorage.getItem(k)]));
  rec(G, `가족 저장 자료 보존${offline ? ' (비행기 모드)' : ''}`, '시간 수정·메모·이동 선택·식사 기록·쇼핑 체크가 그대로(새 도장은 별도 키 shTripStamps)', JSON.stringify(keep2.map(([k, v]) => k + ':' + (v || '').length)), JSON.stringify(keep) === JSON.stringify(keep2));
  await page.tap('.mode-pair [data-id=adult]'); await page.waitForFunction(() => mode === 'adult'); await page.tap('#dates [data-id="0"]'); await sleep(150);
}
async function day28Flow(page, G, offline) {
  const sfx = offline ? '-offline' : '';
  const keep = await page.evaluate(() => [localStorage.getItem('shTripDisneyRoute'), localStorage.getItem('shTripDisneyDay'), localStorage.getItem('shTripTimes'), localStorage.getItem('shTripNotes')]);
  await page.evaluate(() => { localStorage.removeItem('shTripDisneyRoute'); localStorage.removeItem('shTripDisneyDay'); });
  const mapSeq = () => page.evaluate(() => { const all = [...document.querySelectorAll('#routeMap .rm-stop, #routeMap .rm-chip')].sort((a, b) => parseFloat(a.style.top) - parseFloat(b.style.top)).map(b => b.dataset.act === 'friends3' ? 'friends3' : b.classList.contains('rm-move') ? (['leave3', 'returnvan'].includes(b.dataset.item) ? b.dataset.item : '') : b.dataset.id).filter(Boolean); return all.slice(all.indexOf('disney')); });
  const WANT = ['disney', 'parade', 'zooland', 'break3', 'familyrides', 'dinner3', 'friends3', 'castle', 'leave3', 'returnvan', 'home3'];
  const TITLE = { friends3: '미키와 친구들 만나기' };
  for (const m of ['adult', 'kid']) {
    await setMode(page, m); await tabTo(page, 'home'); await page.tap('#dates [data-id="2"]'); await sleep(250);
    const seq = await mapSeq(); const taps = [];
    for (const id of seq) {
      const sel = id === 'friends3' ? '#routeMap [data-act=friends3]' : ['leave3', 'returnvan'].includes(id) ? `#routeMap .rm-move[data-item="${id}"]` : `#routeMap [data-act=stop][data-id="${id}"]`;
      await page.evaluate(q => document.querySelector(q).scrollIntoView({ block: 'center' }), sel); await sleep(150); const y0 = await page.evaluate(() => Math.round(scrollY));
      await page.tap(sel); await page.waitForSelector('#modal[open]'); await sleep(200);
      const got = await page.evaluate(() => sheet[0] + ':' + (sheet[1] || '') + '|' + document.getElementById('sheetTitle').textContent);
      await page.goBack(); await page.waitForFunction(() => !document.getElementById('modal').open); await sleep(300);
      const back = await page.evaluate(() => ({ day, y: Math.round(scrollY), tab }));
      const want = id === 'friends3' ? 'friends3:' : ['leave3', 'returnvan'].includes(id) ? 'move:2:castle>home3:' : (m === 'kid' ? 'kid:' : 'stop:') + id;   /* v2.10: 승차 지점·귀가 밴은 가운데 이동 버튼 → 이동 안내 */
      taps.push(id + (got.startsWith(want) ? '' : '≠' + got) + (back.day === 2 && back.tab === 'home' && Math.abs(back.y - y0) <= 4 ? '' : ' 복원✗' + JSON.stringify(back)));
    }
    await page.evaluate(() => { document.querySelector('#routeMap [data-id=disney]').scrollIntoView({ block: 'start' }); window.scrollBy(0, -70); }); await sleep(300); await shot(page, `Q1-day3-home-${m}-gate-to-dinner` + sfx);
    await page.evaluate(() => { document.querySelector('#routeMap [data-act=friends3]').scrollIntoView({ block: 'center' }); }); await sleep(300); await shot(page, `Q1-day3-home-${m}-dinner-to-van` + sfx);
    rec(G, `홈 → 12월 28일(${m === 'kid' ? '아이용' : '어른용'}, 저장값 없음)${offline ? '(비행기 모드)' : ''}`, '정문 다음은 퍼레이드, 저녁 다음은 미키 만나기 → 성 앞 야간 공연 → 승차 지점 → 귀가 밴 → 호텔. 버튼마다 그 일정(미키는 기존 ‘미키와 친구들 만나기’) 안내가 열리고, 뒤로 가면 같은 날짜·스크롤', `${seq.join(' → ')} · 누름 ${taps.join(', ')}`, JSON.stringify(seq) === JSON.stringify(WANT) && taps.every(t => !/≠|✗/.test(t)));
  }
  await setMode(page, 'adult');
  const same = await page.evaluate(() => { tab = 'plan'; render(); const plan = [...document.querySelectorAll('#plan2 > .stop')].map(b => b.dataset.id || b.dataset.act); const p = plan.slice(plan.indexOf('disney')); const opt = [...document.querySelectorAll('#plan2 .optional-shows [data-id]')].map(b => b.dataset.id); const next = []; for (const id of ['disney', 'parade', 'zooland', 'break3', 'familyrides', 'dinner3', 'castle', 'leave3', 'returnvan']) { showSheet('stop', id); next.push(id + '>' + document.getElementById('nextStop').dataset.next); } dmapTab = 'route'; /* 앞선 시험이 고른 지도 탭과 무관하게 ‘가족 동선’ 목록을 읽어요 */ showSheet('stop', 'disney'); const list = [...document.querySelectorAll('#routeSteps [data-step]')].map(b => b.dataset.step); closeModal(); tab = 'home'; render(); return { plan: p, next, list, opt }; });
  rec(G, '시간표·상세 목록·‘다음 일정’이 홈과 같은 순서', '시간표의 정문~호텔, 디즈니 상세의 순서 목록, 각 상세의 ‘다음 일정’이 홈 지도와 같고, 트리 점등·카발케이드만 ‘시간이 남으면 볼 공연’', `시간표 ${same.plan.join('→')} · 상세 ${same.list.join('→')} · 다음 ${same.next.join(' ')} · 선택 ${same.opt.join(',')}`, JSON.stringify(same.plan) === JSON.stringify(WANT) && JSON.stringify(same.list) === JSON.stringify(WANT.slice(0, -2).concat(['returnvan', 'home3'])) && same.next.join(' ') === 'disney>parade parade>zooland zooland>break3 break3>familyrides familyrides>dinner3 dinner3>friends3 castle>leave3 leave3>returnvan returnvan>home3' && same.opt.join() === 'tree,caval');
  const copyNow = () => page.evaluate(() => { const o = {}; for (const id of ['disney', 'parade', 'castle', 'leave3']) { showSheet('stop', id); o[id] = (document.querySelector('#body .kicker') || {}).textContent + ' | ' + (document.querySelector('.place-story h3') || {}).textContent + ' | ' + ((document.querySelector('.place-story p') || {}).textContent || ''); } closeModal(); const d0 = day, t0 = tab; day = 2; tab = 'home'; render(); o.aria = [...document.querySelectorAll('#routeMap .rm-stop')].filter(b => ['disney', 'parade', 'castle'].includes(b.dataset.id)).map(b => b.getAttribute('aria-label')).join(' / '); o.brief = days[2].brief; o.stale = /주토피아부터|15:45 계획|20:00 계획|20:20 전후|정문 도착 · 주토피아로|낮 퍼레이드를 건너뛰고/.test(JSON.stringify(o) + days[2].items.map(i => i.name + i.desc).join() + JSON.stringify(placeGuides.disney)); day = d0; tab = t0; render(); return o; });
  const c0 = await copyNow();
  rec(G, '12월 28일 정문·퍼레이드·야간 공연·퇴장 문구(기본 동선)', "정문은 ‘입장하면 퍼레이드 자리부터’, 퍼레이드·성 공연은 시각 미정이면 ‘당일 공연 시각 확인’, 퇴장은 ‘공연 후’. 지도 핀의 낭독 이름이 보이는 이름·시각과 같음(정문 ‘디즈니 정문’). ‘주토피아부터’·‘15:45 계획’·‘20:00 계획’·‘20:20 전후’ 같은 예전 문구 없음", JSON.stringify(c0), /입장하면 퍼레이드 자리부터/.test(c0.disney) && /^당일 공연 시각 확인 · 3일 차 \| 당일 공연 시각 확인 · 미키의/.test(c0.parade) && /당일 공연 시각 확인 · 성 야간 조명/.test(c0.castle) && /^공연 후 · 3일 차 \| 공연 후 · 출구로/.test(c0.leave3) && c0.aria === '6번 디즈니 정문 14:00 상세 / 7번 오후 퍼레이드 당일 공연 시각 확인 상세 / 13번 성 앞 야간 공연 당일 공연 시각 확인 상세' && /퍼레이드부터 보고 주토피아로/.test(c0.brief) && !c0.stale);
  /* 가족이 고친 시각·메모를 넣고, 시험용 당일 값으로 ‘미키 먼저’를 채택 */
  await page.evaluate(() => { timeEdits.familyrides = '17:30'; localStorage.setItem('shTripTimes', JSON.stringify(timeEdits)); noteWrite([...noteAll(), { id: 'q-fam', stop: 'familyrides', text: '푸 대기 확인', shop: '', addr: '', updated: '2026-12-03T00:00:00Z' }]); render(); });
  await closeSheet(page); await tabTo(page, 'home'); await page.tap('#dates [data-id="2"]'); await sleep(150); await page.locator('#routeMap [data-id=disney]').scrollIntoViewIfNeeded(); await page.tap('#routeMap [data-id=disney]'); await page.waitForSelector('#disneyPlan'); await page.locator('[data-act=dmapTab][data-id=route]').scrollIntoViewIfNeeded(); await page.tap('[data-act=dmapTab][data-id=route]'); await sleep(150);
  for (const [k, v] of [['entry', '14:00'], ['parade', '16:00'], ['mickeyWait', '10'], ['mickeyClose', '20:00']]) { await page.locator(`[data-dplan=${k}]`).scrollIntoViewIfNeeded(); await page.fill(`[data-dplan=${k}]`, v); await page.locator(`[data-dplan=${k}]`).dispatchEvent('change'); await sleep(120); }
  const rec1 = await page.evaluate(() => document.getElementById('dpSteps').dataset.first + '|' + document.getElementById('dpNow').textContent + '|' + !!document.querySelector('[data-act=drouteSet][data-id=mickeyFirst]'));
  await page.locator('[data-act=drouteSet][data-id=mickeyFirst]').scrollIntoViewIfNeeded(); await page.tap('[data-act=drouteSet][data-id=mickeyFirst]'); await sleep(300);
  const detail = await page.evaluate(() => document.getElementById('dpNow').textContent + '|' + [...document.querySelectorAll('#routeSteps [data-step]')].map(b => b.dataset.step).join('→'));
  await page.goBack(); await page.waitForFunction(() => !document.getElementById('modal').open); await sleep(300);
  await tabTo(page, 'home'); await page.tap('#dates [data-id="2"]'); await sleep(250);
  const MF = ['disney', 'friends3', 'parade', 'zooland', 'break3', 'familyrides', 'dinner3', 'castle', 'leave3', 'returnvan', 'home3'];
  const h1 = await mapSeq(); await page.evaluate(() => { document.querySelector('#routeMap [data-id=disney]').scrollIntoView({ block: 'start' }); window.scrollBy(0, -70); }); await sleep(250); await shot(page, 'Q2-day3-home-mickey-first' + sfx);
  await page.reload(); await page.waitForSelector('#nav button'); await sleep(300); await page.tap('#dates [data-id="2"]'); await sleep(200); const h2 = await mapSeq();
  const after = await page.evaluate(() => { tab = 'plan'; render(); const plan = [...document.querySelectorAll('#plan2 > .stop')].map(b => b.dataset.id || b.dataset.act); tab = 'home'; render(); return { plan: plan.slice(plan.indexOf('disney')), times: JSON.stringify(timeEdits), fam: getTime(byId.familyrides) + '/' + timeLabel(byId.familyrides), note: noteAll().filter(n => n.id === 'q-fam').map(n => n.stop + ':' + n.text).join(), parade: timeLabel(byId.parade), parBase: byId.parade.time }; });
  rec(G, `당일 값 14:00·16:00·대기 10분·마감 20:00 → ‘미키 먼저’ 채택${offline ? '(비행기 모드)' : ''}`, "추천이 미키 먼저이고 채택 버튼이 있음. 채택하면 상세·홈·시간표 모두 정문 → 미키(한 번) → 퍼레이드 순서, 새로고침 뒤에도 같음. 가족이 고친 선택 놀이 17:30과 메모는 그대로이고 미키로 옮겨 가지 않음. 시험용 당일 값은 일정 시각으로 저장되지 않음(퍼레이드 기본 15:45, 고친 시각 목록에 없음)", `추천 ${rec1} · 상세 ${detail} · 홈 ${h1.join('→')} · 새로고침 ${h2.join('→')} · 시간표 ${after.plan.join('→')} · 고친 시각 ${after.times} · 선택 놀이 ${after.fam} · 메모 ${after.note} · 퍼레이드 표시 ${after.parade}(기본 ${after.parBase})`, rec1.startsWith('mickey|') && rec1.endsWith('|true') && detail.startsWith('지금 쓰는 순서: 오늘의 추천 · 미키 먼저|' + MF.slice(0, -2).concat(['returnvan', 'home3']).join('→').replace('returnvan→home3', 'returnvan→home3')) && JSON.stringify(h1) === JSON.stringify(MF) && JSON.stringify(h2) === JSON.stringify(MF) && JSON.stringify(after.plan) === JSON.stringify(MF) && h1.filter(x => x === 'friends3').length === 1 && (o => o.familyrides === '17:30' && !['disney', 'parade', 'zooland', 'break3', 'dinner3', 'castle', 'leave3', 'returnvan', 'friends3'].some(k => k in o))(JSON.parse(after.times)) /* 다른 시험이 고친 1일 차 시각은 그대로 둬요 */ && after.fam === '17:30/17:30' && after.note === 'familyrides:푸 대기 확인' && after.parBase === '15:45' && after.parade === '16:00');
  const c1 = await copyNow();
  rec(G, `‘미키 먼저’ 채택 뒤 정문·퍼레이드 문구${offline ? '(비행기 모드)' : ''}`, "정문 ‘입장하면 미키부터’·상상의 정원으로, 퍼레이드는 당일 입력한 16:00, 날짜 요약도 ‘미키를 먼저 만나고 퍼레이드’, 예전 문구 없음", JSON.stringify(c1), /입장하면 미키부터/.test(c1.disney) && /상상의 정원/.test(c1.disney) && /^16:00 · 3일 차 \| 16:00 계획/.test(c1.parade) && /미키를 먼저 만나고 퍼레이드/.test(c1.brief) && !c1.stale);
  /* 공연과 귀가 차량이 겹칠 때 */
  await page.evaluate(() => { const t = JSON.parse(localStorage.getItem('shTripDisneyDay') || '{}'); t.show = '20:45'; t.van = '21:00'; localStorage.setItem('shTripDisneyDay', JSON.stringify(t)); render(); });
  const clash = await page.evaluate(() => { day = 2; tab = 'home'; render(); const pin = (document.querySelector('#routeMap [data-id=castle] small') || {}).textContent || ''; const notes = ['castle', 'returnvan'].map(id => { showSheet('stop', id); return id + ':' + !!document.getElementById('vanClash'); }).join(','); closeModal(); return pin + ' | ' + notes; });
  rec(G, '마지막 공연 20:45와 귀가 차량 21:00이 겹칠 때', '홈의 성 앞 야간 공연 핀에 ‘귀가 차량 시각과 겹쳐요 · 확인’, 공연·귀가 밴 상세 모두에 확인 안내', clash, clash === '귀가 차량 시각과 겹쳐요 · 확인 | castle:true,returnvan:true');
  /* 기본 동선으로 되돌리고 원래 저장값 복원 */
  await page.evaluate(() => { showSheet('stop', 'disney'); }); await page.evaluate(() => document.querySelector('[data-act=drouteSet][data-id=base]').click()); await sleep(200); const backBase = await page.evaluate(() => { closeModal(); day = 2; tab = 'home'; render(); return [...document.querySelectorAll('#routeMap .rm-stop, #routeMap .rm-chip')].sort((a, b) => parseFloat(a.style.top) - parseFloat(b.style.top)).map(b => b.dataset.act === 'friends3' ? 'friends3' : b.classList.contains('rm-move') ? (['leave3', 'returnvan'].includes(b.dataset.item) ? b.dataset.item : '') : b.dataset.id).filter(Boolean).join('→'); });
  await page.evaluate(k => { const set = (key, v) => v === null ? localStorage.removeItem(key) : localStorage.setItem(key, v); set('shTripDisneyRoute', k[0]); set('shTripDisneyDay', k[1]); set('shTripTimes', k[2]); set('shTripNotes', k[3]); location.reload(); }, keep); await page.waitForSelector('#nav button'); await sleep(300);
  rec(G, '기본 동선으로 되돌리기', '되돌리면 홈이 다시 정문 → 퍼레이드 … 저녁 → 미키 → 공연', backBase, backBase.includes('disney→parade→zooland→break3→familyrides→dinner3→friends3→castle'));
  await page.tap('#dates [data-id="0"]').catch(() => {});
}

async function photoLinkFlow(page, G) {
  await setMode(page, 'adult'); await tabTo(page, 'home'); await page.tap('#dates [data-id="0"]'); await sleep(150);
  await tapMapItem(page, 'maglev'); await page.waitForSelector('#body .ride-step'); await sleep(300);
  const ride = await page.evaluate(async () => { const steps = [...document.querySelectorAll('#body .ride-step')]; const out = []; for (const [i, s] of steps.entries()) { const ph = s.querySelector('.ride-photo'); const img = ph && ph.querySelector('img'); if (img) await img.decode().catch(() => {}); out.push(i + ':' + (ph ? ph.dataset.ridePhoto + (img.naturalWidth > 0 ? '' : '(깨짐)') + '/' + (ph.querySelector('.ride-look').textContent.length > 20) : '-')); } return { out, titles: steps.map(s => s.querySelector('h3').textContent), look0: document.querySelector('.ride-photo .ride-look').textContent }; });
  await page.locator('#body .ride-photo').first().scrollIntoViewIfNeeded(); await shot(page, 'P1-ride-step-photo');
  await page.locator('#body .ride-photo[data-ride-photo=longyang-metro2] .photo-step').scrollIntoViewIfNeeded(); await page.tap('#body .ride-photo[data-ride-photo=longyang-metro2] .photo-step'); await sleep(400); const big = await page.evaluate(() => document.getElementById('sheetTitle').textContent + '/' + document.getElementById('body').textContent.includes('CC BY')); await page.tap('#modal [data-act=back]'); await sleep(200); await closeSheet(page);
  rec(G, '자기부상열차 → 2호선 → 호텔: 단계별 사진', "여섯 단계 중 ‘매표소 찾기’=공항 표지(maglev-sign), ‘탑승’=승강장(maglev-pvg), ‘롱양루에서 지하철표’=대합실(longyang-hall), ‘2호선’=2호선 승강장(longyang-metro2). v2.8부터 발권(2번째)=발매기(maglev-ticket-machine), 호텔 가는 길(6번째)=2번 출구(east-nanjing-exit2). 사진마다 ‘눈으로 찾을 것’ 한 줄(磁浮 · Maglev), 크게 보면 출처 표시", `${ride.out.join(' ')} · ${ride.look0.slice(0, 40)} · 크게 ${big}`, ride.out.join(' ') === '0:maglev-sign/true 1:maglev-ticket-machine/true 2:maglev-pvg/true 3:longyang-hall/true 4:longyang-metro2/true 5:east-nanjing-exit2/true' && ride.look0.includes('磁浮') && big === '사진 6장/true');
  const menus = {};
  for (const [id, want] of [['lamb', ['양꼬치:03-l46', '가게 입구:01-l39']], ['crab', ['게살국수 · 섞기 전:05-c9', '게살국수 · 비빈 뒤:06-c10', '가게 입구(59번지):04-c2']], ['ytGrand', ['훙사오러우:12-g51', '마파두부:13-g52', '가게 입구:11-g48']], ['firstTea', ['금목서 아이스티:10-t10', '차와 다과:09-t8', '찻집 입구 안내판:07-t3']]]) {
    await openShop(page, id); const got = await page.evaluate(() => [...document.querySelectorAll('#body .menu-photo')].map(b => b.querySelector('span').firstChild.textContent + ':' + b.querySelector('img').getAttribute('src').split('/').pop().replace('.webp', '')));
    const firstBtn = page.locator('#body .menu-photo').first(); await firstBtn.scrollIntoViewIfNeeded(); if (id === 'lamb') await shot(page, 'P2-lamb-menu-photos'); await firstBtn.tap(); await sleep(450);
    const open = await page.evaluate(() => { const imgs = [...document.querySelectorAll('#body img')].filter(i => /media\/photos\//.test(i.getAttribute('src'))); const cur = document.querySelector('#photoCount, .photo-count'); return (cur ? cur.textContent : '') + '|' + document.getElementById('sheetTitle').textContent; });
    if (id === 'lamb') await shot(page, 'P2-lamb-menu-photo-open'); await page.tap('#modal [data-act=back]'); await sleep(250); const backTo = await page.textContent('#body h2'); await closeSheet(page);
    menus[id] = { ok: JSON.stringify(got) === JSON.stringify(want), got: got.join(', '), open, backTo };
  }
  const bank = await page.evaluate(() => Object.keys(photoBank).length + '/' + new Set(Object.values(photoBank).map(p => p.file)).size);
  rec(G, '기존 식당 사진을 메뉴에서 열기(양꼬치·게살국수·라오라오·강남제일다루)', '대표 메뉴 옆 ‘음식 사진’과 ‘찾아가는 길’ 버튼이 지점 사진첩의 같은 파일을 열고, 뒤로 가면 그 지점 상세. 실사진 파일 수는 39장(v2.8에서 교통 사진 2장 추가)', Object.entries(menus).map(([k, v]) => `${k}: ${v.got} → ${v.open} → ${v.backTo.slice(0, 8)}`).join(' | ') + ' · 사진 ' + bank, Object.values(menus).every(v => v.ok && /사진 \d장/.test(v.open)) && bank === '39/39');
  const none = {}; for (const id of ['dim', 'fei', 'hotpot']) { await openShop(page, id); none[id] = await page.evaluate(() => document.querySelectorAll('#body .menu-photo, #body .photo-strip, #body [data-act=photos]').length + '/' + document.querySelectorAll('#body img[src=""], #body .photo-empty').length); await closeSheet(page); }
  rec(G, '사진을 확보하지 못한 지점(점도덕·페이다추·좌정우원)', '사진 버튼도 빈 사진 칸도 없음', JSON.stringify(none), Object.values(none).every(v => v === '0/0'));
  await tabTo(page, 'home');
}

/* ══ M. 식당 일곱 그룹 · 스타벅스 정리 · 하이디라오와 예약 안내 · 체인 지점 · 쇼핑리스트 · 관람 동선 ══ */
async function shopsFlow(page, G, offline) {
  await setMode(page, 'adult'); await tabTo(page, 'guide'); if (await page.evaluate(() => scope) !== 'food') { await page.tap('.seg [data-id=food]'); await sleep(200); } await page.fill('#query', ''); await sleep(150);
  const groups = await page.evaluate(() => [...document.querySelectorAll('.food-group')].map(h => { const ids = []; for (let e = h.nextElementSibling; e && e.classList.contains('shop-card'); e = e.nextElementSibling) ids.push(e.dataset.id); return [h.dataset.group, ids]; }));
  const flat = groups.flatMap(g => g[1]); const dump = groups.find(g => g[0] === '만두·딤섬')[1];
  await page.evaluate(() => window.scrollTo(0, 0)); await shot(page, 'M1-seven-groups-top'); await shot(page, 'M1-seven-groups-full', true);
  rec(G, '장소식당 → 식당의 그룹', '만두·딤섬 / 훠궈 / 양꼬치 / 중국 가정식·요리 / 면·한 끼 식사 / 밀크티·차·카페 / 디저트·간식 일곱 제목만, 지점 중복 없음. 만두·딤섬에 점도덕 2곳·남상만두·HOPE KAWEH·양스덤플링 2곳(v2.9 일월광점 추가)·다후춘 2곳, 훠궈에 좌정우원·하이디라오 2곳. 스타벅스 3곳·주가각 간식 안내(snack)는 지점 목록에 없음', groups.map(g => g[0] + ' ' + g[1].length).join(' · ') + ' · 만두·딤섬 ' + dump.join(), groups.map(g => g[0]).join('/') === '만두·딤섬/훠궈/양꼬치/중국 가정식·요리/면·한 끼 식사/밀크티·차·카페/디저트·간식' && new Set(flat).size === flat.length && dump.slice().sort().join() === 'dahuchunSichuan,dim,dimXtd,hopeKaweh,nanxiang,yang,yangRiyue,ytDumpling' && groups[1][1].slice().sort().join() === 'haidilaoBund,haidilaoPeople,hotpot' && !flat.some(i => ['railCoffee', 'xcoffee', 'coffee4', 'snack', 'souvenir'].includes(i)));
  const q = {}; for (const w of ['성젠', '샤오룽바오', '샤오롱바오', '딤섬', '만두', '자스민', '훠궈', '하이디라오', '해저로', '海底捞']) { await page.fill('#query', w); await sleep(150); q[w] = await page.evaluate(() => [...document.querySelectorAll('#results .shop-card')].map(c => c.dataset.id).join()); }
  await page.fill('#query', '');
  rec(G, '식당 검색: 성젠·샤오룽바오·딤섬·만두·자스민·훠궈·하이디라오·해저로·海底捞', '성젠 → 양스덤플링·다후춘 포함, 샤오룽바오/샤오롱바오 → 남상만두·HOPE KAWEH 포함, 딤섬·만두 → 만두·딤섬 여섯 곳, 자스민 → 차지 지점들, 훠궈 → 세 곳, 하이디라오·해저로·海底捞 → 두 지점', JSON.stringify(q), ['yang', 'ytDumpling'].every(i => q['성젠'].split(',').includes(i)) && ['nanxiang', 'hopeKaweh'].every(i => q['샤오룽바오'].split(',').includes(i) && q['샤오롱바오'].split(',').includes(i)) && q['딤섬'].split(',').length >= 6 && q['만두'].split(',').length >= 6 && q['자스민'].split(',').includes('chagee') && q['훠궈'].split(',').sort().join() === 'haidilaoBund,haidilaoPeople,hotpot' && [q['하이디라오'], q['해저로'], q['海底捞']].every(v => v.split(',').sort().join() === 'haidilaoBund,haidilaoPeople'));
  /* 스타벅스 */
  const sb = {}; await tabTo(page, 'home');
  for (const w of ['스타벅스', '星巴克', 'Starbucks']) { await page.fill('#placeQuery', w); await sleep(180); sb['홈 ' + w] = await page.locator('#searchResults .search-hit').count(); } await page.tap('[data-act=searchClear]');
  await tabTo(page, 'guide'); for (const sc of ['food', 'places']) { await page.tap(`.seg [data-id=${sc}]`); await sleep(150); await page.fill('#query', '스타벅스'); await sleep(150); sb['목록 ' + sc] = await page.locator('#results .listing').count(); await page.fill('#query', ''); }
  const texts = await page.evaluate(() => { const re = /스타벅스|星巴克|Starbucks/i; const hit = []; for (const id of ['maglev', 'xintiandi', 'tea', 'walk4', 'gov', 'shop']) { mode = 'adult'; showSheet('stop', id); document.querySelectorAll('#body details').forEach(d => { d.open = true; }); if (re.test(document.getElementById('body').textContent)) hit.push('어른 ' + id); mode = 'kid'; showSheet('kid', id); if (re.test(document.getElementById('body').textContent)) hit.push('아이 ' + id); } mode = 'adult'; showSheet('food', 'cafe'); if (re.test(document.getElementById('body').textContent)) hit.push('찻집'); closeModal(); render(); return hit; });
  rec(G, '스타벅스 추천 정리', "홈·장소식당 검색에서 ‘스타벅스’·‘星巴克’·‘Starbucks’ 결과 0곳. 자기부상열차·신천지·주가각 찻집·마지막 날 산책·청사·기념품 일정의 어른용 상세와 아이용 카드에 관련 문장이 없음", JSON.stringify(sb) + ' · 남은 문장 ' + (texts.join(',') || '없음'), Object.values(sb).every(v => v === 0) && texts.length === 0);
  /* 하이디라오와 예약 안내 네 가지 */
  const book = async id => { await openShop(page, id); const r = await page.evaluate(() => { const b = document.getElementById('body'), k = b.querySelector('.booking'); const pos = s => { const e = b.querySelector(s); return e ? Math.round(e.getBoundingClientRect().top + document.getElementById('modal').scrollTop) : -1; }; return { h2: b.querySelector('h2').textContent, name: (b.querySelector('[data-act=copyName]') || { dataset: {} }).dataset.id, addr: (b.querySelector('[data-act=copyAddr]') || { dataset: {} }).dataset.id || '', icon: ((b.querySelector('img.shop-icon') || {}).src || '').split('/').pop(), mode: k ? k.dataset.book : '', label: k ? (k.querySelector('h3, summary') || {}).textContent : '', steps: k ? k.querySelectorAll('.book-steps li').length : 0, text: k ? k.textContent : '', offline: !!document.getElementById('bookOffline'), order: [pos('.place-copy'), pos('.booking'), pos('.dish, .menuItem, .review-box, #ateBox')], dishes: b.querySelectorAll('.dish').length }; }); return r; };
  const hp = await book('haidilaoPeople'); await page.locator('#body .booking').scrollIntoViewIfNeeded(); await shot(page, offline ? 'M2-haidilao-booking-offline' : 'M2-haidilao-booking'); await page.tap('#body [data-act=copyName]'); await sleep(200); const c1 = await page.evaluate(() => navigator.clipboard.readText()); await page.tap('#body [data-act=copyAddr]'); await sleep(200); const c2 = await page.evaluate(() => navigator.clipboard.readText()); await closeSheet(page);
  const hb = await book('haidilaoBund'); await closeSheet(page); const lb = await book('lamb'); await page.locator('#body .booking').scrollIntoViewIfNeeded(); await shot(page, offline ? 'M2-lamb-queue-offline' : 'M2-lamb-queue'); await closeSheet(page); const ht = await book('hotpot'); const htDraft = await page.evaluate(() => food.hotpot[3].length + '/' + document.querySelectorAll('#body .dish').length); await closeSheet(page); const cg = await book('chagee'); await closeSheet(page);
  rec(G, '하이디라오 인민광장점 카드', "복사값 海底捞火锅(人民广场店) / 上海市黄浦区南京东路830号第一百货商业中心B馆五楼, 훠궈 그림, 순서는 주소 복사 → 예약·줄서기 → 후기·기록, 확인되지 않은 메뉴는 수량 주문에 넣지 않음(주문 행 0)", `${hp.h2} · ${c1} / ${c2} · ${hp.icon} · 위치 ${hp.order.join(' < ')} · 주문 행 ${hp.dishes}`, hp.h2 === '하이디라오 인민광장점' && c1 === '海底捞火锅(人民广场店)' && c2 === '上海市黄浦区南京东路830号第一百货商业中心B馆五楼' && hp.icon === 'food-hotpot.webp' && hp.order[0] >= 0 && hp.order[1] > hp.order[0] && hp.dishes === 0);
  rec(G, `예약 안내 네 가지${offline ? '(비행기 모드)' : ''}`, `인민광장점 = ‘예약 시간 확인’(앱에서 찾는 순서 4단계·지점명 복사·전화, 7인·인증 미확인 안내), 헌지우이첸 = ‘당일 대기표 확인’(위챗에서 줄서기, 입장 시각을 약속하지 않음), 좌정우원·와이탄점 = ‘현장에서 문의’(앱 예약은 확인하지 못함), 차지(음료) = 안내 없음. ${offline ? '오프라인이라 ‘예약하려면 인터넷을 연결해 주세요’가 보이고 순서·전화·문장은 그대로' : '온라인에서는 오프라인 안내가 없음'}`, `인민광장 ${hp.mode}/${hp.label}/${hp.steps}단계/오프라인 안내 ${hp.offline} · 양꼬치 ${lb.mode}/${lb.label}/${lb.steps}단계/${lb.offline} · 좌정우원 ${ht.mode}/${ht.label} · 와이탄 ${hb.mode} · 차지 "${cg.mode}"`, hp.mode === 'reserve' && hp.label.includes('예약 시간 확인') && hp.steps === 4 && hp.text.includes('021-63617188') && hp.text.includes('확인하지 못했어요') && hp.text.includes('我们一共七位，包括小朋友。请问可以提前订位吗？') && lb.mode === 'queue' && lb.label.includes('당일 대기표 확인') && lb.text.includes('위챗에서 줄서기') && lb.text.includes('약속하는 것이 아니에요') && lb.text.includes('请问可以取号排队吗？') && ht.mode === 'ask' && ht.label.includes('현장에서 문의') && ht.text.includes('확인하지 못했어요') && hb.mode === 'ask' && cg.mode === '' && hp.offline === !!offline && lb.offline === !!offline);
  rec(G, '좌정우원(3일차 확정 점심)', '기존 주문 메뉴와 수량 화면 그대로, 훠궈 그림', `${ht.h2} · 메뉴 ${htDraft} · ${ht.icon}`, ht.h2.startsWith('좌정우원') && htDraft.split('/')[0] === htDraft.split('/')[1] && Number(htDraft.split('/')[0]) >= 3 && ht.icon === 'food-hotpot.webp');
  /* 체인 지점 */
  const stopBrand = async (d, id) => { await closeSheet(page); await tabTo(page, 'home'); await page.tap(`#dates [data-id="${d}"]`); await sleep(150); await tapMapItem(page, id); await page.waitForSelector('#modal[open]'); await sleep(200); return page.evaluate(() => { const all = [...document.querySelectorAll('#body .place-story .near-shop')]; const pick = all.filter(x => /^(qz|holi|chagee|haidilao)/.test(x.dataset.key)); return { here: pick.map(x => x.dataset.key + ':' + x.dataset.pair).sort().join(), dup: all.length - new Set(all.map(x => x.dataset.key)).size, old: document.querySelectorAll('#body .brand-here[data-brand-stop]').length }; }); };
  const b1 = await stopBrand(0, 'lunch1'); await page.evaluate(() => { const h = document.querySelector('#body .plan-group'); if (h) h.scrollIntoView(); }); await shot(page, offline ? 'M3-lunch1-brand-branches-offline' : 'M3-lunch1-brand-branches'); const b2 = await stopBrand(0, 'nanjing'), b3 = await stopBrand(1, 'yuyuan'), b4 = await stopBrand(2, 'tian'), b5 = await stopBrand(2, 'hotpot'), b6 = await stopBrand(3, 'walk4'); await closeSheet(page);
  rec(G, '일정 상세의 체인 지점(v2.8: 일정별 후보 표의 분류 안에 한 번씩)', "정대광장: 칭즈·홀리랜드·차지가 ‘같은 건물 안’. 난징동루: 칭즈 난징동루점·차지 2곳·하이디라오 2곳이 ‘가는 길 확인 필요’. 예원: 칭즈 예원점·차지 예원점. 티엔즈팡: 칭즈 세 지점. 일월광중심: 홀리랜드 일월광점이 ‘같은 건물 안’. 4일차 아침 산책에는 이 체인들이 없음. 같은 지점이 한 화면에 두 번 나오지 않고 옛 체인 묶음은 없음(다른 날의 지점은 각 지점 상세의 ‘우리 일정의 다른 지점’에서 이어짐)", `정대광장 ${b1.here} · 난징동루 ${b2.here} · 예원 ${b3.here} · 티엔즈팡 ${b4.here} · 일월광 ${b5.here} · 4일차 "${b6.here}" · 중복 ${[b1, b2, b3, b4, b5, b6].map(b => b.dup).join()} · 옛 묶음 ${[b1, b2, b3, b4, b5, b6].map(b => b.old).join()}`, b1.here === 'chageeZhengda:same,holiZhengda:same,qzZhengda:same' && b2.here === 'chagee:check,chageeDept:check,haidilaoBund:check,haidilaoPeople:check,qzNanjing:check' && b3.here === 'chageeYuyuan:check,qzYuyuan:check' && b4.here === 'qzTian1:check,qzTian3:check,qzTian4:check' && b5.here === 'holiRiyue:same' && b6.here === '' && [b1, b2, b3, b4, b5, b6].every(b => b.dup === 0 && b.old === 0));
  await tabTo(page, 'home'); const bs = {};
  for (const w of ['칭즈', '칭츠', 'Qingzhi', '핸드크림', '护手霜', '홀리랜드', 'Holiland', '好利来', '수건케이크', '毛巾卷']) { await page.fill('#placeQuery', w); await sleep(180); bs[w] = await page.evaluate(() => [...document.querySelectorAll('#searchResults .search-hit')].map(h => h.dataset.key.replace('shop:', '')).filter(k => /^qz|^holi/.test(k)).sort().join()); }
  const addrs = await page.evaluate(() => ['qzZhengda', 'qzNanjing', 'qzYuyuan', 'qzTian1', 'qzTian3', 'qzTian4', 'holiZhengda', 'holiRiyue'].map(id => { showSheet('near', id); const b = document.getElementById('body'); return b.querySelector('[data-act=copyName]').dataset.id + '|' + b.querySelector('[data-act=copyAddr]').dataset.id; })); await page.evaluate(() => closeModal());
  await page.fill('#placeQuery', '수건케이크'); await sleep(200); await page.tap('.search-hit[data-key="shop:holiRiyue"]'); await page.waitForSelector('#modal[open]'); await sleep(200); const holi = await page.evaluate(() => { const b = document.getElementById('body'); return { phrase: (b.querySelector('.brand-here .phrase-cn') || {}).textContent, other: [...b.querySelectorAll('.brand-here .listing')].map(x => x.dataset.id).join(), when: b.querySelector('.brand-when').textContent, src: [...b.querySelectorAll('a')].filter(a => /mystory0288/.test(a.href)).length }; }); await closeSheet(page);
  await page.fill('#placeQuery', '홀리랜드'); await sleep(200); await page.tap('.search-hit[data-key="shop:holiZhengda"]'); await page.waitForSelector('#modal[open]'); await sleep(200); const holiZ = await page.evaluate(() => [...document.querySelectorAll('#body a')].filter(a => /mystory0288/.test(a.href)).length + '/' + document.getElementById('body').textContent.includes('매장에 물어봐요')); await closeSheet(page); await page.tap('[data-act=searchClear]');
  rec(G, '브랜드 검색과 지점 상세', '칭즈·칭츠·Qingzhi·핸드크림·护手霜 → 여섯 지점, 홀리랜드·Holiland·好利来·수건케이크·毛巾卷 → 두 지점. 여덟 지점의 장소명·주소 복사값이 서로 다름. 일월광점 상세에 请问今天有毛巾卷吗？와 다른 지점(정대광장점), 구매 후기 출처는 일월광점에만(정대광장점은 ‘매장에 물어봐요’)', `${JSON.stringify(bs)} · 서로 다른 복사값 ${new Set(addrs).size}/8 · ${JSON.stringify(holi)} · 정대광장점 후기 링크/문구 ${holiZ}`, ['칭즈', '칭츠', 'Qingzhi', '핸드크림', '护手霜'].every(w => bs[w] === 'qzNanjing,qzTian1,qzTian3,qzTian4,qzYuyuan,qzZhengda') && ['홀리랜드', 'Holiland', '好利来', '수건케이크', '毛巾卷'].every(w => bs[w] === 'holiRiyue,holiZhengda') && new Set(addrs).size === 8 && addrs[0] === '青稚护手霜(上海正大广场店)|上海市浦东新区陆家嘴西路168号1幢正大广场03F-L40号' && addrs[4] === '青稚护手霜(上海田子坊三店)|上海市黄浦区泰康路248号44号' && addrs[7] === '好利来(日月光店)|上海市黄浦区徐家汇路618号日月光中心商场1F-XJH05-06' && holi.phrase === '请问今天有毛巾卷吗？' && holi.other === 'holiZhengda' && holi.when.includes('12.28') && holi.src === 1 && holiZ === '0/true');
  /* 따룬파와 쇼핑리스트 */
  await page.evaluate(() => localStorage.removeItem('shTripBought')); const ls = {};
  for (const w of ['따룬파', '다룬파', 'RT-Mart', '大润发', '다바이투', '大白兔', '왕왕', '旺旺', '삼지송서', '三只松鼠', '피스타치오', '开心果']) { await page.fill('#placeQuery', w); await sleep(180); ls[w] = await page.evaluate(() => [...document.querySelectorAll('#searchResults .search-hit')].map(h => h.dataset.key).filter(k => k === 'shop:rtmart' || k === 'list:shopping').sort().join()); }
  await page.fill('#placeQuery', '다바이투'); await sleep(200); await page.tap('.search-hit[data-key="list:shopping"]'); await page.waitForSelector('#body .buy-item'); await sleep(200);
  const items = await page.evaluate(() => [...document.querySelectorAll('#body .buy-item')].map(i => i.querySelector('.buy-rank').textContent + ':' + i.querySelector('.buy-name b').textContent + ':' + i.querySelector('.buy-name span').textContent));
  await shot(page, offline ? 'M4-shopping-list-offline' : 'M4-shopping-list'); await page.tap('#body .buy-item[data-buy=wangwang] .buy-name'); await page.waitForSelector('#body .bigword'); await sleep(250); const bigw = await page.textContent('#body .bigword'); const clip = await page.evaluate(() => navigator.clipboard.readText()); await shot(page, offline ? 'M4-shopping-bigword-offline' : 'M4-shopping-bigword'); await page.tap('#modal [data-act=back]'); await page.waitForSelector('#body .buy-item'); await sleep(200);
  await page.locator('#body .buy-item[data-buy=dabaitu] input[data-bought]').check(); await sleep(150); await page.locator('#body .buy-item[data-buy=squirrels] input[data-bought]').scrollIntoViewIfNeeded(); await page.locator('#body .buy-item[data-buy=squirrels] input[data-bought]').check(); await sleep(150); const phrase = await page.evaluate(() => [...document.querySelectorAll('#body .phrase-cn')].map(p => p.textContent).filter(t => /大白兔|独立小包装/.test(t)).join(' | '));
  await page.reload(); await page.waitForSelector('#body .buy-item'); await sleep(250); const kept = await page.evaluate(() => [...document.querySelectorAll('#body input[data-bought]')].filter(i => i.checked).map(i => i.dataset.bought).join()); await closeSheet(page); await page.tap('[data-act=searchClear]').catch(() => {});
  await tabTo(page, 'guide'); await page.tap('.seg [data-id=places]'); await sleep(200); await page.fill('#query', ''); await sleep(150); const extras = await page.evaluate(() => [...document.querySelectorAll('.place-extra')].map(h => { const ids = []; for (let e = h.nextElementSibling; e && e.classList.contains('listing') && !e.classList.contains('place-extra'); e = e.nextElementSibling) ids.push(e.dataset.act === 'shoplist' ? 'LIST' : e.dataset.id); return h.dataset.extra + '=' + ids.join(); }));
  await page.locator('.place-extra').first().scrollIntoViewIfNeeded(); await page.evaluate(() => window.scrollBy(0, -70)); await shot(page, 'M5-places-shopping-section');
  await page.locator('#results .listing[data-id=rtmart]').tap(); await page.waitForSelector('#modal[open]'); await sleep(200); const rt = await page.evaluate(() => { const b = document.getElementById('body'); return b.querySelector('[data-act=copyName]').dataset.id + '|' + b.querySelector('[data-act=copyAddr]').dataset.id + '|' + b.textContent.includes('따로 시간을 내서'); }); await page.locator('#body [data-act=shoplist]').tap(); await page.waitForSelector('#body .buy-item'); await sleep(200); const kept2 = await page.evaluate(() => [...document.querySelectorAll('#body input[data-bought]')].filter(i => i.checked).map(i => i.dataset.bought).join()); await closeSheet(page);
  const others = await page.evaluate(() => localStorage.getItem('shTripAte') + '/' + Object.keys(localStorage).filter(k => k.startsWith('shMealDraft:')).length);
  await page.evaluate(() => localStorage.removeItem('shTripBought'));
  rec(G, `따룬파와 쇼핑리스트${offline ? '(비행기 모드)' : ''}`, "‘따룬파·다룬파·RT-Mart·大润发’ → 마트 지점과 쇼핑리스트, 상품명 검색 → 쇼핑리스트. 순서는 ① 다바이투 大白兔奶糖 ② 왕왕 설병 旺旺雪饼 ③ 삼지송서 三只松鼠, 자스민차는 ‘취향’. 이름을 누르면 큰 한자(旺旺雪饼)가 뜨고 바로 복사, ‘샀어요’ 2개가 새로고침과 마트 카드에서 연 목록에도 이어짐. 마트 복사값 大润发(平型关店) / 上海市静安区俞泾港路11号B1层, ‘따로 시간을 내서 갈 곳’. 장소 탭에 쇼핑·마트·기념품(목록·마트·칭즈 6곳)과 전시·미술관(푸둥미술관)", `${JSON.stringify(ls)} · ${items.join(' / ')} · 큰 글씨 ${bigw} 복사 ${clip} · 문장 ${phrase} · 새로고침 뒤 ${kept} · 마트에서 연 목록 ${kept2} · ${rt} · ${extras.join(' ; ')} · 먹은 기록/주문 ${others}`, ['따룬파', '다룬파', 'RT-Mart', '大润发'].every(w => ls[w] === 'list:shopping,shop:rtmart') && ['다바이투', '大白兔', '왕왕', '旺旺', '삼지송서', '三只松鼠', '피스타치오', '开心果'].every(w => ls[w].includes('list:shopping')) && items.join('/') === '1:다바이투 크리미 캔디:大白兔奶糖/2:왕왕 설병:旺旺雪饼/3:삼지송서 견과류:三只松鼠/취향:자스민차:茉莉花茶' && bigw === '旺旺雪饼' && clip === '旺旺雪饼' && phrase.includes('请问，大白兔奶糖在哪儿？') && phrase.includes('请问，有独立小包装的吗？') && kept === 'dabaitu,squirrels' && kept2 === kept && rt === '大润发(平型关店)|上海市静安区俞泾港路11号B1层|true' && extras[0] === '쇼핑·마트·기념품=LIST,rtmart,qzZhengda,qzNanjing,qzYuyuan,qzTian1,qzTian3,qzTian4' && extras[1].endsWith('=ytMuseum'));
  /* 관람 동선: 동방명주 · 미술관 · 다음 일정 */
  await tabTo(page, 'home'); await page.tap('#dates [data-id="0"]'); await sleep(150); await page.locator('.rm-stop[data-id=pearl]').scrollIntoViewIfNeeded(); await page.tap('.rm-stop[data-id=pearl]'); await page.waitForSelector('#modal[open]'); await sleep(200);
  const pearl = await page.evaluate(() => { const b = document.getElementById('body'); b.querySelectorAll('details').forEach(d => { d.open = true; }); const h = t => [...b.querySelectorAll('h3')].find(x => x.textContent === t); const after = t => { const o = []; for (let e = h(t) && h(t).nextElementSibling; e && e.tagName !== 'H3'; e = e.nextElementSibling) if (e.classList.contains('near-shop')) o.push(e.querySelector('strong').textContent); return o.join(); }; const see = h('여기서 볼 것'); return { first: see ? see.nextElementSibling.querySelector('li').textContent.slice(0, 40) : '', walk: after('걸어서 들를 곳'), check: after('주변 후보 · 가는 길 확인 필요'), later: after('따로 시간을 내서 갈 곳'), museum: /푸둥미술관|浦东美术馆/.test(b.textContent), next: (document.getElementById('nextStop') || {}).textContent, note: (b.querySelector('.walk-note') || {}).textContent }; });
  await page.evaluate(() => { [...document.querySelectorAll('#body h3')].find(x => x.textContent === '여기서 볼 것').scrollIntoView(); }); await sleep(150); await shot(page, offline ? 'M6-pearl-see-walk-later-offline' : 'M6-pearl-see-walk-later'); await closeSheet(page);
  await page.fill('#placeQuery', '푸둥미술관'); await sleep(200); await page.tap('.search-hit[data-key="shop:ytMuseum"]'); await page.waitForSelector('#modal[open]'); await sleep(200); const mus = await page.evaluate(() => { const b = document.getElementById('body'); b.querySelectorAll('details').forEach(d => { d.open = true; }); return b.querySelector('.copy-name').textContent + '|' + b.querySelector('.copy-addr').textContent + '|' + [...b.querySelectorAll('a')].filter(a => /youtu/.test(a.href)).length + '|' + b.querySelector('.kicker').textContent; }); await closeSheet(page); await page.tap('[data-act=searchClear]');
  const nexts = await page.evaluate(() => ['bund', 'bridge', 'gov', 'zooland', 'walk4'].map(id => { showSheet('stop', id); const n = document.getElementById('nextStop'); return id + '→' + (n ? n.querySelector('b').textContent : '없음'); }).join(' | ')); await page.evaluate(() => closeModal());
  await page.tap('#dates [data-id="2"]'); await sleep(150); await page.locator('.rm-stop[data-id=zooland]').scrollIntoViewIfNeeded(); await page.tap('.rm-stop[data-id=zooland]'); await page.waitForSelector('#modal[open]'); await sleep(200); await page.evaluate(() => { const h = [...document.querySelectorAll('#body h3')].find(x => /볼 것|포인트|탈 때/.test(x.textContent)); if (h) h.scrollIntoView(); }); await shot(page, 'M6-zootopia-detail'); await closeSheet(page); await page.tap('#dates [data-id="0"]');
  rec(G, '동방명주 상세와 푸둥미술관', "‘여기서 볼 것’ 첫 줄이 탑 아래 도시역사발전진열관, 푸둥미술관과 디즈니 스토어는 ‘따로 시간을 내서 갈 곳’에만(v2.8 후보 표), 다음 일정은 시간표에서 동방명주 바로 다음 줄(기본 시각이면 52층 서점). 미술관은 검색으로 열면 한자·주소(浦东美术馆 / 上海市浦东新区滨江大道2777号)와 영상 출처, ‘따로 시간을 내서 갈 곳’ 표시", `${JSON.stringify(pearl)} · ${mus}`, pearl.first.includes('도시역사발전진열관') && pearl.later.includes('푸둥미술관') && pearl.later.includes('디즈니 스토어') && !pearl.walk.includes('디즈니 스토어') && /^다음 일정 \d\d:\d\d /.test(pearl.next) && pearl.next.includes(await page.evaluate(() => { const l = dayOrder(days[0]); return l[l.findIndex(i => i.id === 'pearl') + 1].name; })) && pearl.walk === '' && pearl.check.includes('점도덕') && pearl.note.includes('확인한 자료가 없어요') && mus.startsWith('浦东美术馆|上海市浦东新区滨江大道2777号|') && Number(mus.split('|')[2]) >= 1 && mus.includes('따로 시간을 내서 갈 곳'));
  rec(G, '관광지 상세의 ‘다음 일정’ 한 줄', '와이탄 → 저녁 · 헌지우이첸 양꼬치, 방생교 → 주가각 강변 점심, 임시정부 청사 → 신천지, 핫 퍼슈트 → 주토피아 거리, 4일차 산책 → 기념품', nexts, /bund→\S+ 저녁 · 헌지우이첸 양꼬치/.test(nexts) && /bridge→\S+ 주가각 강변 점심/.test(nexts) && /gov→\S+ 신천지/.test(nexts) && /zooland→[^|]*주토피아 거리/.test(nexts) && /walk4→\S+ 난징동루 · 기념품/.test(nexts));
  await tabTo(page, 'home');
}

/* ── 공통: 오프라인에서 핵심 자료가 열리는지 ── */
async function coreWorks(page) {
  const out = {};
  await setMode(page, 'adult'); await tabTo(page, 'home'); await page.tap('#dates [data-id="1"]'); await sleep(200);
  await page.tap('[data-act=maps]'); await page.waitForSelector('.panelmap'); out.maps = await loaded(page, '.panelmap'); await closeSheet(page);
  out.icons = [];
  for (let d = 0; d < 4; d++) { await page.tap(`#dates [data-id="${d}"]`); await sleep(200); out.icons.push(await page.evaluate(async () => { const a = [...document.querySelectorAll('#routeMap img.rm-custom, .cover-btn img')]; await Promise.all(a.map(i => i.decode().catch(() => {}))); return a.filter(i => i.naturalWidth > 0).length + '/' + a.length; })); }
  await page.tap('#dates [data-id="0"]'); await sleep(150);
  out.assets = await page.evaluate(async () => { const list = [...Object.values(shopIconFiles), ...Object.values(artBank).map(a => a.file), 'media/icons/home-adult-notebook.webp', 'media/icons/home-kids-sketchbook.webp', ...Object.values(photoBank).map(p => p.file)]; const uniq = [...new Set(list)]; let ok = 0; for (const f of uniq) { try { const r = await fetch(f); if (r.ok) { await createImageBitmap(await r.blob()); ok++; } } catch {} } return ok + '/' + uniq.length; });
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
  /* 개발 중 일부 묶음만 빠르게 돌리기: SH_ONLY=L,S node tools/e2e-test.js (최종 결과에는 쓰지 않아요) */
  if (ONLY) { const run = { T: () => tabsFlow(page, 'T', true), G: () => guideFlow(page, 'G'), B: () => dedupeFlow(page, 'B (온라인)'), C: () => mapArtFlow(page, 'C'), D: () => hotelButtonFlow(page, 'D'), E: () => notesFlow(page, 'E'), W: () => fixFlow(page, 'W'), N: () => implFlow(page, 'N'), Y: () => colorFlow(page, 'Y'), Z: () => v29Flow(page, 'Z'), Q: () => day28Flow(page, 'Q'), J: () => v210Flow(page, 'J'), U: () => v211Flow(page, 'U'), UO: () => v211Flow(page, 'U', true), P: () => photoLinkFlow(page, 'P'), M: () => shopsFlow(page, 'M'), X: () => exportFlow(page, 'X'), I: () => artFlow(page, 'I'), K: () => kidFlow(page, 'K (온라인)'), V: () => videoFlow(page, 'V (온라인)'), R: () => reviewFlow(page, 'R (온라인)'), F: () => restoreFlow(page, 'F'), L: () => bigTextFlow(ctx, 'L'), S: () => speechFlow(ctx, 'S (온라인)') }; for (const k of ONLY) if (run[k]) await run[k](); await ctx.close(); await stopServer(); return; }
  await tabsFlow(page, 'T. 하단 다섯 탭과 홈 (온라인)', true);
  let p = await panel(page);
  rec(G, '새 프로필로 처음 열기(온라인)', `진행 표시 후 '오프라인 준비 완료', ${N} / ${N}, 버전 ${PRE.version}, 하단 상태와 설정 패널이 같은 판정`, `${[...seen].join(' → ')} · ${p.count} · ${p.active} · 하단 ${await pill(page)}`, p.title === '오프라인 준비 완료' && p.count === `${N} / ${N}` && p.active === PRE.version && await pill(page) === p.title);
  await page.locator('#setOffline').scrollIntoViewIfNeeded(); await shot(page, 'A1-settings-offline-ready');
  await tabTo(page, 'home'); await shot(page, 'T1-home-first-launch');
  await guideFlow(page, 'G. 장소식당 (온라인)');
  await artFlow(page, 'I. 그림 배치 (온라인)');
  await kidFlow(page, 'K. 아이용 (온라인)');
  await hotelFlow(page, 'H. 호텔 바우처 두 객실 (온라인)', 'clean');
  await dedupeFlow(page, 'B. 식당 후기·출처는 한 번만 (온라인)');
  await mapArtFlow(page, 'C. 날짜별 그림 지도 배경 (온라인)');
  await hotelButtonFlow(page, 'D. 호텔 상세의 밀크티 버튼 (온라인)');
  await implFlow(page, 'N. 12월 2일 구현자료 1~3절 (온라인)');
  await v29Flow(page, 'Z. 12월 3일 통합지시서 (온라인)');
  await day28Flow(page, 'Q. 12월 28일 홈의 오늘의 동선 (온라인)');
  await v210Flow(page, 'J. 네 날짜 홈 지도의 이동 버튼·역 이름 (온라인)');
  await v211Flow(page, 'U. 종이 여행수첩 홈: 날짜·검색·사진 수첩·도장 (온라인)');
  await fixFlow(page, 'W. 구현자료 4절: 메모·다음 일정·가져오기·지도 (온라인)');
  await photoLinkFlow(page, 'P. 음식·교통 사진 연결 (온라인)');
  await shopsFlow(page, 'M. 식당 그룹·예약·체인·쇼핑·관람 동선 (온라인)');
  await videoFlow(page, 'V. 영상 추천·양꼬치 (온라인, 새 화면 경로)');
  await reviewFlow(page, 'R. 한국어 후기 표시 (온라인, 새 화면 경로)');
  await restoreFlow(page, 'F. 일정·검색·사진·메모 회귀 (온라인, 새 화면 경로)');
  await exportFlow(page, 'X. 시각 수정과 내보내기 (온라인)');
  await notesFlow(page, 'E. 일정별 내 메모 (온라인)');
  await orderFlow(page, 'O. 복사·주문·식사 기록 (온라인)');
  await nameFlow(ctx, 'N. 이름 인사와 첫 날짜 (온라인, 기기 시각 모의)');
  await bigTextFlow(ctx, 'L. 큰 글씨·좁은 화면·낮은 화면 (온라인, 에뮬레이션)');
  await speechFlow(ctx, 'S. 중국어 듣기 (온라인, 모의 음성 엔진)');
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
  rec(G, '오프라인: 음식 그림·삽화·종이·모드 그림·실사진 37장', '모든 파일이 이미지로 열림', core.assets, core.assets.split('/')[0] === core.assets.split('/')[1] && Number(core.assets.split('/')[1]) >= 56);
  const hashOff = await hashesOf(page);
  rec(G, '오프라인: 저장한 호텔 PDF 4개', '온라인에서 저장한 해시와 동일, 시험 원본 4개의 SHA-256과 일치', hashOff.map(h => h.slice(0, 22)).join(', '), JSON.stringify(hashOff) === JSON.stringify(hashOnline) && HOTEL_FILES.every(f => hashOff.includes(f[0] + ':' + HOTEL_HASH[f[0]])) && hashOff.length === 4);
  { const pr = await ctx.newPage(); await pr.addInitScript(() => { navigator.serviceWorker.register = () => Promise.reject(new Error('등록 차단(시험)')); });
    await pr.goto(URL0); await pr.waitForSelector('#placeQuery'); await waitState(pr, ['ready', 'missing', 'failed']).catch(() => {});
    const c2 = await pr.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); const w = await askWorker(r.active, 'sh-status', 20000); return { pill: document.getElementById('offlinePill').textContent, worker: w.done + ' / ' + w.total }; });
    const pp = await panel(pr); const note = await pr.evaluate(() => (document.getElementById('offlineUpdateNote') || {}).textContent || '');
    rec(G, '오프라인 재실행 + 서비스워커 등록 호출 실패', `다운로드를 누르지 않아도 준비 완료, 워커 ${N} / ${N}와 화면 ${N} / ${N} 일치, 새 버전 확인 실패는 따로 표시, 오류 문구 없음`, `${c2.pill} · 워커 ${c2.worker} · 화면 ${pp.count} · "${note}" · 오류 "${pp.error}"`, c2.pill === '오프라인 준비 완료' && c2.worker === `${N} / ${N}` && pp.count === `${N} / ${N}` && note.includes('확인하지 못했어요') && pp.error === ''); await pr.close(); }
  await hotelFlow(page, 'H. 호텔 바우처 두 객실 (오프라인 재실행)', 'offline');
  await tabsFlow(page, 'T. 하단 다섯 탭과 홈 (오프라인)');
  await guideFlow(page, 'G. 장소식당 (오프라인)');
  await kidFlow(page, 'K. 아이용 (오프라인)');
  await orderFlow(page, 'O. 복사·주문·식사 기록 (오프라인)');
  await dedupeFlow(page, 'B. 식당 후기·출처는 한 번만 (오프라인)');
  await mapArtFlow(page, 'C. 날짜별 그림 지도 배경 (오프라인)');
  await hotelButtonFlow(page, 'D. 호텔 상세의 밀크티 버튼 (오프라인)');
  await implFlow(page, 'N. 12월 2일 구현자료 1~3절 (오프라인)', true);
  await colorFlow(page, 'Y. 아이용 나룻배·순찰차·성·비행기 색칠 (오프라인)');
  await v29Flow(page, 'Z. 12월 3일 통합지시서 (오프라인)', true);
  await day28Flow(page, 'Q. 12월 28일 홈의 오늘의 동선 (오프라인)', true);
  await v210Flow(page, 'J. 네 날짜 홈 지도의 이동 버튼·역 이름 (오프라인)', true);
  await v211Flow(page, 'U. 종이 여행수첩 홈: 날짜·검색·사진 수첩·도장 (오프라인)', true);
  await fixFlow(page, 'W. 구현자료 4절: 메모·다음 일정·가져오기·지도 (오프라인)', true);
  await photoLinkFlow(page, 'P. 음식·교통 사진 연결 (오프라인)');
  await shopsFlow(page, 'M. 식당 그룹·예약·체인·쇼핑·관람 동선 (오프라인)', true);
  await notesFlow(page, 'E. 일정별 내 메모 (오프라인)', true);
  await videoFlow(page, 'V. 영상 추천·양꼬치 (오프라인, 새 화면 경로)');
  await reviewFlow(page, 'R. 한국어 후기 표시 (오프라인, 새 화면 경로)');
  await restoreFlow(page, 'F. 일정·검색·사진·메모 회귀 (오프라인, 새 화면 경로)');
  await speechFlow(ctx, 'S. 중국어 듣기 (오프라인, 모의 음성 엔진)');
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
  await tapGet(page, 3); p = await panel(page);
  rec(G, "오류가 계속될 때 '자료 내려받기' 3회 연타", '실패 상태로 끝나고 다시 시도 가능', `${p.title} · ${p.bad.join('; ')} · 버튼 ${await page.textContent('#setOfflineBox [data-act=offlineGet]')}`, p.title.includes('실패') && (await page.textContent('#setOfflineBox [data-act=offlineGet]')) === '자료 내려받기');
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
  /* 이 빌드에서 저장한 메모·쇼핑 체크가 다음 빌드로 올라간 뒤에도 남는지 보려고 미리 적어 둬요 */
  await page.evaluate(() => { noteWrite([{ id: 'keep1', stop: 'lunch1', text: '업데이트 뒤에도 남을 메모\n第二行 好利来', shop: '好利来', addr: '', updated: '2026-12-01T00:00:00.000Z' }, { id: 'keep2', stop: 'home1', text: '체크인 메모', shop: '', addr: '', updated: '2026-12-01T00:00:00.000Z' }]); localStorage.setItem('shTripBought', JSON.stringify({ dabaitu: 1 })); });
  const keptBefore = await page.evaluate(() => localStorage.getItem('shTripNotes') + '|' + localStorage.getItem('shTripBought'));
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
  await page.reload(); await page.waitForSelector('#nav button'); await waitState(page, ['ready']).catch(() => {}); await sleep(400);
  const keptAfter = await page.evaluate(() => ({ v: offline.active && offline.active.version, data: localStorage.getItem('shTripNotes') + '|' + localStorage.getItem('shTripBought') }));
  await tabTo(page, 'plan'); const badge = await page.evaluate(() => (document.querySelector('.stop[data-id=lunch1] .memo-badge') || {}).textContent || '');
  rec(G, '이 빌드에서 저장한 메모·쇼핑 체크 → 시험용 다음 빌드로 업데이트 후', `다음 빌드 ${PRE2.version}에서 메모 2개(줄바꿈·한자 포함)와 ‘샀어요’ 1개가 그대로, 시간표에 ‘메모 1개’`, `${keptAfter.v} · ${keptAfter.data === keptBefore ? '전후 동일' : '달라짐'} · ${badge}`, keptAfter.v === PRE2.version && keptAfter.data === keptBefore && badge === '메모 1개');
  await ctx.close(); await stopServer();
}

/* ══ U. 이전 버전(v2.2~v2.4) 설치 기기 → 새 버전 ══ */
async function scenarioUpgrade(fromDir, label, faultFile, marker = 'V28') {
  const G = `U. ${label} 설치 기기 → 새 버전 업데이트`;
  if (!fromDir) { rec(G, '이전 버전 폴더가 주어지지 않음', '업데이트 전후 저장 자료 비교', '폴더 없이 실행', null); return; }
  const PRE = precacheOf(APP), OLD = precacheOf(fromDir), N = PRE.files.length;
  root = fromDir; faults = {}; hits = {}; await startServer();
  const profile = newProfile(); let { ctx, page } = await launch(profile);
  await page.goto(URL0); await waitState(page, ['ready']);
  /* 이전 버전의 기능으로 저장: 예시 바우처 2개, 호텔 칸에 PDF 1개(객실 정보 없음), 시각 수정, 주문 수량, 먹은 기록 */
  await page.evaluate(async () => { await addSampleVouchers(); const pdf = new Blob(['%PDF-1.4\n% hotel file saved by an older version (test)\n'], { type: 'application/pdf' }); await dbWrite(st => st.put({ id: 'old-hotel-file', slot: 'hotel', name: '이전 버전에서 넣은 호텔.pdf', type: 'application/pdf', blob: pdf })); timeEdits.pearl = '14:27'; localStorage.setItem('shTripTimes', JSON.stringify(timeEdits)); localStorage.setItem('shTripNotes', JSON.stringify({ format: 1, notes: [{ id: 'u-fam', stop: 'familyrides', text: '업데이트 전 메모', shop: '', addr: '', updated: '2026-12-01T00:00:00Z' }] })); localStorage.setItem('shTripDisneyDay', JSON.stringify({ show: '20:00' })); localStorage.setItem('shMealDraft:weishui', JSON.stringify({ quantities: { '油爆河虾': 2, '米饭': 1 }, requests: [] })); if (typeof ateSave === 'function') ateSave([{ day: 0, shop: 'ytDumpling', item: 'pork-shengjian' }]); localStorage.setItem('shTripMode', 'kid'); });
  const snap = () => page.evaluate(async () => { await readFiles(); const out = []; for (const f of files) { const d = new Uint8Array(await crypto.subtle.digest('SHA-256', await f.blob.arrayBuffer())); out.push(f.slot + ':' + f.type.split('/')[1] + ':' + f.blob.size + ':' + [...d].slice(0, 6).map(b => b.toString(16).padStart(2, '0')).join('')); } return out.sort().join(',') + ' · ' + localStorage.getItem('shTripTimes') + ' · ' + localStorage.getItem('shTripNotes') + ' · ' + localStorage.getItem('shTripDisneyDay') + ' · ' + localStorage.getItem('shMealDraft:weishui') + ' · ' + localStorage.getItem('shTripAte') + ' · ' + localStorage.getItem('shTripNames'); });
  const before = await snap();
  root = APP; faults = { [faultFile]: 'html200' }; await page.reload(); await sleep(2500);
  const mid = await page.evaluate(m => ({ state: offlineState(), active: offline.active && offline.active.version, isNew: (m === 'NB' ? typeof NB !== 'undefined' : m === 'DROUTES' ? typeof mapStops === 'function' : typeof V28 !== 'undefined') }), marker); const midSnap = await snap();
  rec(G, `새 버전을 받는 중 ${faultFile} 대신 오류 페이지(HTTP 200 HTML)`, `기존 버전 ${OLD.version}이 계속 사용 가능, 저장 자료 그대로`, `${JSON.stringify(mid)} · ${midSnap === before ? '저장 자료 동일' : '저장 자료 다름'}`, mid.active === OLD.version && mid.state.startsWith('ready') && !mid.isNew && midSnap === before);
  faults = {}; await page.reload();
  for (const t0 = Date.now(); Date.now() - t0 < 40000;) { if (await page.evaluate(async ([v, o]) => { const r = await navigator.serviceWorker.getRegistration(), k = await caches.keys(); return k.includes('sh-trip-' + v) && !k.includes('sh-trip-' + o) && !!r.active && !r.installing && !r.waiting; }, [PRE.version, OLD.version]).catch(() => false)) break; await sleep(300); }
  await sleep(500); await page.reload(); await page.waitForSelector('#greeting'); await waitState(page, ['ready']);
  const after = await snap(); const p = await panel(page);
  const ui = await page.evaluate(() => ({ tabs: document.querySelectorAll('#nav button').length, mode, who: document.body.textContent.includes('누가 볼까요') }));
  rec(G, '서버 정상화 후 업데이트', `버전 ${PRE.version}, ${N} / ${N}, 다섯 탭 화면, 쓰던 모드(아이용) 유지, 바우처 본문 해시·수정 시각 14:27·일정 메모·디즈니 당일 입력·웨이수이위안 수량·먹은 기록 그대로`, `${p.active} · ${p.count} · ${JSON.stringify(ui)} · ${before === after ? '전후 동일: ' + after.slice(0, 90) : '다름: ' + before + ' → ' + after}`, p.active === PRE.version && p.count === `${N} / ${N}` && ui.tabs === 5 && ui.mode === 'kid' && !ui.who && before === after && before.split(',').length >= 3);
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
  rec(G, '서버·브라우저 종료 후 오프라인 재실행', '준비 완료, 시각 14:27·웨이수이위안 수량(새우 2·흰밥 1)·실사진 39장(v2.8), 호텔 PDF 4개와 이전 파일의 해시 동일, 객실 1 중국어 원본이 열림', `${JSON.stringify(off)} · 해시 ${JSON.stringify(offHash) === JSON.stringify(afterImport) ? '동일(' + offHash.length + '개)' : '다름'} · ${zh.slice(0, 30)}`, off.pill === '오프라인 준비 완료' && off.time === '14:27' && off.draft.replace(/0/g, '') === '21' && off.photos === 39 && JSON.stringify(offHash) === JSON.stringify(afterImport) && zh === '1-1CN.pdf:' + HOTEL_HASH['1-1CN.pdf']);
  await ctx.close();
}

/* ══ D. v1을 쓰던 기기 → 새 버전(503으로 한 번 중단) ══ */
async function scenarioD() {
  const G = 'D. v1 사용 기기 → 새 버전 업데이트(개인 자료 보존)';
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
    if (ONLY) return;
    await scenarioBC();
    await scenarioUpgrade(V29, 'v2.9.1', 'js/v211.js', 'NB');   // v2.11: 지금 배포본(v2.9.1·v2.10 계열)에는 mapStops가 이미 있어, v2.11에만 있는 NB(사진 수첩 자료)로 새 코드 섞임을 판정
    await scenarioUpgrade(V27, 'v2.7', 'js/v28.js');
    await scenarioUpgrade(V26, 'v2.6', 'js/v27.js');
    await scenarioUpgrade(V25, 'v2.5', 'js/kid.js');
    await scenarioUpgrade(V24, 'v2.4', 'js/shops.js');
    await scenarioUpgrade(V23, 'v2.3', 'media/icons/food-hotpot.webp');
    await scenarioUpgrade(V22, 'v2.2', 'js/app.js');
    await scenarioUpgrade(V21, 'v2.1', 'js/local-picks.js');
    await scenarioUpgrade(VIDEO, '영상 추천본', 'js/local-picks.js');
    await scenarioD();
  } catch (e) {
    rec('실행 오류', '테스트 스크립트가 중단됨', '끝까지 실행', (e && e.stack || String(e)).split('\n').slice(0, 5).join(' '), false);
  } finally {
    await stopServer();
    for (const item of ['홈 화면 설치·홈 아이콘으로 실행(설치 아이콘 여백)', '시스템 뒤로 버튼·제스처', 'TalkBack 낭독·포커스', '큰 글씨(시스템 글꼴 크기) 설정에서 줄바꿈·버튼', '검색 키보드를 연 상태의 하단 탭', '중국어 TTS 실제 발화', '고덕지도에 주소 붙여넣기', '외부 PDF 뷰어로 호텔 바우처 표시', '가족 원본 PDF 4개의 개별 열람(가족 휴대폰에서 진행)', '스피커로 한국어 음성 청취', '손가락·펜으로 색칠·따라쓰기 감촉', '실제 배포 주소(HTTPS)에서 준비 완료 → 비행기 모드 → 앱 종료·재실행'])
      results.push({ env: '갤럭시 실기기(Android Chrome)', group: 'Z. 실기기', cond: item, expect: '-', observed: '기기와 HTTPS 배포 주소에서 실행하지 못함', status: '실기기 미확인' });
    const count = k => results.filter(r => r.status === k).length;
    const esc = s => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
    const md = ['# 테스트 실행 결과', '', `- 실행 시각: ${new Date().toISOString()}`, `- 자료 버전: ${precacheOf(APP).version} (필수 파일 ${precacheOf(APP).files.length}개)`, `- 브라우저 실행 환경: ${ENV}`, `- 업데이트 시험: v2.6 ${V26 ? '실행' : '미실행'} · v2.5 ${V25 ? '실행' : '미실행'} · v2.4 ${V24 ? '실행' : '미실행'} · v2.3 ${V23 ? '실행' : '미실행'} · v2.2 ${V22 ? '실행' : '미실행'} · v2.1 ${V21 ? '실행' : '미실행'} · 영상 추천본 ${VIDEO ? '실행' : '미실행'} · v1 ${V1 ? '실행' : '미실행'}`, `- 시험한 앱 폴더: ${APP}`, '- 호텔 바우처 시험 파일: 개인정보가 없는 대체 PDF 4개(1-1.pdf 2쪽 · 1-1CN.pdf 1쪽 · 1-2.pdf 2쪽 · 1-2CN.pdf 2쪽). 가족 원본은 시험·캡처에 쓰지 않았어요.', `- 결과: 통과 ${count('통과')} · 실패 ${count('실패')} · 미실행 ${count('미실행')} · 실기기 미확인 ${count('실기기 미확인')}`, '', '| 환경 | 묶음 | 조건 | 기대값 | 관찰값 | 결과 |', '| --- | --- | --- | --- | --- | --- |', ...results.map(r => `| ${esc(r.env)} | ${esc(r.group)} | ${esc(r.cond)} | ${esc(r.expect)} | ${esc(r.observed)} | ${r.status} |`), ''].join('\n');
    fs.writeFileSync(path.join(OUT, 'RESULTS.md'), md);
    fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(results, null, 1));
    fs.rmSync(TMP, { recursive: true, force: true });
    console.log(`\n통과 ${count('통과')} · 실패 ${count('실패')} · 미실행 ${count('미실행')} → ${OUT}`);
    process.exit(count('실패') ? 1 : 0);
  }
})();
