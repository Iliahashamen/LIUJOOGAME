import { describe, it, expect } from "vitest";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url), __dirname = new URL(".", import.meta.url).pathname;
const L = require("../logic.js"), { playLevel, rng } = require("../tools/balance.js");
const T0 = 1.8e12;
const ready = (level, more) => { const s = L.fresh(T0); s.level = level || 1; L.enter(s); s.gift = false; return Object.assign(s, more); };
const run = (s, sec, each) => { const r = rng(5), news = []; for (let t = 0; t < sec; t += 0.1) { news.push(...L.step(s, 0.1, r)); if (each) each(s); } return news; };
const openAll = (s) => L.levelOf(s).cats.forEach((c) => { s.racks[c] = { open: true, size: 1, stock: 10 }; });

describe("content", () => {
  it("has 20 different places, each with three goals, two gifts and a higher rent than the start", () => {
    expect(new Set(L.LEVELS.map((l) => l.name)).size).toBe(20);
    L.LEVELS.forEach((l) => { expect(l.boosts).toHaveLength(2); expect(l.rent).toBeGreaterThan(100); expect(L.goals(ready(l.id))).toHaveLength(3); l.boosts.forEach((b) => expect(L.boostText(ready(l.id), b)).toBeTruthy()); });
  });
  it("only uses pictures that are in the pack", () => {
    const vm = require("vm"), fs = require("fs"), w = { window: {} };
    vm.runInNewContext(fs.readFileSync(__dirname + "../pix.js", "utf8"), w);
    const names = new Set(w.window.LIUUPix.names), used = [...L.LEVELS.flatMap((l) => [l.icon, ...l.boosts.map((b) => b.i)]), ...Object.values(L.CATS).map((c) => c.i), ...L.STAFF.map((x) => x.i)];
    expect(used.filter((n) => !names.has(n))).toEqual([]);
    Object.keys(L.DESIGN).forEach((id) => [14, 20, 28, 34].forEach((s) => expect(w.window.LIUUPix.at[id + "@" + s], id).toBeTruthy()));
  });
});

describe("a sale", () => {
  it("nobody in the shop means no money, however long you wait or tap", () => {
    const s = ready(1, { money: 50 });
    expect(L.serve(s)).toBe(null);
    s.racks.socks.stock = 0;
    run(s, 60, (x) => L.serve(x));
    expect(s.money).toBe(50);
  });
  it("takes one piece off the rack and pays its price, with a tip for fast service", () => {
    const s = ready(1), before = s.money;
    while (!L.queue(s).length) run(s, 0.1);
    const q = L.queue(s)[0];
    expect(s.racks.socks.stock + s.people.reduce((n, x) => n + x.got, 0)).toBe(6);
    const r = L.serve(s);
    expect(r.fast).toBe(true);
    expect(r.cash).toBe(Math.round(L.price(s, "socks") * q.got * 1.2));
    expect(s.money).toBe(before + r.cash);
  });
  it("a box always costs less than it sells for", () => {
    for (let i = 1; i <= 20; i++) { const s = ready(i); L.levelOf(s).cats.forEach((c) => { for (let t = 0; t < 4; t++) { s.designs[c] = t; expect(L.unitCost(s, c)).toBeLessThan(L.price(s, c)); } }); }
  });
  it("an empty rack and a slow till lose customers and popularity", () => {
    const a = ready(1, { money: 0 }); a.racks.socks.stock = 0; a.helped = true;
    const b = ready(1);
    const whyA = run(a, 40).filter((n) => n.type === "left").map((n) => n.why), popB = b.pop, whyB = run(b, 60).filter((n) => n.type === "left").map((n) => n.why);
    expect(whyA).toContain("empty"); expect(whyB).toContain("wait"); expect(b.pop).toBeLessThan(popB);
  });
  it("nobody gets stuck: with no cash and no stock a neighbour helps", () => {
    const s = ready(1, { money: 0 }); s.racks.socks.stock = 0;
    expect(run(s, 1).some((n) => n.type === "help")).toBe(true);
    expect(s.racks.socks.stock).toBe(3);
  });
});

describe("spending", () => {
  it("orders what fits and what you can afford", () => {
    const s = ready(1, { money: 3.3 }); s.racks.socks.stock = 0;
    expect(L.restock(s, "socks")).toBe(2);
    s.money = 1000;
    expect(L.restock(s, "socks")).toBe(4);
    expect(L.restock(s, "socks")).toBe(0);
  });
  it("opens racks in order, grows them, and keeps designs for good", () => {
    const s = ready(2, { money: 1e5 }), [a, b, c] = L.levelOf(s).cats;
    expect(L.openRack(s, c)).toBe(false); expect(L.openRack(s, b)).toBe(true); expect(L.openRack(s, c)).toBe(true);
    const was = L.price(s, a);
    expect(L.drawDesign(s, a)).toBe(true); expect(L.price(s, a)).toBeGreaterThan(was);
    expect(L.growShelf(s, a)).toBe(true); expect(L.capacity(s, a)).toBe(10);
  });
  it("a cashier serves and a stock clerk orders without any tapping", () => {
    const s = ready(3, { money: 500, staff: { cashier: 1, stocker: 1 } }); s.racks.socks.stock = 1;
    const types = run(s, 60).map((n) => n.type);
    expect(types).toContain("sale"); expect(types).toContain("order");
  });
});

describe("cat, influencers, shows, mouse", () => {
  it("a cat photo pays nothing itself but brings people who want that piece", () => {
    const s = ready(4, { photoIn: 0 }); openAll(s);
    const cash = s.money, before = L.visitors(s);
    expect(L.photo(s, "hats")).toBe(true); expect(s.money).toBe(cash); expect(L.visitors(s)).toBeGreaterThan(before * 1.5);
    const r = rng(3), want = []; for (let t = 0; t < 25; t += 0.1) { L.step(s, 0.1, r); s.people.forEach((q) => { if (!want.includes(q)) want.push(q); }); }
    expect(want.filter((q) => q.want === "hats").length / want.length).toBeGreaterThan(0.45);
    expect(L.photo(s, "hats")).toBe(false);
  });
  it("an influencer keeps the piece you give", () => {
    const s = ready(4); openAll(s);
    expect(L.film(s, "socks")).toBe(true); expect(s.racks.socks.stock).toBe(9);
    s.racks.hats.stock = 0; expect(L.film(s, "hats")).toBe(false);
  });
  it("a show rewards the theme and newer designs", () => {
    const s = ready(6, { showIn: 0 }); openAll(s);
    const theme = L.themeOf(s).style, cats = L.levelOf(s).cats, low = L.showScore(s, cats.slice(0, 3));
    cats.forEach((c) => { s.designs[c] = 3; });
    expect(L.showScore(s, cats.slice(0, 3))).toBeGreaterThan(low); expect(theme).toBeTruthy();
    expect(L.show(s, cats.slice(0, 3)).cash).toBeGreaterThan(0); expect(L.showReady(s)).toBe(false);
  });
  it("the mouse only takes something when it gets away", () => {
    const s = ready(2); expect(L.thief(s, "socks", true)).toBe(0); expect(s.racks.socks.stock).toBe(6);
    expect(L.thief(s, "socks", false)).toBe(2); expect(s.racks.socks.stock).toBe(4);
  });
});

describe("moving up", () => {
  it("costs the rent, sells off the stock, and keeps team, designs and gifts", () => {
    const s = ready(1); s.gift = true; L.takeBoost(s, "dad"); openAll(s); s.here.sales = 99; s.staff = { cashier: 2 }; s.designs = { socks: 2 };
    expect(L.canMove(s)).toBe(false);
    s.money = L.rent(s) + 100;
    const r = L.move(s);
    expect(r.sold).toBeGreaterThan(0); expect(s.money).toBe(100 + r.sold);
    expect([s.level, s.gift, s.staff.cashier, s.designs.socks, s.boosts]).toEqual([2, true, 2, 2, ["dad"]]);
  });
  it("the last place starts a world tour", () => {
    const s = ready(20); openAll(s); s.here.sales = 999; s.money = L.rent(s);
    expect(L.move(s).ending).toBe(true); expect([s.level, s.tour]).toEqual([1, 1]);
  });
});

describe("saves", () => {
  it("round-trips, and gives back what people were carrying", () => {
    const s = ready(1); while (!L.queue(s).length) run(s, 0.1);
    const back = L.decode(L.encode(s), T0);
    expect(back.racks.socks.stock).toBe(6); expect(back.people).toEqual([]);
    expect(L.decode(L.encode(s).slice(0, -6) + "xxxxxx")).toBeFalsy(); expect(L.decode("hello")).toBeFalsy();
  });
  it("repairs nonsense values", () => {
    const s = L.load({ v: 4, level: 99, money: "abc", pop: 1e9, racks: { couture: { open: 1, stock: 1e9, size: 77 } }, staff: { cashier: 1e9 }, designs: { couture: 50 } }, T0);
    expect([s.level, s.money, s.pop, s.racks.couture.stock, s.staff.cashier, s.designs.couture]).toEqual([20, 0, 100, 24, 5, 3]);
  });
  it("sells while you are away only with a cashier, and only for so long", () => {
    const away = (h, staff) => { const s = ready(3, { last: T0, staff }); L.applyAway(s, T0 + h * 3600e3); return s.away; };
    expect(away(2, {})).toBe(0); expect(away(1, { cashier: 1 })).toBeGreaterThan(0); expect(away(50, { cashier: 1 })).toBeCloseTo(away(4, { cashier: 1 }));
  });
});

describe("pace", () => {
  it("an ordinary player climbs all 20 places in 2 to 4 hours", () => {
    const s = L.fresh(0); let t = 0;
    for (let i = 1; i <= 20; i++) { const r = playLevel(s, 300 + i, 60); t += r.min; expect(s.level === i && !s.tour, "stuck on " + i).toBe(false); expect(r.min).toBeLessThan(25); }
    expect(t / 60).toBeGreaterThan(2); expect(t / 60).toBeLessThan(4);
  }, 60000);
  it("a slow player never gets stuck", () => {
    const s = L.fresh(0);
    for (let i = 1; i <= 20; i++) { playLevel(s, 40 + i, 120, true); expect(s.level === i && !s.tour, "stuck on " + i).toBe(false); }
  }, 60000);
});
