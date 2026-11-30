# 테스트 실행 결과

- 실행 시각: 2026-11-30T09:47:26.775Z
- 자료 버전: v2-e81e1e3f6c (필수 파일 40개)
- 브라우저 실행 환경: Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션
- v1 업데이트 시험: 원본 v1 폴더로 실행
- 합계: 통과 123 · 실패 0 · 미실행 0 · 실기기 미확인 8

| 실행 환경 | 묶음 | 재현 조건 | 기대값 | 관찰값 | 결과 |
|---|---|---|---|---|---|
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | A. 정상 설치 후 오프라인 재실행 | 새 프로필로 처음 열기(온라인) | 진행 표시 후 '오프라인 준비 완료', 40 / 40, 버전 v2-e81e1e3f6c | 자료 내려받는 중 n / N → 오프라인 준비 완료 · 40 / 40 · v2-e81e1e3f6c | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | E. 메인·뒤로·앞으로·새로고침 (온라인) | 앱을 새로 열기 | 메인에 큰 '어른용'·'아이용' 버튼(그림+글씨, 높이 48px 이상), 장소 검색과 '날짜별로 보기'가 스크롤 없이 함께 보임, 지도 없음, 가로 넘침 0 | {"cards":["어른용:160px:그림","아이용:160px:그림"],"search":true,"dates":true,"map":false,"overflow":0} | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | E. 메인·뒤로·앞으로·새로고침 (온라인) | 메인에서 '아이용' 선택 | 아이용 1일차 지도 | 아이용 · day=0 | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | E. 메인·뒤로·앞으로·새로고침 (온라인) | 1일차 기차 → 어른용 안내 | 아이용 · 자기부상열차 → 공항에서 호텔 가는 길 | 아이용 · 자기부상열차 → 공항에서 호텔 가는 길 | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | E. 메인·뒤로·앞으로·새로고침 (온라인) | 뒤로 → 뒤로 | 기차 아이 화면 → 원래 지도 위치(y=41), 1일차, 포커스는 기차 버튼 | 아이용 · 자기부상열차 → {"y":41,"day":0,"mode":"kid","focus":"maglev"} | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | E. 메인·뒤로·앞으로·새로고침 (온라인) | 앞으로 | 같은 기차 아이 화면 | {"title":"아이용 · 자기부상열차","sheet":["kid","maglev"],"ready":true} | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | E. 메인·뒤로·앞으로·새로고침 (온라인) | 상세에서 새로고침 | 같은 기차 아이 화면, 기록 길이 그대로 | {"title":"아이용 · 자기부상열차","sheet":["kid","maglev"],"day":0,"mode":"kid","len":7,"open":true} 이전 길이 7 | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | E. 메인·뒤로·앞으로·새로고침 (온라인) | 새로고침 뒤 뒤로 | 원래 지도 위치(y=41) | {"y":41,"map":true} | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | E. 메인·뒤로·앞으로·새로고침 (온라인) | 2일차로 바꾸고 장소·식당 탭 → 뒤로 | 2일차 지도(첫 핀 breakfast2) | {"day":1,"tab":"route","first":"breakfast2"} | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | E. 메인·뒤로·앞으로·새로고침 (온라인) | 홈 → 어른용 → 같은 기차 아이콘 | 메인으로 돌아옴(마지막 모드 '아이용'에 선택 표시), 어른용 환승 안내, 대화상자 제목 연결 | 힌트 "아이용 선택 표시" · {"mode":"adult","title":"공항에서 호텔 가는 길","labelled":"sheetTitle"} | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | E. 메인·뒤로·앞으로·새로고침 (온라인) | 상세의 '닫기' | 지도로 돌아오고 포커스는 열었던 기차 버튼 | {"focus":"maglev","map":true} | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (온라인, 360×740) | '웨' 입력(엔터 없이) | shop:weishui 한 건 포함, 입력칸 포커스 유지 | 1건: shop:weishui · 포커스 placeQuery | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (온라인, 360×740) | 'ㅇㅇㅅ' 입력(엔터 없이) | shop:weishui 한 건 포함, 입력칸 포커스 유지 | 2건: shop:weishui, stop:yuyuan · 포커스 placeQuery | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (온라인, 360×740) | '渭水园' 입력(엔터 없이) | shop:weishui 한 건 포함, 입력칸 포커스 유지 | 1건: shop:weishui · 포커스 placeQuery | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (온라인, 360×740) | 'ㅂ' 입력 | stop:bridge(방생교) 포함 | 38건: shop:victor, shop:bbq, shop:snack, shop:park, stop:bridge, stop:meet3 … | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (온라인, 360×740) | 'ㅂㅅㄱ' 입력 | stop:bridge(방생교) 포함 | 1건: stop:bridge | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (온라인, 360×740) | '방생' 입력 | stop:bridge(방생교) 포함 | 1건: stop:bridge | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (온라인, 360×740) | 'ᄇᄉᄀ' 입력(입력기 초성 자모) | stop:bridge(방생교) 포함 | 1건: stop:bridge | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (온라인, 360×740) | '동북인가' 입력 | shop:dongbei 한 건 | shop:dongbei | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (온라인, 360×740) | '둥베이런자' 입력 | shop:dongbei 한 건 | shop:dongbei | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (온라인, 360×740) | '차지' 입력 | shop:chagee 한 건 | shop:chagee, stop:meet3, stop:leave3 | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (온라인, 360×740) | 'CHAGEE' 입력 | shop:chagee 한 건 | shop:chagee | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (온라인, 360×740) | 'chagee' 입력 | shop:chagee 한 건 | shop:chagee | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (온라인, 360×740) | 결과 없는 검색어 'ㅋㅋㅋㅋ' | '일치하는 장소가 없어요'와 지우기 버튼 | 0건 · 일치하는 장소가 없어요.검색어 지우기 | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (온라인, 360×740) | 지역 음식 안내 '강변 식당' | shop:river는 독립 가게로 나오지 않음 | 0건 | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (온라인, 360×740) | 검색어를 여러 번 입력한 뒤 브라우저 기록 길이 | 입력 전과 같음(7) | 7 | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (온라인, 360×740) | 'ㅂㅅㄱ' 결과에서 방생교 열기 | 방생교 상세, 장소명 복사만 있고 주소 버튼 없음 | {"h2":"방생교 · 북대가 옛거리","name":1,"addr":0,"text":"朱家角放生桥"} | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (온라인, 360×740) | '웨' 결과에서 웨이수이위안 열기(360×740) | 제목 바로 아래 복사 영역, 스크롤 없이 두 버튼이 화면 안(높이 48px 이상, 서로 겹치지 않음), 주소는 한 번만, 주문은 그 아래 | {"vw":360,"vh":740,"title":"식당 상세","h2":"웨이수이위안","afterTitle":true,"scrollTop":0,"nameBtn":[198,246,48],"addrBtn":[255,303,48],"overlap":false,"addrShown":1,"clipped":false,"orderBelow":true} | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (온라인, 360×740) | 웨이수이위안 '장소명 복사' | 渭水园 | 클립보드 "渭水园" · 알림 "장소명을 복사했어요" | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (온라인, 360×740) | 웨이수이위안 '주소 복사' | 上海市青浦区朱家角镇北大街182号 | 클립보드 "上海市青浦区朱家角镇北大街182号" · 알림 "주소를 복사했어요" | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (온라인, 360×740) | 웨이수이위안 메뉴 수량 → 주문문 | 油爆河虾 1份 포함 | 您好，我们想点以下菜品： 油爆河虾 1份 谢谢！ | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (온라인, 360×740) | 검색에서 연 상세(새로고침·주문문 거친 뒤) → 뒤로 | 검색어 '웨', 결과 1건, 스크롤 21, 어른용, 포커스는 눌렀던 결과 | {"q":"웨","y":21,"n":1,"mode":"adult","home":true,"focus":"shop:weishui"} | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (온라인, 360×740) | 앞으로 → 다시 뒤로 | food:weishui 상세 → 검색어 '웨' 복원 | food:weishui → "웨" | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (온라인, 360×740) | 관광지·호텔·일반 식당·주문 식당·밀크티·찻집·인근 가게 상세 | 모두 제목 바로 아래에 고덕지도 복사 영역이 하나(인근 가게 목록 안의 주소는 별도) | {"stop:pearl":true,"hotel:":true,"food:yang":true,"food:dim":true,"food:chagee":true,"food:cafe":true,"near:railMuseum":true,"stop:tea":true,"stop:lunch1":true} | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (온라인, 360×740) | 아이용 선택 → '자기부상' 검색 → 결과 열기 → 뒤로 | 아이용 기차 화면 → 검색어 '자기부상'과 결과, 아이용 선택 표시 | stop:maglev, shop:railMuseum → 아이용 · 자기부상열차 → {"q":"자기부상","mode":"kid","pressed":"true","n":2} | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (온라인, 360×740) | 날짜별로 보기 → 1일차 지도의 기차 → 뒤로 | 아이용 기차 화면 → 1일차 지도 위치 y=23 | 아이용 · 자기부상열차 → {"map":true,"day":0,"y":23} | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (온라인, 360×740) | 지도의 홈 → 메인 | 검색어 '자기부상'이 남아 있음 | 자기부상 | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | F. 회귀(온라인, 360px) | 일정 개수(전체) | 12·13·21·7 | 12·13·21·7 | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | F. 회귀(온라인, 360px) | 기본 시간표 순서(4일) | 02 원고의 기본 일정 12·13·17·7개와 같은 ID·순서 | 12·13·17·7 · 순서 일치 | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | F. 회귀(온라인, 360px) | 1일차 지도의 방문·이동 순서 | depart → flightout → maglev → bag → lunch1 → pearl → tower → tunnel → bund → dinner1 → nanjing → home1 | depart → flightout → maglev → bag → lunch1 → pearl → tower → tunnel → bund → dinner1 → nanjing → home1 | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | F. 회귀(온라인, 360px) | 1일차 지도 배치(360px) | 버튼 겹침 0, 지도 밖 0, 글자 잘림 0, 가로 넘침 0, 최소 높이 48px 이상 | {"overlap":0,"outside":0,"clipped":0,"pageOverflow":0,"minH":48} | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | F. 회귀(온라인, 360px) | 2일차 지도의 방문·이동 순서 | breakfast2 → gozhou → garden → boat → bridge → riverlunch → tea → van2 → yuyuan → bfc → bfcview → home2 → rest2 | breakfast2 → gozhou → garden → boat → bridge → riverlunch → tea → van2 → yuyuan → bfc → bfcview → home2 → rest2 | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | F. 회귀(온라인, 360px) | 2일차 지도 배치(360px) | 버튼 겹침 0, 지도 밖 0, 글자 잘림 0, 가로 넘침 0, 최소 높이 48px 이상 | {"overlap":0,"outside":0,"clipped":0,"pageOverflow":0,"minH":48} | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | F. 회귀(온라인, 360px) | 3일차 지도의 방문·이동 순서 | prep3 → sub → gov → xintiandi → walk3 → tian → hotpot → meet3 → van → disney → zooland → break3 → familyrides → dinner3 → leave3 → returnvan → home3 | prep3 → sub → gov → xintiandi → walk3 → tian → hotpot → meet3 → van → disney → zooland → break3 → familyrides → dinner3 → leave3 → returnvan → home3 | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | F. 회귀(온라인, 360px) | 3일차 지도 배치(360px) | 버튼 겹침 0, 지도 밖 0, 글자 잘림 0, 가로 넘침 0, 최소 높이 48px 이상 | {"overlap":0,"outside":0,"clipped":0,"pageOverflow":0,"minH":48} | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | F. 회귀(온라인, 360px) | 3일차 선택 공연 | 지도에는 없고 선택 목록에 parade, tree, caval, castle, 눌러서 열림 | parade, tree, caval, castle · 열림: true | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | F. 회귀(온라인, 360px) | 4일차 지도의 방문·이동 순서 | pack → walk4 → shop → out → airport → flyhome → incheon | pack → walk4 → shop → out → airport → flyhome → incheon | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | F. 회귀(온라인, 360px) | 4일차 지도 배치(360px) | 버튼 겹침 0, 지도 밖 0, 글자 잘림 0, 가로 넘침 0, 최소 높이 48px 이상 | {"overlap":0,"outside":0,"clipped":0,"pageOverflow":0,"minH":48} | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | F. 회귀(온라인, 360px) | 지도 버튼 총수 | 49 | 49 | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | F. 회귀(온라인, 360px) | 지도의 '식당 후보 n곳' | {"lunch1":2,"dinner1":3,"riverlunch":1,"bfc":1,"hotpot":1,"dinner3":2} | {"lunch1":2,"dinner1":3,"riverlunch":1,"bfc":1,"hotpot":1,"dinner3":2} | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | F. 회귀(온라인, 360px) | 강변 점심 상세 | 실제 지점 '웨이수이위안' 1곳 + 별도 '강변 식당 메뉴 참고'(清蒸鲈鱼·东坡肉 보존) | weishui:웨이수이위안 / river:강변 식당 메뉴 참고 · 가이드 메뉴: 清蒸鲈鱼,东坡肉 | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | F. 회귀(온라인, 360px) | 기차 어른용 안내 | 매표소 → 롱양루행 편도표 → 종점 하차 → 지하철표 → 2호선 시내 방향 → 호텔 입구 | 푸동 T1에서 매표소 찾기 → 롱양루행 편도표 사기 → 자기부상열차 탑승 · 종점 하차 → 롱양루에서 지하철표 사기 → 2호선 시내 방향 · 여섯 번째 역 → 난징동루에서 호텔 입구까지 | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | F. 회귀(온라인, 360px) | 호텔 주소 복사 | 上海市黄浦区山西南路200号 | 上海市黄浦区山西南路200号 | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | F. 회귀(온라인, 360px) | 점도덕 주문문(새우 딤섬 2·차슈 찐빵 1) | 水晶三色虾饺 2份, 蜜汁叉烧包 1份만 | 您好，我们想点以下菜品： 水晶三色虾饺 2份 蜜汁叉烧包 1份 谢谢！ | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | F. 회귀(온라인, 360px) | 주문문 복사 | 화면의 주문문과 같음 | 일치 | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | F. 회귀(온라인, 360px) | 식당별 수량 분리 | 페이다추는 모두 0(주문 버튼 비활성), 점도덕 수량은 유지 | {"qty":"0000","disabled":true,"dim":"2010"} | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | F. 회귀(온라인, 360px) | 시간표의 자기부상열차(아이용) | 지도 아이콘과 같은 아이 화면 | 아이용 · 자기부상열차 | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | F. 회귀(온라인, 360px) | 자료별 임시 표시 | 사진=임시 테스트 그림, 이야기 듣기=샘플 음성(기계 합성), 색칠하기=(정식 도안이라 표시 없음), 테스트 도안이면 테스트 색칠 도안 | 사진=임시 테스트 그림, 이야기 듣기=샘플 음성(기계 합성), 색칠하기=, 따라쓰기= · 테스트 도안 문구: 테스트 색칠 도안 · 정식 도안 준비 중 | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | F. 회귀(온라인, 360px) | 정식 사진을 넣는 경로(status: final) | 임시 표시 없음, 장소명과 출처 표시 | {"badge":false,"cap":"상하이 자기부상열차 · 출처: 홍길동 / CC BY 4.0"} | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | F. 회귀(온라인, 360px) | 아이용 사진 3장 넘기기 | 3장 로드, 다음 두 번 → 3 / 3 | true,true,true · {"count":"3 / 3","x":596,"w":298} | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | F. 회귀(온라인, 360px) | 한국어 음성: 탭으로 재생 → 멈춤 → 다시 듣기 | 재생 중(>0.8초) → 멈춤 → 처음부터 다시 재생 | {"t":1.42,"paused":false,"err":null,"btn":"⏸ 멈춤"} → {"t":1.47,"paused":true} → {"t":0.52,"paused":false} | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | F. 회귀(온라인, 360px) | 색칠: 손가락으로 옆 창문(파랑) · 정식 기차 도안 | 옆 창문만 61,126,166, 앞 유리·몸통은 흰색 | {"second":"61,126,166","first":"255,255,255","body":"255,255,255"} | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | F. 회귀(온라인, 360px) | 색칠: 키보드만으로 '빨강 → 앞 유리' | 앞 유리 228,87,46, 결과 문구 표시 | {"first":"228,87,46","status":"앞 유리: 빨강 색으로 칠했어요.","pressed":"true"} (Tab 9회) | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | F. 회귀(온라인, 360px) | '기차' 따라쓰기 · 지우기 | 획이 그려지고(>2000px) 지우면 0 | 0 → 8897 → 0px | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | F. 회귀(온라인, 360px) | 바우처 이미지·PDF 다시 열기 | 720x640 이미지 · 29481B application/pdf %PDF- | 720x640 · 29481B application/pdf %PDF- | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | F. 회귀(온라인, 360px) | 실행 중 스크립트 오류 | 0건 | 0건  | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | A. 정상 설치 후 오프라인 재실행 | 서버·브라우저 종료, HTTP 캐시만 비움, 연결 끊고 재실행 | 앱이 서비스워커에서 열림 | status 200, fromServiceWorker=true | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | A. 정상 설치 후 오프라인 재실행 | 재실행 직후 화면 | 어른용·아이용 선택, 장소 검색, 날짜별로 보기가 있는 메인 | 2개 선택 버튼, 검색칸 1, 날짜 버튼 1, 지도 0 | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | A. 정상 설치 후 오프라인 재실행 | 오프라인 재실행 후 준비 상태 | '오프라인 준비 완료', 40 / 40, 버전 v2-e81e1e3f6c | 오프라인 준비 완료 · 40 / 40 · v2-e81e1e3f6c | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | A. 정상 설치 후 오프라인 재실행 | 오프라인: 2일차 계획표 지도 2장 | map2.webp:946, map3.webp:1292 | map2.webp:946, map3.webp:1292 | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | A. 정상 설치 후 오프라인 재실행 | 오프라인: 아이용 음성(사용자 탭으로 재생) | 재생 위치 > 0.5초, 오류 없음 | {"t":1.23,"paused":false,"err":null} | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | A. 정상 설치 후 오프라인 재실행 | 오프라인: 저장해 둔 예시 PDF | %PDF- 로 시작, 29,481바이트 | {"size":29481,"head":"%PDF-"} | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | E. 메인·뒤로·앞으로·새로고침 (오프라인) | 앱을 새로 열기 | 메인에 큰 '어른용'·'아이용' 버튼(그림+글씨, 높이 48px 이상), 장소 검색과 '날짜별로 보기'가 스크롤 없이 함께 보임, 지도 없음, 가로 넘침 0 | {"cards":["어른용:160px:그림","아이용:160px:그림"],"search":true,"dates":true,"map":false,"overflow":0} | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | E. 메인·뒤로·앞으로·새로고침 (오프라인) | 메인에서 '아이용' 선택 | 아이용 1일차 지도 | 아이용 · day=0 | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | E. 메인·뒤로·앞으로·새로고침 (오프라인) | 1일차 기차 → 어른용 안내 | 아이용 · 자기부상열차 → 공항에서 호텔 가는 길 | 아이용 · 자기부상열차 → 공항에서 호텔 가는 길 | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | E. 메인·뒤로·앞으로·새로고침 (오프라인) | 뒤로 → 뒤로 | 기차 아이 화면 → 원래 지도 위치(y=41), 1일차, 포커스는 기차 버튼 | 아이용 · 자기부상열차 → {"y":41,"day":0,"mode":"kid","focus":"maglev"} | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | E. 메인·뒤로·앞으로·새로고침 (오프라인) | 앞으로 | 같은 기차 아이 화면 | {"title":"아이용 · 자기부상열차","sheet":["kid","maglev"],"ready":true} | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | E. 메인·뒤로·앞으로·새로고침 (오프라인) | 상세에서 새로고침 | 같은 기차 아이 화면, 기록 길이 그대로 | {"title":"아이용 · 자기부상열차","sheet":["kid","maglev"],"day":0,"mode":"kid","len":7,"open":true} 이전 길이 7 | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | E. 메인·뒤로·앞으로·새로고침 (오프라인) | 새로고침 뒤 뒤로 | 원래 지도 위치(y=41) | {"y":41,"map":true} | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | E. 메인·뒤로·앞으로·새로고침 (오프라인) | 2일차로 바꾸고 장소·식당 탭 → 뒤로 | 2일차 지도(첫 핀 breakfast2) | {"day":1,"tab":"route","first":"breakfast2"} | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | E. 메인·뒤로·앞으로·새로고침 (오프라인) | 홈 → 어른용 → 같은 기차 아이콘 | 메인으로 돌아옴(마지막 모드 '아이용'에 선택 표시), 어른용 환승 안내, 대화상자 제목 연결 | 힌트 "아이용 선택 표시" · {"mode":"adult","title":"공항에서 호텔 가는 길","labelled":"sheetTitle"} | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | E. 메인·뒤로·앞으로·새로고침 (오프라인) | 상세의 '닫기' | 지도로 돌아오고 포커스는 열었던 기차 버튼 | {"focus":"maglev","map":true} | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (오프라인, 360×740) | '웨' 입력(엔터 없이) | shop:weishui 한 건 포함, 입력칸 포커스 유지 | 1건: shop:weishui · 포커스 placeQuery | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (오프라인, 360×740) | 'ㅇㅇㅅ' 입력(엔터 없이) | shop:weishui 한 건 포함, 입력칸 포커스 유지 | 2건: shop:weishui, stop:yuyuan · 포커스 placeQuery | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (오프라인, 360×740) | '渭水园' 입력(엔터 없이) | shop:weishui 한 건 포함, 입력칸 포커스 유지 | 1건: shop:weishui · 포커스 placeQuery | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (오프라인, 360×740) | 'ㅂ' 입력 | stop:bridge(방생교) 포함 | 38건: shop:victor, shop:bbq, shop:snack, shop:park, stop:bridge, stop:meet3 … | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (오프라인, 360×740) | 'ㅂㅅㄱ' 입력 | stop:bridge(방생교) 포함 | 1건: stop:bridge | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (오프라인, 360×740) | '방생' 입력 | stop:bridge(방생교) 포함 | 1건: stop:bridge | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (오프라인, 360×740) | 'ᄇᄉᄀ' 입력(입력기 초성 자모) | stop:bridge(방생교) 포함 | 1건: stop:bridge | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (오프라인, 360×740) | '동북인가' 입력 | shop:dongbei 한 건 | shop:dongbei | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (오프라인, 360×740) | '둥베이런자' 입력 | shop:dongbei 한 건 | shop:dongbei | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (오프라인, 360×740) | '차지' 입력 | shop:chagee 한 건 | shop:chagee, stop:meet3, stop:leave3 | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (오프라인, 360×740) | 'CHAGEE' 입력 | shop:chagee 한 건 | shop:chagee | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (오프라인, 360×740) | 'chagee' 입력 | shop:chagee 한 건 | shop:chagee | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (오프라인, 360×740) | 결과 없는 검색어 'ㅋㅋㅋㅋ' | '일치하는 장소가 없어요'와 지우기 버튼 | 0건 · 일치하는 장소가 없어요.검색어 지우기 | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (오프라인, 360×740) | 지역 음식 안내 '강변 식당' | shop:river는 독립 가게로 나오지 않음 | 0건 | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (오프라인, 360×740) | 검색어를 여러 번 입력한 뒤 브라우저 기록 길이 | 입력 전과 같음(7) | 7 | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (오프라인, 360×740) | 'ㅂㅅㄱ' 결과에서 방생교 열기 | 방생교 상세, 장소명 복사만 있고 주소 버튼 없음 | {"h2":"방생교 · 북대가 옛거리","name":1,"addr":0,"text":"朱家角放生桥"} | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (오프라인, 360×740) | '웨' 결과에서 웨이수이위안 열기(360×740) | 제목 바로 아래 복사 영역, 스크롤 없이 두 버튼이 화면 안(높이 48px 이상, 서로 겹치지 않음), 주소는 한 번만, 주문은 그 아래 | {"vw":360,"vh":740,"title":"식당 상세","h2":"웨이수이위안","afterTitle":true,"scrollTop":0,"nameBtn":[198,246,48],"addrBtn":[255,303,48],"overlap":false,"addrShown":1,"clipped":false,"orderBelow":true} | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (오프라인, 360×740) | 웨이수이위안 '장소명 복사' | 渭水园 | 클립보드 "渭水园" · 알림 "장소명을 복사했어요" | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (오프라인, 360×740) | 웨이수이위안 '주소 복사' | 上海市青浦区朱家角镇北大街182号 | 클립보드 "上海市青浦区朱家角镇北大街182号" · 알림 "주소를 복사했어요" | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (오프라인, 360×740) | 웨이수이위안 메뉴 수량 → 주문문 | 油爆河虾 1份 포함 | 您好，我们想点以下菜品： 油爆河虾 1份 谢谢！ | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (오프라인, 360×740) | 검색에서 연 상세(새로고침·주문문 거친 뒤) → 뒤로 | 검색어 '웨', 결과 1건, 스크롤 21, 어른용, 포커스는 눌렀던 결과 | {"q":"웨","y":21,"n":1,"mode":"adult","home":true,"focus":"shop:weishui"} | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (오프라인, 360×740) | 앞으로 → 다시 뒤로 | food:weishui 상세 → 검색어 '웨' 복원 | food:weishui → "웨" | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (오프라인, 360×740) | 관광지·호텔·일반 식당·주문 식당·밀크티·찻집·인근 가게 상세 | 모두 제목 바로 아래에 고덕지도 복사 영역이 하나(인근 가게 목록 안의 주소는 별도) | {"stop:pearl":true,"hotel:":true,"food:yang":true,"food:dim":true,"food:chagee":true,"food:cafe":true,"near:railMuseum":true,"stop:tea":true,"stop:lunch1":true} | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (오프라인, 360×740) | 아이용 선택 → '자기부상' 검색 → 결과 열기 → 뒤로 | 아이용 기차 화면 → 검색어 '자기부상'과 결과, 아이용 선택 표시 | stop:maglev, shop:railMuseum → 아이용 · 자기부상열차 → {"q":"자기부상","mode":"kid","pressed":"true","n":2} | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (오프라인, 360×740) | 날짜별로 보기 → 1일차 지도의 기차 → 뒤로 | 아이용 기차 화면 → 1일차 지도 위치 y=23 | 아이용 · 자기부상열차 → {"map":true,"day":0,"y":23} | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | H. 홈 검색·장소 복사 (오프라인, 360×740) | 지도의 홈 → 메인 | 검색어 '자기부상'이 남아 있음 | 자기부상 | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | A. 정상 설치 후 오프라인 재실행 | 오프라인 실행 중 스크립트 오류 | 0건 | 0건  | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | B. 음성 파일 대신 오류 페이지(HTTP 200 HTML) | 첫 설치에서 MP3 요청에 200 HTML 반환 | 준비 완료가 아님, 사용 중인 버전 없음, 실패 파일로 media/places/maglev/story-ko.mp3 지목 | 내려받기 실패 · 다시 시도 · 36 / 40 · 버전 없음 · 받지 못함: media/places/maglev/story-ko.mp3 (내용이 달라요(손상 또는 오류 페이지)) | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | B. 음성 파일 대신 오류 페이지(HTTP 200 HTML) | 오류가 계속될 때 '자료 내려받기' 3회 연타 | 실패 상태로 끝나고 다시 시도 가능 | 내려받기 실패 · 다시 시도 · 받지 못함: media/places/maglev/story-ko.mp3 (내용이 달라요(손상 또는 오류 페이지)) · 버튼 자료 내려받기 | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | B. 음성 파일 대신 오류 페이지(HTTP 200 HTML) | 서버 정상화 후 '자료 내려받기' | 오프라인 준비 완료 40 / 40 | 오프라인 준비 완료 · 40 / 40 · v2-e81e1e3f6c | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | C. 지도 한 장 누락 → 같은 버전에서 복구 | 정상 캐시에서 media/maps/map3.webp 삭제 후 '다시 확인' | 준비 필요 39 / 40, 빠진 파일로 media/maps/map3.webp 표시 | 오프라인 준비 필요 39 / 40 · 39 / 40 · 빠짐: media/maps/map3.webp | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | C. 지도 한 장 누락 → 같은 버전에서 복구 | 서버가 503인 동안 '자료 내려받기' | 39 / 40에서 재시도 가능한 실패(이유 표시) | 오프라인 준비 필요 39 / 40 · 39 / 40 · 다시 받지 못했어요: HTTP 503 | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | C. 지도 한 장 누락 → 같은 버전에서 복구 | 서버 정상화 후 '자료 내려받기'(같은 배포, 새 버전 없음) | 오프라인 준비 완료 40 / 40 | 오프라인 준비 완료 · 40 / 40 · v2-e81e1e3f6c | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | C. 지도 한 장 누락 → 같은 버전에서 복구 | 서버·브라우저 종료 후 오프라인으로 그 지도 열기 | map3.webp:1292 | map2.webp:946, map3.webp:1292 | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | B. 업데이트에서 음성 파일 대신 오류 페이지 | 정상 버전 사용 중 새 버전의 MP3가 200 HTML | 기존 버전 v2-e81e1e3f6c 사용 가능 표시, media/places/maglev/story-ko.mp3 지목 | 기존 버전 사용 가능 · 새 버전 받기 실패 · 사용 중 v2-e81e1e3f6c · 받지 못함: media/places/maglev/story-ko.mp3 (내용이 달라요(손상 또는 오류 페이지)) | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | B. 업데이트에서 음성 파일 대신 오류 페이지 | 업데이트 실패 뒤 기존 버전 동작 | 지도 2장, 음성 재생 | map2.webp:946, map3.webp:1292 · {"t":1.22,"paused":false,"err":null} | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | B. 업데이트에서 음성 파일 대신 오류 페이지 | 서버 정상화 후 '자료 내려받기' | 새 버전 v2-92f9b9b9ad 검증 완료, 다시 열기 안내 | 오프라인 준비 완료 · 새 버전 적용 대기 · 사용 중 v2-92f9b9b9ad · 다시 열기 버튼 1 | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | D. v1 사용 기기 → 수정본 업데이트(개인 자료 보존) | 원본 v1에 PDF·이미지, 동방명주 14:27, 점도덕 새우 딤섬 2접시 저장 | {"files":"pdf:29481,png:62942","time":"14:27","shrimp":2} | {"files":"pdf:29481,png:62942","time":"14:27","shrimp":2} | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | D. v1 사용 기기 → 수정본 업데이트(개인 자료 보존) | 수정본 배포 중 js/app.js가 HTTP 503 | 설치 중단, 기존 v1 화면이 계속 작동, 개인 자료 그대로 | 503 요청 1회 · {"v1ui":true,"map":true,"installing":false,"caches":2} · {"files":"pdf:29481,png:62942","time":"14:27","shrimp":2} | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | D. v1 사용 기기 → 수정본 업데이트(개인 자료 보존) | 서버 정상화 후 다시 열기 | 수정본 메인 화면, 준비 완료, 버전 v2-e81e1e3f6c, 개인 자료 그대로 | 오프라인 준비 완료 · 40 / 40 · v2-e81e1e3f6c · {"files":"pdf:29481,png:62942","time":"14:27","shrimp":2} | 통과 |
| Playwright Chromium 158.0.8127.36 (headless, Linux) · 360×740 터치 에뮬레이션 | D. v1 사용 기기 → 수정본 업데이트(개인 자료 보존) | 서버·브라우저 종료 후 오프라인 재실행 | 바우처 원본 %PDF-29481, 지도 라벨 14:27, 주문문에 새우 딤섬 2份 | %PDF-29481 · 라벨 14:27 · 您好，我们想点以下菜品： 水晶三色虾饺 2份 谢谢！ · {"files":"pdf:29481,png:62942","time":"14:27","shrimp":2} | 통과 |
| 갤럭시 실기기(Android Chrome) | G. 실기기 | 홈 화면 설치·홈 아이콘으로 실행 | - | 기기와 HTTPS 배포 주소에서 실행하지 못함 | 실기기 미확인 |
| 갤럭시 실기기(Android Chrome) | G. 실기기 | 시스템 뒤로 버튼·제스처 | - | 기기와 HTTPS 배포 주소에서 실행하지 못함 | 실기기 미확인 |
| 갤럭시 실기기(Android Chrome) | G. 실기기 | TalkBack 낭독·포커스 | - | 기기와 HTTPS 배포 주소에서 실행하지 못함 | 실기기 미확인 |
| 갤럭시 실기기(Android Chrome) | G. 실기기 | 중국어 TTS 실제 발화 | - | 기기와 HTTPS 배포 주소에서 실행하지 못함 | 실기기 미확인 |
| 갤럭시 실기기(Android Chrome) | G. 실기기 | 고덕지도에 주소 붙여넣기 | - | 기기와 HTTPS 배포 주소에서 실행하지 못함 | 실기기 미확인 |
| 갤럭시 실기기(Android Chrome) | G. 실기기 | 외부 PDF 뷰어로 바우처 표시 | - | 기기와 HTTPS 배포 주소에서 실행하지 못함 | 실기기 미확인 |
| 갤럭시 실기기(Android Chrome) | G. 실기기 | 스피커로 한국어 음성 청취 | - | 기기와 HTTPS 배포 주소에서 실행하지 못함 | 실기기 미확인 |
| 갤럭시 실기기(Android Chrome) | G. 실기기 | 손가락·펜으로 색칠·따라쓰기 감촉 | - | 기기와 HTTPS 배포 주소에서 실행하지 못함 | 실기기 미확인 |
