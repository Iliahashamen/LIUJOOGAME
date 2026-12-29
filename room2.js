// Level 2: a market stall on a sunny corner. Painted planks, striped awning, proper stock.
(function (A) {
  "use strict";
  const { TAU, rng, mix, dark, light, alpha, LOGO, stack, shoe, hang, spread } = A;
  const TEAL = "#4c9892", OAK = "#c5803f", HONEY = "#dba258";
  const RED = "#d6433f", CREAM = "#fff1d6";
  const FLAGS = ["#f2b93b", "#fff1d6", "#d6433f", "#6cb7c9", "#f08a5a"];

  function wall(p, v) {
    const { W, F } = v, r = rng(23);
    let x = -8;
    for (let i = 0; x < W; i++) {
      const w = 23 + r() * 7, col = [TEAL, "#55a39b", "#438a85", "#5cab9f"][Math.floor(r() * 4)];
      p.rect(x, 0, w, F, p.lin(x, 0, x + w, 0, light(col, 0.1), col, dark(col, 0.1)));
      p.clip(A.rr(x, 0, w, F, 0), () => p.grain(x, 0, w, F, col, 300 + i, true));
      p.line(`M${x} 0L${x} ${F}`, "rgba(16,50,50,.62)", 1.5);
      p.line(`M${x + 1.7} 0L${x + 1.7} ${F}`, "rgba(214,255,240,.22)", 1);
      // paint worn back to the wood
      if (r() < 0.62) {
        const y = 80 + r() * (F - 110), h = 8 + r() * 24;
        p.fill(`M${x + 1} ${y}C${x + 5} ${y + h * 0.2} ${x + 3} ${y + h * 0.6} ${x + 6} ${y + h * 0.7}C${x + 5} ${y + h} ${x + 2} ${y + h} ${x + 1} ${y + h}Z`, "#c69a66");
        p.line(`M${x + 1} ${y}C${x + 5} ${y + h * 0.2} ${x + 3} ${y + h * 0.6} ${x + 6} ${y + h * 0.7}C${x + 5} ${y + h} ${x + 2} ${y + h} ${x + 1} ${y + h}`, "rgba(16,50,50,.4)", 0.8);
      }
      [96, F - 22].forEach((y) => p.oval(x + w / 2, y, 1.1, 1.1, "rgba(20,44,44,.7)", null, 0));
      x += w;
    }
    p.wood(-6, F - 14, W + 12, 15, 1, "#a8683a", 61);
    p.rect(0, F + 1, W, 9, p.lin(0, F + 1, 0, F + 10, "rgba(40,26,20,.5)", "rgba(40,26,20,0)"));
    p.rect(0, 50, W, 74, p.lin(0, 50, 0, 124, "rgba(8,34,40,.52)", "rgba(8,34,40,0)"));
  }

  // Paving slabs: wide and shallow, growing towards the front, sand and grass in the joints.
  function paving(p, v) {
    const { W, H, F } = v, r = rng(57);
    p.rect(0, F, W, H - F, p.lin(0, F, 0, H, "#b39c80", "#c9b496"));
    p.specks(0, F, W, H - F, W * 0.5, ["rgba(110,80,56,.3)", "rgba(255,246,222,.5)"], 1.1, 12);
    const rows = [0.045, 0.055, 0.065, 0.08, 0.095, 0.115, 0.135, 0.17, 0.24];
    const cols = ["#dccaad", "#d0ba9a", "#e4d4b8", "#cdb394", "#d9b99c", "#d6c6b0", "#e0c8a0"];
    let y = F;
    rows.forEach((k, j) => {
      const h = (H - F) * k, gap = 1 + j * 0.16;
      let x = -r() * 60;
      while (x < W) {
        const w = (30 + r() * 26) * (1 + j * 0.17), col = cols[Math.floor(r() * 7)], cut = 1.5 + h * 0.13;
        const e = () => r() * h * 0.1;
        const d = `M${x + gap + cut} ${y + gap + e()}L${x + w - gap - cut} ${y + gap + e()}L${x + w - gap} ${y + gap + cut}L${x + w - gap - e()} ${y + h - gap - cut}L${x + w - gap - cut} ${y + h - gap - e()}L${x + gap + cut} ${y + h - gap - e()}L${x + gap} ${y + h - gap - cut}L${x + gap + e()} ${y + gap + cut}Z`;
        p.shape(d, p.lin(x, y, x + w * 0.3, y + h, light(col, 0.2), col, dark(col, 0.07)), () => {
          p.specks(x, y, w, h, 5 + j, [alpha(dark(col, 0.5), 0.18), "rgba(255,250,236,.5)"], 1, Math.round(x + y));
          p.line(`M${x + cut + 3} ${y + gap + 1.6}L${x + w * 0.7} ${y + gap + 1.6}`, "rgba(255,252,240,.6)", 0.8 + j * 0.08);
          if (j > 3 && r() < 0.2) p.line(`M${x + w * 0.4} ${y + 1}L${x + w * 0.47} ${y + h * 0.5}L${x + w * 0.43} ${y + h - 1}`, "rgba(96,70,54,.34)", 0.8);
        }, "rgba(118,88,66,.6)", 0.8 + j * 0.03);
        if (r() < 0.09) p.at(x, y + h, 0.5 + j * 0.05, () => p.line("M0 0C-1 -3 -3 -5 -4 -6M0 0L0 -7M0 0C1 -3 3 -5 4 -5", "#7a9a52", 1.3));
        x += w;
      }
      y += h;
    });
  }

  function awning(p, v) {
    const { W } = v, n = Math.max(7, Math.round(W / 40) | 1), w = W / n;
    for (let i = 0; i < n; i++) {
      const x = i * w, red = i % 2 === 0, col = red ? RED : CREAM;
      p.rect(x, -4, w + 0.5, 52, p.lin(x, 0, x + w, 0, dark(col, 0.12), light(col, red ? 0.12 : 0.3), col, dark(col, 0.14)));
      p.line(`M${x} -4L${x} 48`, "rgba(110,24,24,.34)", 1.1);
      p.line(`M${x + w * 0.36} -4C${x + w * 0.4} 16 ${x + w * 0.32} 32 ${x + w * 0.38} 48`, red ? "rgba(255,200,180,.3)" : "rgba(255,255,255,.85)", 2.2);
      p.line(`M${x + w * 0.74} -4C${x + w * 0.7} 16 ${x + w * 0.78} 32 ${x + w * 0.72} 48`, "rgba(110,40,30,.2)", 2.4);
    }
    p.rect(0, -4, W, 22, p.lin(0, -4, 0, 18, "rgba(90,16,20,.42)", "rgba(90,16,20,0)"));
    p.rect(0, 36, W, 12, p.lin(0, 36, 0, 48, "rgba(90,16,20,0)", "rgba(90,16,20,.3)"));
    p.wood(-6, 44, W + 12, 6, 1, "#a8683a", 71);
    for (let i = 0; i < n; i++) {
      const x = i * w, col = i % 2 ? RED : CREAM;
      const d = `M${x} 48L${x + w} 48L${x + w} 58C${x + w} 73 ${x} 73 ${x} 58Z`;
      p.at(0, 4, 1, () => p.fill(d, "rgba(10,30,34,.3)"));
      p.shape(d, p.lin(0, 48, 0, 70, dark(col, 0.2), col, light(col, 0.12)), () => {
        p.line(`M${x + 2.6} 57C${x + 3} 69 ${x + w - 3} 69 ${x + w - 2.6} 57`, i % 2 ? "#ffd9a0" : "#e07a5f", 1.5);
        p.line(`M${x + w * 0.34} 48L${x + w * 0.36} 66`, "rgba(255,255,255,.4)", 1.8);
      }, "#7c2420", 1.5);
    }
  }
  function posts(p, v) {
    const { W, F } = v;
    [6, W - 20].forEach((x, i) => {
      p.ground(x + 7, F + 23, 17, 5, 0.42);
      p.wood(x, 50, 14, F - 28, 1.5, OAK, 80 + i, true);
      p.wood(x - 3, F + 10, 20, 14, 1.5, "#a8683a", 82 + i);
      const s = i ? -1 : 1, cx = i ? x : x + 14;
      p.shape(`M${cx} 62L${cx + 22 * s} 62C${cx + 12 * s} 68 ${cx + 4 * s} 78 ${cx} 92Z`, p.lin(cx, 60, cx, 92, "#cf8c4a", "#96592b"), null, null, 1.6);
    });
  }

  function chain(p, x, y0, y1) {
    p.oval(x, y1 + 1, 3.6, 3.6, null, null, "#5a4636", 2);
    for (let y = y0; y < y1 - 1; y += 5.4) {
      const k = Math.round((y - y0) / 5.4) % 2;
      p.oval(x, y + 2.7, k ? 0.9 : 2.2, 3.5, null, null, "#4a3628", 2);
      p.oval(x, y + 2.7, k ? 0.9 : 2.2, 3.5, null, null, "#d9b98a", 0.8);
    }
  }
  function sign(p) {
    const wood = "#7a4224";
    const plaque = "M-20 -30L148 -30C160 -30 164 -40 172 -52C184 -70 236 -70 248 -52C256 -40 260 -30 272 -30L440 -30C440 -12 452 0 470 0L470 124C452 124 440 138 440 156L-20 156C-20 138 -32 124 -50 124L-50 0C-32 0 -20 -12 -20 -30Z";
    p.cast(plaque, 9, 14, 0.34);
    p.shape(plaque, p.lin(0, -60, 0, 156, "#94552e", wood, "#62331a"), () => {
      for (let i = 0; i < 5; i++) {
        const y = -70 + i * 46;
        p.rect(-52, y, 524, 46, alpha(i % 2 ? "#a4633a" : "#6a381d", 0.3));
        p.grain(-52, y, 524, 46, i % 2 ? "#8c4e2b" : "#74401f", 40 + i);
        p.line(`M-52 ${y}L472 ${y}`, "rgba(46,18,8,.55)", 1.6);
        p.line(`M-52 ${y + 1.8}L472 ${y + 1.8}`, "rgba(255,206,150,.2)", 1);
      }
      p.shade(-52, 70, 524, 90, "b", "#2c0f06", 0.36);
      p.shade(-52, -72, 524, 70, "t", "#ffd9a0", 0.26);
    }, "#3d1a0d", 3.6);
    const rim = "M-10 -20L152 -20C166 -20 172 -34 180 -46C190 -60 230 -60 240 -46C248 -34 254 -20 268 -20L430 -20C432 -4 444 8 460 10L460 114C444 116 432 130 430 146L-10 146C-12 130 -24 116 -40 114L-40 10C-24 8 -12 -4 -10 -20Z";
    p.at(0, 1.4, 1, () => p.line(rim, "rgba(40,14,6,.7)", 5.4));
    p.line(rim, "#dba03c", 4);
    p.at(-0.5, -0.9, 1, () => p.line(rim, "rgba(255,240,190,.75)", 1.2));
    p.at(210, -30, 0.36, () => p.at(-211, 8, 1, () => {
      p.at(0, 5, 1, () => p.line(LOGO.hanger + "M64 9L358 9", "#33130a", 16));
      p.line(LOGO.hanger + "M64 9L358 9", "#f1c566", 11);
      p.at(-1, -3, 1, () => p.line(LOGO.hanger, "#fff2c2", 3));
    }));
    // letters cut in and painted: dark upper wall of the cut, light lower one
    LOGO.word.forEach((d) => {
      p.at(1.2, 2.6, 1, () => p.line(d, "rgba(255,206,150,.34)", 22));
      p.line(d, "#2f1109", 21.5);
      p.line(d, "#ffe9bd", 15.4);
    });
    LOGO.word.forEach((d) => {
      p.at(-1.5, -2.2, 1, () => p.line(d, "#d79f58", 8.8));
      p.at(0.9, 1.5, 1, () => p.line(d, "#fff3d2", 8.8));
      p.at(1.6, 2.8, 1, () => p.line(d, "rgba(255,255,255,.75)", 1.7));
    });
    p.at(75, 22, 1.36, () => p.at(-72, -24, 1, () => {
      p.shape(LOGO.heart, "#d8413c", () => p.shade(56, 8, 34, 14, "t", "#7c1414", 0.6), "#2f1109", 3);
      p.line("M69 30.500C76 26 81 22 82 17", "rgba(255,216,190,.85)", 1.5);
    }));
    [[-34, 62], [454, 62]].forEach(([x, y]) => p.oval(x, y, 6, 6, p.metal(x - 6, y - 6, x + 6, y + 6, "brass"), () => p.line(`M${x - 4} ${y + 3}L${x + 4} ${y - 3}`, "#5a3513", 1.8), "#3d1a0d", 1.8));
  }

  // Price tag with the text centred inside it. Hangs from its hole at 0,0.
  function tag(p, text, rot) {
    const w = 11 + text.length * 5.2;
    p.at(0, 0, 1, () => {
      p.line("M0 -6C2 -4 2 -2 0 0", "#8a6a44", 0.9);
      p.shape(`M${-w / 2} 5L${-w / 2 + 5} 0L${w / 2 - 5} 0L${w / 2} 5L${w / 2} 17L${-w / 2} 17Z`, "#fff6da", () => p.rect(-w / 2, 15, w, 3, "#e9b04e"), "#8a5a34", 1.2);
      p.oval(0, 3, 1.2, 1.2, "#8a5a34", null, 0);
      p.letters(text, 0, 13.2, 7.4, "#b0353f", 1.8);
    }, rot || 0);
  }

  // Vintage till. 54 wide, 47 tall, sits on y = 0.
  function till(p) {
    p.ground(27, 0.5, 32, 3, 0.5);
    p.wood(-1, -13, 56, 13, 2, "#8a5230", 13);
    p.box(5, -10.5, 44, 7.5, 1.5, "#9c6238", null, "#3d1d10", 1.1);
    p.oval(27, -6.8, 3, 1.8, p.metal(24, 0, 30, 0, "gold"), null, "#5a3416", 1);
    p.shape("M3 -13L7 -31C8 -34 10 -35 13 -35L41 -35C44 -35 46 -34 47 -31L51 -13Z", p.lin(0, -35, 0, -13, "#e9695f", "#cf4a46", "#a63335"), () => {
      p.shade(34, -36, 20, 24, "r", "#4d0f14", 0.36);
      p.line("M9 -32L6 -15", "rgba(255,214,200,.8)", 1.8);
    }, "#5c1a1c", 1.7);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) {
      const x = 12.5 + i * 5.7 - j * 0.1, y = -28.5 + j * 5.4;
      p.oval(x, y + 0.8, 2.1, 1.9, "rgba(70,10,14,.6)", null, 0);
      p.oval(x, y, 2.1, 1.9, i === 5 ? "#f2c14b" : "#fff6e2", null, "rgba(70,20,20,.75)", 0.7);
    }
    p.box(12, -47, 30, 13, 3, p.metal(12, 0, 42, 0, "gold"), null, "#5a3416", 1.5);
    p.box(15, -44.5, 24, 8, 1.2, "#26383a", () => p.rect(15, -44.5, 24, 3, "rgba(255,255,255,.16)"), "#5a3416", 1);
    p.letters("$12", 27, -37.8, 5.8, "#a8f0c8", 1.5);
    p.line("M50 -22L57 -27", "#6b5b50", 2.4);
    p.oval(58, -28, 2.8, 2.8, "#2c2834", null, "#15101a", 1);
  }
  function tipJar(p) {
    p.box(-8, -19, 16, 19, [2, 2, 4, 4], "rgba(214,238,238,.75)", () => {
      const r = rng(6);
      for (let i = 0; i < 22; i++) p.oval(-6 + r() * 12, -1 - r() * 8, 2.2, 1.4, r() < 0.6 ? "#f2c14b" : "#d9dde2", null, "#8a5a1c", 0.5);
      p.fill("M-3 -10L4 -13L7 -8L0 -6Z", "#9ccf96");
      p.line("M-5.500 -16L-5.500 -4", "rgba(255,255,255,.95)", 1.5);
    }, "#4d7478", 1.3);
    p.box(-7, -11.5, 14, 6.5, 0.8, "#fff6da", null, "#8a5a34", 0.8);
    p.letters("TIPS", 0, -6.6, 3.8, "#b0353f", 1.8);
  }
  // Rolled socks in a wicker tray. 46 wide.
  function sockTray(p) {
    const cols = [["#e8586a", "#fff0dc"], ["#5b8fd0", "#f7d25c"], ["#f0c457", "#d9594e"], ["#7fb8a4", "#fff3da"], ["#c986b8", "#fff3da"], ["#f6ead2", "#5b8fd0"]];
    [[7, -16], [18, -18], [29, -17], [39, -15.5], [13, -11], [24, -12], [34, -11]].forEach(([x, y], i) => {
      const [a, b] = cols[i % 6];
      p.oval(x, y, 6.6, 5.8, p.rad(x - 2, y - 2, 9, light(a, 0.3), a), () => {
        p.line(`M${x - 5} ${y - 2}C${x - 1} ${y - 5} ${x + 3} ${y - 4} ${x + 5} ${y}M${x - 6} ${y + 1.6}C${x - 1} ${y - 1.4} ${x + 3} ${y - 0.4} ${x + 5} ${y + 3.6}`, b, 1.6);
      }, dark(a, 0.6), 1.2);
      p.line(`M${x + 1.500} ${y - 2}C${x + 3.500} ${y - 1} ${x + 3} ${y + 2} ${x + 0.500} ${y + 1.500}`, dark(a, 0.5), 0.9);
    });
    p.shape("M0 -13L46 -13L42 0L4 0Z", "#d6a35e", () => {
      for (let y = -13, j = 0; y < 1; y += 4.4, j++) for (let x = -3 + (j % 2) * 4; x < 48; x += 8) p.box(x, y, 7.2, 3.8, 1.6, j % 2 ? "#c98f4a" : "#e2b472", null, "rgba(110,64,26,.55)", 0.7);
      p.shade(0, -8, 46, 8, "b", "#4a2110", 0.36);
    }, "#6d4220", 1.5);
    p.box(-1.500, -15, 49, 4, 2, "#c98f4a", () => p.stripes(-2, -16, 50, 6, 3.4, 0.9, "rgba(90,50,20,.45)", true), "#6d4220", 1.3);
  }
  function counter(p, w) {
    p.ground(w / 2, 2, w * 0.56, 11, 0.55);
    p.wood(3, -84, w - 6, 82, 1.5, OAK, 31, true);
    p.clip(A.rr(4, -83, w - 8, 80, 1), () => {
      for (let x = 24; x < w - 8; x += 21) { p.line(`M${x} -84L${x} 0`, "rgba(66,28,10,.55)", 1.3); p.line(`M${x + 1.5} -84L${x + 1.5} 0`, "rgba(255,220,166,.3)", 0.9); }
      p.shade(0, -30, w, 30, "b", "#38170f", 0.4);
      p.rect(0, -84, w, 10, p.lin(0, -84, 0, -74, "rgba(40,14,6,.6)", "rgba(40,14,6,0)"));
    });
    // painted panel
    const cx = w / 2;
    p.box(cx - 44, -68, 88, 44, 4, p.lin(0, -68, 0, -24, "#5aa79f", TEAL, "#3b7f7a"), () => {
      p.grain(cx - 44, -68, 88, 44, TEAL, 12);
      p.box(cx - 40, -64, 80, 36, 3, null, null, "rgba(255,241,214,.75)", 1.2);
      p.shade(cx - 44, -68, 88, 8, "t", "#0c2a2c", 0.5);
    }, "#4a2413", 1.8);
    p.at(cx, -46, 0.135, () => p.at(-211, 0, 1, () => p.line(LOGO.hanger + "M64 9L358 9", CREAM, 13)));
    p.at(cx, -37.5, 0.38, () => p.at(-72, -24, 1, () => p.fill(LOGO.heart, "#f2b93b")));
    p.wood(0, -8, w, 8, 1.5, "#8f5731", 32);
    p.wood(-6, -93, w + 12, 11, 3, HONEY, 33);
    p.line(`M-3 -91.500L${w + 3} -91.500`, "rgba(255,246,214,.7)", 1.2);
  }

  // Free-standing shelves with folded stock. w wide, 152 tall.
  function shelves(p, w) {
    p.ground(w / 2, 1, w * 0.6, 9, 0.5);
    p.cast(`M0 -152h${w}v152h${-w}Z`, 8, 4, 0.22);
    p.rect(3, -148, w - 6, 146, p.lin(0, -148, 0, 0, "#6b3c20", "#83502c"));
    p.clip(A.rr(3, -148, w - 6, 146, 0), () => p.grain(3, -148, w - 6, 146, "#7a4726", 44, true));
    const inner = w - 14, rows = [-114, -78, -42, -8];
    const stacks = [
      [["#4f78b4", "#3a5d94", "#6f97cc", "#2f4a78"], ["#2f4a78", "#5b86c0", "#3a5d94"], ["#7ba0d0", "#4f78b4", "#2f4a78", "#5b86c0"]],
      [["#e8586a", "#f4e2c4", "#f0c457"], ["#7fb8a4", "#fff0dc", "#c986b8", "#e8586a"], ["#f0c457", "#5b8fd0", "#f4e2c4"]],
    ];
    rows.forEach((y, j) => {
      p.rect(4, y - 34, w - 8, 12, p.lin(0, y - 34, 0, y - 22, "rgba(30,10,4,.62)", "rgba(30,10,4,0)"));
      if (j < 2) {
        const n = w > 116 ? 3 : 2, sw = inner / n - 4;
        for (let i = 0; i < n; i++) p.at(8 + i * (inner / n) + 1, y, 1, () => stack(p, sw, stacks[j][i], 20 + i + j * 5));
      } else if (j === 2) {
        // shoe boxes and a pair on show
        [["#f2b93b", 0], ["#e8586a", 1]].forEach(([c, i]) => p.at(9, y - i * 12, 1, () => {
          p.box(0, -11, 32, 11, 1, c, () => p.shade(0, -5, 32, 5, "b", "#38170f", 0.3), dark(c, 0.6), 1.2);
          p.box(-1, -12, 34, 4, 1, light(c, 0.3), null, dark(c, 0.6), 1.1);
          p.box(11, -6.6, 11, 4.4, 0.5, "#fff6e2", null, 0);
        }));
        p.at(46, y, 0.95, () => shoe(p, "#5b8fd0", "#fff0dc"));
        if (w > 100) p.at(74, y, 0.95, () => shoe(p, "#d9594e", "#f7d25c"));
      } else {
        const bw = (inner - 4) / 2;
        [0, 1].forEach((i) => p.at(9 + i * (bw + 4), y, bw / 46, () => sockTray(p)));
      }
      p.wood(3, y, w - 6, 5, 0.5, HONEY, 50 + j);
      p.rect(4, y + 5, w - 8, 3, "rgba(30,10,4,.45)");
    });
    p.wood(-1, -152, 7, 152, 1, OAK, 55, true);
    p.wood(w - 6, -152, 7, 152, 1, OAK, 56, true);
    p.wood(-5, -158, w + 10, 9, 2.5, HONEY, 57);
    p.at(w * 0.3, -107, 1, () => tag(p, "$15"), -0.05);
    p.at(w * 0.7, -71, 1, () => tag(p, "$8"), 0.06);
    // hats on top
    p.at(w * 0.3, -158, 1, () => {
      p.oval(0, -1.500, 20, 3.6, "#e9c67c", null, "#7a5228", 1.4);
      p.shape("M-12 -2C-13 -13 -8 -18 0 -18C8 -18 13 -13 12 -2C6 1 -6 1 -12 -2Z", p.lin(-12, 0, 12, 0, "#f6dc9c", "#e2bb6c", "#c99a4c"), () => { p.check(-14, -20, 28, 22, 1.6, "rgba(150,100,40,.2)"); p.rect(-14, -7.500, 28, 5, "#d6433f"); }, "#7a5228", 1.5);
    });
    if (w > 100) p.at(w * 0.72, -158, 1, () => {
      p.shape("M-13 -1C-14 -12 -7 -16 0 -16C8 -16 13 -11 12 -1Z", "#5b8fd0", () => { p.line("M0 -16C-4 -10 -4 -5 -4 0M0 -16C5 -10 5 -5 5 0", "rgba(20,40,80,.45)", 1); p.shade(0, -16, 14, 16, "r", "#16305a", 0.36); }, "#23406e", 1.5);
      p.shape("M10 -4C18 -4 23 -2 25 0L8 0Z", "#f2c14b", null, "#7a5228", 1.4);
      p.oval(-1, -16, 1.6, 1.3, "#f2c14b", null, "#23406e", 0.8);
    });
  }

  // A solid crate: planked front, corner posts, nails, shaded inside edge. w x h.
  function crate(p, w, h, word, fill) {
    p.rect(2, -h - 5, w - 4, 8, "#3f2010");
    if (fill) fill(p);
    p.box(0, -h, w, h, 1, "#4a2712", null, "#4a2413", 1.8);
    const n = 3, sh = (h - 2) / n;
    for (let i = 0; i < n; i++) p.wood(1, -h + i * sh + 0.8, w - 2, sh - 1.4, 0.8, [HONEY, "#cf9148", "#d79b50"][i], Math.round(w + h * i));
    p.shade(0, -h * 0.5, w, h * 0.5, "b", "#38170f", 0.3);
    [0, w - 9].forEach((x, i) => {
      p.wood(x, -h - 1, 9, h + 1, 0.8, "#bd7b3c", 90 + i, true);
      for (let k = 0; k < n; k++) [2.6, 6.4].forEach((dx) => p.oval(x + dx, -h + (k + 0.5) * sh, 0.9, 0.9, "#4b3a30", null, 0));
    });
    if (word) p.letters(word, w / 2, -h * 0.5 + 3.6, 7.6, "rgba(110,32,24,.86)", 1.7);
  }
  const jeansRolls = (w) => (p) => {
    const cols = ["#4f78b4", "#2f4a78", "#7ba0d0", "#3a5d94"];
    for (let i = 0; i < Math.floor((w - 10) / 11); i++) p.oval(11 + i * 11, -h38 - 4, 6, 6.4, cols[i % 4], () => { p.oval(11 + i * 11, -h38 - 4, 3.6, 3.8, null, null, "rgba(220,234,255,.65)", 1.2); p.oval(11 + i * 11, -h38 - 4, 1.2, 1.3, null, null, "rgba(220,234,255,.65)", 1); }, "#1d2f50", 1.3);
  };
  const h38 = 38;
  function crates(p, wide) {
    p.ground(wide ? 58 : 34, 1, wide ? 70 : 42, 8, 0.52);
    if (wide) p.at(60, 0, 1, () => crate(p, 54, 38, null, (q) => q.at(4, -36, 1, () => stack(q, 46, ["#7fb8a4", "#f0c457"], 5))));
    p.at(4, 0, 1, () => crate(p, 58, 38, "DENIM"));
    p.at(wide ? 26 : 8, -38, 1, () => crate(p, 52, 38, null, jeansRolls(52)));
    p.at(wide ? 52 : 34, -60, 1, () => {
      p.cast("M-17 -9L17 -9L17 10L-17 10Z", 1.5, 2, 0.22);
      p.shape("M-17 -9L17 -10L17.500 10L-16.500 10.500Z", "#fff6da", null, "#8a5a34", 1.2);
      p.letters("2 FOR", 0, -1.4, 5.4, "#7a4a2a", 1.5);
      p.letters("$20", 0, 7.8, 7, "#b0353f", 1.8);
    }, 0.05);
  }

  // A-frame menu, 62 wide, 80 tall.
  function chalkboard(p) {
    p.ground(31, 1, 40, 6, 0.48);
    p.line("M5 0L11 -78M57 0L51 -78", "#4a2413", 6.4);
    p.line("M5 0L11 -78M57 0L51 -78", OAK, 3.6);
    p.shape("M9 -81L53 -81L57.500 -11L4.500 -11Z", "#a8683a", () => p.grain(0, -82, 62, 74, "#a8683a", 6), "#4a2413", 1.9);
    p.shape("M13.500 -76.500L48.500 -76.500L52.500 -15.500L9.500 -15.500Z", "#2f4a46", () => p.specks(8, -78, 46, 64, 70, ["rgba(255,255,255,.08)"], 2.4, 3), "#4a2413", 1.2);
    p.letters("TODAY", 31, -64, 7.4, "#ffe08a", 1.4);
    p.line("M17 -60.500L45 -60.500", "rgba(255,255,255,.6)", 0.9);
    [["SOCKS", "$4", -50], ["TEES", "$8", -40.5], ["JEANS", "$12", -31]].forEach(([a, b, y]) => {
      p.letters(a, 15.4, y, 5, "#f4f7f2", 1.3, "left");
      p.letters(b, b.length > 2 ? 44 : 45.500, y, 5, "#ffb8a6", 1.3);
    });
    p.at(31, -22, 0.3, () => p.at(-72, -24, 1, () => p.fill(LOGO.heart, "#f08a8a")));
  }

  const BLOOM = {
    red: ["#e4504c", "#ffc8a8"], sun: ["#f6bd34", "#7a4720"], lav: ["#9a7fd0", "#d9c8f4"], pink: ["#f08aa8", "#ffe6b0"],
  };
  // Potted flowers. kind picks the bloom; about 62 tall.
  function pot(p, kind, seed) {
    const r = rng(seed || 5), [col, eye] = BLOOM[kind];
    p.ground(17, 1, 23, 6, 0.48);
    for (let i = 0; i < 26; i++) {
      const a = -Math.PI * (0.06 + 0.88 * r()), d = 10 + r() * 15, x = 17 + Math.cos(a) * d * 0.95, y = -31 + Math.sin(a) * d * 0.8;
      const c = ["#5b9a4a", "#74b45a", "#4a8440", "#8cc86a"][Math.floor(r() * 4)];
      p.at(x, y, 0.8 + r() * 0.5, () => p.shape("M0 6C-6 2 -6 -5 0 -9C6 -5 6 2 0 6Z", c, () => p.line("M0 6L0 -7", "rgba(30,70,30,.5)", 0.8), "rgba(36,72,34,.75)", 0.9), a + Math.PI / 2);
    }
    const n = kind === "sun" ? 4 : 10;
    for (let i = 0; i < n; i++) {
      const x = 17 + (i / (n - 1) - 0.5) * 38 + (r() - 0.5) * 5, y = -41 - Math.sin((i / (n - 1)) * Math.PI) * 13 + (r() - 0.5) * 10;
      if (kind === "lav") { p.line(`M${x} ${y + 14}L${x} ${y - 5}`, "#5b8a4a", 1.2); for (let k = 0; k < 5; k++) p.oval(x + (k % 2 ? 1.6 : -1.6), y - 6 + k * 3, 2.3, 1.9, k % 2 ? col : eye, null, "rgba(70,50,120,.6)", 0.6); }
      else {
        const s = kind === "sun" ? 7.4 : 4.3, m = kind === "sun" ? 11 : 5;
        if (kind === "sun") p.line(`M${x} ${y}L${17 + (x - 17) * 0.4} -26`, "#5b8a4a", 1.8);
        for (let k = 0; k < m; k++) { const a = (k / m) * TAU + i; p.at(x + Math.cos(a) * s * 0.62, y + Math.sin(a) * s * 0.62, [s * 0.52, s * 0.3], () => { p.c.fillStyle = col; p.c.beginPath(); p.c.arc(0, 0, 1, 0, TAU); p.c.fill(); p.c.lineWidth = 0.16; p.c.strokeStyle = alpha(dark(col, 0.55), 0.8); p.c.stroke(); }, a); }
        p.oval(x, y, s * 0.36, s * 0.36, eye, null, alpha(dark(col, 0.6), 0.7), 0.7);
      }
    }
    p.shape("M2 -26L32 -26L28 0L6 0Z", p.lin(2, 0, 32, 0, "#e08a5a", "#cf6f42", "#a8502e"), () => { p.line("M7 -24L9 -3", "rgba(255,214,180,.7)", 2.2); p.shade(0, -9, 34, 9, "b", "#4a1c10", 0.3); p.specks(0, -26, 34, 26, 14, ["rgba(255,226,200,.4)"], 1, 2); }, "#6d2f18", 1.7);
    p.box(-1, -31, 36, 8, 2, p.lin(0, -31, 0, -23, "#ec9c6c", "#c9683f"), null, "#6d2f18", 1.7);
  }

  // Open hatch with a view of the town. 104 x 88.
  function hatch(p) {
    const shutter = (flip) => p.at(flip ? 104 : 0, 0, [flip ? -1 : 1, 1], () => {
      p.cast("M-30 2L-2 2L-2 86L-30 86Z", 3, 5, 0.2);
      p.box(-30, 2, 28, 84, 1.5, "#d98a4a", () => {
        for (let y = 8; y < 84; y += 7) { p.rect(-27, y, 22, 5, p.lin(0, y, 0, y + 5, "#f0b06a", "#b96a30")); p.line(`M-27 ${y + 5}L-5 ${y + 5}`, "rgba(80,34,12,.6)", 0.9); }
        p.rect(-30, 2, 3, 84, "#c97b3c"); p.rect(-5, 2, 3, 84, "#c97b3c");
      }, "#5a2c14", 1.7);
    });
    shutter(false); shutter(true);
    p.box(-4, -4, 112, 96, 2, OAK, () => p.grain(-4, -4, 112, 96, OAK, 8), "#4a2413", 2);
    p.box(3, 3, 98, 80, 1, p.lin(0, 3, 0, 83, "#6fc0ea", "#a9dcf0", "#fdeec6"), () => {
      p.glow(80, 16, 30, "#fff2b8", 0.8);
      p.oval(82, 17, 7, 7, "#fff8d8", null, 0);
      p.fill("M14 22C14 17 21 16 23 19C26 14 35 16 35 21C41 20 42 27 37 27L16 27C12 27 11 23 14 22Z", "rgba(255,255,255,.96)");
      p.fill("M54 32C54 28 60 27 62 30C65 27 71 29 70 34L54 35Z", "rgba(255,255,255,.85)");
      p.fill("M0 62C14 50 30 54 44 50C62 44 84 52 106 46L106 90L0 90Z", "#a5d08c");
      [[6, 48, 20, 40, "#f4d7a4", "#c9584a"], [26, 42, 17, 46, "#e9a88c", "#8a4a5a"], [44, 50, 22, 40, "#fbe9c4", "#d9794a"], [67, 40, 16, 50, "#a9c6d6", "#5a6a8a"], [83, 49, 20, 40, "#f2c49a", "#b04a44"]].forEach(([x, y, w, h, c, roof]) => {
        p.box(x, y, w, h, 0, c, () => {
          for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) p.box(x + w * (0.2 + i * 0.38), y + 6 + j * 11, w * 0.22, 6, 0.4, j === 1 && i ? "#ffe9a0" : "#7fb0c4", null, "rgba(90,50,30,.6)", 0.6);
          p.shade(x + w * 0.5, y, w * 0.5, h, "r", "#5a2c14", 0.2);
        }, "#7a4a2a", 0.9);
        p.shape(`M${x - 2} ${y}L${x + w / 2} ${y - 11}L${x + w + 2} ${y}Z`, roof, () => p.stripes(x - 3, y - 11, w + 6, 12, 2.6, 0.7, "rgba(60,16,16,.35)"), "#7a4a2a", 0.9);
      });
      p.rect(0, 76, 106, 10, "#c9b08c");
      p.oval(60, 66, 8, 9, "#6fae5c", null, "#3f6a38", 0.9); p.oval(55, 70, 6, 6, "#86c46c", null, 0); p.rect(59, 74, 2.4, 7, "#7a4a2a");
      p.fill("M3 60L36 3L50 3L8 83L3 83Z", "rgba(255,255,255,.12)");
    }, "#4a2413", 1.6);
    p.wood(-8, 84, 120, 9, 2, HONEY, 9);
    p.at(12, 84, 0.42, () => pot(p, "red", 3));
    p.at(74, 84, 0.42, () => pot(p, "pink", 8));
  }

  // Delivery bicycle, 132 wide, 84 tall.
  function bike(p) {
    const wheel = (x) => {
      p.ground(x, 1, 26, 4.6, 0.42);
      p.oval(x, -27, 26, 26, null, null, "#2f2a30", 4.4);
      p.oval(x, -27, 23, 23, null, null, "#cfd6dc", 1.6);
      let d = "";
      for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; d += `M${x} -27L${x + Math.cos(a) * 22} ${-27 + Math.sin(a) * 22}`; }
      p.line(d, "rgba(230,236,240,.85)", 0.7);
      p.oval(x, -27, 3, 3, "#e9b85a", null, "#4a3a2a", 1.1);
    };
    wheel(27); wheel(105);
    const frame = "M27 -27L48 -60L88 -62L62 -26ZM48 -60L62 -26M27 -27L62 -26M88 -62L105 -27M46 -66L48 -60M86 -74L88 -62";
    p.line(frame, "#16413f", 6); p.line(frame, "#3f9a94", 3.8); p.at(-0.6, -1, 1, () => p.line(frame, "rgba(214,255,240,.6)", 1));
    p.shape("M34 -70C40 -72 52 -71 58 -68C54 -65 46 -64 42 -63C38 -63 34 -66 34 -70Z", "#8a5230", null, "#3d1d10", 1.6);
    p.line("M86 -74C90 -80 98 -80 100 -76M86 -74L80 -75", "#2f2a30", 3.2);
    p.oval(62, -26, 7, 7, "#d9dde2", null, "#4a3a2a", 1.5); p.line("M62 -26L68 -15M64 -14L72 -15", "#4a3a2a", 2.4);
    p.at(92, -70, 0.86, () => {
      [[10, -24, "red"], [22, -28, "sun"], [33, -24, "pink"]].forEach(([x, y, k]) => { const [c, e] = BLOOM[k]; p.line(`M${x} ${y}L${x} -8`, "#5b8a4a", 1.6); for (let q = 0; q < 6; q++) p.oval(x + Math.cos(q * 1.05) * 4, y + Math.sin(q * 1.05) * 4, 3, 3, c, null, dark(c, 0.5), 0.7); p.oval(x, y, 2.2, 2.2, e, null, 0); });
      p.shape("M2 -18C10 -24 20 -20 24 -23C32 -26 40 -20 42 -18L40 -12L4 -12Z", "#fff1d6", null, "#8a5a34", 1.3);
      p.shape("M0 -16L44 -16L39 10L5 10Z", "#d6a35e", () => { for (let y = -16, j = 0; y < 11; y += 4.8, j++) for (let x = -3 + (j % 2) * 4; x < 46; x += 8) p.box(x, y, 7.2, 4.1, 1.6, j % 2 ? "#c98f4a" : "#e2b472", null, "rgba(110,64,26,.55)", 0.7); p.shade(0, -4, 46, 15, "b", "#4a2110", 0.36); }, "#6d4220", 1.7);
    });
  }

  function wallRail(p, w, items) {
    [10, w - 10].forEach((x) => { p.line(`M${x} -12L${x} 0`, "#4a3628", 3.4); p.oval(x, -13, 3.4, 3.4, p.metal(x - 3, 0, x + 3, 0, "brass"), null, "#4a3628", 1.1); });
    p.at(2, 5, 1, () => p.line(`M0 0L${w} 0`, "rgba(8,34,40,.35)", 5));
    p.wood(-5, -2.500, w + 10, 5, 2.5, HONEY, 21);
    hang(p, 24, 0, w - 48, items, "#d9a868");
  }

  const RAIL = [["jeans", "#4f78b4"], ["shirt", "#e8776a", "check", "#fbe0cc"], ["boxers", "#fff1e0", "hearts", "#e0565a", { belt: "#e0565a" }], ["dress", "#f0b93f", "flower", "#ffffff"], ["jeans", "#2f4a78"], ["tee", "#fff0dc", "stripe", "#5b8fd0"], ["cami", "#c9a3dc"], ["skirt", "#d9594e", "check", "#7a2430"]];

  A.rooms[2] = {
    ink: "#4a2a1c", h: 410, minW: 334,
    layout(W, H) {
      const phone = W < 480, wide = W >= 740;
      const floorH = Math.min(184, 128 + (H - 410) * 0.45), F = H - floorH;
      const v = { W, H, F, phone, wide };
      const ss = phone ? Math.min(0.47, (W - 72) / 540) * (F < 300 ? 0.9 : 1) : wide ? 0.62 : 0.54;
      v.sign = { x: W / 2, y: (phone ? 84 : 86) + 68 * ss, s: ss };
      v.signB = v.sign.y + 158 * ss;
      v.lane = { x0: 44, x1: W - 44, y0: F + floorH * 0.6, y1: H - 14 };
      v.home = { x: W * 0.46, y: F + floorH * 0.76 };
      v.garland = garland(v);
      v.door = { x: W + 30, y: F + floorH * 0.8 };
      const at = (x, y, w, h, bx, by) => ({ x, y, w, h, bx, by });
      if (phone) {
        const cw = Math.min(176, W * 0.5), sw = Math.min(124, W * 0.355), ry = Math.max(v.signB + 12, F - 166), cy = F + floorH * 0.72;
        v.store = {
          shirts: at(24, ry, cw - 14, Math.max(44, F - 44 - ry), 24 + cw / 2, ry + 26),
          socks: at(22, F - 44, cw, 92, 22 + cw / 2, F - 16),
          underwear: at(W - sw - 22, F - 140, sw, 156, W - sw / 2 - 22, F - 84),
          jeans: at(W - 86, cy - 72, 70, 74, W - 52, cy - 8),
        };
      } else {
        const cx = wide ? 66 : 34, cw = wide ? 196 : 176, sx = wide ? v.sign.x + 268 * ss + 6 : W - 152, jx = v.sign.x - (wide ? 92 : 78);
        v.store = {
          shirts: at(cx, F - 180, cw, 120, cx + cw / 2, F - 100),
          socks: at(cx, F - 58, cw, 92, cx + cw / 2, F - 22),
          underwear: at(sx, F - 140, 126, 156, sx + 63, F - 84),
          jeans: at(jx, F - 46, 116, 76, jx + 58, F + 12),
        };
      }
      return v;
    },
    paint(p, v) {
      const { W, H, F, phone, wide } = v, fh = H - F, { x: sx, y: sy, s } = v.sign;
      p.rect(-2, -v.bleed.t - 2, W + 4, v.bleed.t + 4, "#d6433f");
      wall(p, v);
      paving(p, Object.assign({}, v, { H: H + v.bleed.b }));
      if (phone) {
        const cw = Math.min(176, W * 0.5), sw = Math.min(124, W * 0.355), ry = Math.max(v.signB + 12, F - 166);
        p.at(24, ry, 1, () => wallRail(p, cw - 14, F - ry > 128 ? RAIL.slice(0, 5) : [RAIL[5], RAIL[1], RAIL[2], RAIL[6]]));
        p.at(W - sw - 22, F + 16, Math.min(1, (F + 14 - v.signB) / 176), () => shelves(p, sw));
        this.hangSign(p, v);
        p.at(22, F + 48, 1, () => counter(p, cw));
        p.at(28, F + 48 - 92, 1, () => till(p));
        p.at(98, F + 48 - 92, 1, () => tipJar(p));
        p.at(114, F + 48 - 92, 1, () => sockTray(p));
        p.at(W - 82, F + fh * 0.72, 0.92, () => crates(p, false));
      } else {
        const right = wide ? W - 150 : W - 26;
        const cw = wide ? 196 : 176;
        const cx = wide ? 66 : 34;
        p.at(cx + 2, F - 178, 1, () => wallRail(p, cw - 4, wide ? RAIL.slice(0, 7) : RAIL.slice(0, 6)));
        if (wide) p.at(W - 124, 104, 0.94, () => hatch(p));
        this.hangSign(p, v);
        const sw = 126, shx = wide ? sx + 268 * s + 6 : right - sw;
        v.shx = shx;
        p.at(shx, F + 16, 0.98, () => shelves(p, sw));
        p.at(cx, F + 34, 1, () => counter(p, cw));
        p.at(cx + 10, F + 34 - 92, 1, () => till(p));
        p.at(cx + 88, F + 34 - 92, 1, () => tipJar(p));
        p.at(cx + 104, F + 34 - 92, 1, () => sockTray(p));
        if (wide) p.at(cx + 160, F + 34 - 92, 0.5, () => pot(p, "pink", 12));
        p.at(sx - (wide ? 92 : 78), F + 30, 1, () => crates(p, true));
        p.at(sx + (wide ? 44 : 42), F + 36, 1, () => chalkboard(p));
        if (wide) p.at(W - 151, F + 40, 0.96, () => bike(p));
      }
      posts(p, v);
      awning(p, v);
      if (!phone) { p.at(14, F + 50, 1, () => pot(p, "sun", 4)); }
      if (phone) p.at(6, F + fh * 0.66, 0.82, () => pot(p, "red", 5));
      else p.at(wide ? v.shx - 34 : W - 50, F + (wide ? 40 : 62), wide ? 0.72 : 0.9, () => pot(p, "lav", 9));
      this.light(p, v);
      A.paper(p.c, p.c.canvas.width, p.c.canvas.height);
    },
    hangSign(p, v) {
      const { x, y, s } = v.sign;
      chain(p, x - 150 * s, 50, y - 32 * s);
      chain(p, x + 150 * s, 50, y - 32 * s);
      p.at(x, y, s, () => p.at(-210, 0, 1, () => sign(p)));
    },
    // Noon sun in front of the awning; its scallops shade the paving behind.
    light(p, v) {
      const { W, H, F } = v, c = p.c, fh = H - F, y = F + fh * 0.36, n = Math.max(7, Math.round(W / 40) | 1), w = W / n;
      let d = `M0 ${F}L${W} ${F}L${W} ${y}`;
      for (let i = n; i > 0; i--) d += `C${i * w + 10} ${y + 17} ${(i - 1) * w + 10} ${y + 17} ${(i - 1) * w} ${y}`;
      p.fill(d + "Z", "rgba(52,34,66,.3)");
      c.save();
      c.globalCompositeOperation = "soft-light";
      p.rect(0, y, W, H - y, p.lin(0, y, 0, H, "rgba(255,232,160,.95)", "rgba(255,232,160,.35)"));
      c.restore();
      c.save();
      c.globalCompositeOperation = "lighter";
      [[0.02, 46], [0.3, 30], [0.72, 54]].forEach(([k, bw]) => {
        for (let i = 0; i < 4; i++) p.fill(`M${W * k - i * 3} 64L${W * k + bw * 0.6 + i * 3} 64L${W * k + bw + 74 + i * 5} ${H}L${W * k + 60 - i * 5} ${H}Z`, p.lin(0, 64, 0, H, "rgba(255,236,170,.06)", "rgba(255,236,170,.02)"));
      });
      c.restore();
      A.vignette(p, W, H, "#2a1a30", 0.32);
    },
    live(p, v, t, still) {
      const g = v.garland;
      p.line(g.d, "#f4e3c0", 1.4);
      g.flags.forEach(([x, y, a], i) => {
        const sway = still ? 0 : Math.sin(t * 1.5 + i * 0.62) * 0.13 + Math.sin(t * 2.7 + i) * 0.04;
        const col = FLAGS[i % 5];
        p.at(x, y, 1, () => {
          p.fill("M-6.800 2L9.200 2L2.400 19Z", "rgba(8,30,34,.24)");
          p.shape("M-7.500 0L7.500 0C6 6 3 12 0 17C-3 12 -6 6 -7.500 0Z", col, () => {
            p.fill("M0 0L7.500 0C6 6 3 12 0 17Z", "rgba(70,24,20,.16)");
            p.line("M-6 2.600L6 2.600", "rgba(255,255,255,.55)", 1);
          }, "rgba(94,40,30,.85)", 1.1);
        }, a + sway);
      });
      if (still) return;
      A.motes(p, t, v.W * 0.05, 90, v.W * 0.8, v.H - 120, v.phone ? 10 : 20, "#fff4c8");
      // butterflies over the flowers
      [[v.phone ? 26 : 40, v.F + (v.phone ? 34 : 0), "#ffb84a"], [v.W - (v.phone ? 60 : 210), v.F - 10, "#f7a0c0"]].forEach(([x, y, col], i) => {
        const bx = x + Math.sin(t * 0.7 + i * 2) * 20 + Math.sin(t * 1.9 + i) * 6, by = y + Math.cos(t * 0.9 + i * 3) * 13;
        const w = Math.abs(Math.sin(t * 9 + i)) * 0.8 + 0.2;
        p.at(bx, by, 1, () => {
          p.at(0, 0, [w, 1], () => { p.oval(-3.200, -1.600, 3, 3.4, col, null, "#5a3020", 0.8); p.oval(3.200, -1.600, 3, 3.4, col, null, "#5a3020", 0.8); p.oval(-2.400, 2.400, 2, 2.2, col, null, "#5a3020", 0.7); p.oval(2.400, 2.400, 2, 2.2, col, null, "#5a3020", 0.7); });
          p.line("M0 -4L0 4", "#4a2a1c", 1.3);
        }, Math.sin(t * 0.8 + i) * 0.4);
      });
    },
  };

  // String of flags just under the awning, sagging between hooks.
  function garland(v) {
    const n = v.phone ? 3 : v.wide ? 6 : 4, w = (v.W - 28) / n, flags = [];
    let d = "M14 68";
    for (let i = 0; i < n; i++) {
      const a = 14 + i * w, b = a + w, sag = 13;
      d += `Q${(a + b) / 2} ${68 + sag} ${b} 68`;
      const m = Math.max(4, Math.round(w / 21));
      for (let q = 0; q < m; q++) { const u = (q + 0.5) / m; flags.push([a + w * u, 68 + 2 * u * (1 - u) * sag, (0.5 - u) * 0.3]); }
    }
    return { d, flags };
  }
})(window.LIUUArt);
