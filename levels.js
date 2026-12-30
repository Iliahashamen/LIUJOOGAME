// The playable levels, in unlock order. logic.js reads this list, so the level count is LEVELS.length.
// To add a later level: append one entry with the next id, name, look, cats, slots, boosts, and pacing;
// add roomN.js, a CAST/LIGHT visitor in actors.js, the album sheet in ui.js, and the room file in sw.js.
// Keep the shipped levels as they are. An old save keeps its stage when a new level is appended,
// and a save past the last registered level loads on that last level. The run ends after the last entry.
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.LIUULevels = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const LEVELS = [
    {
      id: 1, name: "Small bedroom", look: "bedroom",
      cats: ["socks", "shirts"],
      slots: { socks: 5, shirts: 3 },
      grant: 8, base: 0.18, growth: 1.16, scale: 1, tap: 0.7,
      pickCd: 10000, readyValue: 240, targetMin: 4, infWaitMs: 28000, social: 1,
      catReward: 0.22, infReward: 0.08, infViralSec: 180,
      boosts: [
        { id: "mom", title: "$100 from Mom", flavor: "A warm envelope for the new shop.", kind: "cash", cash: 100 },
        { id: "dad", title: "2 shirts from Dad", flavor: "He folded them himself. Twice.", kind: "shirts" },
      ],
    },
    {
      id: 2, name: "Corner stall", look: "stall",
      cats: ["socks", "shirts", "jeans", "underwear"],
      slots: { socks: 6, shirts: 4, jeans: 4, underwear: 3 },
      grant: 22, base: 0.28, growth: 1.15, scale: 1.25, tap: 0.4,
      pickCd: 13000, readyValue: 520, targetMin: 5, infWaitMs: 34000, social: 1.16,
      catReward: 0.42, infReward: 0.16, infViralSec: 210,
      boosts: [
        { id: "loan", title: "Aunt's small loan", flavor: "Pay her back in smiles, mostly.", kind: "cash", cash: 48 },
        { id: "supplier", title: "Supplier discount", flavor: "Boxes arrive a little cheaper.", kind: "discount", discount: 0.44 },
      ],
    },
    {
      id: 3, name: "LIUU JOO boutique", look: "boutique",
      cats: ["socks", "shirts", "jeans", "underwear", "earrings", "jewelry", "bags"],
      slots: { socks: 6, shirts: 5, jeans: 4, underwear: 4, earrings: 3, jewelry: 3, bags: 3 },
      grant: 40, base: 0.4, growth: 1.14, scale: 1.5, tap: 0.5,
      pickCd: 16000, readyValue: 980, targetMin: 6, infWaitMs: 40000, social: 1.34,
      catReward: 0.92, infReward: 0.34, infViralSec: 250,
      boosts: [
        { id: "shout", title: "Influencer shout-out", flavor: "One cute post, more footsteps.", kind: "customers", customers: 1.38, catReward: 1.24 },
        { id: "window", title: "Window display", flavor: "The street can see the new looks.", kind: "flat", flat: 0.62, catCd: 0.9 },
      ],
    },
    {
      id: 4, name: "Mall store", look: "mall",
      cats: ["socks", "shirts", "jeans", "underwear", "earrings", "jewelry", "bags", "shoes", "jackets"],
      slots: { socks: 6, shirts: 5, jeans: 4, underwear: 4, earrings: 3, jewelry: 3, bags: 3, shoes: 4, jackets: 4 },
      grant: 130, base: 0.52, growth: 1.16, scale: 2.35, tap: 0.72,
      pickCd: 19000, readyValue: 1700, readyFill: 22, targetMin: 7, infWaitMs: 46000, social: 1.54, goal: "jackets",
      catReward: 1.7, infReward: 0.64, infViralSec: 300,
      boosts: [
        { id: "atrium", title: "Atrium crowd", flavor: "Shoppers spill in from the corridor.", kind: "customers", customers: 1.52, catReward: 1.22 },
        { id: "opening", title: "Mall opening gift", flavor: "The centre manager sent a welcome envelope.", kind: "cash", cash: 420 },
      ],
    },
    {
      id: 5, name: "Flagship store", look: "flagship",
      cats: ["socks", "shirts", "jeans", "underwear", "earrings", "jewelry", "bags", "shoes", "jackets", "watches"],
      slots: { socks: 6, shirts: 5, jeans: 4, underwear: 4, earrings: 3, jewelry: 3, bags: 3, shoes: 4, jackets: 4, watches: 3 },
      grant: 140, base: 0.68, growth: 1.15, scale: 2.9, tap: 0.86,
      pickCd: 22000, readyValue: 2200, readyFill: 22, targetMin: 8, infWaitMs: 52000, social: 1.76, goal: "watches",
      catReward: 2.45, infReward: 0.96, infViralSec: 360,
      boosts: [
        { id: "skylight", title: "Skyline windows", flavor: "The city lights the new collection.", kind: "customers", customers: 1.54, catCd: 0.86 },
        { id: "vip", title: "VIP welcome", flavor: "A gold card and a quiet hello at the door.", kind: "cash", cash: 640 },
      ],
    },
  ];
  return { LEVELS };
});
