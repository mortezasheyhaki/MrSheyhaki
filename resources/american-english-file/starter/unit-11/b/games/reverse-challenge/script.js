/**
 * Reverse Challenge · AEF Starter Unit 11B (Past → Base)
 * - Normal (10 random verbs, no timer) & Speed (all 14 verbs, 40s countdown)
 * - Natural audio replay via /api/unit11a/tts
 */
(function () {
  "use strict";

  var GAME_ID = "starter-11b-reverse-challenge";
  var GAME_NAME = "Reverse Challenge (11B)";
  var BEST_KEY = "u11bReverseBest";
  var SPEED_SECONDS = 40;

  var $ = function (id) { return document.getElementById(id); };
  var startScreen = $("startScreen");
  var gameScreen = $("gameScreen");
  var endScreen = $("endScreen");
  var voiceBtn = $("voiceBtn");
  var hudLabel = $("hudLabel");
  var progressText = $("progressText");
  var scoreText = $("scoreText");
  var streakText = $("streakText");
  var progressFill = $("progressFill");
  var stageCard = $("stageCard");
  var verbWord = $("verbWord");
  var verbIpa = $("verbIpa");
  var listenBtn = $("listenBtn");
  var chipsGrid = $("chipsGrid");
  var feedbackBar = $("feedbackBar");
  var nextBtn = $("nextBtn");
  var bestLine = $("bestLine");
  var sparkleLayer = $("sparkleLayer");

  U11B.syncViewport();
  U11B.bindThemeButton($("themeBtn"));
  U11B.bindMuteButton($("muteBtn"));

  voiceBtn.title = "Voice: " + U11B.getVoice();
  voiceBtn.addEventListener("click", function () {
    var v = U11B.cycleVoice();
    voiceBtn.title = "Voice: " + v;
    if (!gameScreen.hidden && current) U11B.speak(current.past + ".", { button: listenBtn });
  });

  var selectedMode = "normal";
  var activeMode = "normal";
  var deck = [];
  var index = 0;
  var score = 0;
  var streak = 0;
  var bestStreak = 0;
  var correctCount = 0;
  var answered = false;
  var current = null;
  var timeLeft = SPEED_SECONDS;
  var timerId = null;

  function show(s) {
    startScreen.hidden = s !== "start";
    gameScreen.hidden = s !== "game";
    endScreen.hidden = s !== "end";
  }

  function paintBest() {
    var b = U11B.getBest(BEST_KEY);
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
      selectedMode = btn.getAttribute("data-mode") || "normal";
    });
  });

  function stopTimer() {
    if (timerId) { clearInterval(timerId); timerId = null; }
  }

  function updateHud() {
    scoreText.textContent = score + " pts";
    streakText.textContent = "×" + streak;
    progressFill.style.width = "100%";
    if (activeMode === "speed") {
      progressText.textContent = Math.max(0, Math.ceil(timeLeft)) + "s";
      progressText.classList.toggle("stat-bad", timeLeft <= 8);
      progressFill.className = "progress-fill is-timer" + (timeLeft <= 8 ? " is-low" : "");
      progressFill.style.transform = "scaleX(" + Math.max(0, Math.min(1, timeLeft / SPEED_SECONDS)) + ")";
    } else {
      progressText.textContent = (index + 1) + " / " + deck.length;
      progressText.classList.remove("stat-bad");
      progressFill.className = "progress-fill";
      progressFill.style.transform = "scaleX(" + (index / deck.length) + ")";
    }
  }

  function distractorsFor(verb) {
    var pool = U11B.VERBS.filter(function (v) { return v.id !== verb.id; });
    return U11B.shuffle(pool).slice(0, 2).map(function (v) { return v.base; });
  }

  function renderItem() {
    current = deck[index];
    answered = false;
    stageCard.className = "stage-card";
    verbWord.textContent = current.past;
    verbIpa.textContent = current.ipa;
    nextBtn.hidden = true;
    feedbackBar.className = "feedback-bar";
    feedbackBar.textContent = "Pick the matching base form.";

    chipsGrid.innerHTML = "";
    var opts = U11B.shuffle([current.base].concat(distractorsFor(current)));
    opts.forEach(function (label) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chip-btn";
      b.textContent = label;
      b.addEventListener("click", function () { pick(label, b); });
      chipsGrid.appendChild(b);
    });

    updateHud();
    U11B.prefetch(current.past + ".");
    if (deck[index + 1]) U11B.prefetch(deck[index + 1].past + ".");
  }

  function pick(label, btn) {
    if (answered) return;
    answered = true;
    var ok = label === current.base;

    chipsGrid.querySelectorAll(".chip-btn").forEach(function (el) {
      el.disabled = true;
      if (el.textContent === current.base) el.classList.add("is-ok");
      else if (el === btn && !ok) el.classList.add("is-bad");
    });

    if (ok) {
      correctCount += 1;
      streak += 1;
      if (streak > bestStreak) bestStreak = streak;
      score += 100 + Math.min(streak - 1, 5) * 15;
      stageCard.classList.add("is-ok");
      U11B.sfx("correct");
      U11B.burst(sparkleLayer, btn);
      feedbackBar.className = "feedback-bar ok";
      feedbackBar.textContent = "Right! " + current.base + " → " + current.past;
    } else {
      streak = 0;
      stageCard.classList.add("is-bad");
      U11B.sfx("wrong");
      feedbackBar.className = "feedback-bar bad";
      feedbackBar.textContent = current.past + " comes from \"" + current.base + "\".";
    }

    updateHud();
    if (activeMode === "speed") {
      setTimeout(function () {
        if (!gameScreen.hidden && answered) nextItem();
      }, 420);
    } else {
      nextBtn.hidden = false;
      nextBtn.textContent = index === deck.length - 1 ? "See score →" : "Next →";
      progressFill.style.transform = "scaleX(" + ((index + 1) / deck.length) + ")";
    }
  }

  function startGame() {
    stopTimer();
    activeMode = selectedMode;
    deck = U11B.shuffle(U11B.VERBS).slice(0, activeMode === "speed" ? U11B.VERBS.length : 10);
    index = 0;
    score = 0;
    streak = 0;
    bestStreak = 0;
    correctCount = 0;
    hudLabel.textContent = activeMode === "speed" ? "Speed · 14 verbs" : "Normal · 10 verbs";
    show("game");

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
    U11B.stopAudio();
    if (index < deck.length - 1) {
      index += 1;
      renderItem();
    } else {
      finishGame();
    }
  }

  function finishGame() {
    stopTimer();
    var acc = deck.length ? Math.round((correctCount / deck.length) * 100) : 0;
    var stars = U11B.calcStars(acc);
    if (activeMode === "speed") {
      score += Math.round(Math.max(0, timeLeft) * 10);
      if (score > U11B.getBest(BEST_KEY)) {
        U11B.setBest(BEST_KEY, score);
        paintBest();
      }
    }
    U11B.sfx("win");
    var handled = U11B.finish({
      gameId: GAME_ID,
      gameName: GAME_NAME,
      score: score,
      total: deck.length * 100,
      accuracy: acc,
      stars: stars,
      bestStreak: bestStreak,
      onPlayAgain: startGame,
      onChangeMode: function () { stopTimer(); U11B.stopAudio(); show("start"); }
    });
    if (!handled) {
      $("endSummary").textContent = "You matched " + correctCount + " of " + deck.length + " verbs back to their base form (" + acc + "%).";
      $("finalScore").textContent = String(score);
      $("finalAccuracy").textContent = acc + "%";
      $("finalStreak").textContent = String(bestStreak);
      U11B.paintEndStars(document.querySelector(".end-stars"), stars);
      show("end");
    }
  }

  listenBtn.addEventListener("click", function () { if (current) U11B.speak(current.past + ".", { button: listenBtn }); });
  nextBtn.addEventListener("click", nextItem);
  $("startBtn").addEventListener("click", startGame);
  $("quitBtn").addEventListener("click", function () { stopTimer(); U11B.stopAudio(); show("start"); });
  $("playAgainBtn").addEventListener("click", startGame);
  $("changeModeBtn").addEventListener("click", function () { show("start"); });
})();
