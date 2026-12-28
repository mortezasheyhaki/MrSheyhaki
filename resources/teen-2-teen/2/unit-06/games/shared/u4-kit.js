/* Teen2Teen 2 · Unit 4 shared kit
 * Vocabulary data, Web Audio SFX, resilient MP3 + SpeechSynthesis audio,
 * playback speed control, page shell + HUD, and LAFinish integration.
 */
(function (global) {
  "use strict";

  var IMG = "https://cdn.imgurl.ir/uploads/";
  var GAME_PREFIX = "t2t2-u6-";

  var ITEMS = [
    { id: "banana", word: "banana", article: "a", emoji: "🍌", image: IMG + "a50646_.png", audio: IMG + "w243575_.mp3" },
    { id: "bean", word: "bean", article: "a", emoji: "🫘", image: IMG + "v91952_.png", audio: IMG + "s377937_.mp3" },
    { id: "mango", word: "mango", article: "a", emoji: "🥭", image: IMG + "h86836_.png", audio: IMG + "u890_.mp3" },
    { id: "peach", word: "peach", article: "a", emoji: "🍑", image: IMG + "l323_.png", audio: IMG + "b675062_.mp3" },
    { id: "pepper", word: "pepper", article: "a", emoji: "🫑", image: IMG + "x89623_.png", audio: IMG + "r939834_.mp3" },
    { id: "potato", word: "potato", article: "a", emoji: "🥔", image: IMG + "e73439_.png", audio: IMG + "d11161_.mp3" },
    { id: "salad", word: "salad", article: "a", emoji: "🥗", image: IMG + "c699621_.png", audio: IMG + "r865087_.mp3" },
    { id: "sandwich", word: "sandwich", article: "a", emoji: "🥪", image: IMG + "z55959_.png", audio: IMG + "w00820_.mp3" },
    { id: "strawberry", word: "strawberry", article: "a", emoji: "🍓", image: IMG + "f68427_.png", audio: IMG + "n505022_.mp3" },
    { id: "apple", word: "apple", article: "an", emoji: "🍎", image: IMG + "n634256_.png", audio: IMG + "v534877_.mp3" },
    { id: "egg", word: "egg", article: "an", emoji: "🥚", image: IMG + "r19398_.png", audio: IMG + "s94970_.mp3" },
    { id: "onion", word: "onion", article: "an", emoji: "🧅", image: IMG + "d147102_.png", audio: IMG + "u053678_.mp3" },
    { id: "orange", word: "orange", article: "an", emoji: "🍊", image: IMG + "s191238_.png", audio: IMG + "w0394_.mp3" },
    { id: "tomato", word: "tomato", article: "a", emoji: "🍅", image: IMG + "f523011_.png", audio: IMG + "m64633_.mp3" }
  ];

  var AUDIO_TO_PHRASE = {};
  ITEMS.forEach(function (it) {
    AUDIO_TO_PHRASE[it.audio] = it.article + " " + it.word;
  });

  /* ---------- helpers ---------- */

  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function norm(s) {
    return String(s || "").toLowerCase().replace(/[^a-z\s]/g, "").replace(/\s+/g, " ").trim();
  }

  function startsWithVowelSound(word) {
    return /^[aeiou]/i.test(String(word || "").trim());
  }

  function el(tag, attrs, kids) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === "text") node.textContent = v;
      else if (k.indexOf("on") === 0) node.addEventListener(k.slice(2), v);
      else if (k === "class") node.className = v;
      else node.setAttribute(k, v === true ? "" : v);
    });
    (kids || []).forEach(function (kid) {
      if (kid === null || kid === undefined) return;
      node.appendChild(typeof kid === "string" ? document.createTextNode(kid) : kid);
    });
    return node;
  }

  function media(item, cls) {
    if (!item.image) {
      return el("span", { class: (cls || "") + " u4-emoji", "aria-hidden": "true", text: item.emoji });
    }
    var img = el("img", {
      class: cls || "",
      src: item.image,
      alt: item.word,
      draggable: "false",
      referrerpolicy: "no-referrer",
      loading: "eager"
    });
    img.addEventListener("error", function () {
      img.replaceWith(el("span", { class: (cls || "") + " u4-emoji", "aria-hidden": "true", text: item.emoji }));
    });
    return img;
  }

  function burst(symbols) {
    var stage = document.querySelector(".u4-stage");
    if (!stage || (global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
    var list = symbols || ["✨", "⭐", "🎉"];
    for (var i = 0; i < 7; i++) {
      var s = el("span", { class: "u4-burst", "aria-hidden": "true", text: list[i % list.length] });
      s.style.left = (16 + Math.random() * 68) + "%";
      s.style.animationDelay = (Math.random() * 0.14) + "s";
      stage.appendChild(s);
      setTimeout(function (node) { return function () { node.remove(); }; }(s), 1050);
    }
  }

  /* ---------- Web Audio SFX ---------- */

  var MUTE_KEY = "u4-muted";
  var RATE_KEY = "u4-slow";
  var muted = false;
  var slowMode = false;
  try {
    muted = localStorage.getItem(MUTE_KEY) === "1";
    slowMode = localStorage.getItem(RATE_KEY) === "1";
  } catch (e) {}

  var ctx = null;

  function audioCtx() {
    if (!ctx) {
      try { ctx = new (global.AudioContext || global.webkitAudioContext)(); } catch (e) { return null; }
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, delay) {
    if (muted) return;
    var c = audioCtx();
    if (!c) return;
    var t = c.currentTime + (delay || 0);
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || "sine";
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.13, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + dur + 0.03);
  }

  var SFX = {
    tap: function () { tone(600, 0.05, "triangle", 0.09); },
    pop: function () { tone(860, 0.06, "sine", 0.09); },
    flip: function () { tone(440, 0.07, "sine", 0.09); tone(660, 0.07, "sine", 0.07, 0.045); },
    ok: function () { tone(660, 0.11, "sine", 0.13); tone(990, 0.17, "sine", 0.13, 0.09); },
    wrong: function () { tone(210, 0.16, "sawtooth", 0.06); tone(165, 0.18, "sawtooth", 0.06, 0.11); },
    swipe: function () { tone(520, 0.07, "triangle", 0.08); tone(780, 0.09, "triangle", 0.07, 0.045); },
    win: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.26, "triangle", 0.14, i * 0.11); }); }
  };

  function setMuted(v) {
    muted = !!v;
    try { localStorage.setItem(MUTE_KEY, muted ? "1" : "0"); } catch (e) {}
    var b = document.querySelector(".u4-mute");
    if (b) {
      b.textContent = muted ? "🔇" : "🔊";
      b.setAttribute("aria-pressed", muted ? "true" : "false");
      b.setAttribute("aria-label", muted ? "Unmute sound effects" : "Mute sound effects");
    }
  }

  function setSlowMode(v) {
    slowMode = !!v;
    try { localStorage.setItem(RATE_KEY, slowMode ? "1" : "0"); } catch (e) {}
    var b = document.querySelector(".u4-speed");
    if (b) {
      b.textContent = slowMode ? "0.75×" : "1×";
      b.setAttribute("aria-pressed", slowMode ? "true" : "false");
      b.title = slowMode ? "Slow speech active (tap for normal speed)" : "Normal speech speed (tap for slow 0.75×)";
    }
  }

  /* ---------- audio clips + SpeechSynthesis fallback ---------- */

  var clip = null;

  function stopClip() {
    if (clip) {
      try { clip.pause(); } catch (e) {}
      clip = null;
    }
    try {
      if (global.speechSynthesis && global.speechSynthesis.speaking) {
        global.speechSynthesis.cancel();
      }
    } catch (e) {}
  }

  function speakFallback(text, rate, onEnd) {
    if (!text || !global.speechSynthesis || typeof global.SpeechSynthesisUtterance !== "function") {
      if (onEnd) onEnd();
      return;
    }
    try {
      global.speechSynthesis.cancel();
      var u = new global.SpeechSynthesisUtterance(text);
      u.lang = "en-US";
      u.rate = rate || 1;
      var finished = false;
      var finishSpeech = function () {
        if (finished) return;
        finished = true;
        if (onEnd) onEnd();
      };
      u.onend = finishSpeech;
      u.onerror = finishSpeech;
      global.speechSynthesis.speak(u);
      setTimeout(finishSpeech, 2800);
    } catch (e) {
      if (onEnd) onEnd();
    }
  }

  function playClip(url, optsOrCb) {
    stopClip();
    var opts = typeof optsOrCb === "function" ? { onEnd: optsOrCb } : (optsOrCb || {});
    var onEnd = opts.onEnd;
    var rate = opts.rate || (slowMode ? 0.75 : 1);
    var fallbackText = opts.fallbackText || AUDIO_TO_PHRASE[url] || "";

    if (!url) {
      if (fallbackText) speakFallback(fallbackText, rate, onEnd);
      else if (onEnd) onEnd();
      return;
    }

    var a = new Audio(url);
    a.playbackRate = rate;
    clip = a;
    var settled = false;

    var done = function () {
      if (settled) return;
      settled = true;
      if (clip === a) clip = null;
      if (onEnd) onEnd();
    };

    var failToSpeech = function () {
      if (settled) return;
      settled = true;
      if (clip === a) clip = null;
      if (fallbackText) speakFallback(fallbackText, rate, onEnd);
      else if (onEnd) onEnd();
    };

    a.onended = done;
    a.onerror = failToSpeech;
    var p = a.play();
    if (p && p.catch) p.catch(failToSpeech);
  }

  function playItem(item, onEnd) {
    if (!item) { if (onEnd) onEnd(); return; }
    playClip(item.audio, {
      fallbackText: item.article + " " + item.word,
      onEnd: onEnd
    });
  }

  /* ---------- page shell ---------- */

  var root = null, progressFill = null, titleEl = null, hudEl = null, kbdEl = null;

  function mount(opts) {
    opts = opts || {};
    var app = document.getElementById("game-app");
    app.innerHTML = "";
    app.classList.add("u4-app");

    var controls = [];

    if (opts.hasAudio !== false) {
      var speedBtn = el("button", {
        class: "u4-icon-btn u4-speed",
        type: "button",
        "aria-label": "Toggle slow audio speed",
        "aria-pressed": slowMode ? "true" : "false",
        title: slowMode ? "Slow speech active (tap for normal speed)" : "Normal speech speed (tap for slow 0.75×)",
        onclick: function () { setSlowMode(!slowMode); SFX.tap(); }
      }, [slowMode ? "0.75×" : "1×"]);
      controls.push(speedBtn);
    }

    var themeBtn = el("button", {
      class: "u4-icon-btn",
      type: "button",
      "data-theme-toggle": "true",
      "data-icon-only": "true",
      "aria-label": "Switch theme"
    }, [document.documentElement.getAttribute("data-theme") === "dark" ? "☀️" : "🌙"]);
    controls.push(themeBtn);

    var mute = el("button", {
      class: "u4-icon-btn u4-mute",
      type: "button",
      "aria-label": muted ? "Unmute sound effects" : "Mute sound effects",
      "aria-pressed": muted ? "true" : "false",
      onclick: function () { setMuted(!muted); if (!muted) SFX.tap(); }
    }, [muted ? "🔇" : "🔊"]);
    controls.push(mute);

    titleEl = el("h1", { class: "u4-title", text: opts.title || "" });
    progressFill = el("span", {});

    var top = el("header", { class: "u4-top" }, [
      el("a", { class: "u4-back", href: opts.backHref || "../", "aria-label": opts.backLabel || "Back to Unit 6 games" }, ["‹ Games"]),
      el("div", { class: "u4-headline" }, [
        el("span", { class: "u4-eyebrow", text: opts.eyebrow || "Teen2Teen 2 · Unit 6" }),
        titleEl
      ]),
      el("div", { class: "u4-top-controls" }, controls)
    ]);

    var bar = el("div", {
      class: "u4-progress",
      role: "progressbar",
      "aria-label": "Progress",
      "aria-valuemin": "0",
      "aria-valuemax": "100"
    }, [progressFill]);

    hudEl = el("div", { class: "u4-hud", hidden: true });
    var stage = el("section", { class: "u4-stage" });
    kbdEl = el("div", { class: "u4-kbd-bar", hidden: true });

    app.appendChild(top);
    app.appendChild(bar);
    app.appendChild(hudEl);
    app.appendChild(stage);
    app.appendChild(kbdEl);

    root = app;

    // Mark bound so theme.js does not attach a second toggle listener
    themeBtn.dataset.themeBound = "1";
    themeBtn.addEventListener("click", function () {
      var cur = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
      var next = cur === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem("mrsheyhaki-theme", next); } catch (e) {}
      themeBtn.textContent = next === "dark" ? "☀️" : "🌙";
      themeBtn.setAttribute("aria-pressed", next === "dark" ? "true" : "false");
    });

    return { app: app, stage: stage, hud: hudEl };
  }

  // items: [{ label, value, streak }]
  function setHud(items) {
    if (!hudEl) return;
    if (!items || !items.length) {
      hudEl.hidden = true;
      hudEl.innerHTML = "";
      return;
    }
    hudEl.hidden = false;
    hudEl.innerHTML = "";
    items.forEach(function (it) {
      var span = el("span", { class: "u4-hud-item" + (it.streak ? " u4-hud-streak" : "") }, [
        it.label ? it.label + " " : "",
        el("strong", { text: String(it.value) })
      ]);
      hudEl.appendChild(span);
    });
  }

  // shortcuts: [{ key: "Space", label: "Flip" }, ...]
  function setShortcuts(shortcuts) {
    if (!kbdEl) return;
    if (!shortcuts || !shortcuts.length) {
      kbdEl.hidden = true;
      kbdEl.innerHTML = "";
      return;
    }
    kbdEl.hidden = false;
    kbdEl.innerHTML = "";
    shortcuts.forEach(function (s) {
      kbdEl.appendChild(el("span", {}, [
        el("kbd", { text: s.key }),
        s.label
      ]));
    });
  }

  function setProgress(fraction) {
    var pct = Math.max(0, Math.min(100, Math.round(fraction * 100)));
    if (progressFill) progressFill.style.width = pct + "%";
    var bar = root && root.querySelector(".u4-progress");
    if (bar) bar.setAttribute("aria-valuenow", String(pct));
  }

  function setTitle(text) { if (titleEl) titleEl.textContent = text; }

  /* ---------- timer + finish ---------- */

  var startedAt = 0;

  function startTimer() {
    startedAt = Date.now();
    if (global.LAFinish && typeof global.LAFinish.startTimer === "function") global.LAFinish.startTimer();
  }

  function stopTimer() {
    if (global.LAFinish && typeof global.LAFinish.stopTimer === "function") {
      try { return global.LAFinish.stopTimer(); } catch (e) {}
    }
    return Date.now() - startedAt;
  }

  function celebrate() {
    if (global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var colors = ["#f97316", "#e11d48", "#facc15", "#22c55e", "#38bdf8", "#a855f7"];
    var layer = el("div", { class: "u4-confetti", "aria-hidden": "true" });
    for (var i = 0; i < 60; i++) {
      var p = el("i", {});
      p.style.left = (Math.random() * 100) + "%";
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = (Math.random() * 0.4) + "s";
      p.style.animationDuration = (1.8 + Math.random() * 1.4) + "s";
      p.style.transform = "rotate(" + Math.floor(Math.random() * 360) + "deg)";
      layer.appendChild(p);
    }
    document.body.appendChild(layer);
    setTimeout(function () { if (layer.parentNode) layer.parentNode.removeChild(layer); }, 3600);
  }

  // o: { gameId, correct, total, timeMs, mistakes, onAgain, backHref }
  function finish(o) {
    celebrate();
    if (global.LAFinish && typeof global.LAFinish.show === "function") {
      try {
        var payload = {
          gameId: GAME_PREFIX + o.gameId,
          gameName: o.gameName,
          unit: o.unit || "Teen2Teen 2 · Unit 6",
          score: o.correct,
          total: Math.max(1, o.total),
          accuracy: o.accuracy,
          stars: o.stars,
          bestStreak: o.bestStreak,
          timeMs: o.timeMs,
          mistakes: Array.isArray(o.mistakes) && o.mistakes.length ? o.mistakes : undefined,
          onAgain: o.onAgain,
          onModes: o.onModes || o.onAgain,
          backHref: o.backHref || "../",
          nextHref: o.nextHref,
          nextLabel: o.nextLabel,
          sound: !muted
        };
        global.LAFinish.show(payload);
        return;
      } catch (e) { console.error("[u4-kit] LAFinish error:", e); }
    }
    var stage = document.querySelector(".u4-stage");
    if (!stage) return;
    stage.innerHTML = "";
    stage.appendChild(el("section", { class: "u4-done" }, [
      el("div", { class: "u4-trophy", "aria-hidden": "true", text: "🏆" }),
      el("h2", { text: "Well done!" }),
      el("p", { text: "You got " + o.correct + " out of " + o.total + "." }),
      el("div", { class: "u4-actions" }, [
        el("button", { class: "u4-btn", type: "button", onclick: o.onAgain, text: "Play again" }),
        el("a", { class: "u4-btn ghost", href: o.backHref || "../", text: "Back to games" })
      ])
    ]));
  }

  global.U4 = {
    GAME_PREFIX: GAME_PREFIX,
    ITEMS: ITEMS,
    SFX: SFX,
    shuffle: shuffle,
    norm: norm,
    startsWithVowelSound: startsWithVowelSound,
    el: el,
    media: media,
    setMuted: setMuted,
    isMuted: function () { return muted; },
    setSlowMode: setSlowMode,
    isSlowMode: function () { return slowMode; },
    playClip: playClip,
    playItem: playItem,
    stopClip: stopClip,
    mount: mount,
    setHud: setHud,
    setShortcuts: setShortcuts,
    setProgress: setProgress,
    setTitle: setTitle,
    startTimer: startTimer,
    stopTimer: stopTimer,
    finish: finish,
    celebrate: celebrate,
    audio: audioCtx,
    burst: burst
  };
})(window);
