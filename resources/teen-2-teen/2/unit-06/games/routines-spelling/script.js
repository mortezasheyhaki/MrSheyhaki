/* Routines Spelling – Teen2Teen 2 Unit 6 (Upgraded & Polished)
 * - 2 modes: Standard & Starter Hints (first letter of each word pre-filled)
 * - Clues & time-of-day cues (no answer leaks in mistake review)
 * - Live Score, Streak & Best Streak tracking
 * - Playing pulse on Listen, 0.75x slow speed, Hint (?), Skip & instant Next
 * - Accurate stars (0 stars if < 40%) and clean LAFinish integration
 */
(function () {
  "use strict";

  var GAME_ID = "t2t2-u6-routines-spelling";
  var GAME_NAME = "Routines Spelling";
  var ITEMS = [
    { label: "get up", time: "Morning", clue: "Leave your bed to start the day", emoji: "🌅", image: "https://cdn.imgurl.ir/uploads/r090796_.png", audio: "https://cdn.imgurl.ir/uploads/u782_.mp3" },
    { label: "brush my teeth", time: "Morning & Night", clue: "Clean your teeth with toothpaste", emoji: "🪥", image: "https://cdn.imgurl.ir/uploads/g87988_.png", audio: "https://cdn.imgurl.ir/uploads/g53385_.mp3" },
    { label: "get dressed", time: "Morning", clue: "Put your clothes on", emoji: "👕", image: "https://cdn.imgurl.ir/uploads/y727486_.png", audio: "https://cdn.imgurl.ir/uploads/d223804_.mp3" },
    { label: "brush or comb my hair", time: "Morning", clue: "Make your hair neat before school", emoji: "💇", image: "https://cdn.imgurl.ir/uploads/d91867_.png", audio: "https://cdn.imgurl.ir/uploads/o433465_.mp3" },
    { label: "go to school", time: "Morning", clue: "Travel to class in the morning", emoji: "🏫", image: "https://cdn.imgurl.ir/uploads/t185461_.png", audio: "https://cdn.imgurl.ir/uploads/a433382_.mp3" },
    { label: "hang out with my friends", time: "Afternoon", clue: "Spend free time with classmates", emoji: "👫", image: "https://cdn.imgurl.ir/uploads/f80927_.png", audio: "https://cdn.imgurl.ir/uploads/g7806_.mp3" },
    { label: "come home", time: "Afternoon", clue: "Return to your house after school", emoji: "🏠", image: "https://cdn.imgurl.ir/uploads/l778297_.png", audio: "https://cdn.imgurl.ir/uploads/o54180_.mp3" },
    { label: "relax", time: "Evening", clue: "Rest on the sofa after a busy day", emoji: "🛋️", image: "https://cdn.imgurl.ir/uploads/549391_.png", audio: "https://cdn.imgurl.ir/uploads/u862601_.mp3" },
    { label: "exercise", time: "Afternoon", clue: "Move your body, run, or work out", emoji: "🏃", image: "https://cdn.imgurl.ir/uploads/x93068_.png", audio: "https://cdn.imgurl.ir/uploads/g076839_.mp3" },
    { label: "get undressed", time: "Night", clue: "Take off your clothes before bathing", emoji: "👚", image: "https://cdn.imgurl.ir/uploads/u090060_.png", audio: "https://cdn.imgurl.ir/uploads/x45707_.mp3" },
    { label: "take a bath or shower", time: "Morning or Night", clue: "Wash your body with warm water", emoji: "🚿", image: "https://cdn.imgurl.ir/uploads/y830905_.png", audio: "https://cdn.imgurl.ir/uploads/v464763_.mp3" },
    { label: "go to bed", time: "Night", clue: "Lie down to sleep at night", emoji: "🛏️", image: "https://cdn.imgurl.ir/uploads/j073481_.png", audio: "https://cdn.imgurl.ir/uploads/p9148_.mp3" }
  ];

  var app = document.getElementById("game-app");
  if (!app || !ITEMS.length) return;

  /* ---------- sound effects ---------- */
  var ctx = null, muted = false, slowMode = false;
  try {
    muted = localStorage.getItem("u7-muted") === "1" || localStorage.getItem("ua-muted") === "1";
    slowMode = localStorage.getItem("u7-slow") === "1";
  } catch (e) {}

  function audioCtx() {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (ctx.state === "suspended") { try { ctx.resume(); } catch (e) {} }
    return ctx;
  }
  function tone(f, dur, type, gain, delay, slideTo) {
    var c = audioCtx(); if (!c || muted) return;
    var t = c.currentTime + (delay || 0);
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || "sine";
    o.frequency.setValueAtTime(f, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain || 0.1, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + dur + 0.03);
  }
  var SFX = {
    tap: function () { tone(640, 0.05, "triangle", 0.07); },
    type: function () { tone(900, 0.03, "square", 0.03); },
    correct: function () { tone(660, 0.12, "triangle", 0.1); tone(880, 0.18, "triangle", 0.1, 0.09); tone(1320, 0.25, "sine", 0.08, 0.18); },
    wrong: function () { tone(230, 0.14, "square", 0.06, 0, 170); tone(170, 0.2, "square", 0.05, 0.12, 120); },
    whoosh: function () { tone(300, 0.28, "sine", 0.05, 0, 900); },
    win: function () { [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { tone(f, 0.3, "triangle", 0.1, i * 0.1); }); }
  };
  function sfx(n) { if (SFX[n]) SFX[n](); }

  /* ---------- helpers ---------- */
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function onlyLetters(s) { return String(s || "").toLowerCase().replace(/[^a-z]/g, ""); }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* ---------- state ---------- */
  var mode = "standard"; // "standard" | "starter"
  var phase = "start";   // "start" | "play" | "done"
  var order = [], idx = 0, score = 0, streak = 0, bestStreak = 0, misses = 0;
  var locked = false, stageTimer = null;
  var letters = [];
  var mistakes = [];
  var usedHintThisItem = false;

  function setProgress(pct) { $("sh-fill").style.width = pct + "%"; }
  function setFeedback(text, kind) {
    var fb = $("sh-feedback");
    if (!fb) return;
    fb.textContent = text;
    fb.className = "sh-feedback" + (kind === "ok" ? " is-ok" : kind === "no" ? " is-no" : "");
  }

  function updateHud() {
    var hud = $("sh-hud");
    if (!hud) return;
    if (phase === "start") {
      hud.innerHTML = "";
      return;
    }
    hud.innerHTML =
      '<span class="sh-pill">Word ' + Math.min(idx + 1, order.length) + " / " + order.length + "</span>" +
      '<span class="sh-pill">Score: ' + score + "</span>" +
      '<span class="sh-pill">Streak: ' + streak + "🔥</span>";
  }

  function setListenPlaying(on) {
    var btn = $("hs-listen");
    if (!btn) return;
    btn.classList.toggle("is-playing", !!on);
    btn.textContent = on ? "🔊 Playing…" : "🔊 Listen";
  }

  function speakCurrent() {
    var it = order[idx];
    if (!it || !window.U7 || !window.U7.playClip) return;
    setListenPlaying(true);
    window.U7.playClip(it.audio, {
      rate: slowMode ? 0.75 : 1,
      fallbackText: it.label,
      onEnd: function () { setListenPlaying(false); }
    });
  }

  /* ---------- start screen ---------- */
  function showStart() {
    if (window.U7 && window.U7.stopClip) window.U7.stopClip();
    clearTimeout(stageTimer);
    phase = "start";
    locked = false;
    setProgress(0);
    updateHud();
    setFeedback("", "");
    $("sh-card").className = "sh-card pc-enter";
    $("sh-card").innerHTML =
      '<div class="hs-start">' +
        '<span class="hs-time-tag">Teen2Teen 2 · Unit 6</span>' +
        '<h2 class="hs-start-title">Spell 12 Daily Routines</h2>' +
        '<p class="hs-start-desc">Look at each picture, listen to the phrase, and type the letters in the boxes.</p>' +
        '<div class="hs-mode-grid">' +
          '<button type="button" class="hs-mode-btn is-primary" data-mode="standard">' +
            '<span class="hs-mode-ico" aria-hidden="true">✏️</span>' +
            '<span class="hs-mode-name">Standard</span>' +
            '<span class="hs-mode-sub">All boxes empty · 12 phrases</span>' +
          '</button>' +
          '<button type="button" class="hs-mode-btn" data-mode="starter">' +
            '<span class="hs-mode-ico" aria-hidden="true">💡</span>' +
            '<span class="hs-mode-name">Starter Hints</span>' +
            '<span class="hs-mode-sub">First letter shown for each word</span>' +
          '</button>' +
        '</div>' +
        '<p class="hs-kbd-tip" aria-hidden="true"><kbd>Enter</kbd> Check / Next · <kbd>?</kbd> Hint</p>' +
      '</div>';
  }

  /* ---------- letter boxes ---------- */
  function boxes() { return Array.prototype.slice.call(document.querySelectorAll("#hs-row .hs-box")); }
  function allFilled() { return boxes().every(function (b) { return b.value.length > 0; }); }
  function getTypedPhrase() {
    var words = [];
    document.querySelectorAll("#hs-row .hs-word").forEach(function (w) {
      var chars = [];
      w.querySelectorAll(".hs-box").forEach(function (b) { chars.push(b.value ? b.value.toLowerCase() : "_"); });
      words.push(chars.join(""));
    });
    return words.join(" ");
  }
  function updateButtons() {
    var c = $("hs-check");
    if (c) c.disabled = locked || !allFilled();
    var h = $("hs-hint");
    if (h) h.disabled = locked || boxes().every(function (b) { return b.readOnly; });
    var s = $("hs-skip");
    if (s) s.disabled = locked;
  }
  function focusBox(b) { if (!b) return; b.focus({ preventScroll: true }); try { b.select(); } catch (e) {} }
  function stepFrom(i, dir) {
    var bs = boxes();
    for (var k = i + dir; k >= 0 && k < bs.length; k += dir) { if (!bs[k].readOnly) return bs[k]; }
    return null;
  }
  function firstEditable() {
    var bs = boxes();
    for (var i = 0; i < bs.length; i++) {
      if (!bs[i].readOnly && !bs[i].value) return bs[i];
    }
    for (var j = 0; j < bs.length; j++) {
      if (!bs[j].readOnly) return bs[j];
    }
    return null;
  }

  function renderItem(animateIn) {
    var it = order[idx];
    locked = false;
    misses = 0;
    usedHintThisItem = false;
    letters = it.label.replace(/ /g, "").split("");
    var n = 0;
    var rowHTML = it.label.split(" ").map(function (w) {
      var inner = w.split("").map(function (ch, wi) {
        var boxIndex = n++;
        var starter = mode === "starter" && wi === 0;
        return '<input class="hs-box' + (starter ? " is-starter is-right" : "") + '" type="text" maxlength="1" ' +
          'value="' + (starter ? esc(ch) : "") + '"' + (starter ? " readonly" : "") +
          ' autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" ' +
          'data-i="' + boxIndex + '" aria-label="Letter ' + n + '">';
      }).join("");
      return '<div class="hs-word">' + inner + "</div>";
    }).join("");

    $("sh-card").className = "sh-card" + (animateIn ? " pc-enter" : "");
    $("sh-card").innerHTML =
      '<div class="hs-head">' +
        '<span class="hs-time-tag">' + esc(it.time) + (mode === "starter" ? " · Starter" : "") + "</span>" +
        '<button type="button" class="hs-listen" id="hs-listen" aria-label="Listen to phrase">🔊 Listen</button>' +
      "</div>" +
      '<div class="hs-pic" id="hs-pic">' +
        '<img class="hs-img" id="hs-img" src="' + esc(it.image) + '" alt="Picture clue for daily routine" draggable="false" referrerpolicy="no-referrer">' +
        '<span class="hs-pic-fallback" aria-hidden="true">' + (it.emoji || "🖼️") + "</span>" +
      "</div>" +
      '<p class="hs-clue">' + esc(it.clue) + "</p>" +
      '<div class="hs-row" id="hs-row">' + rowHTML + "</div>" +
      '<div class="hs-actions" id="hs-actions">' +
        '<button class="hs-hint" id="hs-hint" type="button">💡 Hint</button>' +
        '<button class="hs-skip" id="hs-skip" type="button">Skip</button>' +
        '<button class="hs-check" id="hs-check" type="button" disabled>Check ✓</button>' +
      "</div>";

    $("hs-img").addEventListener("error", function () { $("hs-pic").classList.add("is-broken"); });
    setProgress(Math.round((idx / order.length) * 100));
    updateHud();
    setFeedback("", "");
    updateButtons();
    var target = firstEditable();
    if (target) setTimeout(function () { focusBox(target); }, animateIn ? 420 : 60);
  }

  function showNextAction(label) {
    var act = $("hs-actions");
    if (!act) return;
    act.innerHTML = '<button class="hs-next" id="hs-next" type="button">' + esc(label || (idx + 1 >= order.length ? "Finish →" : "Next →")) + "</button>";
    var n = $("hs-next");
    if (n) n.focus({ preventScroll: true });
  }

  function revealHint() {
    if (locked || phase !== "play") return;
    var bs = boxes();
    for (var i = 0; i < bs.length; i++) {
      var b = bs[i];
      if (!b.readOnly && b.value.toLowerCase() !== letters[i]) {
        b.value = letters[i];
        b.classList.remove("is-wrong");
        b.classList.add("is-right");
        b.readOnly = true;
        usedHintThisItem = true;
        sfx("tap");
        focusBox(stepFrom(i, 1));
        updateButtons();
        return;
      }
    }
  }

  function skipItem() {
    if (locked || phase !== "play") return;
    locked = true;
    misses++;
    streak = 0;
    var it = order[idx];
    mistakes.push({
      prompt: it.clue + " (" + it.time + ")",
      yours: "(skipped)",
      answer: it.label
    });
    boxes().forEach(function (b, i) {
      b.value = letters[i];
      b.classList.remove("is-wrong");
      b.classList.add("is-right");
      b.readOnly = true;
    });
    sfx("wrong");
    setTimeout(speakCurrent, 160);
    setFeedback("Answer: " + it.label, "no");
    updateHud();
    showNextAction();
    clearTimeout(stageTimer);
    stageTimer = setTimeout(next, 2400);
  }

  function check() {
    if (locked || phase !== "play" || !allFilled()) return;
    var bs = boxes(), wrong = 0;
    var typedPhrase = getTypedPhrase();
    bs.forEach(function (b, i) {
      if (b.readOnly) return;
      b.classList.remove("is-wrong");
      if (b.value.toLowerCase() === letters[i]) { b.classList.add("is-right"); b.readOnly = true; }
      else { b.classList.add("is-wrong"); wrong++; }
    });
    if (wrong === 0) {
      locked = true;
      if (misses === 0 && !usedHintThisItem) {
        score++;
        streak++;
        if (streak > bestStreak) bestStreak = streak;
      } else {
        streak = 0;
      }
      sfx("correct");
      setTimeout(speakCurrent, 160);
      setFeedback("Yes! " + order[idx].label + " 🎉", "ok");
      updateHud();
      showNextAction();
      clearTimeout(stageTimer);
      stageTimer = setTimeout(next, 1800);
    } else {
      misses++;
      streak = 0;
      if (misses === 1) {
        mistakes.push({
          prompt: order[idx].clue + " (" + order[idx].time + ")",
          yours: typedPhrase,
          answer: order[idx].label
        });
      }
      sfx("wrong");
      setTimeout(speakCurrent, 160);
      updateHud();
      setFeedback("Listen & check the red boxes 💪", "no");
      var firstWrong = bs.filter(function (b) { return b.classList.contains("is-wrong"); })[0];
      focusBox(firstWrong);
      updateButtons();
    }
  }

  function next() {
    clearTimeout(stageTimer);
    if (phase !== "play") return;
    $("sh-card").classList.add("pc-leave");
    sfx("whoosh");
    stageTimer = setTimeout(function () {
      idx++;
      if (idx >= order.length) finish();
      else renderItem(true);
    }, 260);
  }

  /* ---------- events ---------- */
  var card = $("sh-card");
  function isBox(el) { return el && el.classList && el.classList.contains("hs-box"); }

  card.addEventListener("input", function (ev) {
    var b = ev.target;
    if (!isBox(b)) return;
    b.classList.remove("is-wrong");
    var v = onlyLetters(b.value);
    b.value = v ? v.slice(-1) : "";
    if (b.value) {
      sfx("type");
      focusBox(stepFrom(boxes().indexOf(b), 1));
    }
    updateButtons();
  });

  card.addEventListener("keydown", function (ev) {
    var b = ev.target;
    if (ev.key === "?" && phase === "play" && !locked) {
      ev.preventDefault();
      audioCtx();
      revealHint();
      return;
    }
    if (!isBox(b)) return;
    var i = boxes().indexOf(b);
    if (ev.key === "Enter") {
      ev.preventDefault();
      if (locked) next();
      else if (allFilled()) check();
      else focusBox(boxes().filter(function (x) { return !x.value; })[0]);
    } else if (ev.key === "Backspace" && !b.value) {
      ev.preventDefault();
      var prev = stepFrom(i, -1);
      if (prev) { prev.value = ""; prev.classList.remove("is-wrong"); focusBox(prev); updateButtons(); }
    } else if (ev.key === "ArrowLeft") {
      ev.preventDefault(); focusBox(stepFrom(i, -1));
    } else if (ev.key === "ArrowRight") {
      ev.preventDefault(); focusBox(stepFrom(i, 1));
    }
  });

  document.addEventListener("keydown", function (ev) {
    if (phase !== "play" || !locked) return;
    if (ev.key === "Enter" && !ev.metaKey && !ev.ctrlKey && !ev.altKey) {
      var tag = ev.target && ev.target.tagName ? ev.target.tagName.toLowerCase() : "";
      if (tag !== "button" && tag !== "a") {
        ev.preventDefault();
        next();
      }
    }
  });

  card.addEventListener("paste", function (ev) {
    var b = ev.target;
    if (!isBox(b)) return;
    ev.preventDefault();
    var text = onlyLetters((ev.clipboardData || window.clipboardData).getData("text"));
    var bs = boxes(), i = bs.indexOf(b), last = b;
    for (var k = 0; k < text.length && i < bs.length; i++) {
      if (bs[i].readOnly) continue;
      bs[i].value = text[k++]; bs[i].classList.remove("is-wrong"); last = bs[i];
    }
    focusBox(last);
    updateButtons();
  });

  card.addEventListener("focusin", function (ev) { if (isBox(ev.target)) { try { ev.target.select(); } catch (e) {} } });

  card.addEventListener("click", function (ev) {
    var modeBtn = ev.target.closest(".hs-mode-btn");
    if (modeBtn) {
      audioCtx();
      sfx("tap");
      start(modeBtn.getAttribute("data-mode") || "standard");
      return;
    }
    if (ev.target.closest("#hs-check")) { audioCtx(); sfx("tap"); check(); }
    else if (ev.target.closest("#hs-hint")) { audioCtx(); revealHint(); }
    else if (ev.target.closest("#hs-skip")) { audioCtx(); skipItem(); }
    else if (ev.target.closest("#hs-next")) { audioCtx(); sfx("tap"); next(); }
    else if (ev.target.closest("#hs-listen")) { audioCtx(); speakCurrent(); }
  });

  /* ---------- finish ---------- */
  function finish() {
    phase = "done";
    if (window.U7 && window.U7.stopClip) window.U7.stopClip();
    setProgress(100);
    sfx("win");
    var total = order.length;
    var acc = Math.round((score / total) * 100);
    var stars = acc >= 90 ? 3 : acc >= 70 ? 2 : acc >= 40 ? 1 : 0;
    if (window.LAFinish && window.LAFinish.show) {
      try {
        var timeMs = LAFinish.stopTimer ? LAFinish.stopTimer() : 0;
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
          onAgain: function () { start(mode); },
          onModes: showStart,
          backHref: "../",
          nextHref: "../frequency-order/",
          nextLabel: "Next: Frequency Order"
        });
        return;
      } catch (e) { console.error("[t2t2-u6-spelling] LAFinish error:", e); }
    }
    try { if (window.LAStars) { LAStars.recordPlay(GAME_ID); LAStars.save(GAME_ID, stars, score); } } catch (e) {}
    card.className = "sh-card";
    card.innerHTML = '<p style="text-align:center;font-size:24px;font-weight:700;margin:0">You scored ' + score + " / " + total + " (" + stars + "★) 🎉</p>";
  }

  /* ---------- speed + dark/light switch ---------- */
  var speedBtn = $("sh-speed");
  function paintSpeed() {
    if (!speedBtn) return;
    speedBtn.textContent = slowMode ? "0.75×" : "1×";
    speedBtn.setAttribute("aria-pressed", slowMode ? "true" : "false");
  }
  if (speedBtn) {
    speedBtn.addEventListener("click", function () {
      slowMode = !slowMode;
      try { localStorage.setItem("u7-slow", slowMode ? "1" : "0"); } catch (e) {}
      sfx("tap");
      paintSpeed();
    });
    paintSpeed();
  }

  var themeBtn = $("sh-theme");
  function currentTheme() { return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light"; }
  function paintSwitch() { themeBtn.setAttribute("aria-checked", currentTheme() === "dark" ? "true" : "false"); }
  themeBtn.dataset.themeBound = "1";
  themeBtn.addEventListener("click", function () {
    var nextTheme = currentTheme() === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", nextTheme);
    try { localStorage.setItem("mrsheyhaki-theme", nextTheme); } catch (e) {}
    sfx("tap"); paintSwitch();
  });
  paintSwitch();

  /* ---------- start ---------- */
  function start(selectedMode) {
    if (selectedMode === "starter" || selectedMode === "standard") mode = selectedMode;
    if (window.U7 && window.U7.stopClip) window.U7.stopClip();
    if (window.LAFinish && LAFinish.startTimer) { try { LAFinish.startTimer(); } catch (e) {} }
    clearTimeout(stageTimer);
    phase = "play";
    order = shuffle(ITEMS);
    idx = 0; score = 0; streak = 0; bestStreak = 0; misses = 0; locked = false; mistakes = [];
    renderItem(false);
  }

  document.addEventListener("pointerdown", function () { audioCtx(); }, { once: true });
  showStart();
})();
