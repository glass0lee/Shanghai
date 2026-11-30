#!/usr/bin/env python3
"""앱 폴더의 파일 목록과 버전을 precache.js로 기록해요. 자료를 바꾼 뒤 한 번 실행하세요.
사용: python3 tools/build-precache.py [앱 폴더]"""
import hashlib, json, os, sys, datetime
root = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
skip = {"precache.js", "sw.js", "README.md", "가족용_설치안내.md"}
files, h = [], hashlib.sha256()
for d, dirs, names in os.walk(root):
    dirs[:] = sorted(x for x in dirs if not x.startswith(".") and x != "tools")
    for n in sorted(names):
        rel = os.path.relpath(os.path.join(d, n), root).replace(os.sep, "/")
        if rel in skip or n.startswith("."): continue
        files.append(rel); h.update(rel.encode()); h.update(open(os.path.join(d, n), "rb").read())
h.update(open(os.path.join(root, "sw.js"), "rb").read())
version = datetime.date.today().strftime("%Y%m%d") + "-" + h.hexdigest()[:8]
open(os.path.join(root, "precache.js"), "w", encoding="utf-8").write(
    "/* tools/build-precache.py가 만든 파일이에요. 직접 고치지 마세요. */\nself.PRECACHE = " + json.dumps({"version": version, "files": files}, ensure_ascii=False, indent=1) + ";\n")
print(version, len(files), "files")
