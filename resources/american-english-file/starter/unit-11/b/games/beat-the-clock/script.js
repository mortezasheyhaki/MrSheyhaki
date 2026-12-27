/**
 * Beat the Clock · AEF Starter Unit 11B (Irregular Past Verbs)
 * - 60s Blitz (bonus +3s every 3 streak) & Chill Mode (all 14 verbs, no timer)
 * - Catches common regular-ending mistakes (buyed, goed, sended, etc.)
 */
(function () {
  "use strict";

  var GAME_ID = "starter-11b-beat-the-clock";
  var GAME_NAME = "Beat the Clock (11B)";
  var BEST_KEY = "u11bClockBest";
  var BLITZ_SECONDS = 60;

  var $ = function (id) { return document.getElementById(id); };
  var startScreen = $("startScreen");
  var gameScreen = $("gameScreen");
  var endScreen = $("endScreen");
  var hudLabel = $("hudLabel");
  var progressText = $("progressText");
  var scoreText = $("scoreText");
  var streakText = $("streakText");
  var progressFill = $("progressFill");
  var stageCard = $("stageCard");
  var stageKicker = $("stageKicker");
  var verbWord = $("verbWord");
  var verbClue = $("verbClue");
  var answerForm = $("answerForm");
  var answerInput = $("answerInput");
  var checkBtn = $("checkBtn");
  var feedbackBar = $("feedbackBar");
  var hintBtn = $("hintBtn");
  var skipBtn = $("skipBtn");
  var bestLine = $("bestLine");
  var sparkleLayer = $("sparkleLayer");

  U11B.syncViewport();
  U11B.bindThemeButton($("themeBtn"));
  U11B.bindMuteButton($("muteBtn"));

  var selectedMode = "rush";
  var activeMode = "rush";
  var queue = [];
  var deck = [];
  var index = 0;
  var current = null;
  var score = 0;
  var streak = 0;
  var bestStreak = 0;
  var correctCount = 0;
  var attempts = 0;
  var timeLeft = BLITZ_SECONDS;
  var timerId = null;
  var locked = false;
  var hinted = false;

  var COMMON_ERRORS = {
    buyed: "bought", buied: "bought",
    goed: "went", wented: "went",
    leaved: "left", leved: "left",
    sayed: "said",
    seed: "saw", sawed: "saw",
    sended: "sent",
    sitted: "sat", sited: "sat",
    telled: "told",
    writed: "wrote", wroted: "wrote",
    haved: "had", hadded: "had",
    getted: "got", goted: "got",
    doed: "did", didded: "did",
    beed: "was / were"
  };

  function show(s) {
    startScreen.hidden = s !== "start";
    gameScreen.hidden = s !== "game";
    endScreen.hidden = s !== "end";
  }

  function paintBest() {
    var b = U11B.getBest(BEST_KEY);
    if (b > 0) {
      bestLine.hidden = false;
      bestLine.innerHTML = "Best Blitz score: <strong>" + b + " pts</strong>";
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
      selectedMode = btn.getAttribute("data-mode") || "rush";
    });
  });

  function stopTimer() {
    if (timerId) { clearInterval(timerId); timerId = null; }
  }

  function nextVerb() {
    if (activeMode === "chill") {
      if (index >= deck.length) return finishGame();
      current = deck[index];
    } else {
      if (!queue.length) queue = U11B.shuffle(U11B.VERBS);
      current = queue.pop();
    }
    locked = false;
    hinted = false;
    stageCard.className = "stage-card";
    answerInput.className = "";
    answerInput.value = "";
    answerInput.disabled = false;
    checkBtn.disabled = false;
    checkBtn.textContent = "Check";
    verbWord.textContent = current.base;
    stageKicker.textContent = "Type the past form";
    verbClue.textContent = current.clue;
    feedbackBar.className = "feedback-bar";
    feedbackBar.textContent = "Press Enter to check.";
    updateHud();
    setTimeout(function () { try { answerInput.focus(); } catch (e) {} }, 40);
  }

  function updateHud() {
    scoreText.textContent = score + " pts";
    streakText.textContent = "×" + streak;
    progressFill.style.width = "100%";
    if (activeMode === "rush") {
      progressText.textContent = Math.max(0, Math.ceil(timeLeft)) + "s";
      progressText.classList.toggle("stat-bad", timeLeft <= 10);
      progressFill.className = "progress-fill is-timer" + (timeLeft <= 10 ? " is-low" : "");
      progressFill.style.transform = "scaleX(" + Math.max(0, Math.min(1, timeLeft / BLITZ_SECONDS)) + ")";
    } else {
      progressText.textContent = (Math.min(index + 1, deck.length)) + " / " + deck.length;
      progressText.classList.remove("stat-bad");
      progressFill.className = "progress-fill";
      progressFill.style.transform = "scaleX(" + (index / deck.length) + ")";
    }
  }

  function startGame() {
    stopTimer();
    activeMode = selectedMode;
    score = 0;
    streak = 0;
    bestStreak = 0;
    correctCount = 0;
    attempts = 0;
    index = 0;
    queue = U11B.shuffle(U11B.VERBS);
    deck = U11B.shuffle(U11B.VERBS);
    hudLabel.textContent = activeMode === "rush" ? "60s Blitz" : "Chill · 14 Verbs";
    show("game");

    if (activeMode === "rush") {
      timeLeft = BLITZ_SECONDS;
      timerId = setInterval(function () {
        timeLeft -= 0.25;
        updateHud();
        if (timeLeft <= 0) {
          stopTimer();
          finishGame();
        }
      }, 250);
    }
    nextVerb();
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (locked) {
      index += 1;
      nextVerb();
      return;
    }
    var typed = U11B.norm(answerInput.value);
    if (!typed) {
      feedbackBar.className = "feedback-bar bad";
      feedbackBar.textContent = "Type the past form first.";
      return;
    }

    attempts += 1;
    var ok = typed === current.past.toLowerCase();

    if (ok) {
      locked = true;
      correctCount += 1;
      streak += 1;
      if (streak > bestStreak) bestStreak = streak;
      var pts = hinted ? 60 : 100 + Math.min(streak - 1, 5) * 15;
      score += pts;
      var bonusMsg = "";
      if (activeMode === "rush" && streak > 0 && streak % 3 === 0) {
        timeLeft = Math.min(BLITZ_SECONDS, timeLeft + 3);
        bonusMsg = " · +3s!";
      }
      stageCard.classList.add("is-ok");
      answerInput.classList.add("is-ok");
      U11B.sfx("correct");
      U11B.burst(sparkleLayer, stageCard);
      verbClue.textContent = current.full + " " + current.ipa;
      feedbackBar.className = "feedback-bar ok";
      feedbackBar.textContent = "Correct! +" + pts + bonusMsg;
      updateHud();
      setTimeout(function () {
        if (!gameScreen.hidden && locked) {
          index += 1;
          nextVerb();
        }
      }, 650);
    } else {
      streak = 0;
      stageCard.classList.remove("is-bad");
      void stageCard.offsetWidth;
      stageCard.classList.add("is-bad");
      answerInput.classList.add("is-bad");
      U11B.sfx("wrong");
      feedbackBar.className = "feedback-bar bad";
      if (COMMON_ERRORS[typed]) {
        feedbackBar.textContent = "Irregular! Not \"" + typed + "\" — try again.";
      } else {
        feedbackBar.textContent = "Not quite — starts with \"" + current.past.charAt(0) + "\".";
      }
      updateHud();
      answerInput.select();
    }
  }

  hintBtn.addEventListener("click", function () {
    if (locked || !current) return;
    hinted = true;
    var p = current.past;
    var mask = p.charAt(0) + p.slice(1).replace(/./g, " _");
    feedbackBar.className = "feedback-bar";
    feedbackBar.textContent = "Hint: " + mask + " (" + p.length + " letters)";
    answerInput.focus();
  });

  skipBtn.addEventListener("click", function () {
    if (!current || locked) return;
    streak = 0;
    attempts += 1;
    locked = true;
    verbClue.textContent = current.base + " → " + current.past + " " + current.ipa;
    feedbackBar.className = "feedback-bar bad";
    feedbackBar.textContent = "Answer: " + current.past;
    answerInput.value = current.past;
    answerInput.disabled = true;
    checkBtn.textContent = "Next →";
    updateHud();
  });

  function finishGame() {
    stopTimer();
    var acc = attempts ? Math.round((correctCount / attempts) * 100) : 0;
    var stars = activeMode === "rush"
      ? (correctCount >= 12 ? 3 : correctCount >= 7 ? 2 : correctCount >= 3 ? 1 : 0)
      : U11B.calcStars(acc);

    if (activeMode === "rush" && score > U11B.getBest(BEST_KEY)) {
      U11B.setBest(BEST_KEY, score);
      paintBest();
    }

    U11B.sfx("win");
    var handled = U11B.finish({
      gameId: GAME_ID,
      gameName: GAME_NAME,
      score: score,
      total: activeMode === "rush" ? 1500 : deck.length * 100,
      accuracy: acc,
      stars: stars,
      bestStreak: bestStreak,
      onPlayAgain: startGame,
      onChangeMode: function () { stopTimer(); show("start"); }
    });

    if (!handled) {
      $("endTitle").textContent = activeMode === "rush" ? "Time's up!" : "All 14 verbs done!";
      $("endSummary").textContent = "You got " + correctCount + " right with " + acc + "% accuracy.";
      $("finalScore").textContent = String(score);
      $("finalCorrect").textContent = String(correctCount);
      $("finalStreak").textContent = String(bestStreak);
      U11B.paintEndStars(document.querySelector(".end-stars"), stars);
      show("end");
    }
  }

  answerForm.addEventListener("submit", handleSubmit);
  $("startBtn").addEventListener("click", startGame);
  $("quitBtn").addEventListener("click", function () { stopTimer(); show("start"); });
  $("playAgainBtn").addEventListener("click", startGame);
  $("changeModeBtn").addEventListener("click", function () { show("start"); });
})();
