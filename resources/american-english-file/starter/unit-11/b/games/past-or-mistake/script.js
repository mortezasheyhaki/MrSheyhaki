/**
 * Past or Mistake? · AEF Starter Unit 11B (Irregular Past Verbs)
 * - Classic (10 sentences: Correct or Mistake)
 * - Quick-Fix (12 sentences: spot mistakes and pick the right verb from 3 choices)
 */
(function () {
  "use strict";

  var GAME_ID = "starter-11b-past-or-mistake";
  var GAME_NAME = "Past or Mistake? (11B)";

  var ITEMS = [
    { before: "Yesterday I ", after: " a new jacket.", verb: "bought", wrong: "buyed", chips: ["bought", "buyed", "buys"], isCorrect: false },
    { before: "They ", after: " to the beach on Sunday.", verb: "went", wrong: "goed", chips: ["went", "goed", "go"], isCorrect: false },
    { before: "She ", after: " me a message at nine.", verb: "sent", wrong: "sended", chips: ["sent", "sended", "send"], isCorrect: false },
    { before: "We ", after: " near the window at lunch.", verb: "sat", wrong: "sitted", chips: ["sat", "sitted", "sit"], isCorrect: false },
    { before: "Tom ", after: " us a funny story.", verb: "told", wrong: "telled", chips: ["told", "telled", "tell"], isCorrect: false },
    { before: "I ", after: " three emails before lunch.", verb: "wrote", wrong: "writed", chips: ["wrote", "writed", "write"], isCorrect: false },
    { before: "The bus ", after: " ten minutes ago.", verb: "left", wrong: "leaved", chips: ["left", "leaved", "leave"], isCorrect: false },
    { before: "He ", after: " hello to our teacher.", verb: "said", wrong: "sayed", chips: ["said", "sayed", "say"], isCorrect: false },
    { before: "We ", after: " an old friend at the café.", verb: "saw", wrong: "seed", chips: ["saw", "seed", "see"], isCorrect: false },
    { before: "She ", after: " her homework last night.", verb: "did", wrong: "doed", chips: ["did", "doed", "does"], isCorrect: false },
    { before: "I ", after: " up early yesterday.", verb: "got", wrong: "getted", chips: ["got", "getted", "get"], isCorrect: false },
    { before: "They ", after: " pasta for dinner.", verb: "had", wrong: "haved", chips: ["had", "haved", "has"], isCorrect: false },
    { before: "The movie ", after: " really good yesterday.", verb: "was", wrong: "were", chips: ["was", "were", "is"], isCorrect: false },
    { before: "We ", after: " at the airport at six.", verb: "were", wrong: "was", chips: ["were", "was", "are"], isCorrect: false },
    // Correct counterparts
    { before: "Yesterday I ", after: " coffee for my team.", verb: "bought", isCorrect: true },
    { before: "We ", after: " to the park after work.", verb: "went", isCorrect: true },
    { before: "He ", after: " a postcard from Rome.", verb: "sent", isCorrect: true },
    { before: "Anna ", after: " next to her brother.", verb: "sat", isCorrect: true },
    { before: "Dad ", after: " me the good news.", verb: "told", isCorrect: true },
    { before: "She ", after: " a note on the desk.", verb: "wrote", isCorrect: true },
    { before: "I ", after: " my keys on the table.", verb: "left", isCorrect: true },
    { before: "Sara ", after: " thank you to everyone.", verb: "said", isCorrect: true },
    { before: "They ", after: " a great concert on Friday.", verb: "saw", isCorrect: true },
    { before: "I ", after: " the dishes after dinner.", verb: "did", isCorrect: true },
    { before: "We ", after: " home before midnight.", verb: "got", isCorrect: true },
    { before: "He ", after: " a nice weekend.", verb: "had", isCorrect: true },
    { before: "It ", after: " sunny all afternoon.", verb: "was", isCorrect: true },
    { before: "My friends ", after: " happy to help.", verb: "were", isCorrect: true }
  ];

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
  var sentenceText = $("sentenceText");
  var fixNote = $("fixNote");
  var judgeRow = $("judgeRow");
  var correctBtn = $("correctBtn");
  var mistakeBtn = $("mistakeBtn");
  var fixRow = $("fixRow");
  var feedbackBar = $("feedbackBar");
  var listenBtn = $("listenBtn");
  var nextBtn = $("nextBtn");
  var sparkleLayer = $("sparkleLayer");

  U11B.syncViewport();
  U11B.bindThemeButton($("themeBtn"));
  U11B.bindMuteButton($("muteBtn"));

  var selectedMode = "classic";
  var activeMode = "classic";
  var deck = [];
  var index = 0;
  var score = 0;
  var streak = 0;
  var bestStreak = 0;
  var correctCount = 0;
  var answered = false;
  var current = null;

  function show(s) {
    startScreen.hidden = s !== "start";
    gameScreen.hidden = s !== "game";
    endScreen.hidden = s !== "end";
  }

  document.querySelectorAll(".mode-card").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll(".mode-card").forEach(function (b) {
        var on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-checked", on ? "true" : "false");
      });
      selectedMode = btn.getAttribute("data-mode") || "classic";
    });
  });

  function buildDeck(count) {
    var wrongs = U11B.shuffle(ITEMS.filter(function (x) { return !x.isCorrect; }));
    var rights = U11B.shuffle(ITEMS.filter(function (x) { return x.isCorrect; }));
    var half = Math.floor(count / 2);
    return U11B.shuffle(wrongs.slice(0, half).concat(rights.slice(0, count - half)));
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function renderItem() {
    current = deck[index];
    answered = false;
    stageCard.className = "stage-card";
    stageKicker.textContent = "Is this sentence correct?";
    var shownWord = current.isCorrect ? current.verb : current.wrong;
    sentenceText.textContent = current.before + shownWord + current.after;
    fixNote.hidden = true;
    judgeRow.hidden = false;
    correctBtn.disabled = false;
    mistakeBtn.disabled = false;
    correctBtn.className = "judge-btn is-correct-btn";
    mistakeBtn.className = "judge-btn is-mistake-btn";
    fixRow.hidden = true;
    fixRow.innerHTML = "";
    listenBtn.hidden = true;
    nextBtn.hidden = true;
    feedbackBar.className = "feedback-bar";
    feedbackBar.textContent = "Choose Correct or Mistake.";
    updateHud();
  }

  function updateHud() {
    progressText.textContent = (index + 1) + " / " + deck.length;
    scoreText.textContent = score + " pts";
    streakText.textContent = "×" + streak;
    progressFill.style.width = "100%";
    progressFill.style.transform = "scaleX(" + (index / deck.length) + ")";
  }

  function fullCorrectSentence(item) {
    return item.before + item.verb + item.after;
  }

  function finishRoundItem(isRight, msg) {
    answered = true;
    correctBtn.disabled = true;
    mistakeBtn.disabled = true;
    if (isRight) {
      correctCount += 1;
      streak += 1;
      if (streak > bestStreak) bestStreak = streak;
      score += 100 + Math.min(streak - 1, 5) * 15;
      stageCard.classList.add("is-ok");
      U11B.sfx("correct");
      U11B.burst(sparkleLayer, stageCard);
      feedbackBar.className = "feedback-bar ok";
    } else {
      streak = 0;
      stageCard.classList.add("is-bad");
      U11B.sfx("wrong");
      feedbackBar.className = "feedback-bar bad";
    }
    feedbackBar.textContent = msg;
    if (!current.isCorrect) {
      sentenceText.innerHTML = escapeHtml(current.before) + "<mark class=\"fixed\">" + escapeHtml(current.verb) + "</mark>" + escapeHtml(current.after);
      fixNote.hidden = false;
      fixNote.textContent = current.wrong + " → " + current.verb;
    }
    listenBtn.hidden = false;
    nextBtn.hidden = false;
    nextBtn.textContent = index === deck.length - 1 ? "See score →" : "Next →";
    updateHud();
    progressFill.style.transform = "scaleX(" + ((index + 1) / deck.length) + ")";
  }

  function judge(pickedCorrect) {
    if (answered) return;
    U11B.sfx("tap");
    var rightJudgment = pickedCorrect === current.isCorrect;

    if (pickedCorrect) {
      correctBtn.classList.add(rightJudgment ? "is-picked-ok" : "is-picked-bad");
    } else {
      mistakeBtn.classList.add(rightJudgment ? "is-picked-ok" : "is-picked-bad");
    }

    if (rightJudgment && !current.isCorrect && activeMode === "fix") {
      // Prompt user to pick the fix!
      correctBtn.disabled = true;
      mistakeBtn.disabled = true;
      stageKicker.textContent = "Good catch! Tap the right verb:";
      sentenceText.innerHTML = escapeHtml(current.before) + "<mark>" + escapeHtml(current.wrong) + "</mark>" + escapeHtml(current.after);
      feedbackBar.className = "feedback-bar";
      feedbackBar.textContent = "Now choose the correct past form.";
      fixRow.hidden = false;
      fixRow.innerHTML = "";
      U11B.shuffle(current.chips).forEach(function (chip) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "fix-chip";
        b.textContent = chip;
        b.addEventListener("click", function () {
          if (answered) return;
          var ok = chip === current.verb;
          fixRow.querySelectorAll(".fix-chip").forEach(function (el) {
            el.disabled = true;
            if (el.textContent === current.verb) el.classList.add("is-ok");
            else if (el === b && !ok) el.classList.add("is-bad");
          });
          finishRoundItem(ok, ok ? "Fixed! " + current.wrong + " → " + current.verb : "It should be \"" + current.verb + "\".");
        });
        fixRow.appendChild(b);
      });
      return;
    }

    if (rightJudgment) {
      finishRoundItem(true, current.isCorrect ? "Correct sentence!" : "Nice catch — \"" + current.wrong + "\" should be \"" + current.verb + "\".");
    } else {
      finishRoundItem(false, current.isCorrect ? "Actually, this sentence is correct!" : "Mistake! \"" + current.wrong + "\" should be \"" + current.verb + "\".");
    }
  }

  function startGame() {
    activeMode = selectedMode;
    deck = buildDeck(activeMode === "fix" ? 12 : 10);
    index = 0;
    score = 0;
    streak = 0;
    bestStreak = 0;
    correctCount = 0;
    hudLabel.textContent = activeMode === "fix" ? "Quick-Fix · " + deck.length + " sentences" : "Classic · " + deck.length + " sentences";
    show("game");
    renderItem();
  }

  function nextItem() {
    U11B.stopAudio();
    if (index < deck.length - 1) {
      index += 1;
      renderItem();
    } else {
      var acc = Math.round((correctCount / deck.length) * 100);
      var stars = U11B.calcStars(acc);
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
        onChangeMode: function () { U11B.stopAudio(); show("start"); }
      });
      if (!handled) {
        $("endSummary").textContent = "You got " + correctCount + " of " + deck.length + " right (" + acc + "%).";
        $("finalScore").textContent = String(score);
        $("finalAccuracy").textContent = acc + "%";
        $("finalStreak").textContent = String(bestStreak);
        U11B.paintEndStars(document.querySelector(".end-stars"), stars);
        show("end");
      }
    }
  }

  correctBtn.addEventListener("click", function () { judge(true); });
  mistakeBtn.addEventListener("click", function () { judge(false); });
  listenBtn.addEventListener("click", function () {
    if (!current) return;
    U11B.speak(fullCorrectSentence(current), { button: listenBtn });
  });
  nextBtn.addEventListener("click", nextItem);
  $("startBtn").addEventListener("click", startGame);
  $("quitBtn").addEventListener("click", function () { U11B.stopAudio(); show("start"); });
  $("playAgainBtn").addEventListener("click", startGame);
  $("changeModeBtn").addEventListener("click", function () { show("start"); });

  window.addEventListener("keydown", function (e) {
    if (gameScreen.hidden) return;
    if (e.key === "ArrowLeft" && !answered) judge(true);
    else if (e.key === "ArrowRight" && !answered) judge(false);
    else if (e.key === "Enter" && answered) nextItem();
  });
})();
