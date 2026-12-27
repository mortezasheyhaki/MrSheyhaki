/**
 * Object Pronouns (15 Sentences) · AEF Starter Unit 7B
 * - 8 exact textbook sentences + 7 new A1 sentences = 15 total
 * - All 7 object pronouns shown as chip buttons: me, you, him, her, it, us, them
 * - Practice (no timer) & Speed Round (60s)
 * - Natural voice audio via /api/unit11a/tts (zero robotic speechSynthesis)
 */
(function () {
  "use strict";

  var GAME_ID = "starter-7b-object-pronouns-chips";
  var GAME_NAME = "Object Pronouns (7B)";
  var BEST_KEY = "u7bObjPronounsBest";
  var MUTE_KEY = "laFinishMuted";
  var VOICE_KEY = "lrVoice11";
  var THEME_KEY = "mrsheyhaki-theme";
  var SPEED_SECONDS = 60;
  var VOICES = ["Kore", "Puck"];
  var CHIPS = ["me", "you", "him", "her", "it", "us", "them"];

  var host = location.hostname.toLowerCase();
  var savedApi = "";
  try { savedApi = (localStorage.getItem("laAdminApiBase") || "").replace(/\/+$/, ""); } catch (e) {}
  var API = /^(www\.)?mrsheyhaki\.ir$|\.github\.io$/.test(host) ? (savedApi || "https://mrsheyhaki-multiplayer.onrender.com") : "";

  var ITEMS = [
    // Exact 8 textbook sentences (Unit 7B worksheet)
    { before: "I love cats. Do you like ", after: "?", answer: "them", cue: "cats (plural) → them" },
    { before: "This exercise is difficult. I can't do ", after: ".", answer: "it", cue: "this exercise (1 thing) → it" },
    { before: "I always call my brother but he never calls ", after: ".", answer: "me", cue: "I → me" },
    { before: "Where are the car keys? I can't find ", after: ".", answer: "them", cue: "the car keys (plural) → them" },
    { before: "Paula is a very good friend. I see ", after: " every weekend.", answer: "her", cue: "Paula (woman) → her" },
    { before: "We have a meeting with the manager. He wants to speak to ", after: ".", answer: "us", cue: "we → us" },
    { before: "Jack goes to your school. Do you know ", after: "?", answer: "him", cue: "Jack (man) → him" },
    { before: "You love me, but I don't love ", after: "!", answer: "you", cue: "you → you" },
    // 7 new A1-level sentences
    { before: "My parents live in Madrid. I visit ", after: " every summer.", answer: "them", cue: "my parents (plural) → them" },
    { before: "That's a great song. I listen to ", after: " every morning.", answer: "it", cue: "a great song (1 thing) → it" },
    { before: "Our teacher is very nice. She always helps ", after: ".", answer: "us", cue: "our teacher / we → us" },
    { before: "Sam is at the bus stop. Wait for ", after: "!", answer: "him", cue: "Sam (man) → him" },
    { before: "Can you open the door for ", after: "? My hands are full.", answer: "me", cue: "I → me" },
    { before: "Lisa is my sister. Do you know ", after: "?", answer: "her", cue: "Lisa (woman) → her" },
    { before: "Happy birthday! This gift is for ", after: ".", answer: "you", cue: "you → you" }
  ];

  var $ = function (id) { return document.getElementById(id); };
  var startScreen = $("startScreen");
  var gameScreen = $("gameScreen");
  var endScreen = $("endScreen");
  var voiceBtn = $("voiceBtn");
  var muteBtn = $("muteBtn");
  var themeBtn = $("themeBtn");
  var hudLabel = $("hudLabel");
  var progressText = $("progressText");
  var scoreText = $("scoreText");
  var streakText = $("streakText");
  var progressFill = $("progressFill");
  var stageCard = $("stageCard");
  var stageKicker = $("stageKicker");
  var sentenceText = $("sentenceText");
  var cueLine = $("cueLine");
  var listenBtn = $("listenBtn");
  var hintBtn = $("hintBtn");
  var chipsGrid = $("chipsGrid");
  var feedbackBar = $("feedbackBar");
  var nextBtn = $("nextBtn");
  var bestLine = $("bestLine");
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

  muteBtn.addEventListener("click", function () {
    try { localStorage.setItem(MUTE_KEY, isMuted() ? "0" : "1"); } catch (e) {}
    paintPrefs();
  });
  themeBtn.addEventListener("click", function () {
    var dark = document.documentElement.getAttribute("data-theme") !== "dark";
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
    try { localStorage.setItem(THEME_KEY, dark ? "dark" : "light"); } catch (e) {}
    paintPrefs();
  });
  voiceBtn.addEventListener("click", function () {
    var cur = getVoice();
    var next = VOICES[(VOICES.indexOf(cur) + 1) % VOICES.length];
    try { localStorage.setItem(VOICE_KEY, next); } catch (e) {}
    paintPrefs();
  });

  // Natural TTS audio engine
  var player = new Audio();
  var ttsCache = {};
  var ttsInflight = {};
  var playToken = 0;

  function stopAudio() {
    playToken += 1;
    try { player.pause(); player.currentTime = 0; } catch (e) {}
    listenBtn.classList.remove("is-playing");
  }
  player.addEventListener("ended", function () { listenBtn.classList.remove("is-playing"); });
  player.addEventListener("error", function () { listenBtn.classList.remove("is-playing"); });

  function fetchTts(text) {
    var voice = getVoice();
    var key = voice + "|" + text;
    if (ttsCache[key]) return Promise.resolve(ttsCache[key]);
    if (ttsInflight[key]) return ttsInflight[key];
    var p = fetch(API + "/api/unit11a/tts", {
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
      })
      .finally(function () { delete ttsInflight[key]; });
    ttsInflight[key] = p;
    return p;
  }

  function speakSentence(item) {
    if (!item) return;
    stopAudio();
    var token = ++playToken;
    var text = item.before + (answered ? item.answer : "blank") + item.after;
    listenBtn.classList.add("is-playing");
    fetchTts(text)
      .then(function (src) {
        if (token !== playToken) return;
        player.src = src;
        return player.play();
      })
      .catch(function () {
        if (token !== playToken) return;
        listenBtn.classList.remove("is-playing");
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

  function escapeHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function burst(el) {
    if (!sparkleLayer || !el) return;
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var r = el.getBoundingClientRect();
    var cx = r.left + r.width / 2;
    var cy = r.top + r.height / 2;
    var colors = ["#6d28d9", "#059669", "#0284c7", "#f59e0b", "#a78bfa"];
    for (var i = 0; i < 12; i++) {
      var d = document.createElement("span");
      d.className = "sparkle";
      var ang = (Math.PI * 2 * i) / 12 + Math.random() * 0.25;
      var dist = 34 + Math.random() * 44;
      d.style.left = cx + "px";
      d.style.top = cy + "px";
      d.style.background = colors[i % colors.length];
      d.style.setProperty("--dx", Math.round(Math.cos(ang) * dist) + "px");
      d.style.setProperty("--dy", Math.round(Math.sin(ang) * dist) + "px");
      sparkleLayer.appendChild(d);
      (function (node) { setTimeout(function () { node.remove(); }, 540); })(d);
    }
  }

  var selectedMode = "practice";
  var activeMode = "practice";
  var deck = [];
  var index = 0;
  var score = 0;
  var streak = 0;
  var bestStreak = 0;
  var correctCount = 0;
  var answered = false;
  var hinted = false;
  var current = null;
  var timeLeft = SPEED_SECONDS;
  var timerId = null;

  function show(s) {
    startScreen.hidden = s !== "start";
    gameScreen.hidden = s !== "game";
    endScreen.hidden = s !== "end";
  }

  function paintBest() {
    var b = 0;
    try { b = Number(localStorage.getItem(BEST_KEY) || 0); } catch (e) {}
    if (b > 0) {
      bestLine.hidden = false;
      bestLine.innerHTML = "Best Speed score: <strong>" + b + " pts</strong>";
    } else {
      bestLine.hidden = true;
    }
  }
  paintBest();

  document.querySelectorAll(".mode-card").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll(".mode-card").forEach(function (b) {
        var on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-checked", on ? "true" : "false");
      });
      selectedMode = btn.getAttribute("data-mode") || "practice";
    });
  });

  function stopTimer() {
    if (timerId) { clearInterval(timerId); timerId = null; }
  }

  function buildChips() {
    chipsGrid.innerHTML = "";
    CHIPS.forEach(function (word, idx) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chip-btn";
      b.dataset.pronoun = word;
      b.dataset.key = String(idx + 1);
      b.textContent = word;
      b.addEventListener("click", function () { choose(word, b); });
      chipsGrid.appendChild(b);
    });
  }

  function renderSentence(filledWord) {
    var slot = filledWord
      ? "<span class=\"blank-slot is-filled\">" + escapeHtml(filledWord) + "</span>"
      : "<span class=\"blank-slot\">&nbsp;&nbsp;&nbsp;&nbsp;</span>";
    sentenceText.innerHTML = escapeHtml(current.before) + slot + escapeHtml(current.after);
  }

  function updateHud() {
    scoreText.textContent = score + " pts";
    streakText.textContent = "×" + streak;
    if (activeMode === "speed") {
      progressText.textContent = Math.max(0, Math.ceil(timeLeft)) + "s";
      progressText.classList.toggle("stat-bad", timeLeft <= 10);
      progressFill.className = "progress-fill is-timer" + (timeLeft <= 10 ? " is-low" : "");
      progressFill.style.transform = "scaleX(" + Math.max(0, Math.min(1, timeLeft / SPEED_SECONDS)) + ")";
    } else {
      progressText.textContent = (index + 1) + " / " + deck.length;
      progressText.classList.remove("stat-bad");
      progressFill.className = "progress-fill";
      progressFill.style.transform = "scaleX(" + (index / deck.length) + ")";
    }
  }

  function renderItem() {
    current = deck[index];
    answered = false;
    hinted = false;
    stageCard.className = "stage-card";
    stageKicker.textContent = "Choose the best object pronoun";
    renderSentence("");
    cueLine.hidden = true;
    hintBtn.hidden = false;
    hintBtn.disabled = false;
    nextBtn.hidden = true;
    feedbackBar.className = "feedback-bar";
    feedbackBar.textContent = "Tap a pronoun chip (or keys 1–7).";

    chipsGrid.querySelectorAll(".chip-btn").forEach(function (el) {
      el.className = "chip-btn";
      el.disabled = false;
    });

    updateHud();
    fetchTts(current.before + current.answer + current.after).catch(function () {});
  }

  function choose(word, btn) {
    if (answered || !current) return;
    answered = true;
    var ok = word === current.answer;
    hintBtn.disabled = true;

    chipsGrid.querySelectorAll(".chip-btn").forEach(function (el) {
      el.disabled = true;
      var p = el.dataset.pronoun;
      if (p === current.answer) el.classList.add("is-ok");
      else if (el === btn && !ok) el.classList.add("is-bad");
      else el.classList.add("is-dim");
    });

    renderSentence(current.answer);
    cueLine.hidden = false;
    cueLine.textContent = current.cue;

    if (ok) {
      correctCount += 1;
      streak += 1;
      if (streak > bestStreak) bestStreak = streak;
      score += (hinted ? 70 : 100) + Math.min(streak - 1, 5) * 15;
      stageCard.classList.add("is-ok");
      sfx("correct");
      burst(btn);
      feedbackBar.className = "feedback-bar ok";
      feedbackBar.textContent = "Correct! \"" + current.answer + "\" fits best.";
    } else {
      streak = 0;
      stageCard.classList.add("is-bad");
      sfx("wrong");
      feedbackBar.className = "feedback-bar bad";
      feedbackBar.textContent = "Best choice: \"" + current.answer + "\"";
    }

    updateHud();
    if (activeMode === "practice") {
      progressFill.style.transform = "scaleX(" + ((index + 1) / deck.length) + ")";
      nextBtn.hidden = false;
      nextBtn.textContent = index === deck.length - 1 ? "See score →" : "Next →";
    } else {
      setTimeout(function () {
        if (!gameScreen.hidden && answered) nextItem();
      }, ok ? 550 : 950);
    }
  }

  function startGame() {
    stopTimer();
    stopAudio();
    activeMode = selectedMode;
    deck = shuffle(ITEMS);
    index = 0;
    score = 0;
    streak = 0;
    bestStreak = 0;
    correctCount = 0;
    buildChips();
    hudLabel.textContent = activeMode === "speed" ? "Speed · 15 sentences" : "Practice · 15 sentences";
    show("game");
    try { if (window.LAFinish && LAFinish.startTimer) LAFinish.startTimer(); } catch (e) {}

    if (activeMode === "speed") {
      timeLeft = SPEED_SECONDS;
      timerId = setInterval(function () {
        timeLeft -= 0.25;
        updateHud();
        if (timeLeft <= 0) {
          stopTimer();
          finishGame();
        }
      }, 250);
    }
    renderItem();
  }

  function nextItem() {
    stopAudio();
    if (index < deck.length - 1) {
      index += 1;
      renderItem();
    } else {
      finishGame();
    }
  }

  function finishGame() {
    stopTimer();
    stopAudio();
    var acc = deck.length ? Math.round((correctCount / deck.length) * 100) : 0;
    var stars = acc >= 90 ? 3 : acc >= 70 ? 2 : acc >= 40 ? 1 : 0;
    if (activeMode === "speed") {
      score += Math.round(Math.max(0, timeLeft) * 8);
      var prev = 0;
      try { prev = Number(localStorage.getItem(BEST_KEY) || 0); } catch (e) {}
      if (score > prev) {
        try { localStorage.setItem(BEST_KEY, String(score)); } catch (e) {}
        paintBest();
      }
    }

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
      console.error("[u7b-object-pronouns-chips] LAFinish error:", e);
    }

    if (!handled) {
      try { if (window.LAStars && LAStars.save) LAStars.save(GAME_ID, stars, score); } catch (e) {}
      $("endSummary").textContent = "You got " + correctCount + " of " + deck.length + " sentences right (" + acc + "%).";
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

  hintBtn.addEventListener("click", function () {
    if (answered || !current) return;
    hinted = true;
    cueLine.hidden = false;
    var leftPart = current.cue.split("→")[0].trim();
    cueLine.textContent = "Think about: " + leftPart;
    hintBtn.disabled = true;
  });

  listenBtn.addEventListener("click", function () { speakSentence(current); });
  nextBtn.addEventListener("click", nextItem);
  $("startBtn").addEventListener("click", startGame);
  $("quitBtn").addEventListener("click", function () { stopTimer(); stopAudio(); show("start"); });
  $("playAgainBtn").addEventListener("click", startGame);
  $("changeModeBtn").addEventListener("click", function () { show("start"); });

  window.addEventListener("keydown", function (e) {
    if (gameScreen.hidden) return;
    if (e.key === "Enter" && answered && activeMode === "practice") {
      nextItem();
      return;
    }
    var n = Number(e.key);
    if (!answered && n >= 1 && n <= CHIPS.length) {
      var btn = chipsGrid.children[n - 1];
      if (btn) choose(CHIPS[n - 1], btn);
    }
  });
})();
