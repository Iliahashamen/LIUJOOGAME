// The playable levels, in unlock order. logic.js reads this list, so the level count is LEVELS.length.
// To add level 4: append one entry with the next id, name, look, cats, slots, boosts, and pacing;
// add room4.js, a CAST/LIGHT visitor in actors.js, the album sheet in ui.js, and the room file in sw.js.
// Keep the three shipped levels as they are. An old save keeps its stage when a new level is appended,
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
      grant: 8, base: 0.18, growth: 1.16, scale: 1,
      pickCd: 10000, readyValue: 240, targetMin: 4, infWaitMs: 28000, social: 1,
      boosts: [
        { id: "mom", title: "$100 from Mom", flavor: "A warm envelope for the new shop.", kind: "cash", cash: 100 },
        { id: "dad", title: "2 shirts from Dad", flavor: "He folded them himself. Twice.", kind: "shirts" },
      ],
    },
    {
      id: 2, name: "Corner stall", look: "stall",
      cats: ["socks", "shirts", "jeans", "underwear"],
      slots: { socks: 6, shirts: 4, jeans: 4, underwear: 3 },
      grant: 22, base: 0.28, growth: 1.15, scale: 1.25,
      pickCd: 13000, readyValue: 520, targetMin: 5, infWaitMs: 34000, social: 1,
      boosts: [
        { id: "loan", title: "Aunt's small loan", flavor: "Pay her back in smiles, mostly.", kind: "cash", cash: 48 },
        { id: "supplier", title: "Supplier discount", flavor: "Boxes arrive a little cheaper.", kind: "discount", discount: 0.44 },
      ],
    },
    {
      id: 3, name: "LIUU JOO boutique", look: "boutique",
      cats: ["socks", "shirts", "jeans", "underwear", "earrings", "jewelry", "bags"],
      slots: { socks: 6, shirts: 5, jeans: 4, underwear: 4, earrings: 3, jewelry: 3, bags: 3 },
      grant: 40, base: 0.4, growth: 1.14, scale: 1.5,
      pickCd: 16000, readyValue: 980, targetMin: 6, infWaitMs: 40000, social: 1,
      boosts: [
        { id: "shout", title: "Influencer shout-out", flavor: "One cute post, more footsteps.", kind: "customers", customers: 1.32, catReward: 1.2 },
        { id: "window", title: "Window display", flavor: "The street can see the new looks.", kind: "flat", flat: 0.55, catCd: 0.9 },
      ],
    },
  ];
  return { LEVELS };
});
