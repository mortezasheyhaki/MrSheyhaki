/**
 * Movie Genres · AEF Starter Unit 7B (Upgraded)
 * - Dual light/dark theme, mute toggle, natural TTS audio description
 * - Classic (used chips fade out) & Full Challenge (all 7 stay active)
 */
(function () {
  "use strict";

  var GAME_ID = "starter-7b-movie-genres";
  var GAME_NAME = "Movie Genres (7B)";
  var MUTE_KEY = "laFinishMuted";
  var VOICE_KEY = "lrVoice11";
  var THEME_KEY = "mrsheyhaki-theme";
  var VOICES = ["Kore", "Puck"];

  var host = location.hostname.toLowerCase();
  var savedApi = "";
  try { savedApi = (localStorage.getItem("laAdminApiBase") || "").replace(/\/+$/, ""); } catch (e) {}
  var API = /^(www\.)?mrsheyhaki\.ir$|\.github\.io$/.test(host) ? (savedApi || "https://mrsheyhaki-multiplayer.onrender.com") : "";

  var ITEMS = [
    { text: "Movies about the future, space, robots, or aliens.", genre: "Science fiction movies" },
    { text: "Movies that make you laugh. They are usually funny.", genre: "Comedies" },
    { text: "Movies with cowboys, horses, and life in the old American West.", genre: "Westerns" },
    { text: "Movies with a lot of fighting, danger, and exciting events.", genre: "Action movies" },
    { text: "Movies with cartoons or computer-made characters.", genre: "Animated movies" },
    { text: "Movies about real-life problems, love, and people's feelings. They are often serious.", genre: "Dramas" },
    { text: "Movies that are scary. They sometimes have ghosts or monsters.", genre: "Horror movies" }
  ];

  var GENRES = [
    "Action movies",
    "Animated movies",
    "Comedies",
    "Dramas",
    "Horror movies",
    "Science fiction movies",
    "Westerns"
  ];

  var $ = function (id) { return document.getElementById(id); };
  var startScreen = $("startScreen");
  var gameScreen = $("gameScreen");
  var endScreen = $("endScreen");
  var voiceBtn = $("voiceBtn");
  var muteBtn = $("muteBtn");
  var themeBtn = $("themeBtn");
  var hudLabel = $("hudLabel");
  var counter = $("counter");
  var scoreLive = $("scoreLive");
  var streakText = $("streakText");
  var progressFill = $("progressFill");
  var promptCard = $("promptCard");
  var sentenceEl = $("sentence");
  var listenBtn = $("listenBtn");
  var chipsEl = $("chips");
  var feedback = $("feedback");
  var nextBtn = $("nextBtn");
  var sparkleLayer = $("sparkleLayer");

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
  syncViewport();

  function isMuted() { try { return localStorage.getItem(MUTE_KEY) === "1"; } catch (e) { return false; } }
  function sfx(name) { if (!isMuted()) try { if (window.LASfx && LASfx[name]) LASfx[name](); } catch (e) {} }
  function getVoice() { try { var v = localStorage.getItem(VOICE_KEY); if (v && VOICES.indexOf(v) !== -1) return v; } catch (e) {} return "Kore"; }

  function paintPrefs() {
    var m = isMuted();
    muteBtn.textContent = m ? "🔇" : "🔊";
    muteBtn.classList.toggle("is-off", m);
    var dark = document.documentElement.getAttribute("data-theme") === "dark";
    themeBtn.textContent = dark ? "☀️" : "🌙";
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#0b1020" : "#f5f3ff");
    voiceBtn.title = "Voice: " + getVoice();
  }
  paintPrefs();

  muteBtn.addEventListener("click", function () { try { localStorage.setItem(MUTE_KEY, isMuted() ? "0" : "1"); } catch (e) {} paintPrefs(); });
  themeBtn.addEventListener("click", function () {
    var dark = document.documentElement.getAttribute("data-theme") !== "dark";
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
    try { localStorage.setItem(THEME_KEY, dark ? "dark" : "light"); } catch (e) {}
    paintPrefs();
  });
  voiceBtn.addEventListener("click", function () {
    var next = VOICES[(VOICES.indexOf(getVoice()) + 1) % VOICES.length];
    try { localStorage.setItem(VOICE_KEY, next); } catch (e) {}
    paintPrefs();
  });

  var player = new Audio();
  var ttsCache = {};
  var playToken = 0;
  function stopAudio() {
    playToken += 1;
    try { player.pause(); player.currentTime = 0; } catch (e) {}
    listenBtn.classList.remove("is-playing");
  }
  player.addEventListener("ended", function () { listenBtn.classList.remove("is-playing"); });
  player.addEventListener("error", function () { listenBtn.classList.remove("is-playing"); });

  function speakText(text) {
    stopAudio();
    var token = ++playToken;
    var voice = getVoice();
    var key = voice + "|" + text;
    listenBtn.classList.add("is-playing");
    var p = ttsCache[key]
      ? Promise.resolve(ttsCache[key])
      : fetch(API + "/api/unit11a/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: text, voice: voice })
        })
          .then(function (r) { return r.json(); })
          .then(function (d) {
            if (d && d.ok && d.audio) {
              var src = "data:" + (d.mime || "audio/wav") + ";base64," + d.audio;
              ttsCache[key] = src;
              return src;
            }
            throw new Error("Voice unavailable");
          });
    p.then(function (src) {
      if (token !== playToken) return;
      player.src = src;
      return player.play();
    }).catch(function () {
      if (token === playToken) listenBtn.classList.remove("is-playing");
    });
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function burst(el) {
    if (!sparkleLayer || !el) return;
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var r = el.getBoundingClientRect();
    var cx = r.left + r.width / 2;
    var cy = r.top + r.height / 2;
    var colors = ["#9333ea", "#db2777", "#059669", "#f59e0b", "#0284c7"];
    for (var i = 0; i < 12; i++) {
      var d = document.createElement("span");
      d.className = "sparkle";
      var ang = (Math.PI * 2 * i) / 12 + Math.random() * 0.25;
      var dist = 34 + Math.random() * 42;
      d.style.left = cx + "px";
      d.style.top = cy + "px";
      d.style.background = colors[i % colors.length];
      d.style.setProperty("--dx", Math.round(Math.cos(ang) * dist) + "px");
      d.style.setProperty("--dy", Math.round(Math.sin(ang) * dist) + "px");
      sparkleLayer.appendChild(d);
      (function (node) { setTimeout(function () { node.remove(); }, 540); })(d);
    }
  }

  var selectedMode = "classic";
  var activeMode = "classic";
  var deck = [];
  var usedGenres = {};
  var index = 0;
  var score = 0;
  var correctCount = 0;
  var streak = 0;
  var bestStreak = 0;
  var answered = false;

  function show(s) {
    startScreen.hidden = s !== "start";
    gameScreen.hidden = s !== "game";
    endScreen.hidden = s !== "end";
  }

  document.querySelectorAll(".mode-card").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll(".mode-card").forEach(function (b) {
        var on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-checked", on ? "true" : "false");
      });
      selectedMode = btn.getAttribute("data-mode") || "classic";
    });
  });

  function buildChips() {
    chipsEl.innerHTML = "";
    GENRES.forEach(function (g, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "mg-chip";
      b.dataset.genre = g;
      b.textContent = g;
      b.addEventListener("click", function () { onPick(b, g); });
      chipsEl.appendChild(b);
      b.dataset.key = String(i + 1);
    });
  }

  function updateHUD() {
    counter.textContent = (index + 1) + " / " + deck.length;
    scoreLive.textContent = score + " pts";
    streakText.textContent = "×" + streak;
    progressFill.style.transform = "scaleX(" + (index / deck.length) + ")";
  }

  function showPrompt() {
    answered = false;
    var item = deck[index];
    promptCard.className = "stage-card";
    sentenceEl.textContent = item.text;
    nextBtn.hidden = true;
    feedback.className = "feedback-bar";
    feedback.textContent = "Tap the matching genre.";

    chipsEl.querySelectorAll(".mg-chip").forEach(function (b) {
      var isUsed = activeMode === "classic" && usedGenres[b.dataset.genre];
      b.className = "mg-chip" + (isUsed ? " used" : "");
      b.disabled = isUsed;
    });
    updateHUD();
  }

  function onPick(btn, genre) {
    if (answered) return;
    answered = true;
    var item = deck[index];
    var ok = genre === item.genre;

    if (activeMode === "classic") usedGenres[item.genre] = true;

    chipsEl.querySelectorAll(".mg-chip").forEach(function (b) {
      b.disabled = true;
      if (b.dataset.genre === item.genre) b.classList.add("is-ok");
      else if (b === btn && !ok) b.classList.add("is-bad");
    });

    if (ok) {
      correctCount += 1;
      streak += 1;
      if (streak > bestStreak) bestStreak = streak;
      score += 100 + Math.min(streak - 1, 5) * 15;
      promptCard.classList.add("is-ok");
      sfx("correct");
      burst(btn);
      feedback.className = "feedback-bar ok";
      feedback.textContent = "Correct — " + item.genre;
    } else {
      streak = 0;
      promptCard.classList.add("is-bad");
      sfx("wrong");
      feedback.className = "feedback-bar bad";
      feedback.textContent = "It was \"" + item.genre + "\"";
    }

    updateHUD();
    progressFill.style.transform = "scaleX(" + ((index + 1) / deck.length) + ")";
    nextBtn.hidden = false;
    nextBtn.textContent = index === deck.length - 1 ? "See score →" : "Next →";
  }

  function nextItem() {
    stopAudio();
    if (index < deck.length - 1) {
      index += 1;
      showPrompt();
    } else {
      finish();
    }
  }

  function startGame() {
    stopAudio();
    activeMode = selectedMode;
    deck = shuffle(ITEMS);
    usedGenres = {};
    index = 0;
    score = 0;
    correctCount = 0;
    streak = 0;
    bestStreak = 0;
    hudLabel.textContent = (activeMode === "challenge" ? "Full Challenge" : "Classic") + " · 7 genres";
    buildChips();
    show("game");
    try { if (window.LAFinish && LAFinish.startTimer) LAFinish.startTimer(); } catch (e) {}
    showPrompt();
  }

  function finish() {
    stopAudio();
    var acc = Math.round((correctCount / deck.length) * 100);
    var stars = acc >= 90 ? 3 : acc >= 70 ? 2 : acc >= 40 ? 1 : 0;
    var timeMs = 0;
    try { if (window.LAFinish && LAFinish.stopTimer) timeMs = LAFinish.stopTimer() || 0; } catch (e) {}
    sfx("win");
    var handled = false;
    try {
      if (window.LAFinish && LAFinish.show) {
        LAFinish.show({
          gameId: GAME_ID,
          gameName: GAME_NAME,
          unit: "AEF Starter · Unit 7B",
          score: score,
          total: deck.length * 100,
          accuracy: acc,
          stars: stars,
          bestStreak: bestStreak,
          timeMs: timeMs,
          sound: !isMuted(),
          onAgain: startGame,
          onModes: function () { show("start"); },
          backHref: "../"
        });
        handled = true;
      }
    } catch (e) {
      console.error("[u7b-movie-genres] LAFinish error:", e);
    }

    if (!handled) {
      try { if (window.LAStars && LAStars.save) LAStars.save(GAME_ID, stars, score); } catch (e) {}
      $("endSummary").textContent = "You matched " + correctCount + " of " + deck.length + " movie genres (" + acc + "%).";
      $("finalScore").textContent = String(score);
      $("finalAccuracy").textContent = acc + "%";
      $("finalStreak").textContent = String(bestStreak);
      document.querySelectorAll(".end-stars .star").forEach(function (el, i) {
        el.textContent = i < stars ? "★" : "☆";
        el.classList.toggle("is-filled", i < stars);
      });
      show("end");
    }
  }

  listenBtn.addEventListener("click", function () { if (deck[index]) speakText(deck[index].text); });
  nextBtn.addEventListener("click", nextItem);
  $("startBtn").addEventListener("click", startGame);
  $("quitBtn").addEventListener("click", function () { stopAudio(); show("start"); });
  $("playAgainBtn").addEventListener("click", startGame);
  $("changeModeBtn").addEventListener("click", function () { show("start"); });

  window.addEventListener("keydown", function (e) {
    if (gameScreen.hidden) return;
    if (e.key === "Enter" && answered) return nextItem();
    var n = Number(e.key);
    if (!answered && n >= 1 && n <= GENRES.length) {
      var b = chipsEl.children[n - 1];
      if (b && !b.disabled) onPick(b, b.dataset.genre);
    }
  });
})();
