/* 오프라인 준비: 서비스워커가 공통 자료를 내려받고, 화면은 저장된 파일 수를 직접 세어 '준비 완료'를 확인해요.
   개인 자료(바우처=IndexedDB, 시간 수정·주문 수량=localStorage)는 공통 자료 캐시와 따로 보관돼
   콘텐츠를 새 버전으로 바꿔도 지워지지 않아요. */
const PRE = self.PRECACHE || { version: "dev", files: [] };
const offline = { state: "checking", done: 0, total: PRE.files.length, error: "", updated: false };

function offlineLabel() {
  const o = offline;
  return ({
    checking: "오프라인 준비 확인 중…",
    downloading: "자료 내려받는 중 " + o.done + " / " + o.total,
    ready: "오프라인 준비 완료",
    missing: "오프라인 준비 필요",
    failed: "내려받기 실패 · 다시 시도",
    unsupported: "이 브라우저는 오프라인 저장 불가"
  })[o.state];
}

function offlineUI() {
  const pill = el("offlinePill");
  if (pill) { pill.textContent = offlineLabel(); pill.dataset.state = offline.state; }
  if (sheet && sheet[0] === "offline") el("body").innerHTML = offlinePanel();
}

function offlinePanel() {
  const o = offline, pct = o.total ? Math.round(o.done * 100 / o.total) : 0;
  const lead = ({
    ready: "지도, 시간표, 주소, 주문 문장, 아이용 사진·음성·색칠 자료를 이 기기에 모두 저장했어요. 연결이 끊겨도 열 수 있어요.",
    downloading: "자료를 이 기기에 저장하고 있어요. 끝날 때까지 이 화면을 열어 두세요.",
    missing: "아직 저장하지 않은 자료가 있어요. 인터넷에 연결한 상태에서 아래 버튼을 눌러 주세요.",
    failed: "내려받는 중에 연결이 끊겼어요. 이전에 저장한 버전은 그대로 쓸 수 있어요. 연결을 확인하고 다시 시도해 주세요.",
    checking: "저장된 자료를 확인하고 있어요.",
    unsupported: "이 브라우저에서는 오프라인 저장을 쓸 수 없어요. 안드로이드 크롬에서 https 주소로 열어 주세요."
  })[o.state];
  return '<span class="kicker">출국 전에 한 번</span><h2 id="offlineTitle">' + H(offlineLabel()) + '</h2><p>' + H(lead) + '</p>' +
    '<div class="off-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + o.total + '" aria-valuenow="' + o.done + '"><i style="width:' + pct + '%"></i></div>' +
    '<p class="muted">저장한 파일 <b id="offlineCount">' + o.done + ' / ' + o.total + '</b> · 자료 버전 ' + H(PRE.version) + '</p>' +
    (o.error ? '<p class="note">' + H(o.error) + '</p>' : "") +
    '<div class="btns">' + (o.state === "ready" ? btn("offlineCheck", "", "다시 확인", "btn subbtn") : btn("offlineGet", "", "자료 내려받기")) + (o.updated ? btn("reload", "", "새 버전으로 다시 열기") : "") + '</div>' +
    '<h3 class="section">출국 전 확인</h3><ol class="off-list"><li>크롬 메뉴(⋮) → ‘홈 화면에 추가’ 또는 ‘앱 설치’로 홈 화면에 넣어요.</li><li>이 화면에 ‘오프라인 준비 완료’가 보이는지 확인해요.</li><li>비행기 모드로 바꾸고 앱을 완전히 닫았다가 다시 열어 봐요.</li><li>중국어 읽기를 쓰려면 휴대폰 설정의 텍스트 음성 변환에서 중국어(중국) 음성을 미리 내려받아요.</li><li>바우처 원본은 각자 자기 휴대폰의 ‘바우처’ 탭에서 저장해요.</li></ol>' +
    '<p class="muted" id="persistNote">' + H(offline.persistNote || "") + '</p>';
}

async function verifyOffline() {
  if (!("caches" in window) || !("serviceWorker" in navigator)) { offline.state = "unsupported"; offlineUI(); return false; }
  let done = 0;
  try {
    const cache = await caches.open("sh-trip-" + PRE.version);
    const keys = new Set((await cache.keys()).map(r => r.url));
    for (const f of PRE.files) if (keys.has(new URL(f, location.href).href)) done++;
  } catch {}
  offline.done = done;
  const reg = await navigator.serviceWorker.getRegistration().catch(() => null);
  const ok = done === offline.total && offline.total > 0 && !!(reg && reg.active);
  if (ok) { offline.state = "ready"; offline.error = ""; try { localStorage.setItem("shTripOfflineReady", PRE.version); } catch {} }
  else if (offline.state !== "downloading" && offline.state !== "failed") offline.state = "missing";
  offlineUI();
  return ok;
}

async function startOffline() {
  if (!("serviceWorker" in navigator)) { offline.state = "unsupported"; offlineUI(); return; }
  offline.error = "";
  try {
    const hadController = !!navigator.serviceWorker.controller;
    const reg = await navigator.serviceWorker.register("sw.js");
    const watch = sw => {
      if (!sw) return;
      if (sw.state === "installing" && offline.state !== "ready") { offline.state = "downloading"; offlineUI(); }
      sw.addEventListener("statechange", () => {
        if (sw.state === "redundant" && offline.state === "downloading") { offline.state = "failed"; offline.error = "일부 파일을 받지 못했어요."; offlineUI(); }
        if (sw.state === "activated") { if (hadController) { offline.updated = true; } verifyOffline(); }
      });
    };
    watch(reg.installing);
    reg.addEventListener("updatefound", () => watch(reg.installing));
    await verifyOffline();
    if (navigator.storage && navigator.storage.persist) {
      navigator.storage.persist().then(p => { offline.persistNote = p ? "이 기기의 바우처와 저장 자료는 브라우저가 자동으로 지우지 않도록 보호돼요." : "저장공간이 부족하면 브라우저가 자료를 지울 수 있어요. 홈 화면에 추가하면 더 안전하게 보관돼요."; }).catch(() => {});
    }
  } catch (e) {
    offline.state = location.protocol === "file:" ? "unsupported" : "failed";
    offline.error = location.protocol === "file:" ? "파일을 직접 연 상태예요. https 주소(또는 localhost)로 열어야 오프라인 저장이 돼요." : "오프라인 저장을 시작하지 못했어요.";
    offlineUI();
  }
}

async function retryOffline() {
  offline.state = "downloading"; offline.error = ""; offlineUI();
  try {
    const reg = await navigator.serviceWorker.getRegistration();
    if (reg) await reg.update(); else await startOffline();
  } catch { offline.state = "failed"; offline.error = "연결을 확인해 주세요."; }
  await verifyOffline();
}

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.addEventListener("message", e => {
    const m = e.data || {};
    if (m.type === "precache-progress" && m.version === PRE.version) {
      offline.done = m.done; offline.total = m.total;
      if (offline.state !== "ready") offline.state = "downloading";
      offlineUI();
    } else if (m.type === "precache-progress") {
      offline.updated = false;
    } else if (m.type === "precache-failed") {
      if (offline.state !== "ready") { offline.state = "failed"; offline.error = "받지 못한 파일: " + (m.file || ""); offlineUI(); }
    } else if (m.type === "precache-done") {
      if (m.version !== PRE.version) { offline.updated = true; notify("새 자료를 받았어요. 다시 열면 적용돼요"); offlineUI(); }
      else verifyOffline();
    }
  });
}
