/* Add -ing (Teen2Teen 2 · Unit 1) — Tactile Word Builder & Speed Quiz
   Types:
   - "e"     : verb ends in e   -> drop final e, then add -ing  (dance -> danc + ing)
   - "cvc"   : one vowel + one consonant -> double last letter, then add -ing (stop -> stop + p + ing)
   - "plain" : everything else  -> keep as is, add -ing (play -> play + ing) */
(function () {
  "use strict";

  var GAME_ID = "t2t2-u1-add-ing";

  var ITEMS = [
    { id: "dance",     base: "dance",     type: "e" },
    { id: "practice",  base: "practice",  type: "e" },
    { id: "ride",      base: "ride",      type: "e" },
    { id: "drive",     base: "drive",     type: "e" },
    { id: "write",     base: "write",     type: "e" },
    { id: "use",       base: "use",       type: "e" },
    { id: "have",      base: "have",      type: "e" },
    { id: "bike-ride", base: "bike ride", type: "e" },
    { id: "swim",      base: "swim",      type: "cvc" },
    { id: "stop",      base: "stop",      type: "cvc" },
    { id: "run",       base: "run",       type: "cvc" },
    { id: "get",       base: "get",       type: "cvc" },
    { id: "put",       base: "put",       type: "cvc" },
    { id: "sit",       base: "sit",       type: "cvc" },
    { id: "listen",    base: "listen",    type: "plain" },
    { id: "sing",      base: "sing",      type: "plain" },
    { id: "draw",      base: "draw",      type: "plain" },
    { id: "play",      base: "play",      type: "plain" },
    { id: "go",        base: "go",        type: "plain" },
    { id: "cook",      base: "cook",      type: "plain" },
    { id: "look",      base: "look",      type: "plain" },
    { id: "meet",      base: "meet",      type: "plain" },
    { id: "buy",       base: "buy",       type: "plain" },
    { id: "cry",       base: "cry",       type: "plain" },
    { id: "finish",    base: "finish",    type: "plain" }
  ];

  var app = document.getElementById("game-app");
  if (!app) return;

  var phase = "menu";        // menu | play | done
  var playMode = "builder";  // builder | quiz
  var countChoice = 25;      // 12 | 25
  var order = [];
  var idx = 0;
  var score = 0;
  var streak = 0;
  var bestStreak = 0;
  var mistakes = [];
  var locked = false;

  // Builder state
  var stemAction = "keep";   // keep | drop | double
  var attached = false;
  var showHint = false;
  var enterNext = true;
  var feedbackHtml = "";
  var feedbackKind = "";

  // Quiz state
  var quizOptions = [];

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function current() { return ITEMS[order[idx]]; }

  function ingWord(it) {
    if (it.type === "e") return it.base.slice(0, -1) + "ing";
    if (it.type === "cvc") return it.base + it.base.slice(-1) + "ing";
    return it.base + "ing";
  }

  function builtWord(it, action) {
    if (action === "drop") return it.base.slice(0, -1) + "ing";
    if (action === "double") return it.base + it.base.slice(-1) + "ing";
    return it.base + "ing";
  }

  function ruleShort(it) {
    if (it.type === "e") return "Ends in silent -e: drop the e + -ing.";
    if (it.type === "cvc") return "Short vowel + 1 consonant: double \"" + it.base.slice(-1) + "\" + -ing.";
    return "Keep the base verb as it is + -ing.";
  }

  function makeQuizOptions(it) {
    var right = ingWord(it);
    var last = it.base.slice(-1);
    var d1, d2;
    if (it.type === "e") {
      d1 = it.base + "ing";
      d2 = it.base + "eing";
      if (d2 === d1) d2 = it.base.slice(0, -1) + it.base.slice(-2, -1) + "ing";
    } else if (it.type === "cvc") {
      d1 = it.base + "ing";
      d2 = it.base + last + last + "ing";
    } else {
      d1 = it.base + last + "ing";
      d2 = it.base.slice(0, -1) + "ing";
    }
    var uniq = [];
    [right, d1, d2].forEach(function (w) {
      if (uniq.indexOf(w) === -1) uniq.push(w);
    });
    if (uniq.length < 3) uniq.push(it.base + "eing");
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

  function pickBalancedItems(limit) {
    if (limit >= ITEMS.length) return shuffle(ITEMS.map(function (_, i) { return i; }));
    var es = shuffle(ITEMS.map(function (it, i) { return it.type === "e" ? i : -1; }).filter(function (i) { return i >= 0; })).slice(0, 4);
    var cvcs = shuffle(ITEMS.map(function (it, i) { return it.type === "cvc" ? i : -1; }).filter(function (i) { return i >= 0; })).slice(0, 4);
    var plains = shuffle(ITEMS.map(function (it, i) { return it.type === "plain" ? i : -1; }).filter(function (i) { return i >= 0; })).slice(0, 4);
    return shuffle(es.concat(cvcs, plains));
  }

  /* ---------- menu ---------- */
  function renderMenu() {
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

    app.innerHTML =
      '<header class="mc-topbar">' +
        '<a class="mc-back" href="../" aria-label="Back to games">←</a>' +
        '<span class="mc-title">Add -ing</span>' +
        '<span class="mc-badge">Unit 1</span>' +
      '</header>' +
      '<section class="mc-start">' +
        '<div class="ing-hero" aria-hidden="true">+ing</div>' +
        '<h1>Add -ing</h1>' +
        '<p class="mc-desc">Build the correct <strong>-ing</strong> spelling for each verb.</p>' +
        '<ul class="mp-rules">' +
          '<li><span>Most verbs → just add -ing</span><span class="ex">play → playing</span></li>' +
          '<li><span>Ends in -e → drop -e, add -ing</span><span class="ex">dance → dancing</span></li>' +
          '<li><span>1 vowel + 1 consonant → double it</span><span class="ex">stop → stopping</span></li>' +
        '</ul>' +
        '<div class="ing-setup-row">' +
          '<div class="ing-seg-box">' +
            '<span class="ing-seg-lbl">Mode</span>' +
            '<div class="ing-seg">' +
              '<button type="button" id="modeBuilder" class="' + (playMode === "builder" ? "on" : "") + '">Builder</button>' +
              '<button type="button" id="modeQuiz" class="' + (playMode === "quiz" ? "on" : "") + '">Speed Quiz</button>' +
            '</div>' +
          '</div>' +
          '<div class="ing-seg-box">' +
            '<span class="ing-seg-lbl">Verbs</span>' +
            '<div class="ing-seg">' +
              '<button type="button" id="len12" class="' + (countChoice === 12 ? "on" : "") + '">Quick 12</button>' +
              '<button type="button" id="len25" class="' + (countChoice === 25 ? "on" : "") + '">All 25</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<button type="button" class="mc-btn" id="ing-start">Start game →</button>' +
        '<p class="mp-record">' + countChoice + ' verbs' + (savedInfo ? ' · ' + savedInfo : '') + '</p>' +
      '</section>';

    document.getElementById("modeBuilder").onclick = function () { sfx("click"); playMode = "builder"; renderMenu(); };
    document.getElementById("modeQuiz").onclick = function () { sfx("click"); playMode = "quiz"; renderMenu(); };
    document.getElementById("len12").onclick = function () { sfx("click"); countChoice = 12; renderMenu(); };
    document.getElementById("len25").onclick = function () { sfx("click"); countChoice = 25; renderMenu(); };
    document.getElementById("ing-start").onclick = function () { sfx("click"); start(); };
  }

  function start() {
    order = pickBalancedItems(countChoice);
    idx = 0;
    score = 0;
    streak = 0;
    bestStreak = 0;
    mistakes = [];
    phase = "play";
    if (window.LAFinish) LAFinish.startTimer();
    loadItem();
  }

  function loadItem() {
    enterNext = true;
    stemAction = "keep";
    attached = false;
    showHint = false;
    locked = false;
    feedbackHtml = "";
    feedbackKind = "";
    if (playMode === "quiz") quizOptions = makeQuizOptions(current());
    renderPlay();
  }

  function topBarHtml() {
    var pct = Math.round((idx / order.length) * 100);
    var streakHtml = streak >= 2 ? '<span>Streak <strong class="ing-streak-num">' + streak + '</strong></span>' : '';
    return (
      '<header class="mc-topbar">' +
        '<a class="mc-back" href="../" aria-label="Back to games">←</a>' +
        '<span class="mc-title">Add -ing</span>' +
        '<div class="ing-hud-meta">' +
          streakHtml +
          '<span>Score <strong>' + score + '/' + idx + '</strong></span>' +
        '</div>' +
        '<span class="mc-progress">' + (idx + 1) + ' / ' + order.length + '</span>' +
      '</header>' +
      '<div class="ing-track" aria-hidden="true"><i style="width:' + pct + '%"></i></div>'
    );
  }

  /* ---------- play ---------- */
  function renderPlay() {
    if (playMode === "quiz") { renderQuiz(); return; }

    var it = current();
    var stemHead = it.base.slice(0, -1);
    var lastChar = it.base.slice(-1);

    var stemHtml = '<span class="mp-stem">' + stemHead + '</span>';
    if (stemAction === "drop") {
      stemHtml += '<button type="button" class="ing-dropped-ghost" id="ing-dropped-letter" title="Removed — tap to keep" aria-label="Removed ' + lastChar + ' — tap to keep"' + (locked || attached ? ' disabled' : '') + '>' + lastChar + '</button>';
    } else if (stemAction === "double") {
      stemHtml += '<button type="button" class="ing-end-letter" id="ing-letter" title="Tap to reset ending"' + (locked || attached ? ' disabled' : '') + '>' + lastChar + '</button>';
      stemHtml += '<span class="ing-double-letter">' + lastChar + '</span>';
    } else {
      stemHtml += '<button type="button" class="ing-end-letter" id="ing-letter" title="Tap ending letter"' + (locked || attached ? ' disabled' : '') + '>' + lastChar + '</button>';
    }

    var endingSlot = attached
      ? '<span class="mp-ending is-filled">ing</span>'
      : '<span class="mp-ending is-empty" aria-label="-ing slot"></span>';

    var fb = feedbackHtml
      ? '<div class="ing-feedback-box"><div class="ing-fb-card ' + feedbackKind + '">' + feedbackHtml + '</div></div>'
      : '<div class="ing-feedback-box"></div>';

    var enterCls = enterNext ? " is-enter" : "";
    enterNext = false;

    var hintLine = showHint
      ? '<p class="ing-rule-hint">' + ruleShort(it) + '</p>'
      : '';

    app.innerHTML =
      topBarHtml() +
      '<div class="ing-subbar">' +
        '<p class="mc-instruction">Check the ending, then add <strong>-ing</strong></p>' +
        '<div class="ing-mini-tools">' +
          '<button type="button" class="ing-mini-btn" id="ing-speak">🔊 Speak</button>' +
          '<button type="button" class="ing-mini-btn" id="ing-hint-btn">' + (showHint ? 'Hide hint' : '💡 Hint') + '</button>' +
        '</div>' +
      '</div>' +
      hintLine +
      '<div class="mp-stage' + enterCls + '">' +
        '<div class="mp-word" id="ing-word">' + stemHtml + endingSlot + '</div>' +
        fb +
        '<div class="ing-controls">' +
          '<div class="ing-transform-row">' +
            '<button type="button" class="ing-action-btn' + (stemAction === "drop" ? " is-active" : "") + '" id="act-drop"' + (locked || attached ? ' disabled' : '') + '>✂️ Drop -' + lastChar + '</button>' +
            '<button type="button" class="ing-action-btn' + (stemAction === "double" ? " is-active" : "") + '" id="act-double"' + (locked || attached ? ' disabled' : '') + '>×2 Double ' + lastChar + '</button>' +
            (stemAction !== "keep" ? '<button type="button" class="ing-action-btn" id="act-reset"' + (locked || attached ? ' disabled' : '') + '>↺ Keep ' + it.base + '</button>' : '') +
          '</div>' +
          '<div class="mp-tiles">' +
            '<button type="button" class="mp-tile" id="ing-tile"' + (locked || attached ? ' disabled' : '') + '>+ -ing</button>' +
          '</div>' +
        '</div>' +
        '<p class="mp-tip">Shortcuts: D = drop · 2 = double · Enter = + -ing</p>' +
      '</div>';

    document.getElementById("ing-speak").onclick = function () {
      speak(attached ? ingWord(it) : it.base);
    };
    document.getElementById("ing-hint-btn").onclick = function () {
      sfx("click");
      showHint = !showHint;
      renderPlay();
    };

    var letterBtn = document.getElementById("ing-letter");
    if (letterBtn) {
      letterBtn.onclick = function () {
        if (locked || attached) return;
        sfx("click");
        if (stemAction === "double") {
          stemAction = "keep";
          renderPlay();
        } else if (it.type === "e") {
          letterBtn.classList.add("is-dropped");
          stemAction = "drop";
          setTimeout(renderPlay, 170);
        } else if (it.type === "cvc") {
          stemAction = "double";
          renderPlay();
        } else {
          // Plain verbs: tapping the ending toggles double -> keep
          stemAction = "double";
          renderPlay();
        }
      };
    }

    var droppedBtn = document.getElementById("ing-dropped-letter");
    if (droppedBtn) {
      droppedBtn.onclick = function () {
        if (locked || attached) return;
        sfx("click");
        stemAction = "keep";
        renderPlay();
      };
    }

    var dropBtn = document.getElementById("act-drop");
    if (dropBtn) {
      dropBtn.onclick = function () {
        if (locked || attached) return;
        sfx("click");
        if (stemAction === "drop") { stemAction = "keep"; renderPlay(); return; }
        var lb = document.getElementById("ing-letter");
        stemAction = "drop";
        if (lb) {
          lb.classList.add("is-dropped");
          setTimeout(renderPlay, 170);
        } else {
          renderPlay();
        }
      };
    }

    var dblBtn = document.getElementById("act-double");
    if (dblBtn) {
      dblBtn.onclick = function () {
        if (locked || attached) return;
        sfx("click");
        stemAction = stemAction === "double" ? "keep" : "double";
        renderPlay();
      };
    }

    var resetBtn = document.getElementById("act-reset");
    if (resetBtn) {
      resetBtn.onclick = function () {
        if (locked || attached) return;
        sfx("click");
        stemAction = "keep";
        renderPlay();
      };
    }

    var tile = document.getElementById("ing-tile");
    if (tile) {
      tile.onclick = function () {
        if (locked || attached) return;
        tile.classList.add("is-press");
        sfx("click");
        setTimeout(attachIng, 120);
      };
    }
  }

  function attachIng() {
    attached = true;
    sfx("pop");
    renderPlay();
    setTimeout(checkBuilder, 190);
  }

  function checkBuilder() {
    if (locked || !attached) return;
    locked = true;
    var it = current();
    var target = ingWord(it);
    var built = builtWord(it, stemAction);
    var ok = built === target;

    if (ok) {
      score += 1;
      streak += 1;
      if (streak > bestStreak) bestStreak = streak;
      sfx("correct");
      feedbackKind = "ok";
      feedbackHtml = '<span>✓ Correct! <strong>' + target + '</strong></span><span class="ing-fb-rule">' + ruleShort(it) + '</span>';
    } else {
      streak = 0;
      sfx("wrong");
      feedbackKind = "bad";
      feedbackHtml = '<span>✗ Not <s>' + built + '</s> → <strong>' + target + '</strong></span><span class="ing-fb-rule">' + ruleShort(it) + '</span>';
      mistakes.push({ prompt: it.base, yours: built, answer: target });
    }

    var wordEl = document.getElementById("ing-word");
    if (wordEl) wordEl.classList.add(ok ? "is-correct" : "is-wrong");
    var fbBox = app.querySelector(".ing-feedback-box");
    if (fbBox) fbBox.innerHTML = '<div class="ing-fb-card ' + feedbackKind + '">' + feedbackHtml + '</div>';

    setTimeout(function () {
      idx += 1;
      if (idx >= order.length) finish();
      else loadItem();
    }, ok ? 850 : 1450);
  }

  /* ---------- quiz mode ---------- */
  function renderQuiz() {
    var it = current();
    var enterCls = enterNext ? " is-enter" : "";
    enterNext = false;

    app.innerHTML =
      topBarHtml() +
      '<div class="ing-subbar">' +
        '<p class="mc-instruction">Pick the correct <strong>-ing</strong> spelling</p>' +
        '<div class="ing-mini-tools">' +
          '<button type="button" class="ing-mini-btn" id="ing-speak">🔊 Speak</button>' +
        '</div>' +
      '</div>' +
      '<div class="mp-stage' + enterCls + '">' +
        '<div class="ing-quiz-card">' +
          '<span class="ing-quiz-base">' + it.base + '</span>' +
        '</div>' +
        '<div class="ing-quiz-opts" id="quiz-opts">' +
          quizOptions.map(function (opt, i) {
            return '<button type="button" class="ing-quiz-opt" data-opt="' + opt + '">' + (i + 1) + '. ' + opt + '</button>';
          }).join("") +
        '</div>' +
        '<div class="ing-feedback-box"></div>' +
        '<p class="mp-tip">Tap an option or press 1, 2, or 3</p>' +
      '</div>';

    document.getElementById("ing-speak").onclick = function () { speak(it.base); };
    app.querySelectorAll(".ing-quiz-opt").forEach(function (b) {
      b.onclick = function () { checkQuiz(b.getAttribute("data-opt")); };
    });
  }

  function checkQuiz(chosen) {
    if (locked) return;
    locked = true;
    var it = current();
    var target = ingWord(it);
    var ok = chosen === target;

    app.querySelectorAll(".ing-quiz-opt").forEach(function (b) {
      var val = b.getAttribute("data-opt");
      b.disabled = true;
      if (val === target) b.classList.add("is-ok");
      else if (val === chosen && !ok) b.classList.add("is-bad");
      else b.classList.add("is-dim");
    });

    var fbBox = app.querySelector(".ing-feedback-box");
    if (ok) {
      score += 1;
      streak += 1;
      if (streak > bestStreak) bestStreak = streak;
      sfx("correct");
      if (fbBox) fbBox.innerHTML = '<div class="ing-fb-card ok"><span>✓ ' + target + '</span><span class="ing-fb-rule">' + ruleShort(it) + '</span></div>';
    } else {
      streak = 0;
      sfx("wrong");
      mistakes.push({ prompt: it.base, yours: chosen, answer: target });
      if (fbBox) fbBox.innerHTML = '<div class="ing-fb-card bad"><span>✗ ' + target + '</span><span class="ing-fb-rule">' + ruleShort(it) + '</span></div>';
    }

    setTimeout(function () {
      idx += 1;
      if (idx >= order.length) finish();
      else loadItem();
    }, ok ? 850 : 1400);
  }

  /* ---------- keyboard ---------- */
  document.addEventListener("keydown", function (e) {
    if (phase !== "play" || locked) return;
    if (playMode === "quiz") {
      if (e.key === "1" || e.key === "2" || e.key === "3") {
        var opts = app.querySelectorAll(".ing-quiz-opt");
        var b = opts[parseInt(e.key, 10) - 1];
        if (b && !b.disabled) b.click();
      }
      return;
    }
    if (attached) return;
    var k = e.key.toLowerCase();
    if (k === "d" || e.key === "Backspace") {
      e.preventDefault();
      var db = document.getElementById("act-drop");
      if (db) db.click();
    } else if (k === "2") {
      var dbl = document.getElementById("act-double");
      if (dbl) dbl.click();
    } else if (k === "r") {
      var rb = document.getElementById("act-reset");
      if (rb) rb.click();
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      var t = document.getElementById("ing-tile");
      if (t) t.click();
    }
  });

  /* ---------- finish ---------- */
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
        gameName: "Add -ing",
        category: "grammar",
        unit: "Unit 1",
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
        '<button type="button" class="mc-btn" id="ing-again">Play again</button>' +
      '</section>';
    document.getElementById("ing-again").onclick = function () { start(); };
  }

  renderMenu();
})();
