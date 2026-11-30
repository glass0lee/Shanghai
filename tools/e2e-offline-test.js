const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const APP = require('path').join(__dirname, '..'), PORT = 8765, URL0 = `http://localhost:${PORT}/index.html`;
const PROFILE = '/tmp/claude-0/pw-profile-' + Date.now();
process.chdir(__dirname); fs.mkdirSync('shots', { recursive: true });
const results = [];
const ok = (name, pass, info = '') => { results.push({ name, pass: !!pass, info: String(info) }); console.log((pass ? 'PASS ' : 'FAIL ') + name + (info ? ' — ' + info : '')); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const opts = { viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, locale: 'ko-KR', permissions: ['clipboard-read', 'clipboard-write'], args: ['--autoplay-policy=no-user-gesture-required'] };

(async () => {
  // ── 1단계: 온라인에서 자료 내려받기 ──
  const server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: APP, stdio: 'ignore' });
  await sleep(1200);
  let ctx = await chromium.launchPersistentContext(PROFILE, opts);
  let page = ctx.pages()[0] || await ctx.newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(URL0);
  const seen = new Set();
  const t0 = Date.now();
  while (Date.now() - t0 < 30000) { const t = await page.textContent('#offlinePill'); seen.add(t.replace(/\d+ \/ \d+/, 'n / N')); if (t.includes('준비 완료')) break; await sleep(30); }
  ok('온라인: 오프라인 준비 완료 표시', (await page.textContent('#offlinePill')).includes('오프라인 준비 완료'), [...seen].join(' → '));
  await page.click('#offlinePill');
  ok('온라인: 준비 화면 파일 수', /(\d+) \/ \1/.test(await page.textContent('#offlineCount')), await page.textContent('#offlineCount'));
  await page.screenshot({ path: 'shots/01-offline-ready.png' });
  await page.click('[data-act=close]');
  await page.click('[data-act=tab][data-id=wallet]');
  await page.click('[data-act=sampleVoucher]');
  await page.waitForFunction(() => files.filter(f => f.sample).length === 2);
  ok('온라인: 예시 바우처 2개 저장', true);
  // 시간 수정 하나(재실행 후 유지 확인용)
  await page.evaluate(() => { timeEdits.pearl = '14:20'; localStorage.setItem('shTripTimes', JSON.stringify(timeEdits)); });
  ok('온라인: 스크립트 오류 없음', errors.length === 0, errors.join(' | '));
  await ctx.close();                // 앱(브라우저) 완전 종료
  server.kill(); await sleep(800);  // 서버도 종료 → 진짜로 받을 곳이 없음

  // ── 2단계: 연결 끊고 다시 열기 ──
  ctx = await chromium.launchPersistentContext(PROFILE, opts);
  await ctx.setOffline(true);
  page = ctx.pages()[0] || await ctx.newPage();
  const err2 = []; page.on('pageerror', e => err2.push(e.message)); const failed = []; page.on('requestfailed', r => failed.push(r.url()));
  const resp = await page.goto(URL0).catch(e => null);
  ok('오프라인: 앱 다시 열림', resp && resp.ok() && resp.fromServiceWorker(), resp ? 'status ' + resp.status() + ', SW=' + resp.fromServiceWorker() : '열리지 않음');
  await page.waitForFunction(() => offline.state !== 'checking' && offline.state !== 'downloading', null, { timeout: 8000 }).catch(() => {});
  ok('오프라인: 준비 완료 유지', (await page.textContent('#offlinePill')).includes('오프라인 준비 완료'), await page.textContent('#offlinePill'));

  // 지도: 4일 모두
  for (let d = 0; d < 4; d++) {
    await page.click(`[data-act=day][data-id="${d}"]`);
    const info = await page.evaluate(() => ({ stops: document.querySelectorAll('.rm-stop').length, chips: document.querySelectorAll('.rm-chip').length, nums: [...document.querySelectorAll('.rm-num')].map(n => n.textContent).join(''), overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth, small: [...document.querySelectorAll('.rm-stop,.rm-chip')].filter(b => b.getBoundingClientRect().height < 48).length, out: [...document.querySelectorAll('.rm-stop,.rm-chip')].filter(b => { const r = b.getBoundingClientRect(), m = document.getElementById('routeMap').getBoundingClientRect(); return r.left < m.left - 1 || r.right > m.right + 1; }).length }));
    ok(`오프라인: ${d + 1}일차 세로 지도`, info.stops === (await page.evaluate(i => routeMaps[i].stops.length, d)) && info.overflow <= 0 && info.small === 0 && info.out === 0, JSON.stringify(info));
    await page.screenshot({ path: `shots/1${d}-day${d + 1}-map.png`, fullPage: true });
  }
  ok('오프라인: 시간 수정 유지(지도 라벨)', await page.evaluate(() => { day = 0; render(); return document.querySelector('.rm-stop[data-id=pearl] time').textContent; }) === '14:20');
  await page.evaluate(() => { delete timeEdits.pearl; localStorage.setItem('shTripTimes', '{}'); render(); });

  // 어른용 자기부상열차: 지도 아이콘 → 안내 → 뒤로 → 같은 날짜·위치
  await page.click('[data-act=day][data-id="0"]');
  await page.click('[data-act=mode][data-id=adult]');
  const chip = page.locator('.rm-chip[data-id=maglev]');
  await chip.scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, 37));
  const y1 = await page.evaluate(() => window.scrollY);
  await chip.click();
  const adult = await page.textContent('#body');
  const order = ['매표소', '롱양루행 편도표', '종점 하차', '지하철표', '2호선 시내 방향', '호텔 입구'].map(k => adult.indexOf(k));
  ok('오프라인: 어른용 발권→롱양루→2호선→호텔 순서', order.every((v, i) => v >= 0 && (i === 0 || v > order[i - 1])), order.join(','));
  await page.screenshot({ path: 'shots/20-maglev-adult.png' });
  // 호텔 주소 복사
  await page.locator('#body [data-act=copy][data-id="上海市黄浦区山西南路200号"]').click();
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  ok('오프라인: 호텔 주소 복사', clip === '上海市黄浦区山西南路200号', clip);
  await page.goBack(); await sleep(300);
  const back1 = await page.evaluate(() => ({ open: document.getElementById('modal').open, day, y: window.scrollY }));
  ok('오프라인: 어른용 뒤로가기 → 날짜·지도 위치 복원', !back1.open && back1.day === 0 && Math.abs(back1.y - y1) < 2, JSON.stringify(back1) + ' 기대 y=' + y1);

  // 아이용 자기부상열차
  await page.click('[data-act=mode][data-id=kid]');
  await chip.scrollIntoViewIfNeeded();
  const y2 = await page.evaluate(() => window.scrollY);
  await chip.click();
  ok('오프라인: 같은 아이콘이 아이용 화면을 엶', (await page.textContent('#sheetLabel')).includes('아이용') && await page.locator('#kidPhotos').count() === 1);
  // 사진
  const imgs = await page.evaluate(async () => { const a = [...document.querySelectorAll('#kidPhotos img')]; await Promise.all(a.map(i => i.decode().catch(() => {}))); return a.map(i => i.naturalWidth > 0); });
  ok('오프라인: 테스트 그림 3장 로드', imgs.length === 3 && imgs.every(Boolean), imgs.join(','));
  ok('오프라인: 임시 테스트 그림 표시 문구', (await page.locator('#kidPhotos .kid-badge').first().textContent()).includes('임시 테스트 그림'));
  await page.click('[data-act=kidPhoto][data-id="1"]'); await sleep(700);
  const ph2 = await page.evaluate(() => ({ c: document.getElementById('kidPhotoCount').textContent, x: document.getElementById('kidPhotos').scrollLeft, w: document.getElementById('kidPhotos').clientWidth }));
  await page.click('[data-act=kidPhoto][data-id="1"]'); await sleep(700);
  const ph3 = await page.textContent('#kidPhotoCount');
  ok('오프라인: 사진 넘기기', ph2.c === '2 / 3' && Math.abs(ph2.x - ph2.w) < 3 && ph3 === '3 / 3', JSON.stringify(ph2) + ' → ' + ph3);
  await page.screenshot({ path: 'shots/30-kid-top.png' });
  // 음성
  await page.click('#kidPlayBtn'); await sleep(1500);
  const a1 = await page.evaluate(() => { const a = document.getElementById('kidAudio'); return { t: a.currentTime, paused: a.paused, dur: a.duration, err: a.error && a.error.code, label: document.getElementById('kidPlayBtn').textContent }; });
  await page.click('#kidPlayBtn'); await sleep(300);
  const a2 = await page.evaluate(() => { const a = document.getElementById('kidAudio'); return { t: a.currentTime, paused: a.paused }; });
  await page.click('[data-act=kidReplay]'); await sleep(600);
  const a3 = await page.evaluate(() => { const a = document.getElementById('kidAudio'); return { t: a.currentTime, paused: a.paused }; });
  ok('오프라인: 한국어 음성 재생', a1.t > 0.8 && !a1.paused && !a1.err, JSON.stringify(a1));
  ok('오프라인: 음성 멈춤·다시 듣기', a2.paused && !a3.paused && a3.t < a2.t, JSON.stringify(a2) + ' → ' + JSON.stringify(a3));
  await page.evaluate(() => document.getElementById('kidAudio').pause());
  // 색칠: 첫 번째 창문(도안 좌표 175,280)
  const col = page.locator('#kidColoring'); await col.scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.getElementById('kidColoring').dataset.ready === '1');
  const px = (x, y) => page.evaluate(([x, y]) => [...document.getElementById('kidColoring').getContext('2d').getImageData(x, y, 1, 1).data].slice(0, 3).join(','), [x, y]);
  const before = await px(175, 280);
  await page.click('[data-act=kidColor][data-id="#3d7ea6"]');
  const box = await col.boundingBox();
  await page.touchscreen.tap(box.x + box.width * 175 / 800, box.y + box.height * 280 / 600);
  await sleep(200);
  const after = await px(175, 280), other = await px(295, 280), body = await px(400, 390);
  ok('오프라인: 창문 눌러 색칠', before === '255,255,255' && after === '61,126,166' && other === '255,255,255' && body === '255,255,255', `창문 ${before} → ${after}, 옆 창문 ${other}, 차체 ${body}`);
  await col.screenshot({ path: 'shots/31-kid-coloring.png' });
  // 따라쓰기
  const tr = page.locator('#kidTrace'); await tr.scrollIntoViewIfNeeded();
  const tb = await tr.boundingBox();
  const ink = () => page.evaluate(() => { const c = document.getElementById('kidTrace'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] === 162 && d[i + 1] === 59 && d[i + 2] === 41) n++; return n; });
  const ink0 = await ink();
  await page.mouse.move(tb.x + tb.width * 0.2, tb.y + tb.height * 0.3); await page.mouse.down();
  await page.mouse.move(tb.x + tb.width * 0.4, tb.y + tb.height * 0.3, { steps: 6 }); await page.mouse.move(tb.x + tb.width * 0.4, tb.y + tb.height * 0.7, { steps: 6 }); await page.mouse.up();
  const ink1 = await ink();
  await tr.screenshot({ path: 'shots/32-kid-trace.png' });
  await page.click('[data-act=kidResetTrace]'); const ink2 = await ink();
  ok('오프라인: ‘기차’ 따라쓰기·지우기', ink0 === 0 && ink1 > 2000 && ink2 === 0, `${ink0} → ${ink1} → ${ink2}px`);
  await page.goBack(); await sleep(300);
  const back2 = await page.evaluate(() => ({ open: document.getElementById('modal').open, day, mode, y: window.scrollY }));
  ok('오프라인: 아이용 뒤로가기 → 날짜·지도 위치 복원', !back2.open && back2.day === 0 && Math.abs(back2.y - y2) < 2, JSON.stringify(back2) + ' 기대 y=' + y2);
  // 시간표에서도 같은 화면
  await page.locator('.stop[data-id=maglev]').click();
  ok('오프라인: 시간표의 자기부상열차도 아이용으로 열림', (await page.textContent('#sheetLabel')).includes('아이용'));
  await page.click('[data-act=close]');
  await page.click('[data-act=mode][data-id=adult]');

  // 끼니 안의 후보 식당 → 주문문
  await page.locator('.rm-stop[data-id=lunch1]').click();
  const meal = await page.textContent('#body');
  ok('오프라인: 후보 식당이 끼니 안에 있음', meal.includes('페이다추') && meal.includes('점도덕') && await page.locator('.rm-stop[data-id=fei],.rm-stop[data-id=dim]').count() === 0);
  await page.locator('#body [data-act=food][data-id=dim]').first().click();
  const dishes = await page.evaluate(() => food.dim[3].map(d => d[1]));
  const iShrimp = dishes.findIndex(n => n.includes('새우')), iBun = dishes.findIndex(n => n.includes('차슈'));
  const plus = i => page.locator(`#body button[data-delta="1"][data-index="${i}"]`).click();
  await plus(iShrimp); await plus(iShrimp); await plus(iBun);
  await page.evaluate(() => { const c = document.querySelector('#body input[data-request]'); c.click(); });
  await page.click('#body [data-act=showOrder]');
  const order1 = await page.textContent('.order-text');
  const cn = await page.evaluate(() => food.dim[3].map(d => d[0]));
  ok('오프라인: 주문문 생성(새우 2·차슈 1)', order1.includes(cn[iShrimp]) && order1.includes(cn[iBun]) && cn.filter((c, i) => i !== iShrimp && i !== iBun).every(c => !order1.includes(c)), order1);
  await page.screenshot({ path: 'shots/40-order.png' });
  await page.locator('#body [data-act=copy]').click();
  ok('오프라인: 주문문 복사', (await page.evaluate(() => navigator.clipboard.readText())) === order1);
  await page.locator('#body [data-act=back]').click(); await sleep(300);
  await page.locator(`#body button[data-delta="-1"][data-index="${iShrimp}"]`).click();
  await page.click('#body [data-act=showOrder]');
  const order2 = await page.textContent('.order-text');
  ok('오프라인: 수량 수정 후 문장 변경', order2 !== order1, order2);
  await page.click('[data-act=close]'); await sleep(300);

  // 바우처
  await page.click('[data-act=tab][data-id=wallet]');
  await page.locator('[data-act=voucher][data-id=book]').click();
  const names = await page.locator('#body [data-act=viewfile]').allTextContents();
  ok('오프라인: 저장한 예시 바우처 2개 보임', names.length === 2, names.join(' / '));
  await page.locator('#body [data-act=viewfile]', { hasText: '.png' }).click();
  await page.waitForSelector('#fileImage');
  const im = await page.evaluate(async () => { const i = document.getElementById('fileImage'); await i.decode(); return i.naturalWidth + 'x' + i.naturalHeight; });
  ok('오프라인: 예시 바우처 이미지 열림', im === '720x640', im);
  await page.screenshot({ path: 'shots/50-voucher-image.png' });
  await page.click('#sheetLabel [data-act=back]'); await sleep(300);
  await page.locator('#body [data-act=viewfile]', { hasText: '.pdf' }).click();
  const pdf = await page.evaluate(async () => { const a = document.getElementById('fileOpen'); const b = await (await fetch(a.href)).blob(); const head = new TextDecoder().decode(await b.slice(0, 5).arrayBuffer()); return { size: b.size, type: b.type, head }; });
  ok('오프라인: 예시 바우처 PDF 원본 읽힘', pdf.head === '%PDF-' && pdf.size > 10000 && pdf.type === 'application/pdf', JSON.stringify(pdf));
  await page.click('[data-act=close]');
  ok('오프라인: 스크립트 오류·실패한 요청 없음', err2.length === 0 && failed.length === 0, [...err2, ...failed].join(' | '));
  await ctx.close();
  fs.writeFileSync('e2e-results.json', JSON.stringify(results, null, 1));
  const bad = results.filter(r => !r.pass);
  console.log(`\n${results.length - bad.length}/${results.length} passed`);
  process.exit(bad.length ? 1 : 0);
})().catch(e => { console.error('ERROR', e); process.exit(2); });
