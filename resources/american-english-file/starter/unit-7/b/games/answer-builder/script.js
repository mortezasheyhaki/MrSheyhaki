/* Do You Like...? (Answer Builder) — AEF Starter Unit 7B */
(function () {
  "use strict";

  var GAME_ID = "starter-7b-answer-builder";
  var GAME_NAME = "Do You Like...?";

  var ITEMS = [
    { q: "Do you like horror movies?", mood: "Reply positively", tokens: ["Yes,", "I", "love", "them."], extra: ["it.", "they."], pronoun: "them" },
    { q: "Do you like Taylor Swift?", mood: "Reply negatively", tokens: ["No,", "I", "don't", "like", "her."], extra: ["she.", "him."], pronoun: "her" },
    { q: "Do you like Tom Hanks?", mood: "Reply positively", tokens: ["Yes,", "I", "like", "him."], extra: ["he.", "her."], pronoun: "him" },
    { q: "Do you like this comedy?", mood: "Reply positively", tokens: ["Yes,", "I", "love", "it."], extra: ["them.", "him."], pronoun: "it" },
    { q: "Do you like sci-fi films?", mood: "Reply negatively", tokens: ["No,", "I", "hate", "them."], extra: ["it.", "us."], pronoun: "them" },
    { q: "Do your friends like you?", mood: "Reply positively", tokens: ["Yes,", "they", "like", "me."], extra: ["I.", "us."], pronoun: "me" },
    { q: "Does she like us?", mood: "Reply positively", tokens: ["Yes,", "she", "likes", "us."], extra: ["we.", "them."], pronoun: "us" },
    { q: "Do I make you laugh?", mood: "Reply positively", tokens: ["Yes,", "I", "like", "you."], extra: ["me.", "him."], pronoun: "you" },
    { q: "Do you like Brad Pitt?", mood: "Reply negatively", tokens: ["No,", "I", "don't", "like", "him."], extra: ["he.", "it."], pronoun: "him" },
    { q: "Do you like romance movies?", mood: "Reply positively", tokens: ["Yes,", "I", "really", "like", "them."], extra: ["it.", "they."], pronoun: "them" },
    { q: "Do you like this song?", mood: "Reply negatively", tokens: ["No,", "I", "don't", "like", "it."], extra: ["them.", "her."], pronoun: "it" },
    { q: "Do you like Emma Watson?", mood: "Reply positively", tokens: ["Yes,", "I", "love", "her."], extra: ["she.", "him."], pronoun: "her" }
  ];

  var QUICK_PRONOUNS = ["me", "you", "him", "her", "it", "us", "them"];

  var $ = function (id) { return document.getElementById(id); };
  var startScreen = $("startScreen");
  var gameScreen = $("gameScreen");
  var endScreen = $("endScreen");
  var stageCard = $("stageCard");
  var moodCue = $("moodCue");
  var questionText = $("questionText");
  var answerSlot = $("answerSlot");
  var wordBank = $("wordBank");
  var listenBtn = $("listenBtn");
  var clearBtn = $("clearBtn");
  var checkBtn = $("checkBtn");
  var nextBtn = $("nextBtn");
  var feedbackBar = $("feedbackBar");
  var progressFill = $("progressFill");
  var progressText = $("progressText");
  var scoreText = $("scoreText");
  var streakText = $("streakText");
  var sparkleLayer = $("sparkleLayer");

  var selectedMode = "mix";
  var activeMode = "mix";
  var deck = [];
  var bank = []; // { id, text, used }
  var pickedIds = [];
  var idx = 0;
  var correctCount = 0;
  var streak = 0;
  var bestStreak = 0;
  var solved = false;
  var hadTry = false;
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

  function renderSlot() {
    answerSlot.innerHTML = "";
    if (!pickedIds.length) {
      var ph = document.createElement("span");
      ph.className = "slot-placeholder";
      ph.textContent = "Tap chips below to build your answer";
      answerSlot.appendChild(ph);
      checkBtn.disabled = true;
      return;
    }
    pickedIds.forEach(function (id) {
      var item = bank[id];
      var chip = document.createElement("button");
      chip.type = "button";
      chip.className = "wchip is-picked";
      chip.textContent = item.text;
      if (!solved) {
        chip.addEventListener("click", function () {
          U7B.sfx("click");
          item.used = false;
          pickedIds = pickedIds.filter(function (pid) { return pid !== id; });
          renderSlot();
          renderBank();
        });
      } else {
        chip.classList.add("is-ok");
        chip.disabled = true;
      }
      answerSlot.appendChild(chip);
    });
    checkBtn.disabled = solved || pickedIds.length === 0;
  }

  function renderBank() {
    wordBank.innerHTML = "";
    bank.forEach(function (b) {
      var chip = document.createElement("button");
      chip.type = "button";
      chip.className = "wchip" + (b.used ? " is-used" : "");
      chip.textContent = b.text;
      chip.disabled = b.used || solved;
      chip.addEventListener("click", function () {
        if (b.used || solved) return;
        U7B.sfx("click");
        b.used = true;
        pickedIds.push(b.id);
        renderSlot();
        renderBank();
      });
      wordBank.appendChild(chip);
    });
  }

  function updateHud() {
    var total = deck.length;
    progressText.textContent = Math.min(idx + 1, total) + " / " + total;
    scoreText.textContent = correctCount + " / " + total;
    streakText.textContent = "×" + streak;
    progressFill.style.transform = "scaleX(" + (idx / total) + ")";
  }

  function renderItem() {
    solved = false;
    hadTry = false;
    pickedIds = [];
    checkBtn.hidden = false;
    checkBtn.disabled = true;
    nextBtn.hidden = true;
    clearBtn.disabled = false;
    stageCard.classList.remove("is-ok", "is-bad");
    feedbackBar.className = "feedback-bar";
    feedbackBar.textContent = "Tap chips in order, then press Check.";

    var item = deck[idx];
    moodCue.textContent = item.mood;
    questionText.textContent = item.q;
    bank = U7B.shuffle(item.tokens.concat(item.extra)).map(function (text, i) {
      return { id: i, text: text, used: false };
    });

    renderSlot();
    renderBank();
    updateHud();
    U7B.prefetch(item.q + " " + item.tokens.join(" "));
  }

  function clearPick() {
    if (solved) return;
    pickedIds = [];
    bank.forEach(function (b) { b.used = false; });
    stageCard.classList.remove("is-bad");
    renderSlot();
    renderBank();
  }

  function checkAnswer() {
    if (solved || !pickedIds.length) return;
    var item = deck[idx];
    var built = pickedIds.map(function (id) { return bank[id].text; }).join(" ");
    var target = item.tokens.join(" ");

    if (built === target) {
      solved = true;
      if (!hadTry) {
        correctCount += 1;
        streak += 1;
        if (streak > bestStreak) bestStreak = streak;
      }
      stageCard.classList.remove("is-bad");
      stageCard.classList.add("is-ok");
      feedbackBar.className = "feedback-bar ok";
      feedbackBar.textContent = "✓ Perfect: " + target;
      checkBtn.hidden = true;
      clearBtn.disabled = true;
      nextBtn.hidden = false;
      nextBtn.textContent = idx + 1 >= deck.length ? "Finish →" : "Next →";
      scoreText.textContent = correctCount + " / " + deck.length;
      streakText.textContent = "×" + streak;
      progressFill.style.transform = "scaleX(" + ((idx + 1) / deck.length) + ")";
      renderSlot();
      renderBank();
      U7B.sfx("correct");
      U7B.burst(sparkleLayer, answerSlot);
    } else {
      hadTry = true;
      streak = 0;
      streakText.textContent = "×0";
      mistakes.push({ prompt: item.q, yours: built, answer: target });
      stageCard.classList.remove("is-bad");
      void stageCard.offsetWidth;
      stageCard.classList.add("is-bad");
      feedbackBar.className = "feedback-bar bad";
      feedbackBar.textContent = "✕ Check word order or pronoun — try again! (" + item.mood + ")";
      U7B.sfx("wrong");
    }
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
      gameName: GAME_NAME + (activeMode === "quick" ? " (Quick 7)" : ""),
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
      $("endSummary").textContent = "You built " + correctCount + " of " + deck.length + " answers on the first try.";
      U7B.paintEndStars(document.querySelector(".end-stars"), stars);
      show("end");
    }
  }

  function pickQuickDeck() {
    var picked = [];
    QUICK_PRONOUNS.forEach(function (p) {
      var found = ITEMS.find(function (it) { return it.pronoun === p; });
      if (found) picked.push(found);
    });
    return U7B.shuffle(picked);
  }

  function startGame(mode) {
    activeMode = mode || selectedMode;
    U7B.stopAudio();
    deck = activeMode === "quick" ? pickQuickDeck() : U7B.shuffle(ITEMS);
    idx = 0;
    correctCount = 0;
    streak = 0;
    bestStreak = 0;
    mistakes = [];
    show("game");
    U7B.startTimer();
    renderItem();
  }

  document.querySelectorAll(".mode-card").forEach(function (card) {
    card.addEventListener("click", function () {
      U7B.sfx("click");
      selectedMode = card.dataset.mode || "mix";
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
    if (!item) return;
    U7B.speak(solved ? (item.q + " " + item.tokens.join(" ")) : item.q, { button: listenBtn });
  });
  clearBtn.addEventListener("click", function () { U7B.sfx("click"); clearPick(); });
  checkBtn.addEventListener("click", checkAnswer);
  nextBtn.addEventListener("click", function () { U7B.sfx("click"); advance(); });
  $("quitBtn").addEventListener("click", function () { U7B.stopAudio(); show("start"); });
  $("playAgainBtn").addEventListener("click", function () { startGame(activeMode); });
  $("changeModeBtn").addEventListener("click", function () { U7B.stopAudio(); show("start"); });

  document.addEventListener("keydown", function (e) {
    if (gameScreen.hidden || e.key !== "Enter") return;
    e.preventDefault();
    if (!nextBtn.hidden) advance();
    else if (!checkBtn.disabled) checkAnswer();
  });
})();
