const el=id=>document.getElementById(id);
/* 하단 다섯 탭: plan(일정) · guide(장소식당) · home(홈, 날짜별 그림 지도) · wallet(바우처) · settings(설정) */
let day=0,tab="home",scope="places",sheet=null,activeUpload=null,files=[],timeEdits={},mode="adult",lastMode=null,homeQuery="",pendingAnchor=null,hotelImport=null;
const guideQ={places:"",food:""},guideY={places:0,food:0};
let names=loadNames();
try{lastMode=localStorage.getItem("shTripMode")}catch{}
if(lastMode==="kid")mode="kid";
const all=days.flatMap(d=>d.items);
const byId=Object.fromEntries(all.map(i=>[i.id,i]));
const mapNames=["루자주이·와이탄","주가각","예원·BFC몰","신천지·티엔즈팡","디즈니랜드","난징동루·귀국"];
const navItems=[["plan","일정"],["guide","장소식당"],["home","홈"],["wallet","바우처"],["settings","설정"]];
const navIcons=(()=>{const s=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';return {
 plan:s('<rect x="3.500" y="5" width="17" height="15" rx="2"/><path d="M3.500 10h17"/><path d="M8 3v4"/><path d="M16 3v4"/><path d="M8 14h3"/><path d="M8 17h6"/>'),
 guide:s('<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>'),
 home:s('<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>'),
 wallet:s('<path d="M3 9V6a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v3a3 3 0 0 0 0 6v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-3a3 3 0 0 0 0-6z"/><path d="M14 5v2"/><path d="M14 11v2"/><path d="M14 17v2"/>'),
 settings:s('<circle cx="12" cy="12" r="3"/><path d="M19.400 15a1.650 1.650 0 0 0 .330 1.820l.060.060a2 2 0 1 1-2.830 2.830l-.060-.060a1.650 1.650 0 0 0-1.820-.330 1.650 1.650 0 0 0-1 1.510V21a2 2 0 1 1-4 0v-.090a1.650 1.650 0 0 0-1-1.510 1.650 1.650 0 0 0-1.820.330l-.060.060a2 2 0 1 1-2.830-2.830l.060-.060a1.650 1.650 0 0 0 .330-1.820 1.650 1.650 0 0 0-1.510-1H3a2 2 0 1 1 0-4h.090a1.650 1.650 0 0 0 1.510-1 1.650 1.650 0 0 0-.330-1.820l-.060-.060a2 2 0 1 1 2.830-2.830l.060.060a1.650 1.650 0 0 0 1.820.330h0a1.650 1.650 0 0 0 1-1.510V3a2 2 0 1 1 4 0v.090a1.650 1.650 0 0 0 1 1.510h0a1.650 1.650 0 0 0 1.820-.330l.060-.060a2 2 0 1 1 2.830 2.830l-.060.060a1.650 1.650 0 0 0-.330 1.820v0a1.650 1.650 0 0 0 1.510 1H21a2 2 0 1 1 0 4h-.090a1.650 1.650 0 0 0-1.510 1z"/>')}})();
const H=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const btn=(a,id,t,cls="btn")=>'<button class="'+cls+'" data-act="'+a+'" data-id="'+H(id)+'">'+H(t)+'</button>';
const arrow='<span class="chev" aria-hidden="true"></span>';
/* 식당·카페 줄은 ‘여기서 뭘 먹지?’에 답해요: 그림 · 지점명 / 대표 음식 / 건물·층·거리 */
function row(a,id,title,subtitle="",trailing=""){
 if((a==="food"||a==="near")&&isShop(id)){const dish=shopMeta[id][1]||(shopMeta[id][0]==="기타 식당"?shopNoMenu:""),where=String(subtitle).replace(" · 메뉴와 주문","");
  return '<button class="listing shop-card" data-act="'+a+'" data-id="'+H(id)+'">'+shopIconHTML(id)+'<span class="name"><strong>'+H(title)+'</strong>'+(dish?'<span class="dish-line">'+H(dish)+'</span>':'')+'<span class="muted">'+H(where)+'</span></span>'+trailing+arrow+'</button>'}
 return '<button class="listing" data-act="'+a+'" data-id="'+H(id)+'"><span class="name"><strong>'+H(title)+'</strong><span class="muted">'+H(subtitle)+'</span></span>'+trailing+arrow+'</button>'}
function notify(s){const host=el("modal").open?el("modal"):document.body;host.append(el("toast"));el("toast").textContent=s;el("toast").hidden=false;clearTimeout(notify.timer);notify.timer=setTimeout(()=>el("toast").hidden=true,2200)}
function getTime(x){return timeEdits[x.id]||x.time}
const homeArt={adult:'<img class="home-pic" src="media/icons/home-adult-notebook.webp" alt="" width="64" height="64">',kid:'<img class="home-pic" src="media/icons/home-kids-sketchbook.webp" alt="" width="64" height="64">'};
const modeLabel=()=>mode==="kid"?"아이용":"어른용";
/* 하단 탭 바로 위 한 줄: ‘어른용 · 오프라인 준비 완료’. 모드를 누르면 설정의 모드 선택, 저장 상태를 누르면 오프라인 저장으로 가요. */
function statusLine(){return '<button class="modechip" id="modeName" data-act="setMode" data-id="" aria-label="지금 '+modeLabel()+' · 설정에서 바꾸기">'+modeLabel()+'</button><span class="status-dot" aria-hidden="true">·</span><button class="offpill" id="offlinePill" data-act="setOffline" data-id="" data-state="checking">'+H(offlineLabel())+'</button>'}
function renderSearch(){const box=el("searchResults");if(!box)return;box.innerHTML=searchResultsHTML(homeQuery);const x=document.querySelector(".search-x");if(x)x.hidden=!homeQuery}
let queryTimer=0;
function saveQuery(){clearTimeout(queryTimer);const st=curState();if(tab==="home"&&!st.sheets.length&&st.q!==homeQuery){try{history.replaceState({...st,q:homeQuery},"")}catch{}}}
function pickMode(m){mode=m==="kid"?"kid":"adult";lastMode=mode;try{localStorage.setItem("shTripMode",mode)}catch{}render();const b=document.querySelector('.home-card[data-id="'+mode+'"]');if(b)b.focus({preventScroll:true})}
function render(){
 document.body.dataset.tab=tab;document.body.classList.toggle("kid-ui",mode==="kid");
 el("status").innerHTML=statusLine();
 el("nav").innerHTML=navItems.map(([key,name])=>'<button data-act="tab" data-id="'+key+'" class="nav-'+key+'"'+(tab===key?' aria-current="page"':"")+'>'+navIcons[key]+'<span>'+name+'</span></button>').join("");
 el("dates").innerHTML=tab==="home"?'<div class="tabs day-switch" role="group" aria-label="여행 날짜">'+days.map((d,i)=>'<button data-act="day" data-id="'+i+'" class="date" aria-pressed="'+(day===i)+'">'+'<b>'+d.date+' '+d.dow+'</b> <small>'+kidDayNames[i]+'</small></button>').join("")+'</div>':"";
 if(typeof nbPaintHeader==="function")nbPaintHeader();/* v2.11 머리말 어른용/아이용 */
 ({home:renderHome,plan:renderPlan,guide:renderGuideTab,wallet:renderWallet,settings:renderSettings})[tab]();
 if(typeof routeMapLayout==="function")routeMapLayout();/* v2.10 홈 지도: 실제 높이로 다시 배치 */
 offlineUI();
 if(pendingAnchor){const a=el(pendingAnchor);pendingAnchor=null;if(a){a.scrollIntoView({block:"start"});a.focus({preventScroll:true})}}
}
/* 홈 = 종이 여행수첩(v2.11). 날짜 버튼 아래 인사 · 4일 통합 검색 · 그날 제목과 현장 도장 · 사진 수첩 · 그날 전체 시간표 · 기존 세로 동선과 이동 안내. */
function renderHome(){const d=days[day],cover=artBank["cover"+day];
 el("content").innerHTML='<p class="greeting" id="greeting">'+H(greetingText(mode,day,names))+'</p>'+
 '<div class="home-search finder" role="search"><input id="placeQuery" class="search" type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="장소·식당 찾기 (웨, ㅂㅅㄱ, 渭水园)" aria-label="4일 전체 장소와 식당 검색" value="'+H(homeQuery)+'"><button class="search-x" data-act="searchClear" data-id="" aria-label="검색어 지우기"'+(homeQuery?"":" hidden")+'>×</button></div><div id="searchResults" aria-live="polite">'+searchResultsHTML(homeQuery)+'</div>'+
 nbHeadHTML(day)+nbSpreadHTML(day)+nbTimebookHTML(day)+
 '<section class="nb-route" aria-labelledby="routeH"><div class="day-head"><button class="cover-btn" data-act="art" data-id="cover'+day+'" aria-label="'+H(cover.title)+' 크게 보기"><img src="'+H(cover.file)+'" alt="" width="56" height="'+Math.round(56*cover.h/cover.w)+'"></button><div class="day-text"><span class="kicker">'+(day+1)+'일 차 · 12월 '+(26+day)+'일 '+d.dow+'요일</span><h2 class="nb-route-h" id="routeH">'+(mode==="kid"?"오늘 갈 곳 · 가는 길":"동선과 이동 안내")+'</h2><p class="muted">'+H(d.sub)+'</p></div></div>'+
 (mode==="kid"?"":'<div class="route-bar"><details><summary>'+H(d.cue)+'</summary><p>'+H(d.brief)+'</p></details>'+btn("tab","plan","4일 시간표","lite")+'</div>'+(day===0?'<div class="field-shortcuts">'+btn('stop','maglev','공항 → 호텔 가는 길','field-shortcut')+btn('stop','lunch1','점심 주문하기','field-shortcut')+'</div>':day===1?'<div class="field-shortcuts">'+btn('stop','boat','나룻배 표 사기','field-shortcut')+btn('stop','riverlunch','강변 점심 주문','field-shortcut')+'</div>':day===2?'<div class="field-shortcuts park-shortcuts">'+btn('stop','zooland','주토피아 바로가기','field-shortcut')+btn('rides3','allThree','키별 놀이기구','field-shortcut')+btn('friends3','','미키와 친구들 만나기','field-shortcut classic-shortcut')+btn('stop','hotpot','점심 주문하기','field-shortcut')+btn('stop','leave3','저녁 밴 타는 곳','field-shortcut')+'</div>':'<div class="field-shortcuts">'+btn('delivery4','','호텔 배달 메뉴','field-shortcut')+btn('stop','out','호텔 → 푸동공항','field-shortcut')+'</div>'))+
 '<div class="map-caption"><strong>'+(mode==="kid"?"오늘 갈 곳":"오늘의 동선")+'</strong><span class="muted">'+(mode==="kid"?"그림을 눌러요":"눌러서 상세 보기")+'</span></div>'+routeMapHTML(day)+(mode==="kid"?"":'<div class="btns map-more">'+btn("maps","","계획표 동선 지도 "+d.maps.length+"장","lite")+'</div>')+'</section>'+
 nbCreditsHTML(nbCardsFor(day));
}
/* 일정 = 4일 시간표 한 줄기. 지도·사진·추천 식당 카드는 펼치지 않아요. */
function renderPlan(){
 const timeRow=x=>'<button class="stop" data-act="stop" data-id="'+x.id+'">'+(mode==="kid"&&hasKidStuff(x.id)?'<span class="kidstar" aria-label="아이용 자료 있음">★</span>':'')+'<time>'+H(typeof timeLabel==="function"?timeLabel(x):getTime(x))+'</time><span class="name"><strong>'+H(x.name)+'</strong>'+(x.flag?'<span class="tag">'+H(x.flag)+'</span>':"")+noteBadge(x.id)+'</span>'+arrow+'</button>';
 el("content").innerHTML='<span class="kicker">12.26 – 12.29 · 가족 7명</span><h1 class="headline">4일 시간표</h1><div class="plan-jump" role="group" aria-label="날짜로 바로 가기">'+days.map((d,i)=>'<button class="date" data-act="planDay" data-id="'+i+'">'+d.date+' <small>'+d.dow+'</small></button>').join("")+'</div>'+
 days.map((d,i)=>{/* 3일차 디즈니 구간은 홈 지도와 같은 방문 순서(v29.js visitOrder), 미키 만나기는 별도 활동 줄 */const sorted=typeof visitOrder==="function"?visitOrder(d,true):[...d.items].sort((a,b)=>getTime(a).localeCompare(getTime(b))),optional=sorted.filter(x=>typeof isOptionalShow==="function"?isOptionalShow(x):x.optional);
  return '<section class="plan-day" id="plan'+i+'" tabindex="-1" aria-labelledby="planH'+i+'"><h2 class="plan-h" id="planH'+i+'"><span>'+(i+1)+'일 차</span>12월 '+(26+i)+'일 '+d.dow+'요일</h2><p class="muted plan-sub">'+H(d.title)+'</p>'+sorted.filter(x=>!(typeof isOptionalShow==="function"?isOptionalShow(x):x.optional)).map(x=>timeRow(x)+(i===2&&typeof mickeyAfter==="function"&&mickeyAfter(x.id)?mickeyRowHTML():"")).join("")+(optional.length?'<details class="edit optional-shows"><summary>시간이 남으면 볼 '+(optional.some(x=>x.id==="familyrides")?"공연·놀이 ":"공연 ")+optional.length+'개</summary>'+optional.map(timeRow).join("")+'</details>':"")+'</section>'}).join("")+
 '<div class="btns">'+btn("precheck","","출발 전 확인할 것","btn subbtn")+'</div>';
}
const shortName={dinner1:"양꼬치 저녁",pearl:"동방명주",tower:"52층 서점",bund:"와이탄",garden:"과식원",boat:"나룻배",bridge:"방생교",gov:"임시정부 청사",zooland:"주토피아",shop:"난징동루",out:"호텔",flyhome:"푸동공항"};
/* 장소식당: 위쪽 ‘장소 / 식당’ 두 버튼. 두 목록의 검색어와 스크롤은 따로 기억해요. */
function renderGuideTab(){
 el("content").innerHTML='<h1 class="headline">장소식당</h1><div class="seg" role="group" aria-label="목록 고르기"><button data-act="scope" data-id="places" aria-pressed="'+(scope==="places")+'">장소</button><button data-act="scope" data-id="food" aria-pressed="'+(scope==="food")+'">식당</button></div><input id="query" class="search" type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="'+(scope==="food"?"식당·메뉴 이름 (예: 양꼬치, ㅍㅇㄷㅊ)":"장소 이름 (예: 방생, ㅂㅅㄱ, 豫园)")+'" aria-label="'+(scope==="food"?"여행 전체 식당 검색":"여행 전체 장소 검색")+'" value="'+H(guideQ[scope])+'"><div id="results"></div>';
 renderGuide();
}
let placeCardList=null,shopCardList=null;
const aliasSet=(...texts)=>{const set=new Set();for(const t of texts){if(!t)continue;set.add(searchNorm(t));String(t).split(/[·()（）/]/).forEach(p=>set.add(searchNorm(p)))}set.delete("");return [...set]};
function placeCards(){if(placeCardList)return placeCardList;const groups=new Map();
 days.forEach((d,di)=>d.items.forEach(x=>{if(!x.cn||!/[㐀-鿿]/.test(x.cn))return;let g=groups.get(x.cn);if(!g){g={cn:x.cn,items:[],days:new Set()};groups.set(x.cn,g)}g.items.push(x);g.days.add(di)}));
 return placeCardList=[...groups.values()].map(g=>{const isHotel=g.cn===hotel.cn,info=placeGroupInfo[g.cn],lead=(info&&byId[info[0]])||g.items[0];
  return {act:isHotel?"hotel":"stop",id:isHotel?"":lead.id,key:"place:"+g.cn,title:isHotel?hotel.name+" · 숙소":(info?info[1]:lead.name),region:isHotel?"난징동루":(stopRegion[lead.id]||""),cn:g.cn,dayText:[...g.days].sort().map(i=>days[i].date).join(" · "),
   aliases:aliasSet(isHotel?"호텔":"",isHotel?"숙소":"",isHotel?hotel.name:"",info&&info[1],g.cn,stopRegion[lead.id],...g.items.flatMap(x=>[x.name,shortName[x.id],placeMedia[x.id]&&placeMedia[x.id].title]))}})}
function shopCards(){if(shopCardList)return shopCardList;const shopDays={};
 days.forEach((d,di)=>d.items.forEach(x=>{const gid=x.id==="home1"?"bag":x.id;new Set([...(x.foods||[]),...((placeGuides[gid]&&placeGuides[gid].places)||[]),...extraPicks.filter(p=>p.stops.includes(x.id)).map(p=>p.id)]).forEach(k=>(shopDays[k]=shopDays[k]||new Set()).add(di))}));
 if(shopDays.cafe)shopDays.firstTea=new Set([...(shopDays.firstTea||[]),...shopDays.cafe]);
 return shopCardList=Object.keys(shopMeta).filter(id=>food[id]||nearbyPlaces[id]).map((id,order)=>{const f=food[id],np=nearbyPlaces[id];
  return {id,order,act:f?"food":"near",group:shopMeta[id][0],title:shopName(id),where:shopWhere(id),dayText:[...(shopDays[id]||[])].sort().map(i=>days[i].date).join(" · "),
   aliases:aliasSet(shopName(id),np&&np[0],f&&f[1],np&&np[2],shopMeta[id][0],shopMeta[id][1],...((typeof searchAliases!=="undefined"&&searchAliases[id])||[]),...((signatureDishes[id]||[]).map(d=>d[1])),...(f?f[3].map(d=>d[1]):[]))}})}
function renderGuide(){const q=searchNorm(guideQ[scope]),hit=c=>!q||c.aliases.some(a=>matchRank(a,q)>=0);let html;
 if(scope==="places"){const list=placeCards().filter(hit);
  html=list.length?'<p class="muted search-count" id="guideCount">여행지 '+list.length+'곳</p>'+list.map(c=>'<button class="listing place-card" data-act="'+c.act+'" data-id="'+H(c.id)+'" data-key="'+H(c.key)+'">'+placeIconHTML(c.act,c.id)+'<span class="name"><strong>'+(mode==="kid"&&c.act==="stop"&&hasKidStuff(c.id)?'<span class="kidstar" aria-label="아이용 자료 있음">★</span>':'')+H(c.title)+'</strong><span class="muted">'+H((c.region?c.region+" · ":"")+c.cn)+'</span></span><span class="count">'+H(c.dayText)+'</span>'+arrow+'</button>').join(""):"";
  html+=placeExtrasHTML(q);
 }else{const list=shopCards().filter(hit);
  /* 전체 식당 목록은 날짜·식사 기록과 상관없이 같은 순서로 보여줘요 */
  html=list.length?'<p class="muted search-count" id="guideCount">식당·카페 '+list.length+'곳 · 대표 음식별</p>'+shopGroupOrder.map(g=>{const rows=list.filter(c=>c.group===g);return rows.length?'<h2 class="section food-group" data-group="'+H(g)+'">'+H(g)+' <small>'+rows.length+'곳</small></h2>'+rows.map(c=>row(c.act,c.id,c.title,c.where,c.dayText?'<span class="count">'+H(c.dayText)+'</span>':"")).join(""):""}).join(""):"";
 }
 el("results").innerHTML=html||'<p class="empty">일치하는 곳이 없어요.</p>';guideExtras();
}
const voucherCount=k=>{const n=files.filter(f=>f.slot===k).length;return n?(k==="hotel"?"2실 · 원본 "+n+"개":n+"개"):"원본 미등록"};
const voucherRows=()=>Object.entries(vouchers).map(([k,v])=>row("voucher",k,v[0],v[1]+' · '+v[2],'<span class="count">'+voucherCount(k)+'</span>')).join("");
function renderWallet(){
 el("content").innerHTML='<span class="kicker">12.26 – 12.29 · 가족 여행</span><h1 class="headline">예약 바우처</h1><p class="muted">여행 일정에 연결할 PDF와 이미지를 이 기기에 보관해요.</p><div class="cue"><b>저장한 파일 '+files.length+'개</b><p>예약 메모와 첨부한 원본을 따로 확인할 수 있어요.</p></div>'+voucherRows()+'<div class="cue sample-cue"><b>예시 바우처로 연습하기</b><p>실제 예약이 아닌 연습용 PDF와 이미지를 ‘52층 서점 예약’ 칸에 저장해요. 비행기 모드에서 다시 열어 본 뒤 지워도 돼요.</p>'+btn("sampleVoucher","",files.some(f=>f.sample)?"예시 바우처 다시 넣기":"예시 바우처 저장하기","btn subbtn")+'</div>';
}
/* 설정: 이름과 사용 모드 · 일정 변경 내보내기 · 오프라인 저장 */
const changedTimes=()=>Object.entries(timeEdits).filter(([k,t])=>byId[k]&&t!==byId[k].time).map(([id,t])=>{const di=days.findIndex(d=>d.items.some(i=>i.id===id));return {id,date:"2026-12-"+(26+di),title:byId[id].name,original:byId[id].time,edited:t}});
function greetPreview(){return '홈 인사 예시: “'+greetingText(mode,day,names)+'”'}
function renderSettings(){
 const card=(m,name,desc)=>'<button class="home-card home-'+m+'" data-act="pick" data-id="'+m+'" aria-pressed="'+(mode===m)+'">'+homeArt[m]+'<span class="home-text"><b>'+name+'</b><span>'+desc+'</span></span></button>';
 const nameRow=(m,label)=>'<label class="set-label" for="name-'+m+'">'+label+' <small>선택</small></label><div class="name-row"><input id="name-'+m+'" class="search name-in" data-name="'+m+'" type="text" maxlength="12" autocomplete="off" autocapitalize="off" spellcheck="false" value="'+H(names[m])+'"><button class="lite" data-act="nameClear" data-id="'+m+'" aria-label="'+label+' 지우기">지우기</button></div>';
 const ch=changedTimes();
 el("content").innerHTML='<h1 class="headline">설정</h1>'+
 '<section class="set-sec" id="setMode" tabindex="-1" aria-labelledby="setModeH"><h2 id="setModeH">이름과 사용 모드</h2><div class="home-cards" role="group" aria-label="사용 모드">'+card("adult","어른용","길 찾기 · 주문")+card("kid","아이용","사진 · 색칠")+'</div>'+nameRow("adult","어른용에서 부를 이름")+nameRow("kid","아이용에서 부를 이름")+'<p class="greet-preview" id="greetPreview">'+H(greetPreview())+'</p><p class="muted">이름은 이 휴대폰에만 저장해요. 적지 않아도 바로 쓸 수 있어요.</p></section>'+
 '<section class="set-sec" id="setExport" tabindex="-1" aria-labelledby="setExportH"><h2 id="setExportH">일정 변경 내보내기</h2><p id="exportCount"><b>'+(ch.length?"이 휴대폰에서 시각을 바꾼 일정 "+ch.length+"개":"아직 바꾼 일정이 없어요")+'</b></p>'+(ch.length?'<ul class="export-list">'+ch.map(c=>'<li>'+H(c.date.slice(5).replace("-","."))+' '+H(c.title)+' <span>'+H(c.original)+' → '+H(c.edited)+'</span></li>').join("")+'</ul>':"")+'<div class="btns"><button class="btn" id="exportBtn" data-act="exportTimes" data-id=""'+(ch.length?"":" disabled")+'>바꾼 일정 파일로 저장</button></div><p class="muted">일정 ID·날짜·제목·원래 시각·바꾼 시각만 담아요. 이름·주문·바우처는 넣지 않아요. 내보낸 뒤에도 바꾼 시각은 이 휴대폰에 남아요.</p></section>'+
 notesSettingsHTML()+famSettingsHTML()+
 '<section class="set-sec" id="setOffline" tabindex="-1" aria-labelledby="setOfflineH"><h2 id="setOfflineH">오프라인 저장</h2><div id="setOfflineBox">'+offlinePanel()+'</div></section>'+
 '<div class="btns">'+btn("precheck","","출발 전 확인할 것","btn subbtn")+'</div>';
}
function exportTimes(){const changes=changedTimes();if(!changes.length){notify("아직 바꾼 일정이 없어요");return}
 const text=JSON.stringify({trip:"shanghai-family-2026-12-26",format:1,kind:"schedule-time-changes",changes},null,2);
 const a=document.createElement("a"),url=URL.createObjectURL(new Blob([text],{type:"application/json"}));a.href=url;a.download="shanghai-trip-schedule-changes.json";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);notify("바꾼 일정 "+changes.length+"개를 파일로 저장했어요")}
function address(x){if(!x.cn&&!x.addr)return "";const cn=x.cn&&(/[\u3400-\u9fff]/.test(x.cn)||(/[가-힣]/.test(x.cn)&&/인천/.test(x.addr||"")))?x.cn:"";/* 인천공항 매장은 한국어 이름도 복사해요 */if(!cn&&!x.addr)return "";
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
function backLabel(){return tab==="home"?(homeQuery?"검색 결과":mode==="kid"?"지도로":(day+1)+"일차 지도"):tab==="plan"?"일정":tab==="guide"?(scope==="food"?"식당 목록":"장소 목록"):tab==="wallet"?"바우처":"설정"}
function src(k){let s=sources[k];return s?'<p class="source"><a href="'+s[1]+'" target="_blank" rel="noopener">'+H(s[0])+'</a></p>':""}
function timeEditor(x){return '<details class="edit"><summary>일정 시간 수정</summary><label for="edtime">이 기기의 일정 시각</label><input id="edtime" type="time" value="'+H(getTime(x))+'"><div class="btns">'+btn("saveTime",x.id,"변경 저장")+btn("resetTime",x.id,"계획표 시각 복원","btn subbtn")+'</div></details>';}
let stack=[];
function curState(){const h=history.state;return h&&h.sh?h:{sh:1,idx:0,screen:"app",mode,day,tab,sheets:[],y:0}}
/* 이전 버전이 남긴 기록(첫 화면·날짜 지도)은 홈 지도로 읽어요 */
const normTab=st=>st.screen==="home"?"home":({route:"home"})[st.tab]||(navItems.some(n=>n[0]===st.tab)?st.tab:"home");
function saveScroll(){const st=curState();if(!st.sheets.length&&st.y!==window.scrollY){try{history.replaceState({...st,y:window.scrollY},"")}catch{}}}
function pushNav(patch,replace){const st=curState();const ns={...st,...patch,sh:1};if(replace){try{history.replaceState(ns,"")}catch{}}else{saveScroll();ns.idx=(st.idx||0)+1;try{history.pushState(ns,"")}catch{}}return ns}
/* 기록(state)에 적힌 화면을 그대로 그려요. 새 기록은 만들지 않아요. */
const focusQuery=f=>'[data-act="'+f[0]+'"][data-id="'+f[1]+'"]'+(f[3]?'[data-key="'+f[3]+'"]':"");
function applyState(st,restoreFocus){/* 장소/식당 선택과 두 검색어는 장소식당 화면의 기록에서만 되살려요(다른 탭에 다녀와도 마지막에 고른 목록이 열려요) */if(normTab(st)==="guide"){if(st.scope==="places"||st.scope==="food")scope=st.scope;if(st.gq&&typeof st.gq==="object"){guideQ.places=st.gq.places||"";guideQ.food=st.gq.food||""}}if("q" in st)homeQuery=st.q||"";day=st.day??day;tab=normTab(st);
 render();const top=st.sheets&&st.sheets.length?st.sheets[st.sheets.length-1]:null;
 if(top){stack=st.sheets.slice(0,-1);window.scrollTo(0,st.y||0);showSheet(top[0],top[1]);if(restoreFocus&&st.focus){/* 접힌 설명 안의 같은 버튼은 건너뛰고 화면에 보이는 버튼으로 돌아가요 */const t=[...document.querySelectorAll("#body "+focusQuery(st.focus))].find(b=>!b.closest("details:not([open])"));if(t)t.focus({preventScroll:true})}}
 else{const was=el("modal").open;closeModal();window.scrollTo(0,st.y||0);if(was&&restoreFocus&&st.focus){const q=focusQuery(st.focus);const t=(st.focus[2]&&document.querySelector(".route-map "+q))||document.querySelector("#content "+q);if(t)t.focus({preventScroll:true})}}}
function openSheet(type,id,push=true,trigger){const st=curState(),open=st.sheets.length>0;
 if(open&&!push){pushNav({sheets:[...st.sheets.slice(0,-1),[type,id]]},true)}
 else{const f=trigger?[trigger.dataset.act,trigger.dataset.id||"",trigger.dataset.map?1:0,trigger.dataset.key||""]:null;
  /* 상세를 여는 순간의 자리(스크롤·누른 버튼·검색어·장소 탭 상태)를 지금 기록에 남겨요. 중첩 상세도 단계마다 누른 버튼을 기억해요. */
  if(!open){try{history.replaceState({...st,y:window.scrollY,focus:f,q:homeQuery,scope,gq:{...guideQ}},"")}catch{}}else{try{history.replaceState({...st,focus:f},"")}catch{}}
  const base=curState();pushNav({sheets:[...base.sheets,[type,id]],y:open?base.y:window.scrollY,focus:null})}
 stack=curState().sheets.slice(0,-1);showSheet(type,id)}
function showSheet(type,id){famRelease();stopReading();stopKidAudio();const modal=el("modal");sheet=[type,id];let title="",html="";if(typeof disneyCopy==="function")disneyCopy();/* 12월 28일 문구를 채택 순서·당일 시각에 맞춰요 */
 if(type==="kid"){
 title="아이용 · "+(placeMedia[id]?.title||byId[id].name);html=kidSheet(id);
 }else if(type==="offline"){
 title="오프라인 준비";html=offlinePanel();
 }else if(v29SheetFor(type,id)){[title,html]=v29SheetFor(type,id);
 }else if(type==="famPhotos"){title="가족 책 사진";html=famViewer(id);
 }else if(type==="photos"){
 const [key,idx]=String(id).split(":");title="사진 "+photosOf(key).length+"장";html=photoViewer(key,Number(idx)||0);
 }else if(type==="wallet"){
 title="바우처";html='<h2>예약 바우처</h2>'+voucherRows();
 }else if(type==="shoplist"){
 title="쇼핑리스트";html=shopListHTML();
 }else if(type==="bigword"){
 title="직원에게 보여주기";html='<p>이것을 찾고 있어요</p><div class="chinese bigword" lang="zh-CN">'+H(id)+'</div><p class="muted">한자를 복사했어요. 지도나 번역 앱에 붙여 넣을 수 있어요.</p>'+speechControls('请问，'+id+'在哪儿？')+'<div class="btns">'+btn("copy",id,"다시 복사")+'</div>';
 }else if(type==="noteImport"){
 title="메모 가져오기";html=noteImportHTML();
 }else if(type==="art"){
 title="그림 보기";html=artHTML(id);
 }else if(type==="precheck"){
 title="출발 전 확인";html=precheckHTML();
 }else if(type==="kidinfo"){
 /* 아이용 식당·가게 카드: 음식 그림과 이름 → 실제 사진(있으면 넘겨 보기) → 한 문장 → 어른용 안내. 주문·기록·바우처는 여기서 바뀌지 않아요. */
 const [act,key]=String(id).split(":"),isHotel=act==="hotel";const name=isHotel?hotel.name:shopName(key);title="아이용 · "+name;
 const photos=isHotel?"":kidPhotosHTML(key),line=isHotel?"우리 가족이 잠자는 호텔이에요.":(kidShopLine[key]||(isShop(key)&&shopMeta[key][1]?"‘"+shopMeta[key][1].split(" · ")[0]+"’ 같은 음식을 파는 곳이에요.":""));
 html='<div class="kid"><div class="kid-shophead">'+(isHotel?'<img class="shop-ico" src="'+H(iconFiles.byKind.hotel)+'" alt="" width="48" height="48">':shopIconHTML(key))+'<h2 class="kid-title">'+H(name)+'</h2></div>'+photos+(line?'<p class="kid-lede">'+H(line)+'</p>':"")+(photos?"":'<p class="note" id="kidNoPhoto">사진은 아직 없어요. 주소와 메뉴는 어른용 안내에 있어요.</p>')+'<div class="btns">'+btn(act,key||"","어른용 안내 보기")+'</div></div>';
 }else if(type==="near"&&nearbyPlaces[id]){
 const [name,where,cn,addr,why,refs,order]=nearbyPlaces[id];title="장소 상세";
 html='<span class="kicker">'+H(where)+'</span><h2>'+H(name)+'</h2>'+address({cn,addr})+'<p>'+H(why)+'</p>'+diningPanel(id)+(order?btn('food',order,'메뉴와 주문 열기'):'')+(id==='firstTea'?btn('food','cafe','주변 찻집 함께 보기','btn subbtn'):'')+(refs?sourceLinks(guideSources(refs)):'');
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
 html='<span class="kicker">루자주이 · 13시 점심 계획</span><h2>정대광장 점심</h2><p>식당을 고르고 메뉴별 수량을 담아 주세요.</p>'+x.foods.map(k=>row("food",k,food[k][0],food[k][2])).join("");html=html.replace('</h2>','</h2>'+address(x));
 }
 const guideId=(type==="hotel"||id==="home1")?'bag':id;
 if(id==="dinner1"&&type==="stop")html=dinnerSheetHTML(x);
 else if(placeGuides[guideId]){
   if(id==="lunch1")html+=placeInfo(id,id);
   else{
     const prefix=type==='hotel'?'가족 숙소 · 난징동루':(typeof timeLabel==='function'?timeLabel(x):getTime(x))+' · '+(days.findIndex(d=>d.items.includes(x))+1)+'일 차';
     html='<span class="kicker">'+H(prefix)+'</span><h2>'+H(x.name)+'</h2>'+address(x);
     if(x.voucher)html+='<div class="btns">'+btn('voucher',x.voucher,'관련 바우처')+'</div>';
     if(['disney','zooland','familyrides'].includes(guideId))html+='<div class="btns">'+btn('rides3','allThree','키별 놀이기구 보기')+'</div>';
     if(['disney','familyrides','parade','tree'].includes(guideId))html+='<div class="btns">'+btn('friends3','','미키와 친구들 만나기','btn subbtn')+'</div>';
     if(type==='hotel'||['home1','home3','pack','prep3','bag'].includes(id))html+='<div class="btns">'+btn('delivery4','','호텔 배달 메뉴')+'</div>';
     if(id==='out')html+='<div class="btns">'+btn('copy','上海浦东国际机场1号航站楼出发层','공항 목적지 복사')+'</div>';
     if(id==='shop')html+=row('food','souvenir','간식 이름 크게 보기','蛋挞 · 大白兔奶糖');
     if(['nanjing','shop','tea'].includes(guideId))html+='<div class="btns">'+btn('food','chagee','유리의 자스민 밀크티','btn subbtn')+'</div>';
     if(guideId==='tower') html+='<p class="note">12월 19일 위챗 예약 확인 예정 · 가족 계획표 기준</p>';
     if(id==='home1'||type==='hotel')html+='<p class="note">'+H(hotel.note)+'</p>';
     if(id==='home1')html+='<p>아침에 맡긴 짐을 찾고 체크인해요.</p>';
     html+= (id==='depart'||id==='flightout'?flightPanel():id==='airport'||id==='flyhome'?returnFlightPanel():'')+placeInfo(guideId,type==='hotel'?null:id);/* 설명은 숙소 공통(bag)을 쓰더라도 ‘다음 일정’은 실제로 연 일정 기준이에요. 공통 호텔 주소에는 표시하지 않아요 */
     if(['riverlunch','bfc','hotpot','dinner3'].includes(id)&&!mealGroupOf(id))html+='<h3 class="section">메뉴와 수량</h3>'+mealBranches(x).filter(k=>lunchShops[k]).map(k=>row('food',k,food[k][0],food[k][2])).join('')+mealGuides(x).map(k=>row('food',k,foodGuides[k],food[k][2]+' · 지점 미정')).join('');
     if(id==='pearl') html+='<div class="btns">'+btn('copy','上海城市历史发展陈列馆','전시관 중국어명 복사','btn subbtn')+'</div>';
     if(id==='bund')html+='<div class="btns" id="toDinner">'+btn('stop','dinner1','오늘 저녁 식당 보기')+'</div>';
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
 html='<div class="shop-head"><div><span class="kicker">'+H(f[2])+'</span><h2>'+H(f[0])+'</h2></div>'+shopIconHTML(id,"shop-icon")+'</div>'+address({cn:f[1],addr:shop.address})+orderEditorV2(id)+shopPhrasesHTML(id)+'<details class="edit dining-fold"><summary>메뉴 설명과 출처</summary><p class="muted">기본 단위는 1인분 또는 한 접시(份)예요. 오늘 판매하는 메뉴와 가격은 매장에서 확인하세요.</p>'+diningPanel(id)+sourceLinks(shop.links,'지점 정보 출처')+'</details>'+orderBar(id);
 }else if(type==="food"){const f=food[id];title="식당 상세";html='<span class="kicker">'+H(f[2])+'</span><h2>'+H(f[0])+'</h2>'+address({cn:f[1],addr:nearbyPlaces[id]?.[3]})+diningPanel(id)+'<h3 class="section">메뉴 중국어</h3>'+(f[3].length?'<p class="note">'+(f[4]?"대표 메뉴 · 방문일 판매 여부는 매장에서 확인":"주문할 때 쓰는 표현 · 지점별 실제 메뉴 확인 전")+'</p>'+f[3].map(([cn,ko])=>'<div class="menuItem"><strong>'+H(cn)+'</strong><p>'+H(ko)+'</p>'+btn("order",cn,"큰 글씨로 보기","btn subbtn")+'</div>').join(""):'<p class="empty">이 식당의 메뉴는 아직 등록 전이에요.</p>')+src(f[4]);
 }else if(type==="order"){title="주문할 때 보여주기";html='<p>이 메뉴로 주세요</p><h2 style="font-size:clamp(36px,10vw,60px);margin:22px 0">请给我这个</h2><div class="chinese">'+H(id)+'</div>'+speechControls('请给我这个，'+id+'。');
 }else if(type==="maps"){title="계획표 동선 지도";html='<h2>'+days[day].date+' 동선 지도</h2><p class="muted">남편분 계획표에 들어 있는 지도를 누르면 확대돼요.</p>'+days[day].maps.map(i=>'<button style="width:100%;text-align:left;margin-top:15px" data-act="map" data-id="'+i+'"><b>'+H(mapNames[i])+'</b><img class="panelmap" src="'+maps[i]+'" alt="'+H(mapNames[i])+' 동선 지도"></button>').join("");
 }else if(type==="map"){title="동선 지도";html='<h2>'+H(mapNames[id])+'</h2><details class="map-detail"><summary>원본 크기로 확대</summary><div class="map-scroll"><img src="'+maps[id]+'" alt="'+H(mapNames[id])+' 확대 지도"></div></details><img class="map-fit" src="'+maps[id]+'" alt="'+H(mapNames[id])+' 전체 지도">';
 }else if(type==="voucher"&&id==="hotel"){title="호텔 바우처";html=hotelVoucherHTML();
 }else if(type==="voucher"){title="예약 상세";let v=vouchers[id],fs=files.filter(f=>f.slot===id);
 html='<span class="kicker">'+H(v[1])+'</span><h2>'+H(v[0])+'</h2><p>'+H(v[2])+'</p>'+(id==='flight'?flightPanel()+returnFlightPanel():'')+'<h3 class="section">저장한 원본</h3>'+(fs.length?fs.map(f=>row("viewfile",f.id,f.name,(f.sample?"예시 · ":"")+(f.type==="application/pdf"?"PDF 문서":"이미지"))).join(""):'<p class="empty">이 기기에 저장한 원본이 없어요.</p>')+btn("attach",id,"PDF·이미지 추가");
 }
 /* 어른용 상세: 복사 카드 바로 아래에 작은 대표 사진, 그다음 밴·유모차 메모, 식사 기록 */
 if(["stop","food","near","ride"].includes(type)){const key=type==="ride"?"maglev":id,before=k=>{const i=html.lastIndexOf('<details class="edit"><summary>일정 시간 수정');const b=html.indexOf('<div class="order-bar"');const at=b>=0?b:i;html=at>=0?html.slice(0,at)+k+html.slice(at):html+k};
  const strip=key==="maglev"?"":photoStrip(key)+(vanCards[id]&&type==="stop"?vanHTML(id):"");
  const extra=strip+v27AfterCopy(type,id);
  if(html.includes("<!--copy-end-->"))html=html.replace("<!--copy-end-->",extra);else if(extra)html=html.replace("</h2>","</h2>"+extra);
  if(type==="stop"||type==="ride")before(strollerHTML(key));
  if(type==="stop")before(stopReviewHTML(key));
  if((type==="stop"||type==="ride")&&["disney","familyrides","break3","zooland"].includes(key))before(sourceLinks(characterPages.filter(c=>safeUrl(c[1])),"공식 안내 · 캐릭터 만남"));
  if(type==="food"||type==="near"){if(ateKey!==id){ateKey=id;/* 날짜 지도·시간표의 일정에서 열면 그 여행일, 홈 검색이나 ‘장소식당 → 식당’에서 열면 날짜를 직접 골라요 */const first=curState().sheets[0];const fd=first&&first[0]==="stop"?days.findIndex(d=>d.items.some(i=>i.id===first[1])):-1;ateDay=fd>=0?fd:null}const a=reviewHTML(id)+ateHTML(id);if(a){const f=html.indexOf('<details class="edit dining-fold">');html=f>=0?html.slice(0,f)+a+html.slice(f):(()=>{before(a);return html})()}}}
 html=html.split("<!--copy-end-->").join("");
 /* 대표 음식 그림: 목록·검색·상세가 같은 지점이면 같은 그림을 써요 */
 if((type==="food"||type==="near")&&shopIconFiles[id]&&!html.includes('class="shop-icon'))html=shopIconHTML(id,"shop-icon shop-float")+html;
 /* 일정 상세: 이 일정에 연결된 추천을 '주변에서 더 고르기'로 열어요(시간 수정 칸 위). */
 if(type==="stop"&&picksForStop(id).length&&!stopCovered(id)){const ps=picksForStop(id),vd=days.findIndex(d=>d.items.some(i=>i.id===id)),fo=ateOrder(ps.filter(p=>p.scope==="food").map(p=>p.id),vd);let fi=0;
 const sec='<h3 class="section picks-head">주변에서 더 고르기</h3>'+ps.map(p=>{const o=p.scope==="food"?fo[fi++]:{id:p.id,why:""};return row(pickAct(o.id),o.id,nearbyPlaces[o.id][0],nearbyPlaces[o.id][1]+(o.why?" · "+o.why:""))}).join('');const k=html.lastIndexOf('<details class="edit"><summary>일정 시간 수정');html=k>=0?html.slice(0,k)+sec+html.slice(k):html+sec}
 /* 기존 장소 카드의 영상 메모와 재생 시각 링크 */
 if(["food","near","stop"].includes(type)&&Object.prototype.hasOwnProperty.call(videoNotes,id)){const [note,refs]=videoNotes[id];const sec='<section class="video-note"><h3>영상에서 보기</h3><p>'+H(note)+'</p>'+sourceLinks(guideSources(refs),'영상과 장소 정보')+'</section>';const k=html.lastIndexOf('<details class="edit"><summary>일정 시간 수정');html=k>=0?html.slice(0,k)+sec+html.slice(k):html+sec}
 html=v27Sheet(type,id,html);html=v28Sheet(type,id,html);html=v29Sheet(type,id,html);
 document.querySelector("#modal .sheethead").innerHTML=(stack.length?btn("back","","‹ 뒤로","sheet-back"):btn("close","","‹ "+backLabel(),"sheet-back"))+'<b id="sheetLabel"><span id="sheetTitle">'+H(title)+'</span></b>'+(stack.length?'<button class="sheet-x" data-act="close" aria-label="모두 닫기">닫기</button>':"");
 el("body").innerHTML=html;modal.classList.toggle("kidmode",type==="kid"||type==="kidinfo");if(!modal.open)modal.showModal();modal.scrollTop=0;
 if(type==="kid"||type==="kidinfo"){initKid(kidKey!==id);kidKey=id;const ph=el("kidPhotos");if(ph){if(kidPhoto>0)ph.scrollLeft=ph.clientWidth*kidPhoto;kidShowPhoto(kidPhoto)}}
 if(type==="famPhotos")initPhotoViewer(Number(String(id).split("#")[1])||0);
 if(type==="photos")initPhotoViewer(Number(String(id).split(":")[1])||0);
 if((type==="ride"||type==="stop"&&id==="maglev")&&photosOf("maglev").length){const steps=el("body").querySelectorAll(".ride-step"),ids=photosOf("maglev");rideStepPhotos.forEach(r=>{const ph=ids.indexOf(r.photo),li=el("body").querySelector('.ride-step[data-step="'+r.step+'"]');if(li&&ph>=0)li.querySelector("p").insertAdjacentHTML("afterend",'<div class="ride-photo" data-ride-photo="'+r.photo+'">'+photoThumb("maglev",ph)+'<p class="ride-look"><b>눈으로 찾을 것</b> '+H(r.look)+'</p></div>')})}
 if(type==="ride"||type==="stop"&&id==="maglev")rideExtras();
}
let fileUrl=null;
function fileViewer(f){if(fileUrl)URL.revokeObjectURL(fileUrl);fileUrl=URL.createObjectURL(f.blob);const pdf=f.type==="application/pdf";
 const seg=(act,cur,opts)=>'<div class="seg assign-seg" role="group">'+opts.map(([k,n])=>'<button data-act="'+act+'" data-id="'+k+'" aria-pressed="'+(cur===k)+'">'+n+'</button>').join("")+'</div>';
 const assign=f.slot==="hotel"?'<section class="assign" id="hotelAssign"><h3 class="section">이 원본의 객실과 언어</h3>'+seg("setRoom",f.room||"",Object.entries(hotelRooms).map(([k,v])=>[k,v[0]]))+seg("setLang",f.lang||"",Object.entries(langName))+'<p class="muted">'+(hotelRooms[f.room]?H(hotelRooms[f.room][1]):"객실을 고르면 호텔 바우처의 객실 카드에서 바로 열 수 있어요.")+'</p></section>':"";
 return '<span class="kicker">'+(f.sample?"예시 · 연습용":f.slot==="hotel"&&hotelRooms[f.room]?hotelRooms[f.room][0]+" · "+(langName[f.lang]||"언어 미지정")+" 원본":"이 기기에 저장한 원본")+'</span><h2 style="overflow-wrap:anywhere">'+H(f.name)+'</h2><p class="muted">'+(pdf?"PDF 문서":"이미지")+' · '+Math.max(1,Math.round(f.blob.size/1024))+'KB</p>'+(pdf?'<div class="btns"><a class="btn" id="fileOpen" href="'+fileUrl+'" target="_blank" rel="noopener">PDF 열기</a><a class="btn subbtn" href="'+fileUrl+'" download="'+H(f.name)+'">파일로 내려받기</a></div><p class="muted">PDF는 휴대폰의 PDF 보기 앱이나 새 탭에서 열려요.</p>':'<details class="map-detail"><summary>원본 크기로 확대</summary><div class="map-scroll"><img src="'+fileUrl+'" alt="'+H(f.name)+' 확대"></div></details><img class="map-fit" id="fileImage" src="'+fileUrl+'" alt="'+H(f.name)+'">')+assign+'<div class="btns">'+btn("delfile",f.id,"이 파일 지우기","btn subbtn")+'</div>';}
/* 호텔 바우처: 객실 2실 카드. 원본 파일 수(최대 4개)와 객실 수는 따로 세요. */
function hotelVoucherHTML(){const fs=files.filter(f=>f.slot==="hotel"),loose=fs.filter(f=>!hotelRooms[f.room]),v=vouchers.hotel;
 const roomCard=r=>{const [no,kind]=hotelRooms[r],all=fs.filter(f=>f.room===r),ko=all.filter(f=>f.lang==="ko"),zh=all.filter(f=>f.lang==="zh");
  const zhBtn=zh.length?'<button class="btn" data-act="viewfile" data-id="'+H(zh[0].id)+'" data-key="zh'+r+'">중국어로 보여주기</button>':'<button class="btn subbtn" data-key="zh'+r+'" disabled>중국어 원본 미등록</button>';
  const koBtn=ko.length?'<button class="btn'+(zh.length?" subbtn":"")+'" data-act="viewfile" data-id="'+H(ko[0].id)+'" data-key="ko'+r+'">한국어로 보기</button>':'<button class="btn subbtn" data-key="ko'+r+'" disabled>한국어 원본 미등록</button>';
  return '<section class="room-card" data-room="'+r+'" aria-label="'+no+'"><div class="room-head"><img class="shop-ico" src="'+H(iconFiles.byKind.hotel)+'" alt="" width="48" height="48"><div><b>'+no+'</b><span>'+H(kind)+'</span></div></div><p class="room-state">'+(all.length?"원본 "+all.length+"개 · 한국어 "+ko.length+" · 중국어 "+zh.length:"원본 미등록")+'</p><div class="btns room-btns">'+(zh.length?zhBtn+koBtn:koBtn+zhBtn)+'</div>'+(all.length>1?'<details class="edit room-all"><summary>원본 '+all.length+'개 보기</summary>'+all.map(f=>row("viewfile",f.id,f.name,(langName[f.lang]||"언어 미지정")+" · "+(f.type==="application/pdf"?"PDF 문서":"이미지"))).join("")+'</details>':"")+'</section>'};
 const res=hotelImport?'<div class="import-result" id="hotelImportResult" role="status"><b>방금 가져온 결과</b><ul>'+hotelImport.map(([n,st,msg])=>'<li data-state="'+st+'"><span>'+H(n)+'</span><em>'+(st==="ok"?"저장 완료":st==="dup"?"이미 있음":"실패")+' · '+H(msg)+'</em></li>').join("")+'</ul></div>':"";
 return '<span class="kicker">'+H(v[1])+' · 객실 2실</span><h2>'+H(v[0])+'</h2><div class="cue stay"><b>'+H(hotelStay.name)+'</b><p>'+H(hotelStay.checkin)+'<br>'+H(hotelStay.checkout)+'<br>'+H(hotelStay.nights)+'</p><p>첫날 짐 맡기기는 '+H(getTime(byId.bag))+'(일정 기준)이고, 객실에 들어가는 체크인은 14:00부터예요.</p></div><p class="note" id="hotelCap">'+H(hotelStay.cap)+'</p>'+
 '<p class="room-total" id="hotelTotal">객실 2실 · 이 휴대폰에 저장한 원본 <b>'+fs.length+'개</b></p>'+roomCard("A")+roomCard("B")+
 (loose.length?'<h3 class="section">객실을 정하지 않은 원본 '+loose.length+'개</h3><p class="muted">파일을 열어 객실과 언어를 정해 주세요.</p>'+loose.map(f=>row("viewfile",f.id,f.name,f.type==="application/pdf"?"PDF 문서":"이미지")).join(""):"")+
 '<h3 class="section">가족 휴대폰에 넣기</h3><p class="muted">가족에게 따로 받은 호텔 바우처 PDF 4개를 한 번에 골라 주세요. 원본은 이 휴대폰에만 저장되고 앱 묶음이나 인터넷에는 올라가지 않아요.</p><div class="btns">'+btn("hotelImport","","호텔 바우처 가져오기")+'</div>'+res+'<div class="btns">'+btn('hotel','','호텔 주소 보기','btn subbtn')+'</div>'}
async function sha256Hex(blob){try{const d=await crypto.subtle.digest("SHA-256",await blob.arrayBuffer());return [...new Uint8Array(d)].map(b=>b.toString(16).padStart(2,"0")).join("")}catch{return ""}}
/* 여러 파일을 한 번에 저장해요. 같은 내용은 한 번만 저장하고, 이름이 같아도 내용이 다르면 덮어쓰지 않고 따로 둬요. */
async function importHotelFiles(list){const out=[];await readFiles();
 for(const f of list){const type=f.type||(/\.pdf$/i.test(f.name)?"application/pdf":"");
  if(!["application/pdf","image/jpeg","image/png","image/webp"].includes(type)){out.push([f.name,"fail","PDF나 이미지 파일이 아니에요"]);continue}
  try{const hash=await sha256Hex(f);let dup=null;
   for(const x of files.filter(x=>x.slot==="hotel")){const h=x.hash||await sha256Hex(x.blob);if(hash?h===hash:(x.name===f.name&&x.blob.size===f.size)){dup=x;break}}
   if(dup){out.push([f.name,"dup",dup.name===f.name?"전에 저장한 파일이에요":"같은 내용이 ‘"+dup.name+"’로 저장돼 있어요"]);continue}
   const m=hotelFileMap[hotelFileKey(f.name)]||[];
   const item={id:"hotel-"+Date.now()+"-"+Math.random().toString(36).slice(2),slot:"hotel",name:f.name,type,blob:new Blob([await f.arrayBuffer()],{type}),hash,room:m[0]||"",lang:m[1]||""};
   await dbWrite(st=>st.add(item));await readFiles();
   out.push([f.name,"ok",m[0]?hotelRooms[m[0]][0]+" · "+langName[m[1]]+" 원본":"객실과 언어를 정해 주세요"])
  }catch{out.push([f.name,"fail","저장하지 못했어요. 다시 가져와 주세요"])}}
 hotelImport=out;render();if(sheet&&sheet[0]==="voucher"&&sheet[1]==="hotel")showSheet("voucher","hotel");
 const ok=out.filter(o=>o[1]==="ok").length,bad=out.filter(o=>o[1]==="fail").length;notify(bad?"저장 "+ok+"개 · 실패 "+bad+"개. 아래 결과를 확인해 주세요":ok?"호텔 바우처 "+ok+"개를 이 휴대폰에 저장했어요":"새로 저장한 파일이 없어요")}
function setFileMeta(key,val){const f=sheet&&sheet[0]==="viewfile"&&files.find(x=>x.id===sheet[1]);if(!f||f.slot!=="hotel")return;const next={...f,[key]:f[key]===val?"":val};dbWrite(st=>st.put(next)).then(readFiles).then(()=>{render();showSheet("viewfile",f.id);notify("객실·언어를 저장했어요")}).catch(()=>notify("저장하지 못했어요"))}
let kidKey=null,ateKey=null;
function closeModal(){famRelease();stopReading();stopKidAudio();if(el("modal").open)el("modal").close();stack=[];sheet=null;kidKey=null;ateKey=null}
function dismiss(){const n=curState().sheets.length;if(n>0)history.go(-n);else{noteGuard();closeModal()}}
function sheetBack(){if(curState().sheets.length>0)history.back();else{noteGuard();closeModal()}}
window.addEventListener("popstate",e=>{const st=e.state&&e.state.sh?e.state:{sh:1,idx:0,screen:"home",mode,day,tab:"route",sheets:[],y:0};/* 작성 중인 메모는 어떤 뒤로 가기에서도 지우지 않아요(초안으로 남겨요) */noteGuard(st);applyState(st,true)});
let scrollTimer=0;window.addEventListener("scroll",()=>{clearTimeout(scrollTimer);scrollTimer=setTimeout(saveScroll,120)},{passive:true});
window.addEventListener("pagehide",saveScroll);
/* 가운데 집: 어느 탭에서든 한 번 누르면 보던 날짜의 지도로 돌아와요. 여러 번 눌러도 방문 기록이 쌓이지 않아요. */
function goTab(t,anchor){if(el("modal").open)return;
 if(t===tab){if(anchor){const a=el(anchor);if(a){a.scrollIntoView({block:"start"});a.focus({preventScroll:true})}}else if(t==="home")window.scrollTo(0,0);return}
 if(tab==="guide")guideY[scope]=window.scrollY;
 const st=curState();
 if(t==="home"){if(st.idx>0){history.go(-st.idx);return}tab="home";pushNav({tab:"home",screen:"app",sheets:[],y:0,focus:null},true);render();window.scrollTo(0,0);return}
 const fromHome=tab==="home";if(fromHome)saveQuery();tab=t;pendingAnchor=anchor||null;
 pushNav({tab:t,screen:"app",day,y:0,focus:null,sheets:[]},!fromHome);render();if(!anchor)window.scrollTo(0,t==="guide"?guideY[scope]:0)}
function setScope(s){if(s===scope)return;guideY[scope]=window.scrollY;scope=s;try{history.replaceState({...curState(),scope,gq:{...guideQ}},"")}catch{}render();window.scrollTo(0,guideY[scope]);const b=document.querySelector('.seg [data-act="scope"][data-id="'+s+'"]');if(b)b.focus({preventScroll:true})}
function dbWrite(fn){return dbPromise.then(db=>new Promise((res,rej)=>{const tr=db.transaction("vouchers","readwrite");tr.oncomplete=res;tr.onerror=()=>rej(tr.error);tr.onabort=()=>rej(tr.error);fn(tr.objectStore("vouchers"))}))}
async function addSampleVouchers(){try{const defs=[["media/sample/sample-voucher.pdf","예시 바우처(연습용).pdf","application/pdf"],["media/sample/sample-voucher.png","예시 바우처(연습용).png","image/png"]];const items=[];for(const [url,name,type] of defs){const r=await fetch(url);if(!r.ok)throw new Error(url);const b=await r.blob();items.push({id:"sample-"+type.split("/")[1],slot:"book",name,type,sample:true,blob:new Blob([b],{type})})}await dbWrite(st=>items.forEach(i=>st.put(i)));await readFiles();render();notify("예시 바우처 2개를 이 기기에 저장했어요")}catch{notify("예시 파일을 불러오지 못했어요")}}
const dbPromise=new Promise((resolve,reject)=>{try{const req=indexedDB.open("ShanghaiTripLayout_v1",1);req.onupgradeneeded=()=>req.result.createObjectStore("vouchers",{keyPath:"id"});req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)}catch(e){reject(e)}});dbPromise.catch(()=>{});
async function readFiles(){try{const db=await dbPromise;files=await new Promise((res,rej)=>{let r=db.transaction("vouchers").objectStore("vouchers").getAll();r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}catch{files=[]}}
async function copy(t,what){let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch{const n=document.createElement("textarea");n.value=t;n.style.cssText="position:fixed;top:0;opacity:0";(el("modal").open?el("body"):document.body).append(n);n.select();try{ok=document.execCommand("copy")}catch{}n.remove()}notify(ok?(what?what+" 복사했어요":"복사했어요"):"복사 권한이 없어요. 보이는 한자를 길게 눌러 복사하세요")}
const modal=el("modal");modal.addEventListener("cancel",e=>{e.preventDefault();dismiss()});modal.addEventListener("close",()=>{if(!modal.open){stopReading();stopKidAudio();sheet=null;stack=[]}});modal.setAttribute("aria-labelledby","sheetTitle");modal.addEventListener("click",e=>{if(e.target===modal){const b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dismiss()}});
el("noteFile").addEventListener("change",async e=>{const f=e.target.files[0];e.target.value="";if(!f)return;let text="";try{text=await f.text()}catch{}noteImportState=noteImportRead(text);openSheet("noteImport","")});
document.addEventListener("change",e=>{if(e.target.dataset&&e.target.dataset.bought!==undefined){const b=boughtMap();if(e.target.checked)b[e.target.dataset.bought]=1;else delete b[e.target.dataset.bought];try{localStorage.setItem("shTripBought",JSON.stringify(b))}catch{notify("저장하지 못했어요");e.target.checked=!e.target.checked}return}
 if(e.target.dataset&&e.target.dataset.ate!==undefined){ateToggle(e.target);const y=el("modal").scrollTop;ateRefresh();el("modal").scrollTop=y}});
document.addEventListener("input",e=>{if(e.target.id==="query"){guideQ[scope]=e.target.value;renderGuide()}else if(e.target.id==="placeQuery"){homeQuery=e.target.value;renderSearch();saveQuery()}
 else if(e.target.dataset&&e.target.dataset.name){names[e.target.dataset.name]=e.target.value.slice(0,12);saveNames(names);const p=el("greetPreview");if(p)p.textContent=greetPreview()}});
document.addEventListener("click",e=>{const trigger=e.target.closest("[data-act]");if(!trigger)return;const a=trigger.dataset.act,id=trigger.dataset.id;
 if(trigger.disabled)return;
 if(noteAct(a,id))return;
 if(v28Act(a,id,trigger))return;
 if(v29Act(a,id,trigger))return;
 if(a==="bigCopy"){copy(id,"한자를");openSheet("bigword",id,true,trigger);return}
 if(a==="planDay"){const s=el("plan"+id);if(s){s.scrollIntoView({block:"start"});s.focus({preventScroll:true})}}else if(a==="tab")goTab(id);else if(a==="day"){day=Number(id);try{localStorage.setItem("shTripDay",String(day))}catch{}const y=window.scrollY;pushNav({day,focus:null},true);render();window.scrollTo(0,y);const b=document.querySelector('#dates [data-id="'+day+'"]');if(b)b.focus({preventScroll:true})}
 else if(a==="pick")pickMode(id);else if(a==="setMode")goTab("settings","setMode");else if(a==="setOffline")goTab("settings","setOffline")
 else if(a==="exportTimes")exportTimes();else if(a==="nameClear"){names[id]="";saveNames(names);const i=el("name-"+id);if(i){i.value="";i.focus()}const p=el("greetPreview");if(p)p.textContent=greetPreview()}
 else if(a==="hotelImport")el("hotelFiles").click();else if(a==="setRoom")setFileMeta("room",id);else if(a==="setLang")setFileMeta("lang",id)
 else if(a==="kidPlayMode")kidSetPlay(id)
 else if(a==="searchClear"){homeQuery="";const i=el("placeQuery");if(i){i.value="";i.focus()}renderSearch();saveQuery()}
 else if(a==="copyName")copy(id,"장소명을");else if(a==="copyAddr")copy(id,"주소를")
 else if(a==="stop"&&mode==="kid"&&!el("modal").open){saveQuery();openSheet("kid",id,true,trigger)}
 else if(a==="adult")openSheet("stop",id)
 else if(a==="kidFill")kidFillRegion(Number(id))
 else if(a==="kidPhoto")kidGoPhoto(Number(id));else if(a==="kidPlay")kidPlay(false);else if(a==="kidReplay")kidPlay(true)
 else if(a==="kidColor")kidPickColor(id);else if(a==="kidLang")kidSetLang(id)
 else if(a==="photoGo")photoGo(Number(id));else if(a==="vanSave")vanSave(id)
 else if(a==="ateDay"){ateDay=Number(id);ateRefresh()}
 else if(a==="kidResetColoring"){const c=el("kidColoring");if(c)delete kidFilledBy[c.dataset.board||""];drawColoring()}else if(a==="kidResetTrace")kidResetTrace()
 else if(a==="offlineGet")retryOffline();else if(a==="offlineCheck")verifyOffline().then(ok=>notify(ok?"오프라인 준비 완료를 확인했어요":"저장되지 않았거나 손상된 자료가 있어요"));else if(a==="reload")location.reload()
 else if(a==="sampleVoucher")addSampleVouchers()
 else if(a==="delfile"){if(confirm("이 기기에서 이 파일을 지울까요?"))dbWrite(st=>st.delete(id)).then(readFiles).then(()=>{hotelImport=null;render();sheetBack();notify("파일을 지웠어요")}).catch(()=>notify("지우지 못했어요"))}else if(a==="scope")setScope(id);else if(a==="close")dismiss();else if(a==="back")sheetBack();else if(a==="copy")copy(id);
 else if(a==="rideFilter"){openSheet("rides3",id,false);el("body").querySelector('[aria-pressed="true"]')?.focus({preventScroll:true})}
 else if(a==="saveTime"||a==="resetTime"){const t=el("edtime").value;if(a==="saveTime"&&!t){notify("시각을 선택하세요");return}if(a==="resetTime")delete timeEdits[id];else timeEdits[id]=t;let saved=true;try{localStorage.setItem("shTripTimes",JSON.stringify(timeEdits))}catch{saved=false}render();openSheet("stop",id,false);notify(saved?"일정을 반영했어요":"이 세션에만 반영했어요")}
 else if(a==="attach"){activeUpload=id;el("file").click()}
 else if(mode==="kid"&&!el("modal").open&&["food","near","hotel"].includes(a)){saveQuery();openSheet("kidinfo",a+":"+id,true,trigger)}
 else{saveQuery();openSheet(a,id,true,trigger)}});
el("file").addEventListener("change",async e=>{const f=e.target.files[0],slot=activeUpload;e.target.value="";if(!f||!slot)return;
 if(!["application/pdf","image/jpeg","image/png","image/webp"].includes(f.type)){notify("PDF, JPG, PNG, WebP 파일을 선택하세요");return}
 try{const db=await dbPromise;let item={id:Date.now()+"-"+Math.random().toString(36).slice(2),slot,name:f.name,type:f.type,blob:f};await new Promise((res,rej)=>{const tr=db.transaction("vouchers","readwrite");tr.oncomplete=res;tr.onerror=()=>rej(tr.error);tr.onabort=()=>rej(tr.error);tr.objectStore("vouchers").add(item)});await readFiles();render();if(sheet?.[0]==="voucher"&&sheet[1]===slot)openSheet("voucher",slot,false);notify("이 기기에 저장했어요")}catch{notify("저장하지 못했어요. 브라우저 저장공간을 확인하세요")}});
el("hotelFiles").addEventListener("change",e=>{const list=[...e.target.files];e.target.value="";if(list.length)importHotelFiles(list)});
try{const obj=JSON.parse(localStorage.getItem("shTripTimes")||"{}");for(const [k,v] of Object.entries(obj))if(byId[k]&&/^([01]\d|2[0-3]):[0-5]\d$/.test(v))timeEdits[k]=v;}catch{}
/* 첫 화면 날짜: 여행 중이면 그날, 여행 전이면 1일차, 여행 뒤면 4일차. 같은 탐색 중에는 고른 날짜를 따라가요. */
const shDate=shanghaiToday();
const active=days.findIndex(d=>"2026-"+d.date.replace(".","-")===shDate);
day=active>=0?active:shDate<"2026-12-26"?0:days.length-1;
try{history.scrollRestoration="manual"}catch{}
/* 새로 실행하면 바로 홈 지도가 열려요. 새로고침·뒤로·앞으로는 기록에 적힌 화면을 복원해요. */
if(history.state&&history.state.sh){applyState(history.state,false)}else{tab="home";try{history.replaceState({sh:1,idx:0,screen:"app",mode,day,tab:"home",sheets:[],y:0},"")}catch{}render()}
readFiles().then(()=>{if(tab==="wallet"&&!el("modal").open)render();else if(sheet&&(sheet[0]==="voucher"||sheet[0]==="viewfile"||sheet[0]==="wallet"))showSheet(sheet[0],sheet[1])});
startOffline();
