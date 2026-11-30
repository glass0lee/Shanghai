/* 한국어 문구를 고친 뒤에도 보호 항목이 그대로인지 v1 원본과 비교해요.
   node tools/check-protected.js <v1 js/trip-content.js> [결과.md] */
const fs = require('fs'), vm = require('vm'), path = require('path');
function load(file) {
  const c = { document: { addEventListener() {}, querySelectorAll() { return []; }, hidden: false }, window: {}, localStorage: { getItem() { return null; }, setItem() {} }, console };
  c.self = c; vm.createContext(c);
  const src = fs.readFileSync(file, 'utf8');
  vm.runInContext(src + `;this.out={
    days: days.map(d=>d.items.map(x=>[x.id,x.time,x.cn||'',x.addr||'',x.voucher||'',(x.foods||[]).join('+'),x.optional?1:0].join('|'))),
    hotel: [hotel.cn, hotel.addr].join('|'),
    food: Object.entries(food).map(([k,v])=>k+'|'+v[1]+'|'+v[3].map(d=>[d[0],d[2]||'',d[3]||''].join('/')).join(',')),
    shops: Object.entries(lunchShops).map(([k,v])=>k+'|'+v.address+'|'+v.links.map(l=>l[1]).join(' ')),
    near: Object.entries(nearbyPlaces).map(([k,v])=>[k,v[2],v[3]].join('|')),
    ride: rideSteps.map(s=>[s[1],s[3]||''].join('|')).concat(rideLinks.map(l=>l[1])),
    rides: parkRides.map(r=>[r.cn,r.min,r.area].join('|')),
    requests: mealRequests.map(r=>r[1]),
    vouchers: Object.entries(vouchers).map(([k,v])=>k+'|'+v.join('|')),
    orders: Object.keys(lunchShops).map(k=>{const d=draftFor(k);d.quantities=d.quantities.map((_,i)=>i+1);d.requests=d.requests.map(()=>true);return k+'|'+makeOrder(k)})
  }`, c);
  const urls = [...new Set(src.match(/https?:\/\/[^"'\s)\\]+/g) || [])].sort();
  const cjk = [...new Set((src.match(/[㐀-鿿][㐀-鿿0-9A-Za-z（）()·，。？！：、\-\s]*[㐀-鿿？。！]/g) || []))].sort();
  return { ...c.out, urls, cjk };
}
const a = load(process.argv[2]), b = load(path.join(__dirname, '..', 'js', 'trip-content.js'));
const names = { days: '일정 ID·시각·중국어명·주소·바우처·식당 연결(53개)', hotel: '호텔 중국어명·주소', food: '식당 중국어명·메뉴·단위', shops: '주문 식당 주소·링크', near: '인근 가게 중국어명·주소', ride: '교통 표지·질문·출처 URL', rides: '놀이기구 중국어명·키 제한·구역', requests: '함께 전할 말(중국어)', vouchers: '바우처 목록', orders: '중국어 주문문(모든 메뉴 담았을 때)', urls: '출처 URL 전체', cjk: '중국어 문자열 전체' };
const rows = Object.keys(names).map(k => { const x = JSON.stringify(a[k]), y = JSON.stringify(b[k]); const n = Array.isArray(b[k]) ? b[k].flat().length : 1; let diff = ''; if (x !== y && Array.isArray(a[k])) { const A = new Set(a[k].flat()), B = new Set(b[k].flat()); diff = ' 빠짐: ' + [...A].filter(v => !B.has(v)).slice(0, 3).join(' ; ') + ' / 추가: ' + [...B].filter(v => !A.has(v)).slice(0, 3).join(' ; '); } return `| ${names[k]} | ${n} | ${x === y ? 'v1과 같음' : '다름' + diff} | ${x === y ? '통과' : '실패'} |`; });
const md = ['# 보호 항목 비교 (v1 원본 ↔ 현재)', '', '| 항목 | 개수 | 결과 | 판정 |', '|---|---|---|---|', ...rows, ''].join('\n');
console.log(md);
if (process.argv[3]) fs.writeFileSync(process.argv[3], md);
process.exit(rows.some(r => r.endsWith('실패 |')) ? 1 : 0);
