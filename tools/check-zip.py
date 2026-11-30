#!/usr/bin/env python3
"""배포 ZIP을 빈 폴더에 풀어 검사해요.  python3 tools/check-zip.py <zip> [결과.md]"""
import json, os, re, sys, tempfile, zipfile, hashlib
z = sys.argv[1]
tmp = tempfile.mkdtemp()
with zipfile.ZipFile(z) as f:
    names = f.namelist(); f.extractall(tmp)
root = os.path.join(tmp, "shanghai-trip")
rows = []
def check(name, expect, observed, ok): rows.append((name, expect, str(observed), "통과" if ok else "실패"))
non_ascii = [n for n in names if not n.isascii()]
check("파일명", "모두 ASCII(환경에 따라 깨지지 않음)", non_ascii or "비ASCII 0개 / 전체 %d개" % len(names), not non_ascii)
check("설치 안내", "shanghai-trip/INSTALL-KO.md 존재", os.path.exists(os.path.join(root, "INSTALL-KO.md")), os.path.exists(os.path.join(root, "INSTALL-KO.md")))
missing = []
for md in ("README.md", "CHANGES-v2.md", "INSTALL-KO.md"):
    for link in re.findall(r"\]\(([^)#]+)\)", open(os.path.join(root, md), encoding="utf-8").read()):
        if not link.startswith("http") and not os.path.exists(os.path.join(root, link)): missing.append(md + " → " + link)
check("문서 안의 링크", "가리키는 파일이 모두 있음", missing or "끊긴 링크 0개", not missing)
src = open(os.path.join(root, "offline-files.js"), encoding="utf-8").read()
pre = json.loads(src[src.index("{"):src.rindex("}") + 1])
paths = [f["path"] for f in pre["files"]]
bad = [p for p in paths if p.endswith(".md") or p.startswith(("tools/", "test-results/")) or p in ("sw.js", "offline-files.js")]
check("필수 오프라인 목록", "문서·tools·test-results가 섞이지 않음", bad or "%d개, 섞인 파일 0개" % len(paths), not bad)
wrong = [f["path"] for f in pre["files"] if not os.path.exists(os.path.join(root, f["path"])) or hashlib.sha256(open(os.path.join(root, f["path"]), "rb").read()).hexdigest() != f["sha256"]]
check("목록의 해시", "ZIP 안의 파일과 모두 일치", wrong or "불일치 0개 (버전 %s)" % pre["version"], not wrong)
import glob
runs = sorted(glob.glob(os.path.join(root, "test-results", "run-*", "RESULTS.md")))
res = runs[-1] if runs else os.path.join(root, "test-results", "RESULTS.md")
check("실행 결과 파일", "test-results/run-*/RESULTS.md 포함(화면 캡처는 별도 ZIP일 수 있음)", "%s, 캡처 %d개" % (os.path.exists(res), len([n for n in names if n.startswith("shanghai-trip/test-results/") and n.endswith((".png", ".jpg"))])), os.path.exists(res))
out = ["# 배포 ZIP 검사", "", "- 대상: %s (%d바이트)" % (os.path.basename(z), os.path.getsize(z)), "- 방법: Python zipfile로 빈 폴더에 풀어 검사", "", "| 항목 | 기대값 | 관찰값 | 결과 |", "|---|---|---|---|"] + ["| %s | %s | %s | %s |" % r for r in rows]
print("\n".join(out))
if len(sys.argv) > 2: open(sys.argv[2], "w", encoding="utf-8").write("\n".join(out) + "\n")
sys.exit(0 if all(r[3] == "통과" for r in rows) else 1)
