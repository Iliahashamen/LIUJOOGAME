// Slot counters on the storage objects, the sell sheet and the "Store full!" moment.
// Basic version: the storage area replaces this file.
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  let tags = {}, only = null;

  function label(cat) {
    const { L, state } = window.LIUU;
    return L.CATS[cat].name + " " + L.slotCount(state, cat) + "/" + L.slotCap(state, cat);
  }

  function open(cat) {
    only = cat || null;
    renderSheet();
    $("sellModal").hidden = false;
    window.LIUU.sfx("click");
  }
  function close() { $("sellModal").hidden = true; }
  function renderSheet() {
    const G = window.LIUU, { L, state } = G;
    const items = state.owned.filter((it) => !only || it.cat === only);
    $("sellAskTitle").textContent = only ? "Sell " + L.CATS[only].name.toLowerCase() : "Sell";
    $("saleList").innerHTML = "";
    items.forEach((it) => {
      const row = document.createElement("div"), btn = document.createElement("button");
      row.className = "sale-row";
      row.textContent = it.name;
      btn.type = "button";
      btn.className = "buy-btn";
      btn.textContent = "Sell " + L.fmt(L.itemSalePrice(it));
      btn.addEventListener("click", () => G.act.sellItem(it.id));
      row.appendChild(btn);
      $("saleList").appendChild(row);
    });
    if (!items.length) $("saleList").textContent = "Nothing to sell here yet.";
    $("sellWhole").hidden = !!only;
    $("sellAskBody").textContent = "Sell for " + L.fmt(L.sellProceeds(state)) + "? The price follows what is in the shop.";
  }

  window.LIUUStorage = {
    init() {
      const G = window.LIUU;
      $("sellBtn").addEventListener("click", () => open());
      $("sellNo").addEventListener("click", () => { G.sfx("click"); close(); });
      $("sellModal").addEventListener("click", (e) => { if (e.target === $("sellModal")) close(); });
      $("sellYes").addEventListener("click", () => { close(); G.act.sellStore(); });
      G.on("store-full", () => {
        G.fx.confetti();
        G.fx.toast("Store full!");
        setTimeout(() => open(), 900);
      });
    },
    layout(v) {
      const row = $("slotRow");
      row.innerHTML = "";
      tags = {};
      Object.keys(v.store).forEach((cat) => {
        const s = v.store[cat], hit = document.createElement("button"), tag = document.createElement("span");
        hit.type = "button";
        hit.className = "store-hit";
        hit.dataset.cat = cat;
        Object.assign(hit.style, { left: v.ox + s.x * v.k + "px", top: v.oy + s.y * v.k + "px", width: s.w * v.k + "px", height: s.h * v.k + "px" });
        hit.addEventListener("click", () => open(cat));
        tag.className = "store-tag";
        Object.assign(tag.style, { left: v.ox + s.bx * v.k + "px", top: v.oy + s.by * v.k + "px" });
        row.append(hit, tag);
        tags[cat] = { hit, tag };
      });
    },
    refresh() {
      const { L, state } = window.LIUU;
      Object.keys(tags).forEach((cat) => {
        const { hit, tag } = tags[cat], text = label(cat);
        tag.textContent = text;
        hit.setAttribute("aria-label", text);
        tag.classList.toggle("full", L.isCatFull(state, cat));
      });
      if (!$("sellModal").hidden) renderSheet();
    },
    open,
  };
})();
