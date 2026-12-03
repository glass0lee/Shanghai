# 실제 배포 주소 대조 (v2.9 · 2026-12-03)

- 배포 주소: https://glass0lee.github.io/Shanghai/
- 빌드: `v2-3583687350` (필수 파일 153개 + `sw.js` + `offline-files.js`)
- 기준: 최종 ZIP과 같은 앱 파일을 새로 푼 폴더
- 결과: **155개 중 일치 155 · 불일치 0** (파일마다 실제 응답 바이트의 SHA-256 비교)

## 직접 실행한 것 (데스크톱 Chromium · 배포 주소)

| 조건 | 관찰 |
|---|---|
| v2.8(`v2-9af9d0e6d1`)이 설치된 브라우저 프로필로 배포 주소 열기 | ‘기존 버전 사용 가능 · 새 버전 받는 중 153 / 153’ → ‘오프라인 준비 완료 · 다시 열면 새 버전’ → 다시 열면 `v2-3583687350`, 캐시는 새 버전 하나만 남음 |
| 새 프로필로 처음 방문 | HTTP 200, ‘오프라인 준비 완료’, 153 / 153, 하단 탭 5개 |

캡처: `deploy/live-updated-from-v2.8.jpg`, `deploy/live-fresh-visit.jpg`

## 공개 배포물에 없는 것

가족 책 사진(39·19·9장)과 그 base64, 디즈니 공식 PDF, 구현자료의 `private-family/`·`_delivery/`, 원본 드라이브 ID가 든 `icon-delivery.json`은 저장소·ZIP·서비스워커 목록에 없어요.

## 하지 않은 것

- 갤럭시 실기기에서의 설치·업데이트·비행기 모드 재실행은 미확인이에요(RESULTS.md의 ‘Z. 실기기’ 12항목).
- 배포 주소에서 가족 책 사진·공식 PDF 가져오기는 하지 않았어요(로컬 시험에서 실제 파일로 수행, 사진은 캡처하지 않음).
# 배포 주소 대조

- 배포 주소: https://glass0lee.github.io/Shanghai/
- 기준: /home/user/merge/final29/shanghai-trip (빌드 v2-3583687350, 필수 153개 + sw.js + offline-files.js)
- 결과: 155개 중 일치 155 · 불일치 0

| 파일 | HTTP | ZIP 크기 | 응답 크기 | ZIP SHA-256(앞 16) | 응답 SHA-256(앞 16) | 판정 |
|---|---|---|---|---|---|---|
| sw.js | 200 | 6083 | 6083 | f932f69bfad94f50 | f932f69bfad94f50 | 일치 |
| offline-files.js | 200 | 22953 | 22953 | 1bc36cfd665747d6 | 1bc36cfd665747d6 | 일치 |
| index.html | 200 | 2305 | 2305 | 87c6603205ef84dc | 87c6603205ef84dc | 일치 |
| manifest.webmanifest | 200 | 683 | 683 | 108b652e7d905666 | 108b652e7d905666 | 일치 |
| css/app.css | 200 | 56587 | 56587 | 7e9d9da37855425f | 7e9d9da37855425f | 일치 |
| data/book-display.json | 200 | 18149 | 18149 | 2e8458e892f16054 | 2e8458e892f16054 | 일치 |
| data/book-photo-map.json | 200 | 3113 | 3113 | 0215b986a293bc05 | 0215b986a293bc05 | 일치 |
| data/coloring-boards.json | 200 | 4434 | 4434 | 1b17aab8658d164d | 1b17aab8658d164d | 일치 |
| data/family-photo-links.json | 200 | 11628 | 11628 | 9ece2b83ce2e27c3 | 9ece2b83ce2e27c3 | 일치 |
| data/icon-map.json | 200 | 23464 | 23464 | 75d60134acb2d183 | 75d60134acb2d183 | 일치 |
| data/meal-choices.json | 200 | 8351 | 8351 | 358c814793795c16 | 358c814793795c16 | 일치 |
| data/public-photos.json | 200 | 1810 | 1810 | ca8798d9e21000a8 | ca8798d9e21000a8 | 일치 |
| data/screen-copy.json | 200 | 17142 | 17142 | 6fdb7c1f84672422 | 6fdb7c1f84672422 | 일치 |
| data/stop-candidates.json | 200 | 10893 | 10893 | 7fbf1716dd1dfe2f | 7fbf1716dd1dfe2f | 일치 |
| data/transfers49.json | 200 | 19183 | 19183 | c0500b9a6e12e43c | c0500b9a6e12e43c | 일치 |
| data/yuyuan-cards.json | 200 | 4902 | 4902 | 7bb6d7cd303a6843 | 7bb6d7cd303a6843 | 일치 |
| data/yuyuan-photo-links.json | 200 | 7190 | 7190 | 427604b9799b16f1 | 427604b9799b16f1 | 일치 |
| icons/icon-192.png | 200 | 24677 | 24677 | 73c93bb49ea231c6 | 73c93bb49ea231c6 | 일치 |
| icons/icon-512.png | 200 | 190607 | 190607 | f7f53483476295a8 | f7f53483476295a8 | 일치 |
| icons/icon-maskable-512.png | 200 | 139462 | 139462 | 71d13e9d6ec774dd | 71d13e9d6ec774dd | 일치 |
| js/app.js | 200 | 60954 | 60954 | 2fb577bce1ca248e | 2fb577bce1ca248e | 일치 |
| js/extras.js | 200 | 13605 | 13605 | 65ca72b34789bf2d | 65ca72b34789bf2d | 일치 |
| js/kid.js | 200 | 21211 | 21211 | f6c374b3cb785b74 | f6c374b3cb785b74 | 일치 |
| js/local-picks.js | 200 | 3639 | 3639 | a6fa21171d0e6a52 | a6fa21171d0e6a52 | 일치 |
| js/offline.js | 200 | 11988 | 11988 | 9c062248e5c66609 | 9c062248e5c66609 | 일치 |
| js/photos.js | 200 | 34793 | 34793 | 8f2e86207606bcd7 | 8f2e86207606bcd7 | 일치 |
| js/place-media.js | 200 | 5849 | 5849 | a36503bac0fb7403 | a36503bac0fb7403 | 일치 |
| js/reviews.js | 200 | 26723 | 26723 | f39f3854ff653a47 | f39f3854ff653a47 | 일치 |
| js/route-data.js | 200 | 4534 | 4534 | d894bbebdfeb9ce6 | d894bbebdfeb9ce6 | 일치 |
| js/route-map.js | 200 | 8618 | 8618 | 62f3660f89ed08fd | 62f3660f89ed08fd | 일치 |
| js/search.js | 200 | 7674 | 7674 | 1a8981f6ea48f7d6 | 1a8981f6ea48f7d6 | 일치 |
| js/shops.js | 200 | 14388 | 14388 | 5c2659b8de1308e3 | 5c2659b8de1308e3 | 일치 |
| js/trip-content.js | 200 | 152625 | 152625 | e07604b80c710941 | e07604b80c710941 | 일치 |
| js/v27.js | 200 | 52425 | 52425 | cca7ad35c324fdaf | cca7ad35c324fdaf | 일치 |
| js/v28-data.js | 200 | 39926 | 39926 | 6ea4f8d33105685b | 6ea4f8d33105685b | 일치 |
| js/v28.js | 200 | 28653 | 28653 | e105e3546069e981 | e105e3546069e981 | 일치 |
| js/v29-data.js | 200 | 77870 | 77870 | 03d4511aba3e36ce | 03d4511aba3e36ce | 일치 |
| js/v29.js | 200 | 44347 | 44347 | 9a602b7f58fbf500 | 9a602b7f58fbf500 | 일치 |
| js/video-picks.js | 200 | 8706 | 8706 | 23818ac0bf356d9f | 23818ac0bf356d9f | 일치 |
| media/art/animal-tracks.webp | 200 | 57450 | 57450 | a7486824bec4b545 | a7486824bec4b545 | 일치 |
| media/art/day-01-pudong.webp | 200 | 49628 | 49628 | 8f29ca7bc7690a93 | 8f29ca7bc7690a93 | 일치 |
| media/art/day-02-zhujiajiao.webp | 200 | 125706 | 125706 | cbe68b4d06299458 | cbe68b4d06299458 | 일치 |
| media/art/day-03-xintiandi.webp | 200 | 75488 | 75488 | c6abe43e8970fa58 | c6abe43e8970fa58 | 일치 |
| media/art/day-04-nanjing.webp | 200 | 85932 | 85932 | b6a13abb9251ab45 | b6a13abb9251ab45 | 일치 |
| media/art/pearl-sketchbook.webp | 200 | 25114 | 25114 | 17cafe2ce32a014e | 17cafe2ce32a014e | 일치 |
| media/coloring/airliner-coloring.png | 200 | 26678 | 26678 | 18b8629ac7df6588 | 18b8629ac7df6588 | 일치 |
| media/coloring/disneyland-castle-coloring.png | 200 | 27304 | 27304 | cc564232cfc9edd0 | cc564232cfc9edd0 | 일치 |
| media/coloring/water-town-boat-coloring.png | 200 | 17564 | 17564 | cb162823f412d056 | cb162823f412d056 | 일치 |
| media/coloring/zootopia-patrol-car-coloring.png | 200 | 44125 | 44125 | 1a126f6e885c3ffc | 1a126f6e885c3ffc | 일치 |
| media/icons/airliner-icon.webp | 200 | 3660 | 3660 | d9b62ebd71b10965 | d9b62ebd71b10965 | 일치 |
| media/icons/bund-view-icon.webp | 200 | 5072 | 5072 | 0f80fa8ac0a0bdbc | 0f80fa8ac0a0bdbc | 일치 |
| media/icons/cup-cafe.webp | 200 | 5240 | 5240 | bf902a42fee09783 | bf902a42fee09783 | 일치 |
| media/icons/cup-milk-tea.webp | 200 | 6392 | 6392 | d125ac51ce441a67 | d125ac51ce441a67 | 일치 |
| media/icons/disneyland-castle-icon.webp | 200 | 5640 | 5640 | 21b354094413f5f9 | 21b354094413f5f9 | 일치 |
| media/icons/duoyun-books-icon.webp | 200 | 6382 | 6382 | a41deaa229efe945 | a41deaa229efe945 | 일치 |
| media/icons/event-fireworks.webp | 200 | 12656 | 12656 | aa2279c7cd38302a | aa2279c7cd38302a | 일치 |
| media/icons/event-parade.webp | 200 | 9594 | 9594 | 0e40aa3e6ab18a64 | 0e40aa3e6ab18a64 | 일치 |
| media/icons/fangsheng-bridge-icon.webp | 200 | 2380 | 2380 | 2fa0aef2aa9ffd92 | 2fa0aef2aa9ffd92 | 일치 |
| media/icons/food-braised-pork.webp | 200 | 8870 | 8870 | 3b1ee1a934915268 | 3b1ee1a934915268 | 일치 |
| media/icons/food-crab-noodles.webp | 200 | 10258 | 10258 | 04aa775a59bd8bec | 04aa775a59bd8bec | 일치 |
| media/icons/food-crisp-fish.webp | 200 | 8630 | 8630 | 3a97ef551b7c79c0 | 3a97ef551b7c79c0 | 일치 |
| media/icons/food-crisp-pork.webp | 200 | 7888 | 7888 | d24c0ddaa4155b98 | d24c0ddaa4155b98 | 일치 |
| media/icons/food-egg-tart.webp | 200 | 5876 | 5876 | d61ce969c2ae4109 | d61ce969c2ae4109 | 일치 |
| media/icons/food-fish.webp | 200 | 10804 | 10804 | a8e15f1864c553ad | a8e15f1864c553ad | 일치 |
| media/icons/food-hotpot.webp | 200 | 5628 | 5628 | b7d2edbaddff7183 | b7d2edbaddff7183 | 일치 |
| media/icons/food-jianbing.webp | 200 | 7468 | 7468 | a9e7a77226f2b746 | a9e7a77226f2b746 | 일치 |
| media/icons/food-lamb-skewers.webp | 200 | 5590 | 5590 | ea0515ebf0afb36f | ea0515ebf0afb36f | 일치 |
| media/icons/food-noodles.webp | 200 | 7948 | 7948 | 8e2670214cfe49a6 | 8e2670214cfe49a6 | 일치 |
| media/icons/food-pizza.webp | 200 | 7218 | 7218 | 117de455adb5f0c5 | 117de455adb5f0c5 | 일치 |
| media/icons/food-poached-chicken.webp | 200 | 10524 | 10524 | 1bcf390dd61a9177 | 1bcf390dd61a9177 | 일치 |
| media/icons/food-ribs.webp | 200 | 7476 | 7476 | 64d5e75fa42c286d | 64d5e75fa42c286d | 일치 |
| media/icons/food-river-shrimp.webp | 200 | 12058 | 12058 | bc38e43aefccb6b4 | bc38e43aefccb6b4 | 일치 |
| media/icons/food-shengjian.webp | 200 | 4544 | 4544 | d4c6cc02f1f01443 | d4c6cc02f1f01443 | 일치 |
| media/icons/food-soymilk-youtiao.webp | 200 | 6672 | 6672 | ac291f15d740f64c | ac291f15d740f64c | 일치 |
| media/icons/food-stirfry.webp | 200 | 6686 | 6686 | 97142c95e8162c5c | 97142c95e8162c5c | 일치 |
| media/icons/food-sweets-box.webp | 200 | 6800 | 6800 | 70b972008bad138f | 70b972008bad138f | 일치 |
| media/icons/food-towel-cake.webp | 200 | 9038 | 9038 | 702b468465710203 | 702b468465710203 | 일치 |
| media/icons/garden-pavilion-icon.webp | 200 | 7190 | 7190 | 57a75af5e7c8c410 | 57a75af5e7c8c410 | 일치 |
| media/icons/gift-hand-cream.webp | 200 | 7420 | 7420 | fa6c4396229200e5 | fa6c4396229200e5 | 일치 |
| media/icons/home-adult-notebook.webp | 200 | 6538 | 6538 | 18143ff7b6c4e669 | 18143ff7b6c4e669 | 일치 |
| media/icons/home-kids-sketchbook.webp | 200 | 4928 | 4928 | 2309611764bdcea2 | 2309611764bdcea2 | 일치 |
| media/icons/hotel-icon.webp | 200 | 6532 | 6532 | b739ad2d4d603c1a | b739ad2d4d603c1a | 일치 |
| media/icons/huxinting-icon.webp | 200 | 6062 | 6062 | 2a8e3b6e353d367e | 2a8e3b6e353d367e | 일치 |
| media/icons/jasmine-milk-tea.webp | 200 | 5230 | 5230 | 0009d74a3aea0120 | 0009d74a3aea0120 | 일치 |
| media/icons/maglev-icon.webp | 200 | 3476 | 3476 | e06ce4ffffaa1109 | e06ce4ffffaa1109 | 일치 |
| media/icons/meal-icon.webp | 200 | 5782 | 5782 | ec71f0430c6da716 | ec71f0430c6da716 | 일치 |
| media/icons/nanjing-road-icon.webp | 200 | 7466 | 7466 | 8d688528414cace2 | 8d688528414cace2 | 일치 |
| media/icons/pearl-tower-icon.webp | 200 | 2004 | 2004 | 8f324ee9c5a210a6 | 8f324ee9c5a210a6 | 일치 |
| media/icons/place-animal-city-street.webp | 200 | 11966 | 11966 | 2d1a847d616946b6 | 2d1a847d616946b6 | 일치 |
| media/icons/place-art-alley.webp | 200 | 12624 | 12624 | 84ec3034bbcb0d4b | 84ec3034bbcb0d4b | 일치 |
| media/icons/place-bfc-rooftop.webp | 200 | 13086 | 13086 | 655379a7c05009cf | 655379a7c05009cf | 일치 |
| media/icons/place-lujiazui-clock.webp | 200 | 9184 | 9184 | a7d5f7a192a93e0a | a7d5f7a192a93e0a | 일치 |
| media/icons/place-maglev-exhibit.webp | 200 | 9162 | 9162 | 67b41993b3085453 | 67b41993b3085453 | 일치 |
| media/icons/place-pudong-art-museum.webp | 200 | 7354 | 7354 | 1665f0a67231a215 | 1665f0a67231a215 | 일치 |
| media/icons/place-retail-mall.webp | 200 | 8914 | 8914 | 9dcfde2310e1e2cb | 9dcfde2310e1e2cb | 일치 |
| media/icons/place-supermarket.webp | 200 | 8296 | 8296 | a7563490be0b392c | a7563490be0b392c | 일치 |
| media/icons/place-tunnel.webp | 200 | 8762 | 8762 | 1988866a3565c0d8 | 1988866a3565c0d8 | 일치 |
| media/icons/provisional-gov-icon.webp | 200 | 6522 | 6522 | 3c394106d917c733 | 3c394106d917c733 | 일치 |
| media/icons/pudong-airport-icon.webp | 200 | 5668 | 5668 | c51515b092e9ada1 | c51515b092e9ada1 | 일치 |
| media/icons/shikumen-icon.webp | 200 | 5372 | 5372 | d777c6094b25df57 | d777c6094b25df57 | 일치 |
| media/icons/shopping-bag.webp | 200 | 5682 | 5682 | b7d3b80167732ba4 | b7d3b80167732ba4 | 일치 |
| media/icons/tea-pot.webp | 200 | 4230 | 4230 | 4b5dc88c42d19989 | 4b5dc88c42d19989 | 일치 |
| media/icons/water-town-boat-icon.webp | 200 | 2210 | 2210 | f26ee006d2dd7607 | f26ee006d2dd7607 | 일치 |
| media/icons/zootopia-patrol-car-icon.webp | 200 | 4130 | 4130 | c704fd1e52d11bf3 | c704fd1e52d11bf3 | 일치 |
| media/maps/disney-park-ko.png | 200 | 248915 | 248915 | 4f99c3dcc38c078c | 4f99c3dcc38c078c | 일치 |
| media/maps/map1.webp | 200 | 333142 | 333142 | f12f33f4ef7060f4 | f12f33f4ef7060f4 | 일치 |
| media/maps/map2.webp | 200 | 110298 | 110298 | b0ac7d2685265352 | b0ac7d2685265352 | 일치 |
| media/maps/map3.webp | 200 | 174138 | 174138 | 19a62c863d73ee6e | 19a62c863d73ee6e | 일치 |
| media/maps/map4.webp | 200 | 158240 | 158240 | 92e26479f5b1af81 | 92e26479f5b1af81 | 일치 |
| media/maps/map5.webp | 200 | 51216 | 51216 | 9133d89934fa9620 | 9133d89934fa9620 | 일치 |
| media/maps/map6.webp | 200 | 252726 | 252726 | 85f3de948f65af6d | 85f3de948f65af6d | 일치 |
| media/maps/shanghai-disney-route.png | 200 | 235489 | 235489 | 2f4eca82b557f3b3 | 2f4eca82b557f3b3 | 일치 |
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
| media/photos/east-nanjing-exit2.webp | 200 | 211346 | 211346 | be3771dc20027210 | be3771dc20027210 | 일치 |
| media/photos/fangsheng-bridge.webp | 200 | 137548 | 137548 | a9d0081be16f5dbd | a9d0081be16f5dbd | 일치 |
| media/photos/hot-pursuit.webp | 200 | 110158 | 110158 | 86ddf687eaf3fc5a | 86ddf687eaf3fc5a | 일치 |
| media/photos/jiuqu-bridge.webp | 200 | 134428 | 134428 | 682be5e6b6c017f0 | 682be5e6b6c017f0 | 일치 |
| media/photos/kezhi-garden.webp | 200 | 403256 | 403256 | 50276a71ccf8b666 | 50276a71ccf8b666 | 일치 |
| media/photos/kim-gu.webp | 200 | 101320 | 101320 | db7bea5588ea3abf | db7bea5588ea3abf | 일치 |
| media/photos/longyang-hall.webp | 200 | 133368 | 133368 | a881e5b635433607 | a881e5b635433607 | 일치 |
| media/photos/longyang-metro2.webp | 200 | 172268 | 172268 | f7994c7bfc8e4149 | f7994c7bfc8e4149 | 일치 |
| media/photos/maglev-pvg.webp | 200 | 119744 | 119744 | b8149e393b169cc2 | b8149e393b169cc2 | 일치 |
| media/photos/maglev-sign.webp | 200 | 43242 | 43242 | e1a24750d8b56a9f | e1a24750d8b56a9f | 일치 |
| media/photos/maglev-ticket-machine.webp | 200 | 97700 | 97700 | f38588e152d7003b | f38588e152d7003b | 일치 |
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
