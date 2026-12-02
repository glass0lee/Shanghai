const hotel={name:"메트로폴로 진장 호텔",cn:"锦江都城经典上海南京饭店",addr:"上海市黄浦区山西南路200号",desc:"난징동루에 묵는 3박 숙소예요. 첫날은 짐을 먼저 맡기고 저녁에 체크인하는 계획이에요.",note:"객실 2개 · 조식 불포함 · 12월 29일 정오 전 체크아웃",voucher:"hotel"};
const sources={
 crabbranch:["씨트립 · 게요리", "https://gs.ctrip.com/html5/you/foods/fooddetail/2/16005823.html"],
 dongbranch:["지점 메뉴 · 꿔바로우", "https://www.xootour.com/zh-CN/china/shanghai/food/shanghai-dongbei-renjia-21126"],
 kpg:["대한민국 외교부 · 상하이 청사 사용 기간","https://www.mofa.go.kr/www/brd/m_29514/view.do?seq=12"],
 pearl:["상하이시 관광 안내","https://english.shanghai.gov.cn/en-ScenicSpots/20231205/19a5f5184eca45728fd57a4d4c8efc61.html"],
 canal:["상하이시 주가각 안내","https://english.shanghai.gov.cn/en-ScenicSpots/20261119/62cefa233b124fc9993905897b6f89b4.html"],
 bund:["상하이시 황푸강 안내","https://english.shanghai.gov.cn/en-CityTour/20250527/0ed4212054564179be6a914ba23c32b1.html"],
 road:["상하이시 난징루 안내","https://english.shanghai.gov.cn/en-ScenicSpots/20231226/45172d56a204477195888159d4698ac8.html"],
 yang:["양스덤플링 브랜드 메뉴","https://xysjg.com/"]};
function stop(id,time,name,cn,desc,more={}){return {id,time,name,cn,desc,...more}}
const days=[
{date:"12.26",dow:"토",title:"푸동에서 와이탄까지",sub:"도착 · 루자주이 · 난징동루",cue:"52층 서점 예약",brief:"12월 19일 위챗 예약 예정 · 계획표 기준",maps:[0],pins:[["pearl",74,43],["tower",92,29],["bund",24,50]],items:[
stop("depart","05:00","집 출발 · 인천공항","인천국제공항 제2여객터미널","06:00 공항 도착 후 와이파이도시락 수령, 아침 식사."),
stop("flightout","08:25","상하이행 KE881","上海浦东国际机场1号航站楼","인천 T2 08:25 출발 · 상하이 푸동 T1 09:45 도착. 항공 시각은 각 공항의 현지 시각이에요.",{voucher:"flight"}),
stop("maglev","10:00","자기부상열차 · 호텔 가는 길","龙阳路","입국과 수하물 수령 후 출발해요. 푸동공항에서 롱양루까지 자기부상열차를 타고, 난징동루까지 지하철 2호선으로 이동해요.",{flag:"발권 · 환승 · 호텔 입구"}),
stop("bag","11:40","호텔에 짐 맡기기",hotel.cn,"푸동공항에서 마그레브와 지하철 2호선을 이용하는 계획이에요. 밤에 돌아와 체크인해요.",{addr:hotel.addr,voucher:"hotel"}),
stop("lunch1","12:00","루자주이 · 정대광장","正大广场","루자주이로 이동해 13시경 점심. 페이다추와 점도덕 중 골라요.",{addr:"上海市浦东新区陆家嘴西路168号",foods:["fei","dim"]}),
stop("pearl","14:00","동방명주","东方明珠广播电视塔","황푸강 기슭에 있는 468m 높이의 방송탑이에요. 원형 육교에서 탑을 보고, 아래의 상하이 도시 역사발전진열관을 둘러보는 계획이에요.",{addr:"上海市浦东新区世纪大道1号",source:"pearl",foods:["fei","dim"]}),
stop("tower","15:00","상하이타워 · 52층 서점","朵云书院旗舰店","전망을 즐기며 실내에서 쉬는 일정이에요. 계획표에는 12월 19일 위챗으로 예약하는 것으로 적혀 있어요.",{addr:"上海市浦东新区陆家嘴环路479号上海中心大厦52楼",voucher:"book",flag:"예약 예정"}),
stop("tunnel","17:00","와이탄 관광터널","外滩观光隧道(浦东入口)","푸동 쪽 입구에서 강 밑 객차를 타고 와이탄으로 이동해요.",{addr:"上海市浦东新区滨江大道2789号"}),
stop("bund","18:00","와이탄 야경","外滩","황푸강 한쪽에는 역사적인 석조 건물이, 건너편에는 푸둥의 고층 건물이 늘어서요. 강변을 걷고 인근에서 저녁을 먹는 계획이에요.",{foods:["yang","crab","dongbei"],source:"bund"}),
stop("dinner1","19:00","와이탄 저녁 식사","","양스덤플링·해가대원·동북인가가 후보예요. 지점은 당일 동선에 맞춰 선택해요.",{foods:["yang","crab","dongbei"],flag:"식당 후보"}),
stop("nanjing","20:00","난징동루 보행가","南京路步行街","전통 백화점과 오랜 간식 가게가 있는 쇼핑 거리예요. 미니 트램과 야간 쇼핑 후 숙소로 돌아가는 계획이에요.",{source:"road"}),
stop("home1","22:00","호텔 복귀",hotel.cn,hotel.note,{addr:hotel.addr,voucher:"hotel"})]},
{date:"12.27",dow:"일",title:"물길 따라 주가각",sub:"수향마을 · 예원 야경 · BFC몰",cue:"주가각에서 예원으로",brief:"15:30~16:00 차량 이동 · 출발 시각 조율",maps:[1,2],pins:[["garden",18,38],["boat",50,72],["bridge",66,43]],items:[
stop("breakfast2","08:00","호텔 조식 · 로비 집합",hotel.cn,"조식은 현장 추가 계획이에요.",{addr:hotel.addr}),
stop("gozhou","09:00","주가각 북쪽으로 출발","朱家角课植园","차량 두 대 또는 전용밴으로 과식원 쪽에 내려요."),
stop("garden","10:00","과식원 · 정원 산책","课植园","정원과 옛 공부방을 둘러봐요.",{addr:"上海市青浦区朱家角镇西井街111号"}),
stop("boat","11:00","과식원 선착장 · 나룻배","朱家角课植园码头","A코스 편도 두 척으로 북대가까지 가요.",{flag:"2척 · 매표 문장"}),
stop("bridge","12:00","방생교 · 북대가 옛거리","朱家角放生桥","물가에서 아치를 보고 옛 거리에서 간식을 맛봐요.",{foods:["snack","weishui"]}),
stop("riverlunch","13:00","주가각 강변 점심","","방생교 근처에서 식당을 골라요.",{foods:["weishui","river"],flag:"식당 후보"}),
stop("tea","14:00","강변 찻집 · 수변 산책","江南第一茶楼","북대가에서 쉬고 차량 탑승 지점을 정해요.",{addr:"上海市青浦区朱家角镇北大街208号",foods:["cafe"]}),
stop("van2","15:30","차량 합류 · 예원으로 이동","豫园商城","차 안에서 아이들 낮잠을 계획해요.",{flag:"픽업 시각 조율"}),
stop("yuyuan","17:00","예원 상가 · 구곡교","豫园九曲桥","구곡교에서 호심정과 물에 비친 지붕을 봐요."),
stop("bfc","18:00","BFC몰 · 라오지탕 저녁","老吉堂(外滩金融中心店)","남구 4층에서 상하이식 저녁을 먹어요.",{addr:"上海市黄浦区中山东二路600号BFC外滩金融中心南区4楼",foods:["laoji"]}),
stop("bfcview","19:00","BFC몰 · 루프탑과 야경","上海复星艺术中心","루프탑 개방을 확인하고 금빛 외벽을 구경해요.",{addr:"上海市黄浦区中山东二路600号"}),
stop("home2","20:00","난징동루로 이동",hotel.cn,"산책은 선택하고 21시 숙소 복귀가 목표예요.",{addr:hotel.addr}),
stop("rest2","21:00","호텔 복귀 · 휴식",hotel.cn,"다음 날 일정을 위해 쉬어요.",{addr:hotel.addr})]},
{date:"12.28",dow:"월",title:"신천지에서 주토피아로",sub:"임시정부 청사 · 티엔즈팡 · 주토피아 핫 퍼슈트",cue:"13:00 디즈니행 · 21:00 귀가 밴",brief:"일월광중심에서 출발해요. 실물 여권 7개를 챙기고, 파크에서는 주토피아부터 가요.",maps:[3,4],pins:[["gov",18,42],["xintiandi",37,68],["zooland",77,39]],items:[
stop("prep3","07:00","아침 · 실물 여권 7개 챙기기",hotel.cn,"입장 자료와 왕복 밴 바우처를 챙기고, 호텔에서 조식 또는 배달로 식사해요.",{voucher:"park"}),
stop("sub","08:30","10호선 타고 청사로","一大会址·新天地站","난징동루에서 10호선 시내 서쪽 방향. 예원·라오시먼을 지나 세 번째 역에서 내려요."),
stop("gov","09:00","대한민국 임시정부 상하이 청사","大韩民国临时政府旧址","월요일 오전 09:00~11:30, 오전 매표 11:00 마감. 매표소는 马当路304号예요.",{addr:"上海市黄浦区马当路306弄4号"}),
stop("xintiandi","10:00","신천지 북리 · 스쿠먼 골목","上海新天地北里","돌 문틀과 벽돌로 된 집을 둘러보고 커피는 테이크아웃해요.",{addr:"上海市黄浦区太仓路181弄"}),
stop("walk3","10:40","티엔즈팡으로 이동","田子坊1号门","유모차 걸음으로 여유 있게 이동하고, 늦어지면 골목 관람을 줄여요.",{addr:"上海市黄浦区泰康路210弄"}),
stop("tian","11:00","티엔즈팡 · 공방 거리","田子坊","11시 전후 도착 목표. 1번 입구로 들어가 짧게 걷고 11:30에 같은 입구에서 만나요.",{addr:"上海市黄浦区泰康路210弄",foods:["hotpot"]}),
stop("hotpot","11:50","일월광중심 · 좌정우원 점심","左庭右院鲜牛肉火锅(日月光中心店)","11:50 전 착석 목표. 타이캉 구역 4층에서 소고기 훠궈를 먹어요.",{addr:"上海市黄浦区徐家汇路618号日月光中心广场泰康区4楼",foods:["hotpot"]}),
stop("meet3","12:45","밴 승차 지점 집합","日月光中心广场","12:35 계산, 12:45 기사와 정한 문에서 집합하는 안이에요.",{voucher:"van",addr:"上海市黄浦区徐家汇路618号"}),
stop("van","13:00","디즈니행 전용밴","日月光中心广场","예약 계획 13:00 출발, 이동 약 50분 예상. 차 안에서 아이들 낮잠.",{voucher:"van",flag:"예약 시각"}),
stop("disney","14:00","디즈니 정문 도착 · 주토피아로","上海迪士尼乐园","도착 목표 시각이에요. 입장 후 가족이 함께 주토피아 표지판을 따라가요.",{addr:"上海市浦东新区川沙镇黄赵路310号",voucher:"park"}),
stop("zooland","14:30","주토피아 · 핫 퍼슈트","疯狂动物城：热力追踪","주디와 닉의 추격전에 합류해요. 세 아이 모두 81cm 기준을 충족해요.",{flag:"오늘의 1순위 · 시각 유동"}),
stop("parade","15:45","미키의 스토리북 익스프레스","米奇童话专列","토이스토리 랜드 입구 또는 피노키오 키친 앞에서 관람하는 계획이에요.",{optional:true,flag:"선택 · 회차 당일 확인"}),
stop("break3","16:10","주토피아 거리 · 사진과 간식","疯狂动物城","경찰서에서 주디·닉 만남 운영을 확인하고 동물 아파트 창문과 먹거리 가판대를 구경해요.",{flag:"탑승 후 · 시각 유동"}),
stop("familyrides","17:00","주토피아 다음 · 미키 친구들 또는 놀이기구","梦幻世界","사진을 원하면 운영 중인 만남 한 곳, 타고 싶으면 판타지랜드 놀이기구 한 가지를 골라요.",{flag:"체력에 따라 선택"}),
stop("tree","17:20","미키·미니와 함께 보는 트리 점등","奇想花园","성 앞 상상의 정원에서 미키·미니가 나오는 겨울 점등식을 관람하는 후보예요.",{optional:true,flag:"선택 · 회차 당일 확인"}),
stop("caval","18:15","겨울 카발케이드","米奇大街","겨울 행렬의 시간과 실제 경로는 당일 안내를 확인해요.",{optional:true,flag:"선택 · 회차 당일 확인"}),
stop("dinner3","19:00","파크에서 저녁","","피노키오 키친 또는 바보사 바운티에서 식사해요. 디즈니타운은 예비 후보예요.",{foods:["pvk","bbq"]}),
stop("castle","20:00","성 야간 조명 공연","奇幻童话城堡","회전목마 주변에서 성을 보되 21시 귀가 밴까지 걸어갈 시간을 먼저 확보해요.",{optional:true,flag:"선택 · 회차 당일 확인"}),
stop("leave3","20:20","정문 → 귀가 차량 승차 지점","","도보 이동을 시작하는 제안 시각이에요. 기사와 약속한 승차 구역 기준으로 조정해요.",{voucher:"van",flag:"제안 시각"}),
stop("returnvan","21:00","귀가 전용밴 탑승","","위치는 기사 지정. 각자 저장한 승차 지점 사진과 차량번호로 합류해요.",{voucher:"van"}),
stop("home3","22:00","난징동루 호텔 복귀",hotel.cn,"호텔 도착 후 휴식해요.",{addr:hotel.addr})]},
{date:"12.29",dow:"화",title:"난징동루의 마지막 아침",sub:"기념품 · 체크아웃 · 푸동공항",cue:"14:00 귀국편 KE888",brief:"차량 10:00 출발 제안 · 가족 원안은 10:45. 14:00 푸동 T1 → 17:10 인천 T2",maps:[5],pins:[["shop",25,58],["out",55,69],["flyhome",56,17]],items:[
stop("pack","07:00","아침 식사 · 짐 정리",hotel.cn,"여권, 캐리어와 유모차를 챙겨요. 아침 산책과 짐 정리의 순서는 현장에서 조정해요.",{addr:hotel.addr}),
stop("walk4","08:00","난징동루 아침 산책 또는 객실 휴식","南京路步行街","호텔 가까운 한 블록만 걷고 돌아와요.",{flag:"선택 산책"}),
stop("shop","09:30","난징동루 · 기념품 한 가지","上海市第一食品商店","차량을 타면 이미 연 가게 한 곳만 보고 09:45 로비 합류. 철도면 쇼핑을 생략해요.",{addr:"上海市黄浦区南京东路720号",foods:["souvenir"],flag:"개점 시에만"}),
stop("out","10:00","호텔 체크아웃 · 푸동 T1으로",hotel.cn,"09:45 로비 합류, 10시 차량 출발 제안. 가족 원안 10:45, 철도 선택 시 09:40경 출발 제안.",{addr:hotel.addr,voucher:"hotel",flag:"가족 여유안 · 차량 미확정"}),
stop("airport","11:15","푸동공항 T1 · 출국 수속","上海浦东国际机场1号航站楼","캐리어를 부치고 유모차를 어디서 맡기고 받을지 확인해요.",{voucher:"flight",flag:"차량 이용 도착 목표"}),
stop("flyhome","14:00","인천행 KE888","上海浦东国际机场1号航站楼","푸동 T1 14:00 출발 · 인천 T2 17:10 도착. 항공 시각은 각 공항 현지 시각이에요.",{voucher:"flight"}),
stop("incheon","17:10","인천 도착","인천국제공항 제2여객터미널","와이파이도시락을 반납하고 주차대행 차량을 인수해요.")]}];
const food={
fei:["페이다추","费大厨辣椒炒肉(正大广场店)","정대광장 6층",[["费大厨辣椒炒肉","고추 돼지고기볶음"],["香芋蒸排骨","토란 돼지갈비찜"],["砂锅嫩豆腐","뚝배기 연두부"],["皮蛋青椒擂茄子","피단·풋고추·가지를 으깬 요리"]]],
dim:["점도덕","点都德·德小馆(正大店)","정대광장 서관 6층 614호",[["水晶三色虾饺","삼색 새우 딤섬"],["金莎海虾红米肠","바삭한 새우 홍미 창펀"],["蜜汁叉烧包","차슈 찐빵"],["干炒牛河","소고기 볶음 쌀국수"]]],
yang:["양스덤플링","小杨生煎(上海宏伊广场店)","난징동루 299호 · 훙이광장 지하 1층",[["经典鲜肉生煎","돼지고기 군만두"],["蟹粉生煎","게살 군만두"]],"yang"],
crab:["셰자다위안(해가대원)","蟹家大院(外滩店)","와이탄 · 광둥루 59호",[["蟹黄金","게살과 게장을 얹은 국수"]],"crabbranch"],
dongbei:["둥베이런자(동북인가)","东北人家(中外运大厦店)","푸젠중루 206호 · 저녁 후보",[["锅包肉","새콤달콤한 돼지고기튀김"],["地三鲜","지삼선 · 가지·감자·피망 볶음, 방문일 판매 확인"]],"dongbranch"],
snack:["북대가 간식","北大街","주가각 · 거리 간식",[["粽子","찹쌀을 잎으로 싼 쫑쯔"],["扎肉","잎으로 감싼 돼지고기 조림"]]],
weishui:["웨이수이위안","渭水园","방생교 옆 · 북대가 182호",[["油爆河虾","민물새우 볶음"],["银鱼炒蛋","뱅어 달걀볶음"],["扎肉","잎으로 감싼 돼지고기 조림"],["米饭","흰밥"]]],
river:["주가각 강변 식당","","주가각 · 점심 후보",[["清蒸鲈鱼","농어찜"],["东坡肉","동파육"]]],
cafe:["강남제일다루와 주변 찻집","江南第一茶楼 · 阿婆茶楼","주가각 · 북대가 208호",[]],
laoji:["라오지탕","老吉堂(外滩金融中心店)","BFC몰 남구 4층 · 저녁 계획",[["熏鱼","달짝지근한 상하이식 생선튀김"],["熟醉大闸蟹","익혀서 술에 재운 민물게 · 어른용","只","마리"]]],
hotpot:["좌정우원","左庭右院","일월광중심 · 점심 계획",[]],
park:["바보사 바비큐 · 피노키오 키친","","디즈니랜드 · 저녁 후보",[]],
souvenir:["제일식품상점 · 릴리안 베이커리","","난징동루 · 마지막 날 간식",[["蛋挞","에그타르트"],["大白兔奶糖","다바이투 우유 사탕"]]]
};
const vouchers={flight:["항공권","12.26 · 12.29","KE881 / KE888"],hotel:["호텔 바우처","12.26 – 12.29","메트로폴로 진장 · 2실 · 3박"],book:["52층 서점 예약","12.26","12.19 예약 예정 · 계획표 기준"],van:["디즈니 왕복 밴","12.28","13:00 일월광중심 / 21:00 복귀 계획"],park:["디즈니 입장권","12.28","가족 7명 · 실물 여권 준비"]};

const art=["media/art/day1.webp", "media/art/day2.webp", "media/art/day3.webp", "media/art/day4.webp"];
const maps=["media/maps/map1.webp", "media/maps/map2.webp", "media/maps/map3.webp", "media/maps/map4.webp", "media/maps/map5.webp", "media/maps/map6.webp"];
const icons={"route":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z\"/><path d=\"M15 5.764v15\"/><path d=\"M9 3.236v15\"/></svg>","guide":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 7v14\"/><path d=\"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z\"/></svg>","wallet":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m3.173 8.18 11-5a2 2 0 0 1 2.647.993L18.56 8\"/><path d=\"M6 10V8\"/><path d=\"M6 14v1\"/><path d=\"M6 19v2\"/><rect x=\"2\" y=\"8\" width=\"20\" height=\"13\" rx=\"2\"/></svg>"};
const placeReferences={
  "mag": [
    "푸동신구 · 자기부상열차의 역사",
    "https://english.pudong.gov.cn/2017-07/19/c_84849.htm"
  ],
  "museum": [
    "자기부상열차 운영사 · 전시관 방문 안내",
    "https://wx.smtdc.com/wx/Guid.aspx"
  ],
  "model": [
    "자기부상열차 운영사 · 전시 구성",
    "https://wx.smtdc.com/"
  ],
  "coffee": [
    "트립닷컴 · 롱양광장 카페",
    "https://www.trip.com/restaurant/china/shanghai/detail/restaurant-121690468/"
  ],
  "hotel": [
    "진장 호텔 · 건물의 역사",
    "https://www.prnasia.com/story/192728-1.shtml"
  ],
  "chicken": [
    "상하이시 · 산시난루의 전통 식당",
    "https://www.shio.gov.cn/TrueCMS/shxwbgs/ywts/content/0dfe9eab-a657-4d52-ad46-6e7de61f009e.html"
  ],
  "chickenloc": [
    "고덕지도 · 샤오사오싱 점포",
    "https://www.amap.com/place/B0MGSXN4VO"
  ],
  "mall": [
    "제몐신문 · 정대광장 개장",
    "https://www.jiemian.com/article/2068667_qq.html"
  ],
  "ring": [
    "푸동신구 · 루자주이 보행다리",
    "https://www.shanghai.gov.cn/nw15343/20250106/5664fd06ca3d41f791e4dc09fb5644e8.html"
  ],
  "pearl": [
    "상하이시 문화관광국 · 동방명주",
    "https://whlyj.sh.gov.cn/wlyw/20211031/409385b198164896916d033c07b44a95.html"
  ],
  "history": [
    "씨트립 · 도시역사발전진열관",
    "https://you.ctrip.com/sight/shanghai2/1416847.html"
  ],
  "disney": [
    "고덕지도 · 루자주이 디즈니 매장",
    "https://ditu.amap.com/place/B0FFG1937W"
  ],
  "book": [
    "상하이 관광 안내 · 둬윈서점 내부",
    "https://www.meet-in-shanghai.net/cn/guide/at-the-beginning-of-summer-the-fragrance-of-books-returns-and-i-go-to-visit-the-wisp-of-books-in-the-city-010645/"
  ],
  "bookopen": [
    "펑파이신문 · 둬윈서점 개점",
    "https://www.thepaper.cn/newsDetail_forward_4140591"
  ],
  "tunnel": [
    "푸단대 · 와이탄 관광터널",
    "https://shhongse.fudan.edu.cn/info/1098/2093.htm"
  ],
  "tunnelopen": [
    "중국신문사 · 관광터널 시범 운행",
    "https://news.sina.com.cn/china/2000-10-01/132108.html"
  ],
  "victor": [
    "페어몬트 피스 호텔 · 빅터스 카페",
    "https://www.fairmont.com/en/hotels/shanghai/fairmont-peace-hotel/dining/victors-cafe.restaurant.html"
  ],
  "bund": [
    "상하이시 · 와이탄",
    "https://english.shanghai.gov.cn/en-ScenicSpots/20231205/584672cc6d044eabb5f7f6fc9049a19f.html"
  ],
  "clock": [
    "원후이바오 · 해관대루 시계탑",
    "https://dzb.whb.cn/html/2018-09/30/content_704059.html"
  ],
  "yang": [
    "고덕지도 · 양스덤플링 훙이광장점",
    "https://www.amap.com/place/B0FFHWFO0U"
  ],
  "crab": [
    "고덕지도 · 셰자다위안 와이탄점",
    "https://www.amap.com/place/B0FFHKN3M0"
  ],
  "crabmenu": [
    "씨트립 · 게요리",
    "https://gs.ctrip.com/html5/you/foods/fooddetail/2/16005823.html"
  ],
  "dongbei": [
    "고덕지도 · 둥베이런자",
    "https://www.amap.com/place/B00156EHW5"
  ],
  "dongmenu": [
    "지점 메뉴 · 꿔바로우",
    "https://www.xootour.com/zh-CN/china/shanghai/food/shanghai-dongbei-renjia-21126"
  ],
  "road": [
    "상하이시 · 난징루 보행가",
    "https://english.shanghai.gov.cn/en-ScenicSpots/20231226/45172d56a204477195888159d4698ac8.html"
  ],
  "shen": [
    "선다청 · 전통 떡과 본점 주소",
    "https://www.meet-in-shanghai.net/cn/food/shen-dacheng-nanjing-east-road-393337/"
  ],
  "foodhall": [
    "난징루 식품점 · 주소",
    "https://m.sh.bendibao.com/news/308199.html"
  ],
  "walk": [
    "상하이시 · 난징루 쇼핑 코스",
    "https://english.shanghai.gov.cn/en-CityTour/20240528/a0144c45cb65402480a122828833fa23.html"
  ],
  "tunneladdr": [
    "상하이시관광업협회 · 양쪽 입구",
    "https://www.shtour.org/s28447J4N2A"
  ],
  "fei": [
    "고덕지도 · 페이다추 정대광장점",
    "https://www.amap.com/place/B0JKLK451D"
  ],
  "dim": [
    "고덕지도 · 점도덕 정대광장점",
    "https://www.amap.com/place/B0FFLNM3AW"
  ],
  "canal": [
    "상하이시 · 과식원·방생교·강남제일다루",
    "https://english.shanghai.gov.cn/en-ScenicSpots/20261119/62cefa233b124fc9993905897b6f89b4.html"
  ],
  "boat": [
    "주가각 공식 · 나룻배 노선·요금·정원",
    "https://www.zhujiajiao.com/cn/boad/"
  ],
  "weishui": [
    "씨트립 · 웨이수이위안 지점과 요리",
    "https://gs.ctrip.com/html5/you/foods/fooddetail/2/5470951.html"
  ],
  "jiang": [
    "칭푸구 · 한다룽 장원",
    "https://www.shqp.gov.cn/tv/wwgj/20210524/838285.html"
  ],
  "teas": [
    "주가각 공식 · 옛 찻집과 상점",
    "https://www.zhujiajiao.com/cn/scenic/artifact/"
  ],
  "huxin": [
    "상하이시 · 호심정의 역사",
    "https://english.shanghai.gov.cn/en-Latest-WhatsNew/20250815/6ff634b100c642ccaefed811cf08d659.html"
  ],
  "huxinaddr": [
    "고덕지도 · 호심정 위치",
    "https://ditu.amap.com/place/B00156YL3L"
  ],
  "bfc": [
    "BFC몰 · 라오지탕과 남구 매장",
    "https://www.bfcsh.com/index.php?a=show&c=Store&id=140&language=zh&m=Mobile"
  ],
  "curtain": [
    "푸싱예술센터 · 겨울철 외벽 시각",
    "https://www.fosunfoundation.com/zh/visiting"
  ],
  "artcentre": [
    "푸싱예술센터 · 외벽과 옥상 작품",
    "https://www.fosunfoundation.com/zh/about"
  ],
  "artshop": [
    "푸싱예술센터 · 아트숍",
    "https://www.fosunfoundation.com/zh/shop"
  ],
  "laocrab": [
    "상하이 BFC 지점 방문기 · 술에 재운 게",
    "https://www.sohu.com/a/815512488_100092268"
  ],
  "laofish": [
    "상하이 BFC 지점 방문기 · 상하이식 생선튀김",
    "https://www.youtube.com/watch?v=PiRefR5fF6I"
  ],
  "icnplay": [
    "인천국제공항 · T2 어린이 놀이시설",
    "https://www.airport.kr/ap_ko/1376/subview.do"
  ],
  "mobile": [
    "인천공항 공공데이터 · 그레이트 모빌 위치",
    "https://airport.koreatriptips.com/facilities/P03/2019.html"
  ],
  "wifi": [
    "와이파이도시락 · 인천 T2 수령 안내",
    "https://m.wifidosirak.com/Reservation/ReceiptReturn?IsNew=3"
  ],
  "pvg": [
    "상하이시 · 푸동 T1 한국어 안내책자",
    "https://www.shanghai.gov.cn/nw17239/20250716/76ecad317d9f4b2baa91d25240a56f39.html"
  ],
  "cloud": [
    "푸싱예술센터 · 옥상 테라스 운영시간",
    "https://www.fosunfoundation.com/zh/cloud-bistro"
  ],
  "korhrs": [
    "주상하이 총영사관 · 평일 관람 시간",
    "https://www.mofa.go.kr/cn-shanghai-zh/brd/m_473/view.do?seq=761389"
  ],
  "koryr": [
    "대한민국 외교부 · 청사의 역사와 전시",
    "https://www.mofa.go.kr/www/brd/m_29514/view.do?seq=12"
  ],
  "kormuseum": [
    "청사 주소 · 관람 정보",
    "https://shanghaistorymap.com/ko/places/korean-provisional-government-site/"
  ],
  "ticketloc": [
    "고덕지도 · 청사 매표소",
    "https://www.amap.com/place/B0FFK6UZXU"
  ],
  "line10": [
    "고덕지도 · 상하이 지하철 노선과 역 순서",
    "https://ditu.amap.com/ssr/subway/shanghai-3100"
  ],
  "lift5": [
    "MetroMan · 신천지역 엘리베이터",
    "https://www.metroman.cc/zh-hant/cities/shanghai/stations/site-of-the-first-cpc-national-congress-xintiandi/guide"
  ],
  "shik": [
    "상하이시 · 스쿠먼 거리",
    "https://english.shanghai.gov.cn/en-HeritageZones/20240104/292e9fb43eec407783af83e547e61281.html"
  ],
  "tian": [
    "상하이시 · 티엔즈팡의 역사",
    "https://english.shanghai.gov.cn/en-ScenicSpots/20250220/07accc0710864d548ccc1edf621c353f.html"
  ],
  "tianstudio": [
    "상하이시 민정국 · 1번 입구와 옛 작업실",
    "https://mzj.sh.gov.cn/lnb-lyxx/20201215/c866c6e45002465aae7880724081d3cf.html"
  ],
  "xingcoffee": [
    "스타벅스 중국 · 신천지 지점",
    "https://www.starbucks.com.cn/help/legal/stores-that-do-not-sell-starbucks-gift-cards/"
  ],
  "localgifts": [
    "고덕지도 · 티엔즈팡 특산품점",
    "https://www.amap.com/place/B0FFLOMO5N"
  ],
  "beefmenu": [
    "씨트립 · 좌정우원 일월광 지점 및 메뉴",
    "https://you.ctrip.com/food/2/15513131.html"
  ],
  "passport": [
    "디즈니리조트 · 입장 신분증 안내",
    "https://www.shanghaidisneyresort.com/en/experience/guest-service/weather-packing-information"
  ],
  "parkarr": [
    "디즈니리조트 · 도착지 중국어와 승하차 구역",
    "https://static.shanghaidisneyresort.com/web-img-gallery/shanghai_disneyland_address_card.pdf"
  ],
  "winter26": [
    "디즈니리조트 · 2026~27 겨울 행사",
    "https://shcorporate.shanghaidisneyresort.com/wp-content/uploads/2026/11/Press-Release-Shanghai-Disney-Resort-Invites-Guests-into-a-World-of-Fairytale-Enchantment-at-Disney-Winter-Frostival.pdf"
  ],
  "parade26": [
    "디즈니리조트 · 미키의 스토리북 익스프레스",
    "https://www.shanghaidisneyresort.com/experience/entertainment/mickeys-storybook-express/"
  ],
  "parade10": [
    "디즈니리조트 · 10주년 더피 사전 행렬과 주토피아 버스",
    "https://shcorporate.shanghaidisneyresort.com/wp-content/uploads/2026/02/Press-Release-With-You-Its-Magic-Shanghai-Disney-Resort-Invites-Everyone-to-Celebrate-Ten-Magical-Years-Together-Starting-March-20-2026-2.pdf"
  ],
  "frozen": [
    "디즈니리조트 · 겨울왕국 싱어롱",
    "https://www.shanghaidisneyresort.com/en/experience/entertainment/frozen-sing-along-celebration"
  ],
  "storybook": [
    "디즈니리조트 · 미키의 스토리북 어드벤처",
    "https://www.shanghaidisneyresort.com/experience/entertainment/mickey-storybook-adventure"
  ],
  "bbqmenu": [
    "디즈니리조트 · 바보사 메뉴",
    "https://static.shanghaidisneyresort.com/web-img-gallery/barbossas_bounty.pdf"
  ],
  "pirate": [
    "디즈니리조트 · 바보사 식당과 위치",
    "https://www.shanghaidisneyresort.com/zh-cn/experience/restaurant/barbossas-bounty"
  ],
  "pizzamenu": [
    "디즈니리조트 · 피노키오 메뉴",
    "https://static.shanghaidisneyresort.com/web-img-gallery/pinocchio_village_kitchen.pdf"
  ],
  "pizzaloc": [
    "디즈니리조트 · 피노키오 식당과 위치",
    "https://www.shanghaidisneyresort.com/experience/restaurant/pinocchio-village-kitchen"
  ],
  "baby": [
    "디즈니리조트 · 미키 애비뉴 영유아 시설",
    "https://www.shanghaidisneyresort.com/zh-cn/experience?group=guest-service"
  ],
  "mshop": [
    "디즈니리조트 · M 애비뉴 아케이드",
    "https://www.shanghaidisneyresort.com/zh-cn/experience/shop/avenue-m-arcade"
  ],
  "sweetpark": [
    "디즈니리조트 · 스위트하츠 과자가게",
    "https://www.shanghaidisneyresort.com/zh-cn/experience/shop/sweethearts-confectionery"
  ],
  "zRide": [
    "상하이 디즈니 공식 · 핫 퍼슈트",
    "https://www.shanghaidisneyresort.com/en/experience/attraction/zootopia-hot-pursuit"
  ],
  "zMeet": [
    "상하이 디즈니 공식 · 주디·닉 만남",
    "https://www.shanghaidisneyresort.com/experience/entertainment/characters-meet-Judy-nick-at-zootopia-police-department-recruitment-center"
  ],
  "zStreet": [
    "상하이 디즈니 공식 · 주토피아 거리와 창문 공연",
    "https://shcorporate.shanghaidisneyresort.com/wp-content/uploads/2023/10/Press-Release-Zootopia-at-Shanghai-Disneyland-to-Open-on-December-20-2023.pdf"
  ],
  "zSnack": [
    "상하이 디즈니 공식 · 주토피아 간식",
    "https://www.shanghaidisneyresort.com/zh-cn/experience/event/zootopia-delights"
  ],
  "zShop": [
    "상하이 디즈니 공식 · 루루 부티크",
    "https://www.shanghaidisneyresort.com/zh-cn/experience/event/zootopia-merchandise"
  ],
  "parkRules": [
    "상하이 디즈니 공식 · 어린이 동반 규정",
    "https://www.shanghaidisneyresort.com/en/legal/park-rules"
  ],
  "poohRide": [
    "상하이 디즈니 공식 · 곰돌이 푸의 모험",
    "https://www.shanghaidisneyresort.com/en/experience/attraction/adventures-winnie-pooh"
  ],
  "hunnyRide": [
    "상하이 디즈니 공식 · 허니팟 스핀",
    "https://www.shanghaidisneyresort.com/en/experience/attraction/hunny-pot-spin/"
  ],
  "panRide": [
    "상하이 디즈니 공식 · 피터팬의 비행",
    "https://www.shanghaidisneyresort.com/zh-cn/experience/attraction/peter-pans-flight"
  ],
  "slinkyRide": [
    "상하이 디즈니 공식 · 슬링키 독 스핀",
    "https://www.shanghaidisneyresort.com/en/experience/attraction/slinky-dog-spin/"
  ],
  "pirateRide": [
    "상하이 디즈니 공식 · 캐리비안의 해적",
    "https://www.shanghaidisneyresort.com/experience/attraction/pirates-of-caribbean"
  ],
  "buzzRide": [
    "상하이 디즈니 공식 · 버즈 라이트이어",
    "https://www.shanghaidisneyresort.com/en/experience/attraction/buzz-lightyear-planet-rescue/"
  ],
  "carouselRide": [
    "상하이 디즈니 공식 · 판타지아 회전목마",
    "https://www.shanghaidisneyresort.com/experience/attraction/fantasia-carousel"
  ],
  "dumboRide": [
    "상하이 디즈니 공식 · 덤보",
    "https://www.shanghaidisneyresort.com/en/experience/attraction/dumbo-flying-elephant/"
  ],
  "mineRide": [
    "상하이 디즈니 공식 · 일곱 난쟁이 광산열차",
    "https://www.shanghaidisneyresort.com/experience/attraction/seven-dwarfs-mine-train/"
  ],
  "soarRide": [
    "상하이 디즈니 공식 · 소어링",
    "https://www.shanghaidisneyresort.com/en/experience/attraction/soaring-over-horizon"
  ],
  "rexRide": [
    "상하이 디즈니 공식 · 렉스 레이서",
    "https://www.shanghaidisneyresort.com/experience/attraction/rexs-rc-racer/"
  ],
  "tronRide": [
    "상하이 디즈니 공식 · 트론",
    "https://www.shanghaidisneyresort.com/experience/attraction/tron-lightcycle-power-run"
  ],
  "meetMickey": [
    "상하이 디즈니 공식 · 상상의 정원 · 미키",
    "https://www.shanghaidisneyresort.com/zh-cn/experience/entertainment/characters-meet-mickey-mouse-gardens-imagination"
  ],
  "meetMinnie": [
    "상하이 디즈니 공식 · 판타지랜드 · 미니와 친구들",
    "https://www.shanghaidisneyresort.com/zh-cn/experience/entertainment/characters-meet-minnie-friends-at-fantasyland"
  ],
  "meetDonald": [
    "상하이 디즈니 공식 · 판타지랜드 · 도날드와 친구들",
    "https://www.shanghaidisneyresort.com/zh-cn/experience/entertainment/characters-meet-donald-friends-at-fantasyland"
  ],
  "meetGoofy": [
    "상하이 디즈니 공식 · 미키 애비뉴 · 구피와 친구들",
    "https://www.shanghaidisneyresort.com/zh-cn/experience/entertainment/characters-meet-goofy"
  ],
  "deliver4": [
    "상하이시 · 메이퇀 배달 주문",
    "https://english.shanghai.gov.cn/en-Individuals-MobileandInternet-Popularapps/20260826/bcc05ccb6de7460e89dc3294b5fbb755.html"
  ],
  "pvgTransit": [
    "상하이시 · 공항 교통",
    "https://english.shanghai.gov.cn/en-Transportation/20231214/649e06ea38f74aaeb573fa2debbe97d3.html"
  ],
  "mag4": [
    "상하이공항 · 자기부상열차",
    "https://www.shanghaiairport.com/pudong/cxf/index.html"
  ],
  "metro4": [
    "상하이 · 2호선 정차역",
    "https://www.travelchinaguide.com/cityguides/shanghai/transportation/subway-line2.htm"
  ],
  "metroNext": [
    "난징동루역 · 루자쭈이 방면",
    "https://www.metromap.me/en/route/02-13/02-14"
  ],
  "airportMap": [
    "상하이공항 · 터미널별 안내도",
    "https://www.shanghaiairport.com/jcznt/index.html"
  ],
  "airportBaby": [
    "푸동공항 · 편의시설",
    "https://www.shairport.com/pudong/fuwusheshi/index_lcid_699.html"
  ],
  "wifiReturn": [
    "와이파이도시락 · 공식 수령·반납 지점",
    "https://www.wifidosirak.com/v3/reserv_delieverplace"
  ],
  "candyMap": [
    "고덕지도 · 제일식품상점",
    "https://www.amap.com/place/B00156D7O6"
  ],
  "congee4": [
    "샤오사오싱 · 닭죽과 전통 조리",
    "https://www.feiyiw.cn/index.php?act=view&app=article&article_id=17493"
  ],
  "wonton4": [
    "상하이시 · 완탕",
    "https://english.shanghai.gov.cn/en-GlobalTasteinShanghai2026-LocalFlavors/20260605/81483538821d4e7ebfb82b5c8267c946.html"
  ],
  "breakfast4": [
    "상하이시 · 상하이 아침 음식",
    "https://english.shanghai.gov.cn/en-GlobalTasteinShanghai2026-LocalFlavors/20260515/83c642503a5049a68673b4d85c677222.html"
  ],
  "noodle4": [
    "상하이시 · 파기름 비빔면",
    "https://english.shanghai.gov.cn/en-GlobalTasteinShanghai2026-LocalFlavors/20260424/5996b2b3de77425f9166f59f2f30833c.html"
  ],
  "pork4": [
    "상하이시 · 훙사오러우",
    "https://english.shanghai.gov.cn/en-GlobalTasteinShanghai2026-LocalFlavors/20260509/3cb184e834064f4cbb1af26cfc34dc1e.html"
  ],
  "cutlet4": [
    "상하이시 · 돼지갈비튀김",
    "https://english.shanghai.gov.cn/en-GlobalTasteinShanghai2026-LocalFlavors/20260529/0d3848e86e284eee89286f672fec4ce4.html"
  ],
  "flight4": [
    "KE888 동절기 운항시간표",
    "https://www.flight.info/KE888/"
  ],
  "ref_milk": [
    "티스토리 건강버스커 · 상하이에서 마신 차지 백아절현",
    "https://hopehealth.tistory.com/143?category=1272952"
  ],
  "ref_fei": [
    "티스토리 척척석사제이 · 페이다추 고추고기볶음",
    "https://jay-92.tistory.com/47"
  ],
  "ref_dim": [
    "더쿠 여행방 · 정대광장 점도덕 홍미창펀 시식",
    "https://theqoo.net/travel/4375520571?listStyle=viewer&m=0"
  ],
  "ref_dum": [
    "티스토리 · 난징동루 제일식품상점 양스덤플링",
    "https://hiiambk.tistory.com/371"
  ],
  "ref_crab": [
    "티스토리 작은경험저장소 · 와이탄 셰자다위안 게국수",
    "https://imitursa.tistory.com/498555"
  ],
  "ref_dong": [
    "더쿠 여행방 · 부모님과 난징동루 동북인가",
    "https://theqoo.net/travel/4115296927?category=485291648&filter_mode=best&m=0"
  ],
  "ref_hot": [
    "티스토리 · 좌정우원 소고기와 세 가지 육수",
    "https://noopy0402.tistory.com/253"
  ],
  "ref_zhu": [
    "티스토리 · 주가각 골목과 나룻배 방문기",
    "https://9-huiyuan.tistory.com/5"
  ],
  "ref_firstTea": [
    "티스토리 · 강남제일다루 좌석과 차 주문",
    "https://wowhereisgood.tistory.com/154?category=1571866"
  ],
  "ref_tian": [
    "티스토리 연구원1218 · 여섯 식구의 청사·신천지·티엔즈팡",
    "https://healthyhappytogether.tistory.com/entry/%EC%83%81%ED%95%98%EC%9D%B4-%EC%97%AC%ED%96%89-%ED%9B%84%EA%B8%B0-Day3-%EC%9E%84%EC%8B%9C%EC%A0%95%EB%B6%80-%EC%8B%A0%EC%B2%9C%EC%A7%80-%ED%8B%B0%EC%97%94%EC%A6%88%ED%8C%A1-%EC%9A%B0%EC%BA%89%EB%A7%A8%EC%85%98-%EC%98%88%EC%9B%90?category=1177358"
  ],
  "ref_zoo": [
    "티스토리 · 아이와 주토피아 핫 퍼슈트",
    "https://bsohs.tistory.com/333?category=1297547"
  ],
  "ref_yuy": [
    "한국어 여행기 · 예원 구곡교 야경과 상하이 요리",
    "https://stockddalbae.com/553"
  ],
  "ref_bbq": [
    "이토랜드 여행기 · 상하이 디즈니 해적 테마 식당 가족 식사",
    "https://etoland.co.kr/b/freebbs/view/%EC%83%81%ED%95%98%EC%9D%B4-%EC%97%AC%ED%96%89%EA%B8%B033-%EB%94%94%EC%A6%88%EB%8B%88%EB%9E%9C%EB%93%9C-9610977"
  ],
  "ref_branch": [
    "고덕지도 · 차지 상하이 헝지밍런점",
    "https://www.amap.com/place/B0KASHQSJ8"
  ],
  "ref_product": [
    "CHAGEE 공식 · BO·YA 자스민 밀크티",
    "https://global.chagee.com/ph/en/product/fresh-milk-tea-series"
  ],
  "ref_mall": [
    "정대광장 운영사 · 개장과 시설",
    "https://www.superbrandmall.com/en/about-us"
  ],
  "ref_pearl": [
    "상하이시 기록관 · 동방명주 건립과 첫 방송",
    "https://www.shda.gov.cn/dawh/csjy/202509/t20250919_75918.html"
  ],
  "ref_bookGov": [
    "상하이시 한국어 포털 · 둬윈서점",
    "https://korean.shanghai.gov.cn/ko-Bookstores%20%26%20Libraries/20240319/dd0fc40c76624ac7952690f2a2b4a503.html"
  ],
  "ref_hotelgov": [
    "상하이시 주택관리국 · 역사건축물 난징판뎬",
    "https://fgj.sh.gov.cn/yxlsjz/20200331/e3b99cf457ae48cab87ad5c02aa0fee3.html"
  ],
  "ref_bookReview": [
    "티스토리 · 둬윈서점에서 음료와 창가 전망",
    "https://d03161105b.tistory.com/167?category=1294485"
  ],
  "ref_lily": [
    "NOL 인터파크투어 · 릴리안 베이커리",
    "https://tour.interpark.com/freeya/Spot/View.aspx?SpotNo=112206"
  ],
  "ref_yuOffice": [
    "상하이시 한국어 포털 · 예원의 유래",
    "https://korean.shanghai.gov.cn/ko-PlacestoGo/20240628/7a3e5b8f0d1b4ae1b040b79ff563db55.html"
  ],
  "ref_disOpen": [
    "상하이 디즈니리조트 · 주토피아 개장 보도자료",
    "https://shcorporate.shanghaidisneyresort.com/wp-content/uploads/2023/12/Press-Release-Worlds-First-Zootopia-Themed-Land-Opens-at-Shanghai-Disney-Resort.pdf"
  ],
  "ref_tunnelKr": [
    "티스토리 · 와이탄 관광터널 탑승기",
    "https://soullife86.tistory.com/300"
  ],
  "ref_riverGuide": [
    "트립스토어 한국어 여행 가이드 · 주가각 지역 음식",
    "https://www.tripstore.kr/blog/%EC%A3%BC%EA%B0%80%EA%B0%81-%EB%A7%9B%EC%A7%91-%EC%88%98%ED%96%A5%EB%A7%88%EC%9D%84-%ED%8C%A8%ED%82%A4%EC%A7%80-%EA%B0%84%EC%8B%9D-%ED%81%90%EB%A0%88%EC%9D%B4%EC%85%98"
  ],
  "ref_hotelDelivery": [
    "티스토리 · 호텔에서 메이퇀 배달 받기",
    "https://withiuwe.tistory.com/10"
  ],
  "ref_altb": [
    "상하이시 문화관광국 · 해관대루의 역사",
    "https://whlyj.sh.gov.cn/zxta/20230721/42925f1923764d98bfa7198785e56512.html"
  ],
  "ref_molly": [
    "티스토리 · 4박 4일 상하이 차 음료 시음기",
    "https://ryootoori.tistory.com/496?category=1253478"
  ],
  "ref_tart": [
    "티스토리 · 릴리안 치즈 에그타르트 시식",
    "https://rolling-dana.tistory.com/entry/%EC%83%81%ED%95%98%EC%9D%B4-%EB%B9%B5%EC%A7%91%EA%B0%84%EC%8B%9D%EC%A7%91-%EC%B6%94%EC%B2%9C-TOP-%EC%B4%9D%EC%A0%95%EB%A6%AC-%EB%B0%94%EC%98%A4%EC%8A%A4%ED%91%B8-%EB%85%B8%ED%8F%AC-%EB%96%A1%EA%B9%8C%EC%A7%80-%EC%86%94%EC%A7%81-%ED%9B%84%EA%B8%B0"
  ],
  "ref_nolBridge": [
    "NOL 인터파크투어 · 방생교 안내",
    "https://tour.interpark.com/freeya/Spot/View.aspx?SpotNo=111494"
  ],
  "ref_mollyMenu": [
    "Molly Tea 중국 공식 · 茉莉奶白",
    "https://cn.mollytea.com/product/premium-jasmine-milk-tea-cn/"
  ],
  "ref_bridgeSite": [
    "주가각 관광지 운영사 · 방생교",
    "https://www.zhujiajiao.com/en/scenic/bridge/60_324_185.html"
  ],
  "ref_tianz": [
    "티스토리 · 아이와 티엔즈팡 수제 사탕 구경",
    "https://chury.tistory.com/87"
  ],
  "ref_bundTrip": [
    "티스토리 · 와이탄의 강바람과 야경",
    "https://happyhwan.tistory.com/470"
  ],
  "ref_foodPark": [
    "마이리얼트립 커뮤니티 · 상하이 디즈니 주토피아 간식",
    "https://www.myrealtrip.com/community/posts/62335"
  ],
  "ref_hub": [
    "상하이저널 한국어 · 예원 호심정 찻집",
    "https://shanghaibang.com/ne/2026/09/14/1510103/"
  ],
  "ref_bfcKo": [
    "상하이시 한국어 포털 · BFC 와이탄 금융센터",
    "https://korean.shanghai.gov.cn/ko-PlanANightOut/20240514/2cd3cbf266804686833fcf4d9fa7ea8c.html"
  ]
}
;
const nearbyPlaces = {
  railMuseum:['롱양루역 자기부상열차 과학기술관','선택 관람 · 환승역 아래층','上海磁浮交通科技馆','上海市浦东新区龙阳路2100号','방금 탄 열차의 모형과 실제 부품을 보는 무료 전시관이에요. 운영사 안내는 09:00~17:00. 입국이 늦어지면 지하철로 바로 환승하세요.','museum model'],
  railCoffee:['스타벅스 롱양광장점','카페 · 롱양루역 옆 쇼핑몰 1층','星巴克(上海龙阳广场店)','上海市浦东新区龙阳路2000号龙阳广场1层110室','비행 후 어른들이 커피를 사거나 일행이 잠깐 쉬고 싶을 때 들르기 좋아요. 바로 환승할 때는 들를 필요가 없어요.','coffee'],
  chicken:['샤오사오싱','식당 · 호텔과 같은 산시난루','小绍兴(山西南路店)','上海市黄浦区山西南路185号','백참계(白斩鸡)는 닭을 삶아 조각내 내는 상하이 요리예요. 닭죽(鸡粥)도 있어 호텔 가까이에서 한 끼를 해결하고 싶을 때의 후보예요.','chicken chickenloc foodhall'],
  fei:['페이다추','점심 후보 · 정대광장 6층','费大厨辣椒炒肉(正大广场店)','上海市浦东新区陆家嘴西路168号正大广场6楼','후난식 고추 돼지고기볶음(辣椒炒肉)이 대표 메뉴예요. 아이들용으로는 토란 돼지갈비찜(香芋蒸排骨)의 맵기를 따로 물어볼 수 있어요.','fei','fei'],
  dim:['점도덕','점심 후보 · 정대광장 서관 6층 614호','点都德·德小馆(正大店)','上海市浦东新区陆家嘴西路168号正大广场西区6楼614室','딤섬을 접시 단위로 주문해 나눠 먹는 식당이에요. 삼색 새우 딤섬(水晶三色虾饺)과 차슈 찐빵(蜜汁叉烧包)을 주문 화면에서 골라 보세요.','dim','dim'],
  disney:['디즈니 스토어 루자주이점','기념품 · 동방명주 옆','迪士尼旗舰店(陆家嘴店)','上海市浦东新区丰和路180号','캐릭터 인형과 기념품을 구경할 수 있는 시내 매장이에요. 15시 서점 예약이 있다면 탑에서 먼저 출발하고, 쇼핑은 시간이 남을 때만 들르세요.','disney'],
  books:['둬윈서점 카페·기념품 코너','카페·기념품 · 같은 건물 52층','朵云书院旗舰店','上海市浦东新区陆家嘴环路479号上海中心大厦52楼','52층 안에서 커피와 디저트를 주문하거나 서점 기념품을 골라요. 가족이 따로 책을 둘러봤다면 계산대 앞을 다시 만날 곳으로 정해 두세요.','book'],
  victor:['빅터스 카페','카페 · 와이탄에서 난징동루로 들어가는 길','和平饭店 Victor’s Café','上海市黄浦区南京东路20号和平饭店一楼','피스 호텔 1층 카페예요. 실내에서 따뜻한 음료를 마시거나 대표 과자 피스 하토(Peace Hato)를 골라 보세요. 저녁 식사가 먼저면 건물 외관만 보고 지나가도 좋아요.','victor'],
  yang:['양스덤플링 훙이광장점','저녁 후보 · 난징동루 보행가 쪽','小杨生煎(上海宏伊广场店)','上海市黄浦区南京东路299号宏伊国际广场地下一层B-107A','바닥을 노릇하게 구운 돼지고기 만두(鲜肉生煎)가 먹고 싶을 때. 만두 속 국물이 뜨거워 아이들 것은 먼저 갈라 식혀 주세요.','yang'],
  crab:['셰자다위안(해가대원) 와이탄점','저녁 후보 · 와이탄 남쪽 광둥루','蟹家大院(外滩店)','上海市黄浦区广东路59号','게살과 게장을 얹은 면으로 알려진 곳이에요. 해관대루 쪽으로 강변을 더 걷고 식사하려면 이 지점이 어울려요.','crab crabmenu'],
  dongbei:['둥베이런자(동북인가)','저녁 후보 · 호텔 쪽 푸젠중루','东北人家(中外运大厦店)','上海市黄浦区福建中路206号','여럿이 요리 몇 접시를 나누어 먹을 때의 후보예요. 새콤달콤한 돼지고기튀김 꿔바로우(锅包肉)를 메뉴판에서 찾아보세요.','dongbei dongmenu'],
  shen:['선다청 본점','전통 간식 · 난징동루 636호','沈大成(南京东路店)','上海市黄浦区南京东路636号','계화 향을 낸 찹쌀떡(桂花条头糕)으로 유명한 가게예요. 첫날 밤에 상점들이 아직 열려 있다면 가족이 맛볼 만큼만 포장해 보세요.','shen'],
  candy:['제일식품상점','먹거리 선물 · 난징동루 720호','上海市第一食品商店','上海市黄浦区南京东路720号','가족 계획에 있는 흰토끼 우유사탕(大白兔奶糖)을 찾을 곳이에요. 마지막 날은 개점과 공항 출발 시간이 겹칠 수 있어 첫날 이 앞을 지날 때 문이 열려 있으면 사두세요.','foodhall walk']
};
const placeGuides={
 maglev:{about:'자석의 힘으로 선로 위에 떠서 달리는 기차예요. 푸동공항에서 롱양루까지 약 30㎞를 8분 안팎에 달려요.',history:'2004년 상업 운행을 시작한 상하이 자기부상열차는 일반 승객이 이용할 수 있는 고속 자기부상 노선의 첫 사례예요.',points:['차에 올라 속도 표시판을 먼저 찾아보세요. 출발할 때와 롱양루에 가까워질 때 숫자가 어떻게 달라질까요?','롱양루역에서 내리면 두 아들이 방금 탄 열차의 모형을 보러 갈 수 있어요. 오늘은 큰 짐도 있으니, 가족이 쉬고 싶을 때만 전시관에 들러요.'],places:['railMuseum','railCoffee'],sources:'mag museum model'},
 bag:{about:'난징동루 보행가에서 골목 하나로 들어오면 나오는 가족 숙소예요. 첫날 오전엔 짐을 맡기고 점심 먹으러 나가요.',history:'호텔의 옛 이름은 난징판뎬(南京饭店)이에요. 상하이시의 우수 역사건축물 목록에 산시난루 182~200호 건물로 올라 있어요. 객실로 들어가기 전에 골목에서 정면 외관을 한 번 올려다보세요.',points:['건물 앞에서 南京饭店 글자를 찾아보세요. 호텔 이름을 몰라도 밤에 이 간판을 보고 찾아올 수 있어요.','로비에서 나가기 전에 입구 사진을 한 장 찍어 두세요. 산시난루의 오래된 식당들이 바로 이웃이에요.'],places:['chicken','yang'],sources:'hotel chicken'},
 lunch1:{about:'정대광장은 동방명주 곁, 황푸강 동쪽 강변에 있는 쇼핑몰이에요. 난징동루역에서 2호선으로 한 정거장 이동해 루자주이역에서 내려요.',history:'2002년에 문을 연 루자주이의 초기 대형 쇼핑몰이에요. 주변 빌딩 사이를 잇는 보행육교에서는 상하이의 높은 건물을 가까이서 볼 수 있어요.',points:['점심은 6층에서 골라요. 볶음요리를 여럿이 나눠 먹으려면 페이다추, 새우 딤섬과 찐빵을 조금씩 주문하려면 점도덕이 편해요.','식사 후 원형 보행육교(明珠环)에서 다음 목적지인 동방명주를 찾아보세요.'],places:['fei','dim'],sources:'ref_mall ring fei dim'},
 pearl:{about:'분홍빛 구슬을 꿰어 놓은 듯한 높이 468m의 방송탑이에요. 우리 일정은 탑 아래의 상하이 도시역사발전진열관을 둘러보는 코스예요.',history:'1980년대 상하이에 고층 건물이 늘자 텔레비전 신호가 가려졌어요. 더 높은 방송탑을 짓기로 하고 1991년에 공사를 시작해 1995년 5월 1일 정식 방송 신호를 송출했어요.',points:['육교에서 사진을 한 장 남겨요. 탑 전체를 담고, 가장 눈에 띄는 두 개의 큰 구를 아이들과 찾아보세요.','전시관에서는 옛 거리와 가게를 재현한 장면, 옛 교통수단 전시 구역 车马春秋를 찾아봐요. “아까 탄 자기부상열차와 어떤 점이 다를까?” 하고 물어봐도 좋아요.'],places:['disney','dim'],sources:'pearl history'},
 tower:{about:'상하이타워 엘리베이터를 타고 52층에 내리면 책장 너머로 황푸강이 보이는 서점이 있어요.',history:'상하이타워 52층을 서점과 전망 공간으로 꾸몄어요. 중국어 책과 외국어 책을 한곳에서 보고, 창밖으로 루자주이와 황푸강을 내려다볼 수 있어요.',points:['흰 아치 사이로 걸어간 뒤 검은 서가 쪽과 분위기를 비교해 보세요. 아이 눈높이에서 아치 너머로 사진을 찍기 좋아요.','창가에서 황푸강이 휘는 구간을 찾아보세요. 오늘 저녁에 우리가 서 있을 와이탄은 강 건너편이에요.'],places:['books'],sources:'ref_bookGov book'},
 tunnel:{about:'푸동에서 와이탄으로 넘어가는 짧은 강 밑 터널이에요. 투명한 무인 객차에 타면 벽과 천장을 따라 조명이 이어져요.',history:'와이탄과 푸동 사이를 오가는 보행자를 위해 황푸강 아래에 통로를 냈어요. 지금은 자동으로 달리는 객차에 빛과 소리를 더해, 강을 건너는 시간 자체를 구경거리로 만들었어요.',points:['상하이타워에서 출발할 때는 푸동 입구(滨江大道2789号)를 찍으세요. 반대편 와이탄 입구를 목적지로 찍으면 강부터 건너라고 나와요.','객차 안에서 아이들과 조명 색이 바뀌는 것을 봐요. 내린 뒤 천이광장 북쪽 출구에서 강변으로 올라가면, 조금 전까지 있던 푸동이 눈앞에 보여요.'],places:['victor'],sources:'tunnel tunneladdr'},
 bund:{about:'와이탄은 황푸강 서쪽 강변 산책로예요. 강을 바라보면 오늘 다녀온 푸동이, 돌아서면 오래된 석조 건물들이 보여요.',history:'배를 통한 무역이 커지면서 강변에 은행과 세관 건물이 들어섰어요. 오늘도 큰 시계로 알아볼 수 있는 해관대루(海关大楼)는 1927년에 완공됐어요.',points:['천이광장 가까운 강변에서 두 건물을 찾아보세요. 분홍색 구가 있는 탑이 동방명주, 몸통이 비틀린 높은 빌딩이 52층 서점에 갔던 상하이타워예요.','강변을 남쪽으로 조금 더 걸을 수 있다면 옛 세관 시계탑을 찾아봐요. 추우면 난징동루 초입 피스 호텔에서 실내로 들어갈 수 있어요.'],places:['victor','crab','yang'],sources:'bund ref_altb victor'},
 dinner1:{about:'저녁 식당은 가족 계획에 적힌 세 곳이 후보예요. 와이탄에서 어느 방향으로 걸어갈지에 따라 고르면 편해요.',history:'상하이에서 즐겨 먹는 성젠(生煎)은 속을 채운 만두를 팬에 구워 바닥을 바삭하게 만든 음식이에요. 이날 후보에는 상하이식 만두와 게국수, 중국 동북 지방 요리가 있어요.',points:['바로 난징동루로 들어가면 양스덤플링, 강변을 남쪽으로 더 걷고 싶으면 셰자다위안, 호텔 가까이에서 여럿이 요리를 나누려면 둥베이런자를 골라요.'],places:['yang','crab','dongbei'],sources:'yang crabmenu dongmenu'},
 nanjing:{about:'와이탄에서 호텔 쪽으로 들어오는 보행자 거리예요. 간판 불빛을 보며 걷다가 시간이 맞으면 꼬마 관광차에 타는 일정이에요.',history:'상하이가 무역항으로 커지면서 난징루에 큰 백화점과 식품점들이 자리 잡았어요. 지금도 융안백화점(永安百货) 같은 오랜 상호가 남아 있어요.',points:['꼬마 관광차를 발견하면 정류장의 운행 안내를 먼저 보세요. 엑셀의 20시는 우리 산책 시각이고, 12월 26일 막차 시각은 현장에서 확인해야 해요.','호텔을 지나 더 걸을 힘이 있다면 난징동루 636호에서 전통 떡을, 720호에서 먹거리 선물을 구경해요. 아이들이 졸리면 쇼핑은 마지막 날로 넘겨요.'],places:['shen','candy'],sources:'road walk shen'},
};
function guideSources(keys) {return keys.split(' ').map(key=>placeReferences[key]);}
function placeInfo(id,stopId){
 const guide=placeGuides[id];
 const options=(guide.places||[]).map(key=>{
  const [name,where,cn,addr,why,refs,order]=nearbyPlaces[key];
  return '<details class="near-shop"><summary><span class="name"><strong>'+H(name)+'</strong><small>'+H(where)+'</small></span></summary><div class="near-info">'+address({cn,addr})+'<p>'+H(why)+'</p>'+diningPanel(key)+(order?btn('food',order,'메뉴와 주문 열기'):'')+sourceLinks(guideSources(refs))+'</div></details>';
 }).join('');
 const phrases=(guide.phrases||[]).map(([ko,cn])=>'<details class="phrase"><summary>'+H(ko)+'</summary><p lang="zh-CN" class="phrase-cn">'+H(cn)+'</p>'+speechControls(cn)+btn('copy',cn,'중국어 복사','lite')+'</details>').join('');
 const story=guide.history?'<h3>'+H(guide.historyTitle||(id==='dinner1'?'음식 이야기':'이곳의 이야기'))+'</h3><p>'+H(guide.history)+'</p>':'';
 /* 여기서 볼 것 → 같은 건물 안 → 걸어서 들를 곳(도보 확인) → 주변 후보(가는 길 확인 필요) → 따로 시간을 내서 갈 곳 → 다음 일정.
    분류는 ‘이 일정 → 후보’ 한 쌍마다 따로 해요(v27.js의 pairInfo). 근거가 없는 쌍은 ‘확인 필요’예요. */
 const rows=typeof stopPairs==='function'?stopPairs(id):(guide.places||[]).filter(k=>nearbyPlaces[k]).map(k=>({destination:k,label:'주변 후보 · 가는 길 확인 필요',detail:''}));
 const vday=stopId?days.findIndex(d=>d.items.some(i=>i.id===stopId)):-1;
 const opt=(r,ate)=>{const key=r.destination,[name,where,cn,addr,why,refs,order]=nearbyPlaces[key],kind=(typeof PAIR_KIND!=='undefined'&&PAIR_KIND[r.label])||'check';return '<details class="near-shop" data-pair="'+kind+'" data-key="'+key+'"><summary><span class="name"><strong>'+H(name)+'</strong><small>'+H(where)+(ate?' · '+H(ate):'')+'</small>'+(r.detail?'<span class="pair-tag pair-'+kind+'">'+H(r.detail)+'</span>':'')+'</span></summary><div class="near-info">'+address({cn,addr})+'<p>'+H(why)+'</p>'+diningPanel(key)+btn(food[key]?'food':'near',order||key,food[key]||order?'메뉴와 주문 열기':'지점 상세 열기')+sourceLinks(guideSources(refs))+'</div></details>'};
 const labels=[...new Set(rows.map(r=>r.label))].filter(l=>l!=='저녁 식당');
 const nearHTML=labels.map(l=>'<h3 class="plan-group" data-group="'+((typeof PAIR_KIND!=='undefined'&&PAIR_KIND[l])||'check')+'">'+H(l==='같은 건물'?'같은 건물 안':l)+'</h3>'+(l.startsWith('주변 후보')?'<p class="muted walk-note">걷는 길과 걸리는 시간, 유모차로 가는 길은 확인한 자료가 없어요. 장소명을 복사해 지도 앱에서 길을 확인해 주세요.</p>':'')+(()=>{const g=rows.filter(r=>r.label===l);/* 다른 날 먹은 식당은 같은 묶음 안에서 뒤로(기존 방식) */if(vday<0||typeof ateOrder!=='function')return g.map(r=>opt(r,'')).join('');return ateOrder(g.map(r=>r.destination),vday).map(o=>opt(g.find(r=>r.destination===o.id),o.why)).join('')})()).join('');
 const next=stopId&&typeof nextStopLine==='function'?nextStopLine(stopId):'';
 return '<section class="place-story"><h3>'+H(guide.aboutTitle||'어떤 곳인가요?')+'</h3><p>'+H(guide.about)+'</p>'+story+(officialPlaces[id]?sourceLinks(guideSources(officialPlaces[id]),'장소 설명 · 공식 자료'):'')+visitorPanel(id)+'<h3>'+H(guide.pointsTitle||'여기서 볼 것')+'</h3><ul>'+guide.points.map(point=>'<li>'+H(point)+'</li>').join('')+'</ul>'+phrases+nearHTML+next+(guide.sources?sourceLinks(guideSources(guide.sources)):'')+'</section>';
}

/* 중국어 듣기 — 기기에 저장된 중국어 음성으로만 읽어요.
   음성이 없거나 늦게 잡혀도 화면의 중국어 문장과 복사 버튼은 그대로 쓸 수 있어요.
   상태: 음성 확인 중 / 기기 음성을 찾지 못함 / 재생 시작 실패 / 브라우저가 음성 읽기를 지원하지 않음 */
let currentReading = null;
let speechSeq = 0;
const SPEECH_WAIT_MS = 5000, SPEECH_START_MS = 4000;
const speechHelp = '기종에 따라 메뉴 이름이 달라요. 휴대폰 설정에서 “텍스트 음성 변환”을 검색해 보세요. 음성 데이터 목록에 중국어(중국)가 있으면 내려받은 뒤 여행수첩으로 돌아와 다시 시도해 주세요. 메뉴 이름은 휴대폰마다 조금 달라요.';
function speechControls(text) {
  return '<div class="speech-actions"><button type="button" class="btn" data-speak="'+H(text)+'" aria-pressed="false">중국어로 듣기</button><span class="speech-status" role="status"></span><button type="button" class="lite speech-retry" data-speak-retry hidden>다시 시도</button><details class="speech-help" hidden><summary>음성 설정 도움말</summary><p>'+H(speechHelp)+'</p></details></div>';
}
function selectMandarin(voices) {
  const tags=['zh-cn','zh-hans-cn','cmn-cn','cmn-hans-cn','zh-hans','cmn','zh','zh-sg','zh-hans-sg','cmn-hans'];
  const local=(voices||[]).filter(v=>v.localService===true);
  for(const tag of tags){
    const voice=local.find(v=>String(v.lang||'').replace(/_/g,'-').toLowerCase()===tag);
    if(voice)return voice;
  }
  return null;
}
/* 듣지 못할 때의 안내: 주문서 화면과 그 밖의 회화를 구분해요 */
function speechFallback(button) {
  return '이 휴대폰에서는 지금 중국어를 읽어 드릴 수 없어요. 아래 중국어를 직원에게 보여주세요.';
}
function speechUI(button, state, message) {
  const box=button.parentElement;
  const status=box.querySelector('.speech-status'), retry=box.querySelector('.speech-retry'), help=box.querySelector('.speech-help');
  const failed=state==='novoice'||state==='starterror'||state==='unsupported';
  button.textContent=state==='playing'||state==='checking'?'멈추기':'중국어로 듣기';
  button.setAttribute('aria-pressed',String(state==='playing'||state==='checking'));
  box.dataset.state=state;
  if(status)status.textContent=message||'';
  if(retry)retry.hidden=!(state==='novoice'||state==='starterror');
  if(help)help.hidden=!failed;
  /* 읽어 주지 못할 때는 바로 아래에 큰 중국어 문장과 복사 버튼을 보여줘요 */
  let show=box.querySelector('.speech-show');
  if(failed&&!show){show=document.createElement('div');show.className='speech-show';show.innerHTML='<div class="speech-big" lang="zh-CN"></div><button type="button" class="btn subbtn" data-act="copy">중국어 복사</button>';show.querySelector('.speech-big').textContent=button.dataset.speak;show.querySelector('button').dataset.id=button.dataset.speak;(status||button).after(show);}
  if(show)show.hidden=!failed;
}
function stopReading(state='idle', message='') {
  if (!currentReading) return;
  const reading=currentReading;
  currentReading=null; speechSeq++;
  clearTimeout(reading.timer); clearInterval(reading.poll);
  if(reading.voiceListener)try{reading.engine.removeEventListener('voiceschanged',reading.voiceListener);}catch{}
  try{reading.engine.cancel();}catch{}
  if(reading.button.isConnected)speechUI(reading.button,state,message);
}
function readMandarin(button) {
  const wasPlaying=currentReading?.button===button;
  stopReading();
  if(wasPlaying)return;
  const engine=window.speechSynthesis;
  if(!engine || !window.SpeechSynthesisUtterance){
    speechUI(button,'unsupported','이 브라우저는 음성 읽기를 지원하지 않아요. '+'아래 중국어를 직원에게 보여주세요.');
    return;
  }
  const parts=button.dataset.speak.trim().replace(/　2([份只])/g,' 两$1').split(/\n+/).filter(Boolean);
  const reading={button,engine,timer:0,poll:0,voiceListener:null,started:false};
  const seq=++speechSeq;
  currentReading=reading;
  const live=()=>currentReading===reading && seq===speechSeq;
  speechUI(button,'checking','중국어 음성을 확인하고 있어요.');
  let index=0;
  function speakPart(voice){
    if(!live())return;
    if(index===parts.length){stopReading('idle','끝까지 읽었어요.');return;}
    const utterance=new window.SpeechSynthesisUtterance(parts[index++]);
    utterance.voice=voice;utterance.lang=voice.lang;utterance.rate=0.9;
    utterance.onstart=()=>{if(live()){clearTimeout(reading.timer);speechUI(button,'playing','중국어를 읽고 있어요.');}};
    utterance.onend=()=>{if(!live())return;clearTimeout(reading.timer);speakPart(voice);};
    utterance.onerror=e=>{if(!live())return;/* 전화·다른 앱·시스템이 읽기를 끊었을 때: 재생 중 표시를 풀고 바로 다시 들을 수 있게 해요(음성이 없다는 안내는 띄우지 않아요). 앱이 먼저 멈춘 뒤에 온 알림은 위의 live()에서 걸러져요. */if(e&&(e.error==='canceled'||e.error==='interrupted')){stopReading('idle','읽기가 중간에 멈췄어요. ‘중국어로 듣기’를 누르면 처음부터 다시 읽어요.');return;}stopReading('starterror',speechFallback(button));};
    clearTimeout(reading.timer);
    reading.timer=setTimeout(()=>{if(live())stopReading('starterror',speechFallback(button));},SPEECH_START_MS);
    try{engine.speak(utterance);}catch{stopReading('starterror',speechFallback(button));}
  }
  /* 음성 목록이 늦게 도착하는 기기가 있어요. voiceschanged와 주기 확인으로 SPEECH_WAIT_MS까지 기다려요.
     늦게 도착한 이벤트가 겹쳐도 재생은 한 번만 시작해요. */
  function startIfReady(){
    if(!live() || reading.started)return;
    let voice=null;
    try{voice=selectMandarin(engine.getVoices());}catch{}
    if(!voice)return;
    reading.started=true;
    clearInterval(reading.poll);clearTimeout(reading.timer);
    if(reading.voiceListener){try{engine.removeEventListener('voiceschanged',reading.voiceListener);}catch{}reading.voiceListener=null;}
    speakPart(voice);
  }
  reading.voiceListener=startIfReady;
  try{engine.addEventListener('voiceschanged',startIfReady);}catch{}
  reading.poll=setInterval(startIfReady,250);
  reading.timer=setTimeout(()=>{if(live()&&!reading.started)stopReading('novoice',speechFallback(button));},SPEECH_WAIT_MS);
  startIfReady();
}
/* ‘다시 시도’와 설정에서 돌아왔을 때: 최신 음성 목록만 다시 읽어요. 재생은 사용자가 ‘중국어로 듣기’를 누를 때 시작해요. */
function recheckMandarin(box) {
  const button=box.querySelector('[data-speak]');
  if(!button || currentReading?.button===button)return;
  const engine=window.speechSynthesis;
  if(!engine || !window.SpeechSynthesisUtterance)return;
  let voice=null;
  try{voice=selectMandarin(engine.getVoices());}catch{}
  if(voice)speechUI(button,'idle','중국어 음성을 찾았어요. ‘중국어로 듣기’를 눌러 주세요.');
  else speechUI(button,'novoice','아직 기기에서 중국어 음성을 찾지 못했어요. '+'아래 중국어를 직원에게 보여주세요.');
}
// 첫 탭 전에 브라우저가 설치된 음성을 미리 읽도록 요청해요.
try{window.speechSynthesis?.getVoices();}catch{}
document.addEventListener('click',e=>{
  const retry=e.target.closest('[data-speak-retry]');
  if(retry){recheckMandarin(retry.parentElement);return;}
  const button=e.target.closest('[data-speak]');if(button)readMandarin(button);
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){stopReading();return;}
  document.querySelectorAll('.speech-actions[data-state="novoice"], .speech-actions[data-state="starterror"]').forEach(recheckMandarin);
});
document.addEventListener('toggle',e=>{if(!e.target.open && currentReading && e.target.contains(currentReading.button))stopReading();},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopReading();});

const rideSteps = [
  ['푸동 T1에서 매표소 찾기', '磁浮 · Maglev', '입국심사와 수하물 수령, 세관을 지난 뒤 도착장에서 磁浮 / Maglev 표지를 따라가요. 터미널 연결 통로의 2층 자기부상열차역에서 售票处(매표소)를 찾으세요.', '请问，磁浮列车售票处怎么走？', '자기부상열차 매표소가 어디예요?'],
  ['롱양루행 편도표 사기', '龙阳路 · 单程票', '창구에 가족의 당일 탑승권을 보여주고 일반석 편도를 요청해요. 기본 50위안, 본인 당일 항공권 할인 적용 시 40위안이에요. 키 130㎝ 이하 어린이는 승객 1명당 최대 2명까지 무료라 아이들과 함께 창구에서 필요한 표 수를 확인하세요. 위안화 현금이나 안내된 카드로 결제해요.', '您好，我们一共七个人，有小朋友。想买到龙阳路的磁浮单程普通票。这是今天的登机牌，请问需要买几张票？', '일행은 아이 포함 7명이에요. 오늘 탑승권으로 롱양루행 일반 편도표를 몇 장 사면 될까요?'],
  ['자기부상열차 탑승 · 종점 하차', '龙阳路 · Longyang Road', '발권한 표를 준비하고 磁浮 표지 쪽 보안검색·개찰을 거쳐 롱양루행 승강장으로 가요. 중간 정차 없이 약 8분 뒤 종점 龙阳路에서 모두 내려요. 이곳에서 지하철로 바꿔 타요.'],
  ['롱양루에서 지하철표 사기', '地铁 2号线 · Metro Line 2', '자기부상열차 개찰구 밖으로 나와 초록색 2号线 표지를 따라 지하철 입구로 가요. 앞에서 산 일반 자기부상열차 편도표는 여기까지예요. 지하철 발매기에서 2号线 → 南京东路 → 승차권 수량 → 결제 순으로 선택해요. 기계가 낯설면 서비스센터에 아래 문장을 보여주세요. 지하철표는 내릴 때까지 보관하세요.', '我们要去南京东路站。请问怎么买地铁单程票？', '난징동루역으로 가는 지하철 편도표는 어떻게 사나요?'],
  ['2호선 시내 방향 · 여섯 번째 역', '世纪公园 → … → 陆家嘴 → 南京东路', '승강장에서 다음 역이 世纪公园(세기공원)인지 확인해요. 서쪽 종점 표기는 蟠祥路·国家会计学院이에요. 世纪公园 → 上海科技馆 → 世纪大道 → 浦东南路 → 陆家嘴 → 南京东路 순서예요. 루자주이를 지난 다음 역에서 내려요.', '请问，这是去南京东路方向的二号线吗？', '이쪽이 난징동루로 가는 2호선인가요?'],
  ['난징동루에서 호텔 입구까지', '南京东路站 → 山西南路200号', '유모차 두 대는 역 안의 无障碍电梯(엘리베이터) 표지를 따라 2번 출구 쪽 지상으로 올라가세요. 지상에서는 난징동루 보행가를 인민광장 방향으로 걸어 山西南路(산시난루)에서 200번지 南京饭店 간판을 찾아요. 계단을 이용할 일행은 호텔과 가까운 1번 출구에서 약 100m예요. 합류 장소는 호텔 로비예요.', '请问，去山西南路200号的南京饭店怎么走？我们推着婴儿车。', '유모차를 끌고 산시난루 200번지 난징호텔로 가려면 어떻게 가나요?']
];
/* 단계의 뜻 이름(사진·안내를 순번이 아니라 이 이름으로 연결해요). rideSteps와 같은 순서로 한 줄씩 적어요. */
const rideStepIds = ['pvg-sign','pvg-ticket','maglev-board','longyang-transfer','metro-city','nanjing-exit'];
const rideLinks = [
 ['상하이공항 · 자기부상열차 요금', 'https://www.shanghaiairport.com/cxf/'],
 ['운영사 안내 인용 · 탑승권 할인과 어린이 기준', 'https://www.shjzzjf.net/lhbt/12114.html'],
 ['자기부상열차 공항 매표소', 'https://www.travelchinaguide.com/cityguides/shanghai/transportation/maglev-ticket.htm'],
 ['상하이시 · 지하철 발권과 결제', 'https://english.shanghai.gov.cn/en-TravelYourWay/20251010/6f1beb560360472b8edaffd6187f4988.html'],
 ['고덕지도 · 2호선 정차역', 'https://amap-pc-ssr.amap.com/ssr/subway/shanghai-3100'],
 ['난징동루역 · 출구와 엘리베이터 안내', 'https://metroman.cc/cities/shanghai/stations/east-nanjing-road/guide'],
 ['고덕지도 · 호텔과 1번 출구', 'https://www.amap.com/place/B0FFIS2CPT']
];
function sourceLinks(links,label='출처 보기') {
  return '<details class="field-sources"><summary>'+H(label)+'</summary>' + links.map(([title,url])=>'<p><a target="_blank" rel="noopener" href="'+H(url)+'">'+H(title)+'</a></p>').join('')+'</details>';
}
function routeGuide(includeStopInfo=false) {
  const steps=rideSteps.map(([title,sign,description,chinese,korean],index)=>'<li class="ride-step" data-step="'+rideStepIds[index]+'"><h3>'+H(title)+'</h3><div class="ride-sign">'+H(sign)+'</div><p>'+H(description)+'</p>'+(chinese?'<details class="phrase"><summary>직원에게 물어보기</summary><div class="phrase-cn" lang="zh-CN">'+H(chinese)+'</div><p>'+H(korean)+'</p>'+speechControls(chinese)+btn('copy',chinese,'중국어 복사','lite')+'</details>':'')+'</li>').join('');
  return '<p class="kicker">12월 26일 · 공항에서 숙소까지</p><h2>자기부상열차로 호텔 가기</h2><p class="route-lede">푸동 T1 → 롱양루 환승 → 난징동루 → 호텔</p>'+(includeStopInfo?'<details class="rail-visit"><summary>자기부상열차 이야기 · 관람 포인트 · 롱양루 전시관</summary>'+placeInfo('maglev','maglev')+'</details>':'')+'<ol class="ride-list">'+steps+'</ol>'+address({cn:'上海南京路步行街锦江都城南京饭店',addr:hotel.addr})+sourceLinks(rideLinks,'교통 정보 출처');
}
const lunchShops={
  fei:{address:'上海市浦东新区陆家嘴西路168号正大广场6楼',links:[['고덕지도 · 페이다추 정대광장점','https://www.amap.com/place/B0JKLK451D'],['지점 메뉴 안내','https://you.ctrip.com/food/2/136412786.html']]},
  dim:{address:'上海市浦东新区陆家嘴西路168号正大广场西区6楼614室',links:[['고덕지도 · 점도덕 정대광장점','https://www.amap.com/place/B0FFLNM3AW'],['지점 메뉴 안내','https://gs.ctrip.com/html5/you/foods/fooddetail/2/25032179.html']]}
};
const mealRequests=[['아이용 그릇과 숟가락 주세요','麻烦给小朋友拿一下小碗和勺子。'],['맵지 않은 요리가 어떤 건지 알려주세요','请问这些菜里哪些不辣，适合小朋友吃？']];
const mealDrafts=new Map();
function draftFor(id) {
  if (mealDrafts.has(id)) return mealDrafts.get(id);
  let saved={};
  try { saved=JSON.parse(localStorage.getItem('shMealDraft:'+id)) || {}; } catch {}
  const draft={quantities:food[id][3].map(([cn])=>{
    const n=saved.quantities?.[cn];return Number.isInteger(n)&&n>=0&&n<=99?n:0;
  }),requests:mealRequests.map(([,cn])=>saved.requests?.includes?.(cn)===true)};
  mealDrafts.set(id,draft);return draft;
}
function saveDraft(id) {
  const draft=draftFor(id);
  const quantities=Object.fromEntries(food[id][3].map(([name],i)=>[name,draft.quantities[i]]));
  const requests=mealRequests.filter((_,i)=>draft.requests[i]).map(([,cn])=>cn);
  try {localStorage.setItem('shMealDraft:'+id,JSON.stringify({quantities,requests}));} catch {}
}
function makeOrder(id) {
  const draft=draftFor(id), lines=[];
  food[id][3].forEach(([cn,,unit],i)=>{if(draft.quantities[i]>0)lines.push(cn+'　'+draft.quantities[i]+(unit||'份'));});
  if (!lines.length) return '';
  const requests=mealRequests.filter((_,i)=>draft.requests[i]).map(([,cn])=>cn);
  return ['您好，我们想点以下菜品：',...lines,'',...requests,'谢谢！'].join('\n');
}
function orderEditor(id) {
  const draft=draftFor(id);
  const rows=food[id][3].map(([cn,ko,unit,koUnit],i)=>'<div class="dish"><div><b>'+H(ko)+(koUnit?' ('+H(koUnit)+')':'')+'</b><small lang="zh-CN">'+H(cn)+'</small></div><div class="stepper"><button type="button" data-delta="-1" data-index="'+i+'" aria-label="'+H(ko)+' 수량 줄이기" '+(!draft.quantities[i]?'disabled':'')+'>−</button><input class="dish-qty" data-index="'+i+'" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" aria-label="'+H(ko)+' 수량" value="'+draft.quantities[i]+'"><button type="button" data-delta="1" data-index="'+i+'" aria-label="'+H(ko)+' 수량 늘리기" '+(draft.quantities[i]===99?'disabled':'')+'>＋</button></div></div>').join('');
  const requests=mealRequests.map(([ko],i)=>'<label class="request"><input type="checkbox" data-request="'+i+'" '+(draft.requests[i]?'checked':'')+'>'+H(ko)+'</label>').join('');
  return '<h3 class="section">메뉴와 수량</h3><p class="muted">메뉴별 수량을 골라 주세요. 기본 단위는 1인분 또는 한 접시(份)예요. 오늘 판매하는 메뉴와 가격은 매장에서 확인하세요.</p>'+rows+'<h3 class="section">함께 전할 말</h3>'+requests+'<button class="btn present-order" data-act="showOrder" data-id="'+H(id)+'" '+(!makeOrder(id)?'disabled':'')+'>점원에게 보여주기</button>';
}
function updateQuantity(target,delta) {
  if (sheet?.[0]!=='food') return;
  const id=sheet[1], i=Number(target.dataset.index), draft=draftFor(id);
  const group=target.closest('.stepper'), input=group.querySelector('input');
  const value=delta===0?Number(input.value.replace(/[^0-9]/g,'').slice(0,2)):draft.quantities[i]+delta;
  const qty=Math.max(0,Math.min(99,value));draft.quantities[i]=qty;
  if(delta!==0 || input.value!=='' && input.value!==String(qty))input.value=String(qty);
  group.querySelector('[data-delta="-1"]').disabled=qty===0;
  group.querySelector('[data-delta="1"]').disabled=qty===99;
  el('body').querySelector('.present-order').disabled=!draft.quantities.some(n=>n>0);
  saveDraft(id);
}
document.addEventListener('input', e=>{if(e.target.classList?.contains('dish-qty'))updateQuantity(e.target,0);});
document.addEventListener('change', e=>{
  if(e.target.classList?.contains('dish-qty') && e.target.value==='')e.target.value='0';
  if(e.target.dataset?.request===undefined || sheet?.[0]!=='food')return;
  draftFor(sheet[1]).requests[Number(e.target.dataset.request)]=e.target.checked;saveDraft(sheet[1]);
});
document.addEventListener('click', e=>{const t=e.target.closest('[data-delta]');if(t)updateQuantity(t,Number(t.dataset.delta));});

function flightPanel() {
  return '<section class="flight-card" aria-label="항공편 요약"><p class="kicker">12.26 토요일 · 대한항공 KE881</p><div class="flight-times"><div><strong>08:25</strong><span>인천 ICN · T2</span></div><span aria-hidden="true">→</span><div><strong>09:45</strong><span>상하이 푸동 PVG · T1</span></div></div><p>예정 비행시간 <b>2시간 20분</b> · 상하이는 한국보다 1시간 느려요.</p><p>가족 항공편표 기준 · 예정 기종 A350-900 · 기내식 포함. 당일 탑승구와 탑승 마감 시각은 탑승권과 전광판에서 확인해요.</p></section>';
}
Object.assign(nearbyPlaces,{
  weishui:['웨이수이위안','강변 점심 후보 · 방생교 옆','渭水园','上海市青浦区朱家角镇北大街182号','북대가를 걷다가 바로 들어갈 수 있는 식당이에요. 메뉴와 수량을 담아 점원에게 보여주세요.','weishui','weishui'],
  firstTea:['강남제일다루','전통 찻집 · 북대가','江南第一茶楼','上海市青浦区朱家角镇北大街208号','청나라 말기에 문을 연 찻집이에요. 강을 보는 위층 자리를 원하면 계단과 유모차를 어디에 둘지 먼저 물어보세요.','canal teas'],
  apoTea:['아포차루','전통 찻집 · 동정가','阿婆茶楼','上海市青浦区朱家角镇东井街122号','쌀가게로 쓰던 집을 찻집으로 바꾼 곳이에요. 물길이 만나는 지점에 있어, 외관만 둘러보기에도 좋아요.','teas'],
  sauce:['한다룽 장원','먹거리 기념품 · 북대가','涵大隆酱园','上海市青浦区朱家角镇北大街287号','1886년에 문을 연 절임 가게예요. 문 양옆의 커다란 검은 글자 酱园을 찾고, 안에서는 현지 채소 절임(酱菜)을 구경해요.','jiang'],
  huxin:['호심정 찻집','전통 찻집 · 구곡교 한가운데','湖心亭茶楼','上海市黄浦区豫园老街257号','다리를 건너면 만나는 찻집이에요. 저녁 시간이 빠듯하면 물가에서 지붕이 비치는 풍경만 보고 BFC로 걸어가도 좋아요.','huxin huxinaddr'],
  laoji:['라오지탕','저녁 · BFC몰 남구 4층','老吉堂(外滩金融中心店)','上海市黄浦区中山东二路600号BFC外滩金融中心南区4楼S415','상하이 향토요리를 차리는 곳이에요. 이 지점 방문기에 나온 생선튀김과 술에 재운 민물게를 메뉴에 넣었어요. 민물게의 당일 판매 여부와 한 마리 가격은 주문 전에 확인하세요.','bfc laocrab laofish','laoji'],
  paris:['라 파리지엔','빵집 · BFC몰 남구 1층','巴黎蜜语(BFC外滩金融中心店)','上海市黄浦区中山东二路600号BFC外滩金融中心南区1楼','저녁 예약을 기다리거나 실내에서 간식을 포장할 때 찾기 좋은 프랑스식 베이커리예요.','bfc'],
  artShop:['푸싱예술센터 아트숍','디자인 기념품 · 푸싱예술센터','复星艺术中心艺术商店','上海市黄浦区中山东二路600号复星艺术中心','센터 건물을 본뜬 책갈피 같은 디자인 상품이 있어요. 일요일 센터 관람은 18시에 끝나니 저녁 식사 전에 도착한 경우에만 입점 가능 여부를 물어보세요.','artshop curtain']
});
Object.assign(lunchShops,{
  weishui:{address:nearbyPlaces.weishui[3],links:guideSources('weishui')},
  laoji:{address:nearbyPlaces.laoji[3],links:guideSources('bfc laofish laocrab')}
});
Object.assign(placeGuides,{
  depart:{
    aboutTitle:'공항에 도착하면',about:'05:00 집 출발, 06:00 인천 T2 도착이 가족 계획이에요. 와이파이도시락 수령은 1층 3번 출입구 옆(06:00부터), 항공사 수속은 3층 출국장에서 해요. 07:00 아침은 라운지를 이용하는 일행과 간식을 먹는 일행으로 나눠요.',
    pointsTitle:'탑승 전에 잠깐 볼 곳',points:['보안검색 전 · 3층 일반구역 6·7번 출입구 부근에서 천장에 매달린 ‘그레이트 모빌’을 찾아봐요. 지나가는 길에 아이들과 올려다보기 좋아요.','보안검색 후 · 3층 232번 게이트 근처에 어린이 놀이시설이 있어요. 탑승구가 이쪽이면 들르고, 멀면 우리 게이트 창가에서 비행기에 짐을 싣는 차나 비행기를 밀어주는 차를 찾아봐요.','라운지와 놀이시설로 나뉠 때는 탑승권에 나온 게이트와 만날 시각을 먼저 정해요. 08:25는 비행기 출발 시각이에요.'],sources:'wifi mobile icnplay'
  },
  flightout:{
    aboutTitle:'기내에서 아이들과',about:'인천에서 상하이까지 서쪽으로 날아가요. 아이에게 “한국 시계로 지금 10시 45분인데, 여기서는 몇 시일까?” 하고 현지 시각을 맞춰보세요.',
    pointsTitle:'푸동 도착 후 보이는 순서',points:['入境检查(입국심사) → 行李提取(수하물 찾기) → 海关(세관) 순서로 이동해요. 유모차 인도 위치는 탑승 전에 대한항공 직원에게 확인해 두세요.','T1 국제선 도착 출구 통로 곁의 분홍색 푸동 관광안내대에서 한국어 안내책자를 찾아봐요. 아이들과 오늘 갈 동방명주를 책자에서 먼저 찾아볼 수 있어요.','전철을 좋아하는 아이들에게는 공항에서 타는 자기부상열차가 첫 체험이에요. 도착이 늦으면 안내대는 지나가고 磁浮 / Maglev 표지를 따라가요. 아래에 매표부터 호텔 입구까지의 안내가 있어요.'],sources:'pvg'
  },
  breakfast2:{
    aboutTitle:'08시 호텔에서',about:'객실 예약은 조식 불포함이에요. 가족 계획표에 적힌 추가 금액은 성인 1인 98위안이에요. 프런트에서 오늘 요금과 어린이 요금을 확인하고 식사해요.',
    pointsTitle:'출발 전',points:['09:00 로비에서 전원 합류해요. 두 차량으로 나뉘면 두 기사에게 같은 하차 지점을 보여주세요.'],phrases:[['아이들 조식 요금 묻기','请问，今天成人和小朋友的早餐分别多少钱？']]
  },
  gozhou:{
    aboutTitle:'기사에게 보여줄 목적지',about:'호텔에서 주가각 북측 과식원 주차장 부근으로 가요. 호텔에서 약 50분은 계획표 예상치예요. 과식원 주소는 西井街111号이고, 골목 안까지 차량이 들어가는지는 기사가 확인해요.',
    pointsTitle:'두 차량이 같은 곳에 내리려면',points:['배차할 때 탑승객 7명, 유모차 2대라고 전해요. 기사 포함 좌석 수와 짐칸을 확인하고 한 대가 어려우면 두 대로 나눠요.','각 차에 같은 중국어 문장을 보내고 과식원 매표소 앞을 만날 곳으로 정해요. 마을 전체 이름만 찍으면 다른 쪽 입구에 내릴 수 있어요.'],
    phrases:[['북측 과식원 쪽 하차 요청','请送我们到朱家角古镇北侧、靠近课植园的停车场。我们在课植园售票处碰面。'],['7명과 유모차 2대가 들어가나요?','我们有七位乘客，还有两辆折叠婴儿车。请问这辆车能坐下吗？后备箱放得下吗？']],sources:'canal'
  },
  garden:{
    about:'과식원은 1912년부터 조성된 마씨 가문의 개인 정원이에요. ‘课’는 공부, ‘植’은 농사를 뜻해요. 한 집 안에 공부하는 공간과 작물을 기르는 정원을 함께 두었어요.',
    history:'강남의 전통 정원에서는 정자와 연못, 바위산을 서로 다른 각도에서 보도록 길을 냈어요. 이곳에서는 20세기 초 건축 장식도 함께 볼 수 있어요.',
    points:['10:00부터 30~40분 산책해요. 시 안내 기준 정원 입장료는 20위안이에요. 아이 표는 매표소에서 확인하세요.','연못가에서 정자 지붕과 물에 비친 지붕을 같이 찾아봐요. 돌아 나올 때는 북대가로 걷기 전에 课植园码头(과식원 선착장) 표지를 찾으세요.'],places:['apoTea'],sources:'canal'
  },
  boat:{
    aboutTitle:'두 척 모두 같은 편도 코스로',about:'과식원 선착장(课植园码头)에서 A코스 편도표를 사요. 과식원에서 출발해 방생교를 지나 북대가에서 내려요. 공식 안내는 약 15분, 한 척 200위안이에요. 영유아 포함 최대 6명이라 가족 7명은 두 척, 합계 400위안이에요.',
    pointsTitle:'표 사기부터 다시 만나기까지',points:['매표 전 접은 유모차 두 대를 실을 수 있는지 먼저 물어요. 어렵다면 어른 한 명이 유모차와 함께 육로로 가는 안을 정한 뒤 필요한 배 수를 다시 계산해요.','모두 탄다면 4명과 3명으로 나눠 각 배에 보호자가 함께 타요. 아이들과 노가 물을 미는 모습, 다리의 돌 아치가 가까워지는 모습을 보세요.','두 팀 모두 北大街总码头(북대가 총선착장, 北大街228号)에서 내려요. 먼저 도착한 팀은 하선장 입구에서 기다려요.'],
    phrases:[['두 척을 같은 코스로 발권하기','您好，我们一共七个人，包括小朋友。请给我们订两条船，都走A线，从课植园码头到北大街码头，单程。'],['접은 유모차도 탈 수 있나요?','我们有两辆可以折叠的婴儿车，可以带上船吗？'],['일행과 만날 선착장','我们在北大街总码头入口见面，地址是北大街228号。']],places:['firstTea','weishui'],sources:'boat canal'
  },
  bridge:{
    about:'방생교는 1571년에 세운 다섯 아치 돌다리예요. 예전 이 물길에 물고기와 거북이를 놓아주던 풍습에서 다리 이름이 유래했어요.',
    history:'북대가는 배가 오가던 강을 따라 옛 가게들이 늘어선 거리예요. 한쪽에서는 찹쌀을 잎에 싼 쫑쯔(粽子)를, 다른 가게에서는 돼지고기를 잎에 감싸 조린 자러우(扎肉)를 볼 수 있어요.',
    points:['유모차는 다리 아래 강변 평지 쪽에 두고 가족사진을 남겨요. 아이들과 아치 다섯 개를 세어 보거나 아치 밑으로 지나가는 배를 찾아봐요.','점심이 13시라 간식은 한 개를 나눠 맛보세요. 기념품 가게를 한 곳만 본다면 북대가 287호의 큰 酱园 간판을 찾아보세요.'],places:['sauce','weishui','firstTea'],sources:'canal jiang'
  },
  riverlunch:{
    aboutTitle:'13시 강변 점심',about:'가족 계획표의 안루 다이닝룸·주탄라오자오는 미정 후보예요. 여기에 방생교에서 걸어가기 편하고 지점 메뉴도 확인되는 웨이수이위안(渭水园)을 한 곳 더 담았어요.',
    pointsTitle:'메뉴판에서 고를 요리',points:['어른들이 나눠 먹을 요리로 油爆河虾(민물새우 볶음), 아이들과 곁들일 요리로 银鱼炒蛋(뱅어 달걀볶음)과 米饭(흰밥)을 찾아보세요.','북대가에서 자러우를 지나쳤다면 여기서 扎肉도 주문할 수 있어요. 아래에서 메뉴와 수량을 고르면 중국어 주문문이 만들어져요.'],phrases:[['일곱 명이 앉을 실내 자리','我们有七个人，包括小朋友。请问室内有位子吗？婴儿车可以放在哪里？']],places:['weishui'],sources:'weishui'
  },
  tea:{
    about:'14시에는 다시 북대가 208호로 가서 강남제일다루(江南第一茶楼)에서 쉬어요. 청나라 말기에 문을 연 찻집으로, 위층에서는 사람들이 차를 마시며 이야기와 음악 공연을 즐겼어요.',
    points:['창가에 앉을 수 있는지, 차값이 1인당인지 한 주전자 기준인지 먼저 물어보세요. 유모차 두 대가 있으면 1층 자리부터 확인해요.','어른 일부가 차를 마시는 동안 다른 일행은 북대가를 산책해도 좋아요. 출발 전에는 찻집 입구에서 다시 만나 차량이 들어올 수 있는 승차 지점까지 함께 걸어요.','계획표의 다른 후보는 스타벅스 주가각점과 서열루 북카페예요. 옛 건물을 더 보고 싶다면 아포차루도 가까운 대안이에요.'],phrases:[['1층 자리와 차 가격 묻기','请问一楼有位子吗？茶是按位收费还是按壶收费？']],places:['firstTea','apoTea','sauce'],sources:'canal teas'
  },
  van2:{
    aboutTitle:'주가각에서 시내로',about:'일정표에는 15:30 차량 탑승, 16:00 시내 이동이 함께 적혀 있어요. 이 수첩은 교통 체증을 고려한 15:30 탑승을 기준으로 잡았어요. 예원 도착 목표는 17:00예요.',
    pointsTitle:'픽업할 때',points:['차가 올 수 있는 정확한 승차 지점은 기사에게 중국어 도로명과 가까운 건물 이름으로 받아요. 차가 두 대라면 같은 승차 지점과 같은 예원 하차 지점을 보냅니다.','낮잠은 차 안에서 재우는 계획이에요. 도착 목적지는 豫园商城·九曲桥예요. 하차 후에는 九曲桥 표지를 따라 걸어요.'],phrases:[['기사에게 승차 지점 묻기','请发一下可以上车的具体路名和附近的建筑名称。我们有两辆婴儿车。'],['예원 상가 가까이 내려 주세요','我们要去豫园商城的九曲桥，请在附近方便下车的地方停。']]
  },
  yuyuan:{
    about:'17시에는 예원 정원 바깥의 상가와 구곡교를 걸어요. 각도를 바꿔가며 꺾이는 다리라, 같은 찻집도 어느 모퉁이에서 보느냐에 따라 지붕과 연못이 다르게 보여요.',
    history:'명나라 때 가족을 위해 만든 개인 정원이 예원의 시작이에요. 오늘 걷는 곳은 정원 밖 상가와 구곡교예요. 다리 한가운데의 호심정은 옛 정자를 1784년에 다시 세운 건물로, 1855년부터 찻집으로 쓰였어요.',
    points:['다리 입구에서 호심정의 지붕과 물에 비친 건물을 한 프레임에 담아봐요. 붐비면 유모차는 다리 입구 앞 넓은 곳에서 기다리고 한 팀씩 짧게 구경해요.','17:30은 계획표에 적힌 예상 점등 시각이에요. 12월 27일 행사·점등은 현장 공지를 보고, 불이 늦게 켜져도 18시 저녁 일정에 맞춰 BFC몰 남구 방향으로 걸어요.'],places:['huxin','paris'],sources:'huxin huxinaddr bfc'
  },
  bfc:{
    about:'18시 저녁은 BFC몰 남구(南区) 4층 라오지탕이에요. 상가에 들어가면 南区 → 4F → 老吉堂(S415) 순서로 찾으세요. 걸음이 느린 일행과는 식당 입구에서 만나요.',
    historyTitle:'상하이 음식 이야기',history:'와이탄 금융센터(BFC)는 황푸강변에 쇼핑몰과 공연·전시·식사 공간을 함께 모은 곳이에요. 예원에서 저녁을 먹으러 갈 때 금빛 외벽의 푸싱예술센터도 가까이서 볼 수 있어요.',
    points:['어른 메뉴에는 익힌 민물게를 술에 재운 熟醉大闸蟹도 있어요. 방문일에 주문 가능한지, 한 마리에 얼마인지 먼저 물어보세요.','아이들 메뉴는 간이 순한 것을 추천받고, 7명이 나눌 양을 점원과 맞추세요. 창가 자리나 예약 여부는 확정된 내용이 아니에요.'],phrases:[['아이들이 먹을 순한 요리 추천','请推荐两道清淡、不辣、适合小朋友吃的菜。'],['오늘 게 가격 묻기','请问今天有熟醉大闸蟹吗？多少钱一只？']],places:['laoji','paris'],sources:'bfc laocrab laofish'
  },
  bfcview:{
    about:'가족 계획은 19시 BFC몰과 루프탑 구경이에요. 푸싱예술센터 4층 옥상은 ‘숫자 공중정원’ 작품이 있는 곳인데, 일요일 테라스 공식 운영은 18시까지예요. 쇼핑몰에서 별도로 개방하는 전망 공간이 있는지는 안내데스크에서 물어봐요.',
    history:'푸싱예술센터의 금빛 기둥은 건물을 둘러싼 커튼처럼 세 겹으로 움직여요. 건물 밖에서 보아도 모양이 바뀌는 걸 볼 수 있어요.',
    points:['추천 순서 · 18시 조금 전에 도착하면 식당에 올라가기 전 18:00~18:10 회전을 구경해요. 19시에는 몰 구경과 건물 외관 사진을 즐기면 돼요.','저녁이 길어지고 아이들에게 여력이 있다면 다음 공식 회전은 20:00~20:10이에요. 지친 날에는 기다리지 말고 원래 20시 복귀 계획대로 출발하세요. 당일 현장 공지가 우선이에요.'],phrases:[['지금 갈 수 있는 전망 공간 묻기','请问商场现在有对外开放的观景平台吗？推婴儿车可以上去吗？']],places:['paris','artShop'],sources:'artcentre curtain cloud'
  },
  home2:{
    aboutTitle:'호텔로 돌아가는 길',about:'BFC몰에서 디디로 난징동루 호텔에 돌아가는 일정이에요. 차량마다 같은 호텔 주소를 복사해 보내고 로비에서 다시 만나요.',
    pointsTitle:'저녁은 두 가지로',points:['아이들이 졸리면 호텔로 곧장 돌아가요. 여력이 있는 일행만 난징동루를 잠깐 걸어요. 21시 호텔 복귀가 계획표 기준이에요.'],places:['yang','shen'],sources:'road'
  },
  rest2:{
    aboutTitle:'숙소에서 마무리',about:'일정표상 21시는 호텔에서 쉬는 시간이에요. 다음 날 첫 방문지는 대한민국 임시정부 상하이 청사예요.',
    pointsTitle:'잠들기 전 챙길 것',points:['내일 쓸 유모차와 휴대폰을 준비해요. 디즈니 입장권은 바우처 탭에서 열어볼 수 있고, 원본은 각자 휴대폰에 미리 저장해 두세요.']
  }
});

const disneyAddress='上海市浦东新区川沙镇黄赵路310号';
Object.assign(nearbyPlaces,{
  xcoffee:['스타벅스 신천지점','카페 · 신천지 북리','星巴克(新天地店)','上海市黄浦区太仓路181弄18号楼','스쿠먼 골목을 한 바퀴 도는 동안 따뜻한 음료를 살 곳이에요. 전원이 다른 가게를 둘러보면 이 지점 입구를 모일 장소로 정하세요.','xingcoffee'],
  tgift:['상하이 전국토특산식품상장','먹거리 기념품 · 티엔즈팡','上海全国土特产食品商场(上海田子坊店)','上海市黄浦区泰康路210号上海田子坊','공방 구경 뒤 포장된 지역 먹거리를 보고 싶을 때 들러요. 이미 점심시간이 가까우면 그대로 몰로 가요.','localgifts'],
  hotpot:['좌정우원 · 일월광중심점','소고기 훠궈 · 타이캉 구역 4층','左庭右院鲜牛肉火锅(日月光中心店)','上海市黄浦区徐家汇路618号日月光中心广场泰康区4楼','얇게 썬 소고기와 소고기 완자를 육수에 익혀 먹는 방식이에요. 입구에서 7명이 바로 앉을 수 있는지 먼저 물어요.','beefmenu','hotpot'],
  pvk:['피노키오 빌리지 키친','파크 식당 · 판타지랜드','皮诺丘乡村厨房',disneyAddress+' 上海迪士尼乐园梦幻世界','오전에 훠궈를 먹은 뒤 저녁에는 피자나 밥을 원할 때 골라요. 키즈 토마토 치즈 피자는 공식 메뉴상 만 3~11세용이에요. 다른 요리를 나눠 먹을 때는 맵기와 양을 물어보세요.','pizzaloc pizzamenu','pvk'],
  bbq:['바보사 바운티','파크 식당 · 트레저 코브','巴波萨烧烤',disneyAddress+' 上海迪士尼乐园宝藏湾','해적 테마 공간에서 바비큐를 먹어요. 물길 쪽 자리가 나면 식탁에서 놀이기구 보트가 지나가는 모습을 찾아보세요.','pirate bbqmenu','bbq'],
  sweets3:['스위트하츠 과자가게','간식 · 미키 애비뉴','甜心糖果',disneyAddress+' 上海迪士尼乐园米奇大街','겨울 행렬 전후 미키 애비뉴에 이미 도착했을 때 들를 간식 후보예요. 일행은 가게 입구에서 다시 만나요.','sweetpark'],
  gifts3:['M 애비뉴 아케이드','기념품 · 미키 애비뉴','M大街购物廊',disneyAddress+' 上海迪士尼乐园米奇大街','마지막에 꼭 고르고 싶은 기념품 한 가지를 정해 보세요. 21시 밴이 있어 쇼핑은 성 야간 공연 전에 끝내는 편이 여유로워요.','mshop']
});
Object.assign(food,{
  hotpot:['좌정우원 · 일월광중심점',nearbyPlaces.hotpot[2],'타이캉 구역 4층 · 점심',[['吊龙','얇게 썬 소고기 등심 부위'],['牛肉丸','소고기 완자'],['冻豆腐','얼렸다 녹인 두부'],['白萝卜块','흰무 조각']]],
  pvk:['피노키오 빌리지 키친',nearbyPlaces.pvk[2],'판타지랜드 · 저녁 후보',[['番茄芝士披萨','토마토 치즈 피자 · 어린이 세트(만 3~11세)'],['素食披萨','채소 피자'],['糖醋排条','새콤달콤한 돼지고기 튀김'],['米饭','흰밥']]],
  bbq:['바보사 바운티',nearbyPlaces.bbq[2],'트레저 코브 · 저녁 후보',[['巴波萨烤肋排配椰香饭','바비큐 돼지갈비와 코코넛밥'],['香烤鸡腿配菌菇黑米饭','닭다리구이와 버섯 흑미밥'],['戴维琼斯海盗盛宴套餐','데이비 존스 해적 모둠 세트 · 4인용']]]
});
for(const key of ['hotpot','pvk','bbq']){
  const shop=nearbyPlaces[key];
  lunchShops[key]={address:shop[3],links:guideSources(shop[5])};
}
Object.assign(placeGuides,{
 prep3:{aboutTitle:'호텔을 나서기 전',about:'호텔에서 조식을 추가하거나 배달로 아침을 먹어요. 점심 뒤 호텔에 돌아올 시간이 없으니 디즈니에 등록한 신분증 원본을 챙겨요. 가족 계획은 실물 여권 7개예요.',pointsTitle:'휴대폰에 미리 열어둘 것',points:['디즈니 입장 자료, 왕복 밴 예약 원본, 기사 연락처를 바우처 탭에 저장해요. 화면을 열어 파일이 실제로 보이는지 확인하세요.','13시 이동 중 둘째가 잘 수 있게 유모차 방풍커버와 겉옷을 챙겨요. 아이가 먼저 깼을 때 바로 꺼낼 간식이나 물도 한 가방에 모아요.'],sources:'passport'},
 sub:{aboutTitle:'10호선 · 환승 없이 세 정거장',about:'호텔에서 南京东路站으로 걸어가 10호선 표지로 들어가요. 一大会址·新天地까지 편도표를 사고, 다음 역이 豫园인 승강장으로 가요. 虹桥火车站행과 航中路행 모두 목적지를 지나가요.',pointsTitle:'역 이름으로 다시 확인해요',points:['南京东路 출발 → ① 豫园 → ② 老西门 → ③ 一大会址·新天地 하차. 두 번째 역에서 내리면 한 정거장 일러요.','6번 출구가 청사 매표소에 가까워요. 유모차는 5번 출구 쪽 지상 엘리베이터(无障碍电梯)를 이용하고, 두 팀이 나뉘면 马当路304号 매표소 앞에서 만나요.'],phrases:[['유모차용 엘리베이터가 어디예요?','请问，去地面的无障碍电梯在哪里？我们带着两辆婴儿车。']],sources:'line10 lift5 ticketloc'},
 gov:{about:'이 벽돌집은 1926년부터 1932년까지 대한민국 임시정부의 청사였어요. 골목 입구의 매표소(马当路304号)에서 표를 산 뒤, 马当路306弄4号로 들어가요.',history:'대한민국 임시정부는 1919년 상하이에서 세워졌어요. 올해는 이 골목의 집을 청사로 쓴 지 100년이 되는 해예요. 한국과 중국이 함께 자리를 확인하고 복원해 1993년 일반에 공개했어요.',points:['총영사관 안내 기준 월요일 오전 09:00~11:30, 오전 매표 마감 11:00예요. 09:00 도착 목표. 가족 계획표의 성인 예산은 20위안, 아이 요금은 현장에서 확인해요.','김구 선생의 흉상과 당시 집무실을 찾아보세요. 아이에게는 “우리나라를 다시 찾으려고 힘을 모은 분들이 이 집에서 만나 일했대”라고 들려주면 좋아요.','유모차 두 대를 맡길 수 있는 곳을 먼저 물어요. 계단이 부담스러운 일행은 아래층에서 기다리고, 관람 후 처음 표를 샀던 곳에서 다시 만나요.'],phrases:[['어린이 입장료와 유모차 보관','请问，小朋友需要买票吗？两辆婴儿车可以暂时放在哪里？']],places:['xcoffee'],sources:'korhrs koryr kormuseum ticketloc'},
 xintiandi:{about:'신천지 북리는 옛 상하이 주택인 스쿠먼(石库门)의 외관을 살린 보행 구역이에요. 청사에서 나와 太仓路181弄 쪽 골목 한 구간을 보고 돌아요.',history:'스쿠먼은 돌로 문틀을 두른 집이에요. 신천지는 벽돌 외벽과 돌 대문을 복원해 2001년 지금의 상업·문화 거리로 단장했어요.',points:['아이와 돌 문틀 하나를 찾아보세요. 바로 전 청사 골목의 집과 어떤 점이 닮았는지 살펴보면 두 장소가 하나의 이야기로 이어져요.','커피는 북리에서 한 잔만 테이크아웃해요. 10:40 출발이 목표이고 늦어지면 남은 골목을 생략해요.'],places:['xcoffee'],sources:'shik xingcoffee'},
 walk3:{aboutTitle:'신천지 → 티엔즈팡',about:'기본 경로는 도보예요. 고덕지도에 上海市黄浦区泰康路210弄을 붙여넣고 田子坊1号门으로 가요. 원본의 도보 15분은 추산이어서 일곱 명이 함께 걸을 때는 10:40~11:15를 이동과 입장 여유로 잡아요.',pointsTitle:'늦어지면',points:['입구에 도착하자마자 문 사진을 찍어요. 골목에서 나뉘어도 11:30에 이 입구에서 만나는 안이에요.','비가 오거나 도보가 힘들면 기사에게 같은 입구 주소를 보여줘요. 심하게 늦으면 차량 목적지를 日月光中心广场(徐家汇路618号)으로 바꾸고 점심부터 먹어요.'],phrases:[['티엔즈팡 입구로 가 주세요','请送我们到泰康路二百一十弄，田子坊一号门附近。']],sources:'tian tianstudio'},
 tian:{about:'작은 공장과 수공업 작업장이 모여 있던 동네예요. 옛 주택과 공장 건물 사이의 좁은 골목에 지금은 공방과 가게가 이어져요.',history:'동네 이름은 화가 황융위가 옛 인물 전자방(田子方)의 이름을 따서 지었어요. 1번 입구에서 조금 들어가면 화가 천이페이의 옛 작업실(逸飞工作室旧址) 주변을 볼 수 있어요.',points:['원래 도착 목표는 11:00예요. 유모차 두 대가 한 줄로 갈 수 있는 골목 하나만 골라, 옛 공방 간판이나 엽서 한 장을 구경하고 같은 입구로 되돌아와요.','11:30 입구에서 만나 일월광중심으로 건너가요. 한 팀은 식당에 먼저 가서 대기와 7인 좌석을 확인해도 좋아요.'],places:['tgift','hotpot'],sources:'tian tianstudio localgifts'},
 hotpot:{aboutTitle:'11:50 전에 착석 · 좌정우원',about:'일월광중심 타이캉 구역 4층이에요. 엘리베이터 앞에서 泰康区·4F를 확인하고 左庭右院을 찾아요. 육수와 재료를 따로 고르는 소고기 훠궈 집이에요.',pointsTitle:'주문과 식사 시간',points:['먼저 7인석과 자극적이지 않은 육수를 물어요. 얇은 소고기 吊龙, 소고기 완자 牛肉丸, 두부 冻豆腐, 흰무 白萝卜块 중 먹을 것과 수량을 담으세요.','여유 시간은 짧아요. 11:50에도 착석이 어렵다면 같은 몰에서 바로 먹을 수 있는 간단한 식사로 바꿔요. 12:35쯤 계산하고 화장실을 다녀온 뒤 약속한 출입구로 가요.'],phrases:[['7인석과 대기 시간 묻기','请问七个人现在能入座吗？大约要等多久？'],['맵지 않은 육수와 익히는 시간 묻기','请问有不辣的清汤锅底吗？牛肉丸要煮多久？']],places:['hotpot'],sources:'beefmenu'},
 meet3:{aboutTitle:'12:45 · 기사와 같은 문에서',about:'13시 전용밴을 타기 위해 식당이 있는 4층에서 내려와요. 쉬자후이루 618호는 몰 전체 주소예요. 어느 문에 설지는 기사 메시지와 바우처를 기준으로 정해요.',points:['식사 중에 차 번호, 출입구 이름, 승차 지점 사진을 받아 두세요. 위치 공유 없이도 가족 모두에게 같은 이름과 사진을 보여줄 수 있어요.','먼저 내려간 어른이 차량과 트렁크를 확인하고 일행은 아이·유모차와 함께 같은 출입구 안에서 기다려요.'],phrases:[['기사에게 승차 위치와 사진 요청','我们在日月光中心，下午一点去迪士尼。请问在哪个门上车？请发一下车牌号、上车点名称和照片。']]},
 van:{aboutTitle:'13:00 · 예약 밴 출발',about:'일월광중심에서 상하이 디즈니로 출발해요. 이동 약 50분은 가족 계획표의 예상이에요. 14:00는 파크 도착 목표라 하차·도보·보안검색·입장에 쓸 시간을 따로 둬요.',points:['차 안은 둘째 낮잠 시간이에요. 어른 한 명이 공식 앱에서 핫 퍼슈트 운영, 캐릭터별 마지막 만남, 미키·미니 트리 점등 회차를 확인해 화면을 저장하고, 귀가 차량의 정확한 21시 승차 지점도 이때 기사에게 받아둬요.','차를 내리기 전에 아이들 겉옷과 유모차를 챙겨요. 귀가 차량이 다른 곳에 올 수 있으니 승차 지점 이름을 별도로 기록해요.'],phrases:[['저녁 승차 지점 확인','今晚九点在哪里上车？和下车的地方一样吗？请把停车区和具体位置发给我。']],sources:'parkarr'},
 disney:{aboutTitle:'입장하면 주토피아부터',about:'가족 일곱 명의 입장 자료와 등록한 실물 여권을 준비해요. 입장 뒤 공식 지도에서 疯狂动物城을 찾고, 일행이 함께 주토피아 입구로 가요.',points:['인터넷이 될 때 공식 지도와 당일 운영 화면을 저장해요. 구역 입장 대기가 있으면 먼저 서야 하는 줄과 핫 퍼슈트 탑승 줄을 직원에게 구분해 물어요.','입장이나 탑승이 늦어지면 낮 퍼레이드를 건너뛰고 주토피아 시간을 지켜요. 기저귀를 갈아야 하면 미키 애비뉴의 护婴中心도 이용할 수 있어요.'],phrases:[['주토피아로 어떻게 가나요?','请问，去疯狂动物城怎么走？'],['이 줄은 구역 입장 줄인가요, 놀이기구 줄인가요?','请问，这是进疯狂动物城的队，还是坐热力追踪的队？']],sources:'passport zRide baby'},
 zooland:{history:'상하이 디즈니랜드의 주토피아 구역은 2023년 12월 문을 열었어요. 디즈니가 영화 속 동물 도시를 테마 구역 전체로 구현한 첫 사례예요. 그래서 경찰차에서 내린 뒤에도 경찰서와 상점, 동물 아파트 창문을 이어서 구경할 수 있어요.',aboutTitle:'경찰차에 타고 주디와 닉을 따라가요',about:'주토피아 경찰서에 신입 경찰관으로 출근하는 설정이에요. 사건이 벌어지자 순찰차에 올라 주디와 닉의 추격전에 합류해요. 입구의 경찰서와 배차실도 이야기의 일부예요.',pointsTitle:'우리 가족이 타는 순서',points:['현장 표지에서 최소 키 81cm와 대기시간을 확인해요. 90cm 두 명과 110cm 한 명 모두 키 조건을 충족해요. 만 7세 미만 어린이는 만 16세 이상 동반자와 타요. 좌석 배치는 직원 안내를 따라요.','아이들에게 “경찰차가 깜깜한 곳에 들어가고, 쌩 돌거나 살짝 내려가는 곳도 있어”라고 먼저 알려줘요. 어두운 곳이 싫은 아이가 있으면 줄 입구에서 보호자 교대(Rider Switch) 절차를 물어요.','운행 중이면 탑승을 먼저 잡아요. 일시 중단이면 경찰서 모집센터 운영을 확인하고 거리와 창문을 구경한 뒤, 구역을 떠나기 전에 다시 운행 여부를 확인해요.'],phrases:[['세 아이의 키와 좌석 배치 묻기','两个孩子身高九十厘米，一个一百一十厘米。请问，大人和孩子怎么坐？'],['보호자 교대로 탈 수 있나요?','有个小朋友不想坐，请问陪同的大人可以轮流乘坐吗？']],sources:'zRide parkRules zStreet'},
 familyrides:{aboutTitle:'다음은 아이들이 아는 얼굴을 찾아볼까요?',about:'주토피아를 충분히 즐긴 뒤 아이들에게 “미키랑 사진 찍을까, 푸의 꿀단지 차를 탈까?” 하고 물어보세요. 판타지랜드에서 미니나 도날드의 만남이 아직 열려 있다면 한 곳만 골라도 좋아요. 끝났다면 상상의 정원 미키 만남이나 미키·미니 트리 점등 중 당일 가능한 쪽을 골라요.',points:['함께 타려면 곰돌이 푸의 모험을 먼저 봐요. 깜깜한 실내를 싫어하면 밖에서 타는 허니팟 스핀을 보고, 빙글도는 게 싫으면 회전목마를 골라요.','110cm 아이가 빠른 열차를 원하면 어른 한 명과 일곱 난쟁이 광산열차로 가요. 나머지 어른은 90cm 아이 둘과 푸나 허니팟을 골라요. 갈라지기 전에 곰돌이 푸의 모험 입구 간판 앞을 함께 보고 재회 시각을 정해요.','바다 모험을 더 좋아하면 트레저 코브로 가서 캐리비안의 해적을 타고 바보사 바운티에서 저녁을 먹을 수 있어요. 해적선은 어둡고 큰 소리와 작은 낙하가 있어요.'],sources:'poohRide hunnyRide mineRide pirateRide'},
 parade:{aboutTitle:'15:45 계획 · 미키의 스토리북 익스프레스',about:'여행계획의 낮 퍼레이드예요. 관람 후보는 토이스토리 랜드 입구 또는 피노키오 키친 앞이에요. 공식 앱의 당일 경로와 직원 안내를 보고 한 곳을 골라요.',points:['사진 줄 없이 지나가는 행렬에 손을 흔들어요. 아이들과 “기차가 오면 아는 친구가 누가 보이나 찾아볼까?” 하고 기다려요. 10주년 프로그램에는 더피 친구들의 금빛 배 사전 행렬과 주토피아 가젤의 콘서트 버스가 있어요. 당일 편성에 따라 달라져요.','공식 안내의 퍼레이드 길이는 약 14분이에요. 표시 시각에 각 관람 지점을 모두 지나는 건 아니니 끝난 뒤 만날 곳도 정해요. 유모차는 통행로를 비워서 세워요.'],places:['pvk'],sources:'parade26 parade10'},
 break3:{aboutTitle:'핫 퍼슈트를 탄 뒤에도 주토피아에 머물러요',about:'경찰서 모집센터(动物城警局招募中心)는 놀이기구와 별도로 캐릭터를 만나는 곳이에요. 입구에서 오늘 만날 캐릭터와 마감 시간을 먼저 확인해요.',points:['사진을 원하면 이곳의 대기를 먼저 확인해요. 캐릭터와 사진을 찍고 싶지 않은 아이는 보호자와 동물 아파트(动物城公寓) 창문을 올려다봐요. 캐릭터들이 창을 열고 이웃과 이야기를 나눠요.','거리에서는 큰 동물과 작은 동물이 쓰는 문과 시설의 크기를 비교해요. 가족사진은 주토피아 경찰서 간판이 함께 보이게 한 장 남겨요.','발바닥 모양 아이스크림은 시장 가판대, 커다란 도넛은 점보네 카페(大象甜品店)에서 찾아요. 기념품은 루루 부티크(露露精品店)에서 구경해요.'],phrases:[['오늘 주디나 닉을 어디서 만날 수 있나요?','请问，今天在哪里可以和朱迪或尼克合影？几点结束排队？']],sources:'zMeet zStreet zSnack zShop'},
 tree:{aboutTitle:'17:20 계획 · 성 앞 트리 점등',about:'목적지는 파크 안 가든 오브 이매지네이션(奇想花园)이에요. 2026년 겨울 시즌에는 미키와 미니, 더피와 리나벨이 라이브 밴드와 함께 커다란 트리를 밝혀요. 세 아이가 함께 아는 얼굴을 찾으며 볼 수 있는 공연이에요.',points:['디즈니타운 바깥에도 트리가 있어요. 오늘은 파크 안에 머물며 성 앞 정원에서 관람해요. 아이들과 조명이 처음 켜지는 순간을 찾아보세요.','17:20은 가족 계획 시각이에요. 당일 회차가 다르거나 아이가 추워하면 사진 한 장만 남기고 실내로 가도 좋아요.'],sources:'winter26'},
 caval:{aboutTitle:'18:15 계획 · 겨울 카발케이드',about:'겨울옷을 입은 캐릭터와 장식 차량이 지나가는 계절 행렬이에요. 가족 계획은 미키 애비뉴 부근에서 보는 것이고, 서 있을 자리는 당일 통제선 안에서 정해요.',points:['낮에 봤던 차량과 색이나 장식이 어떻게 달라졌는지 찾아봐요. 10주년 기념품을 고르고 싶다면 같은 거리의 M 애비뉴 아케이드를 한 곳만 들러요.','둘째가 추워하거나 식사 시간이 밀렸다면 이 행렬을 생략하고 저녁을 먼저 먹어요. 19시 저녁과 21시 귀가 밴이 뒤에 있어요.'],places:['gifts3','sweets3'],sources:'winter26 mshop'},
 dinner3:{aboutTitle:'19:00 · 파크 안에서 저녁',about:'피자·밥은 판타지랜드의 피노키오 빌리지 키친, 고기와 코코넛밥은 트레저 코브의 바보사 바운티예요. 서 있는 곳과 귀가 밴 승차까지 남은 시간을 보고 한 곳만 골라요.',points:['피노키오에는 토마토 치즈 피자(어린이 세트)·채소 피자·흰밥이 있어요. 바보사에는 바비큐 돼지갈비와 코코넛밥, 가족이 나눌 4인 세트가 있어요. 메뉴판에서 당일 판매와 양을 확인하세요.','가족 원안의 세 번째 후보는 디즈니타운 실내 식당가예요. 성 공연과 21시 밴을 함께 지키려면 이날은 파크 안 두 곳을 우선해요.'],phrases:[['아이와 나눌 수 있는 메뉴','请问哪道菜不辣，适合跟小朋友一起吃？可以给我们两个小碗吗？']],places:['pvk','bbq'],sources:'pizzaloc pizzamenu pirate bbqmenu'},
 castle:{aboutTitle:'20:00 계획 · 성 야간 조명',about:'성 벽과 정원에 빛과 영상이 펼쳐지는 야간 공연을 보는 시간이에요. 20:00은 가족 계획이고, 12월 28일의 실제 공연명·시각은 당일 표와 대조해요.',points:['원래 후보는 회전목마 옆·뒤 광장이에요. 현장에서 성이 보이면서 일행이 통제선에 막히지 않고 빠져나올 수 있는 자리를 골라요.','공연 전 귀가 승차 지점까지 걸리는 시간을 확인해요. 21시에 차를 타려면 아이·유모차 이동 여유까지 역산해 출발하고, 늦어지면 공연을 짧게 봐요.'],sources:'winter26 parkarr'},
 leave3:{aboutTitle:'20:20 전후 · 출구로 이동하는 제안',about:'20:20은 21시 승차를 위한 가족용 여유 시각이에요. 픽업 장소가 멀거나 퇴장 인파가 많으면 더 일찍 나가요.',points:['현재 위치에서 정문 방향으로 이동하고, 정문을 나간 뒤 기사에게 받은 주차구역 이름과 표지판을 대조해요.','리조트 안내에서 일반 택시 승하차는 西公交枢纽, 호출차 승하차는 迪士尼小型车及旅游客车上/下客区로 나뉘어요. 우리 예약 밴은 기사가 지정한 지점으로 가요.'],phrases:[['기사에게 도보 안내 요청','我们正从乐园正门出来。请问去您说的上车点应该看哪个指示牌？']],sources:'parkarr'},
 returnvan:{aboutTitle:'21:00 · 예약 밴에서 합류',about:'휴대폰에 저장한 주차구역·승차 지점 사진과 차량번호를 확인하고 7명이 함께 탑승해요. 시내 호텔은 목적지이고, 파크에서의 승차 장소는 기사 안내를 따라요.',points:['차량을 기다리는 동안 유모차와 짐이 모두 있는지 확인해요. 시간이 촉박하면 한 어른이 미리 기사와 연락하고 나머지 일행은 함께 움직여요.','호텔 목적지를 확인할 때 上海市黄浦区山西南路200号를 보여주세요. 교통에 따라 달라지지만 계획표의 호텔 도착 목표는 22시예요.'],phrases:[['기사에게 도착 알리기','我们七个人都到了，带着两辆婴儿车。请问您停在哪个车位？']],sources:'parkarr'},
 home3:{aboutTitle:'22:00 전후 · 호텔 도착',about:'호텔로 돌아와 쉬어요. 다음 날은 10시 공항 차량 출발을 제안해요. 가족 엑셀의 출발 권장 시각은 10:45예요. 아침에 쓸 귀국편과 짐을 미리 확인해요.',points:['아침에 바로 꺼낼 여권과 귀국편 바우처를 한곳에 두고, 아이들이 피곤하면 다음 날 아침 산책은 생략해요.']}
});

// Height is the published minimum in centimetres. A zero denotes “Any Height”.
const parkRides = [
  {ko:'주토피아 핫 퍼슈트',cn:'疯狂动物城：热力追踪',min:81,area:'주토피아',feel:'경찰차를 타고 주디와 닉을 따라가요. 어두운 실내에서 급회전과 작은 낙하가 있어요.',ref:'zRide'},
  {ko:'곰돌이 푸의 모험',cn:'小熊维尼历险记',min:0,area:'판타지랜드',feel:'꿀단지 모양 차를 타고 푸의 동화 속으로 들어가요. 실내에 어두운 장면이 있고 차가 통통 움직여요.',ref:'poohRide'},
  {ko:'허니팟 스핀',cn:'旋转疯蜜罐',min:0,area:'판타지랜드',feel:'커다란 꿀단지가 빙글빙글 돌아요. 멀미를 잘하면 가운데 손잡이를 돌리지 않고 탈 수 있어요.',ref:'hunnyRide'},
  {ko:'피터팬의 비행',cn:'小飞侠天空奇遇',min:81,area:'판타지랜드',feel:'천장 레일에 매달린 배에서 어두운 런던의 불빛과 네버랜드를 내려다봐요. 높은 곳을 싫어하는 아이에게 먼저 설명해 주세요.',ref:'panRide'},
  {ko:'판타지아 회전목마',cn:'幻想曲旋转木马',min:0,area:'상상의 정원',feel:'음악에 맞춰 말이 오르내리는 회전목마예요. 어두운 실내를 싫어하는 아이와 고르기 좋아요.',ref:'carouselRide'},
  {ko:'날아다니는 덤보',cn:'小飞象',min:0,area:'상상의 정원',feel:'코끼리 등에 올라 빙글빙글 돌며 높이를 조절해요. 처음에는 낮게 날아 보세요.',ref:'dumboRide'},
  {ko:'캐리비안의 해적',cn:'加勒比海盗——沉落宝藏之战',min:81,area:'트레저 코브',feel:'큰 배를 타고 해저와 해적선 전투를 지나요. 어둠과 큰 소리, 작은 낙하가 있어요. 바보사 바운티 저녁과 묶기 좋아요.',ref:'pirateRide'},
  {ko:'버즈 라이트이어',cn:'巴斯光年星际营救',min:0,area:'투모로우랜드',feel:'차를 타고 레이저로 표적을 맞혀요. 어두운 실내에서 반짝이는 빛과 우주 전투 장면이 나와요.',ref:'buzzRide'},
  {ko:'슬링키 독 스핀',cn:'弹簧狗团团转',min:0,area:'토이스토리 랜드',feel:'길쭉한 강아지 기차를 타고 원을 그리며 오르내려요. 계속 한 방향으로 도는 움직임이 있어요.',ref:'slinkyRide'},
  {ko:'일곱 난쟁이 광산열차',cn:'七个小矮人矿山车',min:97,area:'판타지랜드',feel:'광차가 좌우로 흔들리는 야외 롤러코스터예요. 언덕을 빠르게 오르내리므로 기차를 좋아하는 아이에게도 먼저 달리는 모습을 보여주세요.',ref:'mineRide'},
  {ko:'소어링 오버 더 호라이즌',cn:'翱翔•飞越地平线',min:102,area:'어드벤처 아일',feel:'좌석이 공중에 들리고 발이 떠요. 커다란 화면으로 세계 곳곳을 날아가는 느낌이라 높은 곳을 좋아하는 아이에게 어울려요.',ref:'soarRide'},
  {ko:'렉스 레이서',cn:'抱抱龙冲天赛车',min:120,area:'토이스토리 랜드',feel:'커다란 장난감 자동차가 가파른 U자 레일을 앞뒤로 달려요.',ref:'rexRide'},
  {ko:'트론 라이트사이클',cn:'创极速光轮',min:122,area:'투모로우랜드',feel:'오토바이처럼 몸을 앞으로 기울이고 빠르게 출발하는 롤러코스터예요.',ref:'tronRide'}
];
const parkFilters = [['allThree','세 아이 모두'],['tall','110cm 아이만'],['later','다음에 탈 놀이기구']];
function heightGuide(group) {
  const list=parkRides.filter(ride=>group==='tall'?ride.min>90 && ride.min<=110:group==='later'?ride.min>110:ride.min<=90);
  const tabs=parkFilters.map(([key,label])=>'<button class="field-shortcut" aria-pressed="'+(key===group)+'" data-act="rideFilter" data-id="'+key+'">'+H(label)+'</button>').join('');
  const cards=list.map(ride=>{
    const height=ride.min?'키 '+ride.min+'cm부터 탈 수 있어요':'키 제한 없이 탈 수 있어요';
    return '<details class="park-ride"><summary><strong>'+H(ride.ko)+'</strong><small>'+H(ride.area)+' · '+height+'</small></summary><p>'+H(ride.feel)+'</p><p lang="zh-CN">'+H(ride.cn)+'</p>'+btn('copy',ride.cn,'중국어 이름 복사','lite')+sourceLinks(guideSources(ride.ref),'놀이기구 정보 출처')+'</details>';
  }).join('');
  return '<span class="kicker">상하이 디즈니랜드 · 12월 28일</span><h2>키별 놀이기구</h2><p>90cm 두 명 · 110cm 한 명</p><div class="park-filters" role="group" aria-label="탑승 키 기준">'+tabs+'</div><p class="muted">만 7세 미만은 만 16세 이상과 함께 타요. 입구에서 키와 동반 좌석을 확인해 주세요.</p>'+(group==='later'?'<p class="note">우리 아이들 키로는 이번에 타기 어려워요.</p>':'')+cards+sourceLinks(guideSources('parkRules'),'탑승 기준 출처');
}

const classicFriends = [
  {name:'미키',cn:'米奇',area:'상상의 정원 · 奇想花园',spot:'奇想花园见面会 - 与米奇见面',tip:'가족사진을 한 장만 찍고 싶다면 이곳을 먼저 확인해요. 성 앞에서 트리 점등을 보는 날에는 같은 구역에서 움직일 수 있어요.',ask:'请问，现在还能排队和米奇合影吗？',refs:'meetMickey'},
  {name:'미니',cn:'米妮',area:'판타지랜드 · 梦幻世界',spot:'梦幻世界见面会 - 与米妮和朋友们见面',tip:'주토피아에서 판타지랜드로 넘어갈 때 확인해요. 이 만남은 일찍 끝날 수 있어, 줄을 서기 전에 지금 미니가 나오는지 물어봐요.',ask:'请问，米妮今天还会出来吗？最晚几点可以排队合影？',refs:'meetMinnie'},
  {name:'도날드덕',cn:'唐老鸭',area:'판타지랜드 · 梦幻世界',spot:'梦幻世界见面会 - 与唐老鸭和朋友们见面',tip:'미니와 같은 구역에 별도 만남 항목이 있어요. 둘 다 열려 있으면 아이들이 더 보고 싶은 친구 한 명을 골라요.',ask:'请问，今天还能在哪里和唐老鸭合影？现在还能排队吗？',refs:'meetDonald'},
  {name:'구피',cn:'高飞',area:'미키 애비뉴 · 米奇大街',spot:'米奇大街见面会 - 与高飞和朋友们见面',tip:'이번 겨울에는 산타 구피가 미키 애비뉴에 등장할 예정이에요. 입장할 때 오늘의 마지막 회차를 확인해요. 저녁까지 기다리면 접수가 끝날 수 있어요.',ask:'请问，圣诞老人高飞今天在哪里和大家见面？几点停止排队？',refs:'meetGoofy winter26'}
];
const classicWatch = [
  {title:'상상의 정원 · 미키와 미니의 트리 점등',why:'미키와 미니가 밴드와 함께 트리에 불을 밝혀요. 세 아이와 함께 보고 싶다면 주토피아 다음 공연으로 골라요. 12월 28일 회차는 당일 확인해요.',refs:'winter26'},
  {title:'미키의 스토리북 익스프레스 · 낮 퍼레이드',why:'행렬이 지나갈 때 아는 얼굴을 찾아 손을 흔들어요. 주토피아를 즐기고 난 뒤 회차가 맞을 때 보는 후보예요. 당일 경로와 등장 캐릭터를 확인해요.',refs:'parade26'}
];
function classicGuide(){
  const meets=classicFriends.map(m=>'<details class="park-ride friend"><summary><strong>'+H(m.name)+' · '+H(m.cn)+'</strong><small>'+H(m.area)+'</small></summary><p>'+H(m.tip)+'</p><p lang="zh-CN">'+H(m.spot)+'</p>'+btn('copy',m.spot,'공식 앱 검색명 복사','lite')+'<details class="phrase"><summary>캐릭터를 어디서 몇 시까지 만날 수 있나요?</summary><p class="phrase-cn" lang="zh-CN">'+H(m.ask)+'</p>'+speechControls(m.ask)+btn('copy',m.ask,'중국어 복사','lite')+'</details>'+sourceLinks(guideSources(m.refs))+'</details>').join('');
  const shows=classicWatch.map(v=>'<h3>'+H(v.title)+'</h3><p>'+H(v.why)+'</p>'+sourceLinks(guideSources(v.refs))).join('');
  return '<span class="kicker">12월 28일 · 상하이 디즈니랜드</span><h2>미키와 친구들 만나기</h2><p>13시 밴에서 공식 앱을 열어 마지막 만남 시각과 트리 점등 회차를 저장해요. 주토피아를 즐긴 뒤 운영 중인 한 곳을 골라요.</p><h3 class="section">함께 사진 찍기</h3>'+meets+'<h3 class="section">멀리서 보고 손 흔들기</h3>'+shows;
}

const returnFlight = {
  code:'KE888', origin:'상하이 푸동 PVG · T1', destination:'인천 ICN · T2',
  depart:'14:00', arrive:'17:10', duration:'2시간 10분'
};
function returnFlightPanel(){
  const f=returnFlight;
  return '<section class="flight-card" aria-label="귀국편 요약"><p class="kicker">12.29 화요일 · 대한항공 '+f.code+'</p><div class="flight-times"><div><strong>'+f.depart+'</strong><span>'+f.origin+'</span></div><span aria-hidden="true">→</span><div><strong>'+f.arrive+'</strong><span>'+f.destination+'</span></div></div><p>가족 항공편표 기준 · 비행 '+f.duration+'. 도착은 한국 시각이에요. 탑승권에서 최종 시각과 게이트를 확인하세요.</p></section>';
}
Object.assign(nearbyPlaces,{
  coffee4:['스타벅스 위에후이광장점','아침 커피 후보 · 난징동루 보행가','星巴克(悦荟广场店)','上海市黄浦区南京东路353号','호텔 근처에서 어른들이 잠깐 커피를 테이크아웃할 때 들러요. 아침 주문이 밀리면 산책만 하고 호텔로 돌아가요.','foodhall']
});
Object.assign(placeGuides,{
  pack:{aboutTitle:'객실 두 곳에서 아침 먹고 짐 닫기',about:'전날 디즈니에서 늦게 돌아왔으니 아침은 객실에서 먹어도 좋아요. 배달 1순위는 따뜻한 닭죽과 돼지고기 완탕이에요. 호텔 조식은 예약에 포함되지 않아 프런트에서 현장 추가 요금을 확인해요.',pointsTitle:'누가 무엇을 챙길까?',points:['어른 한 명은 아침을 받아 방 두 곳에 나누고, 다른 한 명은 여권 7개와 KE888 예약 내용을 한 가방에 모아요. 아이들이 먹는 동안 큰 짐부터 닫아요.','캐리어 7개와 유모차 2대를 방 앞에 모아 세어요. 객실 냉장고, 콘센트에 꽂아 둔 충전기, 아이들의 애착 물건도 확인해요.','아침 배달이 늦으면 프런트에 식당이나 가까운 포장처를 물어봐요. 짐이 준비된 사람만 산책하고, 온 가족이 호텔 로비에서 다시 만나요.'],phrases:[['호텔에서 배달 음식은 어디서 받나요?','请问，酒店的外卖在哪里取？我需要下楼吗？']],places:['chicken'],sources:'hotel deliver4 chicken'},
  walk4:{aboutTitle:'08:00부터 선택 · 호텔 주변 한 블록',about:'산시난루 호텔 입구에서 난징동루 보행가로 나가요. 첫날 보았던 거리의 간판을 아침빛에서 다시 찾아보고 같은 길로 돌아와요. 아이들이 더 자면 쉬어도 좋은 시간이에요.',history:'난징루는 상하이의 대표 상업 거리예요. 옛 백화점과 지금의 상점이 나란히 있어, 간판 위쪽을 올려다보면 가게마다 다른 건물 외관을 볼 수 있어요.',points:['아이들과 “어젯밤 불이 켜졌던 간판을 찾을 수 있을까?” 하고 걸어 보세요. 와이탄까지 왕복하는 대신 호텔 쪽 한 구간만 돌아요.','커피가 필요하면 난징동루 353호 위에후이광장점을 확인해요. 짐을 마무리할 가족은 객실에서 쉬고, 차량을 타면 09:45, 열차를 타면 09:25까지 모두 로비에 모여요.'],places:['coffee4'],sources:'road walk foodhall'},
  shop:{aboutTitle:'09:30 무렵 · 문을 연 곳 한 곳만',about:'제일식품상점(上海市第一食品商店)은 난징동루 720호에 있어요. 목표는 선물용 다바이투 우유사탕 한 봉지예요. 바로 먹을 간식이 필요하면 가족 원안의 릴리안 에그타르트도 후보예요.',points:['엑셀에는 09:30 개점, 상권 안내에는 10:00 개점으로 나와요. 12월 29일 영업시각이 확인되기 전에는 상점 앞에서 기다리지 말고, 호텔에서 영업 여부와 돌아올 시간을 먼저 확인해요.','10시 출발안이면 여유가 있을 때만 가까운 열린 가게에서 포장해요. 꼭 사고 싶은 사탕은 첫날 난징동루를 지날 때 먼저 사두면 마지막 날 아침이 편해요.','선물은 大白兔奶糖(흰토끼 우유사탕), 바로 먹을 간식은 蛋挞(에그타르트)로 찾아요. 차량을 타면 한 곳만 보고 09:45에 합류해요. 열차를 타면 09:25 합류라 이 쇼핑은 생략해요.'],phrases:[['흰토끼 우유사탕 작은 포장이 있나요?','请问，有小包装的大白兔奶糖吗？'],['에그타르트 두 개 포장해 주세요','麻烦给我打包两个蛋挞。']],places:['candy','coffee4'],sources:'foodhall candyMap road'},
  out:{aboutTitle:'10:00 차량 출발 제안 · 원안은 10:45',about:'09:45에 로비에서 일곱 명이 만나 객실 두 개를 체크아웃하고 차에 짐을 실어요. 성인 4명, 아이 3명, 위탁 짐 7개와 유모차 2대라 호텔에서 푸동 T1 출발층까지 한 번에 가는 차량이 편해요. 귀국일 차량 예약 여부는 별도로 확인하세요.',pointsTitle:'차량과 열차 중 고르는 법',points:['전용밴 · 전날 기사나 프런트에 승객 7명이 모두 앉고 캐리어 7개와 유모차 2대를 실을 수 있는지 확인해요. 운전기사 좌석을 포함한 7인승이라는 뜻이면 가족 전원이 탈 수 없어요. 한 대로 어렵다면 큰 차량 또는 두 대를 정해요. 승차할 로비 출입구와 차량번호도 받아두세요.','철도 · 南京东路站에서 지하철 2호선 푸동 방면(다음 역 陆家嘴)을 타고 龙阳路站에 내려요. 자기부상열차는 별도 표예요. 磁浮 표지를 따라 매표소에서 당일 항공 예약을 보여주고 浦东机场행 편도 일반석을 요청해요. 종점에서 1号航站楼 → 国际出发 표지를 따라가요.','환승을 줄이려면 · 2호선 종착 표시가 浦东1号2号航站楼인 열차는 공항역까지 그대로 타는 방법도 있어요. 열차 종착역과 승강장 안내를 확인하세요. 철도면 09:25에 로비에 모여 09:40경 출발해요. 호텔에서 역까지 걷기, 엘리베이터, 개찰, 열차 대기 여유를 담은 제안이에요.','가족 엑셀에는 11시 이동, 비고에는 10:45 권장과 철도 55~60분 추산이 있어요. 이 수첩은 차량 10시 출발·11:15 공항 도착을 목표로 잡았어요. 정체 예상이나 차량 지연이 보이면 쇼핑을 생략하고 먼저 떠나요.'],phrases:[['공항 차량과 짐 공간 확인','我们有四个大人、三个孩子、七件大行李和两辆婴儿车。请问这辆车都坐得下、放得下吗？'],['기사에게 T1 국제선 출발층 보여주기','请送我们到上海浦东国际机场一号航站楼国际出发层。我们乘坐大韩航空KE888。'],['자기부상열차 편도표 사기','请问，去浦东机场的磁浮普通单程票怎么买？这是我们今天的航班订单，带孩子需要买几张票？']],sources:'pvgTransit mag4 metro4 metroNext'},
  airport:{aboutTitle:'11:15 도착 목표 · 푸동 T1 국제선',about:'전광판에서 大韩航空(대한항공)·KE888·首尔仁川을 찾아 카운터로 가요. 가족 엑셀의 12:00 도착보다 45분 여유를 둔 목표예요. 도착 후 남은 시간은 수속 줄과 게이트 위치에 따라 달라요.',pointsTitle:'짐을 부친 뒤 아이들과 할 일',points:['여권과 예약을 제시하고 캐리어를 부쳐요. 유모차 두 대는 카운터에서 맡길지, 탑승구 앞까지 쓸 수 있는지, 인천 어디에서 돌려받는지 확인해요. 수하물표는 도착 때까지 보관해요.','国际出发 표지를 따라 출국 심사와 보안검색을 마치고 탑승권의 게이트로 이동해요. 게이트가 바뀌거나 탑승동 이동이 있을 수 있어 전광판을 한 번 더 봐요.','게이트 위치를 먼저 확인한 뒤 가까운 화장실이나 母婴室(수유·기저귀 공간)에 들러요. 시간이 남으면 창가에서 세 아이와 수하물 운반차, 비행기를 미는 차를 찾아보세요. 면세점과 라운지는 남은 시간과 이용 자격을 보고 골라요.'],phrases:[['유모차를 탑승구까지 쓸 수 있나요?','这两辆婴儿车可以用到登机口吗？到了仁川以后在哪里领取？'],['게이트 근처 기저귀 갈 곳이 어디예요?','请问，登机口附近哪里有母婴室？']],sources:'airportMap airportBaby'},
  flyhome:{aboutTitle:'14:00 상하이 출발 · 한국 시각 17:10 도착',about:'귀국편은 가족 항공편표에 적힌 대한항공 KE888이에요. 푸동 T1에서 출발해 인천 T2로 가고, 시차를 뺀 예정 비행시간은 2시간 10분이에요.',points:['가족표의 예정 기종은 A350-900이에요. 당일 실제 게이트와 탑승 마감, 좌석은 탑승권과 전광판에서 확인해요.','탑승 전에 아이 간식과 갈아입을 옷을 꺼내기 쉽게 두세요. 인천에서 유모차를 받을 위치와 와이파이도시락 반납 안내는 휴대폰에 저장해요.'],sources:'flight4 airportMap'},
  incheon:{aboutTitle:'17:10 한국 시각 · 인천 T2',about:'입국심사 후 수하물 전광판에서 KE888의 벨트 번호를 찾고, 카운터에서 안내받은 위치에서 유모차를 받아요. 큰 짐 7개와 유모차 2대가 모이면 세관과 도착장을 지나가요.',points:['T2 1층 3번 출구 옆 와이파이도시락 로밍센터에서 단말기와 대여 구성품을 반납해요. 예약 문자에 별도 반납 지점이 있으면 그 안내를 따라요.','일행은 짐과 함께 실내에서 기다리고, 운전자 한 명이 주차대행 문자에서 인수 구역과 결제 방법을 확인해요. 차를 찾은 뒤 아이들과 만날 위치를 먼저 정해요.'],sources:'wifiReturn'}
});
const deliveryDishes = [
  {ko:'샤오사오싱 닭죽',cn:'鸡粥',when:'귀국일 아침',detail:'호텔과 같은 산시난루의 小绍兴(山西南路店)을 먼저 검색해요. 닭 국물 맛이 나는 부드러운 죽이라 잠이 덜 깬 아이들에게 덜어 주기 좋아요. 가게가 열기 전이면 근처 죽집의 白粥(흰죽)도 좋아요.',ref:'chicken chickenloc congee4'},
  {ko:'돼지고기 완탕국',cn:'鲜肉小馄饨',when:'아이들 아침·야식',detail:'얇은 피에 돼지고기를 넣은 작은 완탕이에요. 국물과 완탕을 따로 담아 달라고 하면 덜 불어요. 양이 작은 아이들끼리는 한 그릇을 나누고 더 시킬 수 있어요.',ref:'wonton4'},
  {ko:'돼지고기 성젠',cn:'鲜肉生煎',when:'어른 아침·야식',detail:'로컬 메뉴 하나를 고르면 바닥을 바삭하게 구운 성젠을 추천해요. 小杨生煎(양스덤플링)을 검색해 가장 가까운 영업점을 골라요. 몇 개가 한 세트인지 보고, 도착하면 먼저 먹어요. 아이 몫은 갈라서 뜨거운 육즙을 식혀요.',ref:'yang breakfast4 ref_dum'},
  {ko:'상하이식 파기름 비빔면',cn:'葱油拌面',when:'디즈니 귀가 후 나눌 면',detail:'파기름과 간장 양념을 비비는 국물 없는 면이에요. 소스를 따로 받아 조금씩 비비면 아이와 어른이 간을 맞춰 먹을 수 있어요.',ref:'noodle4 ref_yuy'},
  {ko:'훙사오러우와 흰밥',cn:'红烧肉',when:'호텔에서 가족 저녁',detail:'달큰한 간장 양념에 삼겹살을 부드럽게 졸인 상하이식 반찬이에요. 米饭(흰밥)을 따로 담고 青菜(채소볶음)를 곁들이면 일곱 명이 함께 나누기 좋아요. 기름진 부위는 어른 몫으로 남겨요.',ref:'pork4 ref_yuy'},
  {ko:'상하이식 돼지갈비튀김과 떡',cn:'排骨年糕',when:'어른들이 먹을 상하이 별미',detail:'도톰한 돼지고기 튀김에 쫄깃한 떡과 소스를 곁들여요. 난징동루 인근 鲜得来를 검색해 영업 중인 지점을 골라요. 배달 직후 먹고, 어린아이에게는 완탕이나 죽을 따로 담아줘요.',ref:'cutlet4 foodhall'}
];
const deliverySteps=[
  '프런트에 먼저 배달 수령 장소를 물어봐요. 로비, 음식 보관대, 배달함 중 호텔이 지정한 곳을 확인해요.',
  '인터넷에 연결해 메이퇀(美团) → 外卖를 열어요. 가입이 필요하면 문자 인증을 받고, 수령인 이름과 실제 연락 가능한 번호를 입력해요. 숙소 지도 핀이 山西南路200号인지 확인해요.',
  '중국어 메뉴 이름을 복사해 검색해요. 영업 중인 지점, 도착 예정 시각, 메뉴 한 개당 수량, 최소 주문금액(起送价)과 배달비(配送费)를 확인해요. 같은 가게에서 함께 주문하면 수령도 한 번이에요.',
  '메뉴와 수량을 고르고 备注에 조리 요청과 수령 방법을 적어요. 식기 수량과 결제 금액을 확인한 뒤 앱에서 결제해요. 도착 알림이나 수령번호를 확인해 정해 둔 곳에서 받아요.'
];
const deliveryPhrases=[
  ['프런트에 수령 장소 묻기','请问，外卖送到以后，我应该去哪里取？'],
  ['아이용 · 고추와 고추기름 빼기','给小朋友吃的，请不要放辣椒和辣油。'],
  ['국물 따로 · 작은 그릇과 숟가락 세 개','请把汤和馄饨分开装，再给我们三个小碗和三把勺子，谢谢。'],
  ['비빔면 소스 따로','麻烦把拌面的酱汁单独装，谢谢。'],
  ['로비에서 직접 받기로 했을 때','我会在酒店大堂取餐。到了请给我发消息，谢谢。']
];
const deliveryCombo = '마지막 날 아침, 한 가게에서 닭죽 2그릇과 완탕 2그릇을 담고 어른용 성젠 2세트를 더하는 조합이에요. 네 어른·세 아이의 가벼운 아침 예시라 세트당 개수와 식사량에 맞춰 조절해요. 한 곳에 없는 메뉴는 같은 가게의 흰죽이나 찐빵(包子)으로 바꿔요.';
function deliveryPanel(){
  const menu=deliveryDishes.map(d=>'<details class="park-ride delivery-dish"><summary><strong>'+H(d.ko)+'</strong><small>'+H(d.when)+' · '+H(d.cn)+'</small></summary><p>'+H(d.detail)+'</p>'+btn('copy',d.cn,'메뉴 중국어 복사','lite')+sourceLinks(guideSources(d.ref))+'</details>').join('');
  const phrases=deliveryPhrases.map(([ko,cn])=>'<details class="phrase"><summary>'+H(ko)+'</summary><p class="phrase-cn" lang="zh-CN">'+H(cn)+'</p>'+speechControls(cn)+btn('copy',cn,'메모 복사','lite')+'</details>').join('');
  return '<div class="btns">'+btn('food','chagee','배달로 마실 자스민 밀크티','btn subbtn')+'</div><p class="kicker">난징동루 숙소 · 가족 7명</p><h2>호텔 배달 메뉴</h2><p>'+H(deliveryCombo)+'</p>'+menu+'<h3 class="section">메이퇀에서 주문하기</h3><ol>'+deliverySteps.map(s=>'<li>'+H(s)+'</li>').join('')+'</ol>'+address(hotel)+'<h3 class="section">프런트와 배달 기사에게</h3>'+phrases+'<p class="note">주소·메뉴·중국어 문구는 오프라인에서도 볼 수 있어요. 영업 지점과 요금은 주문할 때 배달 앱에서 확인해요.</p>'+sourceLinks(guideSources('deliver4'));
}

// Each topic keeps the source of the description separate from a visitor's experience.
const officialPlaces = {
  maglev:'mag',bag:'ref_hotelgov',lunch1:'ref_mall ring',pearl:'ref_pearl pearl',tower:'ref_bookGov',
  tunnel:'tunnel tunneladdr',bund:'bund ref_altb',dinner1:'breakfast4',nanjing:'road walk',
  gozhou:'canal',garden:'canal',boat:'boat canal',bridge:'ref_bridgeSite ref_nolBridge',tea:'canal',
  yuyuan:'ref_yuOffice huxin',bfc:'ref_bfcKo bfc',bfcview:'artcentre curtain',gov:'koryr korhrs',
  xintiandi:'shik',tian:'tian tianstudio',disney:'ref_disOpen',zooland:'ref_disOpen zRide',
  break3:'zStreet zMeet',parade:'parade26',tree:'winter26',caval:'winter26',castle:'winter26',
  shop:'ref_lily walk',familyrides:'poohRide mineRide',dinner3:'pizzaloc bbqmenu',walk4:'road walk'
};
const visitorNotes = {
  lunch1:['같은 정대광장 점도덕에서 점심을 먹은 여행자는 새우 홍미창펀을 가장 마음에 들어 했어요. 아이들과 같이 먹을 한 접시를 먼저 고른다면 이 메뉴부터 보고, 고추고기볶음을 먹고 싶은 어른은 페이다추를 비교해 보세요.','ref_dim ref_fei'],
  tower:['둬윈서점에서 음료를 주문하고 창가에서 황푸강을 보며 쉬었다는 방문기가 있어요. 책을 보는 팀과 창가에 앉을 팀이 나뉘면, 엘리베이터 앞을 만날 곳으로 정해요.','ref_bookReview'],
  tunnel:['반대 방향에서 타 본 여행자는 음악을 들으며 불빛을 보는 사이에 금세 도착했다고 해요. 아이들에게는 놀이기구처럼 긴 코스보다 강 밑을 지나는 짧은 객차 체험이라고 소개해요.','ref_tunnelKr'],
  bund:['밤에 강변에 선 여행자가 사진으로 예상했던 것보다 강바람과 인파를 먼저 느꼈다고 썼어요. 아이들과는 난간 쪽에 오래 서기보다 건너편 동방명주를 배경으로 가족사진부터 남겨요.','ref_bundTrip'],
  nanjing:['난징동루 제일식품상점의 양스덤플링을 찾은 여행자는 새우가 통통했고 갓 구운 만두의 육즙은 아주 뜨거웠다고 적었어요. 산책 중 한 상자를 나눌 때 아이 몫을 먼저 열어 식혀요.','ref_dum'],
  gozhou:['주가각을 다녀온 여행자는 지하철역에서 마을 중심까지 예상보다 멀게 느꼈어요. 우리 가족은 밴을 쓰니 하차 전에 돌아올 승차 지점 이름과 사진을 받아둬요.','ref_zhu'],
  bridge:['주가각 방문기에는 상점이 모인 좁은 골목이 특히 붐볐다고 나와요. 유모차 두 대는 나란히 걷기보다 한 줄로 가고, 다리 전체 사진은 강변에서 먼저 남겨요.','ref_zhu'],
  tea:['직접 2층에서 차를 주문한 여행자는 창가와 안쪽 자리의 요금이 달랐고 차와 다과가 함께 나왔다고 적었어요. 이번 방문은 일요일이니, 일곱 명이 앉기 전에 자리별 가격과 아이 요금을 물어보세요.','ref_firstTea'],
  yuyuan:['구곡교와 호심정에 사람이 가장 많이 모였고, 비가 온 저녁에는 연못과 돌바닥에 조명이 비쳐 예뻤다는 방문기가 있어요. 다리 입구가 붐비면 아이들과 연못 가장자리에서 먼저 사진을 찍어도 좋아요.','ref_yuy'],
  gov:['여섯 명이 함께 간 한국어 방문기에서는 실내 촬영이 제한돼 전시를 보고 밖으로 나왔다고 해요. 가족사진은 골목에서 남기고, 당일 촬영 안내는 입구에서 확인해요.','ref_tian'],
  tian:['아이와 간 여행자는 골목 안에서 수제 사탕을 만드는 모습을 지켜본 게 특히 기억에 남았다고 해요. 쇼핑할 시간이 짧아도 작업 중인 가게가 보이면 잠깐 서서 구경해요.','ref_tianz'],
  break3:['겨울에 주토피아를 찾은 여행자는 빨간 발바닥 아이스크림과 초콜릿을 입힌 라즈베리 마시멜로 바를 둘 다 맛봤어요. 모양은 비슷해 보여도 하나는 얼음과자, 다른 하나는 폭신한 과자예요. 아이가 어느 식감을 원하는지 먼저 골라봐요.','ref_foodPark'],
  zooland:['아이와 방문한 여행자는 일반 대기줄에서 경찰서 내부를 구경한 것도 기억에 남았다고 해요. 두 아들에게 “우리가 경찰서에 출근했네, 누가 먼저 보이나?” 하고 기다리는 시간부터 이야기를 시작해 보세요.','ref_zoo'],
  walk4:['가족여행 중 한 어른만 일찍 나와 난징동루를 걷고 융안백화점을 봤다는 후기가 있어요. 디즈니 다음 날이니 먼저 일어난 가족만 한 블록을 걷는 편이 우리 일정과 맞아요.','ref_tian'],
  shop:['릴리안 치즈 타르트를 먹은 여행자는 크림치즈의 부드러운 질감을 좋아했지만 멀리 돌아갈 정도는 아니었다고 썼어요. 공항 가는 날에는 이미 연 매장을 지날 때만 들러요.','ref_tart'],
  pack:['배달을 이용한 한국어 후기에는 기사에게 객실이 아닌 로비 수령 장소를 따로 알려준 경험이 나와요. 산시난루 숙소의 실제 수령 위치는 첫날 프런트에서 미리 물어봐요.','ref_hotelDelivery']
};
const diningNotes = {
  fei:['다녀온 사람들의 후기 · 같은 체인, 어느 지점인지는 미확인','고추 돼지고기볶음(费大厨辣椒炒肉)을 밥과 먹으려고 여행 중 두 번 갔다는 후기가 있어요. 고추와 마늘이 주재료라 어른용으로 한 접시, 아이들은 같은 상에서 덜 매운 요리를 따로 골라요.','ref_fei'],
  dim:['다녀온 사람들의 후기 · 정대광장점','직접 이 지점에서 먹은 여행자는 바삭한 새우 홍미창펀(金莎海虾红米肠)을 특히 좋아했고 완탕면은 다소 심심하게 느꼈어요. 첫 주문 한 접시로는 홍미창펀을 추천해요.','ref_dim'],
  yang:['다녀온 사람들의 후기 · 난징동루 제일식품상점 지점','돼지고기 성젠과 새우 성젠을 함께 먹은 여행자가 새우의 탄력과 뜨거운 육즙을 꼽았어요. 일정의 훙이광장점에서는 鲜肉生煎을 먼저 보고, 새우 맛은 당일 메뉴판에서 찾아요.','ref_dum'],
  crab:['다녀온 사람들의 후기 · 와이탄 셰자다위안','게살국수를 먹은 여행자는 처음에는 고소했지만 몇 입 뒤에는 진하게 느껴졌다고 해요. 성인들이 한 그릇을 먼저 나눠 맛보고 더 주문하는 편이 좋아요. 옆 가게와 헷갈렸다는 후기라 입구의 蟹家大院 간판도 확인해요.','ref_crab'],
  dongbei:['다녀온 사람들의 후기 · 난징동루 근처 동북인가','부모님과 함께 간 일행은 꿔바로우(锅包肉)와 지삼선(地三鲜) 등을 주문했고 특히 지삼선 반응이 좋았어요. 고기튀김에 가지·감자·피망 볶음을 곁들여 일곱 명이 나눌 만해요.','ref_dong'],
  hotpot:['다녀온 사람들의 후기 · 같은 브랜드, 일월광 지점인지는 미확인','소고기를 추가 주문한 방문자는 백탕·토마토탕·마라탕을 나눠 먹었어요. 우리 가족은 백탕(清汤)과 토마토탕(番茄锅)부터 물어보고, 맵기와 소스 비용을 확인해요.','ref_hot'],
  snack:['주가각 북대가 간식 안내','잎을 벗겨 먹는 돼지고기 자러우(扎肉)와 찹쌀 쫑쯔(粽子)가 소개돼요. 점심이 뒤에 있으니 한 개를 사서 나눠 맛보는 간식으로 골라요.','ref_riverGuide'],
  weishui:['웨이수이위안 메뉴','가게 메뉴에는 민물새우 볶음(油爆河虾)과 뱅어 달걀볶음(银鱼炒蛋)이 있어요. 농어찜은 주가각 지역 안내에 소개된 요리예요. 이 가게에서 파는지는 확인하지 못했어요.','ref_riverGuide weishui','이 지점을 다룬 한국어 방문 후기는 아직 확인하지 못했어요.'],
  river:['주가각 강변 식당 음식 안내','농어찜(清蒸鲈鱼)과 민물새우 요리가 주가각 지역 음식으로 소개돼요. 생선은 한 마리 가격과 무게를 확인한 뒤 주문해요.','ref_riverGuide'],
  cafe:['다녀온 사람들의 후기 · 강남제일다루','차를 주문해 다과와 함께 먹은 방문자는 금목서 아이스티를 골랐어요. 자스민을 더 좋아하면 “有茉莉花茶吗？”라고 물어요. 현재 메뉴와 창가 자리 비용은 직원에게 확인해요.','ref_firstTea'],
  firstTea:['다녀온 사람들의 후기 · 강남제일다루','2층 강변 좌석은 위치에 따라 비용이 달랐다는 후기가 있어요. 금목서차와 자스민차는 다른 꽃차이니 茉莉花茶라고 보여 주세요.','ref_firstTea'],
  huxin:['상하이저널 기사 · 호심정','다리를 건넌 뒤 차를 마시고 싶다면 1층 찻집을 먼저 보고, 2층의 별실과 차 도구 공간은 이용 조건을 물어보세요.','ref_hub'],
  shen:['다녀온 사람들의 후기 · 난징동루 선다청','떡을 좋아하는 여행자는 부드러우면서도 쫀득한 식감을 마음에 들어 했고 줄이 길었다고 해요. 아이들과는 대기가 짧을 때 작은 포장 한 개만 골라요.','ref_tart'],
  laoji:['가게 메뉴 자료 · BFC점 한국어 후기는 미확인','현지 방문 자료에 훈위(熏鱼, 양념 생선튀김)와 술에 재운 게(熟醉大闸蟹)가 나와요. 메뉴 후보로만 보고, 어른은 판매·가격을, 아이와 먹을 요리는 술과 맵기를 따로 물어요.','bfc laofish laocrab'],
  pvk:['디즈니 공식 메뉴 · 한국어 후기는 미확인','어린이 토마토 치즈 피자(番茄芝士披萨)는 공식 메뉴에서 확인한 후보예요. 토마토와 치즈를 먹는 아이가 있으면 입구에서 당일 어린이 세트 구성을 확인해요.','pizzaloc pizzamenu'],
  bbq:['가족 방문 후기 · 트레저 코브 해적 식당','폭립·닭다리·옥수수 등이 나온 모둠을 먹은 가족은 아이들은 잘 먹었고 어른은 가격에 비해 평범했다고 적었어요. 모둠을 고른다면 함께 나오는 밥의 양을 먼저 보고 추가 주문해요.','ref_bbq bbqmenu'],
  souvenir:['다녀온 사람들의 후기 · 릴리안 베이커리','치즈 타르트는 크림치즈가 부드럽다는 후기가 있어요. 첫 방문이면 기본 에그타르트(蛋挞)와 치즈 맛을 하나씩 나눠 먹어 보세요.','ref_tart ref_lily'],
  chicken:['메뉴·위치 자료 · 산시난루점 한국어 후기는 미확인','닭죽(鸡粥)은 호텔과 같은 길에 있는 샤오사오싱의 메뉴 후보예요. 부드러운 아침을 원할 때의 가족용 제안이에요. 배달 가능 여부는 메이퇀에서 확인해요.','chicken chickenloc congee4']
};
const jasmineGuide={
  primary:'차지 백아절현',cn:'伯牙绝弦',shop:'CHAGEE霸王茶姬(上海恒基名人店)',address:'上海市黄浦区南京东路300号恒基名人购物中心L115室',
  taste:'자스민으로 향을 입힌 녹차에 우유를 더한 밀크티예요. 난징동루에서 차지를 마신 한국어 후기에서는 우유보다 꽃향이 먼저 느껴져 이 메뉴를 가장 좋아했다고 해요. 후기 작성자의 방문 지점과 아래 고덕지도 지점은 따로 확인했어요.',
  pure:'주가각 강남제일다루에서는 우유 없이 따뜻한 자스민차(茉莉花茶)가 있는지 물어보세요. 방문자가 실제 주문한 금목서차와 자스민차는 꽃이 달라요. 자스민차 판매는 현장에서 확인해요.',pureAsk:'请问，有热的茉莉花茶吗？不加奶。',
  when:'12월 26일 와이탄에서 난징동루 호텔로 돌아오는 길에 한 잔을 포장해요. 가족이 먼저 쉬고 싶으면 메이퇀에서 霸王茶姬와 伯牙绝弦을 검색해 숙소까지 배달 가능한 지점을 골라요.',
  other:'다른 날 한 잔 더 마신다면 몰리티(茉莉奶白)의 자스민 밀크티도 좋아요. 중국 공식 메뉴에 茉莉奶白라는 이름으로 올라 있어요. 상하이에서 이 브랜드를 마신 한국어 후기에서는 꽃향 위주 음료를 소개했지만 시킨 음료의 정확한 이름은 기억하지 못했어요.',
  phrase:'我想要一杯伯牙绝弦。可以做热的、少糖吗？',phraseKo:'백아절현 한 잔 주세요. 따뜻하게, 덜 달게 가능할까요?',
  productRefs:'ref_product',reviewRefs:'ref_milk',mapRefs:'ref_branch',otherRefs:'ref_mollyMenu ref_molly'
};
function visitorPanel(id){
  const tip=visitorNotes[id];if(!tip)return '';
  return '<h3>다녀온 사람들의 팁</h3><p>'+H(tip[0])+'</p>'+sourceLinks(guideSources(tip[1]),'방문 후기 보기');
}
function diningPanel(id){
  const note=diningNotes[id];if(!note)return '';
  return '<div class="food-reading"><h3>'+H(note[0])+'</h3><p>'+H(note[1])+'</p>'+sourceLinks(guideSources(note[2]),'메뉴 정보 출처').replace('</summary>','</summary>'+(note[3]?'<p>'+H(note[3])+'</p>':''))+'</div>';
}
function jasminePanel(){
  const j=jasmineGuide;
  return '<p class="kicker">난징동루 · 포장 또는 호텔 배달</p><h2>'+H(j.primary)+' · '+j.cn+'</h2><p>'+H(j.taste)+'</p>'+sourceLinks(guideSources(j.productRefs),'브랜드 공식 메뉴')+sourceLinks(guideSources(j.reviewRefs),'한국어 시음 후기')+'<h3>언제 들를까?</h3><p>'+H(j.when)+'</p>'+address({cn:j.shop,addr:j.address})+sourceLinks(guideSources(j.mapRefs),'고덕지도 지점')+'<h3>직원에게 주문하기</h3><p>'+H(j.phraseKo)+'</p><p lang="zh-CN" class="phrase-cn">'+H(j.phrase)+'</p>'+speechControls(j.phrase)+'<div class="btns">'+btn('copy',j.phrase,'주문문 복사')+btn('copy',j.cn,'메뉴명 복사','btn subbtn')+'</div><h3>두 번째 잔 · 몰리티</h3><p>'+H(j.other)+'</p>'+btn('copy','茉莉奶白','메이퇀 검색어 복사','btn subbtn')+sourceLinks(guideSources(j.otherRefs),'공식 메뉴와 한국어 후기')+'<h3>주가각에서 우유 없이</h3><p>'+H(j.pure)+'</p><p lang="zh-CN" class="phrase-cn">'+H(j.pureAsk)+'</p>'+speechControls(j.pureAsk)+btn('copy',j.pureAsk,'찻집에서 쓸 문구 복사','lite')+sourceLinks(guideSources('ref_firstTea'),'강남제일다루 방문기');
}

nearbyPlaces.chagee=[jasmineGuide.primary,'밀크티 · 난징동루 300호',jasmineGuide.shop,jasmineGuide.address,jasmineGuide.when,'ref_product ref_milk ref_branch','chagee'];
food.chagee=['차지 · 자스민 밀크티',jasmineGuide.shop,'난징동루 · 헝지밍런 쇼핑센터 1층',[['伯牙绝弦','백아절현 · 자스민 녹차 밀크티']]];
for(const id of ['nanjing','shop']){
  const stop=days.flatMap(d=>d.items).find(s=>s.id===id);
  stop.foods=[...(stop.foods||[]),'chagee'];
  placeGuides[id].places=[...(placeGuides[id].places||[]),'chagee'];
}

