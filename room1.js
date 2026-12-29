// Level 1: a small attic bedroom. Patched, crowded and warm.
(function (A) {
  "use strict";
  const { TAU, rng, dark, light, alpha, LOGO, wear, sock, stack, shoe, hang, spread } = A;
  const OAK = "#b9773f", PINE = "#d39a57", WALNUT = "#8a5230";

  function wallpaper(p, v) {
    const { W, F } = v;
    p.rect(0, 0, W, F, p.lin(0, 0, 0, F, "#e9cb8e", "#f3dcab", "#e8c78c"));
    p.stripes(0, 0, W, F, 22, 11, "rgba(214,164,96,.2)", true);
    const r = rng(12), c = p.c;
    for (let j = 0, y = 14; y < F; y += 23, j++) {
      for (let x = (j % 2) * 22 + 5.5; x < W + 10; x += 44) {
        p.at(x + (r() - 0.5) * 1.4, y + (r() - 0.5) * 1.4, 0.9 + r() * 0.12, () => {
          p.line("M0 9C1 5 0 3 0 0M0 6C-3 5 -5 3 -6 0M0 5C3 4 5 2 6 -1", "rgba(116,142,92,.62)", 1.1);
          p.fill("M-6 0C-9 -1 -9 -4 -8 -5C-5 -4 -5 -2 -6 0ZM6 -1C9 -2 9 -5 8 -6C5 -5 5 -3 6 -1Z", "rgba(128,156,100,.62)");
          c.fillStyle = "rgba(206,104,92,.66)";
          c.beginPath(); c.arc(0, -3, 3.4, 0, TAU); c.fill();
          p.line("M-1.600 -3C-1.400 -5 1.600 -5 1.500 -3C1.400 -1.600 -0.600 -1.800 -0.400 -3", "rgba(255,226,196,.75)", 0.8);
        });
      }
    }
    // pasted seams, a tide mark from the leak
    for (let x = 66; x < W; x += 88) {
      p.line(`M${x} 0L${x + 0.6} ${F}`, "rgba(140,86,40,.24)", 0.9);
      p.line(`M${x + 1.2} 0L${x + 1.8} ${F}`, "rgba(255,244,214,.4)", 0.8);
    }
  }
  // Plaster gone, bricks showing, a tongue of wallpaper curling away. 58 x 66.
  function bricks(p) {
    p.shape("M4 2L22 0L30 4L46 1L58 6L58 60L44 62L36 54L22 58L14 48L6 46L8 34L0 26L6 14Z", "#f4e8cf", () => p.shade(0, 40, 60, 24, "b", "#8a5a34", 0.3), "#8a5a34", 1.4);
    p.shape("M9 6L24 5L31 9L46 6L60 10L60 54L45 56L37 48L23 52L17 44L11 42L13 32L5 25L11 15Z", "#e3cfae", () => {
      for (let y = 4, j = 0; y < 58; y += 9.4, j++) for (let x = (j % 2) * -10 - 2; x < 62; x += 20) p.box(x, y, 18.600, 8, 1.2, ["#c4684a", "#b4583e", "#cf7a56"][(j * 2 + Math.round(x / 10)) % 3 < 0 ? 0 : (j * 2 + Math.abs(Math.round(x / 10))) % 3], () => p.specks(x, y, 19, 8, 5, ["rgba(255,220,190,.4)", "rgba(70,20,10,.3)"], 0.9, j * 9 + 2), "rgba(96,38,22,.55)", 0.8);
      p.shade(0, 0, 60, 14, "t", "#38170f", 0.4);
    }, "#8a5a34", 1.2);
    p.shape("M14 47C20 52 26 55 33 53C36 62 34 74 27 82C22 86 17 80 19 74C22 66 14 58 14 47Z", p.lin(16, 50, 32, 82, "#f6e3b8", "#d2ad74"), () => p.shade(14, 60, 22, 26, "b", "#7a4a26", 0.3), "#8a5a34", 1.3);
  }
  // A square of somebody else's wallpaper, taped over a hole.
  function patch(p) {
    const d = "M0 1L44 -1L46 34L1 36Z";
    p.cast(d, 1.5, 2, 0.14);
    p.shape(d, "#a9c8d4", () => {
      p.check(-2, -4, 52, 44, 5, "rgba(255,255,255,.42)");
      p.dots(-2, -4, 52, 44, 10, 1, "#d5675f");
      p.shade(0, 20, 48, 18, "b", "#23505e", 0.18);
    }, "#5f7f8c", 1.2);
    [[1, 2, -0.7], [45, 1, 0.7], [44, 33, -0.6], [2, 34, 0.75]].forEach(([x, y, a]) => p.at(x, y, 1, () => p.shape("M-8 -3L8 -3L8 3L-8 3Z", "rgba(250,232,164,.85)", null, "rgba(150,110,50,.5)", 0.7), a));
  }

  function attic(p, v) {
    const { W, sw, sh } = v;
    const side = (flip) => p.at(flip ? W : 0, 0, [flip ? -1 : 1, 1], () => {
      const d = `M-4 -4L${sw} -4L${sw} 0L0 ${sh}L-4 ${sh}Z`;
      p.at(3, 7, 1, () => p.fill(d, "rgba(70,34,16,.24)"));
      p.shape(d, "#8d5a34", () => {
        const a = Math.atan2(sh, sw), len = Math.hypot(sw, sh);
        p.at(0, sh, 1, () => {
          for (let i = 0; i < 8; i++) {
            const y = -17 * (i + 1);
            p.rect(-20, y, len + 60, 17, i % 2 ? "#97633a" : "#83522f");
            p.grain(-20, y, len + 60, 17, "#8d5a34", 60 + i + (flip ? 9 : 0));
            p.line(`M-20 ${y}L${len + 40} ${y}`, "rgba(44,18,8,.6)", 1.3);
            p.line(`M-20 ${y + 1.5}L${len + 40} ${y + 1.5}`, "rgba(255,214,160,.2)", 0.9);
          }
        }, -a);
        p.shade(-4, -4, sw + 8, 34, "t", "#2a0f06", 0.4);
      }, null, 0.01);
      // the beam along the slope
      const l = Math.hypot(sw, sh), ang = Math.atan2(-sh, sw);
      p.at(0, sh, 1, () => {
        p.wood(-12, -5, l + 30, 11, 1.5, "#a4693b", 31);
        for (let x = 20; x < l; x += 46) p.oval(x, 0.5, 1.5, 1.5, "#4b3a30", null, 0);
      }, ang);
    });
    side(false);
    side(true);
    p.wood(-6, -6, W + 12, 11, 0, "#a4693b", 77);
    // cobweb in the corner
    p.at(sw - 6, 5, 1, () => p.line("M0 0L-20 15M0 0L-6 17M0 0L10 13M-5 4C-3 6 1 6 3.500 4M-10 7.500C-7 11 1 11 6.500 8M-15 11.500C-11 17 1 17 9.500 12", "rgba(255,255,255,.6)", 0.6));
  }

  function floor(p, v) {
    const { W, H, F } = v, r = rng(41);
    const rows = [0.095, 0.12, 0.145, 0.17, 0.2, 0.27];
    let y = F;
    rows.forEach((k, i) => {
      const h = (H - F) * k + 0.5;
      let x = -r() * 120;
      while (x < W) {
        const w = 90 + r() * 110;
        const col = ["#c98a4b", "#bf7f42", "#d29655", "#b97a40"][Math.floor(r() * 4)];
        p.rect(x, y, w, h, p.lin(0, y, 0, y + h, light(col, 0.1), col, dark(col, 0.1)));
        p.clip(A.rr(x, y, w, h, 0), () => p.grain(x, y, w, h, col, Math.round(x * 3 + y * 5)));
        p.line(`M${x} ${y}L${x} ${y + h}`, "rgba(66,28,10,.6)", 1.2);
        p.line(`M${x + 1.3} ${y + 1}L${x + 1.3} ${y + h}`, "rgba(255,224,170,.28)", 0.8);
        [[x + 4, y + h * 0.3], [x + 4, y + h * 0.72], [x + w - 4, y + h * 0.3], [x + w - 4, y + h * 0.72]].forEach(([a, b]) => p.oval(a, b, 0.9, 0.7, "rgba(66,28,10,.6)", null, 0));
        x += w;
      }
      p.line(`M0 ${y}L${W} ${y}`, "rgba(66,28,10,.62)", 1.3);
      p.line(`M0 ${y + 1.5}L${W} ${y + 1.5}`, "rgba(255,226,174,.26)", 0.9);
      y += h;
    });
    // skirting board, scuffed
    p.wood(-6, F - 13, W + 12, 14, 1, "#e6cc9d", 90);
    p.line(`M0 ${F - 9}L${W} ${F - 9}`, "rgba(140,94,50,.45)", 0.9);
    p.rect(0, F + 1, W, 7, p.lin(0, F + 1, 0, F + 8, "rgba(60,24,8,.4)", "rgba(60,24,8,0)"));
  }

  function curtains(p) {
    const one = () => {
      const d = "M-13 -5L17 -5C16 18 11 40 1 56C3 74 3 92 1 112L-14 114C-17 74 -17 32 -13 -5Z";
      p.cast(d, 3, 3, 0.15);
      p.shape(d, "#f6e6cb", () => {
        p.check(-18, -8, 40, 126, 4.6, "rgba(214,86,72,.42)");
        p.line("M-7 -4C-8 24 -9 40 -10 54M2 -4C2 20 -2 40 -7 55M10 -4C9 18 4 38 -4 55M-9 62C-10 80 -10 98 -10 112M-3 62C-3 82 -4 98 -4 112", "rgba(122,40,34,.34)", 1.7);
        p.line("M-11 -4C-12 24 -12 40 -12 54M6 -4C5 20 0 40 -5 55", "rgba(255,255,255,.6)", 1.5);
      }, "#8f3f36", 1.6);
      p.shape("M-15 54C-9 50 -2 51 4 56L3 62C-3 58 -9 58 -15 61Z", "#d9594e", null, "#8f3f36", 1.4);
    };
    p.at(0, 0, 1, one);
    p.at(84, 0, [-1, 1], one);
    p.at(0, 0, 1, () => {
      p.line("M-19 -8L103 -11", p.ink, 5);
      p.line("M-19 -8L103 -11", "#c08347", 3);
      p.oval(-20, -8, 3.6, 3.6, "#d79a55");
      p.oval(104, -11, 3.6, 3.6, "#d79a55");
      for (let x = -11; x < 100; x += (x > 14 && x < 60 ? 52 : 6)) p.oval(x, -8.4 - x * 0.024, 1.8, 3.2, null, null, "#7a6a58", 1);
    });
  }
  // 84 x 104, origin at the top left of the frame.
  function windowPane(p) {
    p.cast(A.rr(0, 0, 84, 104, 3), 5, 6, 0.2);
    p.box(0, 0, 84, 104, 3, "#efe0c0", () => p.grain(0, 0, 84, 104, "#dcc498", 3, true), "#7a4a2a", 2);
    p.box(7, 7, 70, 90, 1, p.lin(0, 7, 0, 97, "#7cc4ea", "#bfe4ee", "#ffe6b4"), () => {
      p.glow(20, 22, 40, "#fff0b0", 0.85);
      p.oval(20, 22, 7, 7, "#fff6d2", null, 0);
      p.fill("M40 30C40 25 47 24 49 27C52 22 60 24 60 29C66 28 67 34 62 35L42 35C37 35 37 30 40 30Z", "rgba(255,255,255,.95)");
      p.fill("M10 50C11 46 16 46 18 49C21 46 27 48 26 52L10 53Z", "rgba(255,255,255,.8)");
      p.fill("M0 78C16 66 32 72 44 70C58 66 70 70 84 64L84 100L0 100Z", "#a9cf9a");
      [[8, 74, 20, "#e8c9a0", "#c9584a"], [30, 68, 18, "#f3dfc0", "#d9794a"], [50, 73, 24, "#d9b48c", "#b04a44"]].forEach(([x, y, w, wall, roof]) => {
        p.shape(`M${x} ${y}h${w}v30h${-w}Z`, wall, null, "#7a4a2a", 0.9);
        p.shape(`M${x - 3} ${y + 1}L${x + w / 2} ${y - 11}L${x + w + 3} ${y + 1}Z`, roof, () => p.stripes(x - 4, y - 11, w + 8, 14, 3, 0.8, "rgba(90,20,16,.4)"), "#7a4a2a", 0.9);
        p.rect(x + w * 0.3, y + 6, 4, 5, "#fff0b8");
        p.rect(x + w * 0.62, y + 6, 4, 5, "#86b8cc");
      });
      p.line("M56 16C58 14 60 14 61 16C62 14 64 14 66 16", "#5c6d7c", 1);
      p.fill("M7 70L38 7L48 7L14 97L7 97Z", "rgba(255,255,255,.22)");
      p.fill("M50 97L78 40L78 54L62 97Z", "rgba(255,255,255,.18)");
    }, "#7a4a2a", 1.6);
    p.wood(39.5, 7, 5, 90, 0, "#efe0c0", 4, true);
    p.wood(7, 48, 70, 5, 0, "#efe0c0", 6);
    // one pane is cracked and taped
    p.line("M52 62L62 74L74 70M62 74L58 90M62 74L72 86", "rgba(255,255,255,.95)", 1.1);
    p.at(63, 75, 1, () => { p.fill("M-10 -2.500L10 -2.500L10 2.500L-10 2.500Z", "rgba(246,226,150,.85)"); }, 0.7);
    p.at(63, 75, 1, () => { p.fill("M-10 -2.500L10 -2.500L10 2.500L-10 2.500Z", "rgba(246,226,150,.85)"); }, -0.8);
    p.wood(-7, 103, 98, 8, 2, "#e6cfa2", 9);
    // a seedling in a tin
    p.at(62, 103, 1, () => {
      p.line("M0 -11C0 -18 -1 -22 0 -27", "#4f8a48", 1.6);
      p.shape("M0 -20C-7 -20 -9 -26 -9 -29C-3 -29 0 -25 0 -20Z", "#7fbf62", null, "#3d6b38", 1);
      p.shape("M0 -24C6 -25 9 -30 8 -34C2 -33 0 -29 0 -24Z", "#94d072", null, "#3d6b38", 1);
      p.box(-6, -12, 12, 12, 1, p.metal(-6, 0, 6, 0, "steel"), () => { p.rect(-6, -9, 12, 6, "#d9594e"); p.stripes(-6, -12, 12, 12, 4, 0.7, "rgba(60,60,70,.4)"); }, "#4c4a52", 1.2);
    });
    curtains(p);
  }

  // A poster worth keeping: the mascot as a star. 56 x 74.
  function poster(p) {
    p.cast(A.rr(0, 0, 56, 74, 1), 2.5, 3.5, 0.2);
    p.box(0, 0, 56, 74, 1, "#fff3da", () => {
      p.box(4, 4, 48, 52, 0, "#ef9f4a", () => {
        for (let i = 0; i < 16; i += 2) {
          const a = (i / 16) * TAU, b = ((i + 1) / 16) * TAU;
          p.fill(`M28 34L${28 + Math.cos(a) * 60} ${34 + Math.sin(a) * 60}L${28 + Math.cos(b) * 60} ${34 + Math.sin(b) * 60}Z`, "#ffd27a");
        }
        p.shape("M10 58C10 48 18 46 28 46C38 46 46 48 46 58Z", "#d9414e", null, "#4a2a33", 1.2);
        p.shape("M12 34L13 15L23 23C26 22 30 22 33 23L43 15L44 34C46 46 38 51 28 51C18 51 10 46 12 34Z", "#3d3148", () => {
          p.fill("M15 19L16 28L21 24ZM41 19L40 28L35 24Z", "#ef9aa8");
          p.fill("M20 43C20 38 25 37 28 39C31 37 36 38 36 43C36 48 20 48 20 43Z", "#fff0dc");
        }, "#231a2c", 1.3);
        p.oval(20.5, 34, 4, 4.6, "#c7e86a", null, "#231a2c", 1);
        p.oval(35.5, 34, 4, 4.6, "#c7e86a", null, "#231a2c", 1);
        p.oval(20.8, 34.4, 1.7, 3.2, "#231a2c", null, 0);
        p.oval(35.2, 34.4, 1.7, 3.2, "#231a2c", null, 0);
        p.fill("M26 40L30 40L28 42.500Z", "#ef7f92");
        p.line("M28 42.500C27 45 25 45 24 44M28 42.500C29 45 31 45 32 44M17 42L8 40M17 44L9 46M39 42L48 40M39 44L47 46", "#231a2c", 0.8);
        p.shape("M19 17L21 8L25 13L28 6L31 13L35 8L37 17Z", "#ffd24a", null, "#7a4a1c", 1.1);
      }, "#7a4a2a", 1);
      p.letters("MEOW", 28, 68.5, 9, "#b0353f", 2);
      p.line("M0 40L56 38", "rgba(120,80,40,.18)", 1);
      p.shade(0, 40, 56, 34, "b", "#7a4a26", 0.16);
    }, "#8a5a34", 1.3);
    [[2, 2, -0.75], [54, 2, 0.75], [54, 72, -0.7]].forEach(([x, y, a]) => p.at(x, y, 1, () => p.shape("M-8 -3L8 -3L8 3L-8 3Z", "rgba(250,232,164,.9)", null, "rgba(150,110,50,.5)", 0.7), a));
  }
  // Pencil sketches for the first dress. 44 x 56.
  function sketch(p) {
    p.cast(A.rr(0, 0, 44, 56, 1), 2, 3, 0.18);
    p.box(0, 0, 44, 56, 1, "#fffaf0", () => {
      p.at(17, 9, 0.38, () => {
        p.fill("M-11 11C-8 21 -9 27 -13.500 34C-10.500 42 -9.500 47 -9.500 52C-16 70 -23 90 -26 107C-10 113 10 113 26 107C23 90 16 70 9.500 52C9.500 47 10.500 42 13.500 34C9 27 8 21 11 11L6.500 10C5 19 -5 19 -6.500 10Z", "rgba(240,138,160,.75)");
        p.line("M-11 11C-8 21 -9 27 -13.500 34C-10.500 42 -9.500 47 -9.500 52C-16 70 -23 90 -26 107C-10 113 10 113 26 107C23 90 16 70 9.500 52C9.500 47 10.500 42 13.500 34C9 27 8 21 11 11M-9 52L9 52M-4 58L-14 106M4 58L14 106M0 58L0 109M-6 10C-6 0 6 0 6 10M0 -2C-7 -2 -7 -16 0 -16C7 -16 7 -2 0 -2M-13 34C-24 44 -26 56 -24 66M13 34C24 44 26 56 24 66", "#5d5470", 2.2);
      });
      p.line("M31 14L39 14M31 18L37 18M31 22L39 22M31 40L36 40", "#9a93a8", 0.9);
      [["#ef8aa0", 28], ["#8bb7e0", 34]].forEach(([c, y]) => p.box(31, y, 8, 4.5, 0.6, c, null, "#5d5470", 0.7));
      p.line("M28 26L23 30", "#9a93a8", 0.8);
    }, "#8a5a34", 1.2);
    p.oval(22, 2.5, 2.6, 2.6, p.rad(21, 1.5, 4, "#ffb0a8", "#d8413c"), null, "#7c1c1c", 0.9);
  }
  // The first dollar the shop ever made. 38 x 26.
  function firstDollar(p) {
    p.cast(A.rr(0, 0, 38, 26, 1), 2, 3, 0.2);
    p.wood(0, 0, 38, 26, 1.5, "#a9693a", 5);
    p.box(4, 4, 30, 18, 0.5, "#fff6e0", () => {
      p.box(7, 7.5, 24, 11, 0.6, "#a8cf9c", () => p.stripes(7, 7, 24, 12, 2.4, 0.5, "rgba(60,110,60,.3)"), "#4e7a50", 0.8);
      p.oval(19, 13, 4, 4, "#d6ecc8", null, "#4e7a50", 0.8);
      p.letters("$", 19, 15.6, 5, "#3f6a42", 1.6);
    }, "#7a4a2a", 0.9);
  }

  // 100 wide, 176 tall. One door is long gone, so the clothes show.
  function wardrobe(p) {
    const wood = WALNUT;
    p.ground(52, 0, 66, 9, 0.5);
    p.cast("M0 -170L100 -170L100 0L0 0Z", 8, 4, 0.2);
    p.wood(6, -8, 13, 9, 1, "#6a3c22", 3);
    p.wood(81, -8, 13, 9, 1, "#6a3c22", 4);
    p.wood(0, -170, 100, 164, 2, wood, 21, true);
    // open side: dark inside, rail, folded shelf
    p.box(52, -156, 42, 142, 1, p.lin(52, 0, 94, 0, "#3a1c12", "#54301f"), () => {
      p.rect(50, -160, 50, 16, "rgba(20,6,4,.5)");
      p.line("M50 -146L96 -146", "#c9a26a", 2.4);
      p.at(0, 0, 1, () => hang(p, 62, -146, 23, [["knit", "#6fa38c"], ["shirt", "#d9705c", "check", "#f6d9c0"], ["dress", "#e9b04e", "dots", "#fff2d0"]], "#b9b2a8"));
      p.wood(52, -38, 42, 5, 0, "#a4693b", 8);
      p.at(56, -38, 1, () => stack(p, 34, ["#d0607a", "#f1e1bf"], 3));
      p.at(57, -14, 1, () => stack(p, 33, ["#5b8fd0", "#e9b04e", "#7fb8a4"], 6));
      p.shade(52, -156, 16, 142, "l", "#180604", 0.5);
    }, "#3d1d10", 2);
    // remaining door
    p.wood(5, -157, 43, 144, 1.5, light(wood, 0.1), 33, true);
    [[-150, 62], [-82, 62]].forEach(([y, h]) => {
      p.box(11, y, 31, h, 2, light(wood, 0.04), () => {
        p.grain(11, y, 31, h, wood, 50 + h, true);
        p.shade(11, y, 31, 10, "t", "#2c0f06", 0.4);
        p.shade(11, y + h - 8, 31, 8, "b", "#ffd9a0", 0.22);
      }, "#4a2413", 1.4);
    });
    p.oval(44, -84, 2.6, 2.6, p.rad(43, -85, 4, "#fff0c0", "#c98a34"), null, "#5a3416", 1.2);
    p.line("M44 -82C43 -76 46 -74 44 -69", "#d8b070", 1.3);
    // stickers and scratches
    p.at(20, -126, 0.62, () => p.at(-72, -24, 1, () => p.shape(LOGO.heart, "#f2c14b", null, "#fff3da", 2.6)), -0.2);
    p.oval(33, -118, 5, 5, "#79b8c4", () => p.line("M30 -119L30 -118M36 -119L36 -118M30 -115.500C32 -113.500 34 -113.500 36 -115.500", "#23404a", 1.1), "#fff3da", 1.2);
    p.line("M14 -60L24 -44M17 -62L25 -50M30 -36L38 -30", "rgba(255,218,166,.4)", 0.9);
    // cornice
    p.wood(-5, -178, 110, 10, 2, "#9a5f38", 6);
    p.line("M-2 -170L102 -170", "rgba(40,14,6,.5)", 1.6);
  }
  function suitcase(p) {
    p.box(0, -24, 54, 24, 4, p.lin(0, -24, 0, 0, "#c2694a", "#a24f38", "#86402e"), () => {
      p.specks(0, -24, 54, 24, 40, ["rgba(255,220,180,.18)", "rgba(60,16,8,.2)"], 0.9);
      p.rect(10, -26, 5, 28, "#6d3324"); p.rect(39, -26, 5, 28, "#6d3324");
      p.shade(0, -10, 54, 10, "b", "#38170f", 0.3);
    }, "#4f2016", 1.7);
    p.line("M20 -24C20 -30 34 -30 34 -24", "#4f2016", 3.4);
    p.line("M20 -24C20 -30 34 -30 34 -24", "#c98a5a", 1.4);
    p.box(9, -17, 7, 5, 1, "#e6b85c", null, "#5a3416", 1); p.box(38, -17, 7, 5, 1, "#e6b85c", null, "#5a3416", 1);
    p.at(27, -10, 1, () => p.shape("M-8 -5L8 -5L8 5L-8 5Z", "#8fc4c0", () => p.fill("M-8 5L-2 -2L2 2L5 -1L8 5Z", "#f6e2b0"), "#fff3da", 1), 0.1);
  }

  // 178 long, 92 tall at the headboard.
  function bed(p) {
    p.ground(92, 1, 104, 10, 0.55);
    p.rect(8, -22, 162, 22, p.lin(0, -22, 0, 0, "rgba(40,14,8,.85)", "rgba(60,26,14,.55)"));
    p.at(30, 0, 1, () => { p.box(0, -13, 40, 13, 1.5, "#c79a62", () => { p.rect(17, -13, 6, 13, "rgba(240,216,160,.8)"); p.shade(0, -13, 40, 7, "t", "#38170f", 0.5); }, "#5c3218", 1.3); });
    p.at(88, 0, 0.92, () => shoe(p, "#d9594e", "#f2d27a"));
    p.at(112, 0, 0.92, () => shoe(p, "#d9594e", "#f2d27a"));
    p.wood(8, -34, 164, 13, 1.5, OAK, 12);
    // mattress and sheet
    p.box(10, -56, 160, 24, 7, p.lin(0, -56, 0, -32, "#fffaf0", "#e9dcc6"), () => {
      p.stripes(8, -56, 164, 26, 8, 2, "rgba(120,160,190,.36)", true);
      p.shade(10, -44, 160, 12, "b", "#7a5a4a", 0.3);
    }, "#7a4a34", 1.7);
    // pillow
    p.shape("M14 -58C12 -70 20 -76 36 -75C50 -76 58 -72 57 -60C57 -53 50 -52 36 -52C22 -52 15 -51 14 -58Z", p.lin(14, -76, 40, -50, "#ffffff", "#f1e4d2"), () => {
      p.stripes(8, -80, 60, 30, 7, 1.6, "rgba(222,120,120,.35)", true);
      p.line("M20 -56C26 -60 30 -62 34 -67M50 -57C46 -60 44 -62 42 -66", "rgba(150,100,90,.4)", 1.6);
      p.shade(10, -62, 50, 12, "b", "#8a5a5a", 0.28);
    }, "#8a5a4a", 1.6);
    // patchwork quilt
    const quilt = "M52 -58C62 -66 74 -62 88 -64C104 -68 120 -62 136 -64C150 -66 166 -66 174 -58C178 -46 177 -30 175 -18C170 -14 166 -21 160 -17C154 -13 150 -21 143 -18C136 -14 131 -22 124 -18C117 -14 112 -21 105 -18C98 -14 93 -22 86 -18C79 -14 75 -21 68 -18C62 -15 58 -20 54 -22C50 -34 47 -46 52 -58Z";
    p.at(0, 3, 1, () => p.fill(quilt, "rgba(60,24,14,.3)"));
    p.shape(quilt, "#e9c08a", () => {
      const cols = ["#d9655f", "#f6e3bd", "#6fa0bd", "#eab04a", "#7fae86", "#e79a9f", "#8a6fa0"];
      const r = rng(9);
      for (let j = 0; j < 4; j++) for (let i = 0; i < 10; i++) {
        const x = 44 + i * 14.500, y = -72 + j * 14.500, col = cols[(i * 3 + j * 2 + Math.floor(r() * 2)) % 7];
        p.rect(x, y, 14.6, 14.6, col);
        p.clip(A.rr(x, y, 14.6, 14.6, 0), () => {
          const k = (i + j * 2) % 5, a = "rgba(255,250,235,.62)";
          if (k === 0) p.dots(x, y, 15, 15, 4.6, 0.9, a);
          if (k === 1) p.stripes(x, y, 15, 15, 4, 1.4, a, true);
          if (k === 2) p.check(x, y, 15, 15, 2.6, "rgba(255,250,235,.3)");
          if (k === 3) p.at(x + 7.3, y + 7.3, 0.4, () => p.at(-72, -24, 1, () => p.fill(LOGO.heart, a)));
        });
        p.line(`M${x + 1.4} ${y + 1.4}h11.600v11.600h-11.600Z`, "rgba(255,248,226,.75)", 0.7, [2, 1.6]);
      }
      p.line("M52 -46C80 -54 130 -50 176 -54", "rgba(255,255,255,.34)", 4);
      p.line("M68 -18C70 -32 66 -42 70 -52M105 -18C108 -30 103 -42 106 -50M143 -18C146 -32 141 -42 145 -52", "rgba(70,28,24,.34)", 3);
      p.line("M75 -20C78 -32 74 -42 77 -50M112 -20C115 -32 111 -42 114 -50M150 -20C152 -32 148 -42 152 -50", "rgba(255,246,226,.3)", 2);
      p.shade(44, -38, 134, 24, "b", "#4a1c14", 0.36);
      p.line("M50 -61C62 -68 74 -64 88 -66C104 -70 120 -64 136 -66C150 -68 166 -68 176 -60", "rgba(255,255,255,.55)", 3);
    }, "#6d3426", 2);
    // posts
    const post = (x, h) => {
      p.wood(x, -h, 10, h, 2, OAK, x + 5, true);
      p.oval(x + 5, -h - 5, 6, 6, p.rad(x + 3, -h - 7, 9, light(OAK, 0.5), OAK, dark(OAK, 0.25)));
      p.line(`M${x} ${-h + 7}h10M${x} ${-h + 10}h10`, "rgba(60,24,8,.55)", 1.1);
    };
    p.wood(3, -82, 7, 56, 1, "#a4693b", 44, true);
    post(0, 88);
    post(170, 62);
    // folded stock waiting on the bed, and a rabbit that lost an ear
    p.at(120, -64, 0.92, () => stack(p, 36, ["#e8586a", "#f4e2c4", "#5b8fd0", "#f0c457"], 11));
    p.at(82, -65, 0.8, () => {
      p.shape("M-9 0C-11 -10 -6 -15 0 -15C6 -15 11 -10 9 0Z", "#d9bfa2", () => p.oval(0, -4, 5, 5, "#f2e2cc", null, 0), "#6d4a34", 1.5);
      p.shape("M-5 -27C-8 -38 -6 -44 -3 -43C0 -42 -1 -34 -1 -28Z", "#d9bfa2", null, "#6d4a34", 1.5);
      p.shape("M4 -27C8 -34 14 -34 15 -30C15 -27 9 -25 6 -23Z", "#cbae8e", null, "#6d4a34", 1.5);
      p.oval(0, -21, 9, 8, "#d9bfa2", null, "#6d4a34", 1.5);
      p.oval(-3, -22, 1.2, 1.5, "#33221c", null, 0);
      p.line("M2 -23L5 -20M5 -23L2 -20", "#33221c", 1.2);
      p.fill("M-1 -19L1 -19L0 -17.600Z", "#d9737c");
    });
  }

  // 40 wide crate used as a bedside table, lamp on top. About 80 tall.
  function crateLamp(p) {
    p.ground(20, 1, 27, 6, 0.5);
    p.rect(1, -33, 38, 33, "#3f2112");
    [["#5b8fd0", 5, 7], ["#e9b04e", 12.4, 5], ["#d9594e", 17.8, 8], ["#7fae86", 26, 6]].forEach(([c, x, w]) => p.box(x, -28, w, 24, 1, c, () => p.rect(x, -24, w, 2, "rgba(255,246,220,.7)"), "#2c140a", 1));
    [-34, -22, -10].forEach((y, i) => p.wood(0, y, 40, 9, 1, PINE, 14 + i));
    p.wood(-1, -35, 6, 35, 1, "#c08347", 5, true);
    p.wood(35, -35, 6, 35, 1, "#c08347", 6, true);
    [[2, -30], [2, -18], [2, -6], [38, -30], [38, -18], [38, -6]].forEach(([x, y]) => p.oval(x, y, 0.9, 0.9, "#5a3a26", null, 0));
    p.letters("ORANGES", 20, -15.2, 4.4, "rgba(110,40,20,.7)", 1.6);
    p.wood(-3, -39, 46, 5, 1, "#c98d4e", 7);
    // lamp
    p.at(14, -39, 1, () => {
      p.shape("M-7 0C-9 -4 -10 -9 -6 -13C-3 -16 -2 -18 -2 -20L2 -20C2 -18 3 -16 6 -13C10 -9 9 -4 7 0Z", p.lin(-9, 0, 9, 0, "#7fc4bd", "#4f9d98", "#357a78"), () => {
        p.line("M-8 -6C-3 -4 3 -4 8 -6M-6 -11C-2 -10 2 -10 6 -11", "rgba(255,255,255,.55)", 1.2);
        p.line("M-4 -13C-7 -9 -6 -4 -5 -1", "rgba(255,255,255,.65)", 1.6);
      }, "#1f4a4a", 1.6);
      p.rect(-1.2, -24, 2.4, 5, "#c9973e");
      p.shape("M-16 -24L-10 -45C-3 -47 3 -47 10 -45L16 -24C6 -21 -6 -21 -16 -24Z", p.lin(0, -46, 0, -22, "#ffe9ae", "#fff6cf", "#ffd982"), () => {
        p.line("M-10 -23L-6 -46M-3 -22L-2 -47M4 -22L3 -47M11 -23L7 -46", "rgba(200,130,50,.4)", 1);
        p.stripes(-17, -27, 34, 3, 9, 2.4, "#d9594e");
        p.box(3, -38, 8, 7, 0, "#e79a7a", null, "rgba(120,50,30,.7)", 0.8);
        p.line("M3 -38h8v7h-8Z", "#fff6e0", 0.7, [1.2, 1.2]);
      }, "#8a5a24", 1.6);
    });
    // alarm clock
    p.at(33, -39, 1, () => {
      p.line("M-4 -1L-6 0M4 -1L6 0", "#7a2a24", 2);
      p.oval(-4, -14.5, 2.6, 2, "#e0b04c", null, "#6a3a16", 1); p.oval(4, -14.5, 2.6, 2, "#e0b04c", null, "#6a3a16", 1);
      p.oval(0, -7.5, 6.8, 6.8, "#d9594e", null, "#6d231d", 1.4);
      p.oval(0, -7.5, 4.8, 4.8, "#fff8e8", null, "#6d231d", 0.8);
      p.line("M0 -7.500L0 -10.600M0 -7.500L2.400 -6.400", "#33221c", 1);
    });
  }

  // Broom-handle rail lashed to two posts. w wide, 152 tall.
  function rail(p, w, items) {
    p.ground(w / 2, 1, w * 0.6, 8, 0.42);
    const post = (x) => {
      p.line(`M${x - 13} 0L${x} -10L${x + 13} 0`, "#5a3018", 6.4);
      p.line(`M${x - 13} 0L${x} -10L${x + 13} 0`, "#b37841", 3.4);
      p.wood(x - 3, -152, 6, 150, 1.5, PINE, x + 8, true);
    };
    post(8);
    post(w - 8);
    p.wood(4, -19, w - 8, 5, 1, PINE, 17);
    p.at(w * 0.16, -19, 0.95, () => shoe(p, "#4f78b4", "#f7d25c"));
    p.at(w * 0.4, -19, 0.95, () => shoe(p, "#f1dfc0", "#d9594e"));
    p.at(w * 0.66, -19, 0.8, () => stack(p, 34, ["#d0607a", "#7fae86", "#f1e1bf"], 8));
    p.wood(-6, -150, w + 12, 6, 3, "#d9a868", 19);
    [8, w - 8].forEach((x) => {
      p.line(`M${x - 5} -152L${x + 5} -143M${x + 5} -152L${x - 5} -143M${x - 6} -147.500L${x + 6} -147.500`, "#7a5a34", 3);
      p.line(`M${x - 5} -152L${x + 5} -143M${x + 5} -152L${x - 5} -143M${x - 6} -147.500L${x + 6} -147.500`, "#e9d3a2", 1.6);
    });
    hang(p, 27, -146, w - 54, items);
    // first price tag
    p.at(w - 21, -100, 1, () => {
      p.line("M0 0C2 5 3 8 3 11", "#7a5a34", 0.9);
      p.shape("M-6 14L3 10L12 14L12 27L-6 27Z", "#fff6da", null, "#8a5a34", 1.2);
      p.oval(3, 14.2, 1.2, 1.2, "#8a5a34", null, 0);
      p.letters("$8", 3, 24.6, 7, "#b0353f", 1.8);
    }, 0.12);
  }

  // Table with the sewing machine. 112 wide, table top at -72.
  function sewing(p) {
    p.ground(56, 1, 66, 8, 0.45);
    const leg = (x) => p.shape(`M${x - 4} -62L${x + 4} -62C${x + 2} -54 ${x + 5} -48 ${x + 3} -38C${x + 1} -26 ${x + 4} -14 ${x + 2} 0L${x - 2} 0C${x - 4} -14 ${x - 1} -26 ${x - 3} -38C${x - 5} -48 ${x - 2} -54 ${x - 4} -62Z`, p.lin(x - 5, 0, x + 5, 0, "#c98a52", "#8a5230"), null, "#4a2413", 1.6);
    leg(12); leg(100);
    p.wood(14, -22, 84, 5, 1, "#9a5f38", 8);
    p.at(40, -22, 0.9, () => stack(p, 38, ["#6fa0bd", "#eab04a", "#e79a9f"], 5));
    p.wood(4, -66, 104, 14, 1.5, "#a4693b", 9);
    p.box(38, -64, 36, 10, 1.5, "#b67a47", () => p.grain(38, -64, 36, 10, "#a4693b", 4), "#4a2413", 1.3);
    p.oval(56, -59, 2, 2, "#e8bc62", null, "#5a3416", 1);
    p.wood(-3, -73, 118, 8, 2, "#c08347", 10);
    // cloth running through the machine and off the edge
    p.shape("M4 -74C20 -77 40 -75 60 -74L60 -72C44 -72 26 -72 12 -72C10 -60 14 -48 10 -36C6 -33 2 -38 -3 -35C-5 -48 -2 -62 4 -74Z", "#f08aa0", () => {
      p.dots(-6, -80, 70, 50, 6.4, 1.1, "#fff3ea");
      p.line("M1 -66C-1 -54 2 -46 0 -36M7 -70C6 -58 9 -48 6 -37", "rgba(120,30,50,.35)", 1.6);
    }, "#8d3f52", 1.5);
    // black and gold machine
    p.at(58, -73, 1, () => {
      p.wood(-22, -6, 52, 6, 1, "#7a4526", 3);
      p.shape("M-18 -6L-18 -9L-14 -9L-14 -29C-14 -36 -9 -38 -3 -37L16 -37C26 -38 28 -32 27 -24L27 -6L13 -6L13 -20C13 -25 9 -26 4 -26L-7 -26L-7 -9L-3 -9L-3 -6Z", p.lin(0, -38, 0, -6, "#5b5568", "#322c3c", "#211c28"), () => {
        p.line("M-10 -34C0 -36 10 -36 22 -34", "rgba(255,255,255,.6)", 1.6);
        p.line("M-9 -30C2 -32 12 -32 21 -30M20 -25L20 -10M-16 -8L-5 -8", "#e9bd5c", 1.1);
        p.line("M4 -29C7 -31 9 -27 12 -29", "#e9bd5c", 1);
      }, "#15101a", 1.7);
      p.oval(30, -24, 4, 9, p.metal(26, 0, 34, 0, "steel"), null, "#2c2834", 1.4);
      p.oval(30, -24, 1.4, 3, "#4a4454", null, 0);
      p.line("M-10.500 -26L-10.500 -9", "#cfd3da", 1.6);
      p.box(-13, -13, 5, 3, 0.6, "#cfd3da", null, "#2c2834", 0.8);
      p.box(5, -44, 6, 7, 1, "#d9594e", () => p.stripes(5, -44, 6, 7, 1.6, 0.6, "rgba(90,16,16,.5)"), "#5c1c1c", 1);
      p.line("M8 -44C0 -47 -8 -44 -10.500 -30", "#d9594e", 0.8);
    });
    [["#eab04a", 98], ["#6fa0bd", 106]].forEach(([c, x]) => p.at(x, -73, 1, () => {
      p.box(-3.4, -8, 6.8, 6.4, 0.5, c, () => p.stripes(-4, -8, 8, 7, 1.6, 0.5, "rgba(50,30,20,.4)"), dark(c, 0.6), 0.9);
      p.rect(-4, -9, 8, 1.6, "#e9d3a2"); p.rect(-4, -1.6, 8, 1.6, "#e9d3a2");
    }));
  }
  function stool(p) {
    p.ground(17, 1, 21, 5, 0.42);
    p.line("M6 0L10 -36M28 0L24 -36M8 -14L26 -14", "#4a2413", 5.4);
    p.line("M6 0L10 -36M28 0L24 -36M8 -14L26 -14", "#c08347", 2.8);
    p.wood(1, -41, 32, 6, 2.5, "#d39a57", 6);
    p.shape("M1 -41C1 -49 8 -50 17 -50C26 -50 33 -49 33 -41C24 -38 10 -38 1 -41Z", "#6fa0bd", () => { p.check(0, -52, 36, 14, 4, "rgba(255,255,255,.34)"); p.line("M17 -50L17 -40", "rgba(30,60,80,.4)", 1.4); }, "#2f5168", 1.5);
  }

  // Taped shipping box, flaps open, socks for sale. 64 wide, 48 tall without contents.
  function sockBox(p) {
    p.ground(32, 1, 40, 7, 0.5);
    p.shape("M2 -46L-12 -58L10 -62L22 -46Z", p.lin(0, -62, 0, -46, "#e3bb80", "#c4935a"), null, "#6d4220", 1.6);
    p.shape("M62 -46L78 -56L56 -62L42 -46Z", p.lin(0, -62, 0, -46, "#dcb078", "#b98549"), null, "#6d4220", 1.6);
    p.box(3, -50, 58, 8, 1, "#5c3518", null, "#4a2a12", 1.2);
    [[10, "#e8586a", "#ffe6c0", "stripe", -0.5], [24, "#5b8fd0", "#f7d25c", "dots", 0.25], [38, "#7fb8a4", "#fff3da", "stripe", -0.2], [50, "#f0c457", "#d9594e", "dots", 0.45]].forEach(([x, a, b, k, rot]) => p.at(x, -64, 0.78, () => sock(p, a, b, k), rot));
    p.shape("M0 -46L64 -46L63 0L1 0Z", p.lin(0, -46, 0, 0, "#dcae72", "#cd9a5c", "#b27f45"), () => {
      p.stripes(0, -46, 64, 46, 3.4, 0.8, "rgba(110,64,26,.14)", true);
      p.rect(27, -46, 10, 46, "rgba(238,214,160,.62)");
      p.line("M27 -46L27 0M37 -46L37 0", "rgba(150,104,50,.5)", 0.8);
      p.shade(0, -18, 64, 18, "b", "#4a2110", 0.32);
      p.shade(0, -46, 64, 9, "t", "#fff0ca", 0.4);
      p.line("M50 -8L58 -14L62 -4M4 -30L10 -36", "rgba(110,64,26,.5)", 1.1);
    }, "#6d4220", 1.9);
    p.at(32, -17, 1, () => {
      p.shape("M-25 -14L25 -16L26 6L-24 7Z", "#fff6dc", null, "#a07848", 1.1);
      p.letters("SOCKS", 0, 2, 13, "#8d2343", 1.8);
    }, -0.03);
  }
  function closedBox(p, w, h, word) {
    p.box(0, -h, w, h, 1.5, p.lin(0, -h, 0, 0, "#d9ab70", "#c8955a", "#ab783f"), () => {
      p.stripes(0, -h, w, h, 3.4, 0.8, "rgba(110,64,26,.14)", true);
      p.rect(0, -h, w, h * 0.17, "rgba(255,232,186,.28)");
      p.line(`M0 ${-h * 0.83}L${w} ${-h * 0.83}`, "rgba(90,50,20,.5)", 1);
      p.shape(`M${w / 2 - 6} ${-h}h12v${h * 0.42}l-3 -2l-3 2l-3 -2l-3 2Z`, "rgba(242,220,166,.85)", null, "rgba(150,104,50,.55)", 0.8);
      p.shade(0, -h * 0.4, w, h * 0.4, "b", "#4a2110", 0.32);
      p.line(`M4 ${-h * 0.3}l7 5M${w - 10} -6l6 -4`, "rgba(110,64,26,.5)", 1);
    }, "#6d4220", 1.8);
    if (word) p.letters(word, w / 2, -h * 0.2, h * 0.24, "#7a3a20", 1.8);
  }

  // Oval braided rug, lying flat.
  function rug(p, rx, ry) {
    const cols = ["#b9534c", "#e9cf9c", "#5d8aa6", "#e9cf9c", "#d58f4a", "#7c9f78", "#b9534c"];
    p.ground(0, 2, rx * 1.05, ry * 1.18, 0.34);
    cols.forEach((col, i) => {
      const k = 1 - i * 0.135;
      p.oval(0, 0, rx * k, ry * k, col, null, i ? alpha(dark(col, 0.5), 0.55) : "#5e2a22", i ? 0.9 : 1.7);
      const n = Math.round(74 * k);
      for (let j = 0; j < n; j++) {
        const a = (j / n) * TAU, q = 0.93 * k;
        p.line(`M${Math.cos(a) * rx * k} ${Math.sin(a) * ry * k}L${Math.cos(a + 0.06) * rx * (q - 0.055)} ${Math.sin(a + 0.06) * ry * (q - 0.055)}`, alpha(dark(col, 0.55), 0.32), 1);
      }
      p.line(`M${-rx * k * 0.94} ${-ry * k * 0.28}C${-rx * k * 0.6} ${-ry * k * 0.92} ${rx * k * 0.1} ${-ry * k * 0.98} ${rx * k * 0.5} ${-ry * k * 0.82}`, "rgba(255,250,232,.3)", 1.5);
    });
  }
  function basket(p) {
    p.ground(23, 1, 30, 6, 0.46);
    p.shape("M4 -34C8 -46 16 -40 20 -46C28 -52 34 -42 42 -40C46 -38 44 -32 40 -30L6 -30Z", "#d0607a", () => { p.stripes(0, -52, 50, 24, 6, 2.2, "rgba(255,238,220,.6)", true); p.line("M14 -44C16 -38 12 -34 14 -30M32 -46C30 -40 34 -36 32 -30", "rgba(90,20,40,.4)", 1.6); }, "#6d2438", 1.6);
    p.shape("M26 -32C30 -42 40 -40 46 -32C50 -26 47 -16 42 -14C38 -20 34 -26 26 -32Z", "#6fa0bd", null, "#2f5168", 1.5);
    p.shape("M1 -32L45 -32L40 0L6 0Z", "#d6a35e", () => {
      for (let y = -32, j = 0; y < 2; y += 5.4, j++) for (let x = -4 + (j % 2) * 5; x < 50; x += 10) p.box(x, y, 9, 4.6, 2, j % 2 ? "#c98f4a" : "#e2b472", null, "rgba(110,64,26,.55)", 0.8);
      p.shade(0, -18, 48, 18, "b", "#4a2110", 0.36);
      p.shade(26, -34, 22, 34, "r", "#4a2110", 0.26);
    }, "#6d4220", 1.7);
    p.box(-1, -35, 48, 6, 3, "#c98f4a", () => p.stripes(-2, -36, 50, 8, 4, 1, "rgba(90,50,20,.45)", true), "#6d4220", 1.6);
  }
  function bucket(p) {
    p.ground(14, 1, 19, 5, 0.46);
    p.line("M2 -25C2 -40 26 -40 26 -25", "#57606a", 1.6);
    p.shape("M0 -26L28 -26L24 0L4 0Z", p.metal(0, 0, 28, 0, "steel"), () => {
      p.stripes(0, -20, 28, 14, 11, 1.4, "rgba(70,80,92,.4)");
      p.shade(0, -14, 28, 14, "b", "#2a3440", 0.4);
    }, "#48525e", 1.7);
    p.oval(14, -26, 14, 3.4, "#7fb9d0", () => p.line("M6 -26C10 -28 18 -28 22 -26", "rgba(255,255,255,.8)", 1), "#48525e", 1.5);
  }
  function yarn(p) {
    p.ground(8, 1, 13, 3.6, 0.42);
    p.line("M14 -3C24 2 34 -6 46 -1", "#c9546c", 1.5);
    p.oval(8, -8.5, 9, 8.8, p.rad(5, -12, 13, "#f0909f", "#d9607a", "#a83c58"), () => p.line("M-1 -12C4 -18 12 -18 17 -11M-1 -7C5 -14 13 -13 17 -6M1 -2C6 -9 12 -9 16 -2M4 -17C0 -10 1 -4 5 0M11 -17C16 -10 15 -4 11 0", "rgba(110,24,50,.5)", 1), "#6d2438", 1.5);
    p.line("M2 -21L15 0M17 -20L4 0", "#7a4a26", 2.6);
    p.line("M2 -21L15 0M17 -20L4 0", "#e2b472", 1.2);
  }
  function sockLine(p, x0, y0, x1, y1, n) {
    const sag = 9, at = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag];
    const cols = [["#e8586a", "#ffe6c0", "stripe"], ["#f0c457", "#d9594e", "dots"], ["#5b8fd0", "#fff3da", "stripe"], ["#7fb8a4", "#f7d25c", "dots"], ["#c986b8", "#fff3da", "stripe"], ["#f6ead2", "#5b8fd0", "stripe"], ["#d9794a", "#fff3da", "dots"]];
    p.line(`M${x0} ${y0}Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + sag * 2} ${x1} ${y1}`, "#7a5a3a", 1.3);
    [[x0, y0], [x1, y1]].forEach(([x, y]) => p.oval(x, y, 1.9, 1.9, "#8a8178", null, "#4a3a30", 0.9));
    for (let i = 0; i < n; i++) {
      const [x, y] = at((i + 0.7) / (n + 0.4)), k = cols[i % cols.length];
      p.at(x, y, 0.82, () => {
        p.at(3, 3, 1, () => p.fill("M-6 0L6 0L6 17C7 22 16 23 16.500 29C17 34 9 35.500 2 33C-5 30 -7 24 -6.400 17Z", "rgba(80,40,20,.18)"));
        sock(p, k[0], k[1], k[2]);
        p.box(-2, -5, 4, 9, 1, "#e9c287", () => p.line("M0 -5L0 4", "rgba(90,50,20,.6)", 0.8), "#7a4a26", 1);
      }, (i % 2 ? 0.05 : -0.06));
    }
  }

  // Cardboard sign on a wire hanger. Local size is the logo's own 420 x 134 plus the board around it.
  function sign(p) {
    p.at(210, 0, 1.12, () => p.at(-210, -8, 1, () => {
      p.line(LOGO.hanger, "#5b5148", 5.4);
      p.line(LOGO.hanger, "#b9b2a8", 3);
      p.at(-0.6, -0.9, 1, () => p.line(LOGO.hanger, "rgba(255,255,255,.7)", 0.9));
    }));
    const board = "M-34 -20L58 -26L63 -21L70 -26L214 -22L330 -27L446 -22L455 -14L452 48L457 58L452 66L455 138L430 158L300 153L292 158L284 153L150 157L-26 153L-36 144L-33 70L-38 62L-33 54Z";
    p.cast(board, 9, 12, 0.24);
    p.shape(board, p.lin(0, -26, 60, 158, "#e0b67e", "#d3a467", "#c08d51"), () => {
      p.stripes(-40, -30, 500, 190, 5.2, 1.1, "rgba(122,74,32,.13)");
      p.stripes(-40, -27.6, 500, 190, 5.2, 0.8, "rgba(255,238,200,.2)");
      p.specks(-40, -30, 500, 190, 150, ["rgba(110,64,28,.22)", "rgba(255,236,196,.3)"], 1.1, 5);
      p.at(402, 122, 1, () => {
        p.box(-22, -18, 44, 36, 3, null, null, "rgba(110,52,30,.4)", 2);
        p.line("M-10 9L-10 -9M-15 -3L-10 -10L-5 -3M10 9L10 -9M5 -3L10 -10L15 -3M-15 13L15 13", "rgba(110,52,30,.42)", 2.2);
      }, 0.05);
      p.letters("FRAGILE", 312, 148, 12, "rgba(110,52,30,.34)", 1.6, "left");
      p.line("M318 -30C314 30 320 90 315 160", "rgba(96,54,22,.32)", 2);
      p.line("M321 -30C317 30 323 90 318 160", "rgba(255,240,205,.4)", 1.4);
      p.shade(-40, 100, 500, 60, "b", "#5c2f12", 0.24);
      p.shade(-40, -30, 500, 40, "t", "#fff2cf", 0.4);
    }, "#7a4a26", 2.8);
    p.line("M-24 156.500" + Array.from({ length: 41 }, (_, i) => `Q${-21.25 + i * 11} ${i % 2 ? 161 : 152} ${-13 + i * 11} 156.500`).join(""), "rgba(112,64,28,.55)", 1.5);
    p.shape("M455 138L430 158L427 134Z", p.lin(428, 134, 446, 152, "#f0d2a0", "#c79757"), null, "#7a4a26", 1.8);
    p.at(1.6, 2.6, 1, () => LOGO.word.forEach((d) => p.line(d, "rgba(74,30,24,.3)", 18)));
    LOGO.word.forEach((d, i) => A.brush(p, d, 17.5, "#8d2343", 21 + i * 7));
    p.at(75, 22, 1.3, () => p.at(-72, -24, 1, () => {
      p.fill(LOGO.heart, "#dc3a40");
      p.line("M63.500 18C63 21 65 24 67.500 26.500", "rgba(255,214,204,.85)", 1.6);
    }));
    p.line("M136 100L136 111M285 118L284 131", "#8d2343", 4.2);
    p.fill("M133.600 110C133.600 115 138.400 115 138.400 110ZM281.600 130C281.600 136 286.800 136 286.800 130Z", "#8d2343");
    p.specks(-10, 104, 60, 40, 9, ["#8d2343"], 1.7, 9);
    p.specks(400, 4, 40, 30, 6, ["#8d2343"], 1.5, 4);
    [[96, -24, -0.06], [324, -26, 0.08]].forEach(([x, y, a]) => p.at(x, y, 1.15, () => {
      p.shape("M-6 -22L6 -22L5 16L1 20L-1 20L-5 16Z", p.lin(-6, 0, 6, 0, "#f3d49a", "#dcae68", "#b98643"), () => {
        p.line("M0 -22L0 20", "rgba(90,48,20,.55)", 1.2);
        p.line("M-3.500 -18L-3 12", "rgba(255,246,220,.7)", 1);
      }, "#7a4a26", 1.6);
      p.line("M-7 -4L7 -4M-7 -1L7 -1", "#8f8a86", 1.8);
    }, a));
    [[-30, -10, -0.7], [448, -12, 0.66], [-26, 146, 0.6]].forEach(([x, y, a]) => p.at(x, y, 1, () => {
      const d = "M-26 -8L-23 -5L-26 -2L-23 1L-26 4L-23 8L24 8L26 5L23 2L26 -1L23 -4L26 -8Z";
      p.cast(d, 1.5, 2, 0.14);
      p.shape(d, "rgba(246,226,150,.88)", () => {
        p.stripes(-26, -8, 54, 18, 5, 1.6, "rgba(255,255,255,.3)", true);
        p.rect(-26, -8, 54, 2.4, "rgba(255,255,255,.5)");
      }, "rgba(160,120,50,.55)", 1);
    }, a));
  }

  const TOPS = [["tee", "#e8586a", "stripe", "#fff0dc"], ["shirt", "#6fa0bd", "check", "#dcecf2"], ["tee", "#f0c457", "cat", "#4a3350"], ["knit", "#c986b8"], ["tee", "#7fb8a4", "star", "#fff0b8"], ["dress", "#f08aa0", "dots", "#fff3ea"]];

  A.rooms[1] = {
    ink: "#56301f", h: 372, minW: 322,
    layout(W, H) {
      const phone = W < 470, wide = W >= 690;
      const floorH = Math.min(178, 122 + (H - 372) * 0.4), F = H - floorH;
      const k = Math.max(0, Math.min(1, (W - 320) / 480));
      const sw = 56 + 94 * k, sh = 50 + 72 * k;
      const v = { W, H, F, phone, wide, sw, sh };
      const ss = phone ? Math.min(0.5, (W * 0.7) / 494) : wide ? 0.6 : 0.54;
      v.sign = { x: W / 2 + (phone ? 0 : wide ? 10 : 26), y: (phone ? 8 : 6) + 78 * ss, s: ss };
      v.signB = v.sign.y + 158 * ss;
      v.win = phone ? { x: 22, y: Math.max(v.signB + 14, F - 186) } : { x: sw - 16, y: 58 };
      if (!phone) {
        v.size = { ward: 100, bed: 178, lamp: 42, sew: 114, rail: W > 760 ? 134 : 122, box: 74 };
        const list = wide ? ["ward", "bed", "lamp", "sew", "rail", "box"] : ["bed", "lamp", "sew", "rail"];
        v.at = {};
        spread(wide ? 50 : 20, W - (wide ? 26 : 24), list.map((n) => v.size[n])).forEach((x, i) => { v.at[list[i]] = x; });
        if (wide) v.win.x = v.at.bed - 1;
      }
      v.lane = { x0: 40, x1: W - 40, y0: F + floorH * 0.56, y1: H - 14 };
      v.home = { x: W * 0.47, y: F + floorH * 0.74 };
      v.door = { x: W + 30, y: F + floorH * 0.7 };
      const box = phone ? { x: W - 78, y: F + floorH * 0.62 } : wide ? { x: W - 184, y: F + floorH * 0.62 } : { x: W - 92, y: F + floorH * 0.68 };
      const rw = phone ? Math.min(124, W * 0.355) : v.size.rail, rx = phone ? W - rw - 12 : v.at.rail;
      v.store = {
        socks: { x: box.x - 6, y: box.y - 58, w: 78, h: 62, bx: box.x + 32, by: box.y - 14 },
        shirts: { x: rx, y: F - 118, w: rw, h: 138, bx: rx + rw / 2, by: F - 26 },
      };
      return v;
    },
    paint(p, v) {
      const { W, H, F, phone, wide, sw } = v, fh = H - F;
      p.wood(-2, -v.bleed.t - 2, W + 4, v.bleed.t + 6, 0, WALNUT, 3);
      wallpaper(p, v);
      if (wide) {
        p.at(W - 42, 142, 0.94, () => bricks(p));
        p.at(1, 150, 0.98, () => patch(p), -0.03);
      }
      attic(p, v);
      floor(p, Object.assign({}, v, { H: H + v.bleed.b }));
      p.at(v.win.x, v.win.y, 1, () => windowPane(p));
      // fairy light wire
      const wire = lights(v);
      p.line(wire.d, "#4c5a3c", 1.3);
      wire.bulbs.forEach(([x, y], i) => p.at(x, y, 1, () => {
        p.rect(-1.3, -0.5, 2.6, 3, "#4c5a3c");
        p.oval(0, 5, 2.5, 3.3, BULB[i % 4], () => p.oval(-0.8, 4, 0.8, 1.4, "rgba(255,255,255,.85)", null, 0), "rgba(120,60,30,.6)", 0.7);
      }));
      p.at(v.sign.x, v.sign.y, v.sign.s, () => p.at(-210, 0, 1, () => sign(p)), -0.018);
      p.oval(v.sign.x + 1, v.sign.y - 72 * v.sign.s, 2.4, 2.4, "#9a938c", null, "#4a3a30", 1);

      if (phone) {
        const tall = F > 285, rw = Math.min(124, W * 0.355), rx = W - rw - 12;
        if (tall) sockLine(p, 122, v.signB + 12, W - 8, v.signB + 8, 6);
        if (tall) p.at(124, F - 153, 0.96, () => poster(p), 0.03);
        else p.at(163, v.signB + 5, 0.78, () => poster(p), 0.03);
        p.at(4, F + 26, 1, () => bed(p));
        p.at(rx, F + 24, 1, () => rail(p, rw, TOPS.slice(0, 5)));
        p.at(174, F + 34, 0.95, () => crateLamp(p));
        p.at(W * 0.44, F + fh * 0.75, 1, () => rug(p, 98, fh * 0.15));
        v.lamp = { x: 187, y: F + 34 - 72 };
      } else {
        const { at, size } = v;
        if (wide) {
          p.at(at.box + 4, 104, 0.98, () => poster(p), 0.035);
          p.at(at.lamp - 30, v.signB + 9, 0.95, () => firstDollar(p), -0.03);
          p.at(at.ward + 34, F - 160, 1, () => suitcase(p));
        }
        p.at(at.sew - 8, v.signB + 6, 0.84, () => sketch(p), -0.05);
        sockLine(p, W / 2 + 244 * v.sign.s + 4, 40, W - sw * 0.52, 58, wide ? 5 : 3);
        if (wide) p.at(at.ward, F + 14, 1, () => wardrobe(p));
        p.at(at.bed, F + 26, 1, () => bed(p));
        p.at(at.lamp, F + 24, 1, () => crateLamp(p));
        p.at(at.sew, F + 20, 1, () => sewing(p));
        p.at(at.sew + 38, F + 36, 1, () => stool(p));
        p.at(at.rail, F + 22, 1, () => rail(p, size.rail, W > 760 ? TOPS : TOPS.slice(0, 5)));
        p.at(W * 0.5, F + fh * 0.76, 1, () => rug(p, 122, fh * 0.155));
        v.lamp = { x: at.lamp + 14, y: F + 24 - 72 };
      }
      this.near(p, v);
      this.light(p, v);
      A.paper(p.c, p.c.canvas.width, p.c.canvas.height);
    },
    // Things nearest the viewer. They stay at the edges so the walking lane is clear.
    near(p, v) {
      const { W, H, F, phone, wide } = v, fh = H - F;
      if (phone) {
        p.at(W - 78, F + fh * 0.62, 0.92, () => sockBox(p));
        p.at(8, F + fh * 0.66, 0.86, () => bucket(p));
        v.drip = { x: 20, y0: v.sh * (1 - 20 / v.sw) + 8, y1: F + fh * 0.66 - 23 };
        return;
      }
      if (wide) {
        p.at(v.at.box - 2, F + 24, 1, () => { p.ground(36, 1, 46, 7, 0.45); closedBox(p, 72, 46, "TEES"); });
        p.at(v.at.box + 8, F + 24 - 46, 1, () => closedBox(p, 52, 34));
        p.at(W - 184, F + fh * 0.62, 1, () => sockBox(p));
        p.at(26, F + fh * 0.7, 1, () => basket(p));
        p.at(v.at.sew + 106, F + fh * 0.6, 0.95, () => bucket(p));
        v.drip = { x: v.at.sew + 106 + 13, y0: 8, y1: F + fh * 0.6 - 25 };
        p.at(W * 0.5 + 142, F + fh * 0.84, 1, () => yarn(p));
      } else {
        p.at(W - 92, F + fh * 0.68, 0.96, () => sockBox(p));
        p.at(14, F + fh * 0.7, 0.96, () => basket(p));
      }
    },
    // Morning sun through the window, lamp glow, darker corners.
    light(p, v) {
      const { W, H, F } = v, c = p.c, { x, y } = v.win;
      const fy = F + (H - F) * 0.34, fb = F + (H - F) * 0.86, dx = v.phone ? 66 : 96;
      c.save();
      c.globalCompositeOperation = "lighter";
      for (let i = 0; i < 6; i++) {
        const e = i * 6 - 10;
        p.fill(`M${x + 7 - e * 0.3} ${y + 7}L${x + 77 + e * 0.3} ${y + 7}L${x + 77 + dx + 62 + e} ${fb}L${x + dx - 8 - e} ${fb}Z`, p.lin(x, y, x + dx + 60, fb, "rgba(255,214,130,.055)", "rgba(255,206,120,.026)", "rgba(255,200,110,.004)"));
      }
      c.restore();
      // the window laid out in light on the boards
      const quad = (u0, v0, u1, v1) => {
        const pt = (u, w) => { const yy = fy + (fb - fy) * w; return `${x + dx * (0.5 + 0.62 * w) + (74 + 22 * w) * u} ${yy}`; };
        return `M${pt(u0, v0)}L${pt(u1, v0)}L${pt(u1, v1)}L${pt(u0, v1)}Z`;
      };
      c.save();
      c.globalCompositeOperation = "soft-light";
      [[0, 0, 0.47, 0.47], [0.54, 0, 1, 0.47], [0, 0.55, 0.47, 1], [0.54, 0.55, 1, 1]].forEach((q) => { p.fill(quad(...q), "rgba(255,240,190,.95)"); p.fill(quad(...q), "rgba(255,240,190,.6)"); });
      c.restore();
      p.glow(v.lamp.x, v.lamp.y, 92, "#ffbe5c", 0.42);
      p.glow(v.lamp.x, v.lamp.y - 4, 34, "#ffe6a0", 0.4);
      A.vignette(p, W, H, "#3a1408", 0.4);
    },
    // Everything that moves on its own.
    live(p, v, t, still) {
      const wire = v.wire || (v.wire = lights(v));
      wire.bulbs.forEach(([x, y], i) => {
        const a = still ? 0.6 : 0.42 + 0.3 * Math.sin(t * 1.7 + i * 1.9) + 0.1 * Math.sin(t * 5.3 + i);
        A.halo(p, x, y + 5, 15, BULB[i % 4], Math.max(0.1, a));
      });
      if (still) return;
      A.halo(p, v.lamp.x, v.lamp.y, 70, "#ffbe5c", 0.09 + 0.03 * Math.sin(t * 2.3) + 0.02 * Math.sin(t * 7.1));
      A.motes(p, t, v.win.x + 30, v.win.y + 20, v.phone ? 150 : 210, v.H - v.win.y - 50, v.phone ? 14 : 24, "#fff0bc");
      if (v.drip) {
        const { x, y0, y1 } = v.drip, q = (t % 2.6) / 2.6;
        if (q < 0.45) { const f = (q / 0.45) ** 2; p.fill(`M${x} ${y0 + (y1 - y0) * f - 4}C${x + 2} ${y0 + (y1 - y0) * f} ${x + 1.8} ${y0 + (y1 - y0) * f + 2.4} ${x} ${y0 + (y1 - y0) * f + 2.4}C${x - 1.8} ${y0 + (y1 - y0) * f + 2.4} ${x - 2} ${y0 + (y1 - y0) * f} ${x} ${y0 + (y1 - y0) * f - 4}Z`, "rgba(150,206,232,.95)"); }
        else if (q < 0.75) { const f = (q - 0.45) / 0.3; p.c.globalAlpha = 1 - f; p.oval(x, y1, 2 + f * 9, 0.6 + f * 2, null, null, "rgba(255,255,255,.95)", 0.9); p.c.globalAlpha = 1; }
      }
    },
  };

  const BULB = ["#ffd76a", "#ff9d7a", "#fff0b0", "#8fd6c8"];
  function lights(v) {
    const { W, sw, sh } = v, x0 = sw * 0.42, y0 = sh * 0.58 + 7, x1 = W - x0;
    const spans = v.phone ? 3 : 5, step = (x1 - x0) / spans, bulbs = [];
    let d = `M${x0} ${y0}`, py = y0;
    for (let i = 0; i < spans; i++) {
      const a = x0 + i * step, b = a + step, ny = i === spans - 1 ? y0 : 7;
      const cy = Math.max(py, ny) + 20;
      d += `Q${(a + b) / 2} ${cy} ${b} ${ny}`;
      const n = Math.max(3, Math.round(step / 20));
      for (let q = 0; q < n; q++) { const u = (q + 0.5) / n, w = 1 - u; bulbs.push([w * w * a + 2 * w * u * (a + b) / 2 + u * u * b, w * w * py + 2 * w * u * cy + u * u * ny]); }
      py = ny;
    }
    return { d, bulbs };
  }
})(window.LIUUArt);
