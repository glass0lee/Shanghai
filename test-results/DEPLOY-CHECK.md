# 실제 배포 주소 대조 (v2.6)

- 배포 주소: https://glass0lee.github.io/Shanghai/
- 대상 커밋: `e9dcff79b52acf18364e4f50b408423fe4323b33` (main) — 앱 파일은 이 커밋 그대로이고, 이 문서를 넣은 뒤의 커밋은 문서·시험 결과만 달라요.
- 기준 파일: 최종 ZIP `shanghai-trip-v2.6.zip`을 새 폴더에 푼 것(빌드 `v2-4233d2a9c7`, 필수 104개).
- 확인 시각: 2026-12-01 (UTC) · 확인한 곳: 이 작업 환경의 Linux(curl, headless Chromium 158). 갤럭시 실기기가 아니에요.

## 1. HTTPS 응답 본문 대조 — 판정: 일치

`index.html`을 포함한 필수 104개와 `sw.js`, `offline-files.js`를 각각 내려받아 응답 본문의 크기와 SHA-256을 ZIP 안의 파일과 비교했어요(`tools/check-deploy.py`). **106개 중 일치 106 · 불일치 0.** 도메인·커밋·배포 성공 표시만 보고 판정하지 않았어요.

## 2. 일반 방문(새 브라우저 프로필) — 판정: 새 빌드로 준비 완료

| 관찰 | 값 |
|---|---|
| 첫 응답 | HTTP 200, 서비스워커 경유 아님 |
| 하단 상태 | 오프라인 준비 완료 |
| 사용 중인 빌드 | v2-4233d2a9c7 |
| 서비스워커가 확인한 파일 | 104 / 104 |
| 캐시 | sh-trip-v2-4233d2a9c7 |
| 중국어 읽기 수정 포함 | 예(`readMandarin`에 중단 복구 문구) |

캡처: `test-results/deploy/live-fresh-visit.jpg`

## 3. 기존 설치본 업데이트(v2.5가 설치된 같은 프로필) — 판정: 새 빌드로 교체

배포 전에 같은 주소에서 v2.5(`v2-d3769d8e9e`)를 104 / 104까지 설치해 둔 브라우저 프로필로, 배포 뒤 다시 열었어요.

| 단계 | 하단 상태 | 사용 중 | 받는 중 | 캐시 |
|---|---|---|---|---|
| 열기(서비스워커 경유) | 오프라인 준비 확인 중… → 오프라인 준비 완료 | v2-d3769d8e9e | - | 이전 것 1개 |
| 3초 | 기존 버전 사용 가능 · 새 버전 받는 중 104 / 104 | v2-d3769d8e9e | v2-4233d2a9c7 104/104 | 이전 + 새 것 |
| 5초 | 오프라인 준비 완료 · 다시 열면 새 버전 | v2-4233d2a9c7 | - | 새 것 1개 |
| 다시 열기(서비스워커 경유) | 오프라인 준비 완료 | v2-4233d2a9c7 | - | 새 것 1개, 수정 포함 |

캡처: `test-results/deploy/live-existing-install-updated.jpg`

참고: v2.5 배포본도 배포 전에 같은 방법으로 v2.5 ZIP과 대조했고 106 / 106 일치였어요.

## 4. 여기서 확인하지 못한 것

- 갤럭시 실기기에서의 홈 화면 설치 → 준비 완료 → 호텔 PDF 4개 등록 → 비행기 모드 → 앱 완전 종료 → 홈 아이콘으로 다시 열기. 기기가 없어 **미확인**이에요.
- 위 2·3은 네트워크가 연결된 상태의 headless Chromium 결과예요. 실제 주소에서 비행기 모드로 다시 여는 확인은 하지 않았어요(같은 절차를 로컬 시험 서버에서는 시험 A·U·D로 확인).

## 5. 파일별 대조표

| 파일 | HTTP | ZIP 크기 | 응답 크기 | ZIP SHA-256(앞 16) | 응답 SHA-256(앞 16) | 판정 |
|---|---|---|---|---|---|---|
| sw.js | 200 | 6083 | 6083 | f932f69bfad94f50 | f932f69bfad94f50 | 일치 |
| offline-files.js | 200 | 15625 | 15625 | 0950995d05675770 | 0950995d05675770 | 일치 |
| index.html | 200 | 1928 | 1928 | 35591735226d8f11 | 35591735226d8f11 | 일치 |
| manifest.webmanifest | 200 | 683 | 683 | 108b652e7d905666 | 108b652e7d905666 | 일치 |
| css/app.css | 200 | 45175 | 45175 | b5cda4414503941d | b5cda4414503941d | 일치 |
| icons/icon-192.png | 200 | 24677 | 24677 | 73c93bb49ea231c6 | 73c93bb49ea231c6 | 일치 |
| icons/icon-512.png | 200 | 190607 | 190607 | f7f53483476295a8 | f7f53483476295a8 | 일치 |
| icons/icon-maskable-512.png | 200 | 139462 | 139462 | 71d13e9d6ec774dd | 71d13e9d6ec774dd | 일치 |
| js/app.js | 200 | 58478 | 58478 | 496c229ecd118dbc | 496c229ecd118dbc | 일치 |
| js/extras.js | 200 | 13412 | 13412 | 1926a175cac5de1e | 1926a175cac5de1e | 일치 |
| js/kid.js | 200 | 20052 | 20052 | df6633b47f98e15b | df6633b47f98e15b | 일치 |
| js/local-picks.js | 200 | 3639 | 3639 | a6fa21171d0e6a52 | a6fa21171d0e6a52 | 일치 |
| js/offline.js | 200 | 11988 | 11988 | 9c062248e5c66609 | 9c062248e5c66609 | 일치 |
| js/photos.js | 200 | 33003 | 33003 | 1e48ab4c451be70d | 1e48ab4c451be70d | 일치 |
| js/place-media.js | 200 | 3518 | 3518 | 818916893c7894fa | 818916893c7894fa | 일치 |
| js/reviews.js | 200 | 26314 | 26314 | 359dcbb5abc7044a | 359dcbb5abc7044a | 일치 |
| js/route-data.js | 200 | 4534 | 4534 | d894bbebdfeb9ce6 | d894bbebdfeb9ce6 | 일치 |
| js/route-map.js | 200 | 6668 | 6668 | 92265b2516ffd564 | 92265b2516ffd564 | 일치 |
| js/search.js | 200 | 6665 | 6665 | cd8cf7695f4727cb | cd8cf7695f4727cb | 일치 |
| js/shops.js | 200 | 13950 | 13950 | 0add89dbb69881a6 | 0add89dbb69881a6 | 일치 |
| js/trip-content.js | 200 | 150191 | 150191 | 27be4dd65181e99a | 27be4dd65181e99a | 일치 |
| js/video-picks.js | 200 | 8706 | 8706 | 23818ac0bf356d9f | 23818ac0bf356d9f | 일치 |
| media/art/animal-tracks.webp | 200 | 57450 | 57450 | a7486824bec4b545 | a7486824bec4b545 | 일치 |
| media/art/day-01-pudong.webp | 200 | 49628 | 49628 | 8f29ca7bc7690a93 | 8f29ca7bc7690a93 | 일치 |
| media/art/day-02-zhujiajiao.webp | 200 | 125706 | 125706 | cbe68b4d06299458 | cbe68b4d06299458 | 일치 |
| media/art/day-03-xintiandi.webp | 200 | 75488 | 75488 | c6abe43e8970fa58 | c6abe43e8970fa58 | 일치 |
| media/art/day-04-nanjing.webp | 200 | 85932 | 85932 | b6a13abb9251ab45 | b6a13abb9251ab45 | 일치 |
| media/art/pearl-sketchbook.webp | 200 | 25114 | 25114 | 17cafe2ce32a014e | 17cafe2ce32a014e | 일치 |
| media/art/route-paper.webp | 200 | 15982 | 15982 | 9a221da7b6686f1f | 9a221da7b6686f1f | 일치 |
| media/coloring/airliner-coloring.png | 200 | 26678 | 26678 | 18b8629ac7df6588 | 18b8629ac7df6588 | 일치 |
| media/coloring/disneyland-castle-coloring.png | 200 | 27304 | 27304 | cc564232cfc9edd0 | cc564232cfc9edd0 | 일치 |
| media/coloring/water-town-boat-coloring.png | 200 | 17564 | 17564 | cb162823f412d056 | cb162823f412d056 | 일치 |
| media/coloring/zootopia-patrol-car-coloring.png | 200 | 44125 | 44125 | 1a126f6e885c3ffc | 1a126f6e885c3ffc | 일치 |
| media/icons/airliner-icon.webp | 200 | 3660 | 3660 | d9b62ebd71b10965 | d9b62ebd71b10965 | 일치 |
| media/icons/bund-view-icon.webp | 200 | 5072 | 5072 | 0f80fa8ac0a0bdbc | 0f80fa8ac0a0bdbc | 일치 |
| media/icons/disneyland-castle-icon.webp | 200 | 5640 | 5640 | 21b354094413f5f9 | 21b354094413f5f9 | 일치 |
| media/icons/duoyun-books-icon.webp | 200 | 6382 | 6382 | a41deaa229efe945 | a41deaa229efe945 | 일치 |
| media/icons/fangsheng-bridge-icon.webp | 200 | 2380 | 2380 | 2fa0aef2aa9ffd92 | 2fa0aef2aa9ffd92 | 일치 |
| media/icons/food-crab-noodles.webp | 200 | 10258 | 10258 | 04aa775a59bd8bec | 04aa775a59bd8bec | 일치 |
| media/icons/food-hotpot.webp | 200 | 5628 | 5628 | b7d2edbaddff7183 | b7d2edbaddff7183 | 일치 |
| media/icons/food-lamb-skewers.webp | 200 | 5590 | 5590 | ea0515ebf0afb36f | ea0515ebf0afb36f | 일치 |
| media/icons/food-noodles.webp | 200 | 7948 | 7948 | 8e2670214cfe49a6 | 8e2670214cfe49a6 | 일치 |
| media/icons/food-shengjian.webp | 200 | 4544 | 4544 | d4c6cc02f1f01443 | d4c6cc02f1f01443 | 일치 |
| media/icons/food-stirfry.webp | 200 | 6686 | 6686 | 97142c95e8162c5c | 97142c95e8162c5c | 일치 |
| media/icons/garden-pavilion-icon.webp | 200 | 7190 | 7190 | 57a75af5e7c8c410 | 57a75af5e7c8c410 | 일치 |
| media/icons/home-adult-notebook.webp | 200 | 6538 | 6538 | 18143ff7b6c4e669 | 18143ff7b6c4e669 | 일치 |
| media/icons/home-kids-sketchbook.webp | 200 | 6952 | 6952 | 886ea1cbb4f137f6 | 886ea1cbb4f137f6 | 일치 |
| media/icons/hotel-icon.webp | 200 | 6532 | 6532 | b739ad2d4d603c1a | b739ad2d4d603c1a | 일치 |
| media/icons/huxinting-icon.webp | 200 | 6062 | 6062 | 2a8e3b6e353d367e | 2a8e3b6e353d367e | 일치 |
| media/icons/jasmine-milk-tea.webp | 200 | 5230 | 5230 | 0009d74a3aea0120 | 0009d74a3aea0120 | 일치 |
| media/icons/maglev-icon.webp | 200 | 3476 | 3476 | e06ce4ffffaa1109 | e06ce4ffffaa1109 | 일치 |
| media/icons/meal-icon.webp | 200 | 5782 | 5782 | ec71f0430c6da716 | ec71f0430c6da716 | 일치 |
| media/icons/nanjing-road-icon.webp | 200 | 7466 | 7466 | 8d688528414cace2 | 8d688528414cace2 | 일치 |
| media/icons/pearl-tower-icon.webp | 200 | 2004 | 2004 | 8f324ee9c5a210a6 | 8f324ee9c5a210a6 | 일치 |
| media/icons/provisional-gov-icon.webp | 200 | 6522 | 6522 | 3c394106d917c733 | 3c394106d917c733 | 일치 |
| media/icons/pudong-airport-icon.webp | 200 | 5668 | 5668 | c51515b092e9ada1 | c51515b092e9ada1 | 일치 |
| media/icons/shikumen-icon.webp | 200 | 5372 | 5372 | d777c6094b25df57 | d777c6094b25df57 | 일치 |
| media/icons/water-town-boat-icon.webp | 200 | 2210 | 2210 | f26ee006d2dd7607 | f26ee006d2dd7607 | 일치 |
| media/icons/zootopia-patrol-car-icon.webp | 200 | 4130 | 4130 | c704fd1e52d11bf3 | c704fd1e52d11bf3 | 일치 |
| media/maps/map1.webp | 200 | 333142 | 333142 | f12f33f4ef7060f4 | f12f33f4ef7060f4 | 일치 |
| media/maps/map2.webp | 200 | 110298 | 110298 | b0ac7d2685265352 | b0ac7d2685265352 | 일치 |
| media/maps/map3.webp | 200 | 174138 | 174138 | 19a62c863d73ee6e | 19a62c863d73ee6e | 일치 |
| media/maps/map4.webp | 200 | 158240 | 158240 | 92e26479f5b1af81 | 92e26479f5b1af81 | 일치 |
| media/maps/map5.webp | 200 | 51216 | 51216 | 9133d89934fa9620 | 9133d89934fa9620 | 일치 |
| media/maps/map6.webp | 200 | 252726 | 252726 | 85f3de948f65af6d | 85f3de948f65af6d | 일치 |
| media/photos/01-l39.webp | 200 | 93400 | 93400 | 4ff658ad85f9a2c0 | 4ff658ad85f9a2c0 | 일치 |
| media/photos/02-l40.webp | 200 | 29876 | 29876 | 6fccf3ea95504176 | 6fccf3ea95504176 | 일치 |
| media/photos/03-l46.webp | 200 | 163616 | 163616 | 0670cbd950076e0c | 0670cbd950076e0c | 일치 |
| media/photos/04-c2.webp | 200 | 67642 | 67642 | 7bed5eb889f72b49 | 7bed5eb889f72b49 | 일치 |
| media/photos/05-c9.webp | 200 | 47556 | 47556 | 99e52f7ae2920e1f | 99e52f7ae2920e1f | 일치 |
| media/photos/06-c10.webp | 200 | 58672 | 58672 | 93dceea1914d9858 | 93dceea1914d9858 | 일치 |
| media/photos/07-t3.webp | 200 | 156002 | 156002 | a23dc14a695c807a | a23dc14a695c807a | 일치 |
| media/photos/08-t11.webp | 200 | 49908 | 49908 | 24d552c3ed0207fd | 24d552c3ed0207fd | 일치 |
| media/photos/09-t8.webp | 200 | 141328 | 141328 | 833982ca293d2139 | 833982ca293d2139 | 일치 |
| media/photos/10-t10.webp | 200 | 243726 | 243726 | ff98a786392a89cd | ff98a786392a89cd | 일치 |
| media/photos/11-g48.webp | 200 | 147402 | 147402 | 1e892019f3922a9b | 1e892019f3922a9b | 일치 |
| media/photos/12-g51.webp | 200 | 160366 | 160366 | 3a375fd1fe130bdf | 3a375fd1fe130bdf | 일치 |
| media/photos/13-g52.webp | 200 | 156274 | 156274 | 22d85fdedcd55fd5 | 22d85fdedcd55fd5 | 일치 |
| media/photos/14-z9.webp | 200 | 605770 | 605770 | 1483a749ecfbd8a2 | 1483a749ecfbd8a2 | 일치 |
| media/photos/15-signal.webp | 200 | 348908 | 348908 | f38d9cfc3ee14cec | f38d9cfc3ee14cec | 일치 |
| media/photos/16-officer.webp | 200 | 373836 | 373836 | 9020645f715366aa | 9020645f715366aa | 일치 |
| media/photos/17-paw.webp | 200 | 313472 | 313472 | 2b83519baa53e01b | 2b83519baa53e01b | 일치 |
| media/photos/bund.webp | 200 | 177548 | 177548 | 131d46d1b3c05f1c | 131d46d1b3c05f1c | 일치 |
| media/photos/donald.webp | 200 | 77258 | 77258 | fad8bff2db06be30 | fad8bff2db06be30 | 일치 |
| media/photos/fangsheng-bridge.webp | 200 | 137548 | 137548 | a9d0081be16f5dbd | a9d0081be16f5dbd | 일치 |
| media/photos/hot-pursuit.webp | 200 | 110158 | 110158 | 86ddf687eaf3fc5a | 86ddf687eaf3fc5a | 일치 |
| media/photos/jiuqu-bridge.webp | 200 | 134428 | 134428 | 682be5e6b6c017f0 | 682be5e6b6c017f0 | 일치 |
| media/photos/kezhi-garden.webp | 200 | 403256 | 403256 | 50276a71ccf8b666 | 50276a71ccf8b666 | 일치 |
| media/photos/kim-gu.webp | 200 | 101320 | 101320 | db7bea5588ea3abf | db7bea5588ea3abf | 일치 |
| media/photos/longyang-hall.webp | 200 | 133368 | 133368 | a881e5b635433607 | a881e5b635433607 | 일치 |
| media/photos/longyang-metro2.webp | 200 | 172268 | 172268 | f7994c7bfc8e4149 | f7994c7bfc8e4149 | 일치 |
| media/photos/maglev-pvg.webp | 200 | 119744 | 119744 | b8149e393b169cc2 | b8149e393b169cc2 | 일치 |
| media/photos/maglev-sign.webp | 200 | 43242 | 43242 | e1a24750d8b56a9f | e1a24750d8b56a9f | 일치 |
| media/photos/mickey-fountain.webp | 200 | 88514 | 88514 | 2a8d2a75ab489050 | 2a8d2a75ab489050 | 일치 |
| media/photos/nanjing-east.webp | 200 | 190122 | 190122 | fb87b1ea1f82c804 | fb87b1ea1f82c804 | 일치 |
| media/photos/nick-judy.webp | 200 | 102008 | 102008 | 313b51b57b2bc183 | 313b51b57b2bc183 | 일치 |
| media/photos/oriental-pearl.webp | 200 | 55442 | 55442 | 674709991804e79e | 674709991804e79e | 일치 |
| media/photos/provisional-entry.webp | 200 | 134074 | 134074 | 951a5d92411725bf | 951a5d92411725bf | 일치 |
| media/photos/provisional-sign.webp | 200 | 75318 | 75318 | ffbfe97e93d8cd53 | ffbfe97e93d8cd53 | 일치 |
| media/photos/tianzifang.webp | 200 | 150534 | 150534 | 637c1dff6b452c26 | 637c1dff6b452c26 | 일치 |
| media/photos/xintiandi.webp | 200 | 174652 | 174652 | 44ab3b8679a89ab8 | 44ab3b8679a89ab8 | 일치 |
| media/photos/zhujiajiao-boats.webp | 200 | 86154 | 86154 | 7efd745339176b53 | 7efd745339176b53 | 일치 |
| media/places/maglev/maglev-coloring.png | 200 | 26693 | 26693 | b019562773ed97e4 | b019562773ed97e4 | 일치 |
| media/places/maglev/story-ko.mp3 | 200 | 72168 | 72168 | 91edb1d55ec112a0 | 91edb1d55ec112a0 | 일치 |
| media/sample/sample-voucher.pdf | 200 | 29481 | 29481 | c09c004ff56a0e47 | c09c004ff56a0e47 | 일치 |
| media/sample/sample-voucher.png | 200 | 62942 | 62942 | 3c2617c47cce594c | 3c2617c47cce594c | 일치 |
