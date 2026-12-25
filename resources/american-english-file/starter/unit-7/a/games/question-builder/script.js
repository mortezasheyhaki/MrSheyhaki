/**
 * Question Builder · AEF Starter Unit 7A
 * Choose the correct WH word to complete each question.
 */
(function () {
  "use strict";

  var ITEMS = [
    { wh: "When", rest: "do you go to bed?", answer: "At about eleven o'clock." },
    { wh: "What", rest: "music does she like?", answer: "Jazz and pop." },
    { wh: "How", rest: "old is your sister?", answer: "She's 19 years old." },
    { wh: "What", rest: "do you want for lunch?", answer: "A sandwich and a coffee, please." },
    { wh: "Who", rest: "'s that woman with Rob?", answer: "His sister." },
    { wh: "How", rest: "do you spell your last name?", answer: "S-A-N-C-H-E-Z" },
    { wh: "Where", rest: "does your wife work?", answer: "In an office." },
    { wh: "Where", rest: "do you usually go on vacation?", answer: "We usually go to another city." }
  ];

  var WH_BANK = ["What", "When", "Where", "Who", "How"];
  var GAME_ID = "starter-7a-question-builder";
  var MUTE_KEY = "laFinishMuted";
  var THEME_KEY = "mrsheyhaki-theme";

  var $ = function (id) { return document.getElementById(id); };

  var startScreen = $("startScreen");
  var gameScreen = $("gameScreen");
  var endScreen = $("endScreen");
  var startBtn = $("startBtn");
  var checkBtn = $("checkBtn");
  var clearBtn = $("clearBtn");
  var playAgainBtn = $("playAgainBtn");
  var themeBtn = $("themeBtn");
  var muteBtn = $("muteBtn");
  var wordBank = $("wordBank");
  var slot = $("slot");
  var restText = $("restText");
  var answerText = $("answerText");
  var feedback = $("feedback");
  var roundText = $("roundText");
  var scoreText = $("scoreText");
  var streakText = $("streakText");
  var progressFill = $("progressFill");

  var order = [];
  var index = 0;
  var score = 0;
  var streak = 0;
  var bestStreak = 0;
  var correctCount = 0;
  var mistakes = [];
  var selected = null;
  var locked = false;
  var advanceTimer = null;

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
    try {
      localStorage.setItem(MUTE_KEY, isMuted() ? "0" : "1");
    } catch (e) {}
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

  function updateStats() {
    var total = order.length || ITEMS.length;
    var shownRound = Math.min(index + 1, total);
    roundText.textContent = shownRound + " / " + total;
    scoreText.textContent = score + " pts";
    streakText.textContent = "×" + streak;
    if (progressFill) {
      progressFill.style.width = ((index / total) * 100) + "%";
    }
  }

  function setFeedback(msg, type) {
    feedback.textContent = msg || "";
    feedback.className = "feedback" + (type ? " " + type : "");
  }

  function renderBank() {
    wordBank.innerHTML = "";
    WH_BANK.forEach(function (word) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "word-chip";
      btn.textContent = word;
      btn.dataset.word = word;
      btn.addEventListener("click", function () { onPick(word, btn); });
      wordBank.appendChild(btn);
    });
  }

  function onPick(word, btn) {
    if (locked) return;
    sfx("click");
    wordBank.querySelectorAll(".word-chip").forEach(function (c) { c.classList.remove("used"); });
    btn.classList.add("used");
    selected = word;
    slot.textContent = word;
    slot.className = "slot filled";
    checkBtn.disabled = false;
    setFeedback("", "");
  }

  function clearSelection() {
    if (locked) return;
    sfx("click");
    selected = null;
    slot.textContent = "?";
    slot.className = "slot empty";
    wordBank.querySelectorAll(".word-chip").forEach(function (c) { c.classList.remove("used"); });
    checkBtn.disabled = true;
    setFeedback("", "");
  }

  function renderRound() {
    locked = false;
    selected = null;
    var item = order[index];
    answerText.textContent = item.answer;
    restText.textContent = " " + item.rest;
    slot.textContent = "?";
    slot.className = "slot empty";
    checkBtn.disabled = true;
    setFeedback("", "");
    renderBank();
    updateStats();
  }

  function checkAnswer() {
    if (locked || !selected) return;
    locked = true;
    checkBtn.disabled = true;

    var item = order[index];
    var ok = selected === item.wh;
    wordBank.querySelectorAll(".word-chip").forEach(function (c) {
      if (c.dataset.word === selected) {
        c.classList.add(ok ? "correct-flash" : "wrong-flash");
      }
      if (!ok && c.dataset.word === item.wh) {
        c.classList.add("correct-flash");
      }
    });

    if (ok) {
      sfx("correct");
      slot.className = "slot correct";
      score += 100 + streak * 10;
      streak += 1;
      if (streak > bestStreak) bestStreak = streak;
      correctCount += 1;
      setFeedback("Correct! " + item.wh + " " + item.rest, "ok");
    } else {
      sfx("wrong");
      slot.className = "slot wrong";
      streak = 0;
      mistakes.push({
        prompt: "___ " + item.rest + " — " + item.answer,
        answer: item.wh,
        picked: selected
      });
      setFeedback("Answer: " + item.wh + " " + item.rest, "bad");
    }

    if (progressFill) {
      progressFill.style.width = (((index + 1) / order.length) * 100) + "%";
    }
    scoreText.textContent = score + " pts";
    streakText.textContent = "×" + streak;

    advanceTimer = setTimeout(function () {
      index += 1;
      if (index >= order.length) {
        finish();
      } else {
        renderRound();
      }
    }, ok ? 850 : 1350);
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
      "You got " + correctCount + " of " + total + " questions right.";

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
        gameName: "Question Builder",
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
      } catch (e) {}
      show("end");
    }
  }

  function startGame() {
    if (advanceTimer) { clearTimeout(advanceTimer); advanceTimer = null; }
    sfx("click");
    order = shuffle(ITEMS);
    index = 0;
    score = 0;
    streak = 0;
    bestStreak = 0;
    correctCount = 0;
    mistakes = [];
    try {
      if (window.LAFinish && typeof window.LAFinish.startTimer === "function") {
        window.LAFinish.startTimer();
      }
    } catch (e) {}
    show("game");
    renderRound();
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

  startBtn.addEventListener("click", startGame);
  playAgainBtn.addEventListener("click", startGame);
  checkBtn.addEventListener("click", checkAnswer);
  clearBtn.addEventListener("click", clearSelection);

  document.addEventListener("keydown", function (e) {
    if (gameScreen.hidden) return;
    if (e.key === "Enter" && !checkBtn.disabled) {
      e.preventDefault();
      checkAnswer();
      return;
    }
    var n = Number(e.key);
    if (n >= 1 && n <= WH_BANK.length && !locked) {
      var chip = wordBank.querySelectorAll(".word-chip")[n - 1];
      if (chip) chip.click();
    }
  });
})();
