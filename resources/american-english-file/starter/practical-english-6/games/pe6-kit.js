/**
 * Shared Practical English 6 Kit (Directions & Prepositions of Place)
 * - Landmarks mapped to the shared city-map.jpg (../../where-is-it/assets/city-map.jpg)
 * - Natural TTS audio via /api/unit11a/tts (zero robotic speechSynthesis)
 * - Correct LAFinish integration (onAgain, onModes, backHref: "../")
 */
(function (global) {
  "use strict";

  var MUTE_KEY = "laFinishMuted";
  var VOICE_KEY = "lrVoicePe6";
  var THEME_KEY = "mrsheyhaki-theme";
  var VOICES = ["Kore", "Puck"];

  var host = location.hostname.toLowerCase();
  var savedApi = "";
  try { savedApi = (localStorage.getItem("laAdminApiBase") || "").replace(/\/+$/, ""); } catch (e) {}
  var API = /^(www\.)?mrsheyhaki\.ir$|\.github\.io$/.test(host) ? (savedApi || "https://mrsheyhaki-multiplayer.onrender.com") : "";

  var PLACES = [
    { id: "bank",         name: "bank",         box: { left: 2,  top: 2,  width: 14, height: 20 } },
    { id: "restaurant",   name: "restaurant",   box: { left: 14, top: 2,  width: 12, height: 20 } },
    { id: "school",       name: "school",       box: { left: 32, top: 2,  width: 16, height: 22 } },
    { id: "pharmacy",     name: "pharmacy",     box: { left: 46, top: 2,  width: 12, height: 20 } },
    { id: "post-office",  name: "post office",  box: { left: 66, top: 2,  width: 14, height: 20 } },
    { id: "train",        name: "train station",box: { left: 78, top: 2,  width: 18, height: 22 } },
    { id: "bookstore",    name: "bookstore",    box: { left: 2,  top: 28, width: 14, height: 18 } },
    { id: "gas",          name: "gas station",  box: { left: 10, top: 36, width: 16, height: 16 } },
    { id: "museum",       name: "museum",       box: { left: 32, top: 32, width: 14, height: 20 } },
    { id: "hospital",     name: "hospital",     box: { left: 44, top: 30, width: 16, height: 22 } },
    { id: "parking",      name: "parking lot",  box: { left: 66, top: 32, width: 14, height: 20 } },
    { id: "supermarket",  name: "supermarket",  box: { left: 78, top: 30, width: 18, height: 22 } },
    { id: "hotel",        name: "hotel",        box: { left: 6,  top: 58, width: 18, height: 28 } },
    { id: "park",         name: "park",         box: { left: 32, top: 56, width: 30, height: 30 } },
    { id: "theater",      name: "movie theater",box: { left: 72, top: 58, width: 24, height: 28 } }
  ];

  var PREPS = ["next to", "across from", "between", "on the corner", "on the left", "on the right"];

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
    if (window.visualViewport) window.visualViewport.addEventListener("resize", apply);
  }

  function isMuted() { try { return localStorage.getItem(MUTE_KEY) === "1"; } catch (e) { return false; } }
  function setMuted(v) { try { localStorage.setItem(MUTE_KEY, v ? "1" : "0"); } catch (e) {} }
  function sfx(name) { if (!isMuted()) try { if (global.LASfx && global.LASfx[name]) global.LASfx[name](); } catch (e) {} }

  function getVoice() {
    try { var v = localStorage.getItem(VOICE_KEY); if (v && VOICES.indexOf(v) !== -1) return v; } catch (e) {}
    return "Kore";
  }
  function cycleVoice() {
    var next = VOICES[(VOICES.indexOf(getVoice()) + 1) % VOICES.length];
    try { localStorage.setItem(VOICE_KEY, next); } catch (e) {}
    return next;
  }

  function bindThemeButton(btn) {
    if (!btn) return;
    var paint = function () {
      var dark = document.documentElement.getAttribute("data-theme") === "dark";
      btn.textContent = dark ? "☀️" : "🌙";
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute("content", dark ? "#0c111d" : "#f3f6fc");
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
    btn.addEventListener("click", function () { setMuted(!isMuted()); paint(); });
  }

  function bindVoiceButton(btn) {
    if (!btn) return;
    var paint = function () { btn.title = "Voice: " + getVoice() + " (tap to switch)"; };
    paint();
    btn.addEventListener("click", function () { cycleVoice(); paint(); sfx("click"); });
  }

  var player = new Audio();
  var ttsCache = {};
  var ttsInflight = {};
  var playToken = 0;
  var activeButtons = [];

  function clearBtns() {
    for (var i = 0; i < activeButtons.length; i++) activeButtons[i].classList.remove("is-playing");
    activeButtons = [];
  }
  function stopAudio() {
    playToken += 1;
    try { player.pause(); player.currentTime = 0; } catch (e) {}
    clearBtns();
  }
  player.addEventListener("ended", clearBtns);
  player.addEventListener("error", clearBtns);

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
        throw new Error("Voice unavailable");
      })
      .finally(function () { delete ttsInflight[key]; });
    ttsInflight[key] = p;
    return p;
  }

  function speak(text, opts) {
    opts = opts || {};
    stopAudio();
    var myTok = ++playToken;
    if (opts.button) { opts.button.classList.add("is-playing"); activeButtons.push(opts.button); }
    var rate = opts.rate || 1;
    return fetchTts(text, opts.voice)
      .then(function (src) {
        if (myTok !== playToken) return;
        player.src = src;
        player.playbackRate = rate;
        player.defaultPlaybackRate = rate;
        return player.play();
      })
      .catch(function (err) {
        if (myTok !== playToken) return;
        clearBtns();
        if (typeof opts.onError === "function") opts.onError(err);
      });
  }

  function prefetch(text) { fetchTts(text).catch(function () {}); }

  function burst(layer, el) {
    if (!layer || !el) return;
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var r = el.getBoundingClientRect();
    var cx = r.left + r.width / 2;
    var cy = r.top + r.height / 2;
    var palette = ["#2563eb", "#4f46e5", "#059669", "#f59e0b", "#6d28d9"];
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
      (function (node) { setTimeout(function () { node.remove(); }, 540); })(dot);
    }
  }

  function startTimer() { try { if (global.LAFinish && LAFinish.startTimer) LAFinish.startTimer(); } catch (e) {} }

  function finish(opts) {
    var timeMs = 0;
    try { if (global.LAFinish && LAFinish.stopTimer) timeMs = LAFinish.stopTimer() || 0; } catch (e) {}
    var payload = {
      gameId: opts.gameId,
      gameName: opts.gameName,
      unit: opts.unit || "AEF Starter · Practical English 6",
      score: opts.score,
      total: opts.total,
      accuracy: opts.accuracy,
      stars: opts.stars,
      bestStreak: opts.bestStreak,
      timeMs: timeMs,
      mistakes: opts.mistakes,
      onAgain: opts.onAgain,
      onModes: opts.onModes,
      backHref: opts.backHref || "../",
      sound: !isMuted()
    };
    try { if (global.LAFinish && LAFinish.show) { LAFinish.show(payload); return true; } } catch (e) {}
    try { if (global.LAStars && LAStars.save) LAStars.save(opts.gameId, opts.stars, opts.score); } catch (e) {}
    return false;
  }

  function getBest(k) { try { return Number(localStorage.getItem(k) || 0); } catch (e) { return 0; } }
  function setBest(k, v) { try { localStorage.setItem(k, String(v)); } catch (e) {} }
  function calcStars(acc) { return acc >= 90 ? 3 : acc >= 70 ? 2 : acc >= 40 ? 1 : 0; }
  function paintEndStars(container, stars) {
    if (!container) return;
    container.querySelectorAll(".star").forEach(function (el, i) {
      var n = Number(el.getAttribute("data-n") || i + 1);
      el.textContent = n <= stars ? "★" : "☆";
      el.classList.toggle("is-filled", n <= stars);
    });
  }

  global.PE6 = {
    PLACES: PLACES,
    PREPS: PREPS,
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
