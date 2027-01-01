// All game content: the 20 levels, departments, designs, boosts, team, perks and awards.
// logic.js reads this file and holds every rule. `hard` is set by tools/balance.js, so run that after changing numbers.
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.LIUULevels = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // Departments. `i` is a picture in pack.webp. Each has four designs, common to legendary.
  // A design is drawn either as a garment {k: kind, c: colour, p: print, a: accent} or as a picture {i, tint}.
  const CATS = {
    socks: { name: "Socks", i: "socks", designs: [["Odd pair", { k: "sock", c: "#5fa8d8", p: "stripe", a: "#fff0dc" }], ["Lucky dots", { k: "sock", c: "#ef6f8f", p: "dots", a: "#ffe07a" }], ["Cloud socks", { k: "sock", c: "#b79cf0", p: "stripe", a: "#fff6e6" }], ["Golden toes", { k: "sock", c: "#f0b93a", p: "dots", a: "#fff6d0" }]] },
    shirts: { name: "Shirts", i: "t-shirt", designs: [["House tee", { k: "tee", c: "#f0eadf", p: "heart", a: "#ef4f74" }], ["Stripe shirt", { k: "tee", c: "#5aa0d8", p: "stripe", a: "#ffffff" }], ["Shop cat tee", { k: "tee", c: "#ffcf5a", p: "cat", a: "#3a2a4a" }], ["Star tee", { k: "shirt", c: "#8a5ae0", p: "star", a: "#ffe07a" }]] },
    hats: { name: "Hats", i: "womans-hat", designs: [["Corner cap", { i: "billed-cap" }], ["Sunday hat", { i: "womans-hat" }], ["Graduate", { i: "graduation-cap" }], ["Top hat", { i: "top-hat" }]] },
    scarves: { name: "Scarves", i: "scarf", designs: [["Warm scarf", { i: "scarf" }], ["Mint scarf", { i: "scarf", tint: "#2fb79a" }], ["Soft gloves", { i: "gloves" }], ["Royal scarf", { i: "scarf", tint: "#8a5ae0" }]] },
    pyjamas: { name: "Pyjamas", i: "teddy-bear", designs: [["Nap set", { k: "knit", c: "#9fc8e8" }], ["Dotty pyjamas", { k: "shirt", c: "#f5a3bd", p: "dots", a: "#ffffff" }], ["Moon robe", { i: "kimono" }], ["Silk dream", { k: "gown", c: "#b79cf0", p: "flower", a: "#ffffff" }]] },
    custom: { name: "Tailoring", i: "thread", designs: [["Neat hem", { i: "sewing-needle" }], ["Bow repair", { i: "ribbon" }], ["Hand-cut jacket", { k: "coat", c: "#4a8a6a" }], ["Golden thread", { i: "thread", tint: "#f0b020" }]] },
    jeans: { name: "Jeans", i: "jeans", designs: [["Straight jeans", { k: "jeans", c: "#4a78b8" }], ["Light jeans", { k: "jeans", c: "#8ab4dc" }], ["Night jeans", { k: "jeans", c: "#333a5c" }], ["Rose jeans", { k: "jeans", c: "#d86a8c" }]] },
    undies: { name: "Underwear", i: "briefs", designs: [["Cotton set", { k: "boxers", c: "#8ec9e8", p: "stripe", a: "#ffffff" }], ["Heart set", { k: "boxers", c: "#f58aa8", p: "hearts", a: "#ffffff" }], ["Lace cami", { k: "cami", c: "#f6d5dd" }], ["Midnight silk", { k: "cami", c: "#4a3a78" }]] },
    shoes: { name: "Shoes", i: "high-heeled-shoe", designs: [["City sneakers", { i: "running-shoe" }], ["Ballet flats", { i: "ballet-shoes" }], ["Red boots", { i: "womans-boot" }], ["Ruby heels", { i: "high-heeled-shoe" }]] },
    shades: { name: "Sunglasses", i: "sunglasses", designs: [["Clear frames", { i: "glasses" }], ["Street shades", { i: "sunglasses" }], ["Rose shades", { i: "glasses", tint: "#ef4f74" }], ["Gold shades", { i: "glasses", tint: "#f0b020" }]] },
    dresses: { name: "Dresses", i: "dress", designs: [["Blue sundress", { i: "dress" }], ["Flower dress", { k: "dress", c: "#ef6f8f", p: "flower", a: "#ffffff" }], ["Sari wrap", { i: "sari" }], ["Little black dress", { k: "dress", c: "#3a3044", p: "pin", a: "#c8a0e0" }]] },
    bags: { name: "Bags", i: "handbag", designs: [["Coin purse", { i: "purse" }], ["Day bag", { i: "backpack" }], ["Evening clutch", { i: "clutch-bag" }], ["The Joo bag", { i: "handbag", tint: "#e0357a" }]] },
    earrings: { name: "Earrings", i: "glowing-star", designs: [["Star studs", { i: "glowing-star" }], ["Heart drops", { i: "red-heart" }], ["Butterfly pair", { i: "butterfly" }], ["Sparkle set", { i: "sparkles" }]] },
    jewelry: { name: "Jewelry", i: "ring", designs: [["Bead string", { i: "prayer-beads" }], ["Promise ring", { i: "ring" }], ["Blue diamond", { i: "gem-stone" }], ["Pink diamond", { i: "gem-stone", tint: "#f0409a" }]] },
    jackets: { name: "Jackets", i: "coat", designs: [["Camel coat", { i: "coat" }], ["Denim jacket", { k: "coat", c: "#4a78b8" }], ["White blazer", { i: "lab-coat" }], ["Cherry trench", { k: "coat", c: "#c03050" }]] },
    perfume: { name: "Perfume", i: "lotion-bottle", designs: [["Pink mist", { i: "lotion-bottle" }], ["Rose water", { i: "rose" }], ["Hibiscus", { i: "hibiscus" }], ["Blue night", { i: "lotion-bottle", tint: "#4a6ae0" }]] },
    watches: { name: "Watches", i: "watch", designs: [["Daily watch", { i: "watch" }], ["Sport timer", { i: "stopwatch" }], ["Rose watch", { i: "watch", tint: "#ef5f8a" }], ["Gold watch", { i: "watch", tint: "#f0b020" }]] },
    swim: { name: "Swimwear", i: "one-piece-swimsuit", designs: [["Splash shorts", { i: "shorts" }], ["Pool suit", { i: "one-piece-swimsuit" }], ["Dotty bikini", { i: "bikini" }], ["Pearl suit", { i: "one-piece-swimsuit", tint: "#2fb7c8" }]] },
    couture: { name: "Couture", i: "sparkles", designs: [["Ivory gown", { k: "gown", c: "#f3e6d4" }], ["Ruby gown", { k: "gown", c: "#c8284e" }], ["Ocean gown", { k: "gown", c: "#2a8fb0" }], ["Midnight gown", { k: "gown", c: "#2c2450" }]] },
    tiaras: { name: "Tiaras", i: "crown", designs: [["Ribbon crown", { i: "ribbon" }], ["Gold crown", { i: "crown" }], ["Ruby crown", { i: "crown", tint: "#ef4f74" }], ["Crown of Joo", { i: "crown", tint: "#8a5ae0" }]] },
  };
  const RARITY = [
    { name: "Common", color: "#7aa35a", bonus: 0.1 }, { name: "Rare", color: "#3f93dd", bonus: 0.25 },
    { name: "Epic", color: "#9b63ea", bonus: 0.6 }, { name: "Legendary", color: "#f0a020", bonus: 1.5 },
  ];

  // Gift choices at the start of a level. They stay with the player for the whole climb.
  // kind: income, tap, cost (share off prices), tips, speed (deliveries), luck, cat, fans, cash (minutes of the level, once)
  const B = (id, i, title, flavor, kind, n) => ({ id, i, title, flavor, kind, n });
  const LEVELS = [
    { name: "Cardboard corner", icon: "package", cats: ["socks", "shirts"], min: 1.6, goal: 5, extra: ["serve", 10],
      story: "No home, no money. Just a cardboard sign, a box of odd socks and one very loyal cat.",
      boosts: [B("mom", "love-letter", "Mom's envelope", "All she could spare. It gets you going.", "cash", 2), B("dad", "t-shirt", "Dad's folded shirts", "He folded them himself. Twice.", "income", 0.3)] },
    { name: "Park bench", icon: "deciduous-tree", cats: ["socks", "shirts", "hats"], min: 3, goal: 8, extra: ["photo", 1],
      story: "A sunny bench and an old suitcase. People stop, smile, and sometimes they buy.",
      boosts: [B("smile", "handshake", "A friendly smile", "Regulars tip better.", "tips", 0.5), B("sun", "sun", "Sunny spot", "Everybody walks past here.", "income", 0.3)] },
    { name: "Laundromat", icon: "soap", cats: ["socks", "pyjamas", "scarves"], min: 5, goal: 10, extra: ["serve", 30],
      story: "The owner lets you sleep by the warm dryers. Every lost sock is new stock.",
      boosts: [B("coins", "coin", "Coin tray", "Faster hands at the counter.", "tap", 0.5), B("dryer", "fire", "Warm dryers", "Everything sells better warm.", "income", 0.35)] },
    { name: "Broken room", icon: "ladder", cats: ["socks", "shirts", "hats", "scarves"], min: 6, goal: 10, extra: ["pick", 3],
      story: "Your first key! The roof leaks, the wall is cracked, and it is all yours.",
      boosts: [B("fix", "toolbox", "Fix it yourself", "Everything costs less.", "cost", 0.06), B("bucket", "bucket", "Bucket fashion", "The leak became a trend.", "income", 0.4)] },
    { name: "Cozy attic", icon: "teddy-bear", cats: ["socks", "shirts", "pyjamas", "custom"], min: 7, goal: 15, extra: ["film", 1],
      story: "A dry roof, a real bed and a sewing machine. The brand finally has a proper sign.",
      boosts: [B("sewing", "thread", "Grandma's thread", "Better seams, better prices.", "income", 0.4), B("blog", "camera", "First photo blog", "The cat is a natural.", "cat", 0.6)] },
    { name: "Studio apartment", icon: "couch-and-lamp", cats: ["shirts", "jeans", "scarves", "custom"], min: 8, goal: 15, extra: ["serve", 60],
      story: "One room, big windows, no leaks. Orders are piling up on the couch.",
      boosts: [B("post", "package", "Post office deal", "Deliveries come faster.", "speed", 0.12), B("loan", "money-bag", "Aunt's small loan", "Pay her back in smiles.", "cash", 3)] },
    { name: "Garage workshop", icon: "toolbox", cats: ["shirts", "jeans", "shoes", "hats", "custom"], min: 9, goal: 15, extra: ["staff", 4],
      story: "All the great brands started in a garage. Yours has better shoes.",
      boosts: [B("machine", "thread", "Second machine", "Twice the noise, twice the shirts.", "income", 0.5), B("supplier", "delivery-truck", "Supplier discount", "Boxes arrive a little cheaper.", "cost", 0.06)] },
    { name: "Corner stall", icon: "basket", cats: ["socks", "shirts", "jeans", "undies", "hats"], min: 10, goal: 20, extra: ["film", 2],
      story: "A real stall on a real street, with flowers and a till that goes ding.",
      boosts: [B("bell", "bellhop-bell", "Shiny new till", "Serving pays more.", "tap", 0.6), B("flowers", "bouquet", "Flowers by the door", "They stop for the roses.", "income", 0.5)] },
    { name: "Fashion truck", icon: "delivery-truck", cats: ["shirts", "jeans", "shoes", "shades", "hats"], min: 11, goal: 20, extra: ["pick", 5],
      story: "The shop has wheels now. The whole city is your street corner.",
      boosts: [B("radar", "magnet", "Trend radar", "Rarer finds in every delivery.", "luck", 0.25), B("horn", "megaphone", "Musical horn", "They hear you coming.", "income", 0.55)] },
    { name: "High street shop", icon: "shopping-bags", cats: ["shirts", "jeans", "shoes", "bags", "dresses"], min: 12, goal: 25, extra: ["serve", 120],
      story: "Four walls, a front door, and your name above the window.",
      boosts: [B("window", "light-bulb", "Window display", "The street can see the new looks.", "income", 0.6), B("loyalty", "credit-card", "Loyalty cards", "Happy customers tip more.", "tips", 0.8)] },
    { name: "LIUU JOO boutique", icon: "sparkles", cats: ["shirts", "jeans", "undies", "bags", "earrings", "jewelry"], min: 13, goal: 25, extra: ["film", 2],
      story: "Velvet, marble and a neon sign. This is where people start to whisper the name.",
      boosts: [B("shout", "megaphone", "Influencer shout-out", "One cute post, more footsteps.", "fans", 0.6), B("velvet", "ribbon", "Velvet curtains", "It simply feels expensive.", "income", 0.6)] },
    { name: "Mall store", icon: "shopping-cart", cats: ["shirts", "shoes", "jackets", "bags", "shades", "jewelry"], min: 14, goal: 25, extra: ["staff", 12],
      story: "Right next to the escalator. Everyone goes past, and nobody leaves without a bag.",
      boosts: [B("atrium", "busts-in-silhouette", "Atrium crowd", "Shoppers spill in all day.", "income", 0.7), B("opening", "wrapped-gift", "Mall opening gift", "The manager sent an envelope.", "cash", 4)] },
    { name: "Design atelier", icon: "artist-palette", cats: ["custom", "jackets", "dresses", "bags", "shoes", "perfume"], min: 15, goal: 30, extra: ["pick", 8],
      story: "No more buying stock. From today, every piece is drawn, cut and sewn by LIUU JOO.",
      boosts: [B("pattern", "straight-ruler", "Perfect patterns", "No scrap is wasted.", "cost", 0.07), B("muse", "butterfly", "A new muse", "Ideas come faster.", "speed", 0.15)] },
    { name: "Flagship store", icon: "trophy", cats: ["jackets", "shoes", "bags", "dresses", "jewelry", "watches"], min: 16, goal: 30, extra: ["film", 3],
      story: "The biggest windows on the avenue. The city lights look good on the coats.",
      boosts: [B("skyline", "crescent-moon", "Skyline windows", "The city lights the collection.", "income", 0.8), B("vip", "key", "VIP welcome", "A gold card and a quiet hello.", "tips", 1)] },
    { name: "Grand department store", icon: "shopping-bags", cats: ["jackets", "dresses", "shoes", "bags", "perfume", "watches"], min: 17, goal: 35, extra: ["serve", 200],
      story: "A glass dome, a marble staircase, and a whole floor with your name on it.",
      boosts: [B("stairs", "chart-increasing", "Grand staircase", "Every step sells something.", "income", 0.8), B("gloves", "gloves", "White-glove service", "Serving pays much more.", "tap", 1)] },
    { name: "Beach resort", icon: "umbrella-on-ground", cats: ["swim", "shades", "hats", "shoes", "bags", "dresses"], min: 18, goal: 35, extra: ["photo", 5],
      story: "The summer collection has its own island. The cat has its own sunbed.",
      boosts: [B("cocktail", "tropical-drink", "Free drinks", "Relaxed people buy more.", "income", 0.9), B("shells", "four-leaf-clover", "Lucky shells", "Rarer finds in every delivery.", "luck", 0.35)] },
    { name: "Paris maison", icon: "framed-picture", cats: ["dresses", "couture", "perfume", "bags", "jewelry", "watches"], min: 19, goal: 40, extra: ["film", 4],
      story: "Gold mirrors, tall windows, and the tower in the distance. Bonjour, LIUU JOO.",
      boosts: [B("atelier", "scissors", "Petites mains", "Forty of the best hands in Paris.", "income", 1), B("salon", "bottle-with-popping-cork", "Private salon", "They tip in old money.", "tips", 1.2)] },
    { name: "Fashion week", icon: "movie-camera", cats: ["couture", "jackets", "dresses", "shoes", "shades", "jewelry"], min: 20, goal: 40, extra: ["photo", 6],
      story: "Lights down, music up. The whole front row is wearing your coats.",
      boosts: [B("front", "admission-tickets", "Front row seats", "Everyone wants to be there.", "income", 1), B("cover", "newspaper", "Magazine cover", "The cat got the cover.", "cat", 1.5)] },
    { name: "Skyline headquarters", icon: "rocket", cats: ["couture", "watches", "perfume", "bags", "jewelry", "shoes"], min: 22, goal: 45, extra: ["staff", 30],
      story: "The top floor. From here you can almost see the old cardboard corner.",
      boosts: [B("heli", "helicopter", "Express helicopter", "Deliveries land on the roof.", "speed", 0.18), B("shares", "chart-increasing", "The shares go up", "And up, and up.", "income", 1.2)] },
    { name: "House of LIUU JOO", icon: "castle", cats: ["couture", "dresses", "jewelry", "watches", "perfume", "tiaras"], min: 25, goal: 50, extra: ["serve", 300],
      story: "A palace with your name in gold. From a cardboard box to this. The cat wears the crown.",
      boosts: [B("crownb", "crown", "The crown collection", "Royalty shops here.", "income", 1.5), B("legacy", "red-heart", "Made with love", "Everyone can tell.", "tips", 2)] },
  ];
  // Filled in by tools/balance.js: how much each level's earnings are divided by, so it lasts about `min` minutes.
  const HARD = [/*HARD*/22.8, 291, 940, 2390, 9350, 19600, 60900, 150000, 375000, 3090000, 5110000, 17200000, 42000000, 77200000, 223000000, 1590000000, 1780000000, 11000000000, 23900000000, 34800000000/*END*/];
  // Brand strength an ordinary player has on arrival, from the same simulation.
  const BRAND = [/*BRAND*/1, 1.66, 6.46, 15.9, 38, 69.7, 86.2, 272, 497, 821, 8670, 19900, 42600, 80500, 256000, 425000, 994000, 5230000, 10900000, 22200000/*END2*/];
  LEVELS.forEach((l, i) => { l.id = i + 1; l.hard = HARD[i]; l.brand = BRAND[i]; });

  // Hired with cash, and they stay for the whole climb.
  const STAFF = [
    { id: "clerk", i: "bellhop-bell", name: "Shop clerk", desc: "Serves waiting customers for you, faster every level.", from: 1 },
    { id: "stylist", i: "scissors", name: "Stylist", desc: "+15% income from everything.", from: 2 },
    { id: "buyer", i: "package", name: "Buyer", desc: "Deliveries arrive 5% sooner.", from: 4 },
    { id: "photographer", i: "camera", name: "Photographer", desc: "Cat photos and viral posts pay 20% more.", from: 5 },
    { id: "host", i: "hot-beverage", name: "Host", desc: "Customers tip 20% more.", from: 7 },
    { id: "manager", i: "chart-increasing", name: "Manager", desc: "+20% income from everything.", from: 10 },
  ];
  // Bought with stars. Perks last forever, even after a new world tour.
  const PERKS = [
    { id: "fabric", i: "yarn", name: "Better fabric", desc: "+25% income", max: 50 },
    { id: "service", i: "handshake", name: "Warm service", desc: "+30% from serving and tips", max: 30 },
    { id: "bargain", i: "scissors", name: "Bargain hunter", desc: "3% off every department", max: 10 },
    { id: "express", i: "delivery-truck", name: "Express delivery", desc: "Deliveries 6% sooner", max: 8 },
    { id: "radar", i: "magnet", name: "Trend radar", desc: "More rare designs", max: 10 },
    { id: "night", i: "crescent-moon", name: "Night shift", desc: "Away time +1 hour and +5% pay", max: 10 },
    { id: "start", i: "rocket", name: "Head start", desc: "New levels open with +3 in the first department", max: 5 },
    { id: "famous", i: "black-cat", name: "Famous cat", desc: "Cat photos pay 40% more", max: 10 },
  ];
  // stat: what is counted. Each row is a run of targets, and every target pays stars.
  const AWARDS = [
    { id: "serve", i: "bellhop-bell", name: "People person", stat: "serves", text: "Serve # customers", steps: [25, 100, 400, 1500, 5000] },
    { id: "photo", i: "black-cat", name: "Cat model", stat: "photos", text: "Take # cat photos", steps: [3, 15, 50, 150] },
    { id: "film", i: "movie-camera", name: "Going viral", stat: "films", text: "Film # influencers", steps: [1, 10, 30, 100] },
    { id: "pick", i: "package", name: "Unboxing day", stat: "picks", text: "Open # deliveries", steps: [5, 25, 100, 300] },
    { id: "book", i: "artist-palette", name: "Collector", stat: "designs", text: "Own # different designs", steps: [5, 20, 40, 60, 80] },
    { id: "gift", i: "balloon", name: "Good catch", stat: "gifts", text: "Catch # balloons", steps: [3, 15, 50] },
    { id: "buy", i: "chart-increasing", name: "Always growing", stat: "buys", text: "Upgrade departments # times", steps: [50, 300, 1500, 5000] },
    { id: "move", i: "key", name: "Moving up", stat: "moves", text: "Move up # times", steps: [1, 4, 9, 14, 19] },
    { id: "combo", i: "fire", name: "On fire", stat: "combo", text: "Reach a ×# serving combo", steps: [2, 3] },
    { id: "show", i: "mirror-ball", name: "Runway star", stat: "shows", text: "Hold # fashion shows", steps: [1, 8, 25, 60] },
    { id: "thief", i: "rat", name: "Sock detective", stat: "thieves", text: "Catch # sock thieves", steps: [1, 10, 40] },
    { id: "vip", i: "key", name: "Gold card", stat: "vips", text: "Serve # VIPs", steps: [3, 20, 60] },
    { id: "tour", i: "globe-showing-europe-africa", name: "World tour", stat: "tours", text: "Finish # world tours", steps: [1, 3, 5] },
  ];
  const DAILY = [
    { i: "money-bag", text: "Cash", cash: 10 }, { i: "glowing-star", text: "2 stars", stars: 2 }, { i: "package", text: "2 deliveries", picks: 2 },
    { i: "money-bag", text: "Big cash", cash: 30 }, { i: "glowing-star", text: "4 stars", stars: 4 }, { i: "package", text: "3 deliveries", picks: 3 }, { i: "trophy", text: "10 stars", stars: 10 },
  ];
  const INFLUENCERS = ["@tinyhanger", "@stallstar", "@blockpartyfit", "@mallmuse", "@flagshipfit"];
  return { LEVELS, CATS, RARITY, STAFF, PERKS, AWARDS, DAILY, INFLUENCERS };
});
