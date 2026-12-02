#!/usr/bin/env python3
"""사진 묶음 두 개(photos.json + webp)를 앱 자료로 옮겨요. 파일은 바이트 그대로 복사하고 한 번씩만 저장해요.
   python3 tools/build-photos.py <places-20 폴더> <food-and-zootopia-17 폴더>"""
import json, os, shutil, sys, hashlib
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
p1, p2 = sys.argv[1], sys.argv[2]
out = os.path.join(root, "media", "photos"); os.makedirs(out, exist_ok=True)
bank, places = {}, {}
def link(key, pid): places.setdefault(key, []).append(pid)
d1 = json.load(open(os.path.join(p1, "photos.json"), encoding="utf-8"))
for p in d1["photos"]:
    name = os.path.basename(p["file"]); shutil.copyfile(os.path.join(p1, p["file"]), os.path.join(out, name))
    bank[p["id"]] = {"file": "media/photos/" + name, "label": p["label"], "adult": p["adult"], "child": p["child"], "alt": p["alt"], "author": p["author"],
                     "license": p["license"], "licenseUrl": p["licenseUrl"], "source": p["source"], "sourceTitle": p["sourceTitle"], "taken": str(p.get("year") or ""), "w": p["width"], "h": p["height"]}
    for s in p["stops"]: link(s, p["id"])
# 둘째 묶음: placeId가 빈 사진은 지점명·일정으로 기존 카드에 연결해요.
FIX = {"11-g48": "ytGrand", "12-g51": "ytGrand", "13-g52": "ytGrand", "14-z9": "break3", "15-signal": "break3", "16-officer": "zooland", "17-paw": "break3"}
CHILD = {"01-l39": "검은 간판 옆에 있는 커다란 둥근 무늬를 찾아봐!", "02-l40": "테이블 가운데 불판을 찾아봐!", "03-l46": "불판 위에 꼬치가 몇 개인지 세어 볼까?",
         "14-z9": "표지에서 아는 친구를 찾아봐!", "15-signal": "주토피아 신호등을 찾아봐!", "16-officer": "접수대에 앉아 있는 클로하우저를 찾아봐!", "17-paw": "발바닥 모양 아이스크림을 찾아봐!"}
d2 = json.load(open(os.path.join(p2, "photos.json"), encoding="utf-8"))
for p in d2["photos"]:
    name = os.path.basename(p["file"]); pid = name[:-5]
    body = open(os.path.join(p2, p["file"]), "rb").read()
    assert hashlib.sha256(body).hexdigest() == p["sha256"], name
    open(os.path.join(out, name), "wb").write(body)
    bank[pid] = {"file": "media/photos/" + name, "label": p["title"], "adult": p["caption"], "child": CHILD.get(pid, ""), "alt": p["title"] + " · " + p["caption"], "author": p["author"] + " (" + p["blog"] + ")",
                 "license": p["license"], "licenseUrl": p["licenseUrl"], "source": p["source"], "sourceTitle": p["article"], "published": p["published"], "kind": p["photoType"], "w": p["width"], "h": p["height"]}
    link(p.get("placeId") or FIX[pid], pid)
strollers = [{"stops": s["stops"], "label": s["label"], "text": s["text"], "zh": s["zh"], "ko": s["ko"], "source": s["source"]} for s in d1["stroller"]]
js = ("/* tools/build-photos.py가 만든 파일이에요. 실제 사진 %d장의 설명·촬영자·이용 조건과 장소 연결. */\n" % len(bank)
      + "const photoBank = " + json.dumps(bank, ensure_ascii=False, indent=1) + ";\n"
      + "/* 장소(일정 ID 또는 지점 ID)별 사진 순서. 같은 원본을 여러 카드가 함께 써요. */\nconst placePhotos = " + json.dumps(places, ensure_ascii=False) + ";\n"
      + "const photoRightsNote = " + json.dumps(d1["photoRights"], ensure_ascii=False) + ";\n"
      + "/* 유모차 메모(공항·롱양루, 주가각 나룻배, 디즈니) */\nconst strollerNotes = " + json.dumps(strollers, ensure_ascii=False, indent=1) + ";\n"
      + "const characterPages = " + json.dumps(d1["characterPages"], ensure_ascii=False) + ";\n")
open(os.path.join(root, "js", "photos.js"), "w", encoding="utf-8").write(js)
print(len(bank), "photos", {k: len(v) for k, v in places.items()})

import subprocess
subprocess.check_call([sys.executable, os.path.join(root, "tools", "add-public-photos.py")])
