async function sha256Hex(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function ensureUi() {
  if (document.getElementById("kitModal")) return;
  const style = document.createElement("style");
  style.textContent = [
    "#kitModal{z-index:24}",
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

  function open() {
    if (!live) return;
    const state = api.getState();
    modal.hidden = false;
    grid.innerHTML = "";
    const jumpTo = (level) => {
      const s = api.getState();
      s.stage = level;
      s.owned = [];
      s.money = api.stage().grant;
      s.stageBoost = api.defaultBoost();
      s.ups = { lights: 0, hangers: 0, clerk: 0 };
      s.pickCdLeft = 0;
      s.pickReadyAt = 0;
      s.swaps = 0;
      s.pendingBoost = true;
      api.setOffer([]);
      api.setVisit(null);
      api.loadStageInfluencer();
      api.closeChoice(false);
      api.renderStore();
      api.startStageChoice();
    };
    const acts = [
      ["Add $100", () => { api.getState().money += 100; }],
      ["Add $1,000", () => { api.getState().money += 1000; }],
      ["Add $10,000", () => { api.getState().money += 10000; }],
      ["Speed ×3", () => { api.getState().speed = 3; }],
      ["Speed ×10", () => { api.getState().speed = 10; }],
      ["Jump level 1", () => jumpTo(1)],
      ["Jump level 2", () => jumpTo(2)],
      ["Jump level 3", () => jumpTo(3)],
      ["Spawn influencer", () => { api.spawnInfluencer(true); }],
      ["Reset save", () => {
        localStorage.removeItem(api.SAVE);
        api.setState(api.fresh());
        api.setOffer([]);
        api.closeChoice(false);
        api.renderStore();
        api.startStageChoice();
      }],
      ["Turn tools off", () => { stop(); }],
    ];
    acts.forEach(([label, fn]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = label;
      b.addEventListener("click", () => { fn(); api.save(); api.ui(); api.sfx("coin"); });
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
