/* Pronoun Sorter (Subject vs Object) — AEF Starter Unit 7B */
(function () {
  "use strict";

  var GAME_ID = "starter-7b-pronoun-sorter";
  var GAME_NAME = "Pronoun Sorter";
  var BEST_KEY = "u7b_sorter_best_rush";
  var RUSH_LIMIT = 45;

  // All 14 cards clearly disambiguate "you" and "it" with context mini-sentences
  var ITEMS = [
    { word: "I",    bucket: "sub", clue: "<mark>I</mark> love comedies." },
    { word: "me",   bucket: "obj", clue: "Please call <mark>me</mark>." },
    { word: "he",   bucket: "sub", clue: "<mark>He</mark> likes horror." },
    { word: "him",  bucket: "obj", clue: "Do you know <mark>him</mark>?" },
    { word: "she",  bucket: "sub", clue: "<mark>She</mark> watches drama." },
    { word: "her",  bucket: "obj", clue: "I see <mark>her</mark> every day." },
    { word: "we",   bucket: "sub", clue: "<mark>We</mark> have tickets." },
    { word: "us",   bucket: "obj", clue: "Wait for <mark>us</mark>!" },
    { word: "they", bucket: "sub", clue: "<mark>They</mark> are good actors." },
    { word: "them", bucket: "obj", clue: "I never watch <mark>them</mark>." },
    { word: "you",  bucket: "sub", clue: "<mark>You</mark> know my brother." },
    { word: "you",  bucket: "obj", clue: "Everyone likes <mark>you</mark>." },
    { word: "it",   bucket: "sub", clue: "<mark>It</mark> is a great film." },
    { word: "it",   bucket: "obj", clue: "I can't find <mark>it</mark>." }
  ];

  var $ = function (id) { return document.getElementById(id); };
  var startScreen = $("startScreen");
  var gameScreen = $("gameScreen");
  var endScreen = $("endScreen");
  var sortCard = $("sortCard");
  var sortWord = $("sortWord");
  var sortClue = $("sortClue");
  var subBtn = $("subBtn");
  var objBtn = $("objBtn");
  var feedbackBar = $("feedbackBar");
  var hudLabel = $("hudLabel");
  var progressText = $("progressText");
  var scoreText = $("scoreText");
  var streakText = $("streakText");
  var progressFill = $("progressFill");
  var bestLine = $("bestLine");
  var sparkleLayer = $("sparkleLayer");

  var selectedMode = "calm";
  var activeMode = "calm";
  var deck = [];
  var idx = 0;
  var correctCount = 0;
  var answeredCount = 0;
  var streak = 0;
  var bestStreak = 0;
  var locked = false;
  var timerId = null;
  var advanceTimer = null;
  var timeLeft = RUSH_LIMIT;
  var mistakes = [];

  U7B.syncViewport();
  U7B.bindThemeButton($("themeBtn"));
  U7B.bindMuteButton($("muteBtn"));
  U7B.bindVoiceButton($("voiceBtn"));

  function show(w) {
    startScreen.hidden = w !== "start";
    gameScreen.hidden = w !== "game";
    endScreen.hidden = w !== "end";
  }

  function clearTimers() {
    if (timerId) { clearInterval(timerId); timerId = null; }
    if (advanceTimer) { clearTimeout(advanceTimer); advanceTimer = null; }
  }

  function paintBest() {
    var b = U7B.getBest(BEST_KEY);
    if (b > 0) {
      bestLine.innerHTML = "Best 45s Rush: <strong>" + b + " right</strong>";
      bestLine.hidden = false;
    } else bestLine.hidden = true;
  }
  paintBest();

  function updateHud() {
    if (activeMode === "arcade") {
      hudLabel.textContent = "Rush · " + timeLeft + "s left";
      progressText.textContent = answeredCount + " done";
      scoreText.textContent = correctCount + " right";
      progressFill.classList.add("is-timer");
      progressFill.classList.toggle("is-low", timeLeft <= 10);
      progressFill.style.transform = "scaleX(" + Math.max(0, timeLeft / RUSH_LIMIT) + ")";
    } else {
      hudLabel.textContent = "Calm Sort · No timer";
      progressText.textContent = Math.min(idx + 1, deck.length) + " / " + deck.length;
      scoreText.textContent = correctCount + " / " + deck.length;
      progressFill.classList.remove("is-timer", "is-low");
      progressFill.style.transform = "scaleX(" + (idx / deck.length) + ")";
    }
    streakText.textContent = "×" + streak;
  }

  function renderCard() {
    locked = false;
    sortCard.style.transform = "";
    sortCard.classList.remove("is-ok", "is-bad");
    var item = deck[idx];
    sortWord.textContent = item.word;
    sortClue.innerHTML = item.clue;
    updateHud();
  }

  function choose(bucket) {
    if (locked || gameScreen.hidden) return;
    locked = true;
    var item = deck[idx];
    var ok = bucket === item.bucket;
    answeredCount += 1;

    sortCard.style.transform = bucket === "sub" ? "translateX(-28px) rotate(-4deg)" : "translateX(28px) rotate(4deg)";

    if (ok) {
      correctCount += 1;
      streak += 1;
      if (streak > bestStreak) bestStreak = streak;
      sortCard.classList.add("is-ok");
      feedbackBar.className = "feedback-bar ok";
      feedbackBar.textContent = "✓ " + item.word + " = " + (item.bucket === "sub" ? "Subject (before verb)" : "Object (after verb)");
      U7B.sfx("correct");
      U7B.burst(sparkleLayer, bucket === "sub" ? subBtn : objBtn);
    } else {
      streak = 0;
      mistakes.push({
        prompt: item.word + " — " + item.clue.replace(/<[^>]+>/g, ""),
        yours: bucket === "sub" ? "Subject" : "Object",
        answer: item.bucket === "sub" ? "Subject" : "Object"
      });
      sortCard.classList.add("is-bad");
      feedbackBar.className = "feedback-bar bad";
      feedbackBar.textContent = "✕ \"" + item.word + "\" here is " + (item.bucket === "sub" ? "Subject" : "Object") + "!";
      U7B.sfx("wrong");
    }

    updateHud();
    if (activeMode === "calm") {
      progressFill.style.transform = "scaleX(" + ((idx + 1) / deck.length) + ")";
    }

    advanceTimer = setTimeout(function () {
      advanceTimer = null;
      if (activeMode === "calm") {
        if (idx + 1 >= deck.length) { finishGame(); return; }
        idx += 1;
        renderCard();
      } else {
        idx += 1;
        if (idx >= deck.length) {
          deck = U7B.shuffle(ITEMS);
          idx = 0;
        }
        renderCard();
      }
    }, 360);
  }

  function finishGame() {
    clearTimers();
    var total = activeMode === "arcade" ? Math.max(answeredCount, 1) : deck.length;
    var acc = Math.round((correctCount / total) * 100);
    var stars = U7B.calcStars(acc);
    if (activeMode === "arcade" && correctCount > U7B.getBest(BEST_KEY)) {
      U7B.setBest(BEST_KEY, correctCount);
      paintBest();
    }
    U7B.sfx("win");
    var handled = U7B.finish({
      gameId: GAME_ID,
      gameName: GAME_NAME + (activeMode === "arcade" ? " (45s Rush)" : ""),
      score: correctCount,
      total: activeMode === "arcade" ? answeredCount : deck.length,
      accuracy: acc,
      stars: stars,
      bestStreak: bestStreak,
      mistakes: mistakes,
      onAgain: function () { startGame(activeMode); },
      onModes: function () { clearTimers(); show("start"); }
    });
    if (!handled) {
      $("finalScore").textContent = String(correctCount);
      $("finalAccuracy").textContent = acc + "%";
      $("finalStreak").textContent = String(bestStreak);
      $("endSummary").textContent = "You sorted " + correctCount + " of " + total + " pronoun cards correctly.";
      U7B.paintEndStars(document.querySelector(".end-stars"), stars);
      show("end");
    }
  }

  function startGame(mode) {
    activeMode = mode || selectedMode;
    clearTimers();
    deck = U7B.shuffle(ITEMS);
    idx = 0;
    correctCount = 0;
    answeredCount = 0;
    streak = 0;
    bestStreak = 0;
    mistakes = [];
    timeLeft = RUSH_LIMIT;
    feedbackBar.className = "feedback-bar";
    feedbackBar.textContent = "Swipe the card or use ← / → arrow keys.";
    show("game");
    U7B.startTimer();
    renderCard();

    if (activeMode === "arcade") {
      timerId = setInterval(function () {
        timeLeft -= 1;
        updateHud();
        if (timeLeft <= 0) { timeLeft = 0; finishGame(); }
      }, 1000);
    }
  }

  // Pointer swipe support
  var dragStartX = null;
  sortCard.addEventListener("pointerdown", function (e) {
    if (locked) return;
    dragStartX = e.clientX;
    sortCard.setPointerCapture(e.pointerId);
  });
  sortCard.addEventListener("pointermove", function (e) {
    if (dragStartX === null || locked) return;
    var dx = e.clientX - dragStartX;
    sortCard.style.transform = "translateX(" + dx + "px) rotate(" + (dx * 0.04) + "deg)";
  });
  sortCard.addEventListener("pointerup", function (e) {
    if (dragStartX === null) return;
    var dx = e.clientX - dragStartX;
    dragStartX = null;
    if (dx <= -60) choose("sub");
    else if (dx >= 60) choose("obj");
    else sortCard.style.transform = "";
  });
  sortCard.addEventListener("pointercancel", function () {
    dragStartX = null;
    sortCard.style.transform = "";
  });

  document.querySelectorAll(".mode-card").forEach(function (card) {
    card.addEventListener("click", function () {
      U7B.sfx("click");
      selectedMode = card.dataset.mode || "calm";
      document.querySelectorAll(".mode-card").forEach(function (c) {
        var on = c === card;
        c.classList.toggle("is-active", on);
        c.setAttribute("aria-checked", on ? "true" : "false");
      });
    });
  });

  $("startBtn").addEventListener("click", function () { U7B.sfx("click"); startGame(selectedMode); });
  subBtn.addEventListener("click", function () { choose("sub"); });
  objBtn.addEventListener("click", function () { choose("obj"); });
  $("quitBtn").addEventListener("click", function () { clearTimers(); show("start"); });
  $("playAgainBtn").addEventListener("click", function () { startGame(activeMode); });
  $("changeModeBtn").addEventListener("click", function () { clearTimers(); show("start"); });

  document.addEventListener("keydown", function (e) {
    if (gameScreen.hidden || locked) return;
    if (e.key === "ArrowLeft") { e.preventDefault(); choose("sub"); }
    else if (e.key === "ArrowRight") { e.preventDefault(); choose("obj"); }
  });
})();
