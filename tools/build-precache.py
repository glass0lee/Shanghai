#!/usr/bin/env python3
"""오프라인 필수 파일 목록(offline-files.js)을 만들어요. 자료를 바꾼 뒤 한 번 실행하세요.

    python3 tools/build-precache.py [앱 폴더]

- 필수 파일마다 경로·크기·SHA-256을 기록해요. 서비스워커가 내려받은 본문을 이 해시와 대조해요.
- 버전은 (필수 파일 해시 + sw.js 해시)에서 계산해요. offline-files.js 자신은 계산에 넣지 않아요.
- 문서(*.md), tools/, test-results/, sw.js, offline-files.js는 필수 목록에서 빼요.
- media/book/(여행책 사진 암호 묶음)도 빼요. 가족용 링크로 연 기기만 열쇠로 풀어 휴대폰 사진 저장소에 따로 넣어요.
"""
import hashlib, json, os, sys

root = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
SKIP_DIRS = {"tools", "test-results", "node_modules"}
SKIP_FILES = {"offline-files.js", "sw.js"}

files, h = [], hashlib.sha256()
for d, dirs, names in os.walk(root):
    dirs[:] = sorted(x for x in dirs if not x.startswith(".") and not (d == root and x in SKIP_DIRS) and not (os.path.relpath(os.path.join(d, x), root).replace(os.sep, "/") == "media/book"))
    for n in sorted(names):
        rel = os.path.relpath(os.path.join(d, n), root).replace(os.sep, "/")
        if n.startswith(".") or rel in SKIP_FILES or n.lower().endswith(".md") or n.lower().endswith(".zip"):
            continue
        body = open(os.path.join(d, n), "rb").read()
        digest = hashlib.sha256(body).hexdigest()
        files.append({"path": rel, "size": len(body), "sha256": digest})
        h.update(rel.encode()); h.update(digest.encode())
h.update(hashlib.sha256(open(os.path.join(root, "sw.js"), "rb").read()).hexdigest().encode())
version = "v2-" + h.hexdigest()[:10]
with open(os.path.join(root, "offline-files.js"), "w", encoding="utf-8") as out:
    out.write("/* tools/build-precache.py가 만든 파일이에요. 직접 고치지 마세요. */\nself.PRECACHE = "
              + json.dumps({"version": version, "files": files}, ensure_ascii=False, indent=1) + ";\n")
print(version, len(files), "files")
