/**
 * Beat the Clock · AEF Starter Unit 11A
 * Fast regular past typing sprint: 60s Sprint & 12-Verb Race over all 51 verbs.
 */
(function () {
  "use strict";

  var GAME_ID = "starter-11a-beat-the-clock";
  var GAME_NAME = "Beat the Clock";
  var MUTE_KEY = "laFinishMuted";
  var MUSIC_KEY = "btcMusicOn";
  var THEME_KEY = "mrsheyhaki-theme";
  var BEST_SPRINT_KEY = "btcBestSprint";
  var BEST_RACE_KEY = "btcBestRaceMs";

  var VERBS = [
    ["answer", "answered", "just add -ed"],
    ["arrive", "arrived", "ends in -e → add -d"],
    ["ask", "asked", "just add -ed"],
    ["book", "booked", "just add -ed"],
    ["call", "called", "just add -ed"],
    ["carry", "carried", "consonant + y → -ied"],
    ["change", "changed", "ends in -e → add -d"],
    ["check in", "checked in", "add -ed to the first word"],
    ["clean", "cleaned", "just add -ed"],
    ["close", "closed", "ends in -e → add -d"],
    ["cook", "cooked", "just add -ed"],
    ["cry", "cried", "consonant + y → -ied"],
    ["decide", "decided", "ends in -e → add -d"],
    ["finish", "finished", "just add -ed"],
    ["hate", "hated", "ends in -e → add -d"],
    ["help", "helped", "just add -ed"],
    ["invite", "invited", "ends in -e → add -d"],
    ["learn", "learned", "just add -ed"],
    ["like", "liked", "ends in -e → add -d"],
    ["listen", "listened", "just add -ed"],
    ["live", "lived", "ends in -e → add -d"],
    ["look", "looked", "just add -ed"],
    ["love", "loved", "ends in -e → add -d"],
    ["miss", "missed", "just add -ed"],
    ["move", "moved", "ends in -e → add -d"],
    ["need", "needed", "just add -ed"],
    ["offer", "offered", "just add -ed"],
    ["open", "opened", "just add -ed"],
    ["pack", "packed", "just add -ed"],
    ["paint", "painted", "just add -ed"],
    ["park", "parked", "just add -ed"],
    ["pass", "passed", "just add -ed"],
    ["play", "played", "vowel + y → keep y, add -ed"],
    ["rain", "rained", "just add -ed"],
    ["relax", "relaxed", "never double -x"],
    ["rent", "rented", "just add -ed"],
    ["snow", "snowed", "just add -ed"],
    ["start", "started", "just add -ed"],
    ["stay", "stayed", "vowel + y → keep y, add -ed"],
    ["stop", "stopped", "CVC → double p + -ed"],
    ["study", "studied", "consonant + y → -ied"],
    ["talk", "talked", "just add -ed"],
    ["travel", "traveled", "American spelling: one l"],
    ["turn", "turned", "just add -ed"],
    ["use", "used", "ends in -e → add -d"],
    ["wait", "waited", "just add -ed"],
    ["walk", "walked", "just add -ed"],
    ["want", "wanted", "just add -ed"],
    ["wash", "washed", "just add -ed"],
    ["watch", "watched", "just add -ed"],
    ["work", "worked", "just add -ed"]
  ];

  var RACE_TARGET = 12;
  var SPRINT_MS = 60000;

  var $ = function (id) { return document.getElementById(id); };
  var startScreen = $("startScreen"), gameScreen = $("gameScreen"), endScreen = $("endScreen");
  var musicBtn = $("musicBtn"), muteBtn = $("muteBtn"), themeBtn = $("themeBtn"), startBtn = $("startBtn"), playAgainBtn = $("playAgainBtn");
  var bestSprintLabel = $("bestSprintLabel"), bestRaceLabel = $("bestRaceLabel");
  var timerLabel = $("timerLabel"), timerValue = $("timerValue"), solvedValue = $("solvedValue"), streakValue = $("streakValue"), wpmValue = $("wpmValue");
  var progressFill = $("progressFill"), promptStage = $("promptStage"), baseWord = $("baseWord"), promptRule = $("promptRule");
  var answerForm = $("answerForm"), answerInput = $("answerInput"), skipBtn = $("skipBtn"), feedback = $("feedback");

  var mode = "sprint";
  var deck = [], idx = 0, solved = 0, skipped = 0, charsTyped = 0, streak = 0, bestStreak = 0, wrongAttempts = 0;
  var running = false, locked = false, startTs = 0, timerId = 0, mistakes = [];

  // Procedural upbeat arcade music loop (Web Audio API)
  var musicCtx = null, musicTimer = 0, musicStep = 0;
  var BASS_NOTES = [146.83, 146.83, 174.61, 196.0, 220.0, 220.0, 196.0, 174.61];
  var LEAD_NOTES = [587.33, 659.25, 698.46, 587.33, 880.0, 783.99, 698.46, 659.25];

  function isMusicOn() {
    try { return localStorage.getItem(MUSIC_KEY) !== "0"; } catch (e) { return true; }
  }
  function isMuted() {
    try { return localStorage.getItem(MUTE_KEY) === "1"; } catch (e) { return false; }
  }
  function paintAudioBtns() {
    var m = isMuted();
    muteBtn.textContent = m ? "🔇" : "🔊";
    muteBtn.setAttribute("aria-label", m ? "Unmute" : "Mute");
    var mu = isMusicOn() && !m;
    musicBtn.classList.toggle("is-off", !mu);
    musicBtn.title = mu ? "Music on" : "Music off";
  }

  function startMusic() {
    stopMusic();
    if (!isMusicOn() || isMuted()) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!musicCtx) musicCtx = new AC();
      if (musicCtx.state === "suspended") musicCtx.resume().catch(function () {});
      musicStep = 0;
      musicTimer = window.setInterval(function () {
        if (!running || !isMusicOn() || isMuted() || !musicCtx) return;
        var now = musicCtx.currentTime;
        var s = musicStep % 8;
        // Soft punchy bass
        var bOsc = musicCtx.createOscillator();
        var bGain = musicCtx.createGain();
        bOsc.type = "triangle";
        bOsc.frequency.setValueAtTime(BASS_NOTES[s], now);
        bGain.gain.setValueAtTime(0.055, now);
        bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        bOsc.connect(bGain); bGain.connect(musicCtx.destination);
        bOsc.start(now); bOsc.stop(now + 0.18);
        // Subtle upbeat synth pulse
        if (s % 2 === 0 || musicStep % 16 >= 12) {
          var lOsc = musicCtx.createOscillator();
          var lGain = musicCtx.createGain();
          lOsc.type = "sine";
          lOsc.frequency.setValueAtTime(LEAD_NOTES[s], now);
          lGain.gain.setValueAtTime(0.025, now);
          lGain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
          lOsc.connect(lGain); lGain.connect(musicCtx.destination);
          lOsc.start(now); lOsc.stop(now + 0.14);
        }
        musicStep += 1;
      }, 210);
    } catch (e) {}
  }

  function stopMusic() {
    if (musicTimer) { clearInterval(musicTimer); musicTimer = 0; }
  }

  function syncViewport() {
    var h = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    document.documentElement.style.setProperty("--btc-vvh", Math.round(h) + "px");
  }
  syncViewport();
  window.addEventListener("resize", syncViewport);
  if (window.visualViewport) window.visualViewport.addEventListener("resize", syncViewport);

  function shuffle(a) {
    var arr = a.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }
  function norm(s) { return String(s || "").trim().toLowerCase().replace(/\s+/g, " "); }
  function sfx(n) { if (!isMuted()) try { if (window.LASfx && LASfx[n]) LASfx[n](); } catch (e) {} }
  function applyTheme(dark) {
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
    themeBtn.textContent = dark ? "☀️" : "🌙";
    try { localStorage.setItem(THEME_KEY, dark ? "dark" : "light"); } catch (e) {}
  }

  function loadBests() {
    try {
      var bs = Number(localStorage.getItem(BEST_SPRINT_KEY) || 0);
      var br = Number(localStorage.getItem(BEST_RACE_KEY) || 0);
      bestSprintLabel.textContent = bs > 0 ? "Best: " + bs + " verbs" : "Best: —";
      bestRaceLabel.textContent = br > 0 ? "Best: " + (br / 1000).toFixed(1) + "s" : "Best: —";
    } catch (e) {}
  }

  function show(s) {
    startScreen.hidden = s !== "start";
    gameScreen.hidden = s !== "game";
    endScreen.hidden = s !== "end";
  }

  function currentVerb() {
    if (idx >= deck.length) { deck = deck.concat(shuffle(VERBS)); }
    return deck[idx];
  }

  function renderVerb() {
    var v = currentVerb();
    locked = false;
    promptStage.classList.remove("is-ok", "is-bad");
    answerInput.classList.remove("is-ok", "is-bad");
    answerInput.value = "";
    baseWord.textContent = v[0];
    promptRule.textContent = "Type the simple past form";
    answerInput.focus();
  }

  function updateHud(elapsedMs) {
    solvedValue.textContent = mode === "race" ? (solved + "/" + RACE_TARGET) : String(solved);
    streakValue.textContent = "×" + streak;
    var mins = Math.max(elapsedMs / 60000, 1 / 60);
    wpmValue.textContent = String(Math.round((charsTyped / 5) / mins));

    var timerTile = timerValue.parentElement;
    if (mode === "sprint") {
      var rem = Math.max(0, SPRINT_MS - elapsedMs);
      timerLabel.textContent = "Left";
      timerValue.textContent = (rem / 1000).toFixed(1) + "s";
      progressFill.style.width = ((rem / SPRINT_MS) * 100) + "%";
      timerTile.classList.toggle("is-danger", rem <= 10000);
    } else {
      timerLabel.textContent = "Time";
      timerValue.textContent = (elapsedMs / 1000).toFixed(1) + "s";
      progressFill.style.width = ((solved / RACE_TARGET) * 100) + "%";
      timerTile.classList.remove("is-danger");
    }
  }

  function acceptCorrect(v) {
    if (locked || !running) return;
    locked = true;
    solved += 1;
    charsTyped += v[1].length;
    streak += 1;
    if (streak > bestStreak) bestStreak = streak;
    sfx("correct");
    promptStage.classList.add("is-ok");
    answerInput.classList.add("is-ok");
    feedback.textContent = "✓ " + v[0] + " → " + v[1];
    feedback.className = "feedback ok";

    updateHud(Date.now() - startTs);
    if (mode === "race" && solved >= RACE_TARGET) {
      setTimeout(finish, 260);
      return;
    }
    setTimeout(function () {
      if (!running) return;
      idx += 1;
      renderVerb();
    }, 220);
  }

  function handleCheck(e) {
    if (e) e.preventDefault();
    if (!running || locked) return;
    var v = currentVerb();
    var typed = norm(answerInput.value);
    if (!typed) return;
    if (typed === v[1]) {
      acceptCorrect(v);
    } else {
      wrongAttempts += 1;
      streak = 0;
      mistakes.push({ prompt: v[0], answer: v[1], picked: typed });
      sfx("wrong");
      promptStage.classList.remove("is-bad");
      void promptStage.offsetWidth;
      promptStage.classList.add("is-bad");
      answerInput.classList.add("is-bad");
      promptRule.textContent = "Hint: " + v[2];
      feedback.textContent = "Try again — " + v[2];
      feedback.className = "feedback bad";
      updateHud(Date.now() - startTs);
    }
  }

  function handleSkip() {
    if (!running || locked) return;
    var v = currentVerb();
    locked = true;
    skipped += 1;
    streak = 0;
    mistakes.push({ prompt: v[0], answer: v[1], picked: "(skipped)" });
    sfx("wrong");
    promptStage.classList.add("is-bad");
    answerInput.value = v[1];
    promptRule.textContent = v[2];
    feedback.textContent = "Answer: " + v[0] + " → " + v[1];
    feedback.className = "feedback bad";
    updateHud(Date.now() - startTs);
    setTimeout(function () {
      if (!running) return;
      idx += 1;
      renderVerb();
    }, 780);
  }

  function tick() {
    if (!running) return;
    var elapsed = Date.now() - startTs;
    updateHud(elapsed);
    if (mode === "sprint" && elapsed >= SPRINT_MS) {
      finish();
    }
  }

  function finish() {
    if (!running) return;
    running = false;
    stopMusic();
    if (timerId) { clearInterval(timerId); timerId = 0; }
    var elapsedMs = Math.max(1000, Date.now() - startTs);
    var wpm = Math.round((charsTyped / 5) / (elapsedMs / 60000));
    try { if (window.LAFinish && LAFinish.stopTimer) LAFinish.stopTimer(); } catch (e) {}
    sfx("win");

    var isBest = false;
    try {
      if (mode === "sprint") {
        var prevS = Number(localStorage.getItem(BEST_SPRINT_KEY) || 0);
        if (solved > prevS) { localStorage.setItem(BEST_SPRINT_KEY, String(solved)); isBest = true; }
      } else {
        var prevR = Number(localStorage.getItem(BEST_RACE_KEY) || 0);
        if (prevR === 0 || elapsedMs < prevR) { localStorage.setItem(BEST_RACE_KEY, String(elapsedMs)); isBest = true; }
      }
    } catch (e) {}
    loadBests();

    var totalAttempts = solved + skipped + wrongAttempts;
    var accuracy = totalAttempts ? Math.min(100, Math.round((solved / totalAttempts) * 100)) : 0;

    $("endStat1Label").textContent = mode === "sprint" ? "Solved" : "Time";
    $("finalSolved").textContent = mode === "sprint" ? String(solved) : (elapsedMs / 1000).toFixed(1) + "s";
    $("finalStreak").textContent = String(bestStreak);
    $("finalWpm").textContent = String(wpm);
    $("bestBanner").hidden = !isBest;
    $("endTitle").textContent = mode === "sprint" ? (solved >= 18 ? "Blazing fast!" : "Time's up!") : "Race finished!";
    $("endSummary").textContent = mode === "sprint"
      ? "You typed " + solved + " regular past verbs in 60 seconds (" + wpm + " WPM)."
      : "You cleared 12 verbs in " + (elapsedMs / 1000).toFixed(1) + " seconds (" + wpm + " WPM).";

    var stars = mode === "sprint"
      ? (solved >= 18 ? 3 : solved >= 10 ? 2 : solved >= 4 ? 1 : 0)
      : (accuracy >= 90 ? 3 : accuracy >= 70 ? 2 : accuracy >= 40 ? 1 : 0);

    endScreen.querySelectorAll(".end-stars .star").forEach(function (el) {
      var n = Number(el.getAttribute("data-n") || 0);
      el.classList.toggle("is-filled", n <= stars);
      el.textContent = n <= stars ? "★" : "☆";
    });

    if (window.LAFinish && LAFinish.show) {
      show("none");
      LAFinish.show({
        gameId: GAME_ID, gameName: GAME_NAME, category: "Grammar", unit: "AEF Starter · Unit 11A",
        score: solved, total: mode === "race" ? RACE_TARGET : Math.max(solved, 12),
        accuracy: accuracy, timeMs: elapsedMs, mistakes: mistakes,
        onAgain: startGame, backHref: "../", sound: !isMuted()
      });
    } else {
      try { if (window.LAStars) { LAStars.recordPlay(GAME_ID); LAStars.saveFromAccuracy(GAME_ID, accuracy); LAStars.apply(endScreen); } } catch (e) {}
      show("end");
    }
  }

  function startGame() {
    sfx("click");
    deck = shuffle(VERBS);
    idx = 0; solved = 0; skipped = 0; charsTyped = 0; streak = 0; bestStreak = 0; wrongAttempts = 0; mistakes = [];
    running = true;
    startTs = Date.now();
    feedback.textContent = "Matches auto-advance! Press Enter to check or Skip.";
    feedback.className = "feedback";
    try { if (window.LAFinish && LAFinish.startTimer) LAFinish.startTimer(); } catch (e) {}
    show("game");
    renderVerb();
    updateHud(0);
    if (timerId) clearInterval(timerId);
    timerId = window.setInterval(tick, 100);
    startMusic();
  }

  answerInput.addEventListener("input", function () {
    if (!running || locked) return;
    var v = currentVerb();
    if (norm(answerInput.value) === v[1]) {
      acceptCorrect(v);
    } else {
      answerInput.classList.remove("is-bad");
    }
  });
  answerForm.addEventListener("submit", handleCheck);
  skipBtn.addEventListener("click", handleSkip);
  startBtn.addEventListener("click", startGame);
  playAgainBtn.addEventListener("click", startGame);

  document.querySelectorAll(".mode-card").forEach(function (card) {
    card.addEventListener("click", function () {
      sfx("click");
      mode = card.dataset.mode || "sprint";
      document.querySelectorAll(".mode-card").forEach(function (c) {
        c.classList.toggle("is-active", c === card);
        c.setAttribute("aria-checked", c === card ? "true" : "false");
      });
    });
  });

  musicBtn.addEventListener("click", function () {
    try { localStorage.setItem(MUSIC_KEY, isMusicOn() ? "0" : "1"); } catch (e) {}
    paintAudioBtns();
    if (running && isMusicOn() && !isMuted()) startMusic();
    else stopMusic();
  });
  muteBtn.addEventListener("click", function () {
    try { localStorage.setItem(MUTE_KEY, isMuted() ? "0" : "1"); } catch (e) {}
    paintAudioBtns();
    if (isMuted()) stopMusic();
    else if (running && isMusicOn()) startMusic();
  });
  themeBtn.addEventListener("click", function () {
    applyTheme(document.documentElement.getAttribute("data-theme") !== "dark");
  });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stopMusic();
    else if (running && isMusicOn() && !isMuted()) startMusic();
  });
  window.addEventListener("pagehide", stopMusic);

  loadBests();
  applyTheme(document.documentElement.getAttribute("data-theme") === "dark");
  paintAudioBtns();
})();
