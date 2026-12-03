# 상하이 가족 여행수첩 · v2.9.2 (12월 28일 홈 동선·문구 = 시간표 = 디즈니 상세 · 아이콘 29개 · 끼니별 실제 식당 · 이동 49구간 · 예원 저녁 · 디즈니 가족 동선 · 아이용 색칠 네 도안)

안드로이드 홈 화면에 추가해 오프라인으로 쓰는 웹앱(PWA)이에요. 기존 시안의 일정 53개, 식당 메뉴·주소·중국어 문장, 바우처 저장, 중국어 읽기는 그대로이고, v1 검수에서 나온 10건을 반영했어요. 처리 내역은 [CHANGES-v2.md](CHANGES-v2.md), 실제 테스트 결과는 `test-results/run-<시각>/RESULTS.md`에 있어요.

## 여는 방법

**PC에서 바로 보기** — 이 폴더에서 아래 명령을 실행하고 크롬으로 `http://localhost:8000` 을 열어요. (`index.html`을 더블클릭해 `file://`로 열면 화면은 보이지만 오프라인 저장은 되지 않아요.)

```bash
python3 -m http.server 8000
```

**가족 휴대폰에 배포** — 오프라인 저장과 홈 화면 설치는 `https://` 주소에서만 돼요. 이 폴더의 내용물을 정적 호스팅(GitHub Pages 등)에 올리고 주소를 가족에게 보내 주세요. 가족용 설치 순서는 [INSTALL-KO.md](INSTALL-KO.md)에 있어요. 실제 바우처는 사이트에 올리지 않고 각자 휴대폰의 바우처 탭에서 저장해요.

v1을 이미 연 휴대폰은 같은 주소를 인터넷에 연결된 상태로 다시 열면 수정본을 받아요. 저장해 둔 바우처·시간 수정·주문 수량은 그대로 남아요.

## 화면 흐름

앱을 새로 열면 바로 **홈(날짜별 그림 지도)**이 나와요. 하단 탭은 왼쪽부터 **일정 / 장소식당 / 홈 / 바우처 / 설정**이고, 탭 바로 위 한 줄에 ‘어른용 · 오프라인 준비 완료’처럼 지금 모드와 저장 상태가 보여요.

- **홈**: 날짜 버튼 4개, 이름을 부르는 인사 한 줄, 통합 검색, 그날의 표지 그림과 세로 동선. 가운데 집은 어느 탭에서든 한 번에 보던 날짜의 지도로 돌아와요.
- **일정**: 4일 시간표 한 줄기. **장소식당**: ‘장소’(여행지, 같은 장소는 방문일을 한 카드에)와 ‘식당’(여행 전체 지점을 대표 음식별로). **바우처**: 예약 자료 5종과 호텔 객실 2실. **설정**: 이름과 사용 모드, 일정 변경 내보내기, 오프라인 저장.
- 처음 쓰는 기기는 어른용으로 시작하고, 쓰던 기기는 마지막 모드를 이어 써요. 첫 날짜는 여행 중이면 그날, 여행 전이면 1일차, 여행 뒤면 4일차예요.

검색은 4일 전체를 대상으로 해요. 한 글자(‘웨’), 초성(‘ㅂㅅㄱ’), 중국어(‘渭水园’), 영문(‘CHAGEE’), 메뉴 이름(‘양배추볶음’)으로 찾아요. 어른용 장소 상세는 제목 바로 아래에 ‘장소명 복사’와 ‘주소 복사’가 있어요.

상세에서 뒤로 가면 검색으로 들어온 경우 검색어와 결과로, 지도로 들어온 경우 보던 날짜와 지도 위치로, 장소식당에서 들어온 경우 고른 목록·검색어·스크롤로 돌아와요. 새로고침·앞으로 가기는 보던 화면을 그대로 복원해요.

실제 호텔 바우처(예약자 정보·예약 PIN 포함)는 이 폴더와 배포 사이트에 넣지 않아요. 가족에게 따로 전달한 PDF 4개를 각 휴대폰에서 ‘바우처 → 호텔 바우처 → 호텔 바우처 가져오기’로 한 번에 넣어요.

## 폴더 구성

| 파일 | 내용 |
|---|---|
| `js/trip-content.js` | 시안에서 옮긴 일정·장소 설명·식당 메뉴·바우처 목록·중국어 문장 |
| `js/route-data.js` | 날짜별 지도의 방문 순서, 교통 아이콘, 지역 메뉴 가이드 구분(`foodGuides`) |
| `js/place-media.js` | 지도 아이콘 그림(`iconFiles`), 장소별 사진·음성·색칠 도안·이름으로 고르는 색칠 영역·따라쓰기 단어 |
| `js/shops.js` | v2.5 화면 자료: 식당 대표 음식 그룹·둘째 줄·지점 그림(`shopMeta`, `shopIconFiles`), 날짜 표지·아이용 그림(`artBank`, `kidArt`), 홈 인사, 호텔 객실과 파일 이름 연결(`hotelRooms`, `hotelFileMap`) |
| `js/v27.js` | v2.7 자료와 기능: 후기·출처 합치기, 일정별 내 메모(`shTripNotes`), 체인 지점(`brands`), 예약·줄서기 안내(`shopBooking`), 쇼핑리스트(`shopList`, `shTripBought`), 메뉴·교통 단계 사진 연결(`menuPhotos`, `rideStepPhotos`), 화면에서 빼는 추천(`hiddenShops`) |
| `js/v28-data.js` · `js/v28.js` | v2.8 확정값(`data/*.json`에서 `tools/build-v28-data.py`로 생성)과 기능: 첫날 저녁 표시 계층, 한국어 여행책 원고, 새 지점 네 곳, 일정별 후보 83쌍, 교통 6단계 사진, 가족 책 사진 가져오기(IndexedDB `shTripFamilyPhotos`) |
| `js/v29-data.js` · `js/v29.js` | v2.9 확정값(`data/*.json`에서 `tools/build-v29-data.py`로 생성)과 기능: 아이콘 연결표, 끼니별 선택, 2일차 저녁 선택(`shTripDinner2`), 이동 49구간, 책 문구 40건, 예원 카드 11개, 가족 사진 2형식 팩, 디즈니 지도·당일 판단(`shTripDisneyDay`)·채택한 오늘의 추천 순서(`shTripDisneyRoute`, 12월 28일 홈 지도·시간표·상세·다음 일정이 함께 읽는 `visitOrder`/`mapStops`)·공식 PDF(IndexedDB `shTripFamilyFiles`), 색칠 도안 좌표 |
| `js/search.js` | 홈 화면 장소 검색(초성·부분 일치·중국어) |
| `js/photos.js` · `media/photos/` | 실제 사진 37장의 설명·촬영자·이용 조건과 장소 연결(`tools/build-photos.py`가 생성) |
| `js/reviews.js` | 한국어 방문 후기(출처 28건, 카드별 추천·먹어본 메뉴·아쉬웠다는 평)와 새 선택 후보 5곳 |
| `js/extras.js` | 사진 보기, ‘먹었어요’ 기록과 추천 순서, 밴 메모, 유모차 안내, 출발 전 확인 |
| `js/video-picks.js` · `js/local-picks.js` | 여행 영상에서 고른 7곳과 기존 카드 메모 5건, 한국어 후기에서 고른 헌지우이첸 양꼬치와 날짜별 추천 연결 |
| `js/route-map.js` · `js/kid.js` · `js/offline.js` · `js/app.js` | 지도, 아이용 화면, 오프라인 준비 화면, 화면 이동과 기록 |
| `sw.js` · `offline-files.js` | 오프라인 저장과 검증. `offline-files.js`는 자동 생성 파일이에요 |
| `media/` · `icons/` | 계획표 지도 6장, 지도·음식·모드 그림(`media/icons/`), 날짜 표지·발자국·지도 종이(`media/art/`), 선 그림 4장(`media/coloring/`), 기차 색칠 도안·샘플 음성, 예시 바우처, 앱 아이콘. 그림별 사용 화면은 [ART-MAP-v2.5.md](ART-MAP-v2.5.md) |
| `tools/` · `test-results/` | 목록 생성기, 회귀 테스트, 실행 결과와 화면 캡처 (오프라인 필수 목록에는 들어가지 않아요) |

## 오프라인 준비가 판정되는 방식

- `tools/build-precache.py`가 필수 파일마다 경로·크기·SHA-256을 `offline-files.js`에 적어요.
- 서비스워커(`sw.js`)가 파일을 받아 해시를 대조한 뒤에만 저장해요. 오류 페이지처럼 내용이 다른 응답은 저장하지 않고 그 파일 이름을 화면에 알려요.
- 화면은 목록을 따로 읽지 않고, 활성 서비스워커에게 버전·필수 개수·검증 결과를 물어 표시해요.
- ‘자료 내려받기’는 같은 버전에서도 빠지거나 손상된 파일만 다시 받아요.
- 새 버전은 별도 캐시에서 모두 검증된 뒤에 교체돼요. 받다가 실패하면 쓰던 버전이 그대로 열려요.
- 바우처(IndexedDB `ShanghaiTripLayout_v1`)와 시간 수정·주문 수량(localStorage `shTripTimes`, `shMealDraft:<식당 ID>`), 식사 기록(`shTripAte`), 밴 메모(`shTripVan`), 이름(`shTripNames`), 모드(`shTripMode`)는 건드리지 않아요. 호텔 바우처는 같은 `vouchers` 저장소에 `slot:"hotel"`로 들어가고 `room`(A/B)·`lang`(ko/zh)·`hash`가 덧붙어요. 이 값이 없는 이전 파일도 그대로 열려요.

## 장소별 자료 교체

1. 지도 아이콘은 `media/icons/`에 넣고 `js/place-media.js`의 `iconFiles`에 일정 ID(`byId`)나 종류(`byKind`)로 연결해요. 사진·음성·색칠 도안은 `media/places/<장소 id>/`에 넣어요. 원본 PNG(2048px, 2~5MB)는 드라이브에 두고, 앱에는 아이콘 144px WebP(흰 바탕, 비율 유지, 바깥 여백 6%), 도안 1000px PNG로 줄여 넣어요.
2. `js/place-media.js`에서 경로를 바꾸고 `status`를 `"final"`로 고쳐요. 사진은 `caption`(장소명)과 `credit`(출처·저작자)을 채우면 화면에 ‘출처: …’로 표시돼요. `status`가 `"test"`·`"sample"`인 동안은 사진에 ‘임시 테스트 그림’, 음성에 ‘샘플 음성’, 도안에 ‘테스트 색칠 도안’ 표시가 붙어요.
3. 색칠 도안은 흰 바탕에 검은 선으로 닫힌 그림이면 PNG도 돼요. 도안을 바꾸면 `size`(색칠판 크기)와 `regions`의 이름·좌표(색칠판 위, 영역 안의 한 점)도 새 그림에 맞춰 주세요.
4. 날짜별 지도 그림이 오면 `js/route-data.js`의 `background`에 세로 이미지 경로를 넣어요. 핀 위치·번호·이름은 계속 코드가 그려요.
5. 마지막에 목록과 버전을 다시 만들고 폴더를 다시 올려요.

```bash
python3 tools/build-precache.py
```

## 테스트 다시 돌리기

Playwright가 있는 PC에서 실행해요. v1 원본 폴더를 인자로 주면 ‘v1을 쓰던 기기 → 수정본 업데이트’ 시험도 함께 돌아요. 결과는 실행할 때마다 `test-results/run-<시각>/`에 새로 써지고 이전 결과는 지우지 않아요. 한국어 문구를 고친 뒤에는 보호 항목이 v1과 같은지도 확인해요.

```bash
node tools/check-protected.js /path/to/v1/shanghai-trip/js/trip-content.js
```

배포 묶음은 `shanghai-trip-v2.9.2.zip` 한 개예요. 앱, 문서, 테스트 소스, 이번 실행 결과(`test-results/run-<시각>/RESULTS.md`, `PROTECTED.md`)와 검수 캡처(JPEG)가 함께 들어 있어요. `test-results/ZIP-CHECK.md`는 ZIP을 빈 폴더에 풀어 검사한 결과예요.

```bash
node tools/e2e-test.js /path/to/v1 /path/to/v2.2 /path/to/v2.3 /path/to/v2.4 /path/to/v2.5 /path/to/v2.1 /path/to/video-picks /path/to/v2.6 /path/to/v2.7
# 12월 2·3일 구현자료를 푼 폴더: SH_IMPL=… SH_IMPL29=… (가족 사진·공식 PDF는 그 폴더에서만 읽고 결과에 사진을 싣지 않아요)
```

v2.5에서 첫 화면과 탐색 경로가 바뀌어 이전 시험(v2.4의 `tools/e2e-offline-test.js`)은 새 기대값의 `tools/e2e-test.js`로 바꿨고, v2.6에서 이전 시험의 조건을 새 경로로 옮겼어요. 조건별 대응은 [TEST-MAP-v2.6.md](TEST-MAP-v2.6.md)에 있어요. 일부 묶음만 빠르게 볼 때는 `SH_ONLY=K,S node tools/e2e-test.js`처럼 실행해요(최종 결과에는 전체 실행을 써요). 호텔 바우처 시험은 이 스크립트가 만드는 개인정보 없는 대체 PDF 4개로 해요.
