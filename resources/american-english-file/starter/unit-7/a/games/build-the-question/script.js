/**
 * Build the Question · AEF Starter Unit 7A
 * Tap scrambled words in order to build each question.
 */
(function () {
  "use strict";

  // Contractions kept as single chips for clearer bank + TTS
  var ITEMS = [
    { words: ["What's", "your", "favorite", "part", "of", "the", "weekend", "?"] },
    { words: ["Are", "you", "tired", "on", "Sunday", "evening", "?"] },
    { words: ["What", "do", "you", "usually", "do", "on", "Saturday", "?"] },
    { words: ["Do", "you", "do", "the", "same", "thing", "every", "weekend", "?"] },
    { words: ["What", "do", "you", "do", "on", "the", "weekend", "?"] },
    { words: ["How", "do", "you", "relax", "on", "the", "weekend", "?"] },
    { words: ["Do", "you", "go", "out", "on", "Friday", "or", "Saturday", "night", "?"] },
    { words: ["Where", "do", "you", "go", "shopping", "?"] },
    { words: ["Do", "you", "do", "housework", "on", "the", "weekend", "?"] },
    { words: ["What", "sports", "or", "exercise", "do", "you", "do", "?"] },
    { words: ["What", "sports", "do", "you", "watch", "on", "TV", "?"] },
    { words: ["What", "time", "do", "you", "get", "up", "on", "Friday", "?"] },
    { words: ["Where", "do", "you", "have", "lunch", "?"] },
    { words: ["What", "time", "do", "you", "go", "to", "bed", "?"] },
    { words: ["What", "do", "you", "usually", "do", "in", "the", "evening", "?"] }
  ];

  var GAME_ID = "starter-7a-build-the-question";
  var MAX_WRONG_BEFORE_HINT = 3;
  var MUTE_KEY = "laFinishMuted";
  var THEME_KEY = "mrsheyhaki-theme";

  var $ = function (id) { return document.getElementById(id); };

  var startScreen = $("startScreen");
  var gameScreen = $("gameScreen");
  var endScreen = $("endScreen");
  var questionLine = $("questionLine");
  var wordBank = $("wordBank");
  var checkQuestionBtn = $("checkQuestionBtn");
  var questionFeedback = $("questionFeedback");
  var themeBtn = $("themeBtn");
  var muteBtn = $("muteBtn");
  var clearBtn = $("clearBtn");
  var continueBtn = $("continueBtn");
  var buildActions = $("buildActions");
  var afterCorrect = $("afterCorrect");
  var showAnswerBtn = $("showAnswerBtn");
  var progressFill = $("progressFill");

  var order = [];
  var index = 0;
  var score = 0;
  var streak = 0;
  var bestStreak = 0;
  var correctCount = 0;
  var mistakes = [];
  var roundMistakeLogged = false;
  var selected = [];
  var bankChips = [];
  var locked = false;
  var idSeq = 0;
  var wrongAttempts = 0;

  function isMuted() {
    try { return localStorage.getItem(MUTE_KEY) === "1"; } catch (e) { return false; }
  }

  function sfx(name) {
    if (isMuted()) return;
    try {
      if (window.LASfx && typeof window.LASfx[name] === "function") {
        window.LASfx[name]();
      }
    } catch (e) {}
  }

  function paintMute() {
    if (!muteBtn) return;
    var m = isMuted();
    muteBtn.textContent = m ? "🔇" : "🔊";
    muteBtn.setAttribute("aria-label", m ? "Unmute sound effects" : "Mute sound effects");
  }

  function toggleMute() {
    try { localStorage.setItem(MUTE_KEY, isMuted() ? "0" : "1"); } catch (e) {}
    paintMute();
    if (!isMuted()) sfx("click");
  }

  function applyTheme(dark) {
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#0c111d" : "#f4f6fb");
    if (themeBtn) {
      themeBtn.textContent = dark ? "☀️" : "🌙";
      themeBtn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    }
    try { localStorage.setItem(THEME_KEY, dark ? "dark" : "light"); } catch (e) {}
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }

  function show(screen) {
    startScreen.hidden = screen !== "start";
    gameScreen.hidden = screen !== "game";
    endScreen.hidden = screen !== "end";
  }

  function setFeedback(msg, type) {
    questionFeedback.textContent = msg || "";
    questionFeedback.className = "feedback" + (type ? " " + type : "");
  }

  function updateStats() {
    var total = order.length || ITEMS.length;
    $("roundText").textContent = Math.min(index + 1, total) + " / " + total;
    $("scoreText").textContent = score + " pts";
    $("streakText").textContent = "×" + streak;
    if (progressFill) progressFill.style.width = ((index / total) * 100) + "%";
  }

  function showBuildSlot() {
    if (buildActions) buildActions.hidden = false;
    afterCorrect.hidden = true;
    questionLine.classList.remove("is-correct");
    if (showAnswerBtn) showAnswerBtn.hidden = wrongAttempts < MAX_WRONG_BEFORE_HINT;
  }

  function showContinueSlot() {
    if (buildActions) buildActions.hidden = true;
    afterCorrect.hidden = false;
    questionLine.classList.add("is-correct");
    if (showAnswerBtn) showAnswerBtn.hidden = true;
    if (progressFill && order.length) {
      progressFill.style.width = (((index + 1) / order.length) * 100) + "%";
    }
  }

  function firstMismatchIndex(built, target) {
    var len = Math.min(built.length, target.length);
    for (var i = 0; i < len; i++) {
      if (built[i] !== target[i]) return i;
    }
    if (built.length !== target.length) return len;
    return -1;
  }

  function logMistake(targetStr, pickedStr) {
    if (roundMistakeLogged) return;
    roundMistakeLogged = true;
    mistakes.push({
      prompt: "Build the question",
      answer: targetStr,
      picked: pickedStr
    });
  }

  function isUsed(chip) {
    for (var i = 0; i < selected.length; i++) {
      if (selected[i].id === chip.id) return true;
    }
    return false;
  }

  function renderQuestionLine(highlightMismatch) {
    questionLine.innerHTML = "";
    questionLine.classList.toggle("has-words", selected.length > 0);
    if (!selected.length) {
      questionLine.innerHTML = '<span class="empty-message">Your question appears here</span>';
      return;
    }
    var mismatchAt = typeof highlightMismatch === "number" ? highlightMismatch : -1;
    selected.forEach(function (chip, i) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "built-chip";
      if (mismatchAt >= 0 && i === mismatchAt) {
        btn.classList.add("mismatch");
      } else if (mismatchAt >= 0 && i < mismatchAt) {
        btn.classList.add("prefix-ok");
      }
      btn.textContent = chip.word;
      btn.disabled = locked;
      btn.setAttribute("aria-label", "Remove " + chip.word);
      btn.addEventListener("click", function () {
        if (locked) return;
        sfx("click");
        selected.splice(i, 1);
        renderQuestionLine();
        renderBank();
        setFeedback("", "");
        checkQuestionBtn.disabled = selected.length === 0;
      });
      questionLine.appendChild(btn);
    });
  }

  function renderBank() {
    wordBank.innerHTML = "";
    bankChips.forEach(function (chip) {
      var used = isUsed(chip);
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "word-chip" + (used ? " is-used" : "");
      btn.textContent = chip.word;
      btn.disabled = locked || used;
      btn.setAttribute("aria-label", (used ? "Already used " : "Add ") + chip.word);
      btn.addEventListener("click", function () {
        if (locked || used) return;
        sfx("pop");
        selected.push(chip);
        renderQuestionLine();
        renderBank();
        setFeedback("", "");
        checkQuestionBtn.disabled = false;
      });
      wordBank.appendChild(btn);
    });
  }

  function setupRoundChips() {
    var item = order[index];
    idSeq = 0;
    selected = [];
    wrongAttempts = 0;
    roundMistakeLogged = false;
    bankChips = shuffle(item.words.map(function (w) { return { word: w, id: idSeq++ }; }));
    locked = false;
    checkQuestionBtn.disabled = true;
    clearBtn.disabled = false;
    if (showAnswerBtn) showAnswerBtn.hidden = true;
    showBuildSlot();
    setFeedback("", "");
    questionLine.classList.remove("shake", "is-correct");
    renderQuestionLine();
    renderBank();
    updateStats();
  }

  function clearSentence() {
    if (locked) return;
    sfx("click");
    selected = [];
    renderQuestionLine();
    renderBank();
    setFeedback("", "");
    checkQuestionBtn.disabled = true;
  }

  function revealAnswer() {
    if (locked) return;
    var item = order[index];
    var targetStr = item.words.join(" ");
    var pickedStr = selected.map(function (c) { return c.word; }).join(" ") || "(skipped)";
    logMistake(targetStr, pickedStr);
    locked = true;
    selected = [];
    item.words.forEach(function (w) {
      for (var i = 0; i < bankChips.length; i++) {
        if (bankChips[i].word === w && !isUsed(bankChips[i])) {
          selected.push(bankChips[i]);
          break;
        }
      }
    });
    streak = 0;
    sfx("wrong");
    setFeedback("Answer: " + targetStr, "hint");
    checkQuestionBtn.disabled = true;
    clearBtn.disabled = true;
    renderQuestionLine();
    renderBank();
    showContinueSlot();
    $("scoreText").textContent = score + " pts";
    $("streakText").textContent = "×" + streak;
  }

  function checkQuestion() {
    if (locked || !selected.length) return;
    var item = order[index];
    var built = selected.map(function (c) { return c.word; });
    var target = item.words;
    var builtStr = built.join(" ");
    var targetStr = target.join(" ");

    if (builtStr === targetStr) {
      locked = true;
      sfx("correct");
      score += 100 + streak * 10;
      streak += 1;
      if (streak > bestStreak) bestStreak = streak;
      correctCount += 1;
      setFeedback("Correct! Press Continue when you're ready.", "ok");
      checkQuestionBtn.disabled = true;
      clearBtn.disabled = true;
      $("scoreText").textContent = score + " pts";
      $("streakText").textContent = "×" + streak;
      renderQuestionLine();
      renderBank();
      showContinueSlot();
    } else {
      wrongAttempts += 1;
      streak = 0;
      sfx("wrong");
      logMistake(targetStr, builtStr);
      var mismatch = firstMismatchIndex(built, target);
      var prefixOk = mismatch > 0 ? mismatch : 0;
      var msg = prefixOk > 0
        ? "First " + prefixOk + " word" + (prefixOk === 1 ? "" : "s") + " correct — check the rest."
        : "Not quite — check the word order.";
      if (wrongAttempts >= MAX_WRONG_BEFORE_HINT) {
        msg += " You can show the answer.";
        if (showAnswerBtn) showAnswerBtn.hidden = false;
      }
      setFeedback(msg, "bad");
      renderQuestionLine(mismatch >= 0 ? mismatch : undefined);
      questionLine.classList.remove("shake");
      void questionLine.offsetWidth;
      questionLine.classList.add("shake");
      setTimeout(function () { questionLine.classList.remove("shake"); }, 400);
      $("scoreText").textContent = score + " pts";
      $("streakText").textContent = "×" + streak;
    }
  }

  function goContinue() {
    sfx("click");
    index += 1;
    if (index >= order.length) {
      finish();
    } else {
      setupRoundChips();
    }
  }

  function finish() {
    var total = order.length;
    var accuracy = total ? Math.round((correctCount / total) * 100) : 0;
    var timeMs = 0;
    try {
      if (window.LAFinish && typeof window.LAFinish.stopTimer === "function") {
        timeMs = window.LAFinish.stopTimer() || 0;
      }
    } catch (e) {}

    sfx("win");

    $("finalScore").textContent = String(score);
    $("finalAccuracy").textContent = accuracy + "%";
    $("finalStreak").textContent = String(bestStreak);
    $("endTitle").textContent =
      accuracy === 100 ? "Perfect!" : accuracy >= 70 ? "Great job!" : "Good practice!";
    $("endSummary").textContent =
      "You built " + correctCount + " of " + total + " questions correctly.";

    var stars = accuracy >= 90 ? 3 : accuracy >= 70 ? 2 : accuracy >= 40 ? 1 : 0;
    endScreen.querySelectorAll(".end-stars .star").forEach(function (el) {
      var n = Number(el.getAttribute("data-n") || 0);
      el.classList.toggle("is-filled", n <= stars);
      el.textContent = n <= stars ? "★" : "☆";
    });

    if (window.LAFinish && typeof window.LAFinish.show === "function") {
      show("none");
      window.LAFinish.show({
        gameId: GAME_ID,
        gameName: "Build the Question",
        category: "Grammar",
        unit: "AEF Starter · Unit 7A",
        score: correctCount,
        total: total,
        accuracy: accuracy,
        timeMs: timeMs,
        mistakes: mistakes,
        onAgain: startGame,
        backHref: "../",
        sound: !isMuted()
      });
    } else {
      try {
        if (window.LAStars) {
          window.LAStars.recordPlay(GAME_ID);
          window.LAStars.saveFromAccuracy(GAME_ID, accuracy);
          window.LAStars.apply(endScreen);
        }
      } catch (err) {}
      show("end");
    }
  }

  function startGame() {
    sfx("click");
    order = shuffle(ITEMS);
    index = 0;
    score = 0;
    streak = 0;
    bestStreak = 0;
    correctCount = 0;
    mistakes = [];
    roundMistakeLogged = false;
    try {
      if (window.LAFinish && typeof window.LAFinish.startTimer === "function") {
        window.LAFinish.startTimer();
      }
    } catch (e) {}
    show("game");
    setupRoundChips();
  }

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      sfx("click");
      applyTheme(document.documentElement.getAttribute("data-theme") !== "dark");
    });
  }
  if (muteBtn) muteBtn.addEventListener("click", toggleMute);

  applyTheme(document.documentElement.getAttribute("data-theme") === "dark");
  paintMute();

  $("startBtn").addEventListener("click", startGame);
  $("playAgainBtn").addEventListener("click", startGame);
  checkQuestionBtn.addEventListener("click", checkQuestion);
  if (clearBtn) clearBtn.addEventListener("click", clearSentence);
  if (continueBtn) continueBtn.addEventListener("click", goContinue);
  if (showAnswerBtn) showAnswerBtn.addEventListener("click", revealAnswer);

  // Keyboard: 1–9 pick bank chips, Backspace removes last, Enter checks/continues, Escape clears
  document.addEventListener("keydown", function (e) {
    if (gameScreen.hidden) return;
    if (e.key === "Enter" && locked && !afterCorrect.hidden) {
      e.preventDefault();
      goContinue();
      return;
    }
    if (locked) return;
    if (e.key === "Enter" && !checkQuestionBtn.disabled) {
      e.preventDefault();
      checkQuestion();
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      clearSentence();
      return;
    }
    if (e.key === "Backspace" && selected.length) {
      e.preventDefault();
      sfx("click");
      selected.pop();
      renderQuestionLine();
      renderBank();
      setFeedback("", "");
      checkQuestionBtn.disabled = selected.length === 0;
      return;
    }
    var n = Number(e.key);
    if (n >= 1 && n <= 9) {
      var chips = wordBank.querySelectorAll(".word-chip:not(:disabled)");
      if (chips[n - 1]) {
        e.preventDefault();
        chips[n - 1].click();
      }
    }
  });
})();
