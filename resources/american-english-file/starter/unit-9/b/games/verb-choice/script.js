/* Choose the Verb — simple present vs present continuous · Starter Unit 9B */
(function () {
  "use strict";

  var GAME_ID = "starter-9b-verb-choice";

  var ITEMS = [
    { before: "I usually", after: "to work by bus.", options: ["go", "am going"], correct: "go" },
    { before: "Look! The baby", after: ".", options: ["cries", "is crying"], correct: "is crying" },
    { before: "My brother", after: "soccer every Saturday.", options: ["plays", "is playing"], correct: "plays" },
    { before: "We", after: "dinner now.", options: ["have", "are having"], correct: "are having" },
    { before: "She usually", after: "jeans.", options: ["wears", "is wearing"], correct: "wears" },
    { before: "Listen! Someone", after: "the piano.", options: ["plays", "is playing"], correct: "is playing" },
    { before: "They", after: "in Tehran.", options: ["live", "are living"], correct: "live" },
    { before: "I", after: "TV at the moment.", options: ["watch", "am watching"], correct: "am watching" },
    { before: "He", after: "coffee every morning.", options: ["drinks", "is drinking"], correct: "drinks" },
    { before: "The students", after: "their homework now.", options: ["do", "are doing"], correct: "are doing" },
    { before: "Oh no! It", after: "and I don't have my umbrella.", options: ["rains", "is raining"], correct: "is raining" },
    { before: "My father and I", after: "dinner together every week.", options: ["have", "are having"], correct: "have" },
    { before: "Maya and Jack are on vacation this week. They", after: "in Canada.", options: ["ski", "are skiing"], correct: "are skiing" },
    { before: "A: Hi, Sam.", after: "the basketball game on TV?", options: ["Do you watch", "Are you watching"], correct: "Are you watching" },
    { before: "B: No, I", after: "my Spanish homework.", options: ["do", "am doing"], correct: "am doing" },
    { before: "I always", after: "late, and I never have time for breakfast.", options: ["get up", "am getting up"], correct: "get up" },
    { before: "I always get up late, and I never", after: "time for breakfast.", options: ["have", "am having"], correct: "have" },
    { before: "My sister", after: "in Thailand right now.", options: ["travels", "is traveling"], correct: "is traveling" },
    { before: "A: What time", after: "to bed?", options: ["do you usually go", "are you usually going"], correct: "do you usually go" },
    { before: "Look. That's my brother over there. Can you see him? He", after: "a blue hat.", options: ["wears", "is wearing"], correct: "is wearing" },
    { before: "A: Hello, Nick. Where", after: "?", options: ["do you go", "are you going"], correct: "are you going" },
    { before: "B: To the gym. I always", after: "on Tuesdays.", options: ["go", "am going"], correct: "go" }
  ];

  var startScreen = document.getElementById("startScreen");
  var playScreen = document.getElementById("playScreen");
  var sentenceText = document.getElementById("sentenceText");
  var sentenceCard = document.getElementById("sentenceCard");
  var optionsEl = document.getElementById("options");
  var feedback = document.getElementById("feedback");
  var progressLabel = document.getElementById("progressLabel");
  var progressFill = document.getElementById("progressFill");
  var scorePill = document.getElementById("scorePill");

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

  function restartAnim(el, cls) {
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function clearTimer() {
    if (advanceTimer) {
      clearTimeout(advanceTimer);
      advanceTimer = null;
    }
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

    sentenceCard.className = "vc-card";
    sentenceText.innerHTML =
      escapeHtml(item.before) +
      ' <span class="vc-blank" id="blank">····</span> ' +
      escapeHtml(item.after);

    feedback.textContent = "";
    feedback.className = "vc-feedback";

    var opts = shuffle(item.options.slice());
    optionsEl.className = "vc-options";
    restartAnim(sentenceCard, "anim-in");
    restartAnim(optionsEl, "anim-in");
    optionsEl.innerHTML = opts
      .map(function (opt, idx) {
        return (
          '<button type="button" class="vc-opt" data-opt="' +
          escapeAttr(opt) +
          '">' +
          '<span class="vc-key-num" aria-hidden="true">' + (idx + 1) + '</span>' +
          '<span class="vc-opt-label">' + escapeHtml(opt) + '</span>' +
          "</button>"
        );
      })
      .join("");

    optionsEl.querySelectorAll(".vc-opt").forEach(function (btn) {
      btn.addEventListener("click", function () {
        onChoose(btn.getAttribute("data-opt"), btn);
      });
    });
  }

  function onChoose(chosen, btn) {
    if (locked) return;
    locked = true;

    var item = ITEMS[order[index]];
    var ok = chosen === item.correct;
    var blank = document.getElementById("blank");
    var buttons = optionsEl.querySelectorAll(".vc-opt");

    restartAnim(btn, "opt-pop");

    buttons.forEach(function (b) {
      b.disabled = true;
      var val = b.getAttribute("data-opt");
      if (val === item.correct) b.classList.add("is-correct");
      else if (b === btn && !ok) b.classList.add("is-wrong");
      else b.classList.add("is-dim");
    });

    if (ok) {
      sfx("ok");
      score += 1;
      scorePill.textContent = String(score);
      restartAnim(scorePill, "score-bump");
      if (blank) {
        blank.textContent = item.correct;
        blank.classList.add("filled-ok");
        restartAnim(blank, "blank-fill");
      }
      sentenceCard.classList.add("is-correct");
      feedback.textContent = "✓ Correct!";
      feedback.className = "vc-feedback ok feedback-in";
      if (window.U9B && U9B.burst) U9B.burst(btn, ["✨", "⭐", "✍️"]);
      advanceTimer = setTimeout(next, 750);
    } else {
      sfx("bad");
      mistakes.push({
        prompt: item.before + " ___ " + item.after,
        yours: chosen,
        answer: item.correct
      });
      sentenceCard.classList.add("is-wrong");
      feedback.textContent = "Answer: " + item.correct;
      feedback.className = "vc-feedback bad feedback-in";
      advanceTimer = setTimeout(next, 1400);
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
    feedback.textContent = "Done! Score: " + score + " / " + total;
    feedback.className = "vc-feedback ok feedback-in";
    advanceTimer = setTimeout(showStart, 2200);
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escapeAttr(s) {
    return escapeHtml(s).replace(/'/g, "&#39;");
  }

  document.getElementById("startBtn").addEventListener("click", start);
  document.getElementById("exitBtn").addEventListener("click", function () {
    clearTimer();
    showStart();
  });

  document.addEventListener("keydown", function (e) {
    if (playScreen.classList.contains("hidden") || locked) return;
    if (e.key === "1" || e.key === "2") {
      var idx = Number(e.key) - 1;
      var btns = optionsEl.querySelectorAll(".vc-opt");
      if (btns[idx] && !btns[idx].disabled) {
        e.preventDefault();
        btns[idx].click();
      }
    }
  });
})();
