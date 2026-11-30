# 상하이 가족 여행수첩 · 1차 버전

안드로이드 홈 화면에 추가해 오프라인으로 쓰는 웹앱(PWA)이에요. 기존 시안(`shanghai-trip-layout.html`)의 일정 53개, 식당 주문, 주소 복사, 바우처 저장, 중국어 읽기를 그대로 옮기고 세로 동선 지도, 아이용 화면, 오프라인 준비를 더했어요.

## 여는 방법

**PC에서 바로 보기** — 이 폴더에서 아래 명령을 실행하고 크롬으로 `http://localhost:8000` 을 열어요. (`index.html`을 더블클릭해 `file://`로 열면 화면은 보이지만 오프라인 저장은 되지 않아요.)

```bash
python3 -m http.server 8000
```

**가족 휴대폰에 배포** — 오프라인 저장과 홈 화면 설치는 `https://` 주소에서만 돼요. 이 폴더를 통째로 정적 호스팅(GitHub Pages, Netlify, Cloudflare Pages 등)에 올리고 그 주소를 가족에게 보내 주세요. 설치 순서는 `가족용_설치안내.md`에 있어요. 실제 바우처는 사이트에 올리지 않고 각자 휴대폰의 바우처 탭에서 저장해요.

## 폴더 구성

| 파일 | 내용 |
|---|---|
| `js/trip-content.js` | 시안에서 옮긴 일정·장소 설명·식당 메뉴·바우처 목록·중국어 문장 |
| `js/route-data.js` | 날짜별 지도의 방문 순서, 교통 아이콘, 기본 아이콘 종류 |
| `js/place-media.js` | 장소별 아이콘·사진·음성·색칠 도안·따라쓰기 단어 |
| `js/route-map.js` · `js/kid.js` · `js/offline.js` · `js/app.js` | 지도, 아이용 화면, 오프라인 준비, 화면 동작 |
| `media/maps/` | 계획표 동선 지도 6장 |
| `media/places/maglev/` | 자기부상열차 테스트 그림 3장, 샘플 음성, 테스트 색칠 도안 |
| `sw.js` · `precache.js` | 오프라인 저장 (precache.js는 자동 생성) |

## 장소별 자료 교체

1. 파일을 `media/places/<장소 id>/`에 넣어요. 예: `media/places/maglev/maglev-icon.png`, `maglev-coloring.png`, 사진 jpg/webp, 음성 mp3.
2. `js/place-media.js`에서 해당 경로로 바꾸고 `status`를 `"final"`로 고쳐요. 사진은 `caption`(장소명)과 `credit`(출처·저작자)을 채워요. `status`가 `"test"`·`"sample"`인 동안은 화면에 ‘임시 테스트 그림’·‘샘플 음성’ 표시가 붙어요.
3. 색칠 도안은 흰 바탕에 검은 선으로 닫힌 그림이면 PNG도 그대로 돼요. 누른 자리에서 선까지 색이 채워져요.
4. 날짜별 지도 그림이 오면 `js/route-data.js`의 `background`에 세로 이미지 경로를 넣어요. 핀 위치·번호·이름은 계속 코드가 그려요.
5. 마지막에 목록과 버전을 다시 만들고 폴더를 다시 올려요. 가족 휴대폰은 다음에 연결된 상태로 열 때 새 자료를 받고, 바우처·시간 수정은 그대로 남아요.

```bash
python3 tools/build-precache.py
```

## 테스트 다시 돌리기

Playwright가 있는 PC에서 실행하면 온라인으로 자료를 받고, 브라우저와 서버를 모두 끈 뒤, 오프라인으로 다시 열어 32개 항목을 확인해요.

```bash
node tools/e2e-offline-test.js
```
