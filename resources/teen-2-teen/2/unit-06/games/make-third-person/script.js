/* Make Third Person · Teen2Teen 2 Unit 6
 * Modeled on American English File Starter Unit 6A Make Third Person.
 * Uses ONLY the 9 daily routine verbs from Teen2Teen 2 Unit 6:
 *   get, brush, comb, go, hang, come, relax, exercise, take
 * Modes: Basic (all 9 Unit 6 verbs) | Timed (30s / 60s / 90s / 120s)
 */
(function () {
  "use strict";

  var GAME_ID = "t2t2-u6-make-third-person";
  var GAME_NAME = "Make Third Person";
  var RECORD_KEY = "tp-timed-record-t2t2-u6";
  var MUTE_KEY = "u4-muted";
  var TIMER_OPTIONS = [30, 60, 90, 120];

  var ITEMS = [
    { id: "get",      base: "get",      subj: "He",  rest: "up",               ending: "s",  full: "gets",      rule: "Most verbs just add -s." },
    { id: "brush",    base: "brush",    subj: "She", rest: "her teeth",        ending: "es", full: "brushes",   rule: "Verbs ending in -sh add -es." },
    { id: "comb",     base: "comb",     subj: "He",  rest: "his hair",         ending: "s",  full: "combs",     rule: "Most verbs just add -s." },
    { id: "go",       base: "go",       subj: "She", rest: "to school",        ending: "es", full: "goes",      rule: "Verbs ending in -o add -es." },
    { id: "hang",     base: "hang",     subj: "He",  rest: "out with friends", ending: "s",  full: "hangs",     rule: "Most verbs just add -s." },
    { id: "come",     base: "come",     subj: "She", rest: "home",             ending: "s",  full: "comes",     rule: "Most verbs just add -s." },
    { id: "relax",    base: "relax",    subj: "He",  rest: "",                 ending: "es", full: "relaxes",   rule: "Verbs ending in -x add -es." },
    { id: "exercise", base: "exercise", subj: "She", rest: "",                 ending: "s",  full: "exercises", rule: "Most verbs just add -s." },
    { id: "take",     base: "take",     subj: "He",  rest: "a shower",         ending: "s",  full: "takes",     rule: "Most verbs just add -s." }
  ];

  var app = document.getElementById("game-app");
  if (!app) return;

  /* ---------- Sound effects (Web Audio) ---------- */
  var sfxCtx = null;
  var muted = false;
  try { muted = localStorage.getItem(MUTE_KEY) === "1"; } catch (e) {}

  function getSfxCtx() {
    if (muted) return null;
    if (!sfxCtx) {
      try { sfxCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
    }
    if (sfxCtx.state === "suspended") sfxCtx.resume().catch(function () {});
    return sfxCtx;
  }

  function tone(freq, startOffset, dur, type, gain, slideTo) {
    var ctx = getSfxCtx();
    if (!ctx) return;
    var t = ctx.currentTime + (startOffset || 0);
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.linearRampToValueAtTime(slideTo, t + dur * 0.85);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.001, gain || 0.08), t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  var SFX = {
    tap: function () { tone(840, 0, 0.045, "sine", 0.055); tone(1260, 0.02, 0.035, "triangle", 0.03); },
    correct: function () {
      tone(523.25, 0, 0.09, "triangle", 0.1);
      tone(659.25, 0.07, 0.1, "triangle", 0.09);
      tone(783.99, 0.14, 0.13, "sine", 0.08);
      tone(1046.5, 0.22, 0.18, "sine", 0.06);
    },
    wrong: function () {
      tone(210, 0, 0.14, "sawtooth", 0.05, 130);
      tone(165, 0.08, 0.16, "triangle", 0.05, 110);
    },
    tick: function () { tone(960, 0, 0.035, "square", 0.028); },
    start: function () {
      tone(392, 0, 0.08, "triangle", 0.07);
      tone(523.25, 0.08, 0.1, "triangle", 0.08);
      tone(659.25, 0.17, 0.14, "sine", 0.07);
    },
    win: function () {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach(function (f, i) {
        tone(f, i * 0.09, 0.22, i < 3 ? "triangle" : "sine", 0.085);
      });
    },
    record: function () {
      [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568].forEach(function (f, i) {
        tone(f, i * 0.09, 0.26, i < 3 ? "triangle" : "sine", 0.09);
      });
    }
  };

  /* ---------- SpeechSynthesis helper ---------- */
  function stopSpeech() {
    try {
      if (window.speechSynthesis && window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
      }
    } catch (e) {}
  }

  function speakText(text, btn) {
    if (!text || !window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== "function") return;
    stopSpeech();
    try {
      var u = new window.SpeechSynthesisUtterance(text);
      u.lang = "en-US";
      u.rate = 0.95;
      if (btn) btn.classList.add("is-playing");
      var done = function () { if (btn) btn.classList.remove("is-playing"); };
      u.onend = done;
      u.onerror = done;
      window.speechSynthesis.speak(u);
      setTimeout(done, 2800);
    } catch (e) {
      if (btn) btn.classList.remove("is-playing");
    }
  }

  /* ---------- State ---------- */
  var phase = "menu";       // menu | timer-select | play | done
  var mode = "basic";       // basic | timed
  var timedSeconds = 90;
  var order = [];
  var idx = 0;
  var score = 0;
  var streak = 0;
  var bestStreak = 0;
  var mistakes = [];
  var locked = false;
  var attached = null;
  var timeLeft = 90;
  var timerId = null;
  var pendingTimers = [];
  var isNewRecord = false;
  var lastVerbId = null;

  /* ---------- Helpers ---------- */
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function freshDeck() {
    var deck = shuffle(ITEMS);
    if (lastVerbId && deck.length > 1 && deck[0].id === lastVerbId) {
      var swap = deck[0];
      deck[0] = deck[1];
      deck[1] = swap;
    }
    return deck;
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function current() {
    return order[idx];
  }

  function sentenceOf(it) {
    return it.subj + " " + it.full + (it.rest ? " " + it.rest : "") + ".";
  }

  function formatDuration(sec) {
    if (sec < 60) return sec + "s";
    if (sec === 90) return "1:30";
    return (sec / 60) + " min";
  }

  function formatClock(sec) {
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return m > 0 ? m + ":" + String(s).padStart(2, "0") : s + "s";
  }

  function later(fn, ms) {
    var id = setTimeout(fn, ms);
    pendingTimers.push(id);
    return id;
  }

  function clearPending() {
    pendingTimers.forEach(clearTimeout);
    pendingTimers = [];
  }

  function recordKeyFor(sec) {
    return RECORD_KEY + "-" + (sec || timedSeconds);
  }

  function getRecord(sec) {
    try {
      var v = localStorage.getItem(recordKeyFor(sec));
      return v ? parseInt(v, 10) || 0 : 0;
    } catch (e) {
      return 0;
    }
  }

  function saveRecord(val, sec) {
    try {
      localStorage.setItem(recordKeyFor(sec), String(val));
    } catch (e) {}
  }

  function currentTheme() {
    return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  function controlsHtml() {
    var isDark = currentTheme() === "dark";
    return (
      '<button type="button" class="mp-icon-btn" id="mp-mute" aria-pressed="' + muted + '" aria-label="' + (muted ? "Unmute sound effects" : "Mute sound effects") + '" title="Sound">' + (muted ? "🔇" : "🔊") + "</button>" +
      '<button type="button" class="mp-icon-btn" id="mp-theme" data-theme-bound="1" aria-label="Switch theme" title="Switch theme">' + (isDark ? "☀️" : "🌙") + "</button>"
    );
  }

  function bindTopControls() {
    var muteBtn = document.getElementById("mp-mute");
    if (muteBtn) {
      muteBtn.onclick = function () {
        muted = !muted;
        try { localStorage.setItem(MUTE_KEY, muted ? "1" : "0"); } catch (e) {}
        muteBtn.textContent = muted ? "🔇" : "🔊";
        muteBtn.setAttribute("aria-pressed", muted ? "true" : "false");
        muteBtn.setAttribute("aria-label", muted ? "Unmute sound effects" : "Mute sound effects");
        if (!muted) SFX.tap();
      };
    }
    var themeBtn = document.getElementById("mp-theme");
    if (themeBtn) {
      themeBtn.dataset.themeBound = "1";
      themeBtn.onclick = function () {
        var nextTheme = currentTheme() === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", nextTheme);
        try { localStorage.setItem("mrsheyhaki-theme", nextTheme); } catch (e) {}
        themeBtn.textContent = nextTheme === "dark" ? "☀️" : "🌙";
        SFX.tap();
      };
    }
  }

  /* ---------- Timer (Timed mode) ---------- */
  function stopTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function updateTimerDisplay() {
    var el = document.getElementById("mp-timer");
    if (!el) return;
    el.textContent = formatClock(Math.max(0, timeLeft));
    el.classList.toggle("is-low", timeLeft <= 10);
  }

  function startCountdown() {
    stopTimer();
    timeLeft = timedSeconds;
    updateTimerDisplay();
    timerId = setInterval(function () {
      timeLeft -= 1;
      if (timeLeft <= 10 && timeLeft > 0) SFX.tick();
      updateTimerDisplay();
      if (timeLeft <= 0) {
        stopTimer();
        endTimed();
      }
    }, 1000);
  }

  function endTimed() {
    clearPending();
    stopSpeech();
    locked = true;
    isNewRecord = false;
    var best = getRecord(timedSeconds);
    if (score > best) {
      saveRecord(score, timedSeconds);
      isNewRecord = true;
      SFX.record();
    } else {
      SFX.win();
    }
    phase = "done";
    render();
  }

  /* ---------- Game flow ---------- */
  function start(selectedMode, seconds) {
    clearPending();
    stopTimer();
    stopSpeech();
    mode = selectedMode || "basic";
    if (mode === "timed" && seconds) timedSeconds = seconds;
    lastVerbId = null;
    order = freshDeck();
    idx = 0;
    score = 0;
    streak = 0;
    bestStreak = 0;
    mistakes = [];
    isNewRecord = false;
    locked = false;
    attached = null;
    SFX.start();

    if (window.LAFinish && LAFinish.startTimer) {
      try { LAFinish.startTimer(); } catch (e) {}
    }

    phase = "play";
    loadItem();
    if (mode === "timed") startCountdown();
  }

  function loadItem() {
    clearPending();
    locked = false;
    attached = null;
    var it = current();
    if (it) lastVerbId = it.id;
    renderPlay();
  }

  function nextItem() {
    if (phase !== "play") return;
    if (mode === "timed") {
      if (timeLeft <= 0) return;
      if (idx < order.length - 1) {
        idx += 1;
      } else {
        order = freshDeck();
        idx = 0;
      }
      loadItem();
      return;
    }
    if (idx < order.length - 1) {
      idx += 1;
      loadItem();
    } else {
      finishBasic();
    }
  }

  function clearEnding() {
    if (locked || phase !== "play") return;
    clearPending();
    attached = null;
    var slot = document.getElementById("mp-ending");
    if (slot) {
      var span = document.createElement("span");
      span.className = "mp-ending is-empty";
      span.id = "mp-ending";
      slot.replaceWith(span);
    }
    SFX.tap();
  }

  function attachEnding(end) {
    if (locked || phase !== "play" || attached !== null) return;
    attached = end;
    SFX.tap();
    var slot = document.getElementById("mp-ending");
    if (slot) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "mp-ending is-filled";
      btn.id = "mp-ending";
      btn.setAttribute("aria-label", "Remove ending " + end);
      btn.textContent = end;
      btn.onclick = function (e) {
        e.stopPropagation();
        clearEnding();
      };
      slot.replaceWith(btn);
    }
    later(check, 240);
  }

  function check() {
    if (locked || !attached || phase !== "play") return;
    locked = true;
    var it = current();
    var ok = attached === it.ending;

    var wordEl = document.getElementById("mp-word");
    var fb = document.getElementById("mp-feedback");
    var tiles = app.querySelectorAll(".mp-tile");
    tiles.forEach(function (t) { t.disabled = true; });

    if (ok) {
      score += 1;
      streak += 1;
      if (streak > bestStreak) bestStreak = streak;
      SFX.correct();
      if (wordEl) wordEl.classList.add("is-correct");
      if (fb) {
        fb.className = "mp-feedback ok";
        fb.innerHTML = "<span>Yes! " + esc(sentenceOf(it)) + "</span><small>" + esc(it.rule) + "</small>";
      }
      if (mode === "basic") {
        var fill = document.getElementById("mp-fill");
        if (fill) fill.style.width = Math.round(((idx + 1) / order.length) * 100) + "%";
      }
    } else {
      streak = 0;
      mistakes.push({
        prompt: "He / She / It + " + it.base + (it.rest ? " " + it.rest : ""),
        yours: it.base + attached,
        answer: it.full
      });
      SFX.wrong();
      if (wordEl) wordEl.classList.add("is-wrong");
      if (fb) {
        fb.className = "mp-feedback bad";
        fb.innerHTML = "<span>It's &ldquo;" + esc(it.full) + "&rdquo;</span><small>" + esc(it.rule) + "</small>";
      }
    }

    var scoreEl = document.getElementById("mp-score");
    if (scoreEl) scoreEl.textContent = String(score);

    var delay = ok ? (mode === "timed" ? 560 : 950) : (mode === "timed" ? 950 : 1450);
    later(function () {
      var stageEl = app.querySelector(".mp-stage");
      if (stageEl) stageEl.classList.add("is-leaving");
      later(function () {
        if (mode === "timed" && timeLeft <= 0) return;
        nextItem();
      }, 200);
    }, delay);
  }

  function finishBasic() {
    clearPending();
    stopTimer();
    stopSpeech();
    phase = "done";
    var total = ITEMS.length;
    var acc = Math.round((score / total) * 100);
    var stars = acc >= 90 ? 3 : acc >= 70 ? 2 : acc >= 40 ? 1 : 0;
    var timeMs = 0;
    try { if (window.LAFinish && LAFinish.stopTimer) timeMs = LAFinish.stopTimer() || 0; } catch (e) {}
    SFX.win();

    if (window.LAFinish && LAFinish.show) {
      try {
        LAFinish.show({
          gameId: GAME_ID,
          gameName: GAME_NAME,
          unit: "Teen2Teen 2 · Unit 6",
          score: score,
          total: total,
          accuracy: acc,
          stars: stars,
          bestStreak: bestStreak,
          timeMs: timeMs,
          sound: !muted,
          mistakes: mistakes.length ? mistakes : undefined,
          onAgain: function () { start("basic"); },
          onModes: function () { phase = "menu"; render(); },
          backHref: "../",
          nextHref: "../third-person-spelling/",
          nextLabel: "Next: 3rd Person Spelling"
        });
        return;
      } catch (e) {
        console.error("[t2t2-u6-make-third-person] LAFinish error:", e);
      }
    }

    try {
      if (window.LAStars) {
        LAStars.recordPlay(GAME_ID);
        LAStars.save(GAME_ID, stars, score);
      }
    } catch (e) {}
    render();
  }

  /* ---------- Pointer & Drag-and-Drop binding ---------- */
  function bindTilesAndDropZone() {
    var word = document.getElementById("mp-word");
    if (!word) return;

    var dragEnd = null;
    var activePointerId = null;
    var startX = 0;
    var startY = 0;
    var draggingMoved = false;
    var ghost = null;
    var sourceTile = null;

    function cleanupDrag() {
      if (ghost && ghost.parentNode) ghost.parentNode.removeChild(ghost);
      ghost = null;
      if (sourceTile) sourceTile.classList.remove("is-dragging");
      sourceTile = null;
      word.classList.remove("is-drag-over");
      dragEnd = null;
      activePointerId = null;
      draggingMoved = false;
    }

    function isOverWord(x, y) {
      var r = word.getBoundingClientRect();
      var pad = 26;
      return x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad;
    }

    app.querySelectorAll(".mp-tile").forEach(function (tile) {
      var end = tile.getAttribute("data-end");

      tile.addEventListener("pointerdown", function (e) {
        if (locked || attached !== null || e.button > 0) return;
        activePointerId = e.pointerId;
        dragEnd = end;
        startX = e.clientX;
        startY = e.clientY;
        draggingMoved = false;
        sourceTile = tile;
        try { tile.setPointerCapture(e.pointerId); } catch (err) {}
      });

      tile.addEventListener("pointermove", function (e) {
        if (e.pointerId !== activePointerId || !dragEnd) return;
        var dist = Math.hypot(e.clientX - startX, e.clientY - startY);
        if (!draggingMoved && dist > 8) {
          draggingMoved = true;
          tile.classList.add("is-dragging");
          ghost = document.createElement("div");
          ghost.className = "mp-drag-ghost";
          ghost.textContent = dragEnd;
          document.body.appendChild(ghost);
        }
        if (draggingMoved && ghost) {
          ghost.style.left = e.clientX + "px";
          ghost.style.top = e.clientY + "px";
          word.classList.toggle("is-drag-over", isOverWord(e.clientX, e.clientY));
        }
      });

      tile.addEventListener("pointerup", function (e) {
        if (e.pointerId !== activePointerId) return;
        var endToUse = dragEnd;
        var wasDrag = draggingMoved;
        var droppedOnWord = isOverWord(e.clientX, e.clientY);
        cleanupDrag();
        if (!endToUse || locked || attached !== null) return;
        if (!wasDrag || droppedOnWord) {
          attachEnding(endToUse);
        }
      });

      tile.addEventListener("pointercancel", cleanupDrag);

      // Keyboard activation on focused button
      tile.addEventListener("click", function (e) {
        if (e.detail === 0 && !locked && attached === null) {
          attachEnding(end);
        }
      });
    });
  }

  /* ---------- Renderers ---------- */
  function renderPlay() {
    var it = current();
    var pct = mode === "basic" ? Math.round((idx / order.length) * 100) : 0;

    var badgeHtml = mode === "timed"
      ? '<span class="mc-progress mp-score-badge" id="mp-score" title="Score">' + score + "</span>" +
        '<span class="mc-progress mp-timer" id="mp-timer">' + formatClock(timeLeft) + "</span>"
      : '<span class="mc-progress">' + (idx + 1) + " / " + order.length + "</span>";

    var trackHtml = mode === "basic"
      ? '<div class="mp-track" aria-hidden="true"><i class="mp-track-fill" id="mp-fill" style="width:' + pct + '%"></i></div>'
      : "";

    var contextText = it.rest ? "… " + it.rest : "";

    app.innerHTML =
      '<header class="mc-topbar">' +
        '<button type="button" class="mc-back" id="mp-back-play" aria-label="Back to modes">←</button>' +
        '<span class="mc-title">' + GAME_NAME + "</span>" +
        controlsHtml() +
        badgeHtml +
      "</header>" +
      trackHtml +
      '<p class="mc-instruction" id="mp-hint">Choose <strong>-s</strong> or <strong>-es</strong> for he / she / it.</p>' +
      '<div class="mp-stage">' +
        '<p class="mp-subject">He / She / It</p>' +
        '<div class="mp-word-wrap">' +
          '<div class="mp-word" id="mp-word" role="group" aria-label="Verb ' + esc(it.base) + '">' +
            '<span class="mp-stem">' + esc(it.base) + "</span>" +
            '<span class="mp-ending is-empty" id="mp-ending" aria-label="Blank ending"></span>' +
          "</div>" +
          (contextText ? '<p class="mp-context">' + esc(contextText) + "</p>" : "") +
        "</div>" +
        '<div class="mp-feedback" id="mp-feedback" aria-live="polite"></div>' +
        '<div class="mp-tiles">' +
          '<button type="button" class="mp-tile" data-end="s" aria-label="Add ending s"><span class="mp-key" aria-hidden="true">1</span>s</button>' +
          '<button type="button" class="mp-tile" data-end="es" aria-label="Add ending es"><span class="mp-key" aria-hidden="true">2</span>es</button>' +
        "</div>" +
        '<div class="mp-stage-foot">' +
          '<button type="button" class="mp-listen" id="mp-listen" aria-label="Hear verb">🔊 Hear verb</button>' +
          '<p class="mp-tip">Tap an ending, drag it onto the verb, or press <strong>1</strong> / <strong>2</strong></p>' +
        "</div>" +
      "</div>";

    bindTopControls();
    if (mode === "timed") updateTimerDisplay();

    document.getElementById("mp-back-play").onclick = function () {
      clearPending();
      stopTimer();
      stopSpeech();
      SFX.tap();
      phase = "menu";
      render();
    };

    var listenBtn = document.getElementById("mp-listen");
    if (listenBtn) {
      listenBtn.onclick = function () {
        var phrase = locked
          ? sentenceOf(it)
          : it.base + (it.rest ? " " + it.rest : "");
        speakText(phrase, listenBtn);
      };
    }

    bindTilesAndDropZone();
  }

  function render() {
    clearPending();
    if (phase === "menu") {
      stopTimer();
      var best90 = getRecord(90);
      app.innerHTML =
        '<header class="mc-topbar">' +
          '<a class="mc-back" href="../" aria-label="Back to Unit 6 games">←</a>' +
          '<span class="mc-title">' + GAME_NAME + "</span>" +
          controlsHtml() +
          '<span class="mc-badge">Unit 6</span>' +
        "</header>" +
        '<section class="mc-start">' +
          '<div class="mc-hero" aria-hidden="true">🔤</div>' +
          "<h1>" + GAME_NAME + "</h1>" +
          '<p class="mc-desc">He / She / It + <strong>-s</strong> or <strong>-es</strong> with the 9 daily routine verbs from Unit 6.</p>' +
          '<ul class="mp-rules">' +
            '<li>Most verbs → add <b>-s</b><span>get · comb · hang · come · exercise · take</span></li>' +
            '<li>Ends in -sh, -x, or -o → add <b>-es</b><span>brush · relax · go</span></li>' +
          "</ul>" +
          '<div class="mp-mode-cards">' +
            '<button type="button" class="mp-mode-card" id="mp-basic">' +
              '<span class="mp-mode-icon" aria-hidden="true">📚</span>' +
              '<span class="mp-mode-name">Basic</span>' +
              '<span class="mp-mode-desc">Practice all ' + ITEMS.length + " Unit 6 verbs</span>" +
            "</button>" +
            '<button type="button" class="mp-mode-card mp-mode-card--timed" id="mp-timed">' +
              '<span class="mp-mode-icon" aria-hidden="true">⏱️</span>' +
              '<span class="mp-mode-name">Timed</span>' +
              '<span class="mp-mode-desc">Beat the clock · set records</span>' +
            "</button>" +
          "</div>" +
          '<p class="mp-record">Best 1:30 score: <strong>' + best90 + "</strong></p>" +
        "</section>";

      bindTopControls();
      document.getElementById("mp-basic").onclick = function () { start("basic"); };
      document.getElementById("mp-timed").onclick = function () {
        SFX.tap();
        phase = "timer-select";
        render();
      };
      return;
    }

    if (phase === "timer-select") {
      stopTimer();
      var optionsHtml = TIMER_OPTIONS.map(function (sec) {
        var best = getRecord(sec);
        return (
          '<button type="button" class="mp-timer-opt" data-sec="' + sec + '">' +
            '<span class="mp-timer-opt-time">' + formatDuration(sec) + "</span>" +
            '<span class="mp-timer-opt-best">Best: ' + best + "</span>" +
          "</button>"
        );
      }).join("");

      app.innerHTML =
        '<header class="mc-topbar">' +
          '<button type="button" class="mc-back" id="mp-back-menu" aria-label="Back">←</button>' +
          '<span class="mc-title">Choose Time</span>' +
          controlsHtml() +
          '<span class="mc-badge">Timed</span>' +
        "</header>" +
        '<section class="mc-start">' +
          '<div class="mc-hero" aria-hidden="true">⏱️</div>' +
          "<h1>How long?</h1>" +
          '<p class="mc-desc">Pick a timer and try to set a new record with Unit 6 verbs.</p>' +
          '<div class="mp-timer-grid">' + optionsHtml + "</div>" +
        "</section>";

      bindTopControls();
      document.getElementById("mp-back-menu").onclick = function () {
        SFX.tap();
        phase = "menu";
        render();
      };
      app.querySelectorAll(".mp-timer-opt").forEach(function (btn) {
        btn.onclick = function () {
          start("timed", parseInt(btn.getAttribute("data-sec"), 10));
        };
      });
      return;
    }

    if (phase === "done") {
      stopTimer();
      if (mode === "timed") {
        var best = getRecord(timedSeconds);
        app.innerHTML =
          '<header class="mc-topbar">' +
            '<a class="mc-back" href="../" aria-label="Back to Unit 6 games">←</a>' +
            '<span class="mc-title">' + GAME_NAME + "</span>" +
            controlsHtml() +
            '<span class="mc-badge">Timed</span>' +
          "</header>" +
          '<section class="mp-done">' +
            '<div class="mc-hero mp-done-hero" aria-hidden="true">' + (isNewRecord ? "🏆" : "⏱️") + "</div>" +
            "<h1>" + (isNewRecord ? "New Record!" : "Time's Up!") + "</h1>" +
            '<p class="mp-final-score">You built <strong>' + score + "</strong> verb" + (score === 1 ? "" : "s") + "</p>" +
            '<p class="mp-done-meta">' + formatDuration(timedSeconds) + " · Best: <strong>" + best + "</strong></p>" +
            '<div class="mp-modes">' +
              '<button type="button" class="mc-btn" id="mp-again">Play Again</button>' +
              '<button type="button" class="mc-btn mc-btn--ghost" id="mp-menu">Modes</button>' +
              '<a class="mc-btn mc-btn--ghost" href="../third-person-spelling/">Next: 3rd Person Spelling →</a>' +
            "</div>" +
          "</section>";
        bindTopControls();
        document.getElementById("mp-again").onclick = function () { start("timed", timedSeconds); };
        document.getElementById("mp-menu").onclick = function () { SFX.tap(); phase = "menu"; render(); };
        return;
      }

      // Fallback if LAFinish is unavailable
      app.innerHTML =
        '<header class="mc-topbar">' +
          '<a class="mc-back" href="../" aria-label="Back to Unit 6 games">←</a>' +
          '<span class="mc-title">' + GAME_NAME + "</span>" +
          controlsHtml() +
        "</header>" +
        '<section class="mp-done">' +
          '<div class="mc-hero mp-done-hero" aria-hidden="true">🎉</div>' +
          "<h1>Nice work!</h1>" +
          '<p class="mp-final-score">Score: <strong>' + score + " / " + ITEMS.length + "</strong></p>" +
          '<div class="mp-modes">' +
            '<button type="button" class="mc-btn" id="mp-again">Play Again</button>' +
            '<a class="mc-btn mc-btn--ghost" href="../third-person-spelling/">Next: 3rd Person Spelling →</a>' +
          "</div>" +
        "</section>";
      bindTopControls();
      document.getElementById("mp-again").onclick = function () { start("basic"); };
      return;
    }

    renderPlay();
  }

  /* ---------- Keyboard shortcuts ---------- */
  document.addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (phase !== "play") return;
    if (e.key === "1" || e.key === "s" || e.key === "S") {
      if (!locked && attached === null) {
        e.preventDefault();
        attachEnding("s");
      }
    } else if (e.key === "2" || e.key === "e" || e.key === "E") {
      if (!locked && attached === null) {
        e.preventDefault();
        attachEnding("es");
      }
    } else if (e.key === "l" || e.key === "L") {
      var lb = document.getElementById("mp-listen");
      if (lb) {
        e.preventDefault();
        lb.click();
      }
    }
  });

  render();
})();
