#!/usr/bin/env python3
"""data/public-photos.json의 공개 사진을 js/photos.js(photoBank·placePhotos)에 더해요. 여러 번 돌려도 같은 결과예요.
   build-photos.py가 photos.js를 새로 만든 뒤 이 스크립트를 이어서 불러요."""
import json, os, re, hashlib
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
extra = json.load(open(os.path.join(root, "data", "public-photos.json"), encoding="utf-8"))
TEXT = {"maglev-ticket-machine": ("자기부상열차 발매기", "2015년에 찍은 푸동공항역 발매기예요. 지금의 화면·요금·결제 방법은 현장에서 확인하세요.", "표를 사는 기계를 찾아봐!"),
        "east-nanjing-exit2": ("난징동루역 2번 출구", "2026년 3월에 찍은 2번 출구의 거리 쪽 입구예요. 호텔 간판은 이 사진에 없어요.", "지하철역 이름표를 찾아봐!")}
p = os.path.join(root, "js", "photos.js"); s = open(p, encoding="utf-8").read()
a, b = s.index("const photoBank = ") + len("const photoBank = "), s.index(";\n/* 장소(일정 ID")
bank = json.loads(s[a:b])
m = re.search(r"const placePhotos = (\{.*?\});\n", s); places = json.loads(m.group(1))
for e in extra:
    body = open(os.path.join(root, e["file"]), "rb").read(); assert hashlib.sha256(body).hexdigest() == e["webp_sha256"], e["file"]
    label, adult, child = TEXT[e["id"]] if e["id"] in TEXT else (e["label"], e["adult"], e["child"])
    bank[e["id"]] = {"file": e["file"], "label": label, "adult": adult, "child": child, "alt": e["caption"], "author": e["creator"], "license": e["license"], "licenseUrl": e["license_url"],
                     "source": e["source"], "sourceTitle": e["title"], "taken": e["date"][:4], "takenDate": e["date"], "changes": e["changes"], "w": e.get("w", 1200), "h": e.get("h", 900)}
    key = e.get("place", "maglev"); lst = places.setdefault(key, [])
    if e["id"] not in lst: lst.insert(0, e["id"]) if "place" in e else lst.append(e["id"])
ORDER = ["maglev-front", "maglev-pvg", "maglev-sign", "maglev-ticket-machine", "longyang-hall", "longyang-metro2", "east-nanjing-exit2"]   # 홈 사진 다음은 승차 순서
places["maglev"] = [k for k in ORDER if k in places["maglev"]] + [k for k in places["maglev"] if k not in ORDER]
if "walk4" in places and "east-nanjing-exit2" not in places["walk4"]: places["walk4"].append("east-nanjing-exit2")   # 2번 출구 사진은 산책 길 안내에
s = s[:a] + json.dumps(bank, ensure_ascii=False, indent=1) + s[b:]
s = s.replace(m.group(0), "const placePhotos = " + json.dumps(places, ensure_ascii=False) + ";\n")
s = re.sub(r"실제 사진 \d+장", "실제 사진 %d장" % len(bank), s, count=1)
open(p, "w", encoding="utf-8").write(s); print("photos.js", len(bank), places["maglev"])
