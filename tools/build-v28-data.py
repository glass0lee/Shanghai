#!/usr/bin/env python3
"""data/*.json(12월 2일 구현자료의 확정값)을 js/v28-data.js로 옮겨요. 값은 손으로 다시 적지 않아요.
   가족 책 사진은 연결표(ID·대상·캡션·크기·SHA-256)만 들어가고 사진 바이트는 저장소에 없어요."""
import json, os
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
load = lambda n: json.load(open(os.path.join(root, "data", n), encoding="utf-8"))
out = {"copy": load("screen-copy.json"), "pairs": load("stop-candidates.json"), "pub": load("public-photos.json"), "fam": load("family-photo-links.json")}
open(os.path.join(root, "js", "v28-data.js"), "w", encoding="utf-8").write("/* tools/build-v28-data.py가 만든 파일이에요. 화면 원고 · 일정별 후보 83쌍 · 공개 사진 출처 2장 · 가족 책 사진 연결표 39행 */\nconst V28 = " + json.dumps(out, ensure_ascii=False, indent=1) + ";\n")
print("v28-data.js", {k: len(v) for k, v in out.items()})
