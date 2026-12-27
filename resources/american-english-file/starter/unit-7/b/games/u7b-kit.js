/**
 * Shared Unit 7B Kit (Object Pronouns & Movie Genres)
 * - Natural American English TTS helper via /api/unit11a/tts (zero robotic speechSynthesis)
 * - Correct LAFinish integration (onAgain, onModes, backHref: "../", single save)
 * - Viewport sync, theme/mute/voice helpers, sparkles, shuffle
 */
(function (global) {
  "use strict";

  var MUTE_KEY = "laFinishMuted";
  var VOICE_KEY = "lrVoice7b";
  var THEME_KEY = "mrsheyhaki-theme";
  var VOICES = ["Kore", "Puck"];

  var host = location.hostname.toLowerCase();
  var savedApi = "";
  try { savedApi = (localStorage.getItem("laAdminApiBase") || "").replace(/\/+$/, ""); } catch (e) {}
  var API = /^(www\.)?mrsheyhaki\.ir$|\.github\.io$/.test(host) ? (savedApi || "https://mrsheyhaki-multiplayer.onrender.com") : "";

  var PRONOUNS = ["me", "you", "him", "her", "it", "us", "them"];

  var PAIRS = [
    { id: "i",    subject: "I",    object: "me",   cueSub: "___ love movies.",    cueObj: "Call ___ tonight." },
    { id: "you",  subject: "you",  object: "you",  cueSub: "___ know Tom.",       cueObj: "I like ___." },
    { id: "he",   subject: "he",   object: "him",  cueSub: "___ watches comedy.", cueObj: "Do you know ___?" },
    { id: "she",  subject: "she",  object: "her",  cueSub: "___ likes drama.",    cueObj: "I see ___ every day." },
    { id: "it",   subject: "it",   object: "it",   cueSub: "___ is a great film.",cueObj: "I can't find ___." },
    { id: "we",   subject: "we",   object: "us",   cueSub: "___ have a meeting.", cueObj: "Wait for ___!" },
    { id: "they", subject: "they", object: "them", cueSub: "___ are good actors.",cueObj: "I love ___." }
  ];

  var GENRES = [
    { id: "action",    genre: "action",    clue: "Fast cars, fights, and big stunts." },
    { id: "comedy",    genre: "comedy",    clue: "Funny stories that make you laugh." },
    { id: "drama",     genre: "drama",     clue: "Serious stories about real life." },
    { id: "horror",    genre: "horror",    clue: "Scary ghosts, monsters, and dark nights." },
    { id: "sci-fi",    genre: "sci-fi",    clue: "Space ships, aliens, and robots." },
    { id: "romance",   genre: "romance",   clue: "Two people falling in love." },
    { id: "animation", genre: "animation", clue: "Cartoon drawings for kids and adults." }
  ];

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function syncViewport() {
    var apply = function () {
      var h = window.visualViewport ? window.visualViewport.height : window.innerHeight;
      document.documentElement.style.setProperty("--vvh", Math.round(h) + "px");
    };
    apply();
    window.addEventListener("resize", apply);
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", apply);
      window.visualViewport.addEventListener("scroll", apply);
    }
  }

  function isMuted() {
    try { return localStorage.getItem(MUTE_KEY) === "1"; } catch (e) { return false; }
  }
  function setMuted(val) {
    try { localStorage.setItem(MUTE_KEY, val ? "1" : "0"); } catch (e) {}
  }
  function sfx(name) {
    if (!isMuted()) {
      try { if (global.LASfx && global.LASfx[name]) global.LASfx[name](); } catch (e) {}
    }
  }

  function getVoice() {
    try {
      var v = localStorage.getItem(VOICE_KEY);
      if (v && VOICES.indexOf(v) !== -1) return v;
    } catch (e) {}
    return "Kore";
  }
  function cycleVoice() {
    var cur = getVoice();
    var next = VOICES[(VOICES.indexOf(cur) + 1) % VOICES.length];
    try { localStorage.setItem(VOICE_KEY, next); } catch (e) {}
    return next;
  }

  function bindThemeButton(btn) {
    if (!btn) return;
    var paint = function () {
      var dark = document.documentElement.getAttribute("data-theme") === "dark";
      btn.textContent = dark ? "☀️" : "🌙";
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute("content", dark ? "#0c111d" : "#f5f3ff");
    };
    paint();
    btn.addEventListener("click", function () {
      var dark = document.documentElement.getAttribute("data-theme") !== "dark";
      document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
      try { localStorage.setItem(THEME_KEY, dark ? "dark" : "light"); } catch (e) {}
      paint();
    });
  }

  function bindMuteButton(btn) {
    if (!btn) return;
    var paint = function () {
      var m = isMuted();
      btn.textContent = m ? "🔇" : "🔊";
      btn.classList.toggle("is-off", m);
    };
    paint();
    btn.addEventListener("click", function () {
      setMuted(!isMuted());
      paint();
    });
  }

  function bindVoiceButton(btn, onCycle) {
    if (!btn) return;
    var paint = function () {
      var v = getVoice();
      btn.title = "Voice: " + v + " (tap to switch)";
      btn.setAttribute("aria-label", "Voice: " + v + ". Tap to switch.");
    };
    paint();
    btn.addEventListener("click", function () {
      var next = cycleVoice();
      paint();
      sfx("click");
      if (typeof onCycle === "function") onCycle(next);
    });
  }

  // Natural TTS audio engine via /api/unit11a/tts
  var player = new Audio();
  var ttsCache = {};
  var ttsInflight = {};
  var playToken = 0;
  var activeButtons = [];

  function clearPlayingBtns() {
    for (var i = 0; i < activeButtons.length; i++) {
      activeButtons[i].classList.remove("is-playing");
    }
    activeButtons = [];
  }

  function stopAudio() {
    playToken += 1;
    try { player.pause(); player.currentTime = 0; } catch (e) {}
    clearPlayingBtns();
  }

  player.addEventListener("ended", clearPlayingBtns);
  player.addEventListener("error", clearPlayingBtns);

  function fetchTts(text, voiceOverride) {
    var voice = voiceOverride || getVoice();
    var clean = String(text || "").trim();
    if (!clean) return Promise.reject(new Error("Empty text"));
    var key = voice + "|" + clean;
    if (ttsCache[key]) return Promise.resolve(ttsCache[key]);
    if (ttsInflight[key]) return ttsInflight[key];
    var p = fetch(API + "/api/unit11a/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: clean, voice: voice })
    })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d && d.ok && d.audio) {
          var src = "data:" + (d.mime || "audio/wav") + ";base64," + d.audio;
          ttsCache[key] = src;
          return src;
        }
        throw new Error((d && d.error) || "Voice unavailable");
      })
      .finally(function () { delete ttsInflight[key]; });
    ttsInflight[key] = p;
    return p;
  }

  function speak(text, opts) {
    opts = opts || {};
    stopAudio();
    var myToken = ++playToken;
    if (opts.button) {
      opts.button.classList.add("is-playing");
      activeButtons.push(opts.button);
    }
    var rate = opts.rate || 1;
    return fetchTts(text, opts.voice)
      .then(function (src) {
        if (myToken !== playToken) return;
        player.src = src;
        player.playbackRate = rate;
        player.defaultPlaybackRate = rate;
        return player.play();
      })
      .catch(function (err) {
        if (myToken !== playToken) return;
        clearPlayingBtns();
        if (typeof opts.onError === "function") opts.onError(err);
      });
  }

  function prefetch(text, voiceOverride) {
    fetchTts(text, voiceOverride).catch(function () {});
  }

  function burst(layer, targetEl, colors) {
    if (!layer || !targetEl) return;
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var r = targetEl.getBoundingClientRect();
    var cx = r.left + r.width / 2;
    var cy = r.top + r.height / 2;
    var palette = colors || ["#6d28d9", "#4f46e5", "#059669", "#f59e0b", "#0284c7"];
    for (var i = 0; i < 12; i++) {
      var dot = document.createElement("span");
      dot.className = "sparkle";
      var ang = (Math.PI * 2 * i) / 12 + Math.random() * 0.25;
      var dist = 36 + Math.random() * 44;
      dot.style.left = cx + "px";
      dot.style.top = cy + "px";
      dot.style.background = palette[i % palette.length];
      dot.style.setProperty("--dx", Math.round(Math.cos(ang) * dist) + "px");
      dot.style.setProperty("--dy", Math.round(Math.sin(ang) * dist) + "px");
      layer.appendChild(dot);
      (function (el) { setTimeout(function () { el.remove(); }, 540); })(dot);
    }
  }

  function startTimer() {
    try { if (global.LAFinish && global.LAFinish.startTimer) global.LAFinish.startTimer(); } catch (e) {}
  }

  function finish(opts) {
    var timeMs = 0;
    try { if (global.LAFinish && global.LAFinish.stopTimer) timeMs = global.LAFinish.stopTimer() || 0; } catch (e) {}
    var payload = {
      gameId: opts.gameId,
      gameName: opts.gameName,
      unit: opts.unit || "AEF Starter · Unit 7B",
      score: opts.score,
      total: opts.total,
      accuracy: opts.accuracy,
      stars: opts.stars,
      bestStreak: opts.bestStreak,
      timeMs: opts.timeMs != null ? opts.timeMs : timeMs,
      mistakes: opts.mistakes,
      onAgain: opts.onAgain || opts.onPlayAgain,
      onModes: opts.onModes || opts.onChangeMode,
      backHref: opts.backHref || "../",
      onBack: opts.onBack,
      sound: !isMuted()
    };
    try {
      if (global.LAFinish && global.LAFinish.show) {
        global.LAFinish.show(payload);
        return true;
      }
    } catch (e) {
      console.error("[u7b-kit] LAFinish error:", e);
    }
    try {
      if (global.LAStars && global.LAStars.recordPlay) {
        global.LAStars.recordPlay(opts.gameId);
      }
      if (global.LAStars && global.LAStars.save) {
        global.LAStars.save(opts.gameId, opts.stars, opts.score);
      }
    } catch (e) {}
    return false;
  }

  function getBest(key) {
    try { return Number(localStorage.getItem(key) || 0); } catch (e) { return 0; }
  }
  function setBest(key, val) {
    try { localStorage.setItem(key, String(val)); } catch (e) {}
  }

  function calcStars(acc) {
    if (acc >= 90) return 3;
    if (acc >= 70) return 2;
    if (acc >= 40) return 1;
    return 0;
  }

  function paintEndStars(container, stars) {
    if (!container) return;
    var els = container.querySelectorAll(".star");
    for (var i = 0; i < els.length; i++) {
      var n = Number(els[i].getAttribute("data-n") || i + 1);
      els[i].textContent = n <= stars ? "★" : "☆";
      els[i].classList.toggle("is-filled", n <= stars);
    }
  }

  global.U7B = {
    PRONOUNS: PRONOUNS,
    PAIRS: PAIRS,
    GENRES: GENRES,
    VOICES: VOICES,
    shuffle: shuffle,
    syncViewport: syncViewport,
    isMuted: isMuted,
    sfx: sfx,
    getVoice: getVoice,
    cycleVoice: cycleVoice,
    bindThemeButton: bindThemeButton,
    bindMuteButton: bindMuteButton,
    bindVoiceButton: bindVoiceButton,
    speak: speak,
    stopAudio: stopAudio,
    prefetch: prefetch,
    burst: burst,
    startTimer: startTimer,
    finish: finish,
    getBest: getBest,
    setBest: setBest,
    calcStars: calcStars,
    paintEndStars: paintEndStars
  };
})(window);
