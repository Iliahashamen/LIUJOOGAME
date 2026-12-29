// Every sound is synthesised here with Web Audio. No files, no samples.
(() => {
  "use strict";
  let ctx = null, master, music, effects, keys, room, grain;
  let timer = 0, step = 0, nextAt = 0;
  let levels = { music: 55, sfx: 80, muted: false };
  const last = {};

  const hz = (note) => 440 * Math.pow(2, (note - 69) / 12);
  const wanted = () => ctx && !levels.muted && levels.music > 0 && !document.hidden;

  function node(kind, set, to) {
    const n = ctx["create" + kind]();
    Object.entries(set || {}).forEach(([k, v]) => { if (n[k] instanceof AudioParam) n[k].value = v; else n[k] = v; });
    if (to) n.connect(to);
    return n;
  }

  function apply(settings) {
    levels = Object.assign({}, levels, settings);
    if (!ctx) return;
    const t = ctx.currentTime;
    music.gain.setTargetAtTime(Math.pow(levels.music / 100, 1.4) * 1.1, t, 0.04);
    effects.gain.setTargetAtTime(Math.pow(levels.sfx / 100, 1.4), t, 0.02);
    master.gain.setTargetAtTime(levels.muted ? 0 : 1, t, 0.03);
    playMusic();
  }

  // Browsers only allow sound after a tap, so this runs from the first pointer event.
  function start() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ctx) {
      ctx = new AC();
      build();
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) ctx.suspend(); else ctx.resume();
        playMusic();
      });
    }
    if (ctx.state !== "running") ctx.resume();
    apply({});
  }

  function build() {
    const press = node("DynamicsCompressor", { threshold: -14, knee: 12, ratio: 5, attack: 0.004, release: 0.18 }, ctx.destination);
    master = node("Gain", { gain: levels.muted ? 0 : 1 }, press);
    music = node("Gain", { gain: 0 }, master);
    effects = node("Gain", { gain: 0 }, master);
    // The keys run through a dull filter and a slow wobble, like a worn tape.
    keys = node("BiquadFilter", { type: "lowpass", frequency: 1500, Q: 0.3 }, music);
    const wobble = node("Gain", { gain: 260 }, keys.frequency);
    node("Oscillator", { frequency: 0.13 }, wobble).start();
    // One short echo gives the bells and the melody some air.
    room = node("Delay", { delayTime: 0.23 });
    const back = node("Gain", { gain: 0.32 }, room), dull = node("BiquadFilter", { type: "lowpass", frequency: 2400 }, back);
    room.connect(dull);
    dull.connect(node("Gain", { gain: 0.5 }, master));
    const size = ctx.sampleRate;
    grain = ctx.createBuffer(1, size, size);
    const data = grain.getChannelData(0);
    for (let i = 0; i < size; i++) data[i] = Math.random() * 2 - 1;
    vinyl();
  }
  function vinyl() {
    const size = ctx.sampleRate * 5, buf = ctx.createBuffer(1, size, ctx.sampleRate), data = buf.getChannelData(0);
    for (let i = 0; i < size; i++) data[i] = (Math.random() * 2 - 1) * 0.004;
    for (let i = 0; i < 46; i++) {
      const at = Math.floor(Math.random() * (size - 90)), loud = 0.02 + Math.random() * 0.07;
      for (let j = 0; j < 80; j++) data[at + j] += (Math.random() * 2 - 1) * loud * Math.exp(-j / 14);
    }
    node("BufferSource", { buffer: buf, loop: true }, node("BiquadFilter", { type: "highpass", frequency: 500 }, music)).start();
  }

  function envelope(to, peak, attack, dur, t) {
    const g = node("Gain", { gain: 0 }, to);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.setTargetAtTime(0, t + attack, dur / 4);
    return g;
  }
  // One note. `to` slides the pitch, `echo` sends part of it to the shared echo.
  function tone(out, t, { f, to, wave = "sine", peak = 0.2, dur = 0.2, attack = 0.004, echo = 0 }) {
    const g = envelope(out, peak, attack, dur, t), o = node("Oscillator", { type: wave }, g);
    o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur * 0.6);
    if (echo) { const send = node("Gain", { gain: echo * out.gain.value }, room); g.connect(send); }
    o.start(t);
    o.stop(t + attack + dur * 1.6);
  }
  function noise(out, t, { f, to, type = "bandpass", q = 1, peak = 0.2, dur = 0.08, attack = 0.002 }) {
    const filter = node("BiquadFilter", { type, Q: q }, envelope(out, peak, attack, dur, t));
    filter.frequency.setValueAtTime(f, t);
    if (to) filter.frequency.exponentialRampToValueAtTime(to, t + dur);
    const src = node("BufferSource", { buffer: grain, loop: true }, filter);
    src.start(t, Math.random() * 0.9);
    src.stop(t + attack + dur * 1.6);
  }

  // ---------------------------------------------------------------- sound effects

  const bell = (t, note, peak = 0.16, dur = 0.5) => {
    tone(effects, t, { f: hz(note), peak, dur, echo: 0.35 });
    tone(effects, t, { f: hz(note) * 2.76, peak: peak * 0.28, dur: dur * 0.35 });
    tone(effects, t, { f: hz(note) * 2, wave: "triangle", peak: peak * 0.3, dur: dur * 0.6 });
  };
  const wood = (t, f, peak = 0.3) => tone(effects, t, { f: f * 1.7, to: f, peak, dur: 0.09, attack: 0.002 });
  const swish = (t, f, to, dur = 0.16, peak = 0.16) => noise(effects, t, { f, to, q: 0.8, peak, dur, attack: dur * 0.35 });
  const till = (t) => {
    noise(effects, t, { f: 3200, q: 2, peak: 0.22, dur: 0.05 });
    wood(t + 0.02, 210, 0.3);
    bell(t + 0.07, 88, 0.15, 0.6);
    bell(t + 0.13, 93, 0.13, 0.7);
  };
  const SOUNDS = {
    click(t) { wood(t, 420, 0.26); noise(effects, t, { f: 2600, peak: 0.07, dur: 0.025 }); },
    pop(t) { tone(effects, t, { f: 240, to: 620, peak: 0.26, dur: 0.14 }); swish(t, 700, 2400, 0.14, 0.08); },
    coin(t) { bell(t, 95 + Math.floor(Math.random() * 3) * 2, 0.07, 0.22); },
    buy(t) { swish(t, 900, 3600, 0.15); wood(t + 0.09, 190, 0.36); [76, 80, 83].forEach((n, i) => bell(t + 0.12 + i * 0.06, n, 0.13, 0.45)); },
    swap(t) { swish(t, 3400, 800, 0.15); swish(t + 0.13, 900, 3800, 0.16); wood(t + 0.27, 210, 0.34); bell(t + 0.28, 78, 0.12, 0.4); bell(t + 0.36, 85, 0.14, 0.55); },
    sale: till,
    ring(t) { for (let i = 0; i < 9; i++) bell(t + i * 0.062, i % 2 ? 88 : 91, 0.15 * (1 - i * 0.05), 0.24); bell(t + 0.66, 95, 0.15, 0.9); },
    full(t) { [67, 71, 74, 79].forEach((n, i) => bell(t + i * 0.09, n, 0.15, 0.6)); [79, 83, 86].forEach((n) => bell(t + 0.42, n, 0.12, 1.1)); noise(effects, t + 0.42, { f: 7000, type: "highpass", peak: 0.05, dur: 0.7, attack: 0.02 }); },
    camera(t) { noise(effects, t, { f: 2800, q: 1.4, peak: 0.4, dur: 0.035 }); wood(t, 320, 0.2); noise(effects, t + 0.085, { f: 1700, q: 1.4, peak: 0.34, dur: 0.05 }); tone(effects, t + 0.1, { f: 2400, to: 5200, peak: 0.018, dur: 0.5, attack: 0.1 }); },
    level(t) {
      [60, 64, 67, 72, 76, 79].forEach((n, i) => bell(t + i * 0.085, n + 7, 0.14, 0.5));
      [55, 67, 71, 74, 79, 83].forEach((n) => tone(effects, t + 0.56, { f: hz(n), wave: "triangle", peak: 0.075, dur: 1.7, attack: 0.02, echo: 0.3 }));
      noise(effects, t + 0.56, { f: 6000, type: "highpass", peak: 0.08, dur: 1.3 });
      tone(effects, t + 0.56, { f: 130, to: 48, peak: 0.4, dur: 0.3 });
    },
    ding(t) { bell(t, 84, 0.15, 0.6); bell(t + 0.17, 79, 0.15, 0.9); },
    viral(t) { [72, 76, 79, 84, 88].forEach((n, i) => { tone(effects, t + i * 0.07, { f: hz(n), to: hz(n) * 1.03, wave: "triangle", peak: 0.15, dur: 0.24, echo: 0.4 }); }); swish(t, 500, 6000, 0.42, 0.1); bell(t + 0.4, 91, 0.14, 0.9); },
    deny(t) { tone(effects, t, { f: 210, to: 165, wave: "triangle", peak: 0.26, dur: 0.11 }); tone(effects, t + 0.1, { f: 170, to: 130, wave: "triangle", peak: 0.26, dur: 0.16 }); },
  };
  Object.assign(SOUNDS, { register: SOUNDS.sale, shutter: SOUNDS.camera, prestige: SOUNDS.level });

  function sfx(name) {
    if (!ctx || levels.muted || !levels.sfx || !SOUNDS[name]) return;
    const t = ctx.currentTime;
    // Two parts of the game may announce the same moment. It should be heard once.
    if (t - last[name] < 0.06) return;
    last[name] = t;
    SOUNDS[name](t + 0.005);
  }

  // ---------------------------------------------------------------- music: a slow, swung 16-bar loop

  const BEAT = 60 / 76, SWING = 0.16;
  const BARS = [
    { bass: 41, chord: [57, 60, 64, 67] }, { bass: 40, chord: [55, 59, 62, 66] }, { bass: 38, chord: [53, 57, 60, 64] }, { bass: 36, chord: [52, 55, 59, 62] },
    { bass: 41, chord: [57, 60, 64, 67] }, { bass: 43, chord: [53, 57, 59, 64] }, { bass: 40, chord: [55, 59, 62, 67] }, { bass: 45, chord: [55, 60, 64, 71] },
  ];
  // Melody per bar as [eighth, note]. Every other pass leaves some bars empty so the loop can breathe.
  const TUNE = [
    [[0, 76], [3, 79], [5, 76]], [[1, 74], [4, 71]], [[0, 72], [3, 76], [6, 74]], [[2, 67]],
    [[0, 76], [3, 79], [5, 81], [7, 79]], [[2, 76], [4, 74]], [[0, 71], [3, 74], [5, 79]], [[1, 76], [4, 72]],
    [[0, 84], [3, 83], [5, 79]], [], [[1, 77], [3, 76], [5, 72]], [[0, 74], [4, 67]],
    [[0, 72], [2, 76], [4, 79]], [[1, 81], [4, 79], [6, 76]], [[0, 74]], [],
  ];
  function key(t, note, peak, dur) {
    tone(keys, t, { f: hz(note), peak, dur, attack: 0.012 });
    tone(keys, t, { f: hz(note) * 2.003, peak: peak * 0.22, dur: dur * 0.5, attack: 0.006 });
    tone(keys, t, { f: hz(note) * 0.998, wave: "triangle", peak: peak * 0.4, dur: dur * 0.8, attack: 0.02 });
  }
  function eighth(n, t) {
    const at = n % 8, bar = Math.floor(n / 8), { bass, chord } = BARS[bar % 8];
    if (at === 0) chord.forEach((note, i) => key(t + i * 0.022, note, 0.085, 2.6));
    if (at === 5) chord.slice(1).forEach((note, i) => key(t + i * 0.012, note, 0.05, 1.1));
    if (at === 0 || at === 3 || (at === 6 && bar % 2)) tone(music, t, { f: hz(at === 6 ? bass + 7 : bass), wave: "triangle", peak: at ? 0.17 : 0.23, dur: at ? 0.5 : 0.9, attack: 0.015 });
    if (at === 0 || at === 5 || (at === 3 && bar % 4 === 3)) tone(music, t, { f: 118, to: 44, peak: 0.38, dur: 0.2, attack: 0.003 });
    if (at === 2 || at === 6) {
      noise(music, t + 0.008, { f: 1500, q: 0.6, peak: 0.13, dur: 0.13 });
      tone(music, t + 0.008, { f: 210, to: 160, peak: 0.08, dur: 0.07 });
    }
    noise(music, t, { f: 7600, type: "highpass", q: 0.4, peak: at % 2 ? 0.022 : 0.036, dur: at === 7 && bar % 4 === 1 ? 0.2 : 0.04 });
    TUNE[bar].forEach(([when, note]) => { if (when === at) tone(music, t + 0.01, { f: hz(note), peak: 0.1, dur: 0.75, attack: 0.008, echo: 0.3 }); });
  }
  function playMusic() {
    if (!wanted()) { clearInterval(timer); timer = 0; return; }
    if (timer) return;
    nextAt = ctx.currentTime + 0.12;
    timer = setInterval(schedule, 60);
  }
  function schedule() {
    if (ctx.state !== "running") return;
    if (nextAt < ctx.currentTime) nextAt = ctx.currentTime + 0.05;
    while (nextAt < ctx.currentTime + 0.25) {
      eighth(step % (TUNE.length * 8), nextAt + (step % 2 ? (BEAT / 2) * SWING : 0));
      step++;
      nextAt += BEAT / 2;
    }
  }

  window.LIUUAudio = { sfx, start, apply };
})();
