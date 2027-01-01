// Plays the whole game with a simulated player and tunes each level's `hard` value to hit its target minutes.
// node tools/balance.js          tune and write levels.js
// node tools/balance.js check    only print how long each level takes
const fs = require("fs"), path = require("path"), L = require("../logic.js");
function rng(seed) { let a = seed; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// An ordinary player: taps about once a second, serves most customers, takes photos, and buys what pays back soonest.
// lazy: no tapping, few photos, no perks, one delivery in three.
function playLevel(s, t0, seed, capMin, lazy) {
  const rand = rng(seed), start = s.level, tour = s.tour;
  let t = t0, step = 0, longest = 0, idle = 0;
  while (L.awardList(s).some((w) => L.claimAward(s, w.a.id)));
  if (!lazy) for (const id of ["fabric", "service", "fabric", "bargain", "start", "express", "fabric", "radar", "famous"]) for (let k = 0; k < 3; k++) L.buyPerk(s, id);
  if (s.gift) L.takeBoost(s, (L.levelOf(s).boosts.find((b) => b.kind === "income") || L.levelOf(s).boosts[0]).id);
  while (s.level === start && s.tour === tour && t - t0 < capMin * 60000) {
    t += 1000; step++;
    L.tick(s, 1, t);
    const every = L.customerMs(s) / 1000;
    if (!lazy || step % 8 === 0) L.serve(s, lazy || step % Math.ceil(every * 1.4) === 0, lazy ? 1 : 1.5);
    if (t >= s.catAt + (lazy ? 120000 : 8000)) L.photo(s, t, lazy ? null : L.photoLooks(s, rand)[0]);
    if (t >= s.visitAt + (lazy ? 120000 : 5000)) L.film(s, t);
    if (!lazy && L.showReady(s, t - 20000)) L.show(s, L.DESIGNS.filter((d) => s.designs[d.id]).sort((a, b) => b.r - a.r).slice(0, 3).map((d) => d.id), t);
    if (t >= s.thiefAt) L.thief(s, !lazy, t);
    if (!lazy && step % 140 === 0) L.vip(s);
    if (t >= s.rushAt) L.startRush(s, t);
    if (t >= s.giftAt) { s.giftAt = t + L.CONFIG.giftEvery; L.catchGift(s, rand); }
    if (s.picks && step % (lazy ? 240 : 10) === 0) L.takePick(s, L.rollPicks(s, rand).sort((a, b) => L.DESIGN[b].r - L.DESIGN[a].r)[0], t);
    let bought = false;
    for (let k = 0; k < 6; k++) {
      const grown = L.goals(s)[1].done, low = L.levelOf(s);
      if (grown) break;
      const list = low.cats.filter((c) => L.isOpen(s, c)).map((c) => { const n = s.depts[c], cost = L.deptCost(s, c, n); return { c, cost, pay: cost / (L.deptIncome(s, c, n + 1) - L.deptIncome(s, c, n)) / (n < low.goal ? 1.5 : 1) }; }).sort((a, b) => a.pay - b.pay);
      const pick = list.find((x) => x.cost <= s.money * 1.0) ;
      if (!pick || (pick !== list[0] && list[0].cost < L.income(s) * 8)) break;
      if (!L.buyDept(s, pick.c, "1")) break;
      bought = true;
    }
    for (const w of L.STAFF) if (L.staffOpen(s, w.id) && L.staffCost(s, w.id) < s.money * 0.15 + L.income(s) * 10) bought = L.hire(s, w.id) || bought;
    if (L.goals(s)[2].id === "staff" && !L.goals(s)[2].done) { const c = L.STAFF.filter((w) => L.staffOpen(s, w.id)).sort((a, b) => L.staffCost(s, a.id) - L.staffCost(s, b.id))[0]; if (L.staffCost(s, c.id) < s.money * 0.5) L.hire(s, c.id); }
    idle = bought ? 0 : idle + 1; longest = Math.max(longest, idle);
    L.move(s, t);
  }
  return { min: (t - t0) / 60000, t, longest };
}
module.exports = { playLevel, rng };
if (require.main === module) {
  const check = process.argv[2] === "check", s = L.fresh(0);
  let now = 0, total = 0;
  const copy = () => JSON.parse(JSON.stringify(s)), hard = [], brand = [];
  for (const level of L.LEVELS) {
    if (!check) {
      level.brand = Number(L.strength(s).toPrecision(3)); s.tune = 1; brand.push(level.brand);
      let lo = -2, hi = 16; // log10 of hard
      for (let k = 0; k < 16; k++) {
        const mid = (lo + hi) / 2;
        level.hard = Math.pow(10, mid);
        if (playLevel(copy(), now, 7 + level.id, level.min * 2).min < level.min) lo = mid; else hi = mid;
      }
      level.hard = Number(Math.pow(10, lo).toPrecision(3));
    }
    hard.push(level.hard);
    const r = playLevel(s, now, 7 + level.id, level.min * 6);
    now = r.t; total += r.min;
    console.log(String(level.id).padStart(2), level.name.padEnd(24), "target", String(level.min).padStart(2), "got", r.min.toFixed(1).padStart(5), "hard", String(level.hard).padEnd(8), "longest wait", r.longest + "s", "brand ×" + L.short(L.brandMult(s)), "stars", s.stars, "team", L.staffTotal(s));
    if (s.level === level.id && s.tour === 0) { console.log("  stuck:", L.goals(s).filter((g) => !g.done).map((g) => g.text)); break; }
  }
  console.log("total", (total / 60).toFixed(1), "hours");
  if (s.tour === 1) for (let i = 0; i < 20; i++) { const r = playLevel(s, now, 90 + i, 120); now = r.t; process.stdout.write((i ? " " : "tour 2 minutes: ") + r.min.toFixed(1)); }
  const z = L.fresh(0); let zt = 0;
  for (let i = 0; i < 20; i++) { const r = playLevel(z, zt, 50 + i, 600, true); zt = r.t; process.stdout.write((i ? " " : "\nlazy minutes: ") + r.min.toFixed(1)); if (z.level === i + 1) break; }
  console.log();
  if (!check && hard.length === 20) {
    const f = path.join(__dirname, "../levels.js");
    fs.writeFileSync(f, fs.readFileSync(f, "utf8").replace(/\/\*HARD\*\/.*?\/\*END\*\//, "/*HARD*/" + hard.join(", ") + "/*END*/").replace(/\/\*BRAND\*\/.*?\/\*END2\*\//, "/*BRAND*/" + brand.join(", ") + "/*END2*/"));
  }
}
