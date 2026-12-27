/* Listen & Catch the Pronoun — AEF Starter Unit 7B */
(function () {
  "use strict";

  var GAME_ID = "starter-7b-listen-and-catch";
  var GAME_NAME = "Listen & Catch";

  var ITEMS = [
    { text: "Do you like them?", before: "Do you like ", target: "them", after: "?" },
    { text: "I see her every weekend.", before: "I see ", target: "her", after: " every weekend." },
    { text: "Please call me tonight.", before: "Please call ", target: "me", after: " tonight." },
    { text: "He wants to speak to us.", before: "He wants to speak to ", target: "us", after: "." },
    { text: "I can't find it anywhere.", before: "I can't find ", target: "it", after: " anywhere." },
    { text: "Do you know him well?", before: "Do you know ", target: "him", after: " well?" },
    { text: "I really love you!", before: "I really love ", target: "you", after: "!" },
    { text: "We watch them on Friday nights.", before: "We watch ", target: "them", after: " on Friday nights." },
    { text: "Don't forget to wait for us.", before: "Don't forget to wait for ", target: "us", after: "." },
    { text: "My dog always follows me.", before: "My dog always follows ", target: "me", after: "." },
    { text: "She texts him every morning.", before: "She texts ", target: "him", after: " every morning." },
    { text: "Tom buys coffee for her.", before: "Tom buys coffee for ", target: "her", after: "." },
    { text: "This movie is great. Watch it!", before: "This movie is great. Watch ", target: "it", after: "!" },
    { text: "Thanks, I can hear you now.", before: "Thanks, I can hear ", target: "you", after: " now." }
  ];

  var $ = function (id) { return document.getElementById(id); };
  var startScreen = $("startScreen");
  var gameScreen = $("gameScreen");
  var endScreen = $("endScreen");
  var stageCard = $("stageCard");
  var listenKicker = $("listenKicker");
  var bigPlayBtn = $("bigPlayBtn");
  var playLabel = $("playLabel");
  var slowReplayBtn = $("slowReplayBtn");
  var revealLine = $("revealLine");
  var chipsGrid = $("chipsGrid");
  var feedbackBar = $("feedbackBar");
  var nextBtn = $("nextBtn");
  var progressFill = $("progressFill");
  var progressText = $("progressText");
  var scoreText = $("scoreText");
  var streakText = $("streakText");
  var hudLabel = $("hudLabel");
  var sparkleLayer = $("sparkleLayer");

  var selectedMode = "normal";
  var activeMode = "normal";
  var deck = [];
  var idx = 0;
  var correctCount = 0;
  var streak = 0;
  var bestStreak = 0;
  var answered = false;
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

  function playCurrent(rateOverride) {
    var item = deck[idx];
    if (!item) return;
    var rate = rateOverride || (activeMode === "slow" ? 0.8 : 1);
    playLabel.textContent = "Playing...";
    U7B.speak(item.text, {
      button: rateOverride ? slowReplayBtn : bigPlayBtn,
      rate: rate,
      onError: function () {
        feedbackBar.textContent = "Audio unavailable right now — tap Play to retry.";
      }
    }).then(function () {
      playLabel.textContent = "Play again";
    });
  }

  function updateHud() {
    var total = deck.length;
    progressText.textContent = Math.min(idx + 1, total) + " / " + total;
    scoreText.textContent = correctCount + " / " + total;
    streakText.textContent = "×" + streak;
    hudLabel.textContent = activeMode === "slow" ? "Slow mode · 0.8× speed" : "Normal speed";
    progressFill.style.transform = "scaleX(" + (idx / total) + ")";
  }

  function renderItem() {
    answered = false;
    nextBtn.hidden = true;
    revealLine.hidden = true;
    revealLine.innerHTML = "";
    listenKicker.textContent = "Listen without reading — catch the pronoun";
    playLabel.textContent = "Play sentence";
    stageCard.classList.remove("is-ok", "is-bad");
    feedbackBar.className = "feedback-bar";
    feedbackBar.textContent = "Tap the object pronoun you heard (keys 1–7).";

    chipsGrid.querySelectorAll(".chip-btn").forEach(function (b) {
      b.disabled = false;
      b.classList.remove("is-ok", "is-bad", "is-dim");
    });

    updateHud();
    if (deck[idx + 1]) U7B.prefetch(deck[idx + 1].text);
    playCurrent();
  }

  function pick(choice, btn) {
    if (answered) return;
    answered = true;
    var item = deck[idx];
    var ok = choice === item.target;

    chipsGrid.querySelectorAll(".chip-btn").forEach(function (b) {
      b.disabled = true;
      var p = b.dataset.pronoun;
      if (p === item.target) b.classList.add("is-ok");
      else if (b === btn && !ok) b.classList.add("is-bad");
      else b.classList.add("is-dim");
    });

    revealLine.innerHTML = item.before + "<mark>" + item.target + "</mark>" + item.after;
    revealLine.hidden = false;
    listenKicker.textContent = "Full sentence revealed";

    if (ok) {
      correctCount += 1;
      streak += 1;
      if (streak > bestStreak) bestStreak = streak;
      stageCard.classList.add("is-ok");
      feedbackBar.className = "feedback-bar ok";
      feedbackBar.textContent = "✓ You caught \"" + item.target + "\"!";
      U7B.sfx("correct");
      U7B.burst(sparkleLayer, btn);
    } else {
      streak = 0;
      mistakes.push({ prompt: item.text, yours: choice, answer: item.target });
      stageCard.classList.add("is-bad");
      feedbackBar.className = "feedback-bar bad";
      feedbackBar.textContent = "✕ It was \"" + item.target + "\". Tap Play again to listen.";
      U7B.sfx("wrong");
    }

    scoreText.textContent = correctCount + " / " + deck.length;
    streakText.textContent = "×" + streak;
    progressFill.style.transform = "scaleX(" + ((idx + 1) / deck.length) + ")";
    nextBtn.hidden = false;
    nextBtn.textContent = idx + 1 >= deck.length ? "Finish →" : "Next →";
  }

  function advance() {
    U7B.stopAudio();
    if (idx + 1 >= deck.length) finishGame();
    else { idx += 1; renderItem(); }
  }

  function finishGame() {
    U7B.stopAudio();
    var acc = Math.round((correctCount / deck.length) * 100);
    var stars = U7B.calcStars(acc);
    U7B.sfx("win");
    var handled = U7B.finish({
      gameId: GAME_ID,
      gameName: GAME_NAME + (activeMode === "slow" ? " (Slow)" : ""),
      score: correctCount,
      total: deck.length,
      accuracy: acc,
      stars: stars,
      bestStreak: bestStreak,
      mistakes: mistakes,
      onAgain: function () { startGame(activeMode); },
      onModes: function () { U7B.stopAudio(); show("start"); }
    });
    if (!handled) {
      $("finalScore").textContent = correctCount + " / " + deck.length;
      $("finalAccuracy").textContent = acc + "%";
      $("finalStreak").textContent = String(bestStreak);
      $("endSummary").textContent = "You caught " + correctCount + " of " + deck.length + " pronouns by ear.";
      U7B.paintEndStars(document.querySelector(".end-stars"), stars);
      show("end");
    }
  }

  function startGame(mode) {
    activeMode = mode || selectedMode;
    U7B.stopAudio();
    deck = U7B.shuffle(ITEMS);
    idx = 0;
    correctCount = 0;
    streak = 0;
    bestStreak = 0;
    mistakes = [];
    renderChips();
    show("game");
    U7B.startTimer();
    renderItem();
  }

  document.querySelectorAll(".mode-card").forEach(function (card) {
    card.addEventListener("click", function () {
      U7B.sfx("click");
      selectedMode = card.dataset.mode || "normal";
      document.querySelectorAll(".mode-card").forEach(function (c) {
        var on = c === card;
        c.classList.toggle("is-active", on);
        c.setAttribute("aria-checked", on ? "true" : "false");
      });
    });
  });

  $("startBtn").addEventListener("click", function () { U7B.sfx("click"); startGame(selectedMode); });
  bigPlayBtn.addEventListener("click", function () { playCurrent(); });
  slowReplayBtn.addEventListener("click", function () { playCurrent(0.75); });
  nextBtn.addEventListener("click", function () { U7B.sfx("click"); advance(); });
  $("quitBtn").addEventListener("click", function () { U7B.stopAudio(); show("start"); });
  $("playAgainBtn").addEventListener("click", function () { startGame(activeMode); });
  $("changeModeBtn").addEventListener("click", function () { U7B.stopAudio(); show("start"); });

  document.addEventListener("keydown", function (e) {
    if (gameScreen.hidden) return;
    if (e.key === "Enter" && !nextBtn.hidden) { e.preventDefault(); advance(); return; }
    if (e.key === " ") { e.preventDefault(); playCurrent(); return; }
    var n = Number(e.key);
    if (!answered && n >= 1 && n <= U7B.PRONOUNS.length) {
      var btn = chipsGrid.children[n - 1];
      if (btn) pick(U7B.PRONOUNS[n - 1], btn);
    }
  });
})();
