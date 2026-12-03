#!/usr/bin/env python3
"""data/*.json(12월 3일 구현자료의 확정값)을 js/v29-data.js로 옮겨요. 값은 손으로 다시 적지 않아요.
   공개 앱에 넣는 것은 연결표·원고·지점 정보·사진 메타데이터(해시·크기·캡션)뿐이에요.
   가족 책 사진 바이트, 원본 드라이브 ID(icon-delivery.json), 공식 PDF는 넣지 않아요."""
import json, os
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
load = lambda n: json.load(open(os.path.join(root, "data", n), encoding="utf-8"))
icons = load("icon-map.json")
out = {
    "icons": {k: icons[k] for k in ("places", "restaurants", "other", "placeExtras")},
    "meals": load("meal-choices.json"), "moves": load("transfers49.json"), "book": load("book-display.json"),
    "yuCards": load("yuyuan-cards.json"), "yuPhotos": load("yuyuan-photo-links.json"),
    "coloring": load("coloring-boards.json"), "bookPhotos": load("book-photo-map.json"),
}
open(os.path.join(root, "js", "v29-data.js"), "w", encoding="utf-8").write(
    "/* tools/build-v29-data.py가 만든 파일이에요. 아이콘 연결표 · 끼니별 선택 · 이동 49구간 · 책 문구 40건 · 예원 카드 11 · 예원 사진 19 · 색칠 도안 4 · 책 사진 9 */\nconst V29 = "
    + json.dumps(out, ensure_ascii=False, indent=1) + ";\n")
print("v29-data.js", {k: len(v) for k, v in out.items()})
