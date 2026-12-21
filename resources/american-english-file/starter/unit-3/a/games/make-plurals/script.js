/* Make Plurals (AEF Starter · Unit 3A) — Tactile Word Builder, Speed Quiz & Timed Mode
   Types:
   - "s"   : add -s               (pen -> pens, key -> keys)
   - "es"  : ch/sh/ss/s/x -> -es  (watch -> watches)
   - "ies" : consonant + y -> i+es (city -> cities) */
(function () {
  "use strict";

  var GAME_ID = "starter-3a-make-plurals";
  var RECORD_KEY = "mp-timed-record-3a";
  var TIMER_OPTIONS = [30, 60, 90, 120];

  var ITEMS = [
    { id: "pen",        base: "pen",        type: "s" },
    { id: "bag",        base: "bag",        type: "s" },
    { id: "book",       base: "book",       type: "s" },
    { id: "phone",      base: "phone",      type: "s" },
    { id: "key",        base: "key",        type: "s" },
    { id: "chair",      base: "chair",      type: "s" },
    { id: "desk",       base: "desk",       type: "s" },
    { id: "photo",      base: "photo",      type: "s" },
    { id: "watch",      base: "watch",      type: "es" },
    { id: "box",        base: "box",        type: "es" },
    { id: "class",      base: "class",      type: "es" },
    { id: "brush",      base: "brush",      type: "es" },
    { id: "bus",        base: "bus",        type: "es" },
    { id: "dish",       base: "dish",       type: "es" },
    { id: "glass",      base: "glass",      type: "es" },
    { id: "match",      base: "match",      type: "es" },
    { id: "city",       base: "city",       type: "ies" },
    { id: "country",    base: "country",    type: "ies" },
    { id: "baby",       base: "baby",       type: "ies" },
    { id: "dictionary", base: "dictionary", type: "ies" }
  ];

  var app = document.getElementById("game-app");
  if (!app) return;

  var phase = "menu";        // menu | play | done
  var playMode = "builder";  // builder | quiz | timed
  var countChoice = 20;      // 12 | 20
  var timedSeconds = 90;     // 30 | 60 | 90 | 120
  var order = [];
  var idx = 0;
  var doneCount = 0;
  var score = 0;
  var streak = 0;
  var bestStreak = 0;
  var mistakes = [];
  var locked = false;

  // Builder / Timed state
  var yChanged = false;
  var attached = null;       // "s" | "es" | null
  var showHint = false;
  var enterNext = true;
  var feedbackHtml = "";
  var feedbackKind = "";
  var dragEnd = null;

  // Quiz state
  var quizOptions = [];

  // Timed state
  var timeLeft = 90;
  var timerId = null;
  var isNewRecord = false;

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function current() { return ITEMS[order[idx]]; }

  function pluralOf(it) {
    if (it.type === "ies") return it.base.slice(0, -1) + "ies";
    if (it.type === "es") return it.base + "es";
    return it.base + "s";
  }

  function builtWord(it, swapY, end) {
    var stem = (swapY && it.base.slice(-1) === "y") ? it.base.slice(0, -1) + "i" : it.base;
    return stem + (end || "");
  }

  function ruleShort(it) {
    if (it.type === "ies") return "Consonant + y: drop y, add i + -es.";
    if (it.type === "es") return "Ends in ch, sh, ss, s, or x: add -es.";
    if (it.base.slice(-1) === "y") return "Vowel + y (e.g. ey): keep y and add -s.";
    return "Regular noun: just add -s.";
  }

  function makeQuizOptions(it) {
    var right = pluralOf(it);
    var d1, d2;
    if (it.type === "ies") {
      d1 = it.base + "s";
      d2 = it.base + "es";
    } else if (it.type === "es") {
      d1 = it.base + "s";
      d2 = it.base.slice(-1) === "s" ? it.base + "ses" : it.base + "ies";
    } else if (it.base.slice(-1) === "y") {
      d1 = it.base.slice(0, -1) + "ies";
      d2 = it.base + "es";
    } else {
      d1 = it.base + "es";
      d2 = it.base + it.base.slice(-1) + "s";
    }
    var uniq = [];
    [right, d1, d2].forEach(function (w) {
      if (uniq.indexOf(w) === -1) uniq.push(w);
    });
    if (uniq.length < 3) uniq.push(it.base + "ses");
    return shuffle(uniq.slice(0, 3));
  }

  function sfx(name) {
    try {
      if (window.LASfx && LASfx[name]) LASfx[name]();
    } catch (e) {}
  }

  function speak(text) {
    if (!text) return;
    if (window.MSVoice && window.MSVoice.speakWithFallback) { window.MSVoice.speakWithFallback(String(text), { rate: 0.92 }); return; }
    if (!("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(String(text));
      u.lang = "en-US";
      u.rate = 0.92;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  function getRecord(sec) {
    try {
      var v = localStorage.getItem(RECORD_KEY + "-" + (sec || timedSeconds));
      return v ? parseInt(v, 10) || 0 : 0;
    } catch (e) {
      return 0;
    }
  }

  function saveRecord(val, sec) {
    try {
      localStorage.setItem(RECORD_KEY + "-" + (sec || timedSeconds), String(val));
    } catch (e) {}
  }

  function stopTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function updateTimerDisplay() {
    var el = document.getElementById("mp-timer");
    if (!el) return;
    var m = Math.floor(timeLeft / 60);
    var s = timeLeft % 60;
    el.textContent = m > 0 ? m + ":" + (s < 10 ? "0" : "") + s : s + "s";
    el.classList.toggle("is-low", timeLeft <= 10);
  }

  function startTimer() {
    stopTimer();
    timeLeft = timedSeconds;
    updateTimerDisplay();
    timerId = setInterval(function () {
      timeLeft -= 1;
      if (timeLeft <= 5 && timeLeft > 0) sfx("click");
      updateTimerDisplay();
      if (timeLeft <= 0) {
        stopTimer();
        endTimed();
      }
    }, 1000);
  }

  function pickBalancedItems(limit) {
    if (limit >= ITEMS.length) return shuffle(ITEMS.map(function (_, i) { return i; }));
    var sList = shuffle(ITEMS.map(function (it, i) { return it.type === "s" && it.id !== "key" ? i : -1; }).filter(function (i) { return i >= 0; })).slice(0, 3);
    var keyIdx = ITEMS.findIndex(function (it) { return it.id === "key"; });
    if (keyIdx >= 0) sList.push(keyIdx);
    var esList = shuffle(ITEMS.map(function (it, i) { return it.type === "es" ? i : -1; }).filter(function (i) { return i >= 0; })).slice(0, 4);
    var iesList = shuffle(ITEMS.map(function (it, i) { return it.type === "ies" ? i : -1; }).filter(function (i) { return i >= 0; })).slice(0, 4);
    return shuffle(sList.concat(esList, iesList));
  }

  /* ---------- menu ---------- */
  function renderMenu() {
    stopTimer();
    phase = "menu";
    var savedInfo = "";
    try {
      if (window.LAStars && typeof LAStars.getStars === "function") {
        var st = LAStars.getStars(GAME_ID) || 0;
        var bestMs = typeof LAStars.getBestTime === "function" ? LAStars.getBestTime(GAME_ID) : 0;
        if (st > 0 || bestMs) {
          savedInfo = "Best: " + (st ? st + " ★" : "") + (st && bestMs ? " · " : "") + (bestMs ? Math.round(bestMs / 1000) + "s" : "");
        }
      }
    } catch (e) {}

    var secondPicker = playMode === "timed"
      ? '<div class="mp-seg-box">' +
          '<span class="mp-seg-lbl">Timer</span>' +
          '<div class="mp-seg mp-seg--4">' +
            TIMER_OPTIONS.map(function (sec) {
              var lbl = sec < 60 ? sec + "s" : (sec / 60) + "m";
              return '<button type="button" class="mp-topt' + (timedSeconds === sec ? " on" : "") + '" data-sec="' + sec + '">' + lbl + '</button>';
            }).join("") +
          '</div>' +
        '</div>'
      : '<div class="mp-seg-box">' +
          '<span class="mp-seg-lbl">Words</span>' +
          '<div class="mp-seg mp-seg--2">' +
            '<button type="button" id="len12" class="' + (countChoice === 12 ? "on" : "") + '">Quick 12</button>' +
            '<button type="button" id="len20" class="' + (countChoice === 20 ? "on" : "") + '">All 20</button>' +
          '</div>' +
        '</div>';

    var metaLine = playMode === "timed"
      ? "Best " + (timedSeconds < 60 ? timedSeconds + "s" : (timedSeconds / 60) + " min") + " score: <strong>" + getRecord(timedSeconds) + "</strong>"
      : countChoice + " nouns" + (savedInfo ? " · " + savedInfo : "");

    app.innerHTML =
      '<header class="mc-topbar">' +
        '<a class="mc-back" href="../" aria-label="Back to games">←</a>' +
        '<span class="mc-title">Make Plurals</span>' +
        '<span class="mc-badge">Unit 3A</span>' +
      '</header>' +
      '<section class="mc-start">' +
        '<div class="mp-hero" aria-hidden="true">+s / +es</div>' +
        '<h1>Make Plurals</h1>' +
        '<p class="mc-desc">Build the correct plural form for each noun.</p>' +
        '<ul class="mp-rules">' +
          '<li><span>Most nouns → add <b>-s</b></span><span class="ex">pen → pens</span></li>' +
          '<li><span>ch, sh, ss, s, x → add <b>-es</b></span><span class="ex">watch → watches</span></li>' +
          '<li><span>Consonant + y → <b>y → i + es</b></span><span class="ex">city → cities</span></li>' +
        '</ul>' +
        '<div class="mp-setup-stack">' +
          '<div class="mp-seg-box">' +
            '<span class="mp-seg-lbl">Mode</span>' +
            '<div class="mp-seg">' +
              '<button type="button" id="modeBuilder" class="' + (playMode === "builder" ? "on" : "") + '">Builder</button>' +
              '<button type="button" id="modeQuiz" class="' + (playMode === "quiz" ? "on" : "") + '">Speed Quiz</button>' +
              '<button type="button" id="modeTimed" class="' + (playMode === "timed" ? "on" : "") + '">Timed</button>' +
            '</div>' +
          '</div>' +
          secondPicker +
        '</div>' +
        '<button type="button" class="mc-btn" id="mp-start">Start game →</button>' +
        '<p class="mp-record">' + metaLine + '</p>' +
      '</section>';

    document.getElementById("modeBuilder").onclick = function () { sfx("click"); playMode = "builder"; renderMenu(); };
    document.getElementById("modeQuiz").onclick = function () { sfx("click"); playMode = "quiz"; renderMenu(); };
    document.getElementById("modeTimed").onclick = function () { sfx("click"); playMode = "timed"; renderMenu(); };
    var len12 = document.getElementById("len12");
    var len20 = document.getElementById("len20");
    if (len12) len12.onclick = function () { sfx("click"); countChoice = 12; renderMenu(); };
    if (len20) len20.onclick = function () { sfx("click"); countChoice = 20; renderMenu(); };
    app.querySelectorAll(".mp-topt").forEach(function (b) {
      b.onclick = function () { sfx("click"); timedSeconds = parseInt(b.getAttribute("data-sec"), 10); renderMenu(); };
    });
    document.getElementById("mp-start").onclick = function () { sfx("click"); start(); };
  }

  function start() {
    stopTimer();
    order = playMode === "timed" ? shuffle(ITEMS.map(function (_, i) { return i; })) : pickBalancedItems(countChoice);
    idx = 0;
    doneCount = 0;
    score = 0;
    streak = 0;
    bestStreak = 0;
    mistakes = [];
    isNewRecord = false;
    phase = "play";
    if (window.LAFinish) LAFinish.startTimer();
    loadItem();
    if (playMode === "timed") startTimer();
  }

  function loadItem() {
    enterNext = true;
    yChanged = false;
    attached = null;
    showHint = false;
    locked = false;
    feedbackHtml = "";
    feedbackKind = "";
    dragEnd = null;
    if (playMode === "quiz") quizOptions = makeQuizOptions(current());
    renderPlay();
  }

  function topBarHtml() {
    var streakHtml = streak >= 2 ? '<span>Streak <strong class="mp-streak-num">' + streak + '</strong></span>' : '';
    if (playMode === "timed") {
      return (
        '<header class="mc-topbar">' +
          '<a class="mc-back" href="../" aria-label="Back to games">←</a>' +
          '<span class="mc-title">Make Plurals</span>' +
          '<div class="mp-hud-meta">' +
            streakHtml +
            '<span>Score <strong>' + score + '</strong></span>' +
          '</div>' +
          '<span class="mp-timer-pill" id="mp-timer">' + timeLeft + 's</span>' +
        '</header>'
      );
    }
    var pct = Math.round((idx / order.length) * 100);
    return (
      '<header class="mc-topbar">' +
        '<a class="mc-back" href="../" aria-label="Back to games">←</a>' +
        '<span class="mc-title">Make Plurals</span>' +
        '<div class="mp-hud-meta">' +
          streakHtml +
          '<span>Score <strong>' + score + '/' + doneCount + '</strong></span>' +
        '</div>' +
        '<span class="mc-progress">' + (idx + 1) + ' / ' + order.length + '</span>' +
      '</header>' +
      '<div class="mp-track" aria-hidden="true"><i style="width:' + pct + '%"></i></div>'
    );
  }

  /* ---------- play (Builder & Timed) ---------- */
  function renderPlay() {
    if (playMode === "quiz") { renderQuiz(); return; }

    var it = current();
    var endsWithY = it.base.slice(-1) === "y";
    var stemHead = endsWithY ? it.base.slice(0, -1) : it.base;

    var stemHtml = '<span class="mp-stem">' + stemHead + '</span>';
    if (endsWithY) {
      if (yChanged) {
        stemHtml +=
          '<button type="button" class="mp-dropped-ghost" id="mp-dropped-y" title="Removed y — tap to keep y" aria-label="Removed y — tap to keep y"' + (locked || attached ? ' disabled' : '') + '>y</button>' +
          '<span class="mp-swap-i">i</span>';
      } else {
        stemHtml += '<button type="button" class="mp-end-letter" id="mp-y-btn" title="Tap to change y → i"' + (locked || attached ? ' disabled' : '') + '>y</button>';
      }
    }

    var endingSlot = attached
      ? '<button type="button" class="mp-ending is-filled" id="mp-ending"' + (locked ? ' disabled' : '') + '>' + attached + '</button>'
      : '<span class="mp-ending is-empty" id="mp-ending" aria-label="plural ending slot"></span>';

    var fb = feedbackHtml
      ? '<div class="mp-feedback-box"><div class="mp-fb-card ' + feedbackKind + '">' + feedbackHtml + '</div></div>'
      : '<div class="mp-feedback-box"></div>';

    var enterCls = enterNext ? " is-enter" : "";
    enterNext = false;

    var hintLine = showHint
      ? '<p class="mp-rule-hint">' + ruleShort(it) + '</p>'
      : '';

    var yControls = endsWithY
      ? '<div class="mp-transform-row">' +
          '<button type="button" class="mp-action-btn' + (yChanged ? ' is-active' : '') + '" id="act-y"' + (locked || attached ? ' disabled' : '') + '>' +
            (yChanged ? '↺ Keep y' : '✂️ Change y → i') +
          '</button>' +
        '</div>'
      : '';

    app.innerHTML =
      topBarHtml() +
      '<div class="mp-subbar">' +
        '<p class="mc-instruction">Check the ending, then add <strong>-s</strong> or <strong>-es</strong></p>' +
        '<div class="mp-mini-tools">' +
          '<button type="button" class="mp-mini-btn" id="mp-speak">🔊 Speak</button>' +
          '<button type="button" class="mp-mini-btn" id="mp-hint-btn">' + (showHint ? 'Hide hint' : '💡 Hint') + '</button>' +
        '</div>' +
      '</div>' +
      hintLine +
      '<div class="mp-stage' + enterCls + '">' +
        '<div class="mp-word" id="mp-word">' + stemHtml + endingSlot + '</div>' +
        fb +
        '<div class="mp-controls">' +
          yControls +
          '<div class="mp-tiles">' +
            '<button type="button" class="mp-tile" data-end="s" id="tile-s"' + (locked || attached ? ' disabled' : '') + '>+ -s</button>' +
            '<button type="button" class="mp-tile mp-tile--es" data-end="es" id="tile-es"' + (locked || attached ? ' disabled' : '') + '>+ -es</button>' +
          '</div>' +
        '</div>' +
        '<p class="mp-tip">Tap or drag an ending · Keys: S = -s · E = -es' + (endsWithY ? ' · Y = y → i' : '') + '</p>' +
      '</div>';

    if (playMode === "timed") updateTimerDisplay();

    document.getElementById("mp-speak").onclick = function () {
      speak(attached ? pluralOf(it) : it.base);
    };
    document.getElementById("mp-hint-btn").onclick = function () {
      sfx("click");
      showHint = !showHint;
      renderPlay();
    };

    var yBtn = document.getElementById("mp-y-btn");
    if (yBtn) {
      yBtn.onclick = function () {
        if (locked || attached) return;
        sfx("click");
        yBtn.classList.add("is-dropped");
        yChanged = true;
        setTimeout(renderPlay, 170);
      };
    }

    var droppedY = document.getElementById("mp-dropped-y");
    if (droppedY) {
      droppedY.onclick = function () {
        if (locked || attached) return;
        sfx("click");
        yChanged = false;
        renderPlay();
      };
    }

    var actY = document.getElementById("act-y");
    if (actY) {
      actY.onclick = function () {
        if (locked || attached) return;
        sfx("click");
        if (yChanged) {
          yChanged = false;
          renderPlay();
        } else {
          var yb = document.getElementById("mp-y-btn");
          yChanged = true;
          if (yb) {
            yb.classList.add("is-dropped");
            setTimeout(renderPlay, 170);
          } else {
            renderPlay();
          }
        }
      };
    }

    var wordEl = document.getElementById("mp-word");
    wordEl.addEventListener("pointerup", function () {
      if (locked || attached || !dragEnd) return;
      var end = dragEnd;
      dragEnd = null;
      attachEnding(end);
    });
    wordEl.addEventListener("dragover", function (e) { e.preventDefault(); });
    wordEl.addEventListener("drop", function (e) {
      e.preventDefault();
      if (locked || attached) return;
      var end = e.dataTransfer.getData("text/plain") || dragEnd;
      dragEnd = null;
      if (end) attachEnding(end);
    });

    app.querySelectorAll(".mp-tile").forEach(function (tile) {
      var end = tile.getAttribute("data-end");
      tile.addEventListener("pointerdown", function () {
        if (locked || attached) return;
        dragEnd = end;
      });
      tile.addEventListener("click", function () {
        if (locked || attached) return;
        dragEnd = null;
        tile.classList.add("is-press");
        sfx("click");
        setTimeout(function () { attachEnding(end); }, 100);
      });
      tile.draggable = true;
      tile.addEventListener("dragstart", function (e) {
        dragEnd = end;
        e.dataTransfer.setData("text/plain", end);
      });
    });
  }

  function attachEnding(end) {
    if (locked || attached) return;
    attached = end;
    sfx("pop");
    renderPlay();
    setTimeout(checkBuilder, 170);
  }

  function checkBuilder() {
    if (locked || !attached) return;
    locked = true;
    var it = current();
    var target = pluralOf(it);
    var built = builtWord(it, yChanged, attached);
    var ok = built === target;
    doneCount += 1;

    if (ok) {
      score += 1;
      streak += 1;
      if (streak > bestStreak) bestStreak = streak;
      sfx("correct");
      feedbackKind = "ok";
      feedbackHtml = '<span>✓ Correct! <strong>' + target + '</strong></span><span class="mp-fb-rule">' + ruleShort(it) + '</span>';
    } else {
      streak = 0;
      sfx("wrong");
      feedbackKind = "bad";
      feedbackHtml = '<span>✗ Not <s>' + built + '</s> → <strong>' + target + '</strong></span><span class="mp-fb-rule">' + ruleShort(it) + '</span>';
      mistakes.push({ prompt: it.base, yours: built, answer: target });
    }

    var wordEl = document.getElementById("mp-word");
    if (wordEl) wordEl.classList.add(ok ? "is-correct" : "is-wrong");
    var fbBox = app.querySelector(".mp-feedback-box");
    if (fbBox) fbBox.innerHTML = '<div class="mp-fb-card ' + feedbackKind + '">' + feedbackHtml + '</div>';

    setTimeout(function () {
      if (playMode === "timed") {
        if (timeLeft <= 0) return;
        if (idx < order.length - 1) idx += 1;
        else { order = shuffle(ITEMS.map(function (_, i) { return i; })); idx = 0; }
        loadItem();
      } else {
        idx += 1;
        if (idx >= order.length) finish();
        else loadItem();
      }
    }, ok ? 780 : 1350);
  }

  /* ---------- quiz mode ---------- */
  function renderQuiz() {
    var it = current();
    var enterCls = enterNext ? " is-enter" : "";
    enterNext = false;

    app.innerHTML =
      topBarHtml() +
      '<div class="mp-subbar">' +
        '<p class="mc-instruction">Pick the correct plural spelling</p>' +
        '<div class="mp-mini-tools">' +
          '<button type="button" class="mp-mini-btn" id="mp-speak">🔊 Speak</button>' +
        '</div>' +
      '</div>' +
      '<div class="mp-stage' + enterCls + '">' +
        '<div class="mp-quiz-card">' +
          '<span class="mp-quiz-base">' + it.base + '</span>' +
        '</div>' +
        '<div class="mp-quiz-opts">' +
          quizOptions.map(function (opt, i) {
            return '<button type="button" class="mp-quiz-opt" data-opt="' + opt + '">' + (i + 1) + '. ' + opt + '</button>';
          }).join("") +
        '</div>' +
        '<div class="mp-feedback-box"></div>' +
        '<p class="mp-tip">Tap an option or press 1, 2, or 3</p>' +
      '</div>';

    document.getElementById("mp-speak").onclick = function () { speak(it.base); };
    app.querySelectorAll(".mp-quiz-opt").forEach(function (b) {
      b.onclick = function () { checkQuiz(b.getAttribute("data-opt")); };
    });
  }

  function checkQuiz(chosen) {
    if (locked) return;
    locked = true;
    var it = current();
    var target = pluralOf(it);
    var ok = chosen === target;
    doneCount += 1;

    app.querySelectorAll(".mp-quiz-opt").forEach(function (b) {
      var val = b.getAttribute("data-opt");
      b.disabled = true;
      if (val === target) b.classList.add("is-ok");
      else if (val === chosen && !ok) b.classList.add("is-bad");
      else b.classList.add("is-dim");
    });

    var fbBox = app.querySelector(".mp-feedback-box");
    if (ok) {
      score += 1;
      streak += 1;
      if (streak > bestStreak) bestStreak = streak;
      sfx("correct");
      if (fbBox) fbBox.innerHTML = '<div class="mp-fb-card ok"><span>✓ ' + target + '</span><span class="mp-fb-rule">' + ruleShort(it) + '</span></div>';
    } else {
      streak = 0;
      sfx("wrong");
      mistakes.push({ prompt: it.base, yours: chosen, answer: target });
      if (fbBox) fbBox.innerHTML = '<div class="mp-fb-card bad"><span>✗ ' + target + '</span><span class="mp-fb-rule">' + ruleShort(it) + '</span></div>';
    }

    setTimeout(function () {
      idx += 1;
      if (idx >= order.length) finish();
      else loadItem();
    }, ok ? 820 : 1350);
  }

  /* ---------- keyboard ---------- */
  document.addEventListener("keydown", function (e) {
    if (phase !== "play" || locked) return;
    if (playMode === "quiz") {
      if (e.key === "1" || e.key === "2" || e.key === "3") {
        var opts = app.querySelectorAll(".mp-quiz-opt");
        var b = opts[parseInt(e.key, 10) - 1];
        if (b && !b.disabled) b.click();
      }
      return;
    }
    if (attached) return;
    var k = e.key.toLowerCase();
    if (k === "s" || e.key === "1") {
      var ts = document.getElementById("tile-s");
      if (ts) ts.click();
    } else if (k === "e" || e.key === "2") {
      var te = document.getElementById("tile-es");
      if (te) te.click();
    } else if (k === "y" || k === "r") {
      var ay = document.getElementById("act-y");
      if (ay) ay.click();
    }
  });

  /* ---------- finish ---------- */
  function endTimed() {
    locked = true;
    phase = "done";
    var best = getRecord(timedSeconds);
    isNewRecord = score > best;
    if (isNewRecord) {
      saveRecord(score, timedSeconds);
      best = score;
    }
    sfx("win");
    if (window.LAStars) {
      try {
        LAStars.recordPlay(GAME_ID);
        var tStars = score >= 18 ? 3 : score >= 12 ? 2 : score >= 6 ? 1 : 0;
        if (tStars > 0) LAStars.save(GAME_ID, tStars);
      } catch (e) {}
    }

    var timeLabel = timedSeconds < 60 ? timedSeconds + "s" : (timedSeconds / 60) + " min";
    app.innerHTML =
      '<header class="mc-topbar">' +
        '<a class="mc-back" href="../" aria-label="Back to games">←</a>' +
        '<span class="mc-title">Make Plurals</span>' +
        '<span class="mc-badge">Timed</span>' +
      '</header>' +
      '<section class="mc-start">' +
        '<div class="mp-hero" aria-hidden="true">' + (isNewRecord ? "🏆" : "⏱️") + '</div>' +
        '<h1>' + (isNewRecord ? "New Record!" : "Time's Up!") + '</h1>' +
        '<p class="mp-final-score">You made <strong>' + score + '</strong> plural' + (score === 1 ? "" : "s") + '</p>' +
        '<p class="mp-record">' + timeLabel + ' · Best: <strong>' + best + '</strong>' + (bestStreak >= 2 ? ' · Best streak: ' + bestStreak : '') + '</p>' +
        '<div class="mp-done-actions">' +
          '<button type="button" class="mc-btn" id="mp-again">Play Again</button>' +
          '<button type="button" class="mc-btn mc-btn--ghost" id="mp-menu">Modes</button>' +
        '</div>' +
      '</section>';

    document.getElementById("mp-again").onclick = function () { sfx("click"); start(); };
    document.getElementById("mp-menu").onclick = function () { sfx("click"); renderMenu(); };
  }

  function finish() {
    phase = "done";
    sfx("win");
    var total = order.length;
    var acc = total ? Math.round((score / total) * 100) : 0;
    var stars = acc >= 90 ? 3 : acc >= 70 ? 2 : acc >= 40 ? 1 : 0;

    if (window.LAFinish) {
      var timeMs = LAFinish.stopTimer();
      LAFinish.show({
        gameId: GAME_ID,
        gameName: "Make Plurals",
        category: "grammar",
        unit: "Unit 3A",
        score: score,
        total: total,
        stars: stars,
        timeMs: timeMs,
        mistakes: mistakes,
        onAgain: function () { start(); },
        onModes: function () { renderMenu(); },
        backHref: "../",
        save: true
      });
      return;
    }

    app.innerHTML =
      '<section class="mc-start">' +
        '<h1>Done!</h1>' +
        '<p class="mc-desc">Score: ' + score + ' / ' + total + (bestStreak >= 2 ? ' · Best streak: ' + bestStreak : '') + '</p>' +
        '<button type="button" class="mc-btn" id="mp-again">Play again</button>' +
      '</section>';
    document.getElementById("mp-again").onclick = function () { start(); };
  }

  renderMenu();
})();
