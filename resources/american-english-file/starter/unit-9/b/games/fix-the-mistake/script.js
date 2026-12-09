/* Fix the Mistake — correct the present simple / continuous error · Starter Unit 9B */
(function () {
  "use strict";

  var GAME_ID = "starter-9b-fix-the-mistake";

  var ITEMS = [
    {
      wrong: "She is usually going to work by bus.",
      answers: [
        "She usually goes to work by bus.",
        "She usually goes to work by bus"
      ],
      display: "She usually goes to work by bus."
    },
    {
      wrong: "I am drink coffee every morning.",
      answers: [
        "I drink coffee every morning.",
        "I drink coffee every morning"
      ],
      display: "I drink coffee every morning."
    },
    {
      wrong: "They play football now.",
      answers: [
        "They are playing football now.",
        "They are playing football now",
        "They're playing football now.",
        "They're playing football now",
        "They are playing soccer now.",
        "They are playing soccer now"
      ],
      display: "They are playing football now."
    },
    {
      wrong: "He is watching TV every evening.",
      answers: [
        "He watches TV every evening.",
        "He watches TV every evening",
        "He watches television every evening.",
        "He watches television every evening"
      ],
      display: "He watches TV every evening."
    },
    {
      wrong: "We are study English at the moment.",
      answers: [
        "We are studying English at the moment.",
        "We are studying English at the moment",
        "We're studying English at the moment.",
        "We're studying English at the moment"
      ],
      display: "We are studying English at the moment."
    },
    {
      wrong: "My mother cook dinner every day.",
      answers: [
        "My mother cooks dinner every day.",
        "My mother cooks dinner every day"
      ],
      display: "My mother cooks dinner every day."
    }
  ];

  var startScreen = document.getElementById("startScreen");
  var playScreen = document.getElementById("playScreen");
  var wrongText = document.getElementById("wrongText");
  var sentenceCard = document.getElementById("sentenceCard");
  var answerInput = document.getElementById("answerInput");
  var checkBtn = document.getElementById("checkBtn");
  var feedback = document.getElementById("feedback");
  var progressLabel = document.getElementById("progressLabel");
  var progressFill = document.getElementById("progressFill");
  var scorePill = document.getElementById("scorePill");
  var inputRow = document.querySelector(".fm-input-row");

  var order = [];
  var index = 0;
  var score = 0;
  var mistakes = [];
  var locked = false;
  var advanceTimer = null;

  function sfx(kind) {
    var U = window.U9B && window.U9B.sfx;
    if (U) {
      if (kind === "ok") return U.ok();
      if (kind === "bad") return U.bad();
      if (kind === "win") return U.win();
      return U.tap();
    }
    try {
      if (window.LASfx) {
        if (kind === "ok" && LASfx.correct) LASfx.correct();
        else if (kind === "bad" && LASfx.wrong) LASfx.wrong();
        else if (kind === "win" && LASfx.win) LASfx.win();
      }
    } catch (_) {}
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

  function clearTimer() {
    if (advanceTimer) {
      clearTimeout(advanceTimer);
      advanceTimer = null;
    }
  }

  function restartAnim(el, cls) {
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }

  function normalize(s) {
    return String(s || "")
      .trim()
      .toLowerCase()
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/\s+/g, " ")
      .replace(/[.!?]+\s*$/g, "")
      .trim();
  }

  function isCorrect(input, item) {
    var n = normalize(input);
    if (!n) return false;
    return item.answers.some(function (a) {
      return normalize(a) === n;
    });
  }

  function showStart() {
    clearTimer();
    locked = false;
    startScreen.classList.remove("hidden");
    playScreen.classList.add("hidden");
  }

  function start() {
    clearTimer();
    order = shuffle(ITEMS.map(function (_, i) { return i; }));
    index = 0;
    score = 0;
    mistakes = [];
    locked = false;
    scorePill.textContent = "0";
    startScreen.classList.add("hidden");
    playScreen.classList.remove("hidden");
    if (window.LAFinish) LAFinish.startTimer();
    loadItem();
  }

  function loadItem() {
    locked = false;
    clearTimer();
    var item = ITEMS[order[index]];
    progressLabel.textContent = (index + 1) + " / " + order.length;
    if (progressFill) progressFill.style.width = Math.round(((index + 1) / order.length) * 100) + "%";
    scorePill.textContent = String(score);

    sentenceCard.className = "fm-card";
    wrongText.textContent = item.wrong;

    feedback.innerHTML = "";
    feedback.className = "fm-feedback";

    answerInput.value = "";
    answerInput.disabled = false;
    answerInput.className = "fm-input";
    checkBtn.disabled = true;
    if (inputRow) inputRow.className = "fm-input-row";
    restartAnim(sentenceCard, "anim-in");
    if (inputRow) restartAnim(inputRow, "anim-in");

    setTimeout(function () {
      try { answerInput.focus({ preventScroll: true }); } catch (e) {}
    }, 80);
  }

  function check() {
    if (locked) return;
    var item = ITEMS[order[index]];
    var val = answerInput.value;
    if (!val.trim()) return;

    locked = true;
    answerInput.disabled = true;
    checkBtn.disabled = true;
    restartAnim(checkBtn, "opt-pop");

    var ok = isCorrect(val, item);

    if (ok) {
      sfx("ok");
      score += 1;
      scorePill.textContent = String(score);
      restartAnim(scorePill, "score-bump");
      answerInput.className = "fm-input is-ok";
      sentenceCard.classList.add("is-correct");
      feedback.innerHTML = '<span class="fm-answer-label">Correct!</span>';
      feedback.className = "fm-feedback ok feedback-in";
      if (window.U9B && U9B.burst) U9B.burst(sentenceCard, ["✨", "🔧", "⭐"]);
      advanceTimer = setTimeout(next, 850);
    } else {
      sfx("bad");
      mistakes.push({
        prompt: item.wrong,
        yours: val.trim(),
        answer: item.display
      });
      answerInput.className = "fm-input is-bad";
      sentenceCard.classList.add("is-wrong");
      feedback.innerHTML =
        '<span class="fm-answer-label">Answer:</span> <span class="fm-answer-word">' +
        escapeHtml(item.display) +
        "</span>";
      feedback.className = "fm-feedback bad feedback-in";
      advanceTimer = setTimeout(next, 1650);
    }
  }

  function next() {
    clearTimer();
    if (index + 1 >= order.length) {
      finish();
      return;
    }
    index += 1;
    loadItem();
  }

  function finish() {
    clearTimer();
    sfx("win");
    if (window.U9B && U9B.celebrate) U9B.celebrate();
    var total = order.length;
    if (window.LAFinish) {
      var timeMs = LAFinish.stopTimer();
      LAFinish.show({
        gameId: GAME_ID,
        score: score,
        total: Math.max(total, 1),
        timeMs: timeMs,
        mistakes: mistakes,
        onAgain: start,
        onModes: showStart,
        backHref: "../",
        save: true
      });
      return;
    }
    if (window.LAStars) {
      try {
        var acc = Math.round((score / total) * 100);
        LAStars.recordPlay(GAME_ID);
        LAStars.saveFromAccuracy(GAME_ID, acc);
      } catch (e) {}
    }
    feedback.innerHTML = '<span class="fm-answer-label">Complete! Score:</span> <span class="fm-answer-word">' + score + " / " + total + "</span>";
    feedback.className = "fm-feedback ok feedback-in";
    advanceTimer = setTimeout(showStart, 2200);
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  document.getElementById("startBtn").addEventListener("click", start);
  document.getElementById("exitBtn").addEventListener("click", function () {
    clearTimer();
    showStart();
  });
  checkBtn.addEventListener("click", check);
  answerInput.addEventListener("input", function () {
    if (locked) return;
    checkBtn.disabled = !answerInput.value.trim();
    answerInput.className = "fm-input";
    feedback.innerHTML = "";
    feedback.className = "fm-feedback";
  });
  answerInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      e.preventDefault();
      if (!locked && answerInput.value.trim()) check();
    }
  });
})();
