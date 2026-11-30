const el=id=>document.getElementById(id);
let day=0,tab="route",scope="places",search="",sheet=null,activeUpload=null,files=[],timeEdits={},mode="adult",screen="home",lastMode=null,homeQuery="",lastDay=0;
try{lastMode=localStorage.getItem("shTripMode")}catch{}
if(lastMode==="kid")mode="kid";
const all=days.flatMap(d=>d.items);
const byId=Object.fromEntries(all.map(i=>[i.id,i]));
const mapNames=["루자주이·와이탄","주가각","예원·BFC몰","신천지·티엔즈팡","디즈니랜드","난징동루·귀국"];
const navItems=[["route","일정"],["guide","장소·식당"],["wallet","바우처"]];
const H=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const btn=(a,id,t,cls="btn")=>'<button class="'+cls+'" data-act="'+a+'" data-id="'+H(id)+'">'+H(t)+'</button>';
const arrow='<span class="chev" aria-hidden="true"></span>';
function row(a,id,title,subtitle="",trailing=""){return '<button class="listing" data-act="'+a+'" data-id="'+H(id)+'"><span class="name"><strong>'+H(title)+'</strong><span class="muted">'+H(subtitle)+'</span></span>'+trailing+arrow+'</button>'}
function notify(s){const host=el("modal").open?el("modal"):document.body;host.append(el("toast"));el("toast").textContent=s;el("toast").hidden=false;clearTimeout(notify.timer);notify.timer=setTimeout(()=>el("toast").hidden=true,2200)}
function getTime(x){return timeEdits[x.id]||x.time}
const homeArt={adult:'<svg viewBox="0 0 120 90" aria-hidden="true"><rect x="8" y="10" width="104" height="70" rx="10" fill="#eef4ee" stroke="#22544c" stroke-width="3"/><path d="M24 62 44 40l16 12 18-24 18 20" fill="none" stroke="#98452d" stroke-width="4" stroke-dasharray="2 8" stroke-linecap="round"/><circle cx="24" cy="62" r="7" fill="#98452d"/><circle cx="96" cy="48" r="7" fill="#22544c"/><rect x="60" y="58" width="40" height="14" rx="4" fill="#fff" stroke="#22544c" stroke-width="2"/><path d="M66 65h28" stroke="#22544c" stroke-width="2"/></svg>',kid:'<svg viewBox="0 0 120 90" aria-hidden="true"><circle cx="24" cy="20" r="10" fill="#f3a712"/><path d="M14 66V40q0-10 10-10h52q18 0 30 26 4 8 2 10z" fill="#fff" stroke="#3d7ea6" stroke-width="4" stroke-linejoin="round"/><rect x="24" y="38" width="14" height="13" rx="3" fill="#e4572e"/><rect x="44" y="38" width="14" height="13" rx="3" fill="#4f9d69"/><rect x="64" y="38" width="14" height="13" rx="3" fill="#8e5fa8"/><path d="M8 74h104" stroke="#596860" stroke-width="4" stroke-linecap="round"/><path d="M96 14l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z" fill="#e08a00"/></svg>'};
function offPill(){return '<button class="offpill" id="offlinePill" data-act="offline" data-id="" data-state="checking">'+H(offlineLabel())+'</button>'}
function renderHome(){
 document.body.classList.add("is-home");
 el("dates").innerHTML="";el("nav").innerHTML="";
 const card=(m,name,desc)=>'<button class="home-card home-'+m+'" data-act="pick" data-id="'+m+'" aria-pressed="'+(mode===m)+'">'+homeArt[m]+'<span class="home-text"><b>'+name+'</b><span>'+desc+'</span></span></button>';
 el("content").innerHTML='<span class="kicker">2026년 12월 26일 – 29일 · 가족 7명</span><h1 class="headline" id="homeTitle">누가 볼까요?</h1><div class="home-cards" role="group" aria-label="보기 모드">'+card("adult","어른용","길 찾기 · 주문")+card("kid","아이용","사진 · 색칠")+'</div><h2 class="home-h" id="searchLabel">장소 검색</h2><div class="home-search"><input id="placeQuery" class="search" type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="예: 웨, ㅂㅅㄱ, 渭水园" aria-labelledby="searchLabel" value="'+H(homeQuery)+'"><button class="search-x" data-act="searchClear" data-id="" aria-label="검색어 지우기"'+(homeQuery?"":" hidden")+'>×</button></div><div id="searchResults" aria-live="polite">'+searchResultsHTML(homeQuery)+'</div><button class="btn home-dates" data-act="dates" data-id="">날짜별로 보기 <small>12.26 – 12.29 지도와 시간표</small></button><div class="home-off">'+btn("precheck","","출발 전 확인할 것","lite home-pre")+offPill()+'</div>';
 offlineUI();
}
function renderSearch(){const box=el("searchResults");if(!box)return;box.innerHTML=searchResultsHTML(homeQuery);const x=document.querySelector(".search-x");if(x)x.hidden=!homeQuery}
let queryTimer=0;
function saveQuery(){clearTimeout(queryTimer);const st=curState();if(st.screen==="home"&&!st.sheets.length&&st.q!==homeQuery){try{history.replaceState({...st,q:homeQuery,mode},"")}catch{}}}
function pickMode(m){mode=m==="kid"?"kid":"adult";lastMode=mode;try{localStorage.setItem("shTripMode",mode)}catch{}document.querySelectorAll(".home-card").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.id===mode)));const st=curState();if(st.screen==="home"&&!st.sheets.length){try{history.replaceState({...st,mode,q:homeQuery},"")}catch{}}renderSearch()}
function render(){
 if(screen==="home"){renderHome();return}
 document.body.classList.remove("is-home");
 const d=days[day];
 el("dates").innerHTML=tab==="wallet"?"":'<div class="tabs" aria-label="여행 날짜">'+days.map((d,i)=>'<button data-act="day" data-id="'+i+'" class="date" aria-pressed="'+(day===i)+'">'+d.date+' <small>'+d.dow+'</small></button>').join("")+'</div>'+(tab==="route"?'<div class="modebar"><button class="homebtn" data-act="home" data-id="" aria-label="홈 · 어른용 아이용 선택으로"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg>홈</button><b class="modename" id="modeName">'+(mode==="kid"?"아이용":"어른용")+'</b>'+offPill()+'</div>':"");
 el("nav").innerHTML=navItems.map(([key,name])=>'<button data-act="tab" data-id="'+key+'" '+(tab===key?'aria-current="page"':"")+'>'+icons[key]+name+'</button>').join("");
 const pre='<span class="kicker">'+(day+1)+'일 차 · 2026년 12월 '+(26+day)+'일 '+d.dow+'요일</span>';
 if(tab==="route"){
 const sorted=[...d.items].sort((a,b)=>getTime(a).localeCompare(getTime(b)));
 const timeRow=x=>'<button class="stop" data-act="stop" data-id="'+x.id+'">'+(mode==="kid"&&placeMedia[x.id]?'<span class="kidstar" aria-label="아이용 자료 있음">★</span>':'')+'<time>'+H(getTime(x))+'</time><span class="name"><strong>'+H(x.name)+'</strong>'+(x.flag?'<span class="tag">'+H(x.flag)+'</span>':"")+'</span>'+arrow+'</button>';
 const times=sorted.filter(x=>!x.optional).map(timeRow).join("");
 const optional=sorted.filter(x=>x.optional);
 const optionalShows=optional.length?'<details class="edit optional-shows"><summary>시간이 남으면 볼 공연 '+optional.length+'개</summary>'+optional.map(timeRow).join("")+'</details>':"";
 el("content").innerHTML=pre+'<h1 class="headline">'+H(d.title)+'</h1><p class="muted">'+H(d.sub)+'</p><div class="route-bar"><details><summary>'+H(d.cue)+'</summary><p>'+H(d.brief)+'</p></details>'+btn("timeline","","시간표 보기","lite")+'</div>'+(day===0?'<div class="field-shortcuts">'+btn('stop','maglev','공항 → 호텔 가는 길','field-shortcut')+btn('stop','lunch1','점심 주문하기','field-shortcut')+'</div>':day===1?'<div class="field-shortcuts">'+btn('stop','boat','나룻배 표 사기','field-shortcut')+btn('stop','riverlunch','강변 점심 주문','field-shortcut')+'</div>':day===2?'<div class="field-shortcuts park-shortcuts">'+btn('stop','zooland','주토피아 바로가기','field-shortcut')+btn('rides3','allThree','키별 놀이기구','field-shortcut')+btn('friends3','','미키와 친구들 만나기','field-shortcut classic-shortcut')+btn('stop','hotpot','점심 주문하기','field-shortcut')+btn('stop','leave3','저녁 밴 타는 곳','field-shortcut')+'</div>':day===3?'<div class="field-shortcuts">'+btn('delivery4','','호텔 배달 메뉴','field-shortcut')+btn('stop','out','호텔 → 푸동공항','field-shortcut')+'</div>':'')+'<div class="map-caption"><strong>오늘의 동선</strong><span class="muted">'+(mode==="kid"?"아이용 · 그림을 눌러요":"어른용 · 눌러서 상세 보기")+'</span></div>'+routeMapHTML(day)+'<div class="rowHead" id="timeline" tabindex="-1"><h2>시간별 일정</h2>'+btn("maps","","동선 지도 "+d.maps.length+"장","lite")+'</div>'+times+optionalShows;
 }else if(tab==="guide"){
 el("content").innerHTML=pre+'<h1 class="headline">장소와 식당</h1><div class="btns">'+btn("scope","places","방문 장소",scope==="places"?"btn":"btn subbtn")+btn("scope","food","주변 식당",scope==="food"?"btn":"btn subbtn")+'</div><input id="query" class="search" type="search" placeholder="한글·중국어 이름 검색" aria-label="선택 날짜의 장소 및 식당 검색" value="'+H(search)+'"><div id="results"></div>'; renderGuide();
 }else{
 el("content").innerHTML='<span class="kicker">12.26 – 12.29 · 가족 여행</span><h1 class="headline">예약 바우처</h1><p class="muted">여행 일정에 연결할 PDF와 이미지를 이 기기에 보관해요.</p><div class="cue"><b>저장한 파일 '+files.length+'개</b><p>예약 메모와 첨부한 원본을 따로 확인할 수 있어요.</p></div>'+Object.entries(vouchers).map(([k,v])=>row("voucher",k,v[0],v[1]+' · '+v[2],'<span class="count">'+(files.filter(f=>f.slot===k).length?files.filter(f=>f.slot===k).length+'개':'원본 미등록')+'</span>')).join("")+'<div class="cue sample-cue"><b>예시 바우처로 연습하기</b><p>실제 예약이 아닌 연습용 PDF와 이미지를 ‘52층 서점 예약’ 칸에 저장해요. 비행기 모드에서 다시 열어 본 뒤 지워도 돼요.</p>'+btn("sampleVoucher","",files.some(f=>f.sample)?"예시 바우처 다시 넣기":"예시 바우처 저장하기","btn subbtn")+'</div>';
 }
 offlineUI();
}
const shortName={pearl:"동방명주",tower:"52층 서점",bund:"와이탄",garden:"과식원",boat:"나룻배",bridge:"방생교",gov:"임시정부 청사",zooland:"주토피아",shop:"난징동루",out:"호텔",flyhome:"푸동공항"};
function renderGuide(){const d=days[day],q=search.trim().toLowerCase();let rows;
 if(scope==="places"){rows=d.items.filter(x=>x.cn&&/[\u3400-\u9fff]/.test(x.cn)).filter(x=>[x.name,x.cn,x.addr].join(" ").toLowerCase().includes(q)).map(x=>row("stop",x.id,x.name,x.cn));}
 else{rows=ateOrder([...new Set(d.items.flatMap(x=>x.foods||[]))].filter(k=>food[k].flat().join(" ").toLowerCase().includes(q)),day).map(o=>row("food",o.id,food[o.id][0],food[o.id][2]+(o.why?" · "+o.why:"")));}
 /* 이 날짜의 일정에 연결된 추천(영상에서 고른 곳·한국어 후기에서 고른 곳). 기본 목록에 이미 있는 지점은 다시 넣지 않아요. */
 {const stopIds=new Set(d.items.map(i=>i.id)),base=new Set(d.items.flatMap(x=>x.foods||[]));
  const picked=extraPicks.filter(p=>p.scope===scope&&!base.has(p.id)&&p.stops.some(id=>stopIds.has(id))).filter(p=>[...nearbyPlaces[p.id].slice(0,5),...(searchAliases[p.id]||[])].join(" ").toLowerCase().includes(q)).map(p=>p.id);
  const extra=(scope==="food"?ateOrder(picked,day):picked.map(id=>({id,why:""}))).map(o=>row(pickAct(o.id),o.id,nearbyPlaces[o.id][0],nearbyPlaces[o.id][1]+(o.why?" · "+o.why:"")));
  if(extra.length)rows.push('<h2 class="section picks-head">근처에서 더 가볼 곳</h2>',...extra)}
 el("results").innerHTML=rows.join("")||'<p class="empty">일치하는 항목이 없어요.</p>';
}
function address(x){if(!x.cn&&!x.addr)return "";const cn=x.cn&&/[\u3400-\u9fff]/.test(x.cn)?x.cn:"";if(!cn&&!x.addr)return "";
 const ico='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>';
 return '<div class="address place-copy"><small>고덕지도 검색</small>'+(cn?'<div class="copy-text copy-name" lang="zh-CN">'+H(cn)+'</div>':"")+(x.addr?'<div class="copy-text copy-addr" lang="zh-CN">'+H(x.addr)+'</div>':"")+'<div class="copy-btns">'+(cn?'<button class="btn copy-btn" data-act="copyName" data-id="'+H(cn)+'">'+ico+'장소명 복사</button>':"")+(x.addr?'<button class="btn '+(cn?"subbtn ":"")+'copy-btn" data-act="copyAddr" data-id="'+H(x.addr)+'">주소 복사</button>':"")+'</div></div><!--copy-end-->'}
function orderTotal(id){return draftFor(id).quantities.reduce((a,b)=>a+b,0)}
/* 식당 주문: 한글 메뉴명·작은 중국어명은 왼쪽, 수량 조절은 오른쪽. trip-content.js의 수량 처리(updateQuantity)를 그대로 써요. */
function orderEditorV2(id){const draft=draftFor(id);
 const rows=food[id][3].map(([cn,ko,unit,koUnit],i)=>'<div class="dish"><div class="dish-name"><b>'+H(ko)+(koUnit?' ('+H(koUnit)+')':'')+'</b><small lang="zh-CN">'+H(cn)+'</small></div><div class="stepper"><button type="button" data-delta="-1" data-index="'+i+'" aria-label="'+H(ko)+' 수량 줄이기" '+(!draft.quantities[i]?'disabled':'')+'>−</button><input class="dish-qty" data-index="'+i+'" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" aria-label="'+H(ko)+' 수량" value="'+draft.quantities[i]+'"><button type="button" data-delta="1" data-index="'+i+'" aria-label="'+H(ko)+' 수량 늘리기" '+(draft.quantities[i]===99?'disabled':'')+'>＋</button></div></div>').join('');
 const requests=mealRequests.map(([ko],i)=>'<label class="request"><input type="checkbox" data-request="'+i+'" '+(draft.requests[i]?'checked':'')+'>'+H(ko)+'</label>').join('');
 return '<div class="order-head"><h3 class="section">메뉴와 수량</h3><span class="muted" id="orderUnits">단위: '+H([...new Set(food[id][3].map(d=>d[3]||'접시'))].join(' · '))+'</span></div>'+rows+'<details class="req-fold"'+(draft.requests.some(Boolean)?' open':'')+'><summary>함께 전할 말</summary>'+requests+'</details>'}
function shopPhrasesHTML(id){const list=typeof shopPhrases!=="undefined"&&shopPhrases[id];if(!list)return "";return '<h3 class="section">직원에게 보여줄 말</h3>'+list.map(([t,ko,cn])=>'<details class="phrase"><summary>'+H(t)+'</summary><p>'+H(ko)+'</p><div class="phrase-cn" lang="zh-CN">'+H(cn)+'</div>'+speechControls(cn)+btn("copy",cn,"중국어 복사","lite")+'</details>').join("")}
function orderBar(id){const n=orderTotal(id);return '<div class="order-bar"'+(n?'':' hidden')+'><button class="btn present-order" data-act="showOrder" data-id="'+H(id)+'" '+(n?'':'disabled')+'><span id="orderTotal">총 '+n+'개 선택</span><b>점원에게 보여주기 ›</b></button></div>'}
function refreshOrderBar(){const t=el("orderTotal");if(t&&sheet&&sheet[0]==="food"&&lunchShops[sheet[1]]){const n=orderTotal(sheet[1]);t.textContent="총 "+n+"개 선택";const bar=t.closest(".order-bar");if(bar)bar.hidden=n===0}}
document.addEventListener("click",e=>{if(e.target.closest("[data-delta]"))refreshOrderBar()});
document.addEventListener("input",e=>{if(e.target.classList&&e.target.classList.contains("dish-qty"))refreshOrderBar()});
function backLabel(){const st=curState();if(st.screen==="home")return homeQuery?"검색 결과":"첫 화면";return st.tab==="guide"?"장소·식당":st.tab==="wallet"?"바우처":(st.day+1)+"일차 지도"}
function src(k){let s=sources[k];return s?'<p class="source"><a href="'+s[1]+'" target="_blank" rel="noopener">'+H(s[0])+'</a></p>':""}
function timeEditor(x){return '<details class="edit"><summary>일정 시간 수정</summary><label for="edtime">이 기기의 일정 시각</label><input id="edtime" type="time" value="'+H(getTime(x))+'"><div class="btns">'+btn("saveTime",x.id,"변경 저장")+btn("resetTime",x.id,"계획표 시각 복원","btn subbtn")+'</div></details>';}
let stack=[];
function curState(){const h=history.state;return h&&h.sh?h:{sh:1,idx:0,screen,mode,day,tab,sheets:[],y:0}}
function saveScroll(){const st=curState();if(!st.sheets.length&&st.y!==window.scrollY){try{history.replaceState({...st,y:window.scrollY},"")}catch{}}}
function pushNav(patch,replace){const st=curState();const ns={...st,...patch,sh:1};if(replace){try{history.replaceState(ns,"")}catch{}}else{saveScroll();ns.idx=(st.idx||0)+1;try{history.pushState(ns,"")}catch{}}return ns}
/* 기록(state)에 적힌 화면을 그대로 그려요. 새 기록은 만들지 않아요. */
const focusQuery=f=>'[data-act="'+f[0]+'"][data-id="'+f[1]+'"]'+(f[3]?'[data-key="'+f[3]+'"]':"");
function applyState(st,restoreFocus){screen=st.screen;if(st.mode)mode=st.mode;if(st.scope)scope=st.scope;if(st.screen==="app"&&st.tab==="guide")search=st.gq||"";homeQuery=st.screen==="home"?(st.q||""):homeQuery;day=st.day??day;tab=st.tab||"route";
 render();const top=st.sheets&&st.sheets.length?st.sheets[st.sheets.length-1]:null;
 if(top){stack=st.sheets.slice(0,-1);window.scrollTo(0,st.y||0);showSheet(top[0],top[1]);if(restoreFocus&&st.focus){/* 접힌 설명 안의 같은 버튼은 건너뛰고 화면에 보이는 버튼으로 돌아가요 */const t=[...document.querySelectorAll("#body "+focusQuery(st.focus))].find(b=>!b.closest("details:not([open])"));if(t)t.focus({preventScroll:true})}}
 else{const was=el("modal").open;closeModal();window.scrollTo(0,st.y||0);if(was&&restoreFocus&&st.focus){const q=focusQuery(st.focus);const t=(st.focus[2]&&document.querySelector(".route-map "+q))||document.querySelector("#content "+q);if(t)t.focus({preventScroll:true})}}}
function openSheet(type,id,push=true,trigger){const st=curState(),open=st.sheets.length>0;
 if(open&&!push){pushNav({sheets:[...st.sheets.slice(0,-1),[type,id]]},true)}
 else{const f=trigger?[trigger.dataset.act,trigger.dataset.id||"",trigger.dataset.map?1:0,trigger.dataset.key||""]:null;
  /* 상세를 여는 순간의 자리(스크롤·누른 버튼·검색어·장소 탭 상태)를 지금 기록에 남겨요. 중첩 상세도 단계마다 누른 버튼을 기억해요. */
  if(!open){try{history.replaceState({...st,y:window.scrollY,focus:f,q:st.screen==="home"?homeQuery:st.q,mode,scope,gq:search},"")}catch{}}else{try{history.replaceState({...st,focus:f},"")}catch{}}
  const base=curState();pushNav({sheets:[...base.sheets,[type,id]],y:open?base.y:window.scrollY,focus:null})}
 stack=curState().sheets.slice(0,-1);showSheet(type,id)}
function showSheet(type,id){stopReading();stopKidAudio();const modal=el("modal");sheet=[type,id];let title="",html="";
 if(type==="kid"){
 title="아이용 · "+(placeMedia[id]?.title||byId[id].name);html=kidSheet(id);
 }else if(type==="offline"){
 title="오프라인 준비";html=offlinePanel();
 }else if(type==="photos"){
 const [key,idx]=String(id).split(":");title="사진 "+photosOf(key).length+"장";html=photoViewer(key,Number(idx)||0);
 }else if(type==="wallet"){
 title="바우처";html='<h2>예약 바우처</h2>'+Object.entries(vouchers).map(([k,v])=>row("voucher",k,v[0],v[1]+' · '+v[2],'<span class="count">'+(files.filter(f=>f.slot===k).length?files.filter(f=>f.slot===k).length+'개':'원본 미등록')+'</span>')).join("");
 }else if(type==="precheck"){
 title="출발 전 확인";html=precheckHTML();
 }else if(type==="kidinfo"){
 const [act,key]=String(id).split(":");const name=act==="hotel"?hotel.name:act==="food"?food[key][0]:nearbyPlaces[key][0];title="아이용 · "+name;
 html='<div class="kid"><h2 class="kid-title">'+H(name)+'</h2><p class="note">이 장소의 사진과 이야기는 아직 준비 중이에요.</p><div class="btns">'+btn(act,key||"","어른용 안내 보기")+'</div></div>';
 }else if(type==="near"&&nearbyPlaces[id]){
 const [name,where,cn,addr,why,refs,order]=nearbyPlaces[id];title="장소 상세";
 html='<span class="kicker">'+H(where)+'</span><h2>'+H(name)+'</h2>'+address({cn,addr})+'<p>'+H(why)+'</p>'+diningPanel(id)+(order?btn('food',order,'메뉴와 주문 열기'):'')+(id==='firstTea'?btn('food','cafe','주변 찻집 함께 보기','btn subbtn'):'')+sourceLinks(guideSources(refs));
 }else if(type==="viewfile"){
 const f=files.find(f=>f.id===id);title="저장한 원본";html=f?fileViewer(f):'<p class="empty">파일을 찾지 못했어요.</p>';
 }else if(type==="ride" || type==="stop" && id==="maglev"){
 title="공항에서 호텔 가는 길";html=routeGuide(type==="stop");
 if(type==="stop")html+=timeEditor(byId[id]);
 }else if(type==="delivery4"){
 title="호텔 배달 메뉴";html=deliveryPanel();
 }else if(type==="friends3"){
 title="미키와 친구들 만나기";html=classicGuide();
 }else if(type==="rides3"){
 title="키별 놀이기구";html=heightGuide(id);
 }else if(type==="showOrder" && lunchShops[id] && makeOrder(id)){
 title="점원에게 보여주기";const text=makeOrder(id);
 html='<div class="order-slip"><p lang="zh-CN">'+H(food[id][1])+'</p><div class="order-text" lang="zh-CN">'+H(text)+'</div></div>'+speechControls(text)+'<div class="btns">'+btn('back','','메뉴·수량 수정','btn subbtn')+btn('copy',text,'주문문 복사')+'</div>';
 }else if(type==="stop"||type==="hotel"){const x=type==="hotel"?hotel:byId[id];title=type==="hotel"?"호텔 주소":"장소 상세";
 html='<span class="kicker">'+(type==="hotel"?"가족 숙소 · 난징동루":getTime(x)+' · '+(x.flag||'여행 일정'))+'</span><h2>'+H(x.name)+'</h2>'+address(x)+'<p>'+H(x.desc)+'</p>'+(x.note?'<p class="muted">'+H(x.note)+'</p>':"")+src(x.source)+(x.voucher?'<div class="btns">'+btn("voucher",x.voucher,"관련 바우처")+'</div>':"")+(x.foods?'<h3 class="section">근처 식당과 메뉴</h3>'+x.foods.map(k=>row("food",k,food[k][0],food[k][2])).join(""):"");
 if(x.id==="lunch1"){
 html='<span class="kicker">루자주이 · 13시 점심 계획</span><h2>정대광장 점심</h2><p>식당을 고르고 메뉴별 수량을 담아 주세요.</p>'+x.foods.map(k=>row("food",k,food[k][0],food[k][2]+' · 메뉴와 주문')).join("");html=html.replace('</h2>','</h2>'+address(x));
 }
 const guideId=(type==="hotel"||id==="home1")?'bag':id;
 if(placeGuides[guideId]){
   if(id==="lunch1")html+=placeInfo(id);
   else{
     const prefix=type==='hotel'?'가족 숙소 · 난징동루':getTime(x)+' · '+(days.findIndex(d=>d.items.includes(x))+1)+'일 차';
     html='<span class="kicker">'+H(prefix)+'</span><h2>'+H(x.name)+'</h2>'+address(x);
     if(x.voucher)html+='<div class="btns">'+btn('voucher',x.voucher,'관련 바우처')+'</div>';
     if(['disney','zooland','familyrides'].includes(guideId))html+='<div class="btns">'+btn('rides3','allThree','키별 놀이기구 보기')+'</div>';
     if(['disney','familyrides','parade','tree'].includes(guideId))html+='<div class="btns">'+btn('friends3','','미키와 친구들 만나기','btn subbtn')+'</div>';
     if(type==='hotel'||['home1','home3','pack','prep3','bag'].includes(id))html+='<div class="btns">'+btn('delivery4','','호텔 배달 메뉴')+'</div>';
     if(id==='out')html+='<div class="btns">'+btn('copy','上海浦东国际机场1号航站楼出发层','공항 목적지 복사')+'</div>';
     if(id==='shop')html+=row('food','souvenir','간식 이름 크게 보기','蛋挞 · 大白兔奶糖');
     if(['nanjing','shop','tea','bag'].includes(guideId))html+='<div class="btns">'+btn('food','chagee','유리의 자스민 밀크티','btn subbtn')+'</div>';
     if(guideId==='tower') html+='<p class="note">12월 19일 위챗 예약 확인 예정 · 가족 계획표 기준</p>';
     if(id==='home1'||type==='hotel')html+='<p class="note">'+H(hotel.note)+'</p>';
     if(id==='home1')html+='<p>아침에 맡긴 짐을 찾고 체크인해요.</p>';
     html+= (id==='depart'||id==='flightout'?flightPanel():id==='airport'||id==='flyhome'?returnFlightPanel():'')+placeInfo(guideId);
     if(['riverlunch','bfc','hotpot','dinner3'].includes(id))html+='<h3 class="section">메뉴와 수량</h3>'+mealBranches(x).filter(k=>lunchShops[k]).map(k=>row('food',k,food[k][0],food[k][2])).join('')+mealGuides(x).map(k=>row('food',k,foodGuides[k],food[k][2]+' · 지점 미정')).join('');
     if(id==='pearl') html+='<div class="btns">'+btn('copy','上海城市历史发展陈列馆','전시관 중국어명 복사','btn subbtn')+'</div>';
     if(id==='dinner1'||id==='bund')html+='<h3 class="section">가족 계획 · 저녁 후보의 메뉴</h3>'+ateOrder(['yang','crab','dongbei'],days.findIndex(d=>d.items.includes(x))).map(o=>row('food',o.id,food[o.id][0],food[o.id][2]+(o.why?' · '+o.why:''))).join('');
   }
 }
 if(type==="hotel"||id==="bag"||id==="flightout")html+='<div class="btns">'+btn('ride','','공항 → 호텔 가는 길')+'</div>';
 if(x.id)html+=timeEditor(x);
 }else if(type==="food" && id==="chagee"){
 title="자스민 밀크티";html=jasminePanel();{const a=address({cn:jasmineGuide.shop,addr:jasmineGuide.address});if(html.includes(a))html=html.replace(a,"").replace("</h2>","</h2>"+a)}
 }else if(type==="food" && id==="cafe"){
 const x=byId.tea;title="강변 찻집";html='<h2>강남제일다루와 주변 찻집</h2>'+address(x)+placeInfo("tea");
 }else if(type==="food" && lunchShops[id]){
 const f=food[id],shop=lunchShops[id];title="식당 상세";
 html='<div class="shop-head"><div><span class="kicker">'+H(f[2])+'</span><h2>'+H(f[0])+'</h2></div><img class="shop-icon" src="'+H(iconFiles.byKind.meal)+'" alt=""></div>'+address({cn:f[1],addr:shop.address})+orderEditorV2(id)+shopPhrasesHTML(id)+'<details class="edit dining-fold"><summary>메뉴 설명과 출처</summary><p class="muted">기본 단위는 1인분 또는 한 접시(份)예요. 오늘 판매하는 메뉴와 가격은 매장에서 확인하세요.</p>'+diningPanel(id)+sourceLinks(shop.links,'지점 정보 출처')+'</details>'+orderBar(id);
 }else if(type==="food"){const f=food[id];title="식당 상세";html='<span class="kicker">'+H(f[2])+'</span><h2>'+H(f[0])+'</h2>'+address({cn:f[1],addr:nearbyPlaces[id]?.[3]})+diningPanel(id)+'<h3 class="section">메뉴 중국어</h3>'+(f[3].length?'<p class="note">'+(f[4]?"대표 메뉴 · 방문일 판매 여부는 매장에서 확인":"주문할 때 쓰는 표현 · 지점별 실제 메뉴 확인 전")+'</p>'+f[3].map(([cn,ko])=>'<div class="menuItem"><strong>'+H(cn)+'</strong><p>'+H(ko)+'</p>'+btn("order",cn,"큰 글씨로 보기","btn subbtn")+'</div>').join(""):'<p class="empty">이 식당의 메뉴는 아직 등록 전이에요.</p>')+src(f[4]);
 }else if(type==="order"){title="주문할 때 보여주기";html='<p>이 메뉴로 주세요</p><h2 style="font-size:clamp(36px,10vw,60px);margin:22px 0">请给我这个</h2><div class="chinese">'+H(id)+'</div>'+speechControls('请给我这个，'+id+'。');
 }else if(type==="maps"){title="계획표 동선 지도";html='<h2>'+days[day].date+' 동선 지도</h2><p class="muted">남편분 계획표에 들어 있는 지도를 누르면 확대돼요.</p>'+days[day].maps.map(i=>'<button style="width:100%;text-align:left;margin-top:15px" data-act="map" data-id="'+i+'"><b>'+H(mapNames[i])+'</b><img class="panelmap" src="'+maps[i]+'" alt="'+H(mapNames[i])+' 동선 지도"></button>').join("");
 }else if(type==="map"){title="동선 지도";html='<h2>'+H(mapNames[id])+'</h2><details class="map-detail"><summary>원본 크기로 확대</summary><div class="map-scroll"><img src="'+maps[id]+'" alt="'+H(mapNames[id])+' 확대 지도"></div></details><img class="map-fit" src="'+maps[id]+'" alt="'+H(mapNames[id])+' 전체 지도">';
 }else if(type==="voucher"){title="예약 상세";let v=vouchers[id],fs=files.filter(f=>f.slot===id);
 html='<span class="kicker">'+H(v[1])+'</span><h2>'+H(v[0])+'</h2><p>'+H(v[2])+'</p>'+(id==='flight'?flightPanel()+returnFlightPanel():'')+'<h3 class="section">저장한 원본</h3>'+(fs.length?fs.map(f=>row("viewfile",f.id,f.name,(f.sample?"예시 · ":"")+(f.type==="application/pdf"?"PDF 문서":"이미지"))).join(""):'<p class="empty">이 기기에 저장한 원본이 없어요.</p>')+btn("attach",id,"PDF·이미지 추가");
 }
 /* 어른용 상세: 복사 카드 바로 아래에 작은 대표 사진, 그다음 밴·유모차 메모, 식사 기록 */
 if(["stop","food","near","ride"].includes(type)){const key=type==="ride"?"maglev":id,before=k=>{const i=html.lastIndexOf('<details class="edit"><summary>일정 시간 수정');const b=html.indexOf('<div class="order-bar"');const at=b>=0?b:i;html=at>=0?html.slice(0,at)+k+html.slice(at):html+k};
  const strip=key==="maglev"?"":photoStrip(key)+(vanCards[id]&&type==="stop"?vanHTML(id):"");
  if(html.includes("<!--copy-end-->"))html=html.replace("<!--copy-end-->",strip);else if(strip)html=html.replace("</h2>","</h2>"+strip);
  if(type==="stop"||type==="ride")before(strollerHTML(key));
  if((type==="stop"||type==="ride")&&["disney","familyrides","break3","zooland"].includes(key))before(sourceLinks(characterPages.filter(c=>safeUrl(c[1])),"공식 안내 · 캐릭터 만남"));
  if(type==="food"||type==="near"){if(ateKey!==id){ateKey=id;ateDay=curState().screen==="app"?day:null}const a=ateHTML(id);if(a){const f=html.indexOf('<details class="edit dining-fold">');html=f>=0?html.slice(0,f)+a+html.slice(f):(()=>{before(a);return html})()}}}
 html=html.split("<!--copy-end-->").join("");
 /* 일정 상세: 이 일정에 연결된 추천을 '주변에서 더 고르기'로 열어요(시간 수정 칸 위). */
 if(type==="stop"&&picksForStop(id).length){const ps=picksForStop(id),vd=days.findIndex(d=>d.items.some(i=>i.id===id)),fo=ateOrder(ps.filter(p=>p.scope==="food").map(p=>p.id),vd);let fi=0;
 const sec='<h3 class="section picks-head">주변에서 더 고르기</h3>'+ps.map(p=>{const o=p.scope==="food"?fo[fi++]:{id:p.id,why:""};return row(pickAct(o.id),o.id,nearbyPlaces[o.id][0],nearbyPlaces[o.id][1]+(o.why?" · "+o.why:""))}).join('');const k=html.lastIndexOf('<details class="edit"><summary>일정 시간 수정');html=k>=0?html.slice(0,k)+sec+html.slice(k):html+sec}
 /* 기존 장소 카드의 영상 메모와 재생 시각 링크 */
 if(["food","near","stop"].includes(type)&&Object.prototype.hasOwnProperty.call(videoNotes,id)){const [note,refs]=videoNotes[id];const sec='<section class="video-note"><h3>영상에서 보기</h3><p>'+H(note)+'</p>'+sourceLinks(guideSources(refs),'영상과 장소 정보')+'</section>';const k=html.lastIndexOf('<details class="edit"><summary>일정 시간 수정');html=k>=0?html.slice(0,k)+sec+html.slice(k):html+sec}
 document.querySelector("#modal .sheethead").innerHTML=(stack.length?btn("back","","‹ 뒤로","sheet-back"):btn("close","","‹ "+backLabel(),"sheet-back"))+'<b id="sheetLabel"><span id="sheetTitle">'+H(title)+'</span></b>'+(stack.length?'<button class="sheet-x" data-act="close" aria-label="모두 닫기">닫기</button>':"");
 el("body").innerHTML=html;modal.classList.toggle("kidmode",type==="kid");if(!modal.open)modal.showModal();modal.scrollTop=0;
 if(type==="kid"){initKid(kidKey!==id);kidKey=id;const ph=el("kidPhotos");if(ph&&kidPhoto>0){ph.scrollLeft=ph.clientWidth*kidPhoto;const c=el("kidPhotoCount");if(c)c.textContent=(kidPhoto+1)+" / "+ph.children.length}}
 if(type==="photos")initPhotoViewer(Number(String(id).split(":")[1])||0);
 if((type==="ride"||type==="stop"&&id==="maglev")&&photosOf("maglev").length){const steps=el("body").querySelectorAll(".ride-step");[[0,0],[2,1],[3,2],[4,3]].forEach(([st,ph])=>{if(steps[st])steps[st].querySelector("p").insertAdjacentHTML("afterend",photoThumb("maglev",ph))})}
}
let fileUrl=null;
function fileViewer(f){if(fileUrl)URL.revokeObjectURL(fileUrl);fileUrl=URL.createObjectURL(f.blob);const pdf=f.type==="application/pdf";
 return '<span class="kicker">'+(f.sample?"예시 · 연습용":"이 기기에 저장한 원본")+'</span><h2 style="overflow-wrap:anywhere">'+H(f.name)+'</h2><p class="muted">'+(pdf?"PDF 문서":"이미지")+' · '+Math.max(1,Math.round(f.blob.size/1024))+'KB</p>'+(pdf?'<div class="btns"><a class="btn" id="fileOpen" href="'+fileUrl+'" target="_blank" rel="noopener">PDF 열기</a><a class="btn subbtn" href="'+fileUrl+'" download="'+H(f.name)+'">파일로 내려받기</a></div><p class="muted">PDF는 휴대폰의 PDF 보기 앱이나 새 탭에서 열려요.</p>':'<details class="map-detail"><summary>원본 크기로 확대</summary><div class="map-scroll"><img src="'+fileUrl+'" alt="'+H(f.name)+' 확대"></div></details><img class="map-fit" id="fileImage" src="'+fileUrl+'" alt="'+H(f.name)+'">')+'<div class="btns">'+btn("delfile",f.id,"이 파일 지우기","btn subbtn")+'</div>';}
let kidKey=null,ateKey=null;
function closeModal(){stopReading();stopKidAudio();if(el("modal").open)el("modal").close();stack=[];sheet=null;kidKey=null;ateKey=null}
function dismiss(){const n=curState().sheets.length;if(n>0)history.go(-n);else closeModal()}
function sheetBack(){if(curState().sheets.length>0)history.back();else closeModal()}
window.addEventListener("popstate",e=>{const st=e.state&&e.state.sh?e.state:{sh:1,idx:0,screen:"home",mode,day,tab:"route",sheets:[],y:0};applyState(st,true)});
let scrollTimer=0;window.addEventListener("scroll",()=>{clearTimeout(scrollTimer);scrollTimer=setTimeout(saveScroll,120)},{passive:true});
window.addEventListener("pagehide",saveScroll);
function enterMode(m){saveQuery();day=lastDay;mode=m==="kid"?"kid":"adult";lastMode=mode;try{localStorage.setItem("shTripMode",mode)}catch{}screen="app";tab="route";pushNav({screen:"app",mode,day,tab:"route",sheets:[],y:0,focus:null});render();window.scrollTo(0,0)}
function goHome(){const st=curState();if(st.idx>0)history.go(-st.idx);else{screen="home";pushNav({screen:"home",sheets:[],y:0},true);render();window.scrollTo(0,0)}}
function goTab(t){if(t===tab)return;const from=tab;if(t==="route"&&curState().idx>1){history.back();return}tab=t;search="";pushNav({tab:t,day,y:0,focus:null},from!=="route");render();window.scrollTo(0,0)}
function dbWrite(fn){return dbPromise.then(db=>new Promise((res,rej)=>{const tr=db.transaction("vouchers","readwrite");tr.oncomplete=res;tr.onerror=()=>rej(tr.error);tr.onabort=()=>rej(tr.error);fn(tr.objectStore("vouchers"))}))}
async function addSampleVouchers(){try{const defs=[["media/sample/sample-voucher.pdf","예시 바우처(연습용).pdf","application/pdf"],["media/sample/sample-voucher.png","예시 바우처(연습용).png","image/png"]];const items=[];for(const [url,name,type] of defs){const r=await fetch(url);if(!r.ok)throw new Error(url);const b=await r.blob();items.push({id:"sample-"+type.split("/")[1],slot:"book",name,type,sample:true,blob:new Blob([b],{type})})}await dbWrite(st=>items.forEach(i=>st.put(i)));await readFiles();render();notify("예시 바우처 2개를 이 기기에 저장했어요")}catch{notify("예시 파일을 불러오지 못했어요")}}
const dbPromise=new Promise((resolve,reject)=>{try{const req=indexedDB.open("ShanghaiTripLayout_v1",1);req.onupgradeneeded=()=>req.result.createObjectStore("vouchers",{keyPath:"id"});req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)}catch(e){reject(e)}});dbPromise.catch(()=>{});
async function readFiles(){try{const db=await dbPromise;files=await new Promise((res,rej)=>{let r=db.transaction("vouchers").objectStore("vouchers").getAll();r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}catch{files=[]}}
async function copy(t,what){let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch{const n=document.createElement("textarea");n.value=t;n.style.cssText="position:fixed;top:0;opacity:0";(el("modal").open?el("body"):document.body).append(n);n.select();try{ok=document.execCommand("copy")}catch{}n.remove()}notify(ok?(what?what+" 복사했어요":"복사했어요"):"복사 권한이 없어요. 보이는 한자를 길게 눌러 복사하세요")}
const modal=el("modal");modal.addEventListener("cancel",e=>{e.preventDefault();dismiss()});modal.addEventListener("close",()=>{if(!modal.open){stopReading();stopKidAudio();sheet=null;stack=[]}});modal.setAttribute("aria-labelledby","sheetTitle");modal.addEventListener("click",e=>{if(e.target===modal){const b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dismiss()}});
document.addEventListener("change",e=>{if(e.target.dataset&&e.target.dataset.ate!==undefined){ateToggle(e.target);const y=el("modal").scrollTop;ateRefresh();el("modal").scrollTop=y}});
document.addEventListener("input",e=>{if(e.target.id==="query"){search=e.target.value;renderGuide()}else if(e.target.id==="placeQuery"){homeQuery=e.target.value;renderSearch();saveQuery()}});
document.addEventListener("click",e=>{const trigger=e.target.closest("[data-act]");if(!trigger)return;const a=trigger.dataset.act,id=trigger.dataset.id;
 if(a==="timeline"){const section=el("timeline");section.focus({preventScroll:true});section.scrollIntoView({block:"start"})}else if(a==="tab")goTab(id);else if(a==="day"){day=Number(id);lastDay=day;search="";try{localStorage.setItem("shTripDay",String(day))}catch{}pushNav({day,y:0,focus:null},true);render();window.scrollTo(0,0)}
 else if(a==="pick")pickMode(id);else if(a==="dates")enterMode(mode);else if(a==="home")goHome()
 else if(a==="searchClear"){homeQuery="";const i=el("placeQuery");if(i){i.value="";i.focus()}renderSearch();saveQuery()}
 else if(a==="copyName")copy(id,"장소명을");else if(a==="copyAddr")copy(id,"주소를")
 else if(a==="stop"&&mode==="kid"&&(screen==="home"||tab==="route")&&!el("modal").open){saveQuery();openSheet("kid",id,true,trigger)}
 else if(a==="adult")openSheet("stop",id)
 else if(a==="kidFill")kidFillRegion(Number(id))
 else if(a==="kidPhoto")kidGoPhoto(Number(id));else if(a==="kidPlay")kidPlay(false);else if(a==="kidReplay")kidPlay(true)
 else if(a==="kidColor")kidPickColor(id);else if(a==="kidLang")kidSetLang(id)
 else if(a==="photoGo")photoGo(Number(id));else if(a==="vanSave")vanSave(id)
 else if(a==="ateDay"){ateDay=Number(id);ateRefresh()}
 else if(a==="kidResetColoring")drawColoring();else if(a==="kidResetTrace")kidResetTrace()
 else if(a==="offlineGet")retryOffline();else if(a==="offlineCheck")verifyOffline().then(ok=>notify(ok?"오프라인 준비 완료를 확인했어요":"저장되지 않았거나 손상된 자료가 있어요"));else if(a==="reload")location.reload()
 else if(a==="sampleVoucher")addSampleVouchers()
 else if(a==="delfile"){if(confirm("이 기기에서 이 파일을 지울까요?"))dbWrite(st=>st.delete(id)).then(readFiles).then(()=>{render();sheetBack();notify("파일을 지웠어요")}).catch(()=>notify("지우지 못했어요"))}else if(a==="scope"){scope=id;search="";render()}else if(a==="close")dismiss();else if(a==="back")sheetBack();else if(a==="copy")copy(id);
 else if(a==="rideFilter"){openSheet("rides3",id,false);el("body").querySelector('[aria-pressed="true"]')?.focus({preventScroll:true})}
 else if(a==="saveTime"||a==="resetTime"){const t=el("edtime").value;if(a==="saveTime"&&!t){notify("시각을 선택하세요");return}if(a==="resetTime")delete timeEdits[id];else timeEdits[id]=t;let saved=true;try{localStorage.setItem("shTripTimes",JSON.stringify(timeEdits))}catch{saved=false}render();openSheet("stop",id,false);notify(saved?"일정을 반영했어요":"이 세션에만 반영했어요")}
 else if(a==="attach"){activeUpload=id;el("file").click()}
 else if(mode==="kid"&&screen==="home"&&!el("modal").open&&["food","near","hotel"].includes(a)){saveQuery();openSheet("kidinfo",a+":"+id,true,trigger)}
 else{saveQuery();openSheet(a,id,true,trigger)}});
el("file").addEventListener("change",async e=>{const f=e.target.files[0],slot=activeUpload;e.target.value="";if(!f||!slot)return;
 if(!["application/pdf","image/jpeg","image/png","image/webp"].includes(f.type)){notify("PDF, JPG, PNG, WebP 파일을 선택하세요");return}
 try{const db=await dbPromise;let item={id:Date.now()+"-"+Math.random().toString(36).slice(2),slot,name:f.name,type:f.type,blob:f};await new Promise((res,rej)=>{const tr=db.transaction("vouchers","readwrite");tr.oncomplete=res;tr.onerror=()=>rej(tr.error);tr.onabort=()=>rej(tr.error);tr.objectStore("vouchers").add(item)});await readFiles();render();if(sheet?.[0]==="voucher"&&sheet[1]===slot)openSheet("voucher",slot,false);notify("이 기기에 저장했어요")}catch{notify("저장하지 못했어요. 브라우저 저장공간을 확인하세요")}});
try{const obj=JSON.parse(localStorage.getItem("shTripTimes")||"{}");for(const [k,v] of Object.entries(obj))if(byId[k]&&/^([01]\d|2[0-3]):[0-5]\d$/.test(v))timeEdits[k]=v;}catch{}
const shDate=new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Shanghai",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
const active=days.findIndex(d=>"2026-"+d.date.replace(".","-")===shDate);
if(active>=0)day=active;else{try{const d=Number(localStorage.getItem("shTripDay"));if(d>=0&&d<days.length)day=d}catch{}}
lastDay=day;
try{history.scrollRestoration="manual"}catch{}
/* 새로 실행하면 기록이 없어 메인이 열려요. 새로고침·뒤로·앞으로는 기록에 적힌 화면을 복원해요. */
if(history.state&&history.state.sh){applyState(history.state,false)}else{screen="home";try{history.replaceState({sh:1,idx:0,screen:"home",mode,day,tab:"route",sheets:[],y:0},"")}catch{}render()}
readFiles().then(()=>{if(screen==="app"){if(tab==="wallet"&&!el("modal").open)render();else if(sheet&&(sheet[0]==="voucher"||sheet[0]==="viewfile"))showSheet(sheet[0],sheet[1])}});
startOffline();

