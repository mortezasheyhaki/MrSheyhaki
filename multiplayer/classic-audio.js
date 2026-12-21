/**
 * Shared procedural Web Audio background music & SFX engine for classic board games.
 * Zero external audio files. Supports 4 distinct moods:
 *   - "dots"    (light marimba notebook groove in F major)
 *   - "morris"  (warm plucked ambient strategy loop in D Dorian)
 *   - "connect" (bouncy arcade synth groove in C major)
 *   - "bingo"   (cheerful parlor bounce in G major)
 */
(function (global) {
  "use strict";

  var STORAGE_KEY = "mp-classic-muted";

  var MOODS = {
    dots: {
      tempo: 112,
      melody: [
        349.23, 0, 440.0, 523.25, 0, 440.0, 392.0, 0,
        349.23, 0, 466.16, 440.0, 0, 392.0, 329.63, 0,
      ],
      bass: [
        174.61, 0, 0, 0, 130.81, 0, 0, 0,
        116.54, 0, 0, 0, 130.81, 0, 0, 0,
      ],
      wave: "triangle",
      bassWave: "sine",
      vol: 0.045,
      bassVol: 0.05,
    },
    morris: {
      tempo: 88,
      melody: [
        293.66, 0, 349.23, 0, 440.0, 0, 392.0, 0,
        329.63, 0, 349.23, 0, 293.66, 0, 261.63, 0,
      ],
      bass: [
        146.83, 0, 0, 0, 130.81, 0, 0, 0,
        110.0, 0, 0, 0, 146.83, 0, 0, 0,
      ],
      wave: "sine",
      bassWave: "triangle",
      vol: 0.05,
      bassVol: 0.042,
    },
    connect: {
      tempo: 124,
      melody: [
        261.63, 329.63, 392.0, 0, 523.25, 392.0, 329.63, 0,
        293.66, 349.23, 440.0, 0, 392.0, 349.23, 329.63, 0,
      ],
      bass: [
        130.81, 0, 130.81, 0, 146.83, 0, 146.83, 0,
        174.61, 0, 174.61, 0, 196.0, 0, 196.0, 0,
      ],
      wave: "triangle",
      bassWave: "square",
      vol: 0.036,
      bassVol: 0.018,
    },
    bingo: {
      tempo: 132,
      melody: [
        392.0, 493.88, 587.33, 493.88, 659.25, 0, 587.33, 0,
        493.88, 587.33, 659.25, 587.33, 783.99, 0, 587.33, 0,
      ],
      bass: [
        196.0, 0, 246.94, 0, 261.63, 0, 293.66, 0,
        196.0, 0, 246.94, 0, 196.0, 0, 146.83, 0,
      ],
      wave: "triangle",
      bassWave: "sine",
      vol: 0.04,
      bassVol: 0.048,
    },
  };

  var ctx = null;
  var moodName = "dots";
  var muted = false;
  var playing = false;
  var timerId = null;
  var step = 0;

  try {
    muted = localStorage.getItem(STORAGE_KEY) === "1";
  } catch (e) {}

  function ensureCtx() {
    if (ctx) {
      if (ctx.state === "suspended") {
        ctx.resume().catch(function () {});
      }
      return ctx;
    }
    var AudioCtx = global.AudioContext || global.webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      ctx = new AudioCtx();
    } catch (e) {
      return null;
    }
    return ctx;
  }

  function playTone(freq, duration, wave, volume, delay, pitchEnd) {
    if (muted || !freq) return;
    var ac = ensureCtx();
    if (!ac) return;
    try {
      var now = ac.currentTime + (delay || 0);
      var osc = ac.createOscillator();
      var gain = ac.createGain();
      osc.type = wave || "sine";
      osc.frequency.setValueAtTime(freq, now);
      if (pitchEnd) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, pitchEnd), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume || 0.06, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch (e) {}
  }

  function tickMusic() {
    if (!playing || muted) return;
    var mood = MOODS[moodName] || MOODS.dots;
    var idx = step % mood.melody.length;
    var mFreq = mood.melody[idx];
    var bFreq = mood.bass[idx];
    var beatSec = 60 / mood.tempo / 2;
    if (mFreq > 0) {
      playTone(mFreq, beatSec * 1.45, mood.wave, mood.vol, 0);
    }
    if (bFreq > 0) {
      playTone(bFreq, beatSec * 2.4, mood.bassWave, mood.bassVol, 0);
    }
    step += 1;
  }

  function startLoop() {
    if (timerId) clearInterval(timerId);
    if (!playing || muted) return;
    var mood = MOODS[moodName] || MOODS.dots;
    var intervalMs = Math.round((60 / mood.tempo / 2) * 1000);
    tickMusic();
    timerId = setInterval(tickMusic, intervalMs);
  }

  function stopLoop() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function syncButtons() {
    var btns = document.querySelectorAll("[data-music-toggle]");
    btns.forEach(function (btn) {
      btn.setAttribute("aria-pressed", muted ? "true" : "false");
      btn.setAttribute("aria-label", muted ? "Unmute music and sound" : "Mute music and sound");
      btn.classList.toggle("is-muted", muted);
      var icon = btn.querySelector(".cb-sound-ico");
      var label = btn.querySelector(".cb-sound-lbl");
      if (icon) icon.textContent = muted ? "🔇" : "🔊";
      if (label) label.textContent = muted ? "Muted" : "Music";
    });
  }

  var api = {
    init: function (mood) {
      moodName = MOODS[mood] ? mood : "dots";
      syncButtons();
      var unlock = function () {
        ensureCtx();
        if (!playing && !muted) {
          playing = true;
          startLoop();
        }
        document.removeEventListener("pointerdown", unlock, true);
        document.removeEventListener("keydown", unlock, true);
      };
      document.addEventListener("pointerdown", unlock, true);
      document.addEventListener("keydown", unlock, true);
      document.querySelectorAll("[data-music-toggle]").forEach(function (btn) {
        if (btn.dataset.audioBound) return;
        btn.dataset.audioBound = "1";
        btn.addEventListener("click", function (ev) {
          ev.preventDefault();
          api.toggleMute();
        });
      });
    },
    start: function () {
      ensureCtx();
      playing = true;
      if (!muted) startLoop();
      syncButtons();
    },
    stop: function () {
      playing = false;
      stopLoop();
    },
    isMuted: function () {
      return muted;
    },
    setMuted: function (val) {
      muted = !!val;
      try {
        localStorage.setItem(STORAGE_KEY, muted ? "1" : "0");
      } catch (e) {}
      if (muted) {
        stopLoop();
      } else {
        ensureCtx();
        playing = true;
        startLoop();
        api.sfx("tap");
      }
      syncButtons();
    },
    toggleMute: function () {
      api.setMuted(!muted);
    },
    sfx: function (name) {
      if (muted) return;
      ensureCtx();
      switch (name) {
        case "tap":
          playTone(520, 0.06, "triangle", 0.07, 0, 620);
          break;
        case "place":
          playTone(320, 0.09, "triangle", 0.09, 0, 210);
          break;
        case "drop":
          playTone(460, 0.14, "sine", 0.09, 0, 155);
          playTone(210, 0.07, "triangle", 0.07, 0.13, 120);
          break;
        case "score":
          playTone(523.25, 0.1, "triangle", 0.08, 0);
          playTone(659.25, 0.12, "triangle", 0.08, 0.07);
          playTone(783.99, 0.2, "triangle", 0.09, 0.14);
          break;
        case "mill":
          playTone(440, 0.11, "triangle", 0.09, 0);
          playTone(554.37, 0.11, "triangle", 0.09, 0.08);
          playTone(659.25, 0.22, "triangle", 0.1, 0.16);
          break;
        case "capture":
          playTone(300, 0.1, "sawtooth", 0.06, 0, 130);
          playTone(180, 0.14, "triangle", 0.08, 0.06, 90);
          break;
        case "call":
          playTone(660, 0.09, "sine", 0.08, 0);
          playTone(880, 0.14, "triangle", 0.07, 0.08);
          break;
        case "tick":
          playTone(740, 0.04, "sine", 0.04, 0);
          break;
        case "error":
          playTone(190, 0.15, "sawtooth", 0.06, 0, 140);
          break;
        case "win":
          [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
            playTone(f, i === 3 ? 0.42 : 0.14, "triangle", 0.1, i * 0.1);
          });
          break;
        case "lose":
          [392.0, 349.23, 311.13, 261.63].forEach(function (f, i) {
            playTone(f, i === 3 ? 0.38 : 0.14, "triangle", 0.08, i * 0.11);
          });
          break;
      }
    },
  };

  global.ClassicAudio = api;
})(window);
