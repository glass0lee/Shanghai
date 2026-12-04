#!/usr/bin/env python3
"""여행책 사진 67장을 공개 배포용 암호 묶음(media/book/*.bin)으로 만들어요.

- 열쇠는 이 파일·저장소에 없어요. 환경변수 BOOK_KEY(32바이트, base64url)로만 받아요.
- 파일 이름 = SHA-256(열쇠 ‖ 사진ID) 앞 32자(열쇠가 없으면 어떤 사진인지 알 수 없어요).
- 파일 내용 = 무작위 IV 12바이트 ‖ AES-256-GCM 암호문(추가 인증 데이터 = 사진 ID).
- 원본 JSON(가족 파일)은 저장소 밖 경로로 받아요: build-book-bundle.py 기본39.json 예원19.json 세부9.json
- 앱의 연결표(V28.fam·V29.yuPhotos·V29.bookPhotos)의 sha256·가로세로와 맞는지 먼저 확인해요.
"""
import base64, hashlib, json, os, subprocess, sys
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def b64u(s): return base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))
key = b64u(os.environ["BOOK_KEY"]); assert len(key) == 32, "BOOK_KEY must be 32 bytes"
tables = json.loads(subprocess.check_output(["node", "-e", """
global.window=global;const fs=require('fs');eval(fs.readFileSync('js/v28-data.js','utf8')+';'+fs.readFileSync('js/v29-data.js','utf8')+';global.V28=V28;global.V29=V29');
process.stdout.write(JSON.stringify([...V28.fam,...V29.yuPhotos,...V29.bookPhotos].map(r=>({id:r.id,sha256:r.sha256,w:r.width,h:r.height}))))"""], cwd=ROOT))
want = {r["id"]: r for r in tables}
got = {}
for f in sys.argv[1:]:
    for e in json.load(open(f))["entries"]:
        got[e["id"]] = base64.b64decode(e["bytesBase64"])
missing = [i for i in want if i not in got]
assert not missing, "missing ids: %s" % missing
out = os.path.join(ROOT, "media", "book"); os.makedirs(out, exist_ok=True)
for old in os.listdir(out):
    if old.endswith(".bin"): os.remove(os.path.join(out, old))
aes = AESGCM(key); total = 0
for i, r in want.items():
    data = got[i]
    assert hashlib.sha256(data).hexdigest() == r["sha256"], "sha256 mismatch: " + i
    name = hashlib.sha256(key + i.encode()).hexdigest()[:32]
    iv = os.urandom(12)
    blob = iv + aes.encrypt(iv, data, i.encode())
    open(os.path.join(out, name + ".bin"), "wb").write(blob); total += len(blob)
print("encrypted", len(want), "photos,", total, "bytes")
