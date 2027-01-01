// Plays the whole game with a simulated player and sets each place's rent so that it lasts about `min` minutes.
// node tools/balance.js          tune and write levels.js
// node tools/balance.js check    only print how long each place takes
const fs = require("fs"), path = require("path"), L = require("../logic.js");
function rng(seed) { let a = seed; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// An ordinary player: rings up the front customer after about a second, refills racks at half, takes photos,
// films influencers, and invests while the investment still pays back before moving day.
// lazy: reacts every 6 seconds and uses photos, influencers and shows only once a minute or two.
function playLevel(s, seed, capMin, lazy) {
  const rand = rng(seed), from = s.level, tour = s.tour, dt = 0.25;
  let t = 0, acted = 0, lost = 0;
  if (s.gift) L.takeBoost(s, (L.levelOf(s).boosts.find((b) => b.kind !== "cash") || L.levelOf(s).boosts[0]).id);
  while (s.level === from && s.tour === tour && t < capMin * 60) {
    t += dt;
    lost += L.step(s, dt, rand).filter((n) => n.type === "left" && n.why !== "closed").length;
    if (t - acted < (lazy ? 6 : 0.9)) continue;
    acted = t;
    L.serve(s);
    const open = L.openCats(s), low = open.filter((c) => s.racks[c].stock <= L.capacity(s, c) * (lazy ? 0.2 : 0.5)).sort((a, b) => s.racks[a].stock - s.racks[b].stock)[0];
    if (low) L.restock(s, low);
    if (!lazy || rand() < 0.07) {
      if (s.photoIn <= 0) L.photo(s, open.sort((a, b) => s.racks[b].stock * L.price(s, b) - s.racks[a].stock * L.price(s, a))[0]);
      if (s.filmIn <= 0 && L.inStock(s).length) L.film(s, L.inStock(s).sort((a, b) => L.price(s, b) - L.price(s, a))[0]);
      if (L.showReady(s)) L.show(s, L.inStock(s).slice(0, 3));
      if (s.thiefIn <= 0) { const c = L.thiefTarget(s); L.thief(s, c, rand() < 0.7); }
    }
    const spare = s.money - open.reduce((n, c) => n + L.unitCost(s, c) * 2, 0), rest = L.rent(s);
    const next = L.nextRack(s);
    if (next) { if (spare > L.openCost(s, next)) L.openRack(s, next); continue; }
    const wish = [];
    L.STAFF.filter((w) => L.staffOpen(s, w.id) && L.staff(s, w.id) < 5).forEach((w) => wish.push([L.staffCost(s, w.id) * (L.staff(s, w.id) ? 1.5 : 0.8), () => L.hire(s, w.id), L.staffCost(s, w.id)]));
    open.forEach((c) => { if (L.tier(s, c) < 3) wish.push([L.designCost(s, c), () => L.drawDesign(s, c), L.designCost(s, c)]); if (s.racks[c].size < 2) wish.push([L.shelfCost(s, c) * 1.3, () => L.growShelf(s, c), L.shelfCost(s, c)]); });
    wish.sort((a, b) => a[0] - b[0]);
    const g = L.goals(s)[1], need = (g.id === "design" || g.id === "staff") && !g.done;
    if (wish[0] && spare > wish[0][2] && (need || wish[0][2] < rest * 0.35)) wish[0][1]();
    L.move(s);
  }
  return { min: t / 60, lost };
}
module.exports = { playLevel, rng };
if (require.main === module) {
  const check = process.argv[2] === "check", s = L.fresh(0), copy = () => JSON.parse(JSON.stringify(s)), rents = [];
  let total = 0;
  for (const level of L.LEVELS) {
    if (!check) {
      let lo = 1, hi = 11;
      for (let k = 0; k < 11; k++) {
        const mid = (lo + hi) / 2;
        level.rent = Math.pow(10, mid);
        const mean = [1, 2, 3].reduce((n, i) => n + playLevel(copy(), 50 * i + level.id, level.min * 2).min, 0) / 3;
        if (mean < level.min) lo = mid; else hi = mid;
      }
      level.rent = L.neat(Math.pow(10, lo));
    }
    rents.push(level.rent);
    const r = playLevel(s, 7 + level.id, 60);
    total += r.min;
    console.log(String(level.id).padStart(2), level.name.padEnd(22), "min", String(level.min).padStart(2), "got", r.min.toFixed(1).padStart(4), "rent", L.fmt(level.rent).padEnd(7), "lost", String(r.lost).padStart(3), "pop", Math.round(s.pop), "team", L.staffTotal(s), "designs", Object.values(s.designs).reduce((a, b) => a + b, 0), "cash", L.fmt(s.money));
    if (s.level === level.id && !s.tour) { console.log("  stuck:", L.goals(s).filter((g) => !g.done).map((g) => g.text)); break; }
  }
  console.log("total", (total / 60).toFixed(1), "hours");
  const z = L.fresh(0), out = [];
  for (let i = 0; i < 20 && z.level === i + 1; i++) out.push(playLevel(z, 50 + i, 300, true).min.toFixed(0));
  console.log("lazy minutes:", out.join(" "));
  if (!check && rents.length === 20) { const f = path.join(__dirname, "../levels.js"); fs.writeFileSync(f, fs.readFileSync(f, "utf8").replace(/\/\*RENT\*\/.*?\/\*END\*\//, "/*RENT*/" + rents.join(", ") + "/*END*/")); }
}
