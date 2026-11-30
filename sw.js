/* 상하이 여행수첩 서비스워커
   - precache.js(자료 목록·버전)를 읽어 모든 공통 파일을 한 번에 저장해요.
   - 하나라도 받지 못하면 설치를 취소해, 직전에 저장한 정상 버전이 그대로 열려요.
   - 바우처(IndexedDB)와 개인 설정(localStorage)은 건드리지 않아요. */
importScripts("precache.js");
const VERSION = self.PRECACHE.version;
const FILES = self.PRECACHE.files;
const CACHE = "sh-trip-" + VERSION;
const PREFIX = "sh-trip-";

async function tell(message) {
  const clients = await self.clients.matchAll({ includeUncontrolled: true, type: "window" });
  clients.forEach(c => c.postMessage(message));
}

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    let done = 0;
    for (const file of FILES) {
      const url = new URL(file, self.registration.scope).href;
      try {
        if (!(await cache.match(url))) {
          const res = await fetch(new Request(url, { cache: "reload" }));
          if (!res.ok) throw new Error(String(res.status));
          await cache.put(url, res);
        }
      } catch (e) {
        await tell({ type: "precache-failed", version: VERSION, file });
        throw e;
      }
      done++;
      await tell({ type: "precache-progress", version: VERSION, done, total: FILES.length });
    }
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(n => n.startsWith(PREFIX) && n !== CACHE).map(n => caches.delete(n)));
    await self.clients.claim();
    await tell({ type: "precache-done", version: VERSION });
  })());
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (req.mode === "navigate") {
      const page = await cache.match(new URL("index.html", self.registration.scope).href);
      if (page) return page;
    }
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) {
      const range = req.headers.get("range");
      const m = range && /^bytes=(\d+)-(\d*)$/.exec(range);
      if (!m) return hit;
      const blob = await hit.blob();
      const start = Number(m[1]), end = m[2] ? Math.min(Number(m[2]), blob.size - 1) : blob.size - 1;
      return new Response(blob.slice(start, end + 1), { status: 206, headers: {
        "Content-Type": hit.headers.get("Content-Type") || "application/octet-stream",
        "Content-Range": "bytes " + start + "-" + end + "/" + blob.size,
        "Content-Length": String(end - start + 1), "Accept-Ranges": "bytes" } });
    }
    return fetch(req);
  })());
});
