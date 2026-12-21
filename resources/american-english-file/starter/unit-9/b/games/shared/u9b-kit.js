/* American English File Starter · Unit 9B shared audio, SFX, theme & responsive helpers */
(function (global) {
  "use strict";

  var MUTE_KEY = "u9b-muted";
  var SLOW_KEY = "u9b-slow";
  var THEME_KEY = "mrsheyhaki-theme";

  var CLOTHES = [
    { id: "cap", word: "cap", label: "a cap", emoji: "🧢", audio: "https://cdn.imgurl.ir/uploads/e134028_cap.mp3", image: "https://cdn.imgurl.ir/uploads/b4742_cap.png" },
    { id: "coat", word: "coat", label: "a coat", emoji: "🧥", audio: "https://cdn.imgurl.ir/uploads/u242617_coat.mp3", image: "https://cdn.imgurl.ir/uploads/w043594_coat.png" },
    { id: "dress", word: "dress", label: "a dress", emoji: "👗", audio: "https://cdn.imgurl.ir/uploads/l970660_dress.mp3", image: "https://cdn.imgurl.ir/uploads/d995053_dress.png" },
    { id: "hat", word: "hat", label: "a hat", emoji: "👒", audio: "https://cdn.imgurl.ir/uploads/346906_hat.mp3", image: "https://cdn.imgurl.ir/uploads/o3351_hat.png" },
    { id: "jacket", word: "jacket", label: "a jacket", emoji: "🧥", audio: "https://cdn.imgurl.ir/uploads/q33457_jacket.mp3", image: "https://cdn.imgurl.ir/uploads/h08586_jacket.png" },
    { id: "jeans", word: "jeans", label: "jeans", emoji: "👖", audio: "https://cdn.imgurl.ir/uploads/h269634_jeans.mp3", image: "https://cdn.imgurl.ir/uploads/a152746_jeans.png" },
    { id: "pants", word: "pants", label: "pants", emoji: "👖", audio: "https://cdn.imgurl.ir/uploads/q69286_pants.mp3", image: "https://cdn.imgurl.ir/uploads/i04627_pants.png" },
    { id: "shirt", word: "shirt", label: "a shirt", emoji: "👔", audio: "https://cdn.imgurl.ir/uploads/c986568_shirt.mp3", image: "https://cdn.imgurl.ir/uploads/u12886_shirt.png" },
    { id: "shoes", word: "shoes", label: "shoes", emoji: "👞", audio: "https://cdn.imgurl.ir/uploads/s50478_shoes.mp3", image: "https://cdn.imgurl.ir/uploads/n483301_shoes.png" },
    { id: "shorts", word: "shorts", label: "shorts", emoji: "🩳", audio: "https://cdn.imgurl.ir/uploads/v415357_shorts.mp3", image: "https://cdn.imgurl.ir/uploads/v2067_shorts.png" },
    { id: "skirt", word: "skirt", label: "a skirt", emoji: "👗", audio: "https://cdn.imgurl.ir/uploads/b668114_st.mp3", image: "https://cdn.imgurl.ir/uploads/a444189_st.png" },
    { id: "sneakers", word: "sneakers", label: "sneakers", emoji: "👟", audio: "https://cdn.imgurl.ir/uploads/s70736_sneakers.mp3", image: "https://cdn.imgurl.ir/uploads/y8885_sneakers.png" },
    { id: "socks", word: "socks", label: "socks", emoji: "🧦", audio: "https://cdn.imgurl.ir/uploads/861379_socks.mp3", image: "https://cdn.imgurl.ir/uploads/k600200_socks.png" },
    { id: "suit", word: "suit", label: "a suit", emoji: "🤵", audio: "https://cdn.imgurl.ir/uploads/84414_suit.mp3", image: "https://cdn.imgurl.ir/uploads/e98017_suit.png" },
    { id: "sweater", word: "sweater", label: "a sweater", emoji: "🧶", audio: "https://cdn.imgurl.ir/uploads/w30399_swer.mp3", image: "https://cdn.imgurl.ir/uploads/x441494_swer.png" },
    { id: "t-shirt", word: "T-shirt", label: "a T-shirt", emoji: "👕", audio: "https://cdn.imgurl.ir/uploads/n817923_t-shirt.mp3", image: "https://cdn.imgurl.ir/uploads/a390815_t-shirt.png" }
  ];

  var BY_ID = {};
  var AUDIO_TO_WORD = {};
  var IMAGE_TO_ITEM = {};
  CLOTHES.forEach(function (it) {
    BY_ID[it.id] = it;
    BY_ID[it.word.toLowerCase()] = it;
    AUDIO_TO_WORD[it.audio] = it.label;
    IMAGE_TO_ITEM[it.image] = it;
  });

  var muted = false;
  var slowMode = false;
  var hasAudioFeature = false;
  try {
    muted = localStorage.getItem(MUTE_KEY) === "1";
    slowMode = localStorage.getItem(SLOW_KEY) === "1";
  } catch (e) {}

  /* ---------- Web Audio SFX ---------- */
  var ctx = null;
  var lastKindAt = {};

  function getCtx() {
    if (!ctx) {
      try {
        var AC = global.AudioContext || global.webkitAudioContext;
        if (AC) ctx = new AC();
      } catch (e) {
        return null;
      }
    }
    if (ctx && ctx.state === "suspended") {
      try { ctx.resume(); } catch (e) {}
    }
    return ctx;
  }

  function throttled(kind, ms) {
    var now = Date.now();
    if (lastKindAt[kind] && now - lastKindAt[kind] < (ms || 85)) return false;
    lastKindAt[kind] = now;
    return true;
  }

  function tone(freq, dur, type, vol, delay, slideTo) {
    if (muted) return;
    var c = getCtx();
    if (!c) return;
    try {
      var t0 = c.currentTime + (delay || 0);
      var osc = c.createOscillator();
      var g = c.createGain();
      var filter = c.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 3400;
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), t0 + dur * 0.9);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(Math.max(0.001, vol || 0.1), t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(filter);
      filter.connect(g);
      g.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.03);
    } catch (e) {}
  }

  var sfx = {
    tap: function () {
      if (!throttled("tap", 45)) return;
      tone(640, 0.045, "triangle", 0.075, 0, 520);
    },
    pop: function () {
      if (!throttled("pop", 55)) return;
      tone(620, 0.06, "sine", 0.09, 0, 960);
    },
    flip: function () {
      if (!throttled("flip", 65)) return;
      tone(420, 0.06, "sine", 0.08, 0, 620);
      tone(680, 0.07, "sine", 0.065, 0.04);
    },
    ok: function () {
      if (!throttled("ok", 110)) return;
      tone(523.25, 0.09, "sine", 0.11, 0);
      tone(659.25, 0.1, "sine", 0.11, 0.065);
      tone(783.99, 0.16, "sine", 0.125, 0.13);
    },
    bad: function () {
      if (!throttled("bad", 110)) return;
      tone(220, 0.12, "triangle", 0.095, 0, 170);
      tone(165, 0.16, "triangle", 0.085, 0.09, 130);
    },
    win: function () {
      if (!throttled("win", 250)) return;
      [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
        tone(f, 0.22, "triangle", 0.12, i * 0.095);
      });
    },
    micOn: function () {
      tone(540, 0.07, "sine", 0.08, 0, 760);
    },
    micOff: function () {
      tone(520, 0.07, "sine", 0.07, 0, 380);
    },
    heartBreak: function () {
      if (!throttled("heart", 120)) return;
      tone(460, 0.18, "sine", 0.11, 0, 200);
      tone(300, 0.22, "triangle", 0.09, 0.07, 135);
    }
  };

  // Normalize global LASfx so legacy callers (including broken LASfx.play("correct")) work seamlessly and obey Mute
  function installUnifiedSfx() {
    var api = {
      correct: sfx.ok,
      wrong: sfx.bad,
      win: sfx.win,
      click: sfx.tap,
      pop: sfx.pop,
      flip: sfx.flip,
      sfxCorrect: sfx.ok,
      sfxWrong: sfx.bad,
      sfxWin: sfx.win,
      sfxClick: sfx.tap,
      sfxPop: sfx.pop,
      play: function (name) {
        if (name === "correct" || name === "ok" || name === "good") sfx.ok();
        else if (name === "wrong" || name === "bad") sfx.bad();
        else if (name === "win" || name === "celebrate") sfx.win();
        else if (name === "pop") sfx.pop();
        else if (name === "flip") sfx.flip();
        else sfx.tap();
      }
    };
    global.LASfx = api;
    global.sfxTap = sfx.tap;
    global.sfxCorrect = sfx.ok;
    global.sfxWrong = sfx.bad;
    global.sfxCelebrate = sfx.win;
    global.__laUiSfx = { tap: sfx.tap, correct: sfx.ok, wrong: sfx.bad, celebrate: sfx.win };
    if (global.ArcadeFX) {
      global.ArcadeFX.ok = sfx.ok;
      global.ArcadeFX.bad = sfx.bad;
    }
  }
  installUnifiedSfx();

  // Global tap feedback for standard buttons & links inside games (non-intrusive)
  document.addEventListener("pointerdown", function (ev) {
    getCtx();
    var target = ev.target && ev.target.closest ? ev.target.closest("button, a[class*='back']") : null;
    if (!target || target.disabled) return;
    if (target.dataset.noTapSfx === "1" || target.classList.contains("u9b-mute")) return;
    if (target.classList.contains("fc-audio-btn") || target.classList.contains("lw-play") || target.classList.contains("mc-play") || target.classList.contains("listen-button") || target.id === "cb-listen" || target.id === "uc-play") return;
    sfx.tap();
  }, { passive: true });

  /* ---------- Audio Playback + SpeechSynthesis Fallback ---------- */
  var activeClip = null;

  function stopAudio() {
    if (activeClip) {
      try { activeClip.pause(); } catch (e) {}
      activeClip = null;
    }
    try {
      if (global.speechSynthesis && global.speechSynthesis.speaking) {
        global.speechSynthesis.cancel();
      }
    } catch (e) {}
  }

  function speakText(text, opts) {
    opts = opts || {};
    var rate = opts.rate || (slowMode ? 0.8 : 1);
    var onEnd = opts.onEnd;
    if (!text) { if (onEnd) onEnd(); return; }
    if (global.MSVoice && global.MSVoice.speakWithFallback) {
      global.MSVoice.speakWithFallback(text, { rate: rate, onEnd: onEnd });
      return;
    }
    if (!global.speechSynthesis || typeof global.SpeechSynthesisUtterance !== "function") {
      if (onEnd) onEnd();
      return;
    }
    try {
      global.speechSynthesis.cancel();
      var u = new global.SpeechSynthesisUtterance(text);
      u.lang = "en-US";
      u.rate = rate;
      var settled = false;
      var done = function () {
        if (settled) return;
        settled = true;
        if (onEnd) onEnd();
      };
      u.onend = done;
      u.onerror = done;
      global.speechSynthesis.speak(u);
      setTimeout(done, 3400);
    } catch (e) {
      if (onEnd) onEnd();
    }
  }

  function playClip(url, opts) {
    opts = opts || {};
    stopAudio();
    var rate = opts.rate || (slowMode ? 0.75 : 1);
    var onStart = opts.onStart;
    var onEnd = opts.onEnd;
    var fallbackText = opts.fallbackText || AUDIO_TO_WORD[url] || "";

    if (!url) {
      if (fallbackText) {
        if (onStart) onStart();
        speakText(fallbackText, { rate: rate, onEnd: onEnd });
      } else if (onEnd) {
        onEnd();
      }
      return;
    }

    try {
      var a = new Audio(url);
      a.playbackRate = rate;
      activeClip = a;
      var settled = false;
      var done = function () {
        if (settled) return;
        settled = true;
        if (activeClip === a) activeClip = null;
        if (onEnd) onEnd();
      };
      var fail = function () {
        if (settled) return;
        settled = true;
        if (activeClip === a) activeClip = null;
        if (fallbackText) speakText(fallbackText, { rate: rate, onEnd: onEnd });
        else if (onEnd) onEnd();
      };
      a.onended = done;
      a.onerror = fail;
      if (onStart) onStart();
      var p = a.play();
      if (p && p.catch) p.catch(fail);
      return a;
    } catch (e) {
      if (fallbackText) speakText(fallbackText, { rate: rate, onEnd: onEnd });
      else if (onEnd) onEnd();
    }
  }

  function playWord(idOrWord, opts) {
    var key = String(idOrWord || "").toLowerCase().trim();
    var item = BY_ID[key];
    opts = opts || {};
    if (item) {
      return playClip(item.audio, {
        rate: opts.rate,
        fallbackText: item.label || item.word,
        onStart: opts.onStart,
        onEnd: opts.onEnd
      });
    }
    return speakText(idOrWord, opts);
  }

  /* ---------- Mute / Speed / Theme Dock ---------- */
  function getTheme() {
    var attr = document.documentElement.getAttribute("data-theme");
    if (attr === "dark" || attr === "light") return attr;
    try {
      var saved = localStorage.getItem(THEME_KEY);
      if (saved === "dark" || saved === "light") return saved;
    } catch (e) {}
    return (global.matchMedia && global.matchMedia("(prefers-color-scheme: dark)").matches) ? "dark" : "light";
  }

  function applyTheme(next) {
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
    var tb = document.querySelector(".u9b-theme-btn");
    if (tb) {
      tb.textContent = next === "dark" ? "☀️" : "🌙";
      tb.setAttribute("aria-pressed", next === "dark" ? "true" : "false");
      tb.setAttribute("aria-label", next === "dark" ? "Switch to light mode" : "Switch to dark mode");
      tb.title = next === "dark" ? "Light mode" : "Dark mode";
    }
  }

  function setMuted(v) {
    muted = !!v;
    try { localStorage.setItem(MUTE_KEY, muted ? "1" : "0"); } catch (e) {}
    var btn = document.querySelector(".u9b-mute");
    if (btn) {
      btn.textContent = muted ? "🔇" : "🔊";
      btn.setAttribute("aria-pressed", muted ? "true" : "false");
      btn.setAttribute("aria-label", muted ? "Unmute sound effects" : "Mute sound effects");
      btn.title = muted ? "Sound effects off" : "Sound effects on";
    }
  }

  function setSlow(v) {
    slowMode = !!v;
    try { localStorage.setItem(SLOW_KEY, slowMode ? "1" : "0"); } catch (e) {}
    var btn = document.querySelector(".u9b-speed");
    if (btn) {
      btn.textContent = slowMode ? "0.75×" : "1×";
      btn.setAttribute("aria-pressed", slowMode ? "true" : "false");
      btn.title = slowMode ? "Slow speech (0.75×)" : "Normal speech speed (1×)";
    }
  }

  function mountDock(opts) {
    opts = opts || {};
    if (opts.hasAudio) hasAudioFeature = true;
    if (!document.body) return;

    document.body.classList.add("u9b-has-dock");
    var existing = document.querySelector(".u9b-controls");
    if (existing) {
      if (hasAudioFeature && !existing.querySelector(".u9b-speed")) {
        existing.insertBefore(buildSpeedBtn(), existing.firstChild);
      }
      return existing;
    }

    var dock = document.createElement("div");
    dock.className = "u9b-controls";
    dock.setAttribute("role", "group");
    dock.setAttribute("aria-label", "Game controls");

    if (hasAudioFeature) {
      dock.appendChild(buildSpeedBtn());
    }

    var curTheme = getTheme();
    applyTheme(curTheme);

    var themeBtn = document.createElement("button");
    themeBtn.type = "button";
    themeBtn.className = "u9b-ctrl-btn u9b-theme-btn";
    themeBtn.dataset.themeBound = "1";
    themeBtn.textContent = curTheme === "dark" ? "☀️" : "🌙";
    themeBtn.setAttribute("aria-pressed", curTheme === "dark" ? "true" : "false");
    themeBtn.setAttribute("aria-label", curTheme === "dark" ? "Switch to light mode" : "Switch to dark mode");
    themeBtn.title = curTheme === "dark" ? "Light mode" : "Dark mode";
    themeBtn.addEventListener("click", function () {
      applyTheme(getTheme() === "dark" ? "light" : "dark");
    });
    dock.appendChild(themeBtn);

    var muteBtn = document.createElement("button");
    muteBtn.type = "button";
    muteBtn.className = "u9b-ctrl-btn u9b-mute";
    muteBtn.textContent = muted ? "🔇" : "🔊";
    muteBtn.setAttribute("aria-pressed", muted ? "true" : "false");
    muteBtn.setAttribute("aria-label", muted ? "Unmute sound effects" : "Mute sound effects");
    muteBtn.title = muted ? "Sound effects off" : "Sound effects on";
    muteBtn.addEventListener("click", function () {
      setMuted(!muted);
      if (!muted) sfx.tap();
    });
    dock.appendChild(muteBtn);

    document.body.appendChild(dock);
    return dock;
  }

  function buildSpeedBtn() {
    var speedBtn = document.createElement("button");
    speedBtn.type = "button";
    speedBtn.className = "u9b-ctrl-btn u9b-speed";
    speedBtn.textContent = slowMode ? "0.75×" : "1×";
    speedBtn.setAttribute("aria-pressed", slowMode ? "true" : "false");
    speedBtn.setAttribute("aria-label", "Toggle slow speech speed");
    speedBtn.title = slowMode ? "Slow speech (0.75×)" : "Normal speech speed (1×)";
    speedBtn.addEventListener("click", function () {
      setSlow(!slowMode);
    });
    return speedBtn;
  }

  /* ---------- Image Hardening (referrerPolicy + Emoji Fallback) ---------- */
  function hardenImage(img) {
    if (!img || img.tagName !== "IMG") return;
    if (!img.getAttribute("referrerpolicy")) {
      img.setAttribute("referrerpolicy", "no-referrer");
    }
    if (img.dataset.u9bErrBound === "1") return;
    img.dataset.u9bErrBound = "1";
    img.addEventListener("error", function () {
      if (img.dataset.u9bFallbackApplied === "1") return;
      img.dataset.u9bFallbackApplied = "1";
      var src = img.getAttribute("src") || "";
      var info = IMAGE_TO_ITEM[src];
      var emoji = (info && info.emoji) || img.dataset.fallbackEmoji || "👕";
      var label = (info && info.label) || img.getAttribute("alt") || "";
      var box = document.createElement("span");
      box.className = "u9b-img-fallback";
      box.setAttribute("aria-hidden", label ? "false" : "true");
      box.innerHTML = '<span class="u9b-img-fallback-emoji">' + emoji + "</span>" +
        (label ? '<span class="u9b-img-fallback-label">' + label + "</span>" : "");
      img.style.display = "none";
      if (img.parentNode) img.parentNode.insertBefore(box, img.nextSibling);
    });
  }

  function scanImages() {
    document.querySelectorAll("img").forEach(hardenImage);
  }

  /* ---------- Celebrations ---------- */
  function celebrate() {
    if (global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var colors = ["#7c3aed", "#ec4899", "#0ea5e9", "#22c55e", "#f59e0b", "#6366f1"];
    var layer = document.createElement("div");
    layer.className = "u9b-confetti";
    layer.setAttribute("aria-hidden", "true");
    for (var i = 0; i < 48; i++) {
      var piece = document.createElement("i");
      piece.style.left = (Math.random() * 100) + "%";
      piece.style.background = colors[i % colors.length];
      piece.style.animationDelay = (Math.random() * 0.35) + "s";
      piece.style.animationDuration = (1.7 + Math.random() * 1.2) + "s";
      piece.style.transform = "rotate(" + Math.floor(Math.random() * 360) + "deg)";
      layer.appendChild(piece);
    }
    document.body.appendChild(layer);
    setTimeout(function () { if (layer.parentNode) layer.parentNode.removeChild(layer); }, 3200);
  }

  function burst(anchorEl, symbols) {
    if (global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var rect = anchorEl && anchorEl.getBoundingClientRect ? anchorEl.getBoundingClientRect() : null;
    var cx = rect ? rect.left + rect.width / 2 : global.innerWidth / 2;
    var cy = rect ? rect.top + rect.height / 2 : global.innerHeight * 0.45;
    var list = symbols || ["✨", "⭐", "🎉"];
    for (var i = 0; i < 5; i++) {
      var s = document.createElement("span");
      s.className = "u9b-burst-pop";
      s.setAttribute("aria-hidden", "true");
      s.textContent = list[i % list.length];
      s.style.left = (cx + (Math.random() - 0.5) * 90) + "px";
      s.style.top = (cy + (Math.random() - 0.5) * 30) + "px";
      s.style.animationDelay = (i * 0.05) + "s";
      document.body.appendChild(s);
      setTimeout(function (n) { return function () { n.remove(); }; }(s), 950);
    }
  }

  function init() {
    var path = (global.location && global.location.pathname || "").toLowerCase();
    var audioGame = /bingo|flashcards|match|sound-match|sound-wheel|unscramble|write-the-clothes|sentence-speaking|sentence-challenge|communication-time/.test(path);
    mountDock({ hasAudio: audioGame });
    scanImages();
    if (typeof MutationObserver === "function" && document.body) {
      var obs = new MutationObserver(function (muts) {
        for (var i = 0; i < muts.length; i++) {
          if (muts[i].addedNodes && muts[i].addedNodes.length) {
            scanImages();
            break;
          }
        }
      });
      obs.observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  global.U9B = {
    CLOTHES: CLOTHES,
    BY_ID: BY_ID,
    sfx: sfx,
    isMuted: function () { return muted; },
    setMuted: setMuted,
    isSlow: function () { return slowMode; },
    setSlow: setSlow,
    mountDock: mountDock,
    playClip: playClip,
    playWord: playWord,
    speakText: speakText,
    stopAudio: stopAudio,
    celebrate: celebrate,
    burst: burst,
    scanImages: scanImages
  };
})(window);
