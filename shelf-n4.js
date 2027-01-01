async function sha256Hex(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function ensureUi() {
  if (document.getElementById("kitModal")) return;
  const style = document.createElement("style");
  style.textContent = [
    "#kitModal{z-index:90}",
    "#kitModal[hidden]{display:none!important}",
    ".kit-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}",
    ".kit-grid button{min-height:46px;border-radius:14px;background:#fff;box-shadow:inset 0 0 0 2px #f0ddd0;font-weight:700;border:0;cursor:pointer;font:inherit;color:inherit;touch-action:manipulation}",
  ].join("");
  document.head.appendChild(style);
  const modal = document.createElement("div");
  modal.className = "modal";
  modal.id = "kitModal";
  modal.hidden = true;
  modal.innerHTML = '<div class="sheet" role="dialog" aria-labelledby="kitTitle"><h2 id="kitTitle">Testing tools</h2><div class="kit-grid" id="kitGrid"></div><button type="button" class="close-btn" id="kitClose">Close</button></div>';
  document.body.appendChild(modal);
}

export async function start(api, token, hash) {
  if (!api || !token || !hash || !crypto.subtle) return;
  try {
    if ((await sha256Hex(token)) !== hash) return;
  } catch {
    return;
  }

  ensureUi();
  const modal = document.getElementById("kitModal");
  const grid = document.getElementById("kitGrid");
  const closeBtn = document.getElementById("kitClose");
  let live = true;

  function hide() { modal.hidden = true; }

  function stop() {
    live = false;
    hide();
    try { api.forget(); } catch {}
    modal.remove();
  }

  function registeredLevels() {
    if (api.levels && api.levels.length) return api.levels;
    if (window.LIUULogic && window.LIUULogic.STAGES) return window.LIUULogic.STAGES;
    if (window.LIUULevels && window.LIUULevels.LEVELS) return window.LIUULevels.LEVELS;
    return [];
  }

  function open() {
    if (!live) return;
    modal.hidden = false;
    grid.innerHTML = "";
    const acts = [
      ["Add 1 min of income", () => { const s = api.getState(); api.L.earn(s, api.L.income(s) * 60); }],
      ["Cash for next level", () => { const s = api.getState(); api.L.earn(s, api.L.deposit(s) * 1.2); }],
      ["Finish all goals", () => { const s = api.getState(), l = api.L.levelOf(s); l.cats.forEach((c) => { s.depts[c] = Math.max(s.depts[c], l.goal); }); if (l.extra[0] === "staff") s.staff.clerk = Math.max(s.staff.clerk || 0, l.extra[1]); else s.here[{ serve: "serves", photo: "photos", film: "films", pick: "picks", show: "shows" }[l.extra[0]]] = l.extra[1]; s.gift = false; api.L.earn(s, api.L.deposit(s) * 1.2); }],
      ["Add 10 stars", () => { api.getState().stars += 10; }],
      ["Add 3 deliveries", () => { api.getState().picks += 3; }],
      ["Send the sock thief", () => api.force.thief()],
      ["Send a balloon", () => api.force.gift()],
      ["Speed ×3", () => { api.getState().speed = 3; }],
      ["Speed ×10", () => { api.getState().speed = 10; }],
      ...registeredLevels().map((level) => ["Jump level " + level.id, () => api.jump(level.id)]),
      ["Spawn influencer", () => { api.visit(); }],
      ["Reset save", () => api.reset()],
      ["Turn tools off", () => { stop(); }],
    ];
    acts.forEach(([label, fn]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = label;
      b.addEventListener("click", async () => { await fn(); api.save(); api.ui(); api.sfx("coin"); });
      grid.appendChild(b);
    });
  }

  closeBtn.addEventListener("click", hide);
  modal.addEventListener("click", (e) => { if (e.target === modal) hide(); });

  let brandTaps = 0, brandTimer = 0;
  api.els.brand.addEventListener("click", () => {
    if (!live) return;
    brandTaps++;
    clearTimeout(brandTimer);
    brandTimer = setTimeout(() => { brandTaps = 0; }, 800);
    if (brandTaps >= 5) { brandTaps = 0; open(); }
  });
  let stagePress = 0;
  api.els.stage.addEventListener("pointerdown", () => { stagePress = Date.now(); });
  api.els.stage.addEventListener("pointerup", () => { if (live && Date.now() - stagePress > 900) open(); });
  window.addEventListener("keydown", (e) => {
    if (!live) return;
    if (e.key === "`" || (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "a")) open();
  });
}
