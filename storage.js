// Slot counters on the storage objects, the sell sheet and the "Store full!" moment.
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  let G = null, L = null;
  let tags = {}, counts = {}, level = 0;
  let tab = "items", only = null, drawn = "", soldAt = 0;
  let due = 0, counting = 0, opener = null;

  function make(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    if (tag === "button") el.type = "button";
    return el;
  }
  const price = (n) => L.fmtPrice(n);
  const pieces = (n) => n + (n === 1 ? " piece" : " pieces");

  // ---------------------------------------------------------------- pictures

  const DEFS = `<defs>
    <linearGradient id="stCard" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e4bc82"/><stop offset=".48" stop-color="#d09a58"/><stop offset="1" stop-color="#b07840"/></linearGradient>
    <linearGradient id="stOak" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2b06a"/><stop offset=".45" stop-color="#c4843e"/><stop offset="1" stop-color="#8d5424"/></linearGradient>
    <linearGradient id="stPaint" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6e4"/><stop offset=".55" stop-color="#f3ddb4"/><stop offset="1" stop-color="#e2c48a"/></linearGradient>
    <linearGradient id="stGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff4c4"/><stop offset=".28" stop-color="#f0c45a"/><stop offset=".5" stop-color="#ffe7a0"/><stop offset=".74" stop-color="#d49834"/><stop offset="1" stop-color="#a86a1c"/></linearGradient>
    <linearGradient id="stRim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a8"/><stop offset="1" stop-color="#7a4810"/></linearGradient>
    <radialGradient id="stNail" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff3c4"/><stop offset=".5" stop-color="#cf9640"/><stop offset="1" stop-color="#6d4211"/></radialGradient>
    <radialGradient id="stScrew" cx=".32" cy=".28" r=".8"><stop offset="0" stop-color="#f4efe4"/><stop offset=".45" stop-color="#b7b1a6"/><stop offset="1" stop-color="#5c564c"/></radialGradient>
  </defs>`;
  const nail = (x, y, r) => `<circle cx="${x}" cy="${y + 0.7}" r="${r}" fill="#4a2a10" opacity=".4"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#stNail)"/>`;
  const screw = (x, y) => `<circle cx="${x}" cy="${y + 0.6}" r="2.3" fill="#3a2414" opacity=".35"/><circle cx="${x}" cy="${y}" r="2.2" fill="url(#stScrew)"/><path d="M${x - 1.3} ${y}h2.6M${x} ${y - 1.3}v2.6" stroke="#4a453c" stroke-width=".7"/>`;
  // Stall at 360x640: the underwear chest is 118 px, and "Underwear 0/3" already fills it.
  // Boutique boards stay near 96 px, except the wider underwear chest and jewelry case.
  function tagMax(level, cat) {
    if (level === 3) return cat === "underwear" || cat === "jewelry" ? 120 : 96;
    if (level === 2) return 118;
    if (level >= 4) return cat === "underwear" || cat === "jewelry" || cat === "jackets" ? 104 : 92;
    return 108;
  }
  function plate(level, w) {
    const r = w - 1;
    if (level === 1) {
      return `<svg class="st-plate" viewBox="0 0 ${w} 32" aria-hidden="true">
        <path d="M14 8 ${w / 2} -7 ${w - 14} 8" fill="none" stroke="#7a4e2c" stroke-width="2.4"/>
        <path d="M14 8 ${w / 2} -7 ${w - 14} 8" fill="none" stroke="#f3ddb4" stroke-width="1.3" stroke-dasharray="2.2 1.4"/>
        ${nail(w / 2, -7, 2.6)}
        <path d="M2.2 4.2 ${w * 0.22} 2.2 ${w * 0.55} 3.4 ${r - 1} 2.1 ${r} 27.2 ${w * 0.62} 29.4 ${w * 0.28} 28.2 1.4 29.6 1 16Z" fill="#8a5930"/>
        <path d="M2.4 3 ${w * 0.22} 1.2 ${w * 0.55} 2.3 ${r - 1.2} 1.2 ${r - 0.4} 25.6 ${w * 0.62} 27.6 ${w * 0.28} 26.4 1.8 27.8 1.6 15Z" fill="url(#stCard)"/>
        <path d="M4 5.2 ${w * 0.3} 3.6 ${w * 0.7} 4.6 ${w - 6} 3.8" fill="none" stroke="#fff1d2" stroke-width="1.2" opacity=".85"/>
        <path d="M8 12h${Math.max(8, w * 0.12)}M${w * 0.42} 20h${Math.max(10, w * 0.16)}M${w * 0.7} 11h${Math.max(7, w * 0.1)}" stroke="#a8743f" stroke-width=".8" opacity=".38"/>
        <circle cx="14" cy="8" r="2.1" fill="#6d4424"/><circle cx="${w - 14}" cy="8" r="2.1" fill="#6d4424"/>
      </svg>`;
    }
    if (level === 2) {
      return `<svg class="st-plate" viewBox="0 0 ${w} 32" aria-hidden="true">
        <path d="M2 4.4 ${w - 1.4} 2.2 ${r} 29.2 1.2 30.6Z" fill="#4a2810"/>
        <path d="M1.2 2.2 ${w - 2.4} 0.6 ${w - 1} 27.2 1.6 28.8Z" fill="url(#stOak)"/>
        <path d="M4 8.2c${w * 0.2} -2 ${w * 0.38} 1.8 ${w * 0.58} -0.2s${w * 0.24} -1.6 ${w * 0.32} 0.6M3.4 16.6c${w * 0.22} 1.8 ${w * 0.4} -1.6 ${w * 0.6} 0.2s${w * 0.18} 1.4 ${w * 0.28} -0.8M5 23.4c${w * 0.16} -1.2 ${w * 0.34} 1.2 ${w * 0.52} 0s${w * 0.22} -1 ${w * 0.3} 0.5" fill="none" stroke="#7a451c" stroke-width="1.15" opacity=".55"/>
        <path d="M3.4 4.4 ${w - 5.2} 3" stroke="#f0c888" stroke-width="1.3" opacity=".7"/>
        <path d="M3.2 26.4 ${w - 4} 25.2" stroke="#5a3014" stroke-width="1.4" opacity=".55"/>
        <path d="M5.5 6.2 H${w - 5.5} V25.2 H5.5Z" fill="none" stroke="#6a3c18" stroke-width="1.1" opacity=".45"/>
        ${screw(7.2, 7.4)}${screw(w - 7.2, 7.4)}${screw(7.2, 23.2)}${screw(w - 7.2, 23.2)}
      </svg>`;
    }
    if (level === 4) {
      return `<svg class="st-plate" viewBox="0 0 ${w} 32" aria-hidden="true">
        <path d="M6 2.4 H${w - 6} Q${w - 1.6} 2.4 ${w - 1.2} 7.2 V24.8 Q${w - 1.6} 29.6 ${w - 6} 29.6 H6 Q1.6 29.6 1.2 24.8 V7.2 Q1.6 2.4 6 2.4Z" fill="#2a6f86"/>
        <path d="M6 0.8 H${w - 6} Q${w - 1.2} 0.8 ${w - 0.8} 5.6 V23.2 Q${w - 1.2} 28 ${w - 6} 28 H6 Q1.2 28 0.8 23.2 V5.6 Q1.2 0.8 6 0.8Z" fill="#d8f4fb"/>
        <path d="M7.4 2.6 H${w - 7.4} Q${w - 3.2} 2.6 ${w - 2.8} 6.6 V22 Q${w - 3.2} 26 ${w - 7.4} 26 H7.4 Q3.2 26 2.8 22 V6.6 Q3.2 2.6 7.4 2.6Z" fill="#7fd4e4"/>
        <path d="M9 4.6 H${w - 9}" stroke="#f4feff" stroke-width="1.2" opacity=".9"/>
        <path d="M${w * 0.22} 2.4 ${w * 0.12} 26 H${w * 0.2} L${w * 0.3} 2.4Z" fill="#fff" opacity=".34"/>
        ${screw(8.4, 8)}${screw(w - 8.4, 8)}${screw(8.4, 22.4)}${screw(w - 8.4, 22.4)}
      </svg>`;
    }
    return `<svg class="st-plate" viewBox="0 0 ${w} 32" aria-hidden="true">
      <path d="M6 2.2 H${w - 6} Q${w - 2} 2.2 ${w - 1.4} 7 V25 Q${w - 2} 29.6 ${w - 6} 29.6 H6 Q2 29.6 1.4 25 V7 Q2 2.2 6 2.2Z" fill="#5a2a14"/>
      <path d="M6 0.6 H${w - 6} Q${w - 1.6} 0.6 ${w - 1} 5.4 V23.4 Q${w - 1.6} 28 ${w - 6} 28 H6 Q1.6 28 1 23.4 V5.4 Q1.6 0.6 6 0.6Z" fill="url(#stRim)"/>
      <path d="M7.2 2.4 H${w - 7.2} Q${w - 3.4} 2.4 ${w - 3} 6.4 V22.2 Q${w - 3.4} 26.2 ${w - 7.2} 26.2 H7.2 Q3.4 26.2 3 22.2 V6.4 Q3.4 2.4 7.2 2.4Z" fill="url(#stGold)"/>
      <path d="M9 4.4 H${w - 9}" stroke="#fff8dc" stroke-width="1.1" opacity=".9"/>
      <path d="M9 24.2 H${w - 9}" stroke="#8a5414" stroke-width="1" opacity=".65"/>
      <path d="M${w * 0.28} 2.2 ${w * 0.16} 26 H${w * 0.24} L${w * 0.36} 2.2Z" fill="#fff" opacity=".26"/>
      ${screw(8.5, 8)}${screw(w - 8.5, 8)}${screw(8.5, 22.5)}${screw(w - 8.5, 22.5)}
    </svg>`;
  }
  const CHECK = `<svg class="st-check" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 .8 12.4 2.7 15.4 2.4 16.6 5.2 19.3 6.6 18.8 9.6 20 12.4 17.7 14.4 17.2 17.4 14.2 17.8 12.2 20 9.4 18.9 6.4 19.8 4.6 17.4 1.6 16.7 1.5 13.6 0 11 1.6 8.4 1.2 5.4 4 4.1 5.4 1.4 8.4 1.8Z" fill="#1c7a45"/><circle cx="10" cy="10" r="7.4" fill="#37b765"/><path d="M4.6 8a6 6 0 0 1 10.6-1.4" fill="none" stroke="#a8f0b8" stroke-width="1.4" stroke-linecap="round"/><path d="M6 10.4 9 13.2 14.4 7.4" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  const AWNING = { 1: ["#f0a254", "#fff1d8", "#a85f35", "#f6cf9b"], 2: ["#e4513f", "#fff4df", "#1f7f7d", "#8fd6cc"], 3: ["#d9518f", "#ffe3ee", "#5b2453", "#f3b8d2"], 4: ["#3cb4c8", "#e8fbff", "#1d6f86", "#b7eef6"], 5: ["#e0b24a", "#fff4d2", "#3a2a22", "#f3d48a"] };
  function shopArt(n) {
    const [a, b, wall, glow] = AWNING[n];
    const stripes = [0, 1, 2, 3, 4, 5].map((i) => `<path d="M${8 + i * 12} 16H${20 + i * 12}V29a6 6 0 0 1-12 0Z" fill="${i % 2 ? b : a}"/>`).join("");
    return `<svg viewBox="0 0 88 76" aria-hidden="true"><ellipse cx="44" cy="71" rx="38" ry="4.4" fill="#3a1424" opacity=".28"/>
      <rect x="12" y="20" width="64" height="50" rx="4" fill="${wall}"/><rect x="12" y="20" width="64" height="7" fill="#2a0f1e" opacity=".3"/>
      <rect x="18" y="36" width="28" height="22" rx="3" fill="#fff"/><rect x="20" y="38" width="24" height="18" rx="2" fill="${glow}"/><path d="M22 54 32 38H38L28 54Z" fill="#fff" opacity=".6"/>
      <path d="M27 44l3-2h4l3 2-1.6 3-1.4-.6V53h-6v-6.600l-1.400.600Z" fill="${a}" stroke="${wall}" stroke-width="1"/>
      <rect x="51" y="36" width="18" height="34" rx="3" fill="#fff"/><rect x="53" y="38" width="14" height="32" rx="2" fill="${a}"/><rect x="55.500" y="41" width="9" height="12" rx="1.500" fill="${glow}"/><circle cx="64" cy="57" r="1.600" fill="#ffe08a"/>
      ${stripes}<rect x="6" y="8" width="76" height="10" rx="4" fill="${a}"/><path d="M10 10.500H78" stroke="#fff" stroke-width="1.800" stroke-linecap="round" opacity=".65"/><path d="M8 18H80" stroke="#2a0f1e" stroke-width="2" opacity=".2"/>
      <circle cx="74" cy="60" r="12" fill="#a8640f"/><circle cx="74" cy="58.500" r="12" fill="#ffc940"/><circle cx="74" cy="58.500" r="8.600" fill="#ffe28a"/><path d="M74 52.500v12M77.500 55.200c-1.800-1.800-7-1.500-7 1.100s7 1.600 7 4.300-5.400 2.900-7.300 1" fill="none" stroke="#a8640f" stroke-width="1.900" stroke-linecap="round"/></svg>`;
  }
  const TAG_ART = `<svg viewBox="0 0 88 76" aria-hidden="true"><ellipse cx="44" cy="71" rx="34" ry="4.400" fill="#3a1424" opacity=".28"/>
    <path d="M44 20c-6-1-8-10-1-12s11 6 4 10l-3 3v5" fill="none" stroke="#8a6a50" stroke-width="3.600" stroke-linecap="round"/><path d="M44 25 78 44q2 4-2 4H12q-4 0-2-4Z" fill="none" stroke="#c78f4e" stroke-width="5" stroke-linejoin="round"/><path d="M44 24 76 42" stroke="#f3cf95" stroke-width="1.600" stroke-linecap="round"/>
    <path d="M28 35 38 30Q44 37 50 30L60 35 70 47 61 53 58 50V68H30V50L27 53 18 47Z" fill="#2c8f9b"/><path d="M28 34 38 29Q44 36 50 29L60 34 69 45.500 61 51 58 48V65H30V48L27 51 19 45.500Z" fill="#49bcc4"/><path d="M30 42V63M29 35.500 22 44.500" stroke="#a5ecec" stroke-width="2" stroke-linecap="round"/><path d="M30 55H58" stroke="#fff" stroke-width="4" opacity=".75"/>
    <g transform="rotate(14 68 54)"><path d="M56 45 63 38H81V64H56Z" fill="#b1541e"/><path d="M56 43.500 63 36.500H81V62H56Z" fill="#ffb648"/><path d="M58 44.500 64 38.500H79" fill="none" stroke="#ffe5a8" stroke-width="1.800"/><circle cx="64.500" cy="43.500" r="2" fill="#8a3d12"/><path d="M69.500 45.500v12M73 48.200c-1.800-1.800-7-1.500-7 1.100s7 1.600 7 4.300-5.400 2.900-7.300 1" fill="none" stroke="#8a3d12" stroke-width="1.900" stroke-linecap="round"/></g></svg>`;

  // ---------------------------------------------------------------- counter tags

  function labelWidth(text) {
    const ctx = labelWidth.ctx || (labelWidth.ctx = document.createElement("canvas").getContext("2d"));
    ctx.font = getComputedStyle(text).font;
    return ctx.measureText(text.textContent.replace(/\s+/g, " ").trim()).width;
  }

  function fitTag(tag, cat) {
    const max = tagMax(level, cat), text = tag.querySelector(".st-text"), pad = level === 2 ? 16 : 18;
    text.style.fontSize = "";
    let size = 12, words = labelWidth(text);
    while (words + pad > max && size > 9) {
      size -= 0.5;
      text.style.fontSize = size + "px";
      words = labelWidth(text);
    }
    const width = Math.min(max, Math.max(level >= 3 ? 68 : 74, Math.ceil(words + pad)));
    tag.style.width = width + "px";
    tag.querySelector(".st-body").innerHTML = plate(level, width) + text.outerHTML + CHECK;
    return tag.querySelector(".st-body");
  }

  function layout(v) {
    const row = $("slotRow");
    if (level !== v.n) counts = {};
    level = v.n;
    row.innerHTML = "";
    row.dataset.level = v.n;
    tags = {};
    const hits = [], plates = [];
    Object.keys(v.store).forEach((cat, i) => {
      const s = v.store[cat], hit = make("button", "store-hit"), tag = make("span", "store-tag");
      hit.dataset.cat = tag.dataset.cat = cat;
      Object.assign(hit.style, { left: v.ox + s.x * v.k + "px", top: v.oy + s.y * v.k + "px", width: s.w * v.k + "px", height: s.h * v.k + "px" });
      Object.assign(tag.style, { left: v.ox + s.bx * v.k + "px", top: v.oy + s.by * v.k + "px", height: "32px" });
      tag.style.setProperty("--tilt", v.n === 1 ? (i % 2 ? 1.6 : -1.6) + "deg" : "0deg");
      const body = make("span", "st-body"), text = make("span", "st-text"), name = make("span", "st-name", L.CATS[cat].name), count = make("b", "st-count");
      text.append(name, " ", count);
      body.append(text);
      tag.append(body);
      [hit, tag].forEach((el) => el.addEventListener("click", () => open(cat)));
      hits.push(hit);
      plates.push(tag);
      tags[cat] = { hit, tag, body, text, name, count };
    });
    row.append(...hits, ...plates);
    Object.keys(tags).forEach((cat) => {
      const entry = tags[cat];
      entry.count.textContent = L.slotCount(G.state, cat) + "/" + L.slotCap(G.state, cat);
      entry.body = fitTag(entry.tag, cat);
      entry.text = entry.tag.querySelector(".st-text");
      entry.name = entry.tag.querySelector(".st-name");
      entry.count = entry.tag.querySelector(".st-count");
    });
  }

  function refresh() {
    const { state } = G;
    Object.keys(tags).forEach((cat) => {
      const { hit, tag, body, count } = tags[cat], n = L.slotCount(state, cat), cap = L.slotCap(state, cat), full = n >= cap;
      const text = n + "/" + cap;
      if (count.textContent !== text) count.textContent = text;
      hit.setAttribute("aria-label", L.CATS[cat].name + " " + text + (full ? ", full" : "") + ". Open manual sale");
      tag.classList.toggle("full", full);
      if (counts[cat] != null && counts[cat] !== n && !G.still) {
        body.classList.remove("pop");
        void body.offsetWidth;
        body.classList.add("pop");
      }
      counts[cat] = n;
    });
    if (!$("sellModal").hidden) renderSheet();
    const full = L.isStoreFull(state) && !state.pendingBoost;
    $("sellBtn").classList.toggle("store-full", full);
    ribbon.hidden = !full || $("sellBtn").hidden;
    if (!ribbon.hidden) placeRibbon();
    if (state.fullMoment === 1) arm(450);
    else if (!moment.hidden) hideMoment();
  }

  // ---------------------------------------------------------------- sell sheet

  let sheet = null;
  function buildSheet() {
    const box = $("sellModal").querySelector(".sheet");
    box.className = "sheet sell-sheet";
    box.innerHTML = `<header class="ss-head"><h2 id="sellAskTitle"></h2><button type="button" class="ss-x" aria-label="Close">×</button></header>
      <div class="ss-tabs" role="tablist">
        <button type="button" role="tab" id="saleTab" data-tab="items" aria-controls="salePane"><i>${TAG_ART}</i><span><b>Manual sale</b><small id="saleTabSub"></small></span></button>
        <button type="button" role="tab" id="wholeTab" data-tab="whole" aria-controls="sellWhole"><i id="wholeArt"></i><span><b>Sell whole store</b><small id="wholeTabSub"></small></span></button>
      </div>
      <div class="ss-pane" id="salePane" role="tabpanel" aria-labelledby="saleTab"><div class="ss-cats" id="saleCats"></div><div class="sale-list" id="saleList"></div></div>
      <div class="ss-pane ss-whole" id="sellWhole" role="tabpanel" aria-labelledby="wholeTab">
        <p class="ss-ask" id="sellAskBody"></p><dl class="ss-sum" id="sellSum"></dl><p class="ss-note" id="sellNote"></p>
        <button type="button" class="ss-go" id="sellYes"></button>
      </div>
      <button type="button" class="ss-stay" id="sellNo">Keep playing</button>`;
    box.querySelector(".ss-x").addEventListener("click", closeSheet);
    box.querySelectorAll("[data-tab]").forEach((b) => b.addEventListener("click", () => { G.sfx("click"); tab = b.dataset.tab; if (tab === "items") only = null; renderSheet(); }));
    $("sellNo").addEventListener("click", closeSheet);
    $("sellYes").addEventListener("click", () => { hideSheet(); G.act.sellStore(); });
    $("sellModal").addEventListener("click", (e) => { if (e.target === $("sellModal")) closeSheet(); });
    return box;
  }

  function show(which, cat) {
    if (G.state.pendingBoost) return;
    tab = which;
    only = cat || null;
    drawn = "";
    opener = document.activeElement;
    renderSheet();
    $("saleList").scrollTop = 0;
    $("sellModal").hidden = false;
    G.sfx("click");
    sheet.querySelector(".ss-x").focus({ preventScroll: true });
  }
  function open(cat) { show(cat ? "items" : "whole", cat); }
  function hideSheet() {
    $("sellModal").hidden = true;
    if (opener && opener.isConnected) opener.focus({ preventScroll: true });
    opener = null;
  }
  function closeSheet() { G.sfx("click"); hideSheet(); }

  function renderSheet() {
    const { state } = G, sale = L.salePreview(state);
    const key = [tab, only, state.stage, state.stars, state.owned.map((it) => it.id + ":" + it.cost).join()].join("|");
    if (key === drawn) return;
    drawn = key;
    sheet.dataset.level = state.stage;
    $("sellAskTitle").textContent = tab === "items" && only ? "Sell " + L.CATS[only].name.toLowerCase() : "Sell";
    $("wholeArt").innerHTML = shopArt(state.stage);
    $("saleTabSub").textContent = pieces(state.owned.length);
    $("wholeTabSub").textContent = "for " + price(sale.proceeds);
    sheet.querySelectorAll("[data-tab]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === tab)));
    $("salePane").hidden = tab !== "items";
    $("sellWhole").hidden = tab !== "whole";
    if (tab === "items") renderItems();
    else renderWhole(sale);
  }

  function renderItems() {
    const { state } = G, list = $("saleList"), at = list.scrollTop, cats = L.STAGES[state.stage - 1].cats;
    $("saleCats").innerHTML = "";
    [null, ...cats].forEach((cat) => {
      const n = cat ? L.slotCount(state, cat) : state.owned.length, chip = make("button", "ss-cat");
      chip.append(cat ? L.CATS[cat].name : "All", " ", make("b", "", n));
      chip.setAttribute("aria-pressed", String(cat === only));
      chip.addEventListener("click", () => { G.sfx("click"); only = cat; renderSheet(); });
      $("saleCats").append(chip);
      if (cat && cat === only) chip.scrollIntoView({ block: "nearest", inline: "center" });
    });
    list.innerHTML = "";
    cats.filter((cat) => !only || cat === only).forEach((cat) => {
      const items = L.catItems(state.owned, cat).slice().sort((a, b) => L.itemValue(a) - L.itemValue(b));
      if (!only && items.length) list.append(make("h3", "", L.CATS[cat].name));
      items.forEach((it, i) => {
        const row = make("div", "sale-row"), text = make("div", "sale-text"), btn = make("button", "sale-btn");
        text.append(make("b", "", it.name), make("small", "", "Value " + price(L.itemValue(it)) + " · earns " + L.fmt(L.itemIncome(it)) + "/s"));
        if (i === 0 && items.length > 1) text.append(make("em", "", "Lowest value"));
        btn.append("Sell ", make("b", "", price(L.resalePrice(state, it))));
        btn.setAttribute("aria-label", "Sell " + it.name + " for " + price(L.resalePrice(state, it)));
        btn.addEventListener("click", () => sellOne(it.id, btn));
        row.append(text, btn);
        list.append(row);
      });
    });
    if (!list.children.length) list.append(make("p", "sale-none", only ? "No " + L.CATS[only].name.toLowerCase() + " in the store yet. Pick some in the marketplace." : "Nothing in the store yet. Pick an item in the marketplace first."));
    list.scrollTop = at;
  }

  // The next row slides under the finger after a sale, so a fast second tap is ignored.
  function sellOne(id, btn) {
    if (Date.now() - soldAt < 350) return;
    const at = [...$("saleList").querySelectorAll(".sale-btn")].indexOf(btn);
    if (!G.act.sellItem(id)) return;
    soldAt = Date.now();
    const left = $("saleList").querySelectorAll(".sale-btn");
    (left[Math.min(at, left.length - 1)] || sheet.querySelector(".ss-x")).focus({ preventScroll: true });
  }

  function renderWhole(sale) {
    const { state } = G, value = L.storeValue(state), line = (k, v, cls) => { const d = make("div", cls); d.append(make("dt", "", k), make("dd", "", v)); return d; };
    $("sellAskBody").textContent = L.canSell(state) ? "Sell for " + price(sale.proceeds) + "?" : "Sell unlocks at 80% (" + L.fillPercent(state) + "%)";
    $("sellYes").disabled = !L.canSell(state);
    $("sellSum").innerHTML = "";
    $("sellSum").append(
      line("Everything in the store", price(value)),
      line("Bonus for filled slots", "+" + price(sale.proceeds - value)),
      line("Stars you earn", "+" + sale.stars + " ★", "good"),
      line(sale.ending ? "Cash for your next run" : "You start the " + sale.next + " with", price(sale.cash), "good"),
    );
    $("sellNote").textContent = sale.ending
      ? "This is the last store. Selling it completes the game. Your stars carry into a new run, and the bedroom opens with " + price(sale.cash) + "."
      : "You start the " + sale.next + " with " + price(sale.cash) + ". The sale price carries over. Cash on hand, items and upgrades stay behind.";
    $("sellYes").textContent = sale.ending ? "Sell the " + L.STAGES[L.MAX_STAGE - 1].name.toLowerCase() + " and finish" : "Yes, sell for " + price(sale.proceeds);
  }

  // ---------------------------------------------------------------- "Store full!"

  const ribbon = make("span", "full-ribbon", "Store full!");
  const moment = make("div", "modal full-moment");
  ribbon.hidden = moment.hidden = true;

  function placeRibbon() {
    const r = $("sellBtn").getBoundingClientRect();
    Object.assign(ribbon.style, { left: r.left + r.width / 2 + "px", top: r.top + "px" });
  }

  function buildMoment() {
    const word = (text, from) => `<span>${[...text].map((ch, i) => `<i data-ch="${ch}" style="--i:${from + i}">${ch}</i>`).join("")}</span>`;
    moment.id = "fullModal";
    moment.setAttribute("role", "dialog");
    moment.setAttribute("aria-modal", "true");
    moment.setAttribute("aria-labelledby", "fullTitle");
    moment.innerHTML = `<div class="fm-rays" aria-hidden="true"></div><div class="fm-paper" aria-hidden="true"></div>
      <div class="fm-box">
        <h2 id="fullTitle" aria-label="Store full!">${word("STORE", 0)}${word("FULL!", 5)}</h2>
        <div class="fm-sash" id="fullSlots"></div>
        <div class="fm-value"><small>Store value</small><strong id="fullValue"></strong><em id="fullBonus"></em></div>
        <div class="fm-picks">
          <button type="button" id="fullItems"><i>${TAG_ART}</i><span><b>Manual sale</b><small>Swap in better pieces</small></span><em id="fullItemsSum"></em></button>
          <button type="button" id="fullWhole"><i id="fullArt"></i><span><b id="fullWholeTitle"></b><small id="fullWholeSub"></small></span><em id="fullWholeSum"></em></button>
        </div>
        <button type="button" class="fm-stay" id="fullClose">Keep swapping</button>
      </div>`;
    const colors = ["#ff5d8f", "#ffd84d", "#4fd6c8", "#8c7bff", "#ff934d", "#7be07b"];
    for (let i = 0; i < 44; i++) {
      const bit = make("i");
      bit.style.cssText = `left:${(i * 37) % 100}%;background:${colors[i % 6]};--d:${(i * 0.31) % 3.2}s;--l:${2.6 + (i % 5) * 0.4}s;--x:${((i * 53) % 90) - 45}px;--r:${360 + (i % 4) * 190}deg;width:${7 + (i % 3) * 3}px;height:${10 + (i % 4) * 3}px`;
      moment.querySelector(".fm-paper").append(bit);
    }
    document.body.append(moment);
    $("fullClose").addEventListener("click", () => { G.sfx("click"); seen(); });
    $("fullItems").addEventListener("click", () => { seen(); show("items"); });
    $("fullWhole").addEventListener("click", () => { seen(); show("whole"); });
  }

  // Waits until nothing else is on screen, so it never covers a purchase or another message.
  function arm(ms) {
    if (due || !moment.hidden) return;
    due = setTimeout(() => {
      due = 0;
      if (G.state.fullMoment !== 1) return;
      if (G.state.pendingBoost || document.querySelector(".modal:not([hidden])")) arm(400);
      else showMoment();
    }, ms);
  }

  function showMoment() {
    const { state } = G, sale = L.salePreview(state), value = L.storeValue(state), prices = state.owned.map((it) => L.resalePrice(state, it));
    const low = Math.min(...prices), high = Math.max(...prices);
    moment.dataset.level = state.stage;
    $("fullSlots").textContent = L.STAGES[state.stage - 1].name + " · " + L.slotsFilled(state) + "/" + L.slotsTotal(state) + " slots";
    $("fullBonus").textContent = "+" + price(sale.proceeds - value) + " full store bonus";
    $("fullItemsSum").textContent = low === high ? price(low) + " each" : price(low) + " to " + price(high) + " each";
    $("fullArt").innerHTML = shopArt(state.stage);
    $("fullWholeTitle").textContent = sale.ending ? "Sell the " + L.STAGES[L.MAX_STAGE - 1].name.toLowerCase() : "Sell whole store";
    const next = L.STAGES[state.stage];
    const nextName = next ? next.name.toLowerCase() : "next store";
    $("fullWholeSub").textContent = sale.ending ? "Finish the game in style" : "Move up to the " + nextName;
    $("fullWholeSum").textContent = "for " + price(sale.proceeds);
    moment.hidden = false;
    moment.classList.toggle("calm", G.still);
    // The buttons arrive last, so a tap meant for the shop can't hit one.
    moment.classList.add("early");
    setTimeout(() => moment.classList.remove("early"), G.still ? 250 : 900);
    G.sfx("prestige");
    if (!G.still) {
      G.fx.confetti();
      [600, 1300].forEach((ms) => setTimeout(() => { if (!moment.hidden) G.fx.confetti(); }, ms));
    }
    countUp(value);
    G.refresh();
    $("fullClose").focus({ preventScroll: true });
  }

  function countUp(value) {
    const out = $("fullValue"), run = ++counting, t0 = performance.now(), wait = 500, dur = 1300;
    let ticks = 0;
    const done = () => { out.textContent = price(value); out.classList.add("done"); G.sfx("ring"); };
    out.classList.remove("done");
    if (G.still) return done();
    out.textContent = price(0);
    const step = () => {
      if (run !== counting || moment.hidden) return;
      const k = Math.max(0, Math.min(1, (performance.now() - t0 - wait) / dur));
      if (k >= 1) return done();
      out.textContent = price(value * (1 - (1 - k) ** 3));
      if (k * 9 > ticks) { ticks += 1; G.sfx("coin"); }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function hideMoment() { moment.hidden = true; counting += 1; }
  function seen() {
    L.markFullSeen(G.state);
    G.save();
    hideMoment();
    G.refresh();
  }

  window.LIUUStorage = {
    init() {
      G = window.LIUU;
      L = G.L;
      const art = make("div", "st-defs");
      art.innerHTML = `<svg width="0" height="0" aria-hidden="true">${DEFS}</svg>`;
      document.body.append(art);
      sheet = buildSheet();
      buildMoment();
      $("sellBtn").after(ribbon);
      $("sellBtn").addEventListener("click", () => open());
      window.addEventListener("resize", () => { if (!ribbon.hidden) placeRibbon(); });
      window.addEventListener("keydown", (e) => {
        if (e.key !== "Escape") return;
        if (!$("sellModal").hidden) closeSheet();
        else if (!moment.hidden) $("fullClose").click();
      });
    },
    layout, refresh, open,
  };
})();
