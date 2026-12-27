/**
 * Shared Unit 11B Irregular Past Verbs Kit
 * - 14 textbook irregular verbs with IPA, vowel buckets, common mistake traps, and context sentences
 * - Natural American English TTS helper via /api/unit11a/tts (zero robotic speechSynthesis)
 * - Viewport sync, theme/mute/voice helpers, sparkles, shuffle
 */
(function (global) {
  "use strict";

  var MUTE_KEY = "laFinishMuted";
  var VOICE_KEY = "lrVoice11";
  var THEME_KEY = "mrsheyhaki-theme";
  var VOICES = ["Kore", "Puck"];

  var host = location.hostname.toLowerCase();
  var savedApi = "";
  try { savedApi = (localStorage.getItem("laAdminApiBase") || "").replace(/\/+$/, ""); } catch (e) {}
  var API = /^(www\.)?mrsheyhaki\.ir$|\.github\.io$/.test(host) ? (savedApi || "https://mrsheyhaki-multiplayer.onrender.com") : "";

  var VERBS = [
    { id: "was",    base: "am / is", shortBase: "is",    past: "was",    baseIpa: "/æm/ · /ɪz/", ipa: "/wʌz/",   vowel: "ʌ",  wrong: ["beed", "is", "were"],    clue: "Yesterday the movie ___ really good.",     blank: "Yesterday the movie ___ really good.",      full: "Yesterday the movie was really good." },
    { id: "were",   base: "are",     shortBase: "are",   past: "were",   baseIpa: "/ɑr/",        ipa: "/wər/",   vowel: "ər", wrong: ["are", "was", "beed"],    clue: "We ___ at home last night.",               blank: "We ___ at home last night.",                full: "We were at home last night." },
    { id: "bought", base: "buy",     shortBase: "buy",   past: "bought", baseIpa: "/baɪ/",       ipa: "/bɔt/",   vowel: "ɔ",  wrong: ["buyed", "buied", "bot"], clue: "I ___ a new jacket on Saturday.",          blank: "I ___ a new jacket on Saturday.",           full: "I bought a new jacket on Saturday." },
    { id: "did",    base: "do",      shortBase: "do",    past: "did",    baseIpa: "/du/",        ipa: "/dɪd/",   vowel: "ɪ",  wrong: ["doed", "done", "didded"],clue: "She ___ her homework after dinner.",       blank: "She ___ her homework after dinner.",        full: "She did her homework after dinner." },
    { id: "got",    base: "get",     shortBase: "get",   past: "got",    baseIpa: "/ɡɛt/",       ipa: "/ɡɑt/",   vowel: "ɑ",  wrong: ["getted", "goted", "get"],clue: "He ___ up at seven this morning.",         blank: "He ___ up at seven this morning.",          full: "He got up at seven this morning." },
    { id: "went",   base: "go",      shortBase: "go",    past: "went",   baseIpa: "/ɡoʊ/",       ipa: "/wɛnt/",  vowel: "ɛ",  wrong: ["goed", "go", "wented"],  clue: "They ___ to the park after class.",        blank: "They ___ to the park after class.",         full: "They went to the park after class." },
    { id: "had",    base: "have",    shortBase: "have",  past: "had",    baseIpa: "/hæv/",       ipa: "/hæd/",   vowel: "æ",  wrong: ["haved", "has", "hadded"],clue: "We ___ coffee with our neighbors.",        blank: "We ___ coffee with our neighbors.",         full: "We had coffee with our neighbors." },
    { id: "left",   base: "leave",   shortBase: "leave", past: "left",   baseIpa: "/liv/",       ipa: "/lɛft/",  vowel: "ɛ",  wrong: ["leaved", "leved", "lift"],clue: "The bus ___ ten minutes ago.",            blank: "The bus ___ ten minutes ago.",              full: "The bus left ten minutes ago." },
    { id: "said",   base: "say",     shortBase: "say",   past: "said",   baseIpa: "/seɪ/",       ipa: "/sɛd/",   vowel: "ɛ",  wrong: ["sayed", "saidn", "seed"],clue: "Tom ___ hello to everyone.",               blank: "Tom ___ hello to everyone.",                full: "Tom said hello to everyone." },
    { id: "saw",    base: "see",     shortBase: "see",   past: "saw",    baseIpa: "/si/",        ipa: "/sɔ/",    vowel: "ɔ",  wrong: ["seed", "seen", "sawed"], clue: "I ___ Maria at the train station.",        blank: "I ___ Maria at the train station.",         full: "I saw Maria at the train station." },
    { id: "sent",   base: "send",    shortBase: "send",  past: "sent",   baseIpa: "/sɛnd/",      ipa: "/sɛnt/",  vowel: "ɛ",  wrong: ["sended", "send", "sant"],clue: "She ___ me a message at nine o'clock.",    blank: "She ___ me a message at nine o'clock.",     full: "She sent me a message at nine o'clock." },
    { id: "sat",    base: "sit",     shortBase: "sit",   past: "sat",    baseIpa: "/sɪt/",       ipa: "/sæt/",   vowel: "æ",  wrong: ["sitted", "sited", "sit"],clue: "We ___ next to the window.",               blank: "We ___ next to the window.",                full: "We sat next to the window." },
    { id: "told",   base: "tell",    shortBase: "tell",  past: "told",   baseIpa: "/tɛl/",       ipa: "/toʊld/", vowel: "oʊ", wrong: ["telled", "tell", "teld"],clue: "Dad ___ us a funny story.",                blank: "Dad ___ us a funny story.",                 full: "Dad told us a funny story." },
    { id: "wrote",  base: "write",   shortBase: "write", past: "wrote",  baseIpa: "/raɪt/",      ipa: "/roʊt/",  vowel: "oʊ", wrong: ["writed", "wroted", "written"], clue: "I ___ three emails before lunch.",   blank: "I ___ three emails before lunch.",          full: "I wrote three emails before lunch." }
  ];

  // Shared 4 vowel-sound groups covering 10 of the 14 past forms (honest textbook accuracy)
  var VOWEL_GROUPS = [
    { key: "ɔ",  label: "/ɔ/",  cue: "saw",  words: ["bought", "saw"] },
    { key: "ɛ",  label: "/ɛ/",  cue: "egg",  words: ["went", "left", "said", "sent"] },
    { key: "æ",  label: "/æ/",  cue: "cat",  words: ["had", "sat"] },
    { key: "oʊ", label: "/oʊ/", cue: "boat", words: ["told", "wrote"] }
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
      if (meta) meta.setAttribute("content", dark ? "#0c111d" : "#f4f6fb");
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

  // Natural TTS audio engine via /api/unit11a/tts (zero robotic speechSynthesis)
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
    var palette = colors || ["#4f46e5", "#7c3aed", "#059669", "#f59e0b", "#0284c7"];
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

  function finish(opts) {
    var payload = {
      gameId: opts.gameId,
      gameName: opts.gameName,
      unit: opts.unit || "AEF Starter · Unit 11B",
      score: opts.score,
      total: opts.total,
      accuracy: opts.accuracy,
      stars: opts.stars,
      bestStreak: opts.bestStreak,
      onAgain: opts.onAgain || opts.onPlayAgain,
      onModes: opts.onModes || opts.onChangeMode,
      backHref: opts.backHref || "../",
      onBack: opts.onBack
    };
    try {
      if (global.LAFinish && global.LAFinish.show) {
        global.LAFinish.show(payload);
        return true;
      }
    } catch (e) {}
    try {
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

  function norm(s) {
    return String(s || "").toLowerCase().trim().replace(/\s+/g, " ");
  }

  global.U11B = {
    VERBS: VERBS,
    VOWEL_GROUPS: VOWEL_GROUPS,
    VOICES: VOICES,
    shuffle: shuffle,
    syncViewport: syncViewport,
    isMuted: isMuted,
    sfx: sfx,
    getVoice: getVoice,
    cycleVoice: cycleVoice,
    bindThemeButton: bindThemeButton,
    bindMuteButton: bindMuteButton,
    speak: speak,
    stopAudio: stopAudio,
    prefetch: prefetch,
    burst: burst,
    finish: finish,
    getBest: getBest,
    setBest: setBest,
    calcStars: calcStars,
    paintEndStars: paintEndStars,
    norm: norm
  };
})(window);
