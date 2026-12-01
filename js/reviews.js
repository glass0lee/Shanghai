/* 한국어 방문 후기 반영(최종 통합 지시서 3절의 날짜별 표 기준).
   - 추천·먹어본 메뉴·아쉬웠다는 평가를 구분하고, 지점 근거와 방문/게시 시점을 함께 적어요.
   - 후기는 읽는 자료예요. 주문용 중국어(기존 검증 메뉴)와 ‘먹었어요’ 기록은 건드리지 않아요.
   - 한자·단위가 확인되지 않은 메뉴는 주문 행을 만들지 않고 읽기와 ‘먹었어요’만 제공해요.
   - 새 식당은 관광지·끼니의 선택 후보로만 연결해요(일정 53개·지도 핀은 그대로). */
const reviewSources = {
  S01: ["홍미창펀 먹으러 두번이나 찾은 광둥식딤섬전문점 점도덕", "뷰포트의 작은 창 밖 세상 · 2026.05.06", "정대광장 6층", "https://view42.tistory.com/1749"],
  S02: ["페이다추(费大厨辣椒炒肉)", "똔마이 · 2025.11.18", "정대광장 6층", "https://znftnq18.tistory.com/1031"],
  S03: ["Day 2 - 상하이 현지감성 풀코스 여행기", "우디네 · 2025.03.24 (방문 2024.12.19)", "52층 서점 카페", "https://d03161105b.tistory.com/167?category=1294485"],
  S04: ["헌쥬이첸양로우촨 난징동루 제일백화점점 솔직 후기", "marujjing · 2025.05.08", "제일백화점점", "https://marujjing.tistory.com/62"],
  S05: ["헌지우이치엔 제일백화점 양꼬치 맛집 후기", "아띠띠아 · 2025.07.02", "제일백화점점", "https://raibi1.tistory.com/373"],
  S06: ["상하이 - 시에쟈따위엔(蟹家大院)", "작은경험저장소 · 2026.03.06", "와이탄", "https://imitursa.tistory.com/498555"],
  S07: ["난징동루 제일식품상점 소양생전(양스덤플링) 만두", "기린뽀의 일상 · 2018.05.14 (방문 2017.12.16)", "제일식품상점 3층 · 과거 방문", "https://hiiambk.tistory.com/371"],
  S08: ["[내돈내산] 상해 CHAGEE 밀크티 후기", "건강 버스킹 · 2026.01.31", "난징동루역 2번 출구 옆", "https://hopehealth.tistory.com/143?category=1272952"],
  S09: ["상하이 빵집·간식 추천｜바오스푸·릴리안·버터풀 후기", "느린여행 _ Why Rush? · 2026.04.13 (방문 2026.03.25~04.07)", "난징동루 선다청", "https://rolling-dana.tistory.com/entry/%EC%83%81%ED%95%98%EC%9D%B4-%EB%B9%B5%EC%A7%91%EA%B0%84%EC%8B%9D%EC%A7%91-%EC%B6%94%EC%B2%9C-TOP-%EC%B4%9D%EC%A0%95%EB%A6%AC-%EB%B0%94%EC%98%A4%EC%8A%A4%ED%91%B8-%EB%85%B8%ED%8F%AC-%EB%96%A1%EA%B9%8C%EC%A7%80-%EC%86%94%EC%A7%81-%ED%9B%84%EA%B8%B0"],
  S10: ["[주가각_강남제일차루] 여긴 먼데 호객을 안하지", "와 여기 좋다 · 2026.06.11", "주가각 강남제일다루", "https://wowhereisgood.tistory.com/154?category=1571866"],
  S11: ["상하이 여행기 5_ 주가각 = 주자자오 당일치기", "고독한 여행가_goyeo · 2024.01.29", "주가각 · 상호를 밝히지 않은 작은 가게", "https://wandoo-ne.tistory.com/entry/%EC%83%81%ED%95%98%EC%9D%B4-%EC%97%AC%ED%96%89%EA%B8%B0-4-%EC%A3%BC%EA%B0%80%EA%B0%81-%EC%A3%BC%EC%9E%90%EC%9E%90%EC%98%A4-%EB%8B%B9%EC%9D%BC%EC%B9%98%EA%B8%B0-%EC%A4%91%EA%B5%AD%EC%9D%98-%EC%A7%9C%EC%9E%A5%EB%A9%B4-%ED%83%95%ED%9B%84%EB%A3%A8-%EC%8A%A4%ED%83%80%EB%B2%85%EC%8A%A4-%ED%9D%AC%EC%96%B8%EB%8B%88%EB%84%A4-%EA%BC%AC%EC%B9%98-%EC%96%91%EC%8A%A4%EB%8D%A4%ED%94%8C%EB%A7%81"],
  S12: ["중국 상하이 예원 앞 남상만두 찐 후기..추천은 안해요", "paradise is where i am · 2026.09.07", "구곡교 앞 남상만두 · 홀", "https://hhgg2222.tistory.com/entry/%EC%A4%91%EA%B5%AD-%EC%83%81%ED%95%98%EC%9D%B4-%EC%98%88%EC%9B%90-%EC%95%9E-%EB%82%A8%EC%83%81%EB%A7%8C%EB%91%90-%EC%B0%90-%ED%9B%84%EA%B8%B0%EC%B6%94%EC%B2%9C%EC%9D%80-%EC%95%88%ED%95%B4%EC%9A%94"],
  S13: ["중국 상하이 예원 만두 맛집 남상만두 내돈내산 후기", "healingeeee · 2025.02.23", "예원 남상만두 · 포장", "https://healingeeee.tistory.com/400"],
  S14: ["[3월 중국] 상하이 예원 야경 & 맛집 방문-옥란상", "ROBE · 2026.04.22 (방문 2026.03)", "허펑러우 3층", "https://stockddalbae.com/553"],
  S15: ["상하이 여행 후기 Day3 - 임시정부, 신천지, 티엔즈팡", "건강한 몸과 마음 그리고 지갑 · 2025.06.19 (방문 2025.05.10)", "임시정부 청사 인근 면관", "https://healthyhappytogether.tistory.com/entry/%EC%83%81%ED%95%98%EC%9D%B4-%EC%97%AC%ED%96%89-%ED%9B%84%EA%B8%B0-Day3-%EC%9E%84%EC%8B%9C%EC%A0%95%EB%B6%80-%EC%8B%A0%EC%B2%9C%EC%A7%80-%ED%8B%B0%EC%97%94%EC%A6%88%ED%8C%A1-%EC%9A%B0%EC%BA%89%EB%A7%A8%EC%85%98-%EC%98%88%EC%9B%90?category=1177358"],
  S16: ["상하이 새로운 땅 '신천지여행' 가볼만한 곳", "blahblahmin · 2025.11.15 (방문 10.27~31)", "신천지 루원플라자", "https://blahblahmin.tistory.com/73"],
  S17: ["상하이 디즈니랜드 먹거리", "마이리얼트립 커뮤니티 · 2024.12.29", "주토피아 테마·파크 간식 · 개별 매대 미상", "https://www.myrealtrip.com/community/posts/62335"],
  S18: ["[2026 업데이트] 상하이 디즈니랜드 완벽 가이드", "건강한 몸과 마음 그리고 지갑 · 2025.06.17 (방문 2025.05.09)", "파크 안 트론 옆 식당 · 상호 미상", "https://healthyhappytogether.tistory.com/entry/%EC%83%81%ED%95%98%EC%9D%B4-%EC%97%AC%ED%96%89-%ED%9B%84%EA%B8%B0-%EB%94%94%EC%A6%88%EB%8B%88%EB%9E%9C%EB%93%9C-%EC%99%84%EB%B2%BD-%EB%BD%80%EA%B0%9C%EA%B8%B0%EC%98%88%EC%95%BD-%EB%8F%99%EC%84%A0-%EC%8B%9D%EC%82%AC-%EB%B6%88%EA%BD%83%EB%86%80%EC%9D%B4-%ED%83%9D%EC%8B%9C"],
  S19: ["푸동국제공항 제1터미널 탑승장 식당 찾아 점심식사하기", "내가 살아가는 세상 · 2023.12.25", "푸동 T1 · 당시 D71 근처", "https://happyhanae2.tistory.com/367"],
  R1: ["어제 막 돌아온 상하이 여행 후기", "더쿠 · 2026.10.14", "점도덕 정대광장점 · 양꼬치 제일백화점점", "https://theqoo.net/travel/4375520571?listStyle=viewer&m=0"],
  R2: ["엄빠랑 상하이 후기", "더쿠 · 2026.03.05", "난징동루 근처 동북인가 · 번지 없음", "https://theqoo.net/travel/4115296927?category=485291648&filter_mode=best&m=0"],
  R3: ["디즈니랜드 가족 여행기", "이토랜드 · 2026.11.26", "캐리비안 구역 해적 테마 식당 · 상호 미기재", "https://etoland.co.kr/b/freebbs/view/%EC%83%81%ED%95%98%EC%9D%B4-%EC%97%AC%ED%96%89%EA%B8%B033-%EB%94%94%EC%A6%88%EB%8B%88%EB%9E%9C%EB%93%9C-9610977"],
  N1: ["푸젠중루 206호 동북인가 방문기", "marujjing · 2025.05.08", "푸젠중루 206호(본문 지도)", "https://marujjing.tistory.com/64"],
  O1: ["좌정우원 다이마루 지하 2층", "다른 지점", "신세계 다이마루 지하 2층", "https://view42.tistory.com/1786"],
  O2: ["좌정우원 후기", "지점 미상", "지점 미상", "https://noopy0402.tistory.com/253"],
  O3: ["페이다추 후기", "지점 미상", "백화점 지점 미상", "https://jay-92.tistory.com/47"],
  O4: ["동북인가 후기", "번지 미상", "번지 미상", "https://znftnq18.tistory.com/1021"],
  O5: ["아마수작 싱예타이구후이점", "다른 지점", "싱예타이구후이점", "https://healingeeee.tistory.com/408"]
};

/* 한국어 후기에서 고른 새 선택 후보. 중국어 이름·주소는 후기 원문에 있는 것만 넣었어요(없으면 비움). */
const reviewPlaces = {
  yulan: { name: "옥란상", where: "예원 상가 · 허펑러우 3층", cn: "玉兰厢·上海老味道", addr: "上海市黄浦区方浜中路265号豫园商城和丰楼3楼", why: "예원 상가에서 식사가 필요할 때 고를 수 있는 곳이에요. BFC몰 저녁 계획은 그대로예요.", stops: ["yuyuan"] },
  nanxiang: { name: "남상만두", where: "예원 · 구곡교 앞", cn: "", addr: "", why: "1층은 포장, 2~3층은 앉아서 먹는 홀이에요. 후기 두 건 모두 빨대만두는 아쉬웠다고 했어요.", stops: ["yuyuan"] },
  dashidai: { name: "대시대미식면관", where: "임시정부 청사 주변 · 점심 대안", cn: "", addr: "", why: "글쓴이 가족(6명)은 청사에서 5분쯤 걸어갔다고 적었어요. 중국어 간판과 주소는 확인하지 못했어요.", stops: ["gov"] },
  dimXtd: { name: "점도덕 신천지점", where: "신천지 · 루원플라자 지하 1층", cn: "", addr: "", why: "정대광장점과 다른 지점이에요. 신천지 산책 중에 딤섬이 생각날 때의 후보예요.", stops: ["xintiandi"] },
  hopeKaweh: { name: "HOPE KAWEH", where: "푸동공항 T1 · 보안검색 후 탑승장 안", cn: "", addr: "", why: "탑승장 안에서 시간 여유가 있을 때의 후보예요. 2023년 글에서는 D71 탑승구 근처였어요. 우리 항공편 탑승구나 지금 영업 여부를 뜻하지 않아요.", stops: ["airport"] }
};

/* 카드별 후기. lead=첫 화면 한 줄, items=[메뉴 고정 ID, 한국어 메뉴명, 구분, 평가, 출처, 후기 속 표기] */
const REC = "추천", ATE = "먹어본 메뉴", MEH = "아쉬웠다는 평";
const placeReviews = {
  dim: { branch: "정대광장 6층 지점 후기", lead: "둘이 나눠 먹을 딤섬은 홍미창펀부터 골라보세요. 이 지점에 다녀온 두 사람이 모두 맛있게 먹었다고 했어요.", items: [
    ["hongmi", "홍미창펀", REC, "두 후기 모두 맛있게 먹었어요.", "S01 R1", "金莎红米肠"],
    ["hagao", "찐 새우 하가우", REC, "피가 얇다는 좋은 평가예요.", "S01", "传统蒸虾饺"],
    ["curry-hagao", "카레 하가우", REC, "좋은 평가예요.", "S01", "避风塘咖喱虾饺"],
    ["cucumber", "오이무침", ATE, "상큼하다는 사람과 향신료가 아쉽다는 사람이 있어요.", "S01 R1", "椒麻拍黄瓜"],
    ["corn", "옥수수", ATE, "주문했다는 기록만 있어요.", "S01", "避风塘粟米"],
    ["ginger-xlb", "생강 샤오롱바오", MEH, "다른 메뉴보다 아쉬웠대요.", "S01", "灌汤姜汁小笼包"],
    ["wonton-noodle", "완탕면", MEH, "다른 메뉴보다 아쉬웠대요.", "R1", ""]], note: "후기 속 표기는 주문 메뉴의 표기와 다를 수 있어요. 주문은 위 수량 메뉴로 해 주세요. 차 자릿값(茶位)은 음식이 아니에요." },
  fei: { branch: "정대광장 6층 지점 후기", lead: "고추 돼지고기볶음은 간이 진해 밥과 먹기 좋았고, 양배추볶음은 아삭했다는 후기가 있어요.", items: [
    ["pepper-pork", "고추 돼지고기볶음", REC, "간이 진해 밥과 잘 맞았대요. 아이에게 맵지 않다는 뜻은 아니에요.", "S02", ""],
    ["cabbage", "양배추볶음", REC, "아삭했대요.", "S02", ""]], other: "O3" },
  books: { branch: "52층 서점 카페", lead: "52층에서 음료를 주문하고 창가에 앉아 쉬었다는 후기가 있어요(2024년 12월 방문).", items: [], note: "특정 음료의 맛 추천이나 서점 전체의 이용 규칙은 아니에요." },
  lamb: { branch: "제일백화점 B관 6층 지점 후기", lead: "양꼬치, 옥수수알꼬치, 달걀볶음밥부터 골라보세요. 오후 6시에 도착해 140분 기다린 후기가 있어요. 가기 전에 위챗 대기표를 받을 수 있는지 확인하세요.", items: [
    ["lamb", "양꼬치", REC, "여러 후기가 먼저 권해요.", "S04 S05 R1", ""],
    ["corn", "옥수수알꼬치", REC, "좋게 평가했어요.", "S04", ""],
    ["egg-rice", "달걀볶음밥", REC, "좋게 평가했어요.", "S04", ""],
    ["shrimp", "새우꼬치", ATE, "긍정적인 평가예요.", "S04 S05", ""],
    ["chive", "부추구이", ATE, "긍정적인 평가예요.", "S04 S05", ""],
    ["cucumber", "오이무침", ATE, "긍정적인 평가예요.", "S05", ""],
    ["enoki-mala", "마라 팽이버섯구이", ATE, "먹어본 메뉴예요.", "S05", ""],
    ["enoki-vinegar", "식초 맛 팽이버섯볶음", ATE, "먹어본 메뉴예요. 위의 구이와 같은 음식인지는 확인하지 못했어요.", "S04", ""],
    ["tripe", "대창", MEH, "일행 안에서도 좋고 싫음이 갈렸어요.", "S04", ""],
    ["spicy-sausage", "매운 소시지", MEH, "자극적이라는 평이에요.", "S04", ""]], note: "140분 대기는 한 방문자의 경험(2025년 5월 글)이에요. 예약이 꼭 필요하다는 뜻은 아니에요." },
  crab: { branch: "와이탄점 후기", lead: "수게 게살국수는 몇 입 뒤 느끼했고 가격을 생각하면 다시 찾기 어렵다는 후기가 있어요. 영상에서 좋게 본 트러플 게살밥은 다른 메뉴예요.", items: [
    ["crab-noodle", "수게 게살국수", MEH, "몇 입 뒤 느끼했다는 한국어 시식기예요.", "S06", "蟹黄面"],
    ["truffle-rice", "트러플 게살밥", REC, "영상 출연자가 세 가지 게 요리 중 가장 좋아했어요(아래 ‘영상에서 보기’).", "", ""]] },
  dongbei: { branch: "푸젠중루 206호 지점 후기", lead: "꿔바로우는 바삭하고 소스가 새콤해서 신맛을 좋아하면 권한다는 후기가 있어요. 마파두부와 볶음밥도 이 지점에서 좋게 먹었대요.", items: [
    ["guobaorou", "꿔바로우", REC, "바삭하고 새콤해요.", "N1", ""],
    ["mapo", "마파두부", REC, "이 지점에서 좋게 평가했어요.", "N1", ""],
    ["fried-rice", "볶음밥", REC, "이 지점에서 좋게 평가했어요.", "N1", ""],
    ["disanxian", "지삼선", ATE, "난징동루 근처 동북인가에서 주문한 기록이에요. 어느 지점인지는 확인하지 못했어요.", "R2", ""]], other: "O4" },
  yang: { branch: "다른 매장의 과거 후기", lead: "새우 성젠은 새우 식감이 좋았고 고기 성젠도 포장해 먹었다는 후기가 있어요. 2017년에 제일식품상점 3층 매장에서 먹은 기록이에요.", items: [
    ["shrimp-shengjian", "새우 성젠", ATE, "제일식품상점 3층 매장(2017년 방문).", "S07", ""],
    ["pork-shengjian", "고기 성젠", ATE, "제일식품상점 3층 매장(2017년 방문).", "S07", ""]], note: "훙이광장점이나 다후춘과는 다른 매장이에요. 지금도 영업하는지, 아침에 문을 여는지는 확인하지 못했어요." },
  chagee: { branch: "난징동루에서 마신 후기", lead: "꽃향을 좋아하면 백아절현(伯牙绝弦)부터 골라보세요. 구수한 향이 좋으면 우롱 밀크티 계복난향과 비교해 보세요.", items: [
    ["boya", "백아절현", REC, "꽃향이 나는 자스민 밀크티예요.", "S08", "伯牙绝弦"],
    ["oolong", "계복난향(우롱 밀크티)", ATE, "구수한 향이에요.", "S08", ""],
    ["lemon-tea", "레몬티", ATE, "먹어본 메뉴예요.", "S08", ""],
    ["matcha", "말차", ATE, "먹어본 메뉴예요.", "S08", ""]], note: "후기의 매장은 난징동루역 2번 출구 옆이에요. 우리가 찾는 헝지밍런점과 같은 매장인지는 확인하지 못했어요. 당도와 얼음은 주문할 때 고를 수 있는지 물어보세요." },
  shen: { branch: "난징동루 선다청 후기", lead: "코코넛·흑임자 떡은 식감과 속 조합이 인상적이었다는 후기가 있어요.", items: [
    ["coconut-sesame", "코코넛·흑임자 떡", REC, "식감과 속 조합이 좋았대요.", "S09", ""],
    ["mugwort", "쑥팥떡", MEH, "겉이 조금 단단했대요.", "S09", ""]], note: "계화 찹쌀떡(桂花条头糕)과는 다른 떡이에요." },
  firstTea: { branch: "강남제일다루 방문 후기", lead: "금목서 아이스티와 다과를 주문했고, 창가와 안쪽은 자리 요금이 달랐다는 후기가 있어요. 2층에서 차를 마셨대요.", items: [
    ["osmanthus-iced-tea", "금목서 아이스티", ATE, "글쓴이가 직접 주문했어요.", "S10", ""],
    ["tea-snacks", "다과", ATE, "차와 함께 나왔어요.", "S10", ""]], note: "자스민차가 있는지는 가게에서 물어보세요. 유모차로 2층에 오를 수 있는지는 확인하지 못했어요." },
  river: { branch: "주가각 지역 간식 메모", lead: "한 방문객은 주가각의 작은 가게에서 짜장면과 납작한 구운 만두를 먹고 흑호떡을 서비스로 받았다고 적었어요. 가게 이름은 나오지 않아요.", items: [] },
  ytAhma: { branch: "신천지점 방문 후기", lead: "쌀모찌 밀크티가 가장 좋았다는 한국어 방문 후기가 있어요. 말차 음료에 녹차 아이스크림을 추가해 비교했대요.", items: [
    ["mochi-milk-tea", "쌀모찌 밀크티", REC, "신천지점에서 마시고 가장 좋았대요.", "S16", ""],
    ["matcha-icecream", "말차 음료 + 녹차 아이스크림", ATE, "비교해 마셨어요.", "S16", ""]], other: "O5" },
  hotpot: { branch: "일월광중심점 후기는 확인하지 못했어요", lead: "이번 조사에서 이 지점 후기는 확인하지 못했어요. 11:50 점심 계획과 기존 메뉴는 그대로예요.", items: [], note: "백탕·토마토탕, 셀프바 이야기는 다른 지점이나 지점을 알 수 없는 후기라서 이 지점 안내로 쓰지 않았어요.", other: "O1 O2" },
  laoji: { branch: "BFC점 후기는 확인하지 못했어요", lead: "이번 조사에서 이 지점의 한국어 후기는 더 찾지 못했어요. 기존 메뉴와 주문 단위는 그대로예요.", items: [] },
  bbq: { branch: "근처 해적 테마 식당 후기 · 상호 미확인", lead: "캐리비안 구역의 해적 테마 식당에서 아이들이 모둠을 잘 먹었고, 어른은 가격에 비해 평범했다는 후기가 있어요. 글에 가게 이름은 없어요.", items: [
    ["platter", "모둠", ATE, "아이들이 잘 먹었대요. 어른에게는 평범했대요.", "R3", ""]] },
  yulan: { branch: "허펑러우 3층 지점 후기", lead: "메이간채 훙사오러우, 파기름 비빔면, 파기름 닭고기를 먼저 골라보세요. 파를 넣은 성젠도 식감이 좋았대요.", items: [
    ["meigancai-hongshaorou", "메이간채 훙사오러우", REC, "먼저 권한 메뉴예요.", "S14", "梅干菜经典红烧肉"],
    ["scallion-noodle", "파기름 비빔면", REC, "먼저 권한 메뉴예요.", "S14", "老上海葱油拌面"],
    ["scallion-chicken", "파기름 닭고기", REC, "먼저 권한 메뉴예요.", "S14", "热锅葱油鸡"],
    ["scallion-shengjian", "파 성젠", ATE, "식감이 좋았대요.", "S14", "生煎葱蓉包"],
    ["rice", "흰밥(한 그릇)", ATE, "곁들임이에요.", "S14", "崇明香米饭"],
    ["bun", "찐빵", ATE, "곁들임이에요.", "S14", "风味秧草包"]], note: "후기에 적힌 표기예요. 주문 단위는 확인하지 못해 수량 주문은 넣지 않았어요. 화면의 한자를 보여 주며 주문해 보세요." },
  nanxiang: { branch: "구곡교 앞 남상만두 후기 2건", lead: "빨대만두는 두 후기 모두 육즙 향과 두꺼운 피가 아쉬웠다고 했어요. 새우 샤오롱바오는 새우 식감은 좋았지만 피가 조금 두꺼웠대요.", items: [
    ["straw-bun", "빨대만두", MEH, "육즙 향과 두꺼운 피가 아쉬웠대요.", "S12 S13", "灌汤包"],
    ["shrimp-xlb", "새우 샤오롱바오", ATE, "새우 식감은 좋았고 피는 조금 두꺼웠대요(한 사람의 평가).", "S12", ""]] },
  dashidai: { branch: "청사 인근 면관 · 가족 방문 후기", lead: "초등학생이 고기국수를 고기까지 한 그릇 먹었다는 가족 후기가 있어요. 돈가스는 얇고 뼈가 있었대요.", items: [
    ["meat-noodle", "고기국수", REC, "초등학생이 한 그릇을 다 먹었대요.", "S15", ""],
    ["egg-zhajiang", "달걀을 올린 짜장면", ATE, "주문한 메뉴예요.", "S15", ""],
    ["pork-cutlet", "돈가스", MEH, "얇고 뼈가 있었대요.", "S15", ""]], note: "일곱 명이 함께 앉을 수 있는지, 유모차가 들어가는지는 확인하지 못했어요." },
  dimXtd: { branch: "신천지 루원플라자 지점 후기", lead: "홍미창펀을 먼저 권한 후기가 있어요. 하가우와 오이무침은 먹어본 메뉴예요.", items: [
    ["hongmi", "홍미창펀", REC, "먼저 권한 메뉴예요.", "S16", ""],
    ["hagao", "하가우", ATE, "먹어본 메뉴예요.", "S16", ""],
    ["cucumber", "오이무침", ATE, "먹어본 메뉴예요.", "S16", ""]] },
  hopeKaweh: { branch: "푸동 T1 탑승장 안 · 2023년 후기", lead: "게살 샤오롱바오에 특히 만족했고 우육면도 맛있었다는 후기가 있어요. 우육면에는 당시 고수가 올라갔대요.", items: [
    ["crab-xlb", "게살 샤오롱바오", REC, "특히 만족했대요.", "S19", ""],
    ["beef-noodle", "우육면", REC, "맛있었대요. 당시 고수가 올라갔어요.", "S19", ""]] }
};
/* 일정 카드(식당이 아닌 곳)에 붙이는 한 줄 메모 */
const stopReviewNotes = {
  break3: ["주토피아 간식 후기", "라즈베리 마시멜로 바는 초콜릿을 입힌 마시멜로라 크고 나눠 먹기 좋았다는 추천이 있어요. 발바닥 아이스크림은 글쓴이가 새콤한 맛(본인 표현으로 복분자 맛)을 좋아했대요. 가젤 뿔 프레첼은 가격에 비해 평범했대요. 어느 매대에서 파는지는 글에 없어요.", "S17"],
  dinner3: ["트론 근처 식당 후기 · 상호 미상", "소시지·치킨 세트는 무난했고 아이가 햄버거를 남겼다는 한 가족의 후기가 있어요. 피노키오 키친이나 바보사 바운티의 메뉴 이야기는 아니에요.", "S18"],
  walk4: ["제일식품상점 3층 양스덤플링 · 과거 아침 포장 후기", "2017년에 이 매장에서 새우·고기 성젠을 아침에 포장해 먹었다는 글이 있어요. 지금 영업하는지, 출국일 아침에 여는지는 확인하지 못했어요.", "S07"]
};

/* 등록은 여러 번 불러도 지점·출처·연결이 늘지 않아요 */
function registerReviews() {
  for (const [k, v] of Object.entries(reviewSources)) placeReferences["rv_" + k] = ["한국어 후기 " + k + " · " + v[0], v[3]];
  for (const [id, p] of Object.entries(reviewPlaces)) {
    nearbyPlaces[id] = [p.name, p.where, p.cn, p.addr, p.why, reviewSrcOf(id).map(k => "rv_" + k).join(" "), ""];
    if (!extraPicks.some(x => x.id === id)) extraPicks.push({ id, stops: p.stops, scope: "food" });
    for (const s of p.stops) { const g = placeGuides[s]; if (g && !(g.places || []).includes(id)) g.places = [...(g.places || []), id]; }
  }
  Object.assign(signatureDishes, {
    yulan: [["meigancai-hongshaorou", "메이간채 훙사오러우"], ["scallion-noodle", "파기름 비빔면"], ["scallion-chicken", "파기름 닭고기"], ["scallion-shengjian", "파 성젠"]],
    nanxiang: [["straw-bun", "빨대만두"], ["shrimp-xlb", "새우 샤오롱바오"]],
    dashidai: [["meat-noodle", "고기국수"], ["egg-zhajiang", "달걀을 올린 짜장면"]],
    dimXtd: [["hongmi", "홍미창펀"], ["hagao", "하가우"]],
    hopeKaweh: [["crab-xlb", "게살 샤오롱바오"], ["beef-noodle", "우육면"]]
  });
  /* 추천 순서에 쓰는 대표 음식 종류: 식당의 주력 메뉴만. 밥·음료·밑반찬은 넣지 않아요. */
  Object.assign(dishKinds, {
    dim: { "金莎海虾红米肠": "홍미창펀" },
    dimXtd: { hongmi: "홍미창펀", hagao: "하가우" }
  });
  Object.assign(searchAliases, { shen: ["쉔다청", "선다청"], yulan: ["옥란상", "玉兰厢"], nanxiang: ["남상만두", "난샹만두"], dimXtd: ["점도덕 신천지", "딤섬"], hopeKaweh: ["호프 카웨", "HOPE KAWEH"], dashidai: ["대시대", "면관"] });
}

const reviewTagClass = { [REC]: "rec", [ATE]: "ate", [MEH]: "meh" };
function reviewSourceList(ids) {
  return ids.filter(k => reviewSources[k]).map(k => { const [title, who, scope, url] = reviewSources[k]; const u = safeUrl(url); return '<li><b>' + k + '</b> ' + H(title) + '<small>' + H(who) + ' · ' + H(scope) + '</small>' + (u ? ' <a href="' + H(u) + '" target="_blank" rel="noopener">원문 열기</a>' : "") + '</li>'; }).join("");
}
/* 식당·카페 카드: 첫 화면에는 한 줄과 메뉴 1~3개, 나머지는 ‘다른 메뉴와 후기’에 접어요 */
function reviewHTML(id) {
  const r = placeReviews[id]; if (!r) return "";
  const item = ([mid, ko, tag, text, src, cn]) => '<li class="rv-item" data-menu="' + H(mid) + '"><span class="rv-tag rv-' + reviewTagClass[tag] + '">' + tag + '</span><b>' + H(ko) + '</b>' + (cn ? ' <span class="rv-cn" lang="zh-CN">' + H(cn) + '</span>' : "") + '<p>' + H(text) + (src ? ' <small>' + H(src.split(" ").join(" · ")) + '</small>' : "") + '</p></li>';
  const top = r.items.filter(i => i[2] === REC).slice(0, 3), rest = r.items.filter(i => !top.includes(i));
  const ids = [...new Set(r.items.flatMap(i => i[4] ? i[4].split(" ") : []).concat(r.srcs || []))];
  const allIds = ids.length ? ids : Object.keys(reviewSources).filter(k => (r.lead + (r.note || "")).includes(k));
  const others = (r.other || "").split(" ").filter(Boolean);
  /* 옛 후기 메모에만 있던 출처는 여기 한 목록에 합쳐요(같은 글은 한 번만) */
  const extraOld = typeof isOldReviewNote === "function" && isOldReviewNote(id) ? oldNoteExtraLinks(id).filter(l => safeUrl(l[1])) : [];
  return '<section class="review-box" data-review="' + H(id) + '"><h3>다녀온 사람들의 후기 <small>' + H(r.branch) + '</small></h3><p class="rv-lead">' + H(r.lead) + '</p>' + (top.length ? '<ul class="rv-list">' + top.map(item).join("") + '</ul>' : "") +
    '<details class="edit rv-more"><summary>다른 메뉴와 후기</summary>' + (rest.length ? '<ul class="rv-list">' + rest.map(item).join("") + '</ul>' : "") + (r.note ? '<p class="note">' + H(r.note) + '</p>' : "") +
    (reviewSrcOf(id).length || extraOld.length ? '<h4>후기와 메뉴 출처</h4><ul class="rv-src">' + reviewSourceList(reviewSrcOf(id)) + extraOld.map(([t, u]) => '<li class="rv-oldsrc"><a href="' + H(u) + '" target="_blank" rel="noopener">' + H(t) + '</a></li>').join("") + '</ul>' : "") + (others.length ? '<h4>다른 지점·지점을 알 수 없는 글(참고만)</h4><ul class="rv-src rv-other">' + reviewSourceList(others) + '</ul>' : "") + '</details></section>';
}
/* 카드에 연결된 후기 번호(중복 없이) */
const reviewLeadSrc = { books: ["S03"], river: ["S11"], firstTea: ["S10"], chagee: ["S08"], shen: ["S09"], yang: ["S07"], lamb: ["S04", "S05", "R1"] };
function reviewSrcOf(id) { const r = placeReviews[id]; if (!r) return []; return [...new Set([...(reviewLeadSrc[id] || []), ...r.items.flatMap(i => i[4] ? i[4].split(" ") : [])])]; }
function stopReviewHTML(id) {
  const n = stopReviewNotes[id]; if (!n) return "";
  return '<section class="review-box" data-review-stop="' + H(id) + '"><h3>' + H(n[0]) + '</h3><p class="rv-lead">' + H(n[1]) + '</p><details class="edit rv-more"><summary>후기 출처</summary><ul class="rv-src">' + reviewSourceList(n[2].split(" ")) + '</ul></details></section>';
}

registerReviews();
