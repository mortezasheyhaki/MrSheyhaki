/* Swap the Noun — AEF Starter Unit 7B */
(function () {
  "use strict";

  var GAME_ID = "starter-7b-swap-the-noun";
  var GAME_NAME = "Swap the Noun";
  var BEST_SPEED_KEY = "u7b_swap_best_speed";
  var SPEED_LIMIT = 60;

  var ITEMS = [
    { lead: "I love Sarah.", before: "I see ", target: "Sarah", after: " every day.", answer: "her", tip: "Sarah = one woman → her" },
    { lead: "He knows Tom.", before: "He calls ", target: "Tom", after: " on Sundays.", answer: "him", tip: "Tom = one man → him" },
    { lead: "I like action movies.", before: "I watch ", target: "action movies", after: " at night.", answer: "them", tip: "Plural things → them" },
    { lead: "This movie is boring.", before: "I don't like ", target: "this movie", after: ".", answer: "it", tip: "One thing → it" },
    { lead: "We are lost.", before: "Can you help ", target: "my friend and me", after: "?", answer: "us", tip: "My friend and me = we → us" },
    { lead: "My name is Alex.", before: "Please text ", target: "Alex (me)", after: " tonight.", answer: "me", tip: "Talking about yourself → me" },
    { lead: "You are a great singer.", before: "Everyone loves ", target: "you (the listener)", after: "!", answer: "you", tip: "Talking to someone → you" },
    { lead: "Look at those dogs.", before: "Do you like ", target: "those dogs", after: "?", answer: "them", tip: "More than one animal → them" },
    { lead: "Anna is my sister.", before: "I live with ", target: "Anna", after: ".", answer: "her", tip: "Anna = one woman → her" },
    { lead: "David is in my class.", before: "I sit next to ", target: "David", after: ".", answer: "him", tip: "David = one man → him" },
    { lead: "Where is my phone?", before: "I need ", target: "my phone", after: " now.", answer: "it", tip: "One object → it" },
    { lead: "Mom and Dad are tired.", before: "Let's make dinner for ", target: "Mom and Dad", after: ".", answer: "them", tip: "Two people → them" },
    { lead: "Our teacher is kind.", before: "She always helps ", target: "the class and me", after: ".", answer: "us", tip: "The class and me = we → us" },
    { lead: "I am at the door.", before: "Can you see ", target: "me here", after: "?", answer: "me", tip: "Referring to 'I' → me" }
  ];

  var $ = function (id) { return document.getElementById(id); };
  var startScreen = $("startScreen");
  var gameScreen = $("gameScreen");
  var endScreen = $("endScreen");
  var stageCard = $("stageCard");
  var sentenceText = $("sentenceText");
  var tipLine = $("tipLine");
  var chipsGrid = $("chipsGrid");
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

  U7B.syncViewport();
  U7B.bindThemeButton($("themeBtn"));
  U7B.bindMuteButton($("muteBtn"));
  U7B.bindVoiceButton($("voiceBtn"));

  function show(which) {
    startScreen.hidden = which !== "start";
    gameScreen.hidden = which !== "game";
    endScreen.hidden = which !== "end";
  }

  function stopTimer() {
    if (timerId) { clearInterval(timerId); timerId = null; }
  }

  function paintBest() {
    var b = U7B.getBest(BEST_SPEED_KEY);
    if (b > 0) {
      bestLine.innerHTML = "Best Speed Round: <strong>" + b + " / " + ITEMS.length + "</strong>";
      bestLine.hidden = false;
    } else {
      bestLine.hidden = true;
    }
  }
  paintBest();

  function fullSentence(item) {
    return item.lead + " " + item.before + item.answer + item.after;
  }

  function renderChips() {
    chipsGrid.innerHTML = "";
    U7B.PRONOUNS.forEach(function (p, i) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip-btn";
      btn.dataset.pronoun = p;
      btn.innerHTML = "<span class=\"chip-key\">" + (i + 1) + "</span>" + p;
      btn.addEventListener("click", function () { pick(p, btn); });
      chipsGrid.appendChild(btn);
    });
  }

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
      hudLabel.textContent = "Practice · No timer";
      progressFill.classList.remove("is-timer", "is-low");
      progressFill.style.transform = "scaleX(" + (idx / total) + ")";
    }
  }

  function renderItem() {
    answered = false;
    nextBtn.hidden = true;
    stageCard.classList.remove("is-ok", "is-bad");
    feedbackBar.className = "feedback-bar";
    feedbackBar.textContent = "Tap the pronoun that replaces the highlighted words.";

    var item = deck[idx];
    sentenceText.innerHTML =
      "<span class=\"lead-line\">" + item.lead + "</span>" +
      item.before + "<span class=\"noun-target\" id=\"swapTarget\">" + item.target + "</span>" + item.after;
    tipLine.textContent = activeMode === "practice" ? "Hint: " + item.tip : "";

    chipsGrid.querySelectorAll(".chip-btn").forEach(function (b) {
      b.disabled = false;
      b.classList.remove("is-ok", "is-bad", "is-dim");
    });

    updateHud();
    U7B.prefetch(fullSentence(item));
    if (deck[idx + 1]) U7B.prefetch(fullSentence(deck[idx + 1]));
  }

  function pick(choice, btn) {
    if (answered) return;
    answered = true;
    var item = deck[idx];
    var ok = choice === item.answer;
    var swapEl = $("swapTarget");

    chipsGrid.querySelectorAll(".chip-btn").forEach(function (b) {
      b.disabled = true;
      var p = b.dataset.pronoun;
      if (p === item.answer) b.classList.add("is-ok");
      else if (b === btn && !ok) b.classList.add("is-bad");
      else b.classList.add("is-dim");
    });

    if (swapEl) {
      swapEl.textContent = item.answer;
      swapEl.classList.add("is-swapped");
    }

    if (ok) {
      correctCount += 1;
      streak += 1;
      if (streak > bestStreak) bestStreak = streak;
      stageCard.classList.add("is-ok");
      feedbackBar.className = "feedback-bar ok";
      feedbackBar.textContent = "✓ Nice swap! " + item.target + " → " + item.answer;
      U7B.sfx("correct");
      U7B.burst(sparkleLayer, btn);
    } else {
      streak = 0;
      mistakes.push({ prompt: item.lead + " " + item.before + "[" + item.target + "]" + item.after, yours: choice, answer: item.answer });
      stageCard.classList.add("is-bad");
      feedbackBar.className = "feedback-bar bad";
      feedbackBar.textContent = "✕ Use \"" + item.answer + "\" — " + item.tip;
      U7B.sfx("wrong");
    }

    tipLine.textContent = item.tip;
    scoreText.textContent = correctCount + " / " + deck.length;
    streakText.textContent = "×" + streak;
    nextBtn.hidden = false;
    nextBtn.textContent = idx + 1 >= deck.length ? "Finish →" : "Next →";
    if (activeMode !== "speed") {
      progressFill.style.transform = "scaleX(" + ((idx + 1) / deck.length) + ")";
    }
  }

  function advance() {
    U7B.stopAudio();
    if (idx + 1 >= deck.length) {
      finishGame();
      return;
    }
    idx += 1;
    renderItem();
  }

  function finishGame() {
    stopTimer();
    U7B.stopAudio();
    var acc = Math.round((correctCount / deck.length) * 100);
    var stars = U7B.calcStars(acc);
    if (activeMode === "speed" && correctCount > U7B.getBest(BEST_SPEED_KEY)) {
      U7B.setBest(BEST_SPEED_KEY, correctCount);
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
      $("endSummary").textContent = "You swapped " + correctCount + " of " + deck.length + " sentences accurately.";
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
    renderChips();
    show("game");
    U7B.startTimer();
    renderItem();

    if (activeMode === "speed") {
      timerId = setInterval(function () {
        timeLeft -= 1;
        updateHud();
        if (timeLeft <= 0) {
          timeLeft = 0;
          finishGame();
        }
      }, 1000);
    }
  }

  document.querySelectorAll(".mode-card").forEach(function (card) {
    card.addEventListener("click", function () {
      U7B.sfx("click");
      selectedMode = card.dataset.mode || "practice";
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
    if (item) U7B.speak(fullSentence(item), { button: listenBtn });
  });
  nextBtn.addEventListener("click", function () { U7B.sfx("click"); advance(); });
  $("quitBtn").addEventListener("click", function () { stopTimer(); U7B.stopAudio(); show("start"); });
  $("playAgainBtn").addEventListener("click", function () { startGame(activeMode); });
  $("changeModeBtn").addEventListener("click", function () { stopTimer(); U7B.stopAudio(); show("start"); });

  document.addEventListener("keydown", function (e) {
    if (gameScreen.hidden) return;
    if (e.key === "Enter" && !nextBtn.hidden) {
      e.preventDefault();
      advance();
      return;
    }
    var n = Number(e.key);
    if (!answered && n >= 1 && n <= U7B.PRONOUNS.length) {
      var btn = chipsGrid.children[n - 1];
      if (btn) pick(U7B.PRONOUNS[n - 1], btn);
    }
  });
})();
