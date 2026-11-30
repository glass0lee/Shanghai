# 상하이 가족 여행수첩 · v2.4 (한국어 방문 후기 반영)

안드로이드 홈 화면에 추가해 오프라인으로 쓰는 웹앱(PWA)이에요. 기존 시안의 일정 53개, 식당 메뉴·주소·중국어 문장, 바우처 저장, 중국어 읽기는 그대로이고, v1 검수에서 나온 10건을 반영했어요. 처리 내역은 [CHANGES-v2.md](CHANGES-v2.md), 실제 테스트 결과는 `test-results/run-<시각>/RESULTS.md`에 있어요.

## 여는 방법

**PC에서 바로 보기** — 이 폴더에서 아래 명령을 실행하고 크롬으로 `http://localhost:8000` 을 열어요. (`index.html`을 더블클릭해 `file://`로 열면 화면은 보이지만 오프라인 저장은 되지 않아요.)

```bash
python3 -m http.server 8000
```

**가족 휴대폰에 배포** — 오프라인 저장과 홈 화면 설치는 `https://` 주소에서만 돼요. 이 폴더의 내용물을 정적 호스팅(GitHub Pages 등)에 올리고 주소를 가족에게 보내 주세요. 가족용 설치 순서는 [INSTALL-KO.md](INSTALL-KO.md)에 있어요. 실제 바우처는 사이트에 올리지 않고 각자 휴대폰의 바우처 탭에서 저장해요.

v1을 이미 연 휴대폰은 같은 주소를 인터넷에 연결된 상태로 다시 열면 수정본을 받아요. 저장해 둔 바우처·시간 수정·주문 수량은 그대로 남아요.

## 화면 흐름

앱을 새로 열면 첫 화면에 **어른용 / 아이용**, **장소 검색**, **날짜별로 보기**가 함께 나와요. 모드를 누르면 선택 표시만 바뀌고, 검색 결과를 누르면 그 장소 상세로, ‘날짜별로 보기’를 누르면 날짜별 세로 지도로 들어가요. 지도의 **홈**을 누르면 첫 화면으로 돌아와요.

검색은 4일 전체를 대상으로 해요. 한 글자(‘웨’), 초성(‘ㅂㅅㄱ’), 중국어(‘渭水园’), 영문(‘CHAGEE’)으로 찾고, 엔터 없이 입력하는 대로 결과가 떠요. 어른용 장소 상세는 제목 바로 아래에 ‘장소명 복사’와 ‘주소 복사’가 있어요.

상세에서 뒤로 가면 검색으로 들어온 경우 검색어와 결과 목록으로, 지도로 들어온 경우 보던 날짜와 지도 위치로 돌아와요. 새로고침·앞으로 가기는 보던 화면을 그대로 복원해요.

## 폴더 구성

| 파일 | 내용 |
|---|---|
| `js/trip-content.js` | 시안에서 옮긴 일정·장소 설명·식당 메뉴·바우처 목록·중국어 문장 |
| `js/route-data.js` | 날짜별 지도의 방문 순서, 교통 아이콘, 지역 메뉴 가이드 구분(`foodGuides`) |
| `js/place-media.js` | 지도 아이콘 그림(`iconFiles`), 장소별 사진·음성·색칠 도안·이름으로 고르는 색칠 영역·따라쓰기 단어 |
| `js/search.js` | 홈 화면 장소 검색(초성·부분 일치·중국어) |
| `js/photos.js` · `media/photos/` | 실제 사진 37장의 설명·촬영자·이용 조건과 장소 연결(`tools/build-photos.py`가 생성) |
| `js/reviews.js` | 한국어 방문 후기(출처 28건, 카드별 추천·먹어본 메뉴·아쉬웠다는 평)와 새 선택 후보 5곳 |
| `js/extras.js` | 사진 보기, ‘먹었어요’ 기록과 추천 순서, 밴 메모, 유모차 안내, 출발 전 확인 |
| `js/video-picks.js` · `js/local-picks.js` | 여행 영상에서 고른 7곳과 기존 카드 메모 5건, 한국어 후기에서 고른 헌지우이첸 양꼬치와 날짜별 추천 연결 |
| `js/route-map.js` · `js/kid.js` · `js/offline.js` · `js/app.js` | 지도, 아이용 화면, 오프라인 준비 화면, 화면 이동과 기록 |
| `sw.js` · `offline-files.js` | 오프라인 저장과 검증. `offline-files.js`는 자동 생성 파일이에요 |
| `media/` · `icons/` | 계획표 지도 6장, Gemini 지도 아이콘 15장(`media/icons/`), 기차 색칠 도안, 자기부상열차 테스트 사진·샘플 음성, 예시 바우처, 앱 아이콘 |
| `tools/` · `test-results/` | 목록 생성기, 회귀 테스트, 실행 결과와 화면 캡처 (오프라인 필수 목록에는 들어가지 않아요) |

## 오프라인 준비가 판정되는 방식

- `tools/build-precache.py`가 필수 파일마다 경로·크기·SHA-256을 `offline-files.js`에 적어요.
- 서비스워커(`sw.js`)가 파일을 받아 해시를 대조한 뒤에만 저장해요. 오류 페이지처럼 내용이 다른 응답은 저장하지 않고 그 파일 이름을 화면에 알려요.
- 화면은 목록을 따로 읽지 않고, 활성 서비스워커에게 버전·필수 개수·검증 결과를 물어 표시해요.
- ‘자료 내려받기’는 같은 버전에서도 빠지거나 손상된 파일만 다시 받아요.
- 새 버전은 별도 캐시에서 모두 검증된 뒤에 교체돼요. 받다가 실패하면 쓰던 버전이 그대로 열려요.
- 바우처(IndexedDB `ShanghaiTripLayout_v1`)와 시간 수정·주문 수량(localStorage `shTripTimes`, `shMealDraft:<식당 ID>`), 식사 기록(`shTripAte`), 밴 메모(`shTripVan`)는 건드리지 않아요.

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

배포 묶음은 `shanghai-trip-v2.4.zip` 한 개예요. 앱, 문서, 테스트 소스, 이번 실행 결과(`test-results/run-<시각>/RESULTS.md`, `PROTECTED.md`)와 검수 캡처(JPEG)가 함께 들어 있어요. `test-results/ZIP-CHECK.md`는 ZIP을 빈 폴더에 풀어 검사한 결과예요.

```bash
node tools/e2e-offline-test.js /path/to/v1/shanghai-trip /path/to/v2.1/shanghai-trip /path/to/video-picks/shanghai-trip /path/to/v2.2/shanghai-trip /path/to/v2.3/shanghai-trip
```
