/* Fix the Mistake (Pronoun Detective) — AEF Starter Unit 7B */
(function () {
  "use strict";

  var GAME_ID = "starter-7b-fix-the-mistake";
  var GAME_NAME = "Fix the Mistake";
  var BEST_KEY = "u7b_ftm_best";
  var SPEED_LIMIT = 60;

  var ITEMS = [
    { words: ["She", "likes", "he", "."], badIdx: 2, answer: "him", choices: ["him", "his", "he", "her"], tip: "After a verb, use the object pronoun 'him'." },
    { words: ["Do", "you", "know", "she", "?"], badIdx: 3, answer: "her", choices: ["her", "she", "him", "them"], tip: "After 'know', use 'her'." },
    { words: ["He", "never", "calls", "I", "."], badIdx: 3, answer: "me", choices: ["me", "my", "I", "us"], tip: "After 'calls', use 'me'." },
    { words: ["I", "love", "dogs.", "Do", "you", "like", "they", "?"], badIdx: 6, answer: "them", choices: ["them", "they", "it", "us"], tip: "Plural object pronoun is 'them'." },
    { words: ["Please", "wait", "for", "we", "!"], badIdx: 3, answer: "us", choices: ["us", "we", "our", "them"], tip: "After 'for', use 'us'." },
    { words: ["Him", "is", "my", "best", "friend."], badIdx: 0, answer: "He", choices: ["He", "Him", "His", "She"], tip: "Before the verb 'is', use subject 'He'." },
    { words: ["Her", "watches", "horror", "movies."], badIdx: 0, answer: "She", choices: ["She", "Her", "They", "He"], tip: "Before the verb 'watches', use subject 'She'." },
    { words: ["Me", "like", "funny", "comedies."], badIdx: 0, answer: "I", choices: ["I", "Me", "We", "Us"], tip: "Before the verb 'like', use subject 'I'." },
    { words: ["Them", "are", "very", "good", "actors."], badIdx: 0, answer: "They", choices: ["They", "Them", "We", "He"], tip: "Before the verb 'are', use subject 'They'." },
    { words: ["Us", "go", "to", "the", "cinema", "on", "Fridays."], badIdx: 0, answer: "We", choices: ["We", "Us", "They", "I"], tip: "Before the verb 'go', use subject 'We'." },
    { words: ["That", "film", "is", "great.", "I", "love", "them", "."], badIdx: 6, answer: "it", choices: ["it", "them", "him", "her"], tip: "One film (singular) → 'it'." },
    { words: ["My", "brother", "is", "here.", "Talk", "to", "her", "."], badIdx: 6, answer: "him", choices: ["him", "her", "it", "them"], tip: "My brother is male → 'him'." },
    { words: ["Paula", "is", "nice.", "I", "meet", "him", "on", "Sundays."], badIdx: 5, answer: "her", choices: ["her", "him", "them", "us"], tip: "Paula is a woman → 'her'." },
    { words: ["Where", "are", "my", "keys?", "I", "can't", "find", "it", "."], badIdx: 7, answer: "them", choices: ["them", "it", "him", "us"], tip: "Keys are plural → 'them'." }
  ];

  var $ = function (id) { return document.getElementById(id); };
  var startScreen = $("startScreen");
  var gameScreen = $("gameScreen");
  var endScreen = $("endScreen");
  var stageCard = $("stageCard");
  var stepKicker = $("stepKicker");
  var tokenSentence = $("tokenSentence");
  var tipLine = $("tipLine");
  var listenBtn = $("listenBtn");
  var fixChoices = $("fixChoices");
  var feedbackBar = $("feedbackBar");
  var nextBtn = $("nextBtn");
  var progressFill = $("progressFill");
  var progressText = $("progressText");
  var scoreText = $("scoreText");
  var streakText = $("streakText");
  var hudLabel = $("hudLabel");
  var bestLine = $("bestLine");
  var sparkleLayer = $("sparkleLayer");

  var selectedMode = "guided";
  var activeMode = "guided";
  var deck = [];
  var idx = 0;
  var correctCount = 0;
  var hadMistake = false;
  var phase = "find"; // find | fix | done
  var streak = 0;
  var bestStreak = 0;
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
      bestLine.innerHTML = "Best Challenge: <strong>" + b + " / " + ITEMS.length + "</strong>";
      bestLine.hidden = false;
    } else bestLine.hidden = true;
  }
  paintBest();

  function fixedSentence(item) {
    var out = item.words.slice();
    out[item.badIdx] = item.answer;
    return out.join(" ").replace(/ \./g, ".").replace(/ \?/g, "?").replace(/ !/g, "!");
  }

  function updateHud() {
    var total = deck.length;
    progressText.textContent = Math.min(idx + 1, total) + " / " + total;
    scoreText.textContent = correctCount + " / " + total;
    streakText.textContent = "×" + streak;
    if (activeMode === "challenge") {
      hudLabel.textContent = "Challenge · " + timeLeft + "s left";
      progressFill.classList.add("is-timer");
      progressFill.classList.toggle("is-low", timeLeft <= 12);
      progressFill.style.transform = "scaleX(" + Math.max(0, timeLeft / SPEED_LIMIT) + ")";
    } else {
      hudLabel.textContent = phase === "find" ? "Step 1: Find the mistake" : phase === "fix" ? "Step 2: Pick the fix" : "Fixed!";
      progressFill.classList.remove("is-timer", "is-low");
      progressFill.style.transform = "scaleX(" + (idx / total) + ")";
    }
  }

  function renderItem() {
    phase = "find";
    hadMistake = false;
    nextBtn.hidden = true;
    listenBtn.hidden = true;
    fixChoices.hidden = true;
    stageCard.classList.remove("is-ok", "is-bad");
    stepKicker.textContent = "Step 1 · Tap the wrong pronoun";
    tipLine.textContent = "";
    feedbackBar.className = "feedback-bar";
    feedbackBar.textContent = "Find and tap the wrong pronoun in the sentence.";

    var item = deck[idx];
    tokenSentence.innerHTML = "";
    item.words.forEach(function (w, i) {
      var isPunct = /^[.?!]$/.test(w);
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "word-tok";
      btn.textContent = w;
      btn.dataset.idx = String(i);
      if (isPunct) {
        btn.disabled = true;
      } else {
        btn.addEventListener("click", function () { tapWord(i, btn); });
      }
      tokenSentence.appendChild(btn);
    });

    updateHud();
    U7B.prefetch(fixedSentence(item));
  }

  function tapWord(i, btn) {
    if (phase !== "find") return;
    var item = deck[idx];
    if (i === item.badIdx) {
      phase = "fix";
      btn.classList.add("is-found");
      tokenSentence.querySelectorAll(".word-tok").forEach(function (b) { b.disabled = true; });
      stepKicker.textContent = "Step 2 · Choose the right word";
      feedbackBar.className = "feedback-bar ok";
      feedbackBar.textContent = "✓ Found it! Now pick the replacement below.";
      if (activeMode === "guided") tipLine.textContent = "Tip: " + item.tip;
      U7B.sfx("click");

      fixChoices.innerHTML = "";
      U7B.shuffle(item.choices).forEach(function (choice) {
        var c = document.createElement("button");
        c.type = "button";
        c.className = "chip-btn";
        c.textContent = choice;
        c.addEventListener("click", function () { pickFix(choice, c, btn); });
        fixChoices.appendChild(c);
      });
      fixChoices.hidden = false;
      updateHud();
    } else {
      hadMistake = true;
      btn.classList.remove("is-miss");
      void btn.offsetWidth;
      btn.classList.add("is-miss");
      feedbackBar.className = "feedback-bar bad";
      feedbackBar.textContent = "✕ \"" + btn.textContent + "\" is fine. Look for the wrong pronoun!";
      U7B.sfx("wrong");
    }
  }

  function pickFix(choice, chipBtn, targetTok) {
    if (phase !== "fix") return;
    var item = deck[idx];
    var ok = choice === item.answer;
    if (ok) {
      phase = "done";
      targetTok.textContent = item.answer;
      targetTok.classList.remove("is-found");
      targetTok.classList.add("is-fixed");
      fixChoices.querySelectorAll(".chip-btn").forEach(function (b) {
        b.disabled = true;
        if (b === chipBtn) b.classList.add("is-ok");
        else b.classList.add("is-dim");
      });
      if (!hadMistake) {
        correctCount += 1;
        streak += 1;
        if (streak > bestStreak) bestStreak = streak;
      } else {
        streak = 0;
        mistakes.push({ prompt: item.words.join(" "), yours: item.words[item.badIdx], answer: item.answer });
      }
      stageCard.classList.add("is-ok");
      tipLine.textContent = item.tip;
      feedbackBar.className = "feedback-bar ok";
      feedbackBar.textContent = "✓ Fixed: " + fixedSentence(item);
      listenBtn.hidden = false;
      nextBtn.hidden = false;
      nextBtn.textContent = idx + 1 >= deck.length ? "Finish →" : "Next →";
      scoreText.textContent = correctCount + " / " + deck.length;
      streakText.textContent = "×" + streak;
      if (activeMode !== "challenge") progressFill.style.transform = "scaleX(" + ((idx + 1) / deck.length) + ")";
      U7B.sfx("correct");
      U7B.burst(sparkleLayer, chipBtn);
    } else {
      hadMistake = true;
      streak = 0;
      streakText.textContent = "×0";
      chipBtn.disabled = true;
      chipBtn.classList.add("is-bad");
      feedbackBar.className = "feedback-bar bad";
      feedbackBar.textContent = "✕ Not \"" + choice + "\". Try another option!";
      U7B.sfx("wrong");
    }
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
    if (activeMode === "challenge" && correctCount > U7B.getBest(BEST_KEY)) {
      U7B.setBest(BEST_KEY, correctCount);
      paintBest();
    }
    U7B.sfx("win");
    var handled = U7B.finish({
      gameId: GAME_ID,
      gameName: GAME_NAME + (activeMode === "challenge" ? " (Challenge)" : ""),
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
      $("endSummary").textContent = "You fixed " + correctCount + " of " + deck.length + " sentences on the first try.";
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
    if (activeMode === "challenge") {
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
      selectedMode = card.dataset.mode || "guided";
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
    if (item) U7B.speak(fixedSentence(item), { button: listenBtn });
  });
  nextBtn.addEventListener("click", function () { U7B.sfx("click"); advance(); });
  $("quitBtn").addEventListener("click", function () { stopTimer(); U7B.stopAudio(); show("start"); });
  $("playAgainBtn").addEventListener("click", function () { startGame(activeMode); });
  $("changeModeBtn").addEventListener("click", function () { stopTimer(); U7B.stopAudio(); show("start"); });

  document.addEventListener("keydown", function (e) {
    if (!gameScreen.hidden && e.key === "Enter" && !nextBtn.hidden) {
      e.preventDefault();
      advance();
    }
  });
})();
