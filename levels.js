// All game content: the 20 places, what they sell, the designs, gifts and team.
// logic.js reads this file and holds every rule. `RENT` is set by tools/balance.js, so run that after changing numbers.
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.LIUULevels = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  // Departments. `i` is a picture in pack.webp. `price` is what the first design costs a customer. Each has four designs, and every next one sells for more.
  // A design is drawn either as a garment {k: kind, c: colour, p: print, a: accent} or as a picture {i, tint}.
  const CATS = {
    socks: { name: "Socks", i: "socks", price: 4, style: "cozy", one: "socks", designs: [["Odd pair", { k: "sock", c: "#5fa8d8", p: "stripe", a: "#fff0dc" }], ["Lucky dots", { k: "sock", c: "#ef6f8f", p: "dots", a: "#ffe07a" }], ["Cloud socks", { k: "sock", c: "#b79cf0", p: "stripe", a: "#fff6e6" }], ["Golden toes", { k: "sock", c: "#f0b93a", p: "dots", a: "#fff6d0" }]] },
    shirts: { name: "Shirts", i: "t-shirt", price: 12, style: "street", one: "a shirt", designs: [["House tee", { k: "tee", c: "#f0eadf", p: "heart", a: "#ef4f74" }], ["Stripe shirt", { k: "tee", c: "#5aa0d8", p: "stripe", a: "#ffffff" }], ["Shop cat tee", { k: "tee", c: "#ffcf5a", p: "cat", a: "#3a2a4a" }], ["Star tee", { k: "shirt", c: "#8a5ae0", p: "star", a: "#ffe07a" }]] },
    hats: { name: "Hats", i: "womans-hat", price: 15, style: "street", one: "a hat", designs: [["Corner cap", { i: "billed-cap" }], ["Sunday hat", { i: "womans-hat" }], ["Graduate", { i: "graduation-cap" }], ["Top hat", { i: "top-hat" }]] },
    scarves: { name: "Scarves", i: "scarf", price: 14, style: "cozy", one: "a scarf", designs: [["Warm scarf", { i: "scarf" }], ["Mint scarf", { i: "scarf", tint: "#2fb79a" }], ["Soft gloves", { i: "gloves" }], ["Royal scarf", { i: "scarf", tint: "#8a5ae0" }]] },
    pyjamas: { name: "Pyjamas", i: "teddy-bear", price: 25, style: "cozy", one: "pyjamas", designs: [["Nap set", { k: "knit", c: "#9fc8e8" }], ["Dotty pyjamas", { k: "shirt", c: "#f5a3bd", p: "dots", a: "#ffffff" }], ["Moon robe", { i: "kimono" }], ["Silk dream", { k: "gown", c: "#b79cf0", p: "flower", a: "#ffffff" }]] },
    custom: { name: "Tailoring", i: "thread", price: 30, style: "street", one: "a jacket", designs: [["Neat hem", { i: "sewing-needle" }], ["Bow repair", { i: "ribbon" }], ["Hand-cut jacket", { k: "coat", c: "#4a8a6a" }], ["Golden thread", { i: "thread", tint: "#f0b020" }]] },
    jeans: { name: "Jeans", i: "jeans", price: 35, style: "street", one: "jeans", designs: [["Straight jeans", { k: "jeans", c: "#4a78b8" }], ["Light jeans", { k: "jeans", c: "#8ab4dc" }], ["Night jeans", { k: "jeans", c: "#333a5c" }], ["Rose jeans", { k: "jeans", c: "#d86a8c" }]] },
    undies: { name: "Underwear", i: "briefs", price: 12, style: "cozy", one: "underwear", designs: [["Cotton set", { k: "boxers", c: "#8ec9e8", p: "stripe", a: "#ffffff" }], ["Heart set", { k: "boxers", c: "#f58aa8", p: "hearts", a: "#ffffff" }], ["Lace cami", { k: "cami", c: "#f6d5dd" }], ["Midnight silk", { k: "cami", c: "#4a3a78" }]] },
    shoes: { name: "Shoes", i: "high-heeled-shoe", price: 60, style: "street", one: "shoes", designs: [["City sneakers", { i: "running-shoe" }], ["Ballet flats", { i: "ballet-shoes" }], ["Red boots", { i: "womans-boot" }], ["Ruby heels", { i: "high-heeled-shoe" }]] },
    shades: { name: "Sunglasses", i: "sunglasses", price: 45, style: "street", one: "sunglasses", designs: [["Clear frames", { i: "glasses" }], ["Street shades", { i: "sunglasses" }], ["Rose shades", { i: "glasses", tint: "#ef4f74" }], ["Gold shades", { i: "glasses", tint: "#f0b020" }]] },
    dresses: { name: "Dresses", i: "dress", price: 80, style: "elegant", one: "a dress", designs: [["Blue sundress", { i: "dress" }], ["Flower dress", { k: "dress", c: "#ef6f8f", p: "flower", a: "#ffffff" }], ["Sari wrap", { i: "sari" }], ["Little black dress", { k: "dress", c: "#3a3044", p: "pin", a: "#c8a0e0" }]] },
    bags: { name: "Bags", i: "handbag", price: 120, style: "elegant", one: "a bag", designs: [["Coin purse", { i: "purse" }], ["Day bag", { i: "backpack" }], ["Evening clutch", { i: "clutch-bag" }], ["The Joo bag", { i: "handbag", tint: "#e0357a" }]] },
    earrings: { name: "Earrings", i: "glowing-star", price: 90, style: "elegant", one: "earrings", designs: [["Star studs", { i: "glowing-star" }], ["Heart drops", { i: "red-heart" }], ["Butterfly pair", { i: "butterfly" }], ["Sparkle set", { i: "sparkles" }]] },
    jewelry: { name: "Jewelry", i: "ring", price: 250, style: "elegant", one: "a ring", designs: [["Bead string", { i: "prayer-beads" }], ["Promise ring", { i: "ring" }], ["Blue diamond", { i: "gem-stone" }], ["Pink diamond", { i: "gem-stone", tint: "#f0409a" }]] },
    jackets: { name: "Jackets", i: "coat", price: 150, style: "street", one: "a coat", designs: [["Camel coat", { i: "coat" }], ["Denim jacket", { k: "coat", c: "#4a78b8" }], ["White blazer", { i: "lab-coat" }], ["Cherry trench", { k: "coat", c: "#c03050" }]] },
    perfume: { name: "Perfume", i: "lotion-bottle", price: 110, style: "elegant", one: "perfume", designs: [["Pink mist", { i: "lotion-bottle" }], ["Rose water", { i: "rose" }], ["Hibiscus", { i: "hibiscus" }], ["Blue night", { i: "lotion-bottle", tint: "#4a6ae0" }]] },
    watches: { name: "Watches", i: "watch", price: 600, style: "elegant", one: "a watch", designs: [["Daily watch", { i: "watch" }], ["Sport timer", { i: "stopwatch" }], ["Rose watch", { i: "watch", tint: "#ef5f8a" }], ["Gold watch", { i: "watch", tint: "#f0b020" }]] },
    swim: { name: "Swimwear", i: "one-piece-swimsuit", price: 180, style: "street", one: "swimwear", designs: [["Splash shorts", { i: "shorts" }], ["Pool suit", { i: "one-piece-swimsuit" }], ["Dotty bikini", { i: "bikini" }], ["Pearl suit", { i: "one-piece-swimsuit", tint: "#2fb7c8" }]] },
    couture: { name: "Couture", i: "sparkles", price: 3000, style: "elegant", one: "a gown", designs: [["Ivory gown", { k: "gown", c: "#f3e6d4" }], ["Ruby gown", { k: "gown", c: "#c8284e" }], ["Ocean gown", { k: "gown", c: "#2a8fb0" }], ["Midnight gown", { k: "gown", c: "#2c2450" }]] },
    tiaras: { name: "Tiaras", i: "crown", price: 9000, style: "elegant", one: "a tiara", designs: [["Ribbon crown", { i: "ribbon" }], ["Gold crown", { i: "crown" }], ["Ruby crown", { i: "crown", tint: "#ef4f74" }], ["Crown of Joo", { i: "crown", tint: "#8a5ae0" }]] },
  };

  // Gift choices at the start of a level. They stay with the player for the whole climb.
  // kind: price, crowd (visitors), patience, tips, stock (cheaper boxes), buzz (longer buzz), cash (once)
  const B = (id, i, title, flavor, kind, n) => ({ id, i, title, flavor, kind, n });
  const LEVELS = [
    { name: "Cardboard corner", icon: "package", cats: ["socks", "shirts"], min: 2, extra: ["serve", 12],
      story: "No home, no money. Just a cardboard sign, a box of odd socks and one very loyal cat.",
      boosts: [B("mom", "love-letter", "Mom's envelope", "All she could spare. Buy more socks with it.", "cash", 1), B("dad", "t-shirt", "Dad's folded shirts", "He folded them himself. People pay a little more for neat.", "price", 0.1)] },
    { name: "Park bench", icon: "deciduous-tree", cats: ["socks", "shirts", "hats"], min: 3, extra: ["photo", 1],
      story: "A sunny bench and an old suitcase. People stop, smile, and sometimes they buy.",
      boosts: [B("smile", "handshake", "A friendly smile", "Say hello and they wait longer at the till.", "patience", 0.3), B("sun", "sun", "Sunny spot", "Everybody walks past here.", "crowd", 0.12)] },
    { name: "Laundromat", icon: "soap", cats: ["socks", "pyjamas", "scarves"], min: 4, extra: ["serve", 30],
      story: "The owner lets you sleep by the warm dryers. Every lost sock is new stock.",
      boosts: [B("coins", "coin", "Coin tray", "Quick change, happy faces, bigger tips.", "tips", 0.5), B("dryer", "fire", "Warm dryers", "It is raining outside, so they come in.", "crowd", 0.12)] },
    { name: "Broken room", icon: "ladder", cats: ["socks", "shirts", "hats", "scarves"], min: 5, extra: ["design", 2],
      story: "Your first key! The roof leaks, the wall is cracked, and it is all yours.",
      boosts: [B("fix", "toolbox", "Fix it yourself", "Saved money buys more cloth.", "stock", 0.1), B("bucket", "bucket", "Bucket fashion", "The leak became a story people tell.", "crowd", 0.12)] },
    { name: "Cozy attic", icon: "teddy-bear", cats: ["socks", "shirts", "pyjamas", "custom"], min: 5, extra: ["film", 1],
      story: "A dry roof, a real bed and a sewing machine. The brand finally has a proper sign.",
      boosts: [B("sewing", "thread", "Grandma's thread", "Better seams, better prices.", "price", 0.12), B("blog", "camera", "First photo blog", "Cat photos are talked about for longer.", "buzz", 0.3)] },
    { name: "Studio apartment", icon: "couch-and-lamp", cats: ["shirts", "jeans", "scarves", "custom"], min: 6, extra: ["serve", 60],
      story: "One room, big windows, no leaks. Orders are piling up on the couch.",
      boosts: [B("post", "package", "Post office deal", "They bring your boxes for less.", "stock", 0.1), B("loan", "money-bag", "Aunt's small loan", "Pay her back in smiles.", "cash", 1.5)] },
    { name: "Garage workshop", icon: "toolbox", cats: ["shirts", "jeans", "shoes", "hats", "custom"], min: 6, extra: ["staff", 4],
      story: "All the great brands started in a garage. Yours has better shoes.",
      boosts: [B("machine", "thread", "Second machine", "Cleaner cuts that sell for more.", "price", 0.12), B("supplier", "delivery-truck", "Supplier discount", "Full boxes at a better price.", "stock", 0.12)] },
    { name: "Corner stall", icon: "basket", cats: ["socks", "shirts", "jeans", "undies", "hats"], min: 7, extra: ["film", 2],
      story: "A real stall on a real street, with flowers and a till that goes ding.",
      boosts: [B("bell", "bellhop-bell", "Shiny new till", "The till rings and people tip.", "tips", 0.6), B("flowers", "bouquet", "Flowers by the door", "They stop for the roses and step inside.", "crowd", 0.15)] },
    { name: "Fashion truck", icon: "delivery-truck", cats: ["shirts", "jeans", "shoes", "shades", "hats"], min: 7, extra: ["design", 3],
      story: "The shop has wheels now. The whole city is your street corner.",
      boosts: [B("radar", "magnet", "Trend radar", "You always sew what people like.", "price", 0.12), B("horn", "megaphone", "Musical horn", "They hear you coming.", "crowd", 0.15)] },
    { name: "High street shop", icon: "shopping-bags", cats: ["shirts", "jeans", "shoes", "bags", "dresses"], min: 8, extra: ["serve", 120],
      story: "Four walls, a front door, and your name above the window.",
      boosts: [B("window", "light-bulb", "Window display", "The street can see the new looks.", "crowd", 0.15), B("loyalty", "credit-card", "Loyalty cards", "Regulars happily wait their turn.", "patience", 0.4)] },
    { name: "LIUU JOO boutique", icon: "sparkles", cats: ["shirts", "jeans", "undies", "bags", "earrings", "jewelry"], min: 8, extra: ["film", 2],
      story: "Velvet, marble and a neon sign. This is where people start to whisper the name.",
      boosts: [B("shout", "megaphone", "Influencer shout-out", "Every post is shared for longer.", "buzz", 0.4), B("velvet", "ribbon", "Velvet curtains", "It simply feels expensive.", "price", 0.15)] },
    { name: "Mall store", icon: "shopping-cart", cats: ["shirts", "shoes", "jackets", "bags", "shades", "jewelry"], min: 8, extra: ["staff", 8],
      story: "Right next to the escalator. Everyone goes past, and nobody leaves without a bag.",
      boosts: [B("atrium", "busts-in-silhouette", "Atrium crowd", "Shoppers spill in all day.", "crowd", 0.15), B("opening", "wrapped-gift", "Mall opening gift", "The manager sent an envelope.", "cash", 2)] },
    { name: "Design atelier", icon: "artist-palette", cats: ["custom", "jackets", "dresses", "bags", "shoes", "perfume"], min: 9, extra: ["design", 3],
      story: "No more buying stock. From today, every piece is drawn, cut and sewn by LIUU JOO.",
      boosts: [B("pattern", "straight-ruler", "Perfect patterns", "No scrap of cloth is wasted.", "stock", 0.12), B("muse", "butterfly", "A new muse", "New ideas people pay for.", "price", 0.15)] },
    { name: "Flagship store", icon: "trophy", cats: ["jackets", "shoes", "bags", "dresses", "jewelry", "watches"], min: 9, extra: ["film", 3],
      story: "The biggest windows on the avenue. The city lights look good on the coats.",
      boosts: [B("skyline", "crescent-moon", "Skyline windows", "The city lights the collection.", "crowd", 0.15), B("vip", "key", "VIP welcome", "A gold card, a quiet hello, a large tip.", "tips", 0.8)] },
    { name: "Grand department store", icon: "shopping-bags", cats: ["jackets", "dresses", "shoes", "bags", "perfume", "watches"], min: 9, extra: ["serve", 150],
      story: "A glass dome, a marble staircase, and a whole floor with your name on it.",
      boosts: [B("stairs", "chart-increasing", "Grand staircase", "Everybody wants to walk up it.", "crowd", 0.15), B("gloves", "gloves", "White-glove service", "Gift wrapping makes it worth more.", "price", 0.15)] },
    { name: "Beach resort", icon: "umbrella-on-ground", cats: ["swim", "shades", "perfume", "bags", "jewelry", "watches"], min: 10, extra: ["photo", 3],
      story: "The summer collection has its own island. The cat has its own sunbed.",
      boosts: [B("cocktail", "tropical-drink", "Free drinks", "Nobody minds waiting with a drink.", "patience", 0.5), B("shells", "four-leaf-clover", "Lucky shells", "A shell on every label.", "price", 0.15)] },
    { name: "Paris maison", icon: "framed-picture", cats: ["dresses", "couture", "perfume", "bags", "jewelry", "watches"], min: 10, extra: ["film", 3],
      story: "Gold mirrors, tall windows, and the tower in the distance. Bonjour, LIUU JOO.",
      boosts: [B("atelier", "scissors", "Petites mains", "Forty of the best hands in Paris.", "price", 0.18), B("salon", "bottle-with-popping-cork", "Private salon", "They tip in old money.", "tips", 1)] },
    { name: "Fashion week", icon: "movie-camera", cats: ["couture", "jackets", "dresses", "shoes", "shades", "jewelry"], min: 10, extra: ["show", 2],
      story: "Lights down, music up. The whole front row is wearing your coats.",
      boosts: [B("front", "admission-tickets", "Front row seats", "Everyone wants to be there.", "crowd", 0.18), B("cover", "newspaper", "Magazine cover", "The cat got the cover.", "buzz", 0.6)] },
    { name: "Skyline headquarters", icon: "rocket", cats: ["couture", "watches", "perfume", "bags", "jewelry", "shoes"], min: 11, extra: ["staff", 16],
      story: "The top floor. From here you can almost see the old cardboard corner.",
      boosts: [B("heli", "helicopter", "Express helicopter", "Boxes land on the roof for less.", "stock", 0.15), B("shares", "chart-increasing", "The shares go up", "The name alone is worth more.", "price", 0.2)] },
    { name: "House of LIUU JOO", icon: "castle", cats: ["couture", "dresses", "jewelry", "watches", "perfume", "tiaras"], min: 12, extra: ["serve", 200],
      story: "A palace with your name in gold. From a cardboard box to this. The cat wears the crown.",
      boosts: [B("crownb", "crown", "The crown collection", "Royalty shops here.", "price", 0.2), B("legacy", "red-heart", "Made with love", "Everyone can tell, and they tell their friends.", "crowd", 0.2)] },
  ];
  // What the next place costs. Filled in by tools/balance.js so that each place lasts about `min` minutes.
  const RENT = [/*RENT*/200, 430, 1800, 2600, 4800, 9600, 23000, 74000, 230000, 620000, 2500000, 4000000, 4600000, 16000000, 23000000, 32000000, 190000000, 260000000, 370000000, 1400000000/*END*/];
  LEVELS.forEach((l, i) => { l.id = i + 1; l.rent = RENT[i] || 150 * Math.pow(2.5, i); });

  // Hired once, trained up to level 5, and they move along with you.
  const STAFF = [
    { id: "cashier", i: "bellhop-bell", name: "Cashier", desc: "Works the till, so you don't have to.", up: "Faster at the till", from: 2 },
    { id: "stocker", i: "package", name: "Stock clerk", desc: "Orders new boxes when a rack runs low. Uses your cash.", up: "Refills sooner", from: 3 },
    { id: "photographer", i: "camera", name: "Photographer", desc: "Photos and posts bring crowds for longer.", up: "+20% longer buzz", from: 5 },
    { id: "greeter", i: "handshake", name: "Greeter", desc: "Says hello at the door. Customers wait longer.", up: "+25% patience", from: 6 },
    { id: "stylist", i: "scissors", name: "Stylist", desc: "Helps people find a second thing they like.", up: "More pieces per customer", from: 8 },
    { id: "manager", i: "chart-increasing", name: "Manager", desc: "Runs the shop better while you are away.", up: "+10% away sales, +1 hour", from: 10 },
  ];
  // Fashion show themes: looks of the right style score higher.
  const THEMES = [{ style: "cozy", name: "Cozy night" }, { style: "street", name: "City streets" }, { style: "elegant", name: "Gala evening" }];
  const INFLUENCERS = ["@tinyhanger", "@stallstar", "@blockpartyfit", "@mallmuse", "@flagshipfit"];
  return { LEVELS, CATS, STAFF, THEMES, INFLUENCERS };
});
