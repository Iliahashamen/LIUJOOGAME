// Everything the player reads or presses: top bar, action buttons, shop panel, room tags, pop-ups and tips.
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const Fx = window.LIUUFx, People = window.LIUUPeople, { put, make, replay, middle } = Fx;
  const SVG = (id) => { const s = make("i"); s.innerHTML = '<svg class="ico"><use href="#' + id + '"/></svg>'; return s.firstChild; };
  const TABS = [["store", "Shop", "shopping-bags"], ["team", "Team", "busts-in-silhouette"], ["perks", "Perks", "glowing-star"], ["looks", "Looks", "dress"]];
  const MODES = [["1", "×1"], ["10", "×10"], ["next", "To ×2"], ["max", "Max"]];
  const TIPS = [
    ["Tap Serve! Every customer leaves some cash.", "serveBtn"],
    ["Nice! Now put that cash into more socks. Tap the green button.", "row"],
    ["Open your second department. More shelves, more money.", "row2"],
    ["A delivery is waiting. Pick one design for your lookbook, it helps you forever.", "pickBtn"],
    ["When I show a camera, tap me! I model, you get popular, and popular shops earn more.", "catHit"],
    ["These are your goals. Finish all four and we move somewhere better!", "moveBtn"],
  ];
  let G = null, L = null, tab = "store", listKey = "", cash = null, slow = 0, tags = {}, open = null, queue = [], lastTip = -1;
  const money = (n) => L.fmt(n);
  const el = (tag, cls, ...kids) => { const e = make(tag, cls); kids.forEach((k) => k != null && e.append(k)); return e; };
  const btn = (cls, text, fn) => { const b = make("button", "btn " + cls, text); b.addEventListener("click", fn); return b; };
  const art = (id) => { const i = make("img", "art"); i.alt = ""; i.draggable = false; i.src = People.thumb(id); return i; };
  const steps = (text, p) => { const s = el("div", "steps", make("i"), make("span", "", text)); s.style.setProperty("--p", p); return s; };

  // ---------------------------------------------------------------- pop-ups: one at a time, the rest wait in line

  function sheet(o) {
    const modal = make("div", "modal"), box = el("div", "sheet panel t-" + (o.theme || "pink") + " " + (o.cls || "")), head = el("h2", "ribbon", make("span", "", o.title));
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
      const c = el("button", "pickcard", People.icon(b.i), make("strong", "", b.title), make("small", "", b.flavor), make("span", "good", L.boostText(s, b)));
      c.type = "button"; c.style.setProperty("--c", "#35a037");
      c.addEventListener("click", () => { if (G.act.boost(b.id)) { G.sfx("buy"); const p = middle(c); Fx.burst(p.x, p.y, "star", 26); close(); } });
      cards.append(c);
    });
    const gift = G.welcomeGift;
    G.welcomeGift = false;
    sheet({ title: l.name, theme: "teal", must: true, body: [el("div", "storypic hero", make("i", "rays"), People.icon(l.icon)), make("p", "lead", l.story), gift ? make("p", "lead", `Welcome back! LIUU JOO is a brand new, much bigger story. Your old stars became ${s.stars} perk stars. Spend them under Perks.`) : null, make("h3", "cap", "Choose a gift. You keep it on the whole journey:"), el("div", "scroll", cards)] });
  }

  // ---------------------------------------------------------------- deliveries

  let rolled = null;
  function pickSheet() {
    const s = G.state;
    if (s.gift) return;
    if (s.picks < 1) { G.sfx("deny"); return Fx.toast("Next delivery in " + L.fmtWait(s.pickAt - Date.now())); }
    G.sfx("pop");
    if (!rolled || rolled.level !== s.level || rolled.tour !== s.tour) rolled = { level: s.level, tour: s.tour, ids: L.rollPicks(s) };
    const cards = el("div", "cards3");
    rolled.ids.forEach((id) => {
      const d = L.DESIGN[id], r = L.RARITY[d.r], have = s.designs[id] || 0, c = el("button", "pickcard" + (d.r === 3 ? " legend" : d.r === 2 ? " epic" : ""), art(id), make("strong", "", d.name), make("em", "", r.name), make("small", "", L.CATS[d.cat].name + (have ? " · level " + (have + 1) : " · new!")), make("span", "good", "+" + Math.round(r.bonus * 100) + "% " + L.CATS[d.cat].name.toLowerCase()));
      c.type = "button"; c.style.setProperty("--c", r.color);
      c.addEventListener("click", () => {
        if (!G.act.pick(id)) return;
        rolled = null;
        G.sfx(d.r > 1 ? "full" : "buy");
        const p = middle(c); Fx.burst(p.x, p.y, d.r > 1 ? "confetti" : "star", 20 + d.r * 14);
        close();
        if (G.state.picks > 0) setTimeout(() => { if (!open && !queue.length) pickSheet(); }, 260);
      });
      cards.append(c);
    });
    sheet({ title: "Delivery!", theme: "pink", cls: "big", body: [make("p", "lead", "Keep one design. It joins your lookbook and lifts its department forever."), el("div", "scroll", cards)] });
  }

  // ---------------------------------------------------------------- the cat is the model

  function catScene(c, outfit, pose) {
    const p = new window.LIUUArt.Pen(c.getContext("2d")), draw = (t) => {
      p.c.setTransform(4, 0, 0, 4, 0, 0); p.c.clearRect(0, 0, 120, 75);
      p.ground(60, 70, 30, 5, 0.3);
      if (G.settings.chars === "drawn") p.at(56, 70, 1.15, () => People.cat(p, t, "sit", outfit, { happy: pose }));
      else People.spriteCat(p, t, pose ? "pose" : "idle", outfit, 54, 70, false);
    };
    const t0 = performance.now(), loop = (now) => { if (!c.isConnected) return; draw((now - t0) / 1000); if (!G.still) setTimeout(() => requestAnimationFrame(loop), 60); };
    requestAnimationFrame(loop);
  }
  function studio(outfit, pose) { const c = make("canvas"); c.width = 480; c.height = 300; catScene(c, outfit, pose); return el("div", "studio", c); }
  function photoSheet() {
    const s = G.state, wait = s.catAt - Date.now();
    if (s.gift || G.moving) return;
    if (wait > 0) { G.sfx("pop"); const q = G.crew.screen(G.crew.cat); Fx.burst(q.x, q.y, "love", 8); return Fx.toast("The cat is resting. Next photo in " + L.fmtWait(wait)); }
    const looks = L.photoLooks(s), hot = L.trend(s);
    if (!looks.length) return G.act.photo(null);
    G.sfx("pop");
    const cards = el("div", "cards3"), slot = el("div", "", studio(s.outfit));
    looks.forEach((id) => {
      const d = L.DESIGN[id], on = d.cat === hot, c = el("button", "pickcard", art(id), make("strong", "", d.name), on ? make("em", "", "On trend!") : make("small", "", L.CATS[d.cat].name), make("span", "good", "×" + (1 + d.r * 0.25) * (on ? 2 : 1) + " pay"));
      c.type = "button"; c.style.setProperty("--c", on ? "#ee2f5b" : L.RARITY[d.r].color);
      c.addEventListener("click", () => {
        if (cards.dataset.done) return;
        cards.dataset.done = 1;
        c.classList.add("on");
        slot.replaceChildren(studio(id, true));
        const r = G.act.photo(id), p = middle(slot);
        if (r) { Fx.burst(p.x, p.y, r.hit ? "confetti" : "love", 30); Fx.float("+" + money(r.cash), p.x, p.y); if (r.hit) Fx.toast("Purrfect! Right on trend, double pay"); }
        setTimeout(close, 1500);
      });
      cards.append(c);
    });
    sheet({ title: "Photo time!", theme: "violet", cls: "big", body: [slot, make("p", "lead", "Dress the cat for the picture. Everybody wants " + L.CATS[hot].name.toLowerCase() + " right now!"), el("div", "scroll", cards)] });
  }

  // ---------------------------------------------------------------- influencers and fashion shows

  function starSheet() {
    const star = G.crew.star, s = G.state;
    if (!star || star.state === "film" || star.state === "out" || G.moving) return;
    G.sfx("pop");
    const cards = el("div", "cards3"), hot = L.trend(s), who = L.INFLUENCERS[star.i];
    L.levelOf(s).cats.filter((c) => s.depts[c] > 0).sort((a, b) => L.deptIncome(s, b) * L.hotMult(s, b) - L.deptIncome(s, a) * L.hotMult(s, a)).slice(0, 6).forEach((c) => {
      const b = el("button", "pickcard", People.icon(L.CATS[c].i), make("strong", "", L.CATS[c].name), c === hot ? make("em", "", "Trending") : null, make("span", "good", "×3 for this post"));
      b.type = "button"; b.style.setProperty("--c", c === hot ? "#ee2f5b" : "#9b63ea");
      b.addEventListener("click", () => { close(); G.crew.film(c); });
      cards.append(b);
    });
    sheet({ title: who, theme: "pink", cls: "big", body: [make("p", "lead", "wants to post about your shop! What should the camera show? All sales go up, and your choice earns three times as much."), el("div", "scroll", cards)] });
  }
  function showSheet() {
    const s = G.state, wait = s.showAt - Date.now();
    if (s.gift || G.moving) return;
    if (s.level < L.CONFIG.showLevel) { G.sfx("deny"); return Fx.toast("Fashion shows start at level " + L.CONFIG.showLevel); }
    if (L.designCount(s) < 3) { G.sfx("deny"); return Fx.toast("You need 3 designs in your lookbook"); }
    if (wait > 0) { G.sfx("deny"); return Fx.toast("Next fashion show in " + L.fmtWait(wait)); }
    G.sfx("pop");
    const chosen = [], hot = L.trend(s), cards = el("div", "cards3"), go = btn("green wide-btn", "Choose 3 designs", () => {
      const r = chosen.length === 3 && G.act.show(chosen);
      if (r) { close(); later(() => resultSheet(r, chosen)); }
    });
    go.classList.add("off");
    const own = L.DESIGNS.filter((d) => s.designs[d.id]).sort((a, b) => (b.cat === hot) - (a.cat === hot) || b.r - a.r || s.designs[b.id] - s.designs[a.id]).slice(0, 24);
    own.forEach((d) => {
      const c = el("button", "pickcard", art(d.id), make("strong", "", d.name), d.cat === hot ? make("em", "", "On trend!") : make("small", "", L.RARITY[d.r].name));
      c.type = "button"; c.style.setProperty("--c", L.RARITY[d.r].color); c.style.animation = "none";
      c.addEventListener("click", () => {
        const i = chosen.indexOf(d.id);
        if (i >= 0) chosen.splice(i, 1); else if (chosen.length < 3) chosen.push(d.id); else return G.sfx("deny");
        G.sfx("click");
        c.classList.toggle("on", chosen.includes(d.id));
        go.classList.toggle("off", chosen.length < 3);
        put(go, chosen.length < 3 ? "Choose " + (3 - chosen.length) + " more" : "Start the show! Judges: about " + L.showScore(s, chosen) + "/10");
      });
      cards.append(c);
    });
    sheet({ title: "Fashion show", theme: "violet", cls: "big", body: [make("p", "lead", "Send three looks down the runway. Judges love rare designs, three different departments, and the trend: " + L.CATS[hot].name.toLowerCase() + "."), el("div", "scroll", cards), go] });
  }
  function gain(icon, big, small) { return el("span", "gain", typeof icon === "string" && icon.startsWith("i-") ? SVG(icon) : People.icon(icon), make("b", "", big), make("small", "", small)); }
  function resultSheet(r, ids) {
    const c = make("canvas"), say = r.score >= 9 ? "A standing ovation! Even the cat is crying." : r.score >= 7 ? "The front row is on its feet!" : r.score >= 5 ? "Lovely show. People are talking." : "Polite clapping. One judge fell asleep.";
    c.width = 480; c.height = 300;
    const p = new window.LIUUArt.Pen(c.getContext("2d")), t0 = performance.now();
    const loop = (now) => {
      if (!c.isConnected) return;
      const t = (now - t0) / 1000;
      p.c.setTransform(3, 0, 0, 3, 0, 0); p.c.clearRect(0, 0, 160, 100);
      ids.forEach((id, i) => { const q = Math.max(0, Math.min(1, t * 0.55 - i * 0.25)), x = 80 + (i - 1) * 46 * q, k = People.look(31 + i * 7, i === 1); p.at(x, 66 + q * 30, 0.45 + q * 0.4, () => { People.person(p, k, q < 1 ? (t * 1.4) % 1 : null, { happy: true, cheer: q === 1 && Math.floor(t * 2 + i) % 3 === 0 }); p.at(0, -42, 1, () => People.art(p, L.DESIGN[id].art, 40)); }); });
      if (Math.random() < 0.12 && !G.still) p.glow(Math.random() * 160, 54, 40, "#ffffff", 0.9);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    G.sfx("level"); Fx.confetti();
    sheet({ title: "Score " + r.score + "/10", theme: "gold", cls: "cele", body: [el("div", "studio runway", c), make("p", "lead", say), el("div", "gains", gain("i-coin", money(r.cash), "ticket sales"), gain("i-heart", "+" + r.fans, "followers"), r.stars ? gain("i-star", "+" + r.stars, "stars") : null), btn("green lg", "Bravo!", () => { G.sfx("click"); close(); })] });
  }

  // ---------------------------------------------------------------- goals, journey, awards, settings

  function goalSheet() {
    const s = G.state;
    if (s.gift || G.moving) return;
    G.sfx("pop"); G.act.tip(6);
    const list = el("div", "goals"), last = s.level === L.MAX_LEVEL, go = btn("gold wide-btn", last ? "Start the world tour!" : "Move up!", () => { if (L.canMove(s)) { close(); G.act.move(); } else { G.sfx("deny"); Fx.toast("Finish all four goals first"); } });
    const fill = () => {
      const all = L.goals(s);
      list.replaceChildren(...all.map((g) => { const r = el("div", "goalrow" + (g.done ? " ok" : ""), make("span", "mark", g.done ? "✓" : ""), make("span", "", g.text), make("b", "", g.cash ? money(g.have) : Math.floor(g.have) + "/" + g.need), steps("", g.p)); return r; }));
      go.classList.toggle("off", !all.every((g) => g.done));
    };
    fill();
    const timer = setInterval(fill, 500), next = last ? null : L.LEVELS[s.level];
    sheet({ title: last ? "One last dream" : "Next: " + next.name, theme: "gold", onclose: () => clearInterval(timer), body: [make("p", "lead", last ? "Take LIUU JOO around the world: start a new climb that earns three times as much. Stars, perks and lookbook stay." : "Finish these goals to move. You keep your team, gifts, perks, stars and lookbook."), list, go] });
  }
  function movedSheet(r) {
    const to = L.levelOf(G.state), from = L.LEVELS[r.from - 1];
    G.sfx("level"); Fx.confetti(); setTimeout(Fx.confetti, 800);
    const hero = el("div", "hero big", make("i", "rays"), SVG("i-star"), SVG(r.ending ? "i-trophy" : "i-star"), SVG("i-star"));
    [...hero.querySelectorAll(".ico")].forEach((x, i) => x.classList.add("s" + (i + 1)));
    sheet({ title: r.ending ? "You made it!" : "Moving up!", theme: "gold", cls: "cele", must: true, onclose: () => G.act.arrive(), body: [hero,
      make("p", "lead", r.ending ? "From a cardboard corner to the House of LIUU JOO. Now the whole world wants to see it: a new tour begins, and everything earns three times as much." : `Goodbye, ${from.name.toLowerCase()}. Hello, ${to.name}!`),
      el("div", "gains", gain("i-star", "+" + r.stars, "stars for perks"), r.carry > 0 ? gain("i-coin", money(r.carry), "comes with you") : null), btn("green lg", r.ending ? "Start the tour" : "Move in", () => { G.sfx("click"); close(); })] });
  }
  function journeySheet() {
    const s = G.state, map = el("div", "map scroll");
    L.LEVELS.forEach((l) => { const past = l.id < s.level, now = l.id === s.level; map.append(el("div", "card stop " + (past ? "past" : now ? "now" : "next"), make("b", "", past ? "✓" : String(l.id)), People.icon(past || now || l.id === s.level + 1 ? l.icon : "locked"), make("span", "", past || now || l.id === s.level + 1 ? l.name : "???"), make("small", "", now ? "You are here" : ""))); });
    sheet({ title: s.tour ? "World tour " + (s.tour + 1) : "Your journey", theme: "teal", body: [map] });
    const here = map.querySelector(".now"); if (here) map.scrollTop = here.offsetTop - 140;
  }
  function awardSheet() {
    const s = G.state, body = el("div", "scroll");
    const fill = () => {
      const ready = L.dailyReady(s), n = ready ? (s.daily.n || 0) % 7 : ((s.daily.n || 1) - 1) % 7, days = el("div", "days");
      L.DAILY.forEach((d, i) => days.append(el("div", "day" + (i < n || (!ready && i === n) ? " got" : "") + (ready && i === n ? " now" : ""), People.icon(d.i), make("span", "", d.text))));
      const gift = btn((ready ? "green" : "off") + " wide-btn", ready ? "Collect today's gift" : "Come back tomorrow", () => { if (!s.gift && G.act.daily()) { const p = middle(gift); Fx.burst(p.x, p.y, "star", 26); G.sfx("full"); fill(); } });
      const rows = L.awardList(s).map((w) => {
        const b = btn("sm " + (w.ready ? "green" : "off"), null, () => { const p = middle(b); if (G.act.award(w.a.id)) { Fx.burst(p.x, p.y, "star", 20); G.sfx("coin"); fill(); } });
        b.append(w.done ? make("span", "", "Done") : el("span", "cost", SVG("i-star"), make("span", "", "+" + w.stars)));
        return el("div", "card row", el("span", "box", People.icon(w.a.i)), el("div", "nm", make("span", "", w.a.name)), b, el("div", "sub", make("span", "", w.text), steps(Math.floor(w.have) + "/" + w.need, w.have / w.need)));
      });
      body.replaceChildren(make("h3", "cap", "Daily gift"), days, gift, make("h3", "cap", "Awards"), el("div", "list-in", ...rows));
      body.lastChild.style.cssText = "display:grid;gap:12px";
    };
    fill();
    sheet({ title: "Awards", theme: "violet", body: [body] });
  }
  function popSheet() {
    const s = G.state;
    G.sfx("pop");
    sheet({ title: "Popularity", theme: "pink", body: [make("p", "lead", `Your shop is ${Math.round(s.pop)}% popular, so everything earns ×${L.popMult(s).toFixed(2)} and customers come faster. It slowly fades, so keep people talking:`),
      el("div", "goals", ...[["camera", "Cat photos, most of all in a trending look"], ["movie-camera", "Influencer posts"], ["mirror-ball", "Fashion shows"], ["key", "VIP customers, served fast"], ["rat", "Catching the sock thief"]].map(([i, t]) => { const r = el("div", "goalrow", People.icon(i), make("span", "", t)); Object.assign(r.firstChild.style, { width: "30px", height: "30px" }); return r; })),
      make("p", "lead", `${L.short(s.fans)} followers add +${Math.round((L.fansMult(s) - 1) * 100)}% income that never fades.`)] });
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
    const seg = el("div", "seg"), look = [["original", "Original"], ["drawn", "New"]].map(([k, t]) => { const b = make("button", "mode-btn" + (G.settings.chars === k ? " on" : ""), t); b.style.padding = "0 12px"; b.addEventListener("click", () => { G.sfx("click"); G.set({ chars: k }); [...seg.children].forEach((x) => x.classList.toggle("on", x === b)); lastTip = -1; refreshTip(); }); return b; });
    seg.append(...look);
    const text = make("textarea"); text.id = "saveStr"; text.rows = 2; text.spellcheck = false; text.setAttribute("aria-label", "Save string"); text.value = L.encode(G.state);
    const box = el("div", "card save-box", make("h3", "", "Back up your brand"), make("p", "", "The game saves itself in this browser. Copy the text to move it to another phone or computer."), text, el("div", "two",
      btn("green sm", "Copy save", () => { G.sfx("click"); text.value = L.encode(G.state); text.select(); if (navigator.clipboard) navigator.clipboard.writeText(text.value).catch(() => {}); Fx.toast("Save copied"); }),
      btn("violet sm", "Load save", async () => { const ok = await G.act.load(text.value); G.sfx(ok ? "buy" : "deny"); if (ok) close(); Fx.toast(ok ? "Save loaded" : "That save text did not work"); })));
    sheet({ title: "Settings", theme: "violet", body: [el("div", "scroll", slider("music", "i-music", "Music", 0, 100), slider("sfx", "i-sound", "SFX", 0, 100), slider("bright", "i-sun", "Bright", 70, 125), mute, el("div", "toggle", make("span", "", "Cat and influencer style"), seg), box,
      btn("pink wide-btn", "New Game", () => { close(); setTimeout(async () => { if (await confirmNew()) { closeAll(); await G.act.newGame(); } }, 200); }))] });
  }
  function awaySheet() {
    const s = G.state, cap = L.offlineCap(s), min = Math.max(1, Math.round(Math.min(s.awaySec, cap) / 60)), big = make("b"), c = el("p", "big-cash", SVG("i-coin"), big);
    Fx.countUp(big, s.away, money);
    sheet({ title: "Welcome back", theme: "teal", cls: "cele", must: true, body: [studio(s.outfit), c, make("p", "lead", "Your shop earned this in " + (min < 60 ? min + " min" : Math.floor(min / 60) + " h " + (min % 60) + " min") + " while you were away." + (s.awaySec > cap ? " Night shift in Perks makes this longer." : "")), btn("green lg", "Collect", () => { const p = middle(c); G.act.collect(); G.sfx("sale"); close(); Fx.coins(p, null, 14); })] });
  }

  // ---------------------------------------------------------------- shop panel

  const mode = () => G.settings.buyMode;
  function row(icon, name, buy) {
    const b = make("button", "btn sm"), r = el("div", "card row", el("span", "box", People.icon(icon)), el("div", "nm", make("span", "", name)), b, el("div", "sub"));
    b.addEventListener("click", () => { if (!buy(b)) { G.sfx("deny"); if (!r.why) replay($("purse"), "no", 400); else Fx.toast(r.why); } });
    r.btn = b; r.nm = r.children[1]; r.sub = r.lastChild;
    return r;
  }
  function paintBtn(r, ok, top, small, star) {
    const b = r.btn, key = top + small + star;
    b.classList.toggle("green", ok); b.classList.toggle("off", !ok);
    if (b.key !== key) { b.key = key; b.replaceChildren(el("span", "cost", star ? SVG("i-star") : null, make("span", "", top)), make("small", "", small)); }
  }
  function build() {
    const s = G.state, list = $("list");
    $("tabs").querySelectorAll(".tab").forEach((t) => { const on = t.dataset.tab === tab; t.classList.toggle("on", on); t.setAttribute("aria-selected", String(on)); });
    const bar = $("modes");
    if (tab === "store") {
      const seg = el("div", "seg", ...MODES.map(([m, t]) => { const b = make("button", "mode-btn" + (mode() === m ? " on" : ""), t); b.addEventListener("click", () => { G.sfx("click"); G.set({ buyMode: m }); listKey = ""; refresh(); }); return b; }));
      bar.replaceChildren(make("span", "trend"), seg);
    } else bar.replaceChildren(make("span", "", { team: "Your team stays with you on the whole journey.", perks: "Perks last forever. Earn stars by moving up and from awards.", looks: `${L.designCount(s)} of ${L.DESIGNS.length} designs. Own all four in a row for an extra ×1.5.` }[tab]));
    if (tab === "store") list.replaceChildren(...L.levelOf(s).cats.map((c) => { const r = row(L.CATS[c].i, L.CATS[c].name, () => G.act.buy(c)); r.cat = c; r.chip = make("span", "chip lv"); r.hot = make("span", "chip hot"); r.nm.append(r.chip, r.hot); r.inc = make("span"); r.bar = steps("", 0); r.sub.append(r.inc, r.bar); return r; }));
    else if (tab === "team") list.replaceChildren(...L.STAFF.map((w) => { const r = row(w.i, w.name, () => G.act.hire(w.id)); r.staff = w; r.chip = make("span", "chip lv"); r.nm.append(r.chip); r.sub.textContent = w.desc; return r; }));
    else if (tab === "perks") list.replaceChildren(...L.PERKS.map((w) => { const r = row(w.i, w.name, () => G.act.perk(w.id)); r.perk = w; r.chip = make("span", "chip lv"); r.nm.append(r.chip); r.sub.textContent = w.desc; return r; }));
    else {
      const here = L.levelOf(s).cats, order = Object.keys(L.CATS).sort((a, b) => here.includes(b) - here.includes(a));
      list.replaceChildren(...order.map((c) => el("div", "book", el("h3", "", make("span", "", L.CATS[c].name), here.includes(c) ? make("span", "chip lv", "In this shop") : null, make("b", "", "×" + L.short(L.designMult(s, c)))), el("div", "looks", ...[0, 1, 2, 3].map((k) => { const id = c + k, n = s.designs[id] || 0, e = el("div", "look" + (n ? "" : " none"), art(id), make("span", "", n ? L.DESIGN[id].name : "???"), n ? make("b", "", "Lv " + n) : null); e.style.setProperty("--c", L.RARITY[k].color); return e; })))));
    }
  }
  const keyOf = () => [tab, G.state.level, G.state.tour, tab === "looks" ? JSON.stringify(G.state.designs) : ""].join("|");
  function paintPanel() {
    const s = G.state, key = keyOf();
    if (key !== listKey) { listKey = key; build(); $("list").scrollTop = 0; }
    if (tab === "store") put($("modes").firstChild, "Trend: " + L.CATS[L.trend(s)].name + " ×1.5 (" + L.fmtWait(L.trendLeft(s)) + ")");
    for (const r of $("list").children) {
      if (r.cat) {
        const n = s.depts[r.cat], openable = L.isOpen(s, r.cat), b = L.deptBuy(s, r.cat, mode()), ok = openable && b.ok && !s.gift, next = L.nextMilestone(n), from = L.lastMilestone(n), hot = L.hotMult(s, r.cat), each = L.deptIncome(s, r.cat) * hot * L.popMult(s);
        r.classList.toggle("shut", !openable);
        r.why = openable ? "" : "Open the department above first";
        put(r.chip, n ? "Lv " + n : "New"); r.hot.hidden = hot <= 1 || !n; put(r.hot, hot >= 3 ? "Viral ×" + hot : "Trending");
        put(r.inc, n ? money(each) + "/s" : "Opens " + L.CATS[r.cat].name.toLowerCase());
        r.bar.hidden = !n || !next; r.bar.style.setProperty("--p", next ? (n - from) / (next - from) : 1); put(r.bar.lastChild, next ? "×2 at level " + next : "");
        paintBtn(r, ok, money(b.cost), n ? "Buy ×" + b.n : "Open");
      } else if (r.staff) {
        const w = r.staff, on = L.staffOpen(s, w.id), cost = L.staffCost(s, w.id);
        r.classList.toggle("shut", !on); r.why = on ? "" : "Joins at level " + w.from;
        put(r.chip, on ? "Lv " + L.staff(s, w.id) : "Level " + w.from);
        paintBtn(r, on && s.money >= cost, money(cost), L.staff(s, w.id) ? "Train" : "Hire");
      } else if (r.perk) {
        const w = r.perk, n = L.perk(s, w.id), cost = L.perkCost(s, w.id), full = n >= w.max;
        put(r.chip, "Lv " + n + (full ? " max" : "")); r.why = full ? "Already at the top" : s.stars < cost ? "You need more stars" : "";
        paintBtn(r, !full && s.stars >= cost, full ? "Max" : String(cost), full ? "" : "Learn", !full);
      }
    }
    const dots = { store: false, team: L.STAFF.some((w) => L.staffOpen(s, w.id) && s.money >= L.staffCost(s, w.id)), perks: L.PERKS.some((w) => L.perk(s, w.id) < w.max && s.stars >= L.perkCost(s, w.id)) };
    $("tabs").querySelectorAll(".tab").forEach((t) => { t.lastChild.hidden = !dots[t.dataset.tab]; });
  }

  // ---------------------------------------------------------------- tags over the furniture

  function layout(v) {
    tags = {};
    $("tags").replaceChildren(...L.levelOf(G.state).cats.map((c) => {
      const b = make("button", "tag"), text = make("span");
      b.append(People.icon(L.CATS[c].i), text);
      b.addEventListener("click", () => buyFrom(c));
      tags[c] = { b, text, s: v.store[c] };
      return b;
    }));
    paintTags();
    // Keep every tag inside the scene and clear of the others, now that the widths are known.
    const done = [];
    Object.values(tags).sort((a, b) => b.s.by - a.s.by).forEach((q) => {
      const w = q.b.offsetWidth + 12, h = q.b.offsetHeight;
      let x = Math.max(4, Math.min(v.w - w - 2, q.s.bx * v.k - w / 2)), y = Math.max(40, Math.min(v.h - h - 5, q.s.by * v.k - h / 2));
      for (let i = 0; i < 8; i++) { const hit = done.find((d) => x < d.x + d.w + 3 && x + w + 3 > d.x && y < d.y + h + 9 && y + h + 9 > d.y); if (!hit) break; y = hit.y - h - 10; }
      done.push({ x, y, w });
      q.b.style.transform = `translate(${x}px,${y}px)`;
    });
  }
  function paintTags() {
    const s = G.state;
    Object.entries(tags).forEach(([c, q]) => {
      const n = s.depts[c], on = L.isOpen(s, c), b = L.deptBuy(s, c, mode());
      q.b.classList.toggle("can", on && b.ok && !s.gift); q.b.classList.toggle("shut", !n); q.b.classList.toggle("hot", n > 0 && L.hotMult(s, c) > 1);
      put(q.text, n ? "Lv " + n : on ? "Open " + money(b.cost) : "Locked");
      q.b.setAttribute("aria-label", L.CATS[c].name + (n ? ", level " + n : ", not open yet"));
    });
  }
  function buyFrom(c) { if (!G.act.buy(c)) { G.sfx("deny"); Fx.toast(L.isOpen(G.state, c) ? L.CATS[c].name + ": " + money(L.deptBuy(G.state, c, mode()).cost) + " needed" : "Open the department before it first"); } }

  // ---------------------------------------------------------------- top bar, buttons, tips

  function paintBuffs() {
    const s = G.state, list = [];
    if (s.viralLeft > 0) list.push(["fire", "#ee2f5b", "Viral! " + L.CATS[s.spot || L.trend(s)].name + " ×3 · " + L.fmtWait(s.viralLeft)]);
    if (s.rushLeft > 0) list.push(["alarm-clock", "#f0851c", "Rush hour ×2 · " + L.fmtWait(s.rushLeft)]);
    if (L.regulars(s) > 1.1) list.push(["red-heart", "#35a037", "Regulars ×" + L.regulars(s).toFixed(1)]);
    const key = list.map((x) => x[0]).join();
    const box = $("buffs");
    if (box.dataset.key !== key) { box.dataset.key = key; box.replaceChildren(...list.map(([i, c]) => { const b = el("div", "buff", People.icon(i), make("span")); b.style.setProperty("--c", c); return b; })); }
    list.forEach((x, i) => put(box.children[i].lastChild, x[2]));
  }
  function refreshTip() {
    const s = G.state, n = s.tip, tip = !open && !G.moving && !s.gift && s.level < 3 && s.tour === 0 ? TIPS[n] : null, box = $("tip");
    document.querySelectorAll(".point").forEach((e) => e.classList.remove("point"));
    const wait = tip && ((n === 3 && s.picks < 1) || (n === 4 && Date.now() < s.catAt));
    box.hidden = !tip || wait;
    if (!tip || wait) { lastTip = -1; return; }
    const at = tip[1].startsWith("row") ? ($("list").children[tip[1] === "row2" ? 1 : 0] || {}).btn : $(tip[1]);
    if (at && at.id !== "catHit") at.classList.add("point");
    if (lastTip !== n) { lastTip = n; put($("tipText"), tip[0]); const p = new window.LIUUArt.Pen($("tipCat").getContext("2d")); p.c.setTransform(2.1, 0, 0, 2.1, 0, 0); p.c.clearRect(0, 0, 80, 70); if (G.settings.chars === "drawn") p.at(33, 60, 1, () => People.cat(p, 1, "sit", s.outfit, { happy: true })); else People.spriteCat(p, 0, "idle", s.outfit, 34, 60, false); }
  }
  function refresh() {
    const s = G.state;
    document.body.dataset.level = s.level;
    put($("stageNum"), String(s.level));
    put($("stageName"), L.levelOf(s).name);
    put($("starsVal"), String(s.stars));
    paintSlow();
  }
  function paintSlow() {
    const s = G.state, now = Date.now(), goals = L.goals(s), done = goals.filter((g) => g.done).length, can = L.canMove(s), next = goals.find((g) => !g.done);
    put($("incomeVal"), money(L.income(s)) + "/s");
    $("popBar").style.setProperty("--p", (s.pop / 100).toFixed(3)); put($("popVal"), "×" + L.popMult(s).toFixed(1));
    const p = can ? 1 : goals.reduce((n, g) => n + g.p, 0) / goals.length;
    $("goalBtn").classList.toggle("done", can); $("goalBar").style.setProperty("--p", p.toFixed(3));
    put($("goalText"), s.gift ? "Choose a gift" : can ? "Ready to move up!" : next.text);
    put($("moveNote"), can ? "Ready!" : done + " of 4"); $("moveBtn").classList.toggle("ready", can);
    put($("serveNote"), G.crew.waiting ? G.crew.waiting + " waiting" : "customers");
    put($("pickNote"), s.picks ? "Open it!" : L.fmtWait(s.pickAt - now)); $("pickBtn").classList.toggle("ready", s.picks > 0 && !s.gift); $("pickCount").hidden = s.picks < 2; put($("pickCount"), String(s.picks));
    const showOn = L.showReady(s, now);
    $("showBtn").classList.toggle("ready", showOn && !s.gift); $("showBtn").classList.toggle("off", s.level < L.CONFIG.showLevel);
    put($("showNote"), s.level < L.CONFIG.showLevel ? "Level " + L.CONFIG.showLevel : showOn ? "Ready!" : s.showAt > now ? L.fmtWait(s.showAt - now) : "3 designs");
    $("awardsBtn").lastElementChild.hidden = !(L.dailyReady(s, now) || L.awardList(s).some((w) => w.ready));
    $("combo").hidden = G.combo < 1.1; put($("combo"), "×" + G.combo.toFixed(1));
    paintPanel(); paintTags(); paintBuffs(); refreshTip();
  }
  function frame(dt) {
    const target = G.state.money;
    cash = cash == null || G.still || Math.abs(target - cash) < target * 1e-4 ? target : cash + (target - cash) * Math.min(1, dt * 10);
    const text = money(cash), m = $("moneyVal");
    if (m.dataset.t !== text) { m.dataset.t = text; m.replaceChildren(...[...text].map((ch) => (/\d/.test(ch) ? make("i", "num", ch) : ch))); }
    slow += dt;
    if (slow > 0.2) { slow = 0; paintSlow(); }
  }

  // ---------------------------------------------------------------- wiring

  function init(g) {
    G = g; L = g.L;
    const click = (id, fn) => $(id).addEventListener("click", fn);
    TABS.forEach(([id, name, pic]) => { const t = el("button", "tab", People.icon(pic), make("span", "", name), make("i", "dot")); t.type = "button"; t.dataset.tab = id; t.setAttribute("role", "tab"); t.addEventListener("click", () => { G.sfx("click"); setTab(id); }); $("tabs").append(t); });
    click("serveBtn", () => G.act.serve()); click("pickBtn", pickSheet); click("showBtn", showSheet); click("moveBtn", goalSheet); click("goalBtn", goalSheet);
    click("brandBtn", () => { G.sfx("pop"); journeySheet(); }); click("awardsBtn", () => { G.sfx("pop"); awardSheet(); }); click("settingsBtn", () => { G.sfx("pop"); settingsSheet(); }); click("popBtn", popSheet);
    click("starsBtn", () => { G.sfx("click"); setTab("perks"); }); click("catHit", photoSheet); click("infHit", starSheet); click("tipX", () => { G.act.tip(G.state.tip + 1); lastTip = -1; refreshTip(); });
    click("grip", () => { const flat = $("app").classList.toggle("flat"); $("grip").setAttribute("aria-expanded", String(!flat)); });
    addEventListener("keydown", (e) => {
      if (e.key === "Escape" && open && !open.o.must) return close();
      if (open || e.target.closest("button, input, textarea") || e.repeat) return;
      if (e.key === " ") { e.preventDefault(); G.act.serve(); }
      const n = Number(e.key), cats = L.levelOf(G.state).cats; if (n >= 1 && n <= cats.length) buyFrom(cats[n - 1]);
    });
    listen();
  }
  function setTab(id) { tab = id; $("app").classList.remove("flat"); listKey = ""; paintPanel(); }
  const spot = (c) => { const q = tags[c]; return q ? middle(q.b) : { x: innerWidth / 2, y: innerHeight / 2 }; };
  function listen() {
    G.on("enter", () => { const s = G.state; if (s.away > 0.01) later(awaySheet); if (L.dailyReady(s) && (s.level > 1 || s.stats.buys > 30)) later(awardSheet); });
    G.on("level", () => { listKey = ""; cash = G.state.money; refresh(); if (G.state.gift) later(storySheet); });
    G.on("away", () => { if (!open || open.o.title !== "Welcome back") later(awaySheet); });
    G.on("moved", (r) => later(() => movedSheet(r)));
    G.on("boost", () => { cash = null; });
    G.on("buy", ({ cat, opened, doubled, gain }) => {
      const p = spot(cat);
      G.sfx(opened ? "full" : doubled ? "swap" : "coin");
      Fx.float("+" + money(gain) + "/s", p.x, p.y - 26, "income");
      Fx.burst(p.x, p.y - 20, doubled || opened ? "confetti" : "star", doubled || opened ? 30 : 8);
      if (doubled) Fx.toast(L.CATS[cat].name + " doubled!");
      if (opened) Fx.toast(L.CATS[cat].name + " department is open!");
      G.act.tip(opened ? 3 : 2);
    });
    ["hire", "perk"].forEach((n) => G.on(n, () => G.sfx("buy")));
    G.on("serve", ({ cash: got, combo, q, byClerk }) => {
      const p = q ? G.crew.screen(q, 120) : middle($("serveBtn"));
      if (!q) { p.y -= 40; p.x += Math.random() * 70 - 35; }
      Fx.float("+" + money(got), p.x, p.y, q && q.vip ? "star" : "");
      if (!byClerk) { G.sfx(q ? "sale" : "coin"); Fx.coins(p, null, q ? (q.vip ? 14 : 5) : 2); }
      if (q && q.vip) { G.sfx("full"); Fx.burst(p.x, p.y, "star", 26); Fx.toast("A VIP loved it! Popularity up"); }
      if (!byClerk && combo >= 2 && Math.abs(combo - Math.round(combo)) < 0.001) Fx.burst(p.x, p.y, "confetti", 20);
      G.act.tip(1);
    });
    G.on("pick", () => G.act.tip(4));
    G.on("photo", (r) => { G.sfx("camera"); G.act.tip(5); const f = make("i", "flash"); $("stage").append(f); setTimeout(() => f.remove(), 320); if (!open) { const p = G.crew.screen(G.crew.cat); Fx.float("+" + money(r.cash), p.x, p.y); Fx.burst(p.x, p.y, "love", 18); } });
    G.on("star", ({ name }) => { G.sfx("ding"); Fx.toast(name + " walked in! Tap to film"); });
    G.on("film", ({ fans, cat, at }) => { G.sfx("viral"); const p = at ? G.crew.screen(at, 120) : spot(cat); Fx.burst(p.x, p.y, "love", 30); Fx.float("+" + fans + " followers", p.x, p.y, "star"); Fx.toast("You went viral! " + L.CATS[cat].name + " ×3"); });
    G.on("rush", () => { G.sfx("ring"); Fx.toast("Rush hour! Everyone wants in, income ×2"); });
    G.on("thief", () => { G.sfx("swap"); Fx.toast("A sock thief! Tap the mouse!"); });
    G.on("caught", ({ caught, cash: got, at }) => { if (!caught) return Fx.toast("The sock thief got away. One sock less"); const p = G.crew.screen(at, 40); G.sfx("sale"); Fx.float("+" + money(got), p.x, p.y); Fx.burst(p.x, p.y, "star", 22); Fx.toast("Sock saved!"); });
    G.on("gift", (r) => { G.sfx("full"); const text = r.stars ? "+1 star" : r.picks ? "+1 delivery" : "+" + money(r.cash); const box = $("stage").getBoundingClientRect(); Fx.float(text, box.left + box.width / 2, box.top + 90, "star"); Fx.burst(box.left + box.width / 2, box.top + 80, "confetti", 30); Fx.toast("Gift caught: " + text); });
    G.on("pick-ready", () => { G.sfx("ring"); replay($("pickBtn"), "bump", 400); });
    G.on("award", () => refresh());
  }
  window.LIUUUi = { init, refresh, frame, layout, confirmNew, closeAll, busy: () => !!open };
})();
