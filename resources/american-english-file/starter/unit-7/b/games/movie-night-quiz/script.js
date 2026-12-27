/* Movie Night Quiz — AEF Starter Unit 7B */
(function () {
  "use strict";

  var GAME_ID = "starter-7b-movie-night-quiz";
  var GAME_NAME = "Movie Night Quiz";
  var BEST_KEY = "u7b_mnq_best_speed";
  var SPEED_LIMIT = 60;

  var ITEMS = [
    { kind: "Object pronoun", clue: "He loves Star Wars. He watches ___ every year.", options: ["it", "him", "them", "us"], answer: "it", spoken: "He loves Star Wars. He watches it every year." },
    { kind: "Movie genre", clue: "Fast cars, explosions, and brave heroes.", options: ["action", "romance", "drama", "animation"], answer: "action", spoken: "Fast cars, explosions, and brave heroes." },
    { kind: "Object pronoun", clue: "Emma Stone is great! Do you like ___?", options: ["her", "she", "him", "them"], answer: "her", spoken: "Emma Stone is great! Do you like her?" },
    { kind: "Movie genre", clue: "Spaceships, aliens, and robots in the future.", options: ["sci-fi", "horror", "comedy", "romance"], answer: "sci-fi", spoken: "Spaceships, aliens, and robots in the future." },
    { kind: "Object pronoun", clue: "My brother loves comedies. I go to the cinema with ___.", options: ["him", "he", "her", "it"], answer: "him", spoken: "My brother loves comedies. I go to the cinema with him." },
    { kind: "Movie genre", clue: "Scary ghosts and monsters in a dark house.", options: ["horror", "comedy", "action", "animation"], answer: "horror", spoken: "Scary ghosts and monsters in a dark house." },
    { kind: "Object pronoun", clue: "I hate horror movies! I never watch ___.", options: ["them", "it", "they", "us"], answer: "them", spoken: "I hate horror movies! I never watch them." },
    { kind: "Movie genre", clue: "Funny jokes and silly friends that make you laugh.", options: ["comedy", "drama", "horror", "sci-fi"], answer: "comedy", spoken: "Funny jokes and silly friends that make you laugh." },
    { kind: "Object pronoun", clue: "Can you buy popcorn for my sister and me? Please bring it to ___.", options: ["us", "we", "them", "me"], answer: "us", spoken: "Can you buy popcorn for my sister and me? Please bring it to us." },
    { kind: "Movie genre", clue: "A love story about two people meeting in Paris.", options: ["romance", "action", "horror", "sci-fi"], answer: "romance", spoken: "A love story about two people meeting in Paris." },
    { kind: "Object pronoun", clue: "This animation film is amazing. Kids love ___!", options: ["it", "them", "him", "her"], answer: "it", spoken: "This animation film is amazing. Kids love it!" },
    { kind: "Movie genre", clue: "Colorful cartoon characters drawn by artists.", options: ["animation", "drama", "horror", "romance"], answer: "animation", spoken: "Colorful cartoon characters drawn by artists." },
    { kind: "Object pronoun", clue: "I'm outside the theater. Can you meet ___?", options: ["me", "I", "you", "us"], answer: "me", spoken: "I'm outside the theater. Can you meet me?" },
    { kind: "Movie genre", clue: "An emotional, serious story about real life.", options: ["drama", "comedy", "sci-fi", "animation"], answer: "drama", spoken: "An emotional, serious story about real life." }
  ];

  var $ = function (id) { return document.getElementById(id); };
  var startScreen = $("startScreen");
  var gameScreen = $("gameScreen");
  var endScreen = $("endScreen");
  var stageCard = $("stageCard");
  var kindText = $("kindText");
  var clueText = $("clueText");
  var optionsGrid = $("optionsGrid");
  var feedbackBar = $("feedbackBar");
  var nextBtn = $("nextBtn");
  var listenBtn = $("listenBtn");
  var progressFill = $("progressFill");
  var progressText = $("progressText");
  var scoreText = $("scoreText");
  var streakText = $("streakText");
  var hudLabel = $("hudLabel");
  var bestLine = $("bestLine");
  var sparkleLayer = $("sparkleLayer");

  var selectedMode = "classic";
  var activeMode = "classic";
  var deck = [];
  var currentOpts = [];
  var idx = 0;
  var correctCount = 0;
  var streak = 0;
  var bestStreak = 0;
  var answered = false;
  var mistakes = [];
  var timerId = null;
  var timeLeft = SPEED_LIMIT;

  U7B.syncViewport();
  U7B.bindThemeButton($("themeBtn"));
  U7B.bindMuteButton($("muteBtn"));
  U7B.bindVoiceButton($("voiceBtn"));

  function show(w) {
    startScreen.hidden = w !== "start";
    gameScreen.hidden = w !== "game";
    endScreen.hidden = w !== "end";
  }

  function stopTimer() { if (timerId) { clearInterval(timerId); timerId = null; } }

  function paintBest() {
    var b = U7B.getBest(BEST_KEY);
    if (b > 0) {
      bestLine.innerHTML = "Best 60s Speed: <strong>" + b + " / " + ITEMS.length + "</strong>";
      bestLine.hidden = false;
    } else bestLine.hidden = true;
  }
  paintBest();

  function updateHud() {
    var total = deck.length;
    progressText.textContent = Math.min(idx + 1, total) + " / " + total;
    scoreText.textContent = correctCount + " / " + total;
    streakText.textContent = "×" + streak;
    if (activeMode === "speed") {
      hudLabel.textContent = "Speed · " + timeLeft + "s left";
      progressFill.classList.add("is-timer");
      progressFill.classList.toggle("is-low", timeLeft <= 12);
      progressFill.style.transform = "scaleX(" + Math.max(0, timeLeft / SPEED_LIMIT) + ")";
    } else {
      hudLabel.textContent = "Classic · No timer";
      progressFill.classList.remove("is-timer", "is-low");
      progressFill.style.transform = "scaleX(" + (idx / total) + ")";
    }
  }

  function renderItem() {
    answered = false;
    nextBtn.hidden = true;
    stageCard.classList.remove("is-ok", "is-bad");
    feedbackBar.className = "feedback-bar";
    feedbackBar.textContent = "Pick an answer (or press keys 1–4).";

    var item = deck[idx];
    kindText.textContent = item.kind;
    clueText.textContent = item.clue;
    currentOpts = U7B.shuffle(item.options);

    optionsGrid.innerHTML = "";
    currentOpts.forEach(function (opt, i) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "opt-btn";
      btn.dataset.opt = opt;
      btn.innerHTML = "<span class=\"opt-key\">" + (i + 1) + "</span>" + opt;
      btn.addEventListener("click", function () { pick(opt, btn); });
      optionsGrid.appendChild(btn);
    });

    updateHud();
    U7B.prefetch(item.spoken);
    if (deck[idx + 1]) U7B.prefetch(deck[idx + 1].spoken);
  }

  function pick(choice, btn) {
    if (answered) return;
    answered = true;
    var item = deck[idx];
    var ok = choice === item.answer;

    optionsGrid.querySelectorAll(".opt-btn").forEach(function (b) {
      b.disabled = true;
      if (b.dataset.opt === item.answer) b.classList.add("is-ok");
      else if (b === btn && !ok) b.classList.add("is-bad");
      else b.classList.add("is-dim");
    });

    if (item.clue.indexOf("___") !== -1) {
      clueText.textContent = item.clue.replace("___", item.answer);
    }

    if (ok) {
      correctCount += 1;
      streak += 1;
      if (streak > bestStreak) bestStreak = streak;
      stageCard.classList.add("is-ok");
      feedbackBar.className = "feedback-bar ok";
      feedbackBar.textContent = "✓ Spot on! " + item.answer;
      U7B.sfx("correct");
      U7B.burst(sparkleLayer, btn);
    } else {
      streak = 0;
      mistakes.push({ prompt: item.clue, yours: choice, answer: item.answer });
      stageCard.classList.add("is-bad");
      feedbackBar.className = "feedback-bar bad";
      feedbackBar.textContent = "✕ Answer: " + item.answer;
      U7B.sfx("wrong");
    }

    scoreText.textContent = correctCount + " / " + deck.length;
    streakText.textContent = "×" + streak;
    nextBtn.hidden = false;
    nextBtn.textContent = idx + 1 >= deck.length ? "Finish →" : "Next →";
    if (activeMode !== "speed") progressFill.style.transform = "scaleX(" + ((idx + 1) / deck.length) + ")";
  }

  function advance() {
    U7B.stopAudio();
    if (idx + 1 >= deck.length) finishGame();
    else { idx += 1; renderItem(); }
  }

  function finishGame() {
    stopTimer();
    U7B.stopAudio();
    var acc = Math.round((correctCount / deck.length) * 100);
    var stars = U7B.calcStars(acc);
    if (activeMode === "speed" && correctCount > U7B.getBest(BEST_KEY)) {
      U7B.setBest(BEST_KEY, correctCount);
      paintBest();
    }
    U7B.sfx("win");
    var handled = U7B.finish({
      gameId: GAME_ID,
      gameName: GAME_NAME + (activeMode === "speed" ? " (Speed)" : ""),
      score: correctCount,
      total: deck.length,
      accuracy: acc,
      stars: stars,
      bestStreak: bestStreak,
      mistakes: mistakes,
      onAgain: function () { startGame(activeMode); },
      onModes: function () { stopTimer(); U7B.stopAudio(); show("start"); }
    });
    if (!handled) {
      $("finalScore").textContent = correctCount + " / " + deck.length;
      $("finalAccuracy").textContent = acc + "%";
      $("finalStreak").textContent = String(bestStreak);
      $("endSummary").textContent = "You got " + correctCount + " of " + deck.length + " movie clues right.";
      U7B.paintEndStars(document.querySelector(".end-stars"), stars);
      show("end");
    }
  }

  function startGame(mode) {
    activeMode = mode || selectedMode;
    stopTimer();
    U7B.stopAudio();
    deck = U7B.shuffle(ITEMS);
    idx = 0;
    correctCount = 0;
    streak = 0;
    bestStreak = 0;
    mistakes = [];
    timeLeft = SPEED_LIMIT;
    show("game");
    U7B.startTimer();
    renderItem();
    if (activeMode === "speed") {
      timerId = setInterval(function () {
        timeLeft -= 1;
        updateHud();
        if (timeLeft <= 0) { timeLeft = 0; finishGame(); }
      }, 1000);
    }
  }

  document.querySelectorAll(".mode-card").forEach(function (card) {
    card.addEventListener("click", function () {
      U7B.sfx("click");
      selectedMode = card.dataset.mode || "classic";
      document.querySelectorAll(".mode-card").forEach(function (c) {
        var on = c === card;
        c.classList.toggle("is-active", on);
        c.setAttribute("aria-checked", on ? "true" : "false");
      });
    });
  });

  $("startBtn").addEventListener("click", function () { U7B.sfx("click"); startGame(selectedMode); });
  listenBtn.addEventListener("click", function () {
    var item = deck[idx];
    if (item) U7B.speak(item.spoken, { button: listenBtn });
  });
  nextBtn.addEventListener("click", function () { U7B.sfx("click"); advance(); });
  $("quitBtn").addEventListener("click", function () { stopTimer(); U7B.stopAudio(); show("start"); });
  $("playAgainBtn").addEventListener("click", function () { startGame(activeMode); });
  $("changeModeBtn").addEventListener("click", function () { stopTimer(); U7B.stopAudio(); show("start"); });

  document.addEventListener("keydown", function (e) {
    if (gameScreen.hidden) return;
    if (e.key === "Enter" && !nextBtn.hidden) { e.preventDefault(); advance(); return; }
    var n = Number(e.key);
    if (!answered && n >= 1 && n <= currentOpts.length) {
      var btn = optionsGrid.children[n - 1];
      if (btn) pick(currentOpts[n - 1], btn);
    }
  });
})();
