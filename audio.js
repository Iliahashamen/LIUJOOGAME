// Every sound is synthesised here with Web Audio. No files, no samples.
(() => {
  "use strict";
  let ctx = null, master = null, music = null, effects = null;
  let playing = false, step = 0;
  let levels = { music: 55, sfx: 80, muted: false };

  function apply(settings) {
    levels = Object.assign({}, levels, settings);
    if (!ctx) return;
    music.gain.value = (levels.music / 100) * 0.22;
    effects.gain.value = levels.sfx / 100;
    master.gain.value = levels.muted ? 0 : 1;
    if (!levels.muted) startMusic();
  }

  // Browsers only allow sound after a tap, so this runs from the first pointer event.
  function start() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ctx) {
      ctx = new AC();
      master = ctx.createGain();
      music = ctx.createGain();
      effects = ctx.createGain();
      music.connect(master);
      effects.connect(master);
      master.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume();
    apply({});
  }

  function env(dest, peak, dur, when) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), when + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    g.connect(dest);
    return g;
  }
  function osc(type, freq, dest, when, dur) {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, when);
    o.connect(dest);
    o.start(when);
    o.stop(when + dur + 0.03);
  }

  // [wave, frequency, loudness, length, delay]
  const SOUNDS = {
    click: [["triangle", 740, 0.08, 0.05, 0]],
    coin: [["triangle", 980, 0.12, 0.09, 0], ["sine", 1480, 0.08, 0.1, 0.04]],
    buy: [["sine", 523, 0.1, 0.12, 0], ["triangle", 784, 0.09, 0.16, 0.07]],
    deny: [["square", 160, 0.05, 0.12, 0]],
    pop: [["sine", 620, 0.08, 0.1, 0], ["triangle", 930, 0.07, 0.14, 0.05]],
    ring: [["sine", 988, 0.1, 0.18, 0], ["sine", 1318, 0.08, 0.22, 0.08], ["triangle", 1568, 0.05, 0.16, 0.16]],
    ding: [["sine", 988, 0.08, 0.18, 0], ["sine", 1318, 0.05, 0.22, 0.06]],
    viral: [659, 784, 988, 1318].map((f, i) => ["triangle", f, 0.09, 0.16, i * 0.08]),
    shutter: [["square", 180, 0.06, 0.04, 0], ["triangle", 920, 0.08, 0.06, 0.03]],
    prestige: [523, 659, 784, 1046, 1318].map((f, i) => ["triangle", f, 0.1, 0.28, i * 0.11]),
    register: [["square", 1240, 0.045, 0.07, 0], ["triangle", 1660, 0.08, 0.16, 0.04], ["sine", 2093, 0.05, 0.2, 0.09]],
  };
  function sfx(name) {
    if (!ctx || levels.muted || !SOUNDS[name]) return;
    const t = ctx.currentTime;
    SOUNDS[name].forEach(([wave, freq, peak, dur, delay]) => osc(wave, freq, env(effects, peak, dur, t + delay), t + delay, dur));
  }

  function hiss(dest, when, dur, peak, cutoff) {
    const buf = ctx.createBuffer(1, Math.max(1, Math.floor(ctx.sampleRate * dur)), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
    src.buffer = buf;
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(cutoff, when);
    src.connect(filter);
    filter.connect(env(dest, peak, dur, when));
    src.start(when);
    src.stop(when + dur + 0.02);
  }
  const CHORDS = [[261.63, 329.63, 392], [220, 261.63, 329.63], [174.61, 220, 261.63], [196, 246.94, 293.66]];
  const MELODY = [392, 440, 392, 349.23, 329.63, 349.23, 392, 440, 523.25, 440, 392, 349.23, 329.63, 293.66, 329.63, 392];
  function startMusic() {
    if (playing || !ctx) return;
    playing = true;
    const tick = () => {
      if (!levels.muted && levels.music > 0) {
        const t = ctx.currentTime, chord = CHORDS[Math.floor(step / 4) % CHORDS.length];
        if (step % 4 === 0) {
          chord.forEach((f) => osc("sine", f * 0.5, env(music, 0.16, 2.1, t), t, 2.1));
          osc("triangle", chord[0] / 4, env(music, 0.14, 1.8, t), t, 1.8);
          hiss(music, t, 0.08, 0.05, 700);
        }
        if (step % 2 === 0) hiss(music, t, 0.04, 0.03, 1800);
        osc("sine", MELODY[step % MELODY.length] * 0.5, env(music, 0.08, 0.46, t), t, 0.46);
      }
      step++;
      setTimeout(tick, 520);
    };
    tick();
  }

  window.LIUUAudio = { sfx, start, apply };
})();
