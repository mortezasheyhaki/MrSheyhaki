/* =========================================================
   Simple Present — Procedural Web Audio Engine
   Fun upbeat synth-pop groove + crisp SFX, zero external files
   ========================================================= */
(function () {
  "use strict";

  var MUTE_KEY = "sp-audio-muted";
  var ctx = null;
  var masterGain = null;
  var musicGain = null;
  var sfxGain = null;
  var noiseBuffer = null;

  var muted = false;
  try {
    muted = localStorage.getItem(MUTE_KEY) === "1";
  } catch (e) {}

  var mood = "idle"; // idle | lobby | play | rankings | victory
  var musicTimer = null;
  var stepIndex = 0;
  var unlocked = false;

  // 118 BPM sixteenth-note scheduler
  var BPM = 118;
  var STEP_MS = (60 / BPM / 4) * 1000;

  // Uplifting studio-quiz pop progression in F major: F - G - Em - Am (16 steps each)
  var CHORDS = [
    [174.61, 220.0, 261.63, 329.63], // Fmaj7
    [196.0, 246.94, 293.66, 392.0],  // G
    [164.81, 196.0, 246.94, 329.63], // Em7
    [220.0, 261.63, 329.63, 392.0],  // Am7
  ];
  var BASS = [
    87.31, 98.0, 82.41, 110.0,
  ];
  var SPARKLE = [
    523.25, 659.25, 698.46, 783.99,
    587.33, 698.46, 783.99, 987.77,
    659.25, 783.99, 987.77, 1046.5,
    523.25, 659.25, 880.0, 783.99,
  ];

  function ensureContext() {
    if (ctx) return ctx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();

    var comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 4;
    comp.connect(ctx.destination);

    masterGain = ctx.createGain();
    masterGain.gain.value = muted ? 0 : 0.72;
    masterGain.connect(comp);

    musicGain = ctx.createGain();
    musicGain.gain.value = 0.24;
    musicGain.connect(masterGain);

    sfxGain = ctx.createGain();
    sfxGain.gain.value = 0.68;
    sfxGain.connect(masterGain);

    // Pre-build short noise buffer for hi-hats & snares
    var sr = ctx.sampleRate;
    noiseBuffer = ctx.createBuffer(1, sr * 0.2, sr);
    var data = noiseBuffer.getChannelData(0);
    for (var i = 0; i < data.length; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    return ctx;
  }

  function unlock() {
    var ac = ensureContext();
    if (!ac) return;
    if (ac.state === "suspended") {
      ac.resume().catch(function () {});
    }
    unlocked = true;
    startLoopIfNeeded();
  }

  function updateVolumes() {
    if (!masterGain || !ctx) return;
    var now = ctx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setTargetAtTime(muted ? 0 : 0.72, now, 0.03);
    if (musicGain) {
      var target = mood === "play" ? 0.24 : mood === "victory" ? 0.28 : 0.16;
      musicGain.gain.cancelScheduledValues(now);
      musicGain.gain.setTargetAtTime(target, now, 0.12);
    }
  }

  // ── Music Synth Voices ──────────────────────────────────────
  function playKick(t, gainAmt) {
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(145, t);
    osc.frequency.exponentialRampToValueAtTime(44, t + 0.12);
    g.gain.setValueAtTime(gainAmt, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    osc.connect(g);
    g.connect(musicGain);
    osc.start(t);
    osc.stop(t + 0.18);
  }

  function playHat(t, gainAmt, open) {
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 6800;
    var g = ctx.createGain();
    var dur = open ? 0.09 : 0.038;
    g.gain.setValueAtTime(gainAmt, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(hp);
    hp.connect(g);
    g.connect(musicGain);
    src.start(t);
    src.stop(t + dur + 0.01);
  }

  function playClap(t, gainAmt) {
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    var bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1850;
    bp.Q.value = 1.4;
    var g = ctx.createGain();
    g.gain.setValueAtTime(gainAmt, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.085);
    src.connect(bp);
    bp.connect(g);
    g.connect(musicGain);
    src.start(t);
    src.stop(t + 0.1);
  }

  function playBass(t, freq, dur, gainAmt) {
    var osc = ctx.createOscillator();
    var flt = ctx.createBiquadFilter();
    var g = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(freq, t);
    flt.type = "lowpass";
    flt.frequency.setValueAtTime(480, t);
    flt.frequency.exponentialRampToValueAtTime(190, t + dur);
    g.gain.setValueAtTime(gainAmt, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(flt);
    flt.connect(g);
    g.connect(musicGain);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function playPadChord(t, freqs, dur, gainAmt) {
    var flt = ctx.createBiquadFilter();
    flt.type = "lowpass";
    flt.frequency.setValueAtTime(1350, t);
    flt.connect(musicGain);
    freqs.forEach(function (f) {
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(gainAmt / freqs.length, t + 0.025);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(g);
      g.connect(flt);
      osc.start(t);
      osc.stop(t + dur + 0.03);
    });
  }

  function playSparkle(t, freq, gainAmt) {
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(gainAmt, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    osc.connect(g);
    g.connect(musicGain);
    osc.start(t);
    osc.stop(t + 0.18);
  }

  function tickMusic() {
    if (!ctx || muted || !unlocked || ctx.state !== "running") return;
    if (mood === "idle") return;

    var t = ctx.currentTime + 0.015;
    var s = stepIndex % 16;
    var bar = Math.floor(stepIndex / 16) % CHORDS.length;
    var chord = CHORDS[bar];
    var bass = BASS[bar];

    var energetic = mood === "play" || mood === "victory";

    // Kick on 4-on-the-floor in play/victory, lighter in lobby/rankings
    if (energetic ? (s % 4 === 0) : (s === 0 || s === 8)) {
      playKick(t, energetic ? 0.56 : 0.34);
    }

    // Clap on 2 & 4
    if (energetic && (s === 4 || s === 12)) {
      playClap(t, 0.22);
    }

    // Off-beat crisp hi-hat
    if (s % 2 === 0) {
      playHat(t, s % 4 === 2 ? (energetic ? 0.14 : 0.08) : 0.04, s % 4 === 2 && energetic);
    }

    // Bouncy octave bassline
    if (s === 0 || s === 6 || s === 10 || (energetic && s === 14)) {
      playBass(t, s === 10 ? bass * 2 : bass, 0.16, energetic ? 0.32 : 0.2);
    }

    // Warm synth-piano chord stabs
    if (s === 0 || (energetic && (s === 6 || s === 12))) {
      playPadChord(t, chord, s === 0 ? 0.42 : 0.22, energetic ? 0.32 : 0.22);
    }

    // Playful sparkle melody in play / victory
    if (mood === "victory" || (mood === "play" && (s === 3 || s === 7 || s === 11 || s === 15))) {
      var note = SPARKLE[(bar * 4 + Math.floor(s / 4)) % SPARKLE.length];
      playSparkle(t, note, mood === "victory" ? 0.14 : 0.09);
    }

    stepIndex = (stepIndex + 1) % 64;
  }

  function startLoopIfNeeded() {
    if (musicTimer) return;
    musicTimer = setInterval(tickMusic, STEP_MS);
  }

  // ── SFX Voices ──────────────────────────────────────────────
  function tone(freq, type, startOffset, dur, gainAmt, endFreq) {
    if (!ctx || muted || !unlocked) return;
    var t = ctx.currentTime + startOffset;
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t + dur);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(gainAmt, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g);
    g.connect(sfxGain);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function click() {
    unlock();
    tone(520, "triangle", 0, 0.055, 0.18, 660);
  }

  function chipTap() {
    unlock();
    tone(420, "sine", 0, 0.05, 0.16, 560);
  }

  function correct(streak) {
    unlock();
    var boost = Math.min(streak || 1, 7) * 0.035;
    var mul = Math.pow(2, boost);
    tone(523.25 * mul, "triangle", 0, 0.14, 0.34);
    tone(659.25 * mul, "triangle", 0.06, 0.16, 0.32);
    tone(783.99 * mul, "sine", 0.12, 0.24, 0.36);
    if ((streak || 0) >= 3) {
      tone(1046.5 * mul, "sine", 0.18, 0.28, 0.26);
    }
  }

  function wrong() {
    unlock();
    tone(220, "sawtooth", 0, 0.14, 0.2, 165);
    tone(165, "triangle", 0.09, 0.22, 0.26, 120);
  }

  function tick(final) {
    if (!ctx || muted || !unlocked) return;
    tone(final ? 980 : 740, "sine", 0, 0.045, final ? 0.16 : 0.09);
  }

  function join() {
    unlock();
    tone(587.33, "sine", 0, 0.1, 0.2);
    tone(880, "sine", 0.07, 0.14, 0.22);
  }

  function stageIntro() {
    unlock();
    tone(392.0, "triangle", 0, 0.16, 0.24);
    tone(523.25, "triangle", 0.09, 0.18, 0.26);
    tone(659.25, "triangle", 0.18, 0.26, 0.28);
  }

  function stageClear() {
    unlock();
    var notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach(function (n, idx) {
      tone(n, "triangle", idx * 0.075, 0.32, 0.28);
    });
  }

  function victory() {
    unlock();
    var seq = [
      { f: 523.25, t: 0, d: 0.18 },
      { f: 659.25, t: 0.09, d: 0.18 },
      { f: 783.99, t: 0.18, d: 0.18 },
      { f: 1046.5, t: 0.29, d: 0.48 },
      { f: 783.99, t: 0.29, d: 0.48 },
      { f: 659.25, t: 0.29, d: 0.48 },
    ];
    seq.forEach(function (n) {
      tone(n.f, "triangle", n.t, n.d, 0.26);
    });
  }

  function setMuted(next) {
    muted = !!next;
    try {
      localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
    } catch (e) {}
    if (!muted) unlock();
    updateVolumes();
    return muted;
  }

  function toggleMute() {
    return setMuted(!muted);
  }

  function setMood(nextMood) {
    mood = nextMood || "idle";
    updateVolumes();
  }

  window.SpAudio = {
    unlock: unlock,
    isMuted: function () { return muted; },
    setMuted: setMuted,
    toggleMute: toggleMute,
    setMood: setMood,
    click: click,
    chipTap: chipTap,
    correct: correct,
    wrong: wrong,
    tick: tick,
    join: join,
    stageIntro: stageIntro,
    stageClear: stageClear,
    victory: victory,
  };
})();
