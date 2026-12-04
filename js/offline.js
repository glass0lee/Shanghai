/* 오프라인 준비 화면. 판정은 활성 서비스워커가 해요(sw.js).
   화면은 필수 목록을 따로 읽지 않고, 워커에게 버전·필수 개수·검증 결과를 물어서 그대로 보여줘요.
   - active  : 지금 이 기기에서 쓰고 있는 버전의 검증 결과
   - pending : 새로 내려받는 버전의 진행 상태(첫 설치 포함)
   개인 자료(바우처=IndexedDB, 시간 수정·주문 수량=localStorage)는 캐시와 따로 보관돼요. */
const offline = { supported: "serviceWorker" in navigator && "caches" in window, checking: true, active: null, pending: null, busy: false, error: "", updateError: "", pageVersion: null, updated: false, persistNote: "" };

function offlineState() {
  const o = offline, a = o.active, p = o.pending;
  if (!o.supported) return "unsupported";
  if (o.busy) return a ? "repairing" : "downloading";
  if (a && a.ok) return p ? (p.failed ? "ready-update-failed" : "ready-updating") : (o.updated ? "ready-reload" : "ready");
  if (a) return "missing";
  if (p) return p.failed ? "failed" : "downloading";
  return o.checking ? "checking" : (o.error ? "failed" : "missing");
}

function offlineLabel() {
  const o = offline, a = o.active, p = o.pending, n = x => x ? x.done + " / " + x.total : "";
  return ({
    unsupported: "이 브라우저는 오프라인 저장 불가",
    checking: "오프라인 준비 확인 중…",
    downloading: "자료 내려받는 중 " + n(p || a),
    repairing: "빠진 자료 다시 받는 중 " + n(a),
    ready: "오프라인 준비 완료",
    "ready-reload": "오프라인 준비 완료 · 다시 열면 새 버전",
    "ready-updating": "기존 버전 사용 가능 · 새 버전 받는 중 " + n(p),
    "ready-update-failed": "기존 버전 사용 가능 · 새 버전 받기 실패",
    missing: "오프라인 준비 필요" + (a ? " " + n(a) : ""),
    failed: "내려받기 실패 · 다시 시도"
  })[offlineState()];
}

function offlineUI() {
  const st = offlineState();
  document.querySelectorAll(".offpill").forEach(pill => { pill.textContent = offlineLabel(); pill.dataset.state = st.startsWith("ready") ? (st === "ready" ? "ready" : "ready-note") : st; });
  if (typeof sheet !== "undefined" && sheet && sheet[0] === "offline") el("body").innerHTML = offlinePanel();
  const box = el("setOfflineBox"); if (box) box.innerHTML = offlinePanel();   // 설정 탭의 ‘오프라인 저장’도 같은 판정을 보여줘요
}

function offlinePanel() {
  const o = offline, a = o.active, p = o.pending, st = offlineState();
  const shown = (st === "downloading" || st === "failed") && p ? p : (a || p || { done: 0, total: 0 });
  const pct = shown.total ? Math.round(shown.done * 100 / shown.total) : 0;
  const lead = ({
    ready: "지도, 시간표, 주소, 주문 문장, 아이용 사진·음성·색칠 자료를 이 기기에 모두 저장하고 내용까지 확인했어요. 연결이 끊겨도 열 수 있어요.",
    "ready-reload": "새 버전을 모두 받았어요. ‘새 버전으로 다시 열기’를 누르면 적용돼요. 지금 화면도 오프라인에서 쓸 수 있어요.",
    "ready-updating": "지금 쓰는 버전은 오프라인에서 열 수 있어요. 새 버전을 받는 중이에요.",
    "ready-update-failed": "새 버전을 받다가 멈췄어요. 지금 쓰는 버전은 그대로 오프라인에서 열 수 있어요. 연결을 확인하고 다시 시도해 주세요.",
    downloading: "자료를 이 기기에 저장하고 있어요. 끝날 때까지 이 화면을 열어 두세요.",
    repairing: "빠지거나 손상된 자료를 다시 받고 있어요.",
    missing: "저장되지 않았거나 손상된 자료가 있어요. 인터넷에 연결한 상태에서 ‘자료 내려받기’를 눌러 주세요.",
    failed: "자료를 끝까지 받지 못했어요. 연결을 확인하고 ‘자료 내려받기’를 다시 눌러 주세요.",
    checking: "저장된 자료를 확인하고 있어요.",
    unsupported: "이 브라우저에서는 오프라인 저장을 쓸 수 없어요. 안드로이드 크롬에서 https 주소로 열어 주세요."
  })[st];
  const bad = a ? [...a.missing.map(f => "빠짐: " + f), ...a.corrupt.map(f => "손상: " + f)] : [];
  if (p && p.failed) bad.push("받지 못함: " + p.file + (p.reason ? " (" + p.reason + ")" : ""));
  return '<span class="kicker">출국 전에 한 번</span><h2 id="offlineTitle">' + H(offlineLabel()) + '</h2><p>' + H(lead) + '</p>' +
    '<div class="off-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + shown.total + '" aria-valuenow="' + shown.done + '"><i style="width:' + pct + '%"></i></div>' +
    '<p class="muted">저장을 확인한 파일 <b id="offlineCount">' + shown.done + ' / ' + shown.total + '</b></p>' +
    '<p class="muted">사용 중인 버전 <b id="offlineActive">' + H(a ? a.version : "없음") + '</b>' + (p ? ' · 받는 중인 버전 <b id="offlinePending">' + H(p.version) + '</b>' : "") + '</p>' +
    (bad.length ? '<ul class="off-bad" id="offlineBad">' + bad.map(b => '<li>' + H(b) + '</li>').join("") + '</ul>' : "") +
    (o.error ? '<p class="note" id="offlineError">' + H(o.error) + '</p>' : "") +
    (o.updateError ? '<p class="muted" id="offlineUpdateNote">' + H(o.updateError) + '</p>' : "") +
    '<div class="btns">' + (st === "ready" || st === "ready-reload" ? btn("offlineCheck", "", "다시 확인", "btn subbtn") : btn("offlineGet", "", o.busy ? "받는 중…" : "자료 내려받기")) + (o.updated ? btn("reload", "", "새 버전으로 다시 열기") : "") + '</div>' +
    '<h3 class="section">출국 전 확인</h3><ol class="off-list"><li>크롬 메뉴(⋮) → ‘홈 화면에 추가’ 또는 ‘앱 설치’로 홈 화면에 넣어요.</li><li>이 화면에 ‘오프라인 준비 완료’가 보이는지 확인해요.</li><li>비행기 모드로 바꾸고 앱을 완전히 닫았다가 다시 열어 봐요.</li><li>중국어 읽기를 쓰려면 휴대폰 설정의 텍스트 음성 변환에서 중국어(중국) 음성을 미리 내려받아요.</li><li>바우처 원본은 각자 자기 휴대폰의 ‘바우처’ 탭에서 저장해요.</li></ol>' +
    '<p class="muted" id="persistNote">' + H(o.persistNote) + '</p>';
}

function askWorker(worker, type, timeout) {
  return new Promise(resolve => {
    const ch = new MessageChannel();
    const timer = setTimeout(() => resolve(null), timeout);
    ch.port1.onmessage = e => { clearTimeout(timer); resolve(e.data); };
    try { worker.postMessage({ type }, [ch.port2]); } catch { clearTimeout(timer); resolve(null); }
  });
}

/* 활성 워커에게 실제 캐시 상태를 물어요 */
async function verifyOffline() {
  const o = offline;
  if (!o.supported) { o.checking = false; offlineUI(); return false; }
  const reg = await navigator.serviceWorker.getRegistration().catch(() => null);
  const status = reg && reg.active ? await askWorker(reg.active, "sh-status", 20000) : null;
  o.active = status && status.version ? status : null;
  if (o.active) {
    if (!o.pageVersion) o.pageVersion = o.active.version;
    else if (o.pageVersion !== o.active.version) o.updated = true;
    if (o.pending && o.pending.version === o.active.version) o.pending = null;
    if (o.active.ok) o.error = "";
  }
  o.checking = false;
  offlineUI();
  return !!(o.active && o.active.ok);
}

function watchWorker(sw) {
  if (!sw) return;
  sw.addEventListener("statechange", () => {
    if (sw.state === "redundant" && offline.pending && !offline.pending.failed) {
      offline.pending.failed = true; offline.pending.file = offline.pending.file || "(알 수 없음)"; offlineUI();
    }
    if (sw.state === "activated") verifyOffline();
  });
}

async function startOffline() {
  const o = offline;
  if (!o.supported) { o.checking = false; o.error = location.protocol === "file:" ? "파일을 직접 연 상태예요. https 주소(또는 localhost)로 열어야 오프라인 저장이 돼요." : ""; offlineUI(); return; }
  /* 1) 이미 저장해 둔 자료부터 확인해요. 새 버전 확인(등록)이 실패해도 이 결과는 그대로 믿을 수 있어요. */
  await verifyOffline();
  /* 2) 새 버전 확인과 첫 설치는 따로 처리해요. */
  try {
    const reg = await navigator.serviceWorker.register("sw.js", { updateViaCache: "none" });
    o.updateError = "";
    watchWorker(reg.installing);
    reg.addEventListener("updatefound", () => watchWorker(reg.installing));
    if (!o.active) await verifyOffline();
  } catch (e) {
    if (o.active) o.updateError = "새 버전이 있는지는 확인하지 못했어요. 인터넷에 연결된 상태로 다시 열면 확인해요.";
    else o.error = "오프라인 저장을 시작하지 못했어요. 연결을 확인해 주세요.";
    o.checking = false;
    offlineUI();
  }
  if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persist().then(p => { o.persistNote = p ? "이 기기의 바우처와 저장 자료는 브라우저가 자동으로 지우지 않도록 보호돼요." : "저장공간이 부족하면 브라우저가 자료를 지울 수 있어요. 홈 화면에 추가하면 더 안전하게 보관돼요."; }).catch(() => {});
  }
}

/* ‘자료 내려받기’: 활성 버전의 누락·손상 파일을 복구하고, 새 버전(또는 첫 설치)을 다시 시도해요.
   여러 번 눌러도 한 번만 돌고, 끝나면 반드시 워커의 실제 검증 결과로 화면을 맞춰요. */
async function retryOffline() {
  const o = offline;
  if (o.busy || !o.supported) return;
  o.busy = true; o.error = ""; offlineUI();
  try {
    let reg = await navigator.serviceWorker.getRegistration().catch(() => null);
    if (reg && reg.active) {
      const r = await askWorker(reg.active, "sh-repair", 120000);
      if (!r) o.error = "응답이 없어요. 잠시 뒤 다시 시도해 주세요.";
      else { o.active = r; if (r.error) o.error = "다시 받지 못했어요: " + r.error; }
    }
    if (!reg || !reg.active || (o.pending && o.pending.failed)) {
      o.pending = null;
      try {
        reg = await navigator.serviceWorker.register("sw.js", { updateViaCache: "none" });
        watchWorker(reg.installing);
        if (!reg.installing) await reg.update();
        watchWorker(reg.installing);
        const sw = reg.installing;
        if (sw) await new Promise(res => { const t = setTimeout(res, 120000); sw.addEventListener("statechange", () => { if (sw.state === "activated" || sw.state === "redundant") { clearTimeout(t); res(); } }); });
      } catch { o.error = "연결을 확인해 주세요. 서버에 닿지 않았어요."; if (!o.pending) o.pending = null; }
    }
  } finally {
    /* 워커의 실제 검증 결과를 받은 뒤에 ‘받는 중’을 풀어요(그 사이 화면에 옛 상태가 남지 않게) */
    await verifyOffline();
    o.busy = false;
    offlineUI();
  }
}

if (offline.supported) {
  navigator.serviceWorker.addEventListener("message", e => {
    const m = e.data || {}, o = offline;
    if (m.type === "sh-progress" || m.type === "sh-failed") {
      if (m.phase === "install") {
        o.pending = { version: m.version, done: m.done, total: m.total, failed: m.type === "sh-failed", file: m.file, reason: m.reason };
      } else if (o.active && o.active.version === m.version) {
        o.active = { ...o.active, done: m.done, total: m.total };
      }
      offlineUI();
    } else if (m.type === "sh-activated") {
      if (o.pending && o.pending.version === m.version) o.pending = null;
      if (o.pageVersion && o.pageVersion !== m.version) { o.updated = true; notify("새 자료를 받았어요. 다시 열면 적용돼요"); }
      verifyOffline();
    } else if (m.type === "precache-done" || m.type === "precache-progress" || m.type === "precache-failed") {
      /* v1 워커가 보내는 옛 메시지 — 무시 */
    }
  });
}
if (offline.supported) {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (hadController) { offline.updated = true; offlineUI(); } });
}
