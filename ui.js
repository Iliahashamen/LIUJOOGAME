// Everything the player reads or presses: top bar, action buttons, shop panel, room tags, pop-ups and tips.
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const Fx = window.LIUUFx, X = window.LIUUPixel, { put, make, replay, middle } = Fx;
  const SVG = (id) => { const s = make("i"); s.innerHTML = '<svg class="ico"><use href="#' + id + '"/></svg>'; return s.firstChild; };
  const TABS = [["store", "Shop", "shopping-bags"], ["team", "Team", "busts-in-silhouette"], ["looks", "Designs", "dress"]];
  const TIPS = [
    ["Hi! People walk in, take what they want and queue at the till. Tap Serve to take their money.", "serveBtn"],
    ["Sold! Taking money within 5 seconds earns a tip. Watch the rack: it gets emptier with every sale.", null],
    ["Running low! Order a new box. You pay less for a box than customers pay you.", "fillBtn"],
    ["Somebody asked for something you don't sell yet. Save up and open that rack.", "row2"],
    ["Tap Photo and dress me in something you have plenty of. People will come in for it.", "photoBtn"],
    ["Finish these goals and we can afford a better place.", "moveBtn"],
  ];
  let G = null, L = null, tab = "store", listKey = "", cash = null, slow = 0, tags = {}, open = null, queue = [], lastTip = -1;
  const money = (n) => L.fmt(n);
  const el = (tag, cls, ...kids) => { const e = make(tag, cls); kids.forEach((k) => k != null && e.append(k)); return e; };
  const btn = (cls, text, fn) => { const b = make("button", "btn " + cls, text); b.addEventListener("click", fn); return b; };
  const art = (id) => { const i = make("img", "art"); i.alt = ""; i.draggable = false; i.src = X.thumb(id); return i; };
  const steps = (text, p) => { const s = el("div", "steps", make("i"), make("span", "", text)); s.style.setProperty("--p", p); return s; };

  // ---------------------------------------------------------------- pop-ups: one at a time, the rest wait in line

  function sheet(o) {
    const modal = make("div", "modal"), box = el("div", "sheet panel t-" + (o.theme || "pink") + " " + (o.cls || "")), head = el("h2", "ribbon" + (o.title.length > 16 ? " long" : ""), make("span", "", o.title));
    box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", o.title); box.tabIndex = -1;
    box.append(head);
    if (!o.must) { const x = btn("red close", null, () => { G.sfx("click"); close(); }); x.setAttribute("aria-label", "Close"); x.append(SVG("i-x")); box.append(x); }
    o.body.forEach((n) => n && box.append(n));
    modal.append(box);
    modal.addEventListener("click", (e) => { if (e.target === modal && !o.must) close(); });
    $("sheets").append(modal);
    open = { o, modal, back: document.activeElement };
    document.body.classList.add("modal-open");
    box.focus({ preventScroll: true });
  }
  function close() {
    if (!open) return;
    const { modal, o, back } = open;
    open = null;
    modal.classList.add("leaving");
    setTimeout(() => modal.remove(), G.still ? 0 : 170);
    document.body.classList.remove("modal-open");
    if (back && back.isConnected) back.focus({ preventScroll: true });
    if (o.onclose) o.onclose();
    nextInLine();
  }
  function nextInLine() { if (!open && queue.length) queue.shift()(); refreshTip(); }
  function later(fn) { queue.push(fn); nextInLine(); }
  function closeAll() { queue = []; while (open) { open.o.onclose = null; close(); } }

  // ---------------------------------------------------------------- start of a level

  function storySheet() {
    const s = G.state, l = L.levelOf(s), cards = el("div", "cards2");
    G.act.story();
    l.boosts.forEach((b) => {
      const c = el("button", "pickcard", X.icon(b.i), make("strong", "", b.title), make("small", "", b.flavor), make("span", "good", L.boostText(s, b)));
      c.type = "button"; c.style.setProperty("--c", "#35a037");
      c.addEventListener("click", () => { if (G.act.boost(b.id)) { G.sfx("buy"); const p = middle(c); Fx.burst(p.x, p.y, "star", 26); close(); } });
      cards.append(c);
    });
    const gift = G.welcomeGift;
    G.welcomeGift = false;
    sheet({ title: l.name, theme: "teal", must: true, body: [el("div", "storypic hero", make("i", "rays"), X.icon(l.icon)), make("p", "lead", l.story), gift ? make("p", "lead", "Welcome back! The shop works in a new way now, so the story starts again, with $40 extra in your pocket.") : null, make("h3", "cap", "Choose a gift. You keep it on the whole journey:"), el("div", "scroll", cards)] });
  }

  // ---------------------------------------------------------------- the cat is the model

  // A little stage for the cat. Its canvas is 120 x 75 pixels, enlarged by the browser.
  function film(c, draw) {
    const k = X.kit(0, 0, c.getContext("2d")), t0 = performance.now();
    const loop = (now) => { if (!c.isConnected) return; k.c.clearRect(0, 0, c.width, c.height); draw(k, (now - t0) / 1000); setTimeout(() => requestAnimationFrame(loop), G.still ? 500 : 50); };
    requestAnimationFrame(loop);
  }
  function studio(outfit, pose) {
    const c = make("canvas"); c.width = 120; c.height = 75;
    film(c, (k, t) => {
      k.fade(0, 0, 120, 58, "#ff8fb0", "#ffc4d2", "#ffdba5").r(0, 58, 120, 17, "#e6336a").r(0, 58, 120, 1, "#800c53").r(0, 60, 120, 1, "#ff8fb0");
      [14, 106].forEach((x) => { k.trap(12, 64, x - 3, x + 3, 60 - 26, 60 + 26, "#ffffff", 0.14).r(x, 12, 1, 50, "#000000").r(x - 4, 60, 9, 2, "#000000").box(x - 7, 5, 15, 9, "#37446e", "#8babbf").r(x - 5, 12, 11, 3, "#fff4b0"); });
      k.oval(60, 65, 27, 6, "#000000").oval(60, 64, 26, 5, "#ffda45").oval(60, 63, 24, 4, "#fff4b0");
      X.cat(k, t, pose ? "pose" : "idle", outfit, 60 * X.U, 64 * X.U, false);
      if (pose && t % 0.9 < 0.12) k.see(0.8, () => k.r(0, 0, 120, 75, "#ffffff"));
    });
    return el("div", "studio", c);
  }
  const stockLine = (c) => G.state.racks[c].stock + " on the rack";
  function choices(cats, each, fn) {
    const cards = el("div", "cards3");
    cats.forEach((c) => {
      const b = el("button", "pickcard", art(c + L.tier(G.state, c)), make("strong", "", L.CATS[c].name), ...each(c));
      b.type = "button"; b.style.setProperty("--c", G.state.racks[c].stock ? "#9b63ea" : "#c98a8a");
      b.addEventListener("click", () => fn(c, b, cards));
      cards.append(b);
    });
    return cards;
  }
  function photoSheet() {
    const s = G.state;
    if (s.gift || G.moving) return;
    if (s.photoIn > 0) { G.sfx("pop"); const q = G.crew.screen(G.crew.cat); Fx.burst(q.x, q.y, "love", 8); return Fx.toast("The cat is resting. Next photo in " + L.fmtWait(s.photoIn * 1000)); }
    G.sfx("pop");
    const slot = el("div", "", studio(s.outfit));
    const cards = choices(L.openCats(s), (c) => [make("small", "", stockLine(c)), make("span", "good", s.racks[c].stock >= 4 ? "Good pick" : "Fill it first!")], (c, b, all) => {
      if (all.dataset.done) return;
      all.dataset.done = 1; b.classList.add("on");
      slot.replaceChildren(studio(c + L.tier(s, c), true));
      if (G.act.photo(c)) { const p = middle(slot); Fx.burst(p.x, p.y, "love", 30); }
      setTimeout(close, 1400);
    });
    sheet({ title: "Cat photo", theme: "violet", cls: "big", body: [slot, make("p", "lead", "What should the cat wear? For half a minute more people come in, and most of them want exactly that."), el("div", "scroll", cards)] });
  }

  // ---------------------------------------------------------------- influencers and fashion shows

  function starSheet() {
    const star = G.crew.star, s = G.state;
    if (!star || star.state === "film" || star.state === "out" || G.moving) return;
    G.sfx("pop");
    const have = L.inStock(s);
    if (!have.length) return Fx.toast("You have nothing on the racks to give");
    const cards = choices(have, (c) => [make("small", "", stockLine(c)), make("span", "good", "Give one")], (c) => { close(); G.crew.film(c); });
    sheet({ title: L.INFLUENCERS[star.i], theme: "pink", cls: "big", body: [make("p", "lead", "“Hi! Give me one thing and I will post it.” A crowd will come in asking for it, so choose something you have plenty of."), el("div", "scroll", cards)] });
  }
  function showSheet() {
    const s = G.state;
    if (s.gift || G.moving) return;
    if (s.showIn > 0) { G.sfx("deny"); return Fx.toast("Next fashion show in " + L.fmtWait(s.showIn * 1000)); }
    if (L.inStock(s).length < 3) { G.sfx("deny"); return Fx.toast("You need three different things on the racks"); }
    G.sfx("pop");
    const chosen = [], theme = L.themeOf(s), go = btn("green wide-btn", "Choose 3 looks", () => {
      const ids = chosen.map((c) => c + L.tier(s, c)), r = chosen.length === 3 && G.act.show(chosen);
      if (r) { close(); later(() => resultSheet(r, ids)); }
    });
    go.classList.add("off");
    const cards = choices(L.inStock(s), (c) => [L.CATS[c].style === theme.style ? make("em", "", "Fits the theme") : make("small", "", L.CATS[c].style), make("span", "good", "Design " + (L.tier(s, c) + 1) + " of 4")], (c, b) => {
      const i = chosen.indexOf(c);
      if (i >= 0) chosen.splice(i, 1); else if (chosen.length < 3) chosen.push(c); else return G.sfx("deny");
      G.sfx("click");
      b.classList.toggle("on", chosen.includes(c));
      go.classList.toggle("off", chosen.length < 3);
      put(go, chosen.length < 3 ? "Choose " + (3 - chosen.length) + " more" : "Start the show!");
    });
    sheet({ title: "Fashion show", theme: "violet", cls: "big", body: [make("p", "lead", "Tonight's theme: " + theme.name + ". Send three pieces down the runway. Judges like a matching style and your newest designs. The pieces are sold to the front row."), el("div", "scroll", cards), go] });
  }
  function gain(icon, big, small) { return el("span", "gain", typeof icon === "string" && icon.startsWith("i-") ? SVG(icon) : X.icon(icon), make("b", "", big), make("small", "", small)); }
  function resultSheet(r, ids) {
    const c = make("canvas"), say = r.score >= 9 ? "A standing ovation! Even the cat is crying." : r.score >= 7 ? "The front row is on its feet!" : r.score >= 5 ? "Lovely show. People are talking." : "Polite clapping. One judge fell asleep.";
    c.width = 120; c.height = 75;
    film(c, (k, t) => {
      k.fade(0, 0, 120, 40, "#1b1638", "#663b93", "#e6336a").r(0, 40, 120, 35, "#1b1638").trap(40, 75, 44, 76, 14, 106, "#f0e0ff").trap(40, 75, 43, 44, 12, 14, "#ff8fb0").trap(40, 75, 76, 77, 106, 108, "#ff8fb0");
      for (let i = 0; i < 12; i++) { const x = i * 11; if (x > 34 && x < 82) continue; k.oval(x, 42, 4, 4, "#0c0818").r(x - 5, 46, 11, 12, "#0c0818"); if ((Math.floor(t * 8) + i * 5) % 17 === 0) k.r(x, 41, 5, 3, "#ffffff"); }
      [["#ff8fb0", 20], ["#5becf1", 60], ["#ffda45", 100]].forEach(([c, x], i) => k.see(0.22, () => k.trap(0, 70, x - 2, x + 2, x + Math.sin(t + i) * 20 - 14, x + Math.sin(t + i) * 20 + 14, c)));
      ids.forEach((id, i) => { const q = Math.max(0, Math.min(1, t * 0.5 - i * 0.25)), x = 60 + (i - 1) * 31 * q, y = 46 + q * 24; if (t * 0.5 < i * 0.25) return; X.person(k, 4 + i * 11, x * X.U, y * X.U, q < 1 ? (t * 1.2) % 1 : null, false, t); k.put(X.sprite(id + "@20"), x + 3, y - 26); });
    });
    G.sfx("level"); Fx.confetti();
    sheet({ title: "Score " + r.score + "/10", theme: "gold", cls: "cele", body: [el("div", "studio runway", c), make("p", "lead", say), el("div", "gains", gain("i-coin", L.fmt(r.cash), "from the front row"), gain("i-heart", "Crowd", "wants " + L.CATS[r.best].name.toLowerCase())), btn("green lg", "Bravo!", () => { G.sfx("click"); close(); })] });
  }

  // ---------------------------------------------------------------- goals, journey, settings

  function goalSheet() {
    const s = G.state;
    if (s.gift || G.moving) return;
    G.sfx("pop"); G.act.tip(6);
    const list = el("div", "goals"), last = s.level === L.MAX_LEVEL, go = btn("gold wide-btn", last ? "Start the world tour!" : "Pay " + money(L.rent(s)) + " and move", () => { if (L.canMove(s)) { close(); G.act.move(); } else { G.sfx("deny"); Fx.toast("Finish all three goals first"); } });
    const fill = () => {
      const all = L.goals(s);
      list.replaceChildren(...all.map((g) => el("div", "goalrow" + (g.done ? " ok" : ""), make("span", "mark", g.done ? "✓" : ""), make("span", "", g.text), make("b", "", g.cash ? money(g.have) + " of " + money(g.need) : Math.floor(g.have) + "/" + g.need), steps("", g.p))));
      go.classList.toggle("off", !all.every((g) => g.done));
    };
    fill();
    const timer = setInterval(fill, 500), next = last ? null : L.LEVELS[s.level];
    sheet({ title: last ? "One last dream" : "Next: " + next.name, theme: "gold", onclose: () => clearInterval(timer), body: [make("p", "lead", last ? "Take LIUU JOO around the world: the climb starts again in richer cities, with your team and every design you drew." : "Your team, designs and gifts move with you. Unsold clothes are sold off at cost, and the racks stay behind."), list, go] });
  }
  function movedSheet(r) {
    const to = L.levelOf(G.state), from = L.LEVELS[r.from - 1];
    G.sfx("level"); Fx.confetti(); setTimeout(Fx.confetti, 800);
    const hero = el("div", "hero big", make("i", "rays"), SVG("i-star"), SVG(r.ending ? "i-trophy" : "i-star"), SVG("i-star"));
    [...hero.querySelectorAll(".ico")].forEach((x, i) => x.classList.add("s" + (i + 1)));
    sheet({ title: r.ending ? "You made it!" : "Moving day!", theme: "gold", cls: "cele", must: true, onclose: () => G.act.arrive(), body: [hero,
      make("p", "lead", r.ending ? "From a cardboard corner to the House of LIUU JOO. Now the whole world wants to see it." : `Goodbye, ${from.name.toLowerCase()}. Hello, ${to.name}!`),
      el("div", "gains", gain("key", money(r.paid), "paid for the place"), r.sold > 0 ? gain("package", "+" + money(r.sold), "old stock sold off") : null, gain("i-coin", money(r.left), "cash in hand")), btn("green lg", r.ending ? "Start the tour" : "Move in", () => { G.sfx("click"); close(); })] });
  }
  function journeySheet() {
    const s = G.state, map = el("div", "map scroll");
    L.LEVELS.forEach((l) => { const past = l.id < s.level, now = l.id === s.level, seen = past || now || l.id === s.level + 1; map.append(el("div", "card stop " + (past ? "past" : now ? "now" : "next"), make("b", "", past ? "✓" : String(l.id)), X.icon(seen ? l.icon : "locked"), make("span", "", seen ? l.name : "???"), make("small", "", now ? "You are here" : ""))); });
    sheet({ title: s.tour ? "World tour " + (s.tour + 1) : "Your journey", theme: "teal", body: [map] });
    const here = map.querySelector(".now"); if (here) map.scrollTop = here.offsetTop - 140;
  }
  function popSheet() {
    const s = G.state;
    G.sfx("pop");
    const line = (i, t) => { const r = el("div", "goalrow", X.icon(i), make("span", "", t)); Object.assign(r.firstChild.style, { width: "30px", height: "30px" }); return r; };
    sheet({ title: "Popularity", theme: "pink", body: [make("p", "lead", `You are ${Math.round(s.pop)}% popular, so about ${Math.round(L.visitors(s))} people walk in every minute.`),
      make("h3", "cap", "It goes up when"), el("div", "goals", line("red-heart", "customers pay and leave happy, most of all when served fast"), line("camera", "the cat poses for a photo"), line("movie-camera", "an influencer posts about you")),
      make("h3", "cap", "It goes down when"), el("div", "goals", line("package", "a rack is empty"), line("alarm-clock", "people wait too long at the till"))] });
  }
  function confirmNew() {
    return new Promise((ok) => {
      let yes = false;
      sheet({ title: "New Game", theme: "pink", onclose: () => ok(yes), body: [make("p", "lead", "Start over from the cardboard corner? This game will be lost."), btn("red wide-btn", "Start over", () => { yes = true; close(); }), btn("sky wide-btn", "Keep playing", () => close())] });
    });
  }
  function settingsSheet() {
    G.save();
    const slider = (key, icon, name, min, max) => { const i = make("input"), o = make("output"), show = () => { i.style.setProperty("--v", ((i.value - min) / (max - min)) * 100 + "%"); put(o, i.value); }; i.type = "range"; i.min = min; i.max = max; i.value = G.settings[key]; i.id = key + "Vol"; show(); i.addEventListener("input", () => { G.set({ [key]: +i.value }); show(); }); return el("label", "slider-row", SVG(icon), make("span", "", name), i, o); };
    const mute = btn("sky wide-btn", G.state.muted ? "Turn sound on" : "Mute all sound", () => { G.act.mute(); put(mute, G.state.muted ? "Turn sound on" : "Mute all sound"); });
    const text = make("textarea"); text.id = "saveStr"; text.rows = 2; text.spellcheck = false; text.setAttribute("aria-label", "Save string"); text.value = L.encode(G.state);
    const box = el("div", "card save-box", make("h3", "", "Back up your brand"), make("p", "", "The game saves itself in this browser. Copy the text to move it to another phone or computer."), text, el("div", "two",
      btn("green sm", "Copy save", () => { G.sfx("click"); text.value = L.encode(G.state); text.select(); if (navigator.clipboard) navigator.clipboard.writeText(text.value).catch(() => {}); Fx.toast("Save copied"); }),
      btn("violet sm", "Load save", async () => { const ok = await G.act.load(text.value); G.sfx(ok ? "buy" : "deny"); if (ok) close(); Fx.toast(ok ? "Save loaded" : "That save text did not work"); })));
    sheet({ title: "Settings", theme: "violet", body: [el("div", "scroll", slider("music", "i-music", "Music", 0, 100), slider("sfx", "i-sound", "SFX", 0, 100), slider("bright", "i-sun", "Bright", 70, 125), mute, box,
      btn("pink wide-btn", "New Game", () => { close(); setTimeout(async () => { if (await confirmNew()) { closeAll(); await G.act.newGame(); } }, 200); }))] });
  }
  function awaySheet() {
    const s = G.state, cap = L.offlineCap(s), min = Math.max(1, Math.round(Math.min(s.awaySec, cap) / 60)), big = make("b"), c = el("p", "big-cash", SVG("i-coin"), big);
    Fx.countUp(big, s.away, money);
    sheet({ title: "Welcome back", theme: "teal", cls: "cele", must: true, body: [studio(s.outfit), c, make("p", "lead", "Your cashier kept the shop open for " + (min < 60 ? min + " min" : Math.floor(min / 60) + " h " + (min % 60) + " min") + " while you were away."), btn("green lg", "Collect", () => { const p = middle(c); G.act.collect(); G.sfx("sale"); close(); Fx.coins(p, null, 14); })] });
  }

  // ---------------------------------------------------------------- shop panel

  const deny = (why) => { G.sfx("deny"); Fx.toast(why); };
  const need = (cost) => "You need " + money(cost) + " for that";
  // A small button with what it does and what it costs.
  function deal(cls, label, fn) { const b = make("button", "btn sm deal " + cls); b.label = make("small", "", label); b.cost = make("span"); b.append(b.label, b.cost); b.addEventListener("click", fn); return b; }
  function paintDeal(b, label, cost, ok, done) { put(b.label, label); put(b.cost, done ? "Done" : money(cost)); b.classList.toggle("off", done || !ok); }
  function build() {
    const s = G.state, list = $("list");
    $("tabs").querySelectorAll(".tab").forEach((t) => { const on = t.dataset.tab === tab; t.classList.toggle("on", on); t.setAttribute("aria-selected", String(on)); });
    $("modes").replaceChildren(make("span", "", { store: "", team: "Hired once. Your team moves with you to every place.", looks: "A design you draw is yours forever, in every place that sells it." }[tab]));
    if (tab === "store") list.replaceChildren(...L.levelOf(s).cats.map((c) => {
      const r = el("div", "card rack"), box = el("span", "box"), nm = el("div", "nm"), bar = steps("", 0);
      r.cat = c; r.box = box; r.nm = nm; r.bar = bar; r.tier = make("span"); r.price = make("b", "price");
      nm.append(r.tier, r.price);
      r.fill = deal("green", "", () => { if (!G.act.restock(c)) deny(s.racks[c].stock >= L.capacity(G.state, c) ? "This rack is full" : need(L.unitCost(G.state, c))); });
      r.draw = deal("pink", "", () => { if (L.tier(G.state, c) >= 3) return deny("You drew every design here"); if (!G.act.design(c)) deny(need(L.designCost(G.state, c))); });
      r.size = deal("sky", "", () => { if (G.state.racks[c].size >= 3) return deny("This rack can't get bigger"); if (!G.act.shelf(c)) deny(need(L.shelfCost(G.state, c))); });
      r.open = deal("gold", "", () => { if (!G.act.open(c)) deny(L.nextRack(G.state) === c ? need(L.openCost(G.state, c)) : "Open the rack above first"); });
      r.acts = el("div", "deals", r.fill, r.draw, r.size);
      r.append(box, nm, bar, r.acts, r.open);
      return r;
    }));
    else if (tab === "team") list.replaceChildren(...L.STAFF.map((w) => {
      const b = deal("green", "", () => { if (!L.staffOpen(G.state, w.id)) return deny("Wants to work in a nicer place. Come back in level " + w.from); if (L.staff(G.state, w.id) >= L.CONFIG.staffMax) return deny("Fully trained"); if (!G.act.hire(w.id)) deny(need(L.staffCost(G.state, w.id))); });
      const r = el("div", "card row", el("span", "box", X.icon(w.i)), el("div", "nm", make("span", "", w.name)), b, make("div", "sub"));
      r.staff = w; r.btn = b; r.sub = r.lastChild; r.chip = make("span", "chip lv"); r.children[1].append(r.chip);
      return r;
    }));
    else {
      const here = L.levelOf(s).cats, order = Object.keys(L.CATS).sort((a, b) => here.includes(b) - here.includes(a));
      list.replaceChildren(...order.map((c) => el("div", "book", el("h3", "", make("span", "", L.CATS[c].name), here.includes(c) ? make("span", "chip lv", "Sold here") : null), el("div", "looks", ...[0, 1, 2, 3].map((k) => { const own = k <= L.tier(s, c), e = el("div", "look" + (own ? "" : " none"), art(c + k), make("span", "", own ? L.DESIGN[c + k].name : "???"), make("b", "", "×" + L.CONFIG.tier[k])); e.style.setProperty("--c", ["#7aa35a", "#3f93dd", "#9b63ea", "#f0a020"][k]); return e; })))));
    }
  }
  const keyOf = () => [tab, G.state.level, G.state.tour, tab === "looks" ? JSON.stringify(G.state.designs) : ""].join("|");
  function paintPanel() {
    const s = G.state, key = keyOf();
    if (key !== listKey) { listKey = key; build(); $("list").scrollTop = 0; }
    if (tab === "store") put($("modes").firstChild, s.buzz > 0 && s.spot ? "Everyone is asking for " + L.CATS[s.spot].name.toLowerCase() + " (" + L.fmtWait(s.buzz * 1000) + ")" : "Customers take clothes from the racks. Keep them filled.");
    for (const r of $("list").children) {
      if (r.cat) {
        const c = r.cat, k = s.racks[c], t = L.tier(s, c), cap = L.capacity(s, c), d = L.restockDeal(s, c), shut = !k.open;
        if (r.look !== c + t) { r.look = c + t; r.box.replaceChildren(art(c + t)); }
        r.classList.toggle("shut", shut); r.classList.toggle("empty", !shut && !k.stock);
        put(r.tier, shut ? L.CATS[c].name : L.DESIGN[c + t].name); put(r.price, "sells for " + money(L.price(s, c)));
        r.bar.hidden = r.acts.hidden = shut; r.open.hidden = !shut;
        r.bar.style.setProperty("--p", k.stock / cap); put(r.bar.lastChild, k.stock ? k.stock + " of " + cap + " on the rack" : "Empty! Customers leave");
        if (shut) { paintDeal(r.open, "Open this rack", L.openCost(s, c), c === L.nextRack(s) && s.money >= L.openCost(s, c)); continue; }
        paintDeal(r.fill, d.room ? "Order " + (d.n || 1) : "Full", d.n ? d.cost : Math.ceil(L.unitCost(s, c)), d.n > 0, !d.room); if (!d.room) put(r.fill.cost, "✓");
        paintDeal(r.draw, t < 3 ? "Sell for " + money(L.priceAt(s, c, t + 1)) : "Best design", t < 3 ? L.designCost(s, c) : 0, t < 3 && s.money >= L.designCost(s, c), t >= 3);
        paintDeal(r.size, k.size < 3 ? "Hold " + L.CONFIG.shelf[k.size + 1] : "Biggest", k.size < 3 ? L.shelfCost(s, c) : 0, k.size < 3 && s.money >= L.shelfCost(s, c), k.size >= 3);
      } else if (r.staff) {
        const w = r.staff, n = L.staff(s, w.id), on = L.staffOpen(s, w.id), full = n >= L.CONFIG.staffMax;
        r.classList.toggle("shut", !on); put(r.sub, n && !full ? "Next: " + w.up.charAt(0).toLowerCase() + w.up.slice(1) : w.desc); put(r.chip, !on ? "Level " + w.from : n ? "Skill " + n : "Not hired");
        paintDeal(r.btn, n ? "Train" : "Hire", L.staffCost(s, w.id), on && s.money >= L.staffCost(s, w.id), full);
      }
    }
    const team = L.STAFF.some((w) => L.staffOpen(s, w.id) && !L.staff(s, w.id) && s.money >= L.staffCost(s, w.id));
    $("tabs").querySelectorAll(".tab").forEach((t) => { t.lastChild.hidden = t.dataset.tab !== "team" || !team; });
  }

  // ---------------------------------------------------------------- tags over the racks: how many pieces are left

  function layout(v) {
    tags = {};
    $("tags").replaceChildren(...L.levelOf(G.state).cats.map((c) => {
      const b = make("button", "tag"), text = make("span");
      b.append(X.icon(L.CATS[c].i), text);
      b.addEventListener("click", () => tapRack(c));
      tags[c] = { b, text, s: v.store[c] };
      return b;
    }));
    paintTags();
    // Keep every tag inside the scene and clear of the others, now that the widths are known.
    const done = [];
    Object.values(tags).sort((a, b) => a.s.by - b.s.by).forEach((q) => {
      const w = q.b.offsetWidth + 16, h = q.b.offsetHeight;
      let x = Math.max(4, Math.min(v.w - w - 2, q.s.bx * v.k - w / 2)), y = Math.max(40, Math.min(v.h - h - 5, q.s.by * v.k - h / 2));
      for (let i = 0; i < 8; i++) { const hit = done.find((d) => x < d.x + d.w + 3 && x + w + 3 > d.x && y < d.y + h + 9 && y + h + 9 > d.y); if (!hit) break; y = hit.y - h - 10; }
      done.push({ x, y, w });
      q.b.style.transform = `translate(${x}px,${y}px)`;
    });
  }
  function paintTags() {
    const s = G.state;
    Object.entries(tags).forEach(([c, q]) => {
      const r = s.racks[c];
      if (!r) return;
      const next = L.nextRack(s) === c, cost = r.open ? 0 : L.openCost(s, c), low = r.open && r.stock <= L.capacity(s, c) * 0.34;
      q.b.classList.toggle("can", !r.open && next && s.money >= cost && !s.gift); q.b.classList.toggle("shut", !r.open);
      q.b.classList.toggle("low", low && r.stock > 0); q.b.classList.toggle("none", r.open && !r.stock); q.b.classList.toggle("hot", r.open && s.buzz > 0 && s.spot === c);
      put(q.text, r.open ? (r.stock ? r.stock + "/" + L.capacity(s, c) : "Empty!") : next ? "Open " + money(cost) : "Closed");
      q.b.setAttribute("aria-label", r.open ? L.CATS[c].name + ", " + r.stock + " left. Order more" : L.CATS[c].name + ", closed");
    });
  }
  function tapRack(c) {
    const s = G.state, r = s.racks[c];
    if (!r.open) { if (!G.act.open(c)) deny(L.nextRack(s) === c ? need(L.openCost(s, c)) + ": " + L.CATS[c].name.toLowerCase() : "Open the other racks first"); return; }
    if (!G.act.restock(c)) deny(r.stock >= L.capacity(s, c) ? "This rack is full" : need(L.unitCost(s, c)));
  }

  // ---------------------------------------------------------------- top bar, buttons, tips

  function paintBuffs() {
    const s = G.state, box = $("buffs"), on = s.buzz > 0 && s.spot;
    if (!on) { if (box.dataset.key) { box.dataset.key = ""; box.replaceChildren(); } return; }
    if (box.dataset.key !== s.spot) { box.dataset.key = s.spot; const b = el("div", "buff", X.icon(L.CATS[s.spot].i), make("span")); b.style.setProperty("--c", "#ee2f5b"); box.replaceChildren(b); }
    put(box.firstChild.lastChild, "Everybody wants " + L.CATS[s.spot].name.toLowerCase() + " " + L.fmtWait(s.buzz * 1000));
  }
  function refreshTip() {
    const s = G.state, box = $("tip"), first = s.racks[L.levelOf(s).cats[0]];
    document.querySelectorAll(".point").forEach((e) => e.classList.remove("point"));
    let n = !open && !G.moving && !s.gift && s.level < 3 && s.tour === 0 ? s.tip : -1;
    // A tip waits for the moment it is about.
    if (n === 0 && !L.queue(s).length) n = -1;
    if (n === 1 && first.stock <= 3) { s.tip = n = 2; }
    if (n === 2 && first.stock > 3) n = -1;
    if (n === 4 && s.photoIn > 0) n = -1;
    const tip = TIPS[n];
    box.hidden = !tip;
    if (!tip) { lastTip = -1; return; }
    const at = tip[1] === "row2" ? ($("list").children[1] || {}).open : tip[1] && $(tip[1]);
    if (at) at.classList.add("point");
    if (lastTip !== n) { lastTip = n; put($("tipText"), tip[0]); const c = $("tipCat"), k = X.kit(0, 0, c.getContext("2d")); k.c.clearRect(0, 0, 40, 34); X.cat(k, 0, "idle", s.outfit, 18 * X.U, 33 * X.U, false); }
  }
  function refresh() {
    const s = G.state;
    document.body.dataset.level = s.level;
    put($("stageNum"), String(s.level));
    put($("stageName"), L.levelOf(s).name);
    paintSlow();
  }
  function paintSlow() {
    const s = G.state, goals = L.goals(s), done = goals.filter((g) => g.done).length, can = L.canMove(s), next = goals.find((g) => !g.done), line = L.queue(s).length, rate = L.perMinute(s);
    put($("incomeVal"), (rate > 0 ? "+" : "") + money(Math.max(0, rate)) + " a minute");
    $("popBar").style.setProperty("--p", (s.pop / 100).toFixed(3)); put($("popVal"), Math.round(L.visitors(s)) + "/min");
    const p = can ? 1 : goals.reduce((n, g) => n + g.p, 0) / goals.length;
    $("goalBtn").classList.toggle("done", can); $("goalBar").style.setProperty("--p", p.toFixed(3));
    put($("goalText"), s.gift ? "Choose a gift" : can ? "Ready to move!" : next.cash ? "Save " + money(next.need) + " to move" : next.text + " " + Math.floor(next.have) + "/" + next.need);
    put($("moveNote"), can ? "Move!" : done + " of 3"); $("moveBtn").classList.toggle("ready", can);
    const hired = L.staff(s, "cashier");
    put($("serveNote"), line ? line + " at the till" : "No one yet"); $("serveBtn").classList.toggle("off", !line); $("serveBtn").classList.toggle("ready", line > 0 && !hired);
    const open = L.openCats(s), low = open.some((c) => s.racks[c].stock <= L.capacity(s, c) * 0.34), full = open.reduce((n, c) => n + L.restockDeal(s, c).full, 0), fits = open.some((c) => L.restockDeal(s, c).n > 0);
    put($("fillNote"), full ? money(full) : "All full"); $("fillBtn").classList.toggle("off", !fits); $("fillBtn").classList.toggle("ready", low && fits && !L.staff(s, "stocker"));
    put($("photoNote"), s.photoIn > 0 ? L.fmtWait(s.photoIn * 1000) : "Ready!"); $("photoBtn").classList.toggle("ready", s.photoIn <= 0 && !s.gift); $("photoBtn").classList.toggle("off", s.photoIn > 0);
    $("showBtn").hidden = s.level < L.CONFIG.showLevel; $("dock").classList.toggle("five", s.level >= L.CONFIG.showLevel);
    put($("showNote"), s.showIn > 0 ? L.fmtWait(s.showIn * 1000) : "Ready!"); $("showBtn").classList.toggle("ready", L.showReady(s) && !s.gift); $("showBtn").classList.toggle("off", s.showIn > 0);
    paintPanel(); paintTags(); paintBuffs(); refreshTip();
  }
  function frame(dt) {
    const target = G.state.money;
    cash = cash == null || G.still || Math.abs(target - cash) < 0.6 ? target : cash + (target - cash) * Math.min(1, dt * 10);
    const text = money(cash), m = $("moneyVal");
    if (m.dataset.t !== text) { m.dataset.t = text; m.replaceChildren(...[...text].map((ch) => (/\d/.test(ch) ? make("i", "num", ch) : ch))); }
    slow += dt;
    if (slow > 0.2) { slow = 0; paintSlow(); }
  }

  // ---------------------------------------------------------------- wiring

  function serveTap() { if (!G.act.serve()) { if (!G.state.gift && !G.moving) deny("Nobody is at the till yet"); } }
  function init(g) {
    G = g; L = g.L;
    const click = (id, fn) => $(id).addEventListener("click", fn);
    TABS.forEach(([id, name, pic]) => { const t = el("button", "tab", X.icon(pic), make("span", "", name), make("i", "dot")); t.type = "button"; t.dataset.tab = id; t.setAttribute("role", "tab"); t.addEventListener("click", () => { G.sfx("click"); setTab(id); }); $("tabs").append(t); });
    click("serveBtn", serveTap); click("fillBtn", () => { if (!G.act.restockAll()) deny(L.openCats(G.state).every((c) => !L.restockDeal(G.state, c).room) ? "All racks are full" : "Not enough cash for a new box"); });
    click("photoBtn", photoSheet); click("showBtn", showSheet); click("moveBtn", goalSheet); click("goalBtn", goalSheet);
    click("brandBtn", () => { G.sfx("pop"); journeySheet(); }); click("settingsBtn", () => { G.sfx("pop"); settingsSheet(); }); click("popBtn", popSheet);
    click("catHit", photoSheet); click("infHit", starSheet); click("tipX", () => { G.act.tip(G.state.tip + 1); lastTip = -1; refreshTip(); });
    click("grip", () => { const flat = $("app").classList.toggle("flat"); $("grip").setAttribute("aria-expanded", String(!flat)); });
    addEventListener("keydown", (e) => {
      if (e.key === "Escape" && open && !open.o.must) return close();
      if (open || e.target.closest("button, input, textarea") || e.repeat) return;
      if (e.key === " ") { e.preventDefault(); serveTap(); }
      const n = Number(e.key), cats = L.levelOf(G.state).cats; if (n >= 1 && n <= cats.length) tapRack(cats[n - 1]);
    });
    listen();
  }
  function setTab(id) { tab = id; $("app").classList.remove("flat"); listKey = ""; paintPanel(); }
  const spot = (c) => { const q = tags[c]; return q ? middle(q.b) : { x: innerWidth / 2, y: innerHeight / 2 }; };
  let hinted = 0;
  function listen() {
    G.on("enter", () => { if (G.state.away >= 1) later(awaySheet); });
    G.on("level", () => { listKey = ""; cash = G.state.money; refresh(); if (G.state.gift) later(storySheet); });
    G.on("away", () => { if (G.state.away >= 1 && (!open || open.o.title !== "Welcome back")) later(awaySheet); });
    G.on("moved", (r) => later(() => movedSheet(r)));
    G.on("boost", () => { cash = null; });
    G.on("till", serveTap);
    G.on("sale", ({ q, cash: got, fast, byHand }) => {
      const m = G.crew.at(q), p = G.crew.screen(m, 112);
      Fx.float("+" + money(got), p.x, p.y, fast ? "star" : "");
      if (byHand) { G.sfx("sale"); Fx.coins(G.crew.screen(G.crew.till, 40), null, q.vip ? 14 : 4); if (fast) Fx.float("Fast! Tip", p.x, p.y - 26, "income"); G.act.tip(1); }
      if (q.vip) { G.sfx("full"); Fx.burst(p.x, p.y, "star", 26); Fx.toast("A big spender bought " + q.got + " things!"); }
    });
    G.on("left", ({ q, why }) => {
      const now = performance.now();
      if (why === "closed") { G.act.tip(3); if (now - hinted > 14000) { hinted = now; Fx.toast("Someone wanted " + L.CATS[q.want].one + ". You don't sell that yet"); } }
      else if (now - hinted > 6000) { hinted = now; Fx.toast(why === "empty" ? "No " + L.CATS[q.want].name.toLowerCase() + " left! A customer walked out" : "The queue was too slow. A customer walked out"); }
    });
    G.on("restock", ({ cat, n }) => { const p = spot(cat); G.sfx("pop"); Fx.float("+" + n, p.x, p.y - 20, "income"); });
    G.on("order", ({ cat, n }) => { const p = spot(cat); Fx.float("+" + n, p.x, p.y - 20, "income"); });
    G.on("open", ({ cat }) => { const p = spot(cat); G.sfx("full"); Fx.burst(p.x, p.y, "confetti", 30); Fx.toast("You now sell " + L.CATS[cat].name.toLowerCase() + "!"); G.act.tip(4); });
    G.on("shelf", ({ cat }) => { const p = spot(cat); G.sfx("buy"); Fx.burst(p.x, p.y, "star", 14); });
    G.on("design", ({ cat }) => { const d = L.DESIGN[cat + L.tier(G.state, cat)], p = spot(cat); G.sfx("swap"); Fx.burst(p.x, p.y, "star", 24); Fx.toast("New design: " + d.name + ", sells for " + money(L.price(G.state, cat))); });
    G.on("hire", ({ id }) => { G.sfx("buy"); if (L.staff(G.state, id) === 1) Fx.toast(L.STAFF.find((w) => w.id === id).name + " joined your team"); });
    G.on("help", () => Fx.toast("A neighbour saw your empty rack and gave you three pieces"));
    G.on("photo", () => { G.sfx("camera"); G.act.tip(5); const f = make("i", "flash"); $("stage").append(f); setTimeout(() => f.remove(), 320); });
    G.on("star", ({ name }) => { G.sfx("ding"); Fx.toast(name + " walked in! Tap to give a gift"); });
    G.on("film", ({ cat, at }) => { G.sfx("viral"); const p = at ? G.crew.screen(at, 120) : spot(cat); Fx.burst(p.x, p.y, "love", 30); Fx.toast("Posted! A crowd is coming for " + L.CATS[cat].name.toLowerCase()); });
    G.on("thief", ({ cat }) => { G.sfx("swap"); Fx.toast("A mouse is after your " + L.CATS[cat].name.toLowerCase() + "! Tap it!"); });
    G.on("caught", ({ caught, n, cat, at }) => { if (!caught) { if (n) Fx.toast("The mouse took " + n + " from the " + L.CATS[cat].name.toLowerCase() + " rack"); return; } const p = G.crew.screen(at, 40); G.sfx("full"); Fx.burst(p.x, p.y, "star", 22); Fx.toast("Caught! Nothing stolen, and everyone saw it"); });
  }
  window.LIUUUi = { init, refresh, frame, layout, confirmNew, closeAll, busy: () => !!open };
})();
