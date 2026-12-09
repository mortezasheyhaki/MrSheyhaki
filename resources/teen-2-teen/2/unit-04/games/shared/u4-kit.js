/* Teen2Teen 2 · Unit 4 shared kit
 * Vocabulary data, sound effects, audio, page shell, progress bar, and the
 * finish hook into the shared Learning Arcade results screen (LAFinish).
 * Each game loads this file and then its own script.js.
 */
(function (global) {
  "use strict";

  var IMG = "https://cdn.imgurl.ir/uploads/";
  var GAME_PREFIX = "t2t2-u4-";

  // Order follows the Unit 4 word list. "a" or "an" is decided by the word.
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

  /* ---------- helpers ---------- */

  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // Lower-case, letters and spaces only, single spaces. Used to compare typed answers.
  function norm(s) {
    return String(s || "").toLowerCase().replace(/[^a-z\s]/g, "").replace(/\s+/g, " ").trim();
  }

  // Tiny DOM builder. attrs: class, text, any "on*" handler, other attributes.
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

  // Picture for an item: the photo when there is one, otherwise the emoji.
  function media(item, cls) {
    if (!item.image) return el("span", { class: (cls || "") + " u4-emoji", "aria-hidden": "true", text: item.emoji });
    var img = el("img", { class: cls || "", src: item.image, alt: item.word, draggable: "false" });
    img.addEventListener("error", function () {
      img.replaceWith(el("span", { class: (cls || "") + " u4-emoji", "aria-hidden": "true", text: item.emoji }));
    });
    return img;
  }

  // Small celebration: emoji sparkles that float up over the stage and fade out.
  function burst(symbols) {
    var stage = document.querySelector(".u4-stage");
    if (!stage || (global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
    var list = symbols || ["✨", "⭐", "🎉"];
    for (var i = 0; i < 7; i++) {
      var s = el("span", { class: "u4-burst", "aria-hidden": "true", text: list[i % list.length] });
      s.style.left = (18 + Math.random() * 64) + "%";
      s.style.animationDelay = (Math.random() * 0.15) + "s";
      stage.appendChild(s);
      setTimeout(function (node) { return function () { node.remove(); }; }(s), 1100);
    }
  }

  /* ---------- sound effects (synthesised, no files) ---------- */

  var MUTE_KEY = "u4-muted";
  var muted = false;
  try { muted = localStorage.getItem(MUTE_KEY) === "1"; } catch (e) {}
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
    g.gain.exponentialRampToValueAtTime(vol || 0.14, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + dur + 0.03);
  }

  var SFX = {
    tap: function () { tone(600, 0.05, "triangle", 0.1); },
    pop: function () { tone(880, 0.06, "sine", 0.1); },
    flip: function () { tone(440, 0.08, "sine", 0.1); tone(660, 0.08, "sine", 0.08, 0.05); },
    ok: function () { tone(660, 0.12, "sine", 0.14); tone(990, 0.18, "sine", 0.14, 0.1); },
    wrong: function () { tone(200, 0.18, "sawtooth", 0.07); tone(160, 0.2, "sawtooth", 0.07, 0.12); },
    swipe: function () { tone(520, 0.08, "triangle", 0.09); tone(780, 0.1, "triangle", 0.08, 0.05); },
    win: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.28, "triangle", 0.16, i * 0.12); }); }
  };

  function setMuted(v) {
    muted = !!v;
    try { localStorage.setItem(MUTE_KEY, muted ? "1" : "0"); } catch (e) {}
    var b = document.querySelector(".u4-mute");
    if (b) { b.textContent = muted ? "🔇" : "🔊"; b.setAttribute("aria-pressed", muted ? "true" : "false"); }
  }

  /* ---------- audio clips ---------- */

  var clip = null;

  function stopClip() {
    if (clip) {
      try { clip.pause(); } catch (e) {}
      clip = null;
    }
  }

  // Plays one clip. onEnd runs when it finishes or if it cannot play.
  function playClip(url, onEnd) {
    stopClip();
    if (!url) { if (onEnd) onEnd(); return; }
    var a = new Audio(url);
    clip = a;
    var done = function () {
      if (clip === a) clip = null;
      if (onEnd) onEnd();
    };
    a.onended = done;
    a.onerror = done;
    var p = a.play();
    if (p && p.catch) p.catch(done);
  }

  /* ---------- page shell ---------- */

  var root = null, progressFill = null, titleEl = null;

  // Builds the top bar, progress bar and stage inside <main id="game-app">.
  function mount(opts) {
    var app = document.getElementById("game-app");
    app.innerHTML = "";
    app.classList.add("u4-app");

    var mute = el("button", {
      class: "u4-mute", type: "button", "aria-label": "Sound on or off",
      onclick: function () { setMuted(!muted); if (!muted) SFX.tap(); }
    }, [muted ? "🔇" : "🔊"]);

    titleEl = el("h1", { class: "u4-title", text: opts.title || "" });
    progressFill = el("span", {});

    var top = el("header", { class: "u4-top" }, [
      el("a", { class: "u4-back", href: opts.backHref || "../", "aria-label": "Back to Unit 4 games" }, ["‹ Games"]),
      el("div", { class: "u4-headline" }, [
        el("span", { class: "u4-eyebrow", text: opts.eyebrow || "Unit 4" }),
        titleEl
      ]),
      mute
    ]);
    var bar = el("div", { class: "u4-progress", role: "progressbar", "aria-label": "Progress", "aria-valuemin": "0", "aria-valuemax": "100" }, [progressFill]);
    var stage = el("section", { class: "u4-stage" });
    app.appendChild(top);
    app.appendChild(bar);
    app.appendChild(stage);
    root = app;
    mute.setAttribute("aria-pressed", muted ? "true" : "false");
    return { app: app, stage: stage };
  }

  function setProgress(fraction) {
    var pct = Math.max(0, Math.min(100, Math.round(fraction * 100)));
    if (progressFill) progressFill.style.width = pct + "%";
    var bar = root && root.querySelector(".u4-progress");
    if (bar) bar.setAttribute("aria-valuenow", String(pct));
  }

  function setTitle(text) { if (titleEl) titleEl.textContent = text; }

  /* ---------- timer + finish (shared results screen) ---------- */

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

  /* ---------- celebration (confetti burst, respects reduced motion) ---------- */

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

  // o: { gameId, correct, total, timeMs, onAgain, backHref }
  function finish(o) {
    celebrate();
    if (global.LAFinish && typeof global.LAFinish.show === "function") {
      try {
        global.LAFinish.show({
          gameId: GAME_PREFIX + o.gameId,
          score: o.correct,
          total: Math.max(1, o.total),
          timeMs: o.timeMs,
          onAgain: o.onAgain,
          onModes: o.onAgain,
          backHref: o.backHref || "../"
        });
        return;
      } catch (e) { console.warn(e); }
    }
    // Fallback when the shared results screen is not available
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
    el: el,
    media: media,
    setMuted: setMuted,
    isMuted: function () { return muted; },
    playClip: playClip,
    stopClip: stopClip,
    mount: mount,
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
