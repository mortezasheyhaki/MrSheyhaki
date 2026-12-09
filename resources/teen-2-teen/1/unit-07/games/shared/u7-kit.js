/* Teen2Teen 1 · Unit 7 ("Here. Use my phone." — Rooms & Furniture) shared kit
 * Canonical 13-item vocabulary dataset, Web Audio SFX, MP3 + SpeechSynthesis audio,
 * playback speed toggle, page shell + HUD, and LAFinish integration.
 */
(function (global) {
  "use strict";

  var IMG = "https://cdn.imgurl.ir/uploads/";
  var GAME_PREFIX = "t2t1-u07-";

  var ROOMS = [
    { id: "bedroom", word: "bedroom", label: "a bedroom", title: "Bedroom", emoji: "🛏️", hint: "Sleep & study", image: IMG + "b675450_.png", audio: IMG + "s947714_.mp3" },
    { id: "bathroom", word: "bathroom", label: "a bathroom", title: "Bathroom", emoji: "🚿", hint: "Wash & shower", image: IMG + "u826722_.png", audio: IMG + "t7726_.mp3" },
    { id: "living-room", word: "living room", label: "a living room", title: "Living Room", emoji: "🛋️", hint: "Relax & hang out", image: IMG + "h26585_.png", audio: IMG + "f74363_.mp3" },
    { id: "kitchen", word: "kitchen", label: "a kitchen", title: "Kitchen", emoji: "🍳", hint: "Cook & keep food", image: IMG + "9661_.png", audio: IMG + "t684782_.mp3" }
  ];

  var ITEMS = [
    { id: "bedroom", word: "bedroom", article: "a", label: "a bedroom", category: "room", rooms: ["bedroom"], clue: "A room where you sleep", emoji: "🛏️", image: IMG + "b675450_.png", audio: IMG + "s947714_.mp3" },
    { id: "bathroom", word: "bathroom", article: "a", label: "a bathroom", category: "room", rooms: ["bathroom"], clue: "A room with a shower", emoji: "🚿", image: IMG + "u826722_.png", audio: IMG + "t7726_.mp3" },
    { id: "living-room", word: "living room", article: "a", label: "a living room", category: "room", rooms: ["living-room"], clue: "A room with a sofa", emoji: "🛋️", image: IMG + "h26585_.png", audio: IMG + "f74363_.mp3" },
    { id: "kitchen", word: "kitchen", article: "a", label: "a kitchen", category: "room", rooms: ["kitchen"], clue: "A room where you cook", emoji: "🍳", image: IMG + "9661_.png", audio: IMG + "t684782_.mp3" },
    { id: "desk", word: "desk", article: "a", label: "a desk", category: "item", rooms: ["bedroom"], clue: "You study or use a laptop here", emoji: "🪑", image: IMG + "o870838_.png", audio: IMG + "a45815_.mp3" },
    { id: "bed", word: "bed", article: "a", label: "a bed", category: "item", rooms: ["bedroom"], clue: "You sleep on this", emoji: "🛏️", image: IMG + "x024426_.png", audio: IMG + "n196329_.mp3" },
    { id: "shower", word: "shower", article: "a", label: "a shower", category: "item", rooms: ["bathroom"], clue: "You stand under water here", emoji: "🚿", image: IMG + "s184435_.png", audio: IMG + "m227801_.mp3" },
    { id: "bathtub", word: "bathtub", article: "a", label: "a bathtub", category: "item", rooms: ["bathroom"], clue: "You fill it with warm water", emoji: "🛁", image: IMG + "u55311_.png", audio: IMG + "l783547_.mp3" },
    { id: "toilet", word: "toilet", article: "a", label: "a toilet", category: "item", rooms: ["bathroom"], clue: "Found in the bathroom", emoji: "🚽", image: IMG + "f858165_.png", audio: IMG + "p808959_.mp3" },
    { id: "sofa", word: "sofa", article: "a", label: "a sofa", category: "item", rooms: ["living-room"], clue: "A big comfortable seat for 2–3 people", emoji: "🛋️", image: IMG + "i534106_.png", audio: IMG + "h9619_.mp3" },
    { id: "chair", word: "chair", article: "a", label: "a chair", category: "item", rooms: ["bedroom", "living-room", "kitchen"], clue: "One seat for a desk or table", emoji: "🪑", image: IMG + "u926536_.png", audio: IMG + "a70672_.mp3" },
    { id: "fridge", word: "fridge", article: "a", label: "a fridge", category: "item", rooms: ["kitchen"], clue: "Keeps food and drinks cold", emoji: "🧊", image: IMG + "j3521_.png", audio: IMG + "g21892_.mp3" },
    { id: "sink", word: "sink", article: "a", label: "a sink", category: "item", rooms: ["bathroom", "kitchen"], clue: "You wash your hands or dishes here", emoji: "🚰", image: IMG + "t86808_.png", audio: IMG + "n08690_.mp3" }
  ];

  var FURNITURE = ITEMS.filter(function (it) { return it.category === "item"; });

  var AUDIO_TO_PHRASE = {};
  ITEMS.forEach(function (it) {
    AUDIO_TO_PHRASE[it.audio] = it.label;
  });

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
    if (!item || !item.image) {
      return el("span", { class: (cls || "") + " u7-emoji", "aria-hidden": "true", text: (item && item.emoji) || "🏠" });
    }
    var img = el("img", {
      class: cls || "",
      src: item.image,
      alt: item.label || item.word || "Home item",
      draggable: "false",
      referrerpolicy: "no-referrer",
      loading: "eager"
    });
    img.addEventListener("error", function () {
      img.replaceWith(el("span", { class: (cls || "") + " u7-emoji", "aria-hidden": "true", text: item.emoji || "🏠" }));
    });
    return img;
  }

  function burst(symbols) {
    var stage = document.querySelector(".u7-stage");
    if (!stage || (global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
    var list = symbols || ["✨", "⭐", "🏠"];
    for (var i = 0; i < 6; i++) {
      var s = el("span", { class: "u7-burst", "aria-hidden": "true", text: list[i % list.length] });
      s.style.left = (16 + Math.random() * 68) + "%";
      s.style.animationDelay = (Math.random() * 0.14) + "s";
      stage.appendChild(s);
      setTimeout(function (node) { return function () { node.remove(); }; }(s), 1050);
    }
  }

  /* ---------- Web Audio SFX ---------- */

  var MUTE_KEY = "u7-muted";
  var RATE_KEY = "u7-slow";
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
    g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.012);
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
    win: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.26, "triangle", 0.13, i * 0.11); }); }
  };

  function setMuted(v) {
    muted = !!v;
    try { localStorage.setItem(MUTE_KEY, muted ? "1" : "0"); } catch (e) {}
    var b = document.querySelector(".u7-mute");
    if (b) {
      b.textContent = muted ? "🔇" : "🔊";
      b.setAttribute("aria-pressed", muted ? "true" : "false");
      b.setAttribute("aria-label", muted ? "Unmute sound effects" : "Mute sound effects");
    }
  }

  function setSlowMode(v) {
    slowMode = !!v;
    try { localStorage.setItem(RATE_KEY, slowMode ? "1" : "0"); } catch (e) {}
    var b = document.querySelector(".u7-speed");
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
      var done = function () {
        if (finished) return;
        finished = true;
        if (onEnd) onEnd();
      };
      u.onend = done;
      u.onerror = done;
      global.speechSynthesis.speak(u);
      setTimeout(done, 2800);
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

    var fail = function () {
      if (settled) return;
      settled = true;
      if (clip === a) clip = null;
      if (fallbackText) speakFallback(fallbackText, rate, onEnd);
      else if (onEnd) onEnd();
    };

    a.onended = done;
    a.onerror = fail;
    var p = a.play();
    if (p && p.catch) p.catch(fail);
  }

  function playItem(item, onEnd) {
    if (!item) { if (onEnd) onEnd(); return; }
    playClip(item.audio, {
      fallbackText: item.label || item.word,
      onEnd: onEnd
    });
  }

  /* ---------- page shell ---------- */

  var root = null, progressFill = null, titleEl = null, hudEl = null, kbdEl = null;

  function mount(opts) {
    opts = opts || {};
    var app = document.getElementById("game-app");
    app.innerHTML = "";
    app.classList.add("u7-app");

    var controls = [];

    if (opts.hasAudio !== false) {
      controls.push(el("button", {
        class: "u7-icon-btn u7-speed",
        type: "button",
        "aria-label": "Toggle slow audio speed",
        "aria-pressed": slowMode ? "true" : "false",
        title: slowMode ? "Slow speech active (tap for normal speed)" : "Normal speech speed (tap for slow 0.75×)",
        onclick: function () { setSlowMode(!slowMode); SFX.tap(); }
      }, [slowMode ? "0.75×" : "1×"]));
    }

    var themeBtn = el("button", {
      class: "u7-icon-btn",
      type: "button",
      "data-theme-toggle": "true",
      "data-icon-only": "true",
      "aria-label": "Switch theme"
    }, [document.documentElement.getAttribute("data-theme") === "dark" ? "☀️" : "🌙"]);
    controls.push(themeBtn);

    controls.push(el("button", {
      class: "u7-icon-btn u7-mute",
      type: "button",
      "aria-label": muted ? "Unmute sound effects" : "Mute sound effects",
      "aria-pressed": muted ? "true" : "false",
      onclick: function () { setMuted(!muted); if (!muted) SFX.tap(); }
    }, [muted ? "🔇" : "🔊"]));

    titleEl = el("h1", { class: "u7-title", text: opts.title || "" });
    progressFill = el("span", {});

    var top = el("header", { class: "u7-top" }, [
      el("a", { class: "u7-back", href: opts.backHref || "../", "aria-label": "Back to Unit 7 games" }, ["‹ Games"]),
      el("div", { class: "u7-headline" }, [
        el("span", { class: "u7-eyebrow", text: opts.eyebrow || "Teen2Teen 1 · Unit 7" }),
        titleEl
      ]),
      el("div", { class: "u7-top-controls" }, controls)
    ]);

    var bar = el("div", {
      class: "u7-progress",
      role: "progressbar",
      "aria-label": "Progress",
      "aria-valuemin": "0",
      "aria-valuemax": "100"
    }, [progressFill]);

    hudEl = el("div", { class: "u7-hud", hidden: true });
    var stage = el("section", { class: "u7-stage" });
    kbdEl = el("div", { class: "u7-kbd-bar", hidden: true });

    app.appendChild(top);
    app.appendChild(bar);
    app.appendChild(hudEl);
    app.appendChild(stage);
    app.appendChild(kbdEl);

    root = app;

    // Prevent double toggle with /theme.js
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
      hudEl.appendChild(el("span", { class: "u7-hud-item" + (it.streak ? " u7-hud-streak" : "") }, [
        it.label ? it.label + " " : "",
        el("strong", { text: String(it.value) })
      ]));
    });
  }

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
    var bar = root && root.querySelector(".u7-progress");
    if (bar) bar.setAttribute("aria-valuenow", String(pct));
  }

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
    var colors = ["#0284c7", "#4f46e5", "#0d9488", "#eab308", "#22c55e", "#f43f5e"];
    var layer = el("div", { class: "u7-confetti", "aria-hidden": "true" });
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

  function finish(o) {
    celebrate();
    if (global.LAFinish && typeof global.LAFinish.show === "function") {
      try {
        global.LAFinish.show({
          gameId: GAME_PREFIX + o.gameId,
          score: o.correct,
          total: Math.max(1, o.total),
          timeMs: o.timeMs,
          mistakes: Array.isArray(o.mistakes) && o.mistakes.length ? o.mistakes : undefined,
          onAgain: o.onAgain,
          onModes: o.onAgain,
          backHref: o.backHref || "../"
        });
        return;
      } catch (e) { console.warn(e); }
    }
    var stage = document.querySelector(".u7-stage");
    if (!stage) return;
    stage.innerHTML = "";
    stage.appendChild(el("section", { class: "u7-prompt-card" }, [
      el("h2", { text: "Well done!" }),
      el("p", { text: "You got " + o.correct + " out of " + o.total + "." }),
      el("div", { style: "display:flex;gap:10px;flex-wrap:wrap;justify-content:center;" }, [
        el("button", { class: "u7-btn", type: "button", onclick: o.onAgain, text: "Play again" }),
        el("a", { class: "u7-btn ghost", href: o.backHref || "../", text: "Back to games" })
      ])
    ]));
  }

  global.U7 = {
    GAME_PREFIX: GAME_PREFIX,
    ROOMS: ROOMS,
    ITEMS: ITEMS,
    FURNITURE: FURNITURE,
    SFX: SFX,
    shuffle: shuffle,
    norm: norm,
    el: el,
    media: media,
    burst: burst,
    playClip: playClip,
    playItem: playItem,
    stopClip: stopClip,
    mount: mount,
    setHud: setHud,
    setShortcuts: setShortcuts,
    setProgress: setProgress,
    startTimer: startTimer,
    stopTimer: stopTimer,
    finish: finish,
    audio: audioCtx
  };
})(window);
