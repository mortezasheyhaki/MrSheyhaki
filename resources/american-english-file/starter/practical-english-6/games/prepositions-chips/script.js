/* Prepositions Chips — Practical English 6 */
(function () {
  "use strict";

  var GAME_ID = "starter-pe6-prepositions-chips";
  var GAME_NAME = "Prepositions Chips";
  var BEST_KEY = "pe6_preps_best_speed";
  var SPEED_LIMIT = 60;

  var ITEMS = [
    { place: "hospital",    before: "The hospital is ", after: " the museum and the parking lot.", answer: "between" },
    { place: "park",        before: "The park is ", after: " the hotel and the movie theater.", answer: "between" },
    { place: "restaurant",  before: "The restaurant is ", after: " the bank.", answer: "next to" },
    { place: "pharmacy",    before: "The pharmacy is ", after: " the hospital.", answer: "across from" },
    { place: "supermarket", before: "The supermarket is ", after: " the movie theater.", answer: "across from" },
    { place: "post-office", before: "The post office is ", after: " the train station.", answer: "next to" },
    { place: "museum",      before: "The museum is ", after: " the gas station.", answer: "across from" },
    { place: "bank",        before: "The bank is ", after: " of First Street.", answer: "on the corner" },
    { place: "train",       before: "The train station is ", after: ".", answer: "on the right" },
    { place: "bookstore",   before: "The bookstore is ", after: ".", answer: "on the left" },
    { place: "hotel",       before: "The hotel is ", after: " the park.", answer: "across from" },
    { place: "school",      before: "The school is ", after: " the pharmacy.", answer: "next to" }
  ];

  var $ = function (id) { return document.getElementById(id); };
  var startScreen = $("startScreen");
  var gameScreen = $("gameScreen");
  var endScreen = $("endScreen");
  var hlBox = $("hlBox");
  var qText = $("qText");
  var listenBtn = $("listenBtn");
  var prepChips = $("prepChips");
  var feedbackBar = $("feedbackBar");
  var nextBtn = $("nextBtn");
  var hudLabel = $("hudLabel");
  var progressText = $("progressText");
  var scoreText = $("scoreText");
  var progressFill = $("progressFill");
  var bestLine = $("bestLine");
  var sparkleLayer = $("sparkleLayer");

  var selectedMode = "practice";
  var activeMode = "practice";
  var deck = [];
  var idx = 0;
  var correctCount = 0;
  var streak = 0;
  var bestStreak = 0;
  var answered = false;
  var mistakes = [];
  var timerId = null;
  var timeLeft = SPEED_LIMIT;

  PE6.syncViewport();
  PE6.bindThemeButton($("themeBtn"));
  PE6.bindMuteButton($("muteBtn"));
  PE6.bindVoiceButton($("voiceBtn"));

  function show(w) {
    startScreen.hidden = w !== "start";
    gameScreen.hidden = w !== "game";
    endScreen.hidden = w !== "end";
  }
  function stopTimer() { if (timerId) { clearInterval(timerId); timerId = null; } }
  function paintBest() {
    var b = PE6.getBest(BEST_KEY);
    if (b > 0) {
      bestLine.innerHTML = "Best 60s Speed: <strong>" + b + " / " + ITEMS.length + "</strong>";
      bestLine.hidden = false;
    } else bestLine.hidden = true;
  }
  paintBest();

  function fullSentence(item) { return item.before + item.answer + item.after; }

  function renderChips() {
    prepChips.innerHTML = "";
    PE6.PREPS.forEach(function (p, i) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pchip";
      btn.dataset.prep = p;
      btn.innerHTML = "<span class=\"ckey\">" + (i + 1) + "</span>" + p;
      btn.addEventListener("click", function () { pick(p, btn); });
      prepChips.appendChild(btn);
    });
  }

  function updateHud() {
    progressText.textContent = Math.min(idx + 1, deck.length) + " / " + deck.length;
    scoreText.textContent = correctCount + " / " + deck.length;
    if (activeMode === "speed") {
      hudLabel.textContent = "Speed · " + timeLeft + "s left";
      progressFill.classList.add("is-timer");
      progressFill.classList.toggle("is-low", timeLeft <= 12);
      progressFill.style.transform = "scaleX(" + Math.max(0, timeLeft / SPEED_LIMIT) + ")";
    } else {
      hudLabel.textContent = "Practice · No timer";
      progressFill.classList.remove("is-timer", "is-low");
      progressFill.style.transform = "scaleX(" + (idx / deck.length) + ")";
    }
  }

  function renderItem() {
    answered = false;
    nextBtn.hidden = true;
    feedbackBar.className = "feedback-bar";
    feedbackBar.textContent = "Tap the best preposition chip (keys 1–6).";

    var item = deck[idx];
    var place = PE6.PLACES.find(function (p) { return p.id === item.place; });
    if (place) {
      hlBox.style.left = place.box.left + "%";
      hlBox.style.top = place.box.top + "%";
      hlBox.style.width = place.box.width + "%";
      hlBox.style.height = place.box.height + "%";
    }
    qText.innerHTML = item.before + "<span class=\"blank\" id=\"blankEl\">___</span>" + item.after;

    prepChips.querySelectorAll(".pchip").forEach(function (b) {
      b.disabled = false;
      b.classList.remove("is-ok", "is-bad", "is-dim");
    });

    updateHud();
    PE6.prefetch(fullSentence(item));
  }

  function pick(choice, btn) {
    if (answered) return;
    answered = true;
    var item = deck[idx];
    var ok = choice === item.answer;

    prepChips.querySelectorAll(".pchip").forEach(function (b) {
      b.disabled = true;
      if (b.dataset.prep === item.answer) b.classList.add("is-ok");
      else if (b === btn && !ok) b.classList.add("is-bad");
      else b.classList.add("is-dim");
    });

    var blankEl = $("blankEl");
    if (blankEl) { blankEl.textContent = item.answer; blankEl.classList.add("is-ok"); }

    if (ok) {
      correctCount += 1;
      streak += 1;
      if (streak > bestStreak) bestStreak = streak;
      feedbackBar.className = "feedback-bar ok";
      feedbackBar.textContent = "✓ " + fullSentence(item);
      PE6.sfx("correct");
      PE6.burst(sparkleLayer, btn);
    } else {
      streak = 0;
      mistakes.push({ prompt: item.before + "___" + item.after, yours: choice, answer: item.answer });
      feedbackBar.className = "feedback-bar bad";
      feedbackBar.textContent = "✕ Answer: " + item.answer;
      PE6.sfx("wrong");
    }

    scoreText.textContent = correctCount + " / " + deck.length;
    if (activeMode !== "speed") progressFill.style.transform = "scaleX(" + ((idx + 1) / deck.length) + ")";
    nextBtn.hidden = false;
    nextBtn.textContent = idx + 1 >= deck.length ? "Finish →" : "Next →";
  }

  function advance() {
    PE6.stopAudio();
    if (idx + 1 >= deck.length) finishGame();
    else { idx += 1; renderItem(); }
  }

  function finishGame() {
    stopTimer();
    PE6.stopAudio();
    var acc = Math.round((correctCount / deck.length) * 100);
    var stars = PE6.calcStars(acc);
    if (activeMode === "speed" && correctCount > PE6.getBest(BEST_KEY)) {
      PE6.setBest(BEST_KEY, correctCount);
      paintBest();
    }
    PE6.sfx("win");
    var handled = PE6.finish({
      gameId: GAME_ID,
      gameName: GAME_NAME + (activeMode === "speed" ? " (Speed)" : ""),
      score: correctCount,
      total: deck.length,
      accuracy: acc,
      stars: stars,
      bestStreak: bestStreak,
      mistakes: mistakes,
      onAgain: function () { startGame(activeMode); },
      onModes: function () { stopTimer(); PE6.stopAudio(); show("start"); }
    });
    if (!handled) {
      $("finalScore").textContent = correctCount + " / " + deck.length;
      $("finalAccuracy").textContent = acc + "%";
      $("finalStreak").textContent = String(bestStreak);
      $("endSummary").textContent = "You got " + correctCount + " of " + deck.length + " prepositions right.";
      PE6.paintEndStars(document.querySelector(".end-stars"), stars);
      show("end");
    }
  }

  function startGame(mode) {
    activeMode = mode || selectedMode;
    stopTimer();
    PE6.stopAudio();
    deck = PE6.shuffle(ITEMS);
    idx = 0;
    correctCount = 0;
    streak = 0;
    bestStreak = 0;
    mistakes = [];
    timeLeft = SPEED_LIMIT;
    renderChips();
    show("game");
    PE6.startTimer();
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
      PE6.sfx("click");
      selectedMode = card.dataset.mode || "practice";
      document.querySelectorAll(".mode-card").forEach(function (c) {
        var on = c === card;
        c.classList.toggle("is-active", on);
        c.setAttribute("aria-checked", on ? "true" : "false");
      });
    });
  });

  $("startBtn").addEventListener("click", function () { PE6.sfx("click"); startGame(selectedMode); });
  listenBtn.addEventListener("click", function () {
    if (deck[idx]) PE6.speak(fullSentence(deck[idx]), { button: listenBtn });
  });
  nextBtn.addEventListener("click", function () { PE6.sfx("click"); advance(); });
  $("quitBtn").addEventListener("click", function () { stopTimer(); PE6.stopAudio(); show("start"); });
  $("playAgainBtn").addEventListener("click", function () { startGame(activeMode); });
  $("changeModeBtn").addEventListener("click", function () { stopTimer(); PE6.stopAudio(); show("start"); });

  document.addEventListener("keydown", function (e) {
    if (gameScreen.hidden) return;
    if (e.key === "Enter" && !nextBtn.hidden) { e.preventDefault(); advance(); return; }
    var n = Number(e.key);
    if (!answered && n >= 1 && n <= PE6.PREPS.length) {
      var btn = prepChips.children[n - 1];
      if (btn) pick(PE6.PREPS[n - 1], btn);
    }
  });
})();
