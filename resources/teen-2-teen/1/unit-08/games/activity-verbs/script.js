/* Teen2Teen 1 · Unit 8 — Activity Verbs
 * Worksheet chart:
 *   go:    to the park (example), to the beach, to the mall
 *   stay:  home
 *   watch: a movie, TV
 *   play:  soccer, video game
 */
(function () {
  "use strict";

  var GAME_ID = "t2t1-u08-activity-verbs";

  var VERBS = [
    { id: "go", label: "go", colorVar: "--v-go" },
    { id: "stay", label: "stay", colorVar: "--v-stay" },
    { id: "watch", label: "watch", colorVar: "--v-watch" },
    { id: "play", label: "play", colorVar: "--v-play" }
  ];

  var EXAMPLE = { verb: "go", phrase: "to the park" };

  var ITEMS = [
    { id: "beach", phrase: "to the beach", verb: "go", icon: "beach" },
    { id: "mall", phrase: "to the mall", verb: "go", icon: "mall" },
    { id: "home", phrase: "home", verb: "stay", icon: "home" },
    { id: "movie", phrase: "a movie", verb: "watch", icon: "movie" },
    { id: "tv", phrase: "TV", verb: "watch", icon: "tv" },
    { id: "soccer", phrase: "soccer", verb: "play", icon: "soccer" },
    { id: "video-game", phrase: "video game", verb: "play", icon: "gamepad" }
  ];

  var ICONS = {
    beach:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M12 12v8"/><path d="M12 3a9 9 0 0 1 9 9H3a9 9 0 0 1 9-9z"/>' +
      '<path d="M2 20c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0"/>' +
      '</svg>',
    mall:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>' +
      '<line x1="3" y1="6" x2="21" y2="6"/>' +
      '<path d="M16 10a4 4 0 0 1-8 0"/>' +
      '</svg>',
    home:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/>' +
      '<path d="M9 21v-6h6v6"/>' +
      '</svg>',
    movie:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      '<rect x="2" y="8" width="20" height="12" rx="2"/>' +
      '<path d="M2 8l1.6-4h16.8L22 8"/><line x1="7" y1="4" x2="9" y2="8"/><line x1="14" y1="4" x2="16" y2="8"/>' +
      '<polygon points="10 11 16 14 10 17 10 11" fill="currentColor" stroke="none"/>' +
      '</svg>',
    tv:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      '<rect x="2" y="7" width="20" height="14" rx="2"/>' +
      '<polyline points="17 2 12 7 7 2"/>' +
      '</svg>',
    soccer:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      '<circle cx="12" cy="12" r="10"/>' +
      '<polygon points="12 7.5 15.8 10.3 14.3 14.8 9.7 14.8 8.2 10.3" fill="currentColor" fill-opacity="0.16"/>' +
      '<line x1="12" y1="7.5" x2="12" y2="2"/><line x1="15.8" y1="10.3" x2="21.4" y2="8.9"/>' +
      '<line x1="14.3" y1="14.8" x2="17.8" y2="20"/><line x1="9.7" y1="14.8" x2="6.2" y2="20"/>' +
      '<line x1="8.2" y1="10.3" x2="2.6" y2="8.9"/>' +
      '</svg>',
    gamepad:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      '<rect x="2" y="6" width="20" height="12" rx="5"/>' +
      '<line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/>' +
      '<circle cx="15.5" cy="11" r="1" fill="currentColor" stroke="none"/>' +
      '<circle cx="18" cy="13" r="1" fill="currentColor" stroke="none"/>' +
      '</svg>'
  };

  /* ---------- DOM ---------- */
  var cardEl = document.getElementById("av-card");
  var artEl = document.getElementById("av-art");
  var blankEl = document.getElementById("av-blank");
  var restEl = document.getElementById("av-rest");
  var feedbackEl = document.getElementById("av-feedback");
  var chipsEl = document.getElementById("av-chips");
  var nextBtn = document.getElementById("av-next");
  var stepEl = document.getElementById("av-step");
  var scoreEl = document.getElementById("av-score");
  var streakEl = document.getElementById("av-streak");
  var progressFill = document.getElementById("av-progress-fill");
  var progressBar = document.querySelector(".av-progress");
  var muteBtn = document.getElementById("av-mute");
  var themeBtn = document.getElementById("av-theme");

  /* ---------- State ---------- */
  var deck = [];
  var idx = 0;
  var score = 0;
  var streak = 0;
  var missedThis = false;
  var solved = false;
  var mistakes = [];
  var advanceTimer = null;
  var startedAt = 0;
  var muted = false;
  var audioCtx = null;

  try { muted = localStorage.getItem("av-muted") === "1"; } catch (e) {}

  /* ---------- Utilities ---------- */
  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function verbMeta(id) {
    for (var i = 0; i < VERBS.length; i++) {
      if (VERBS[i].id === id) return VERBS[i];
    }
    return VERBS[0];
  }

  function getCtx() {
    if (!audioCtx) {
      try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  }

  function tone(freq, dur, type, vol, delay) {
    if (muted) return;
    var c = getCtx();
    if (!c) return;
    var t = c.currentTime + (delay || 0);
    var o = c.createOscillator();
    var g = c.createGain();
    o.type = type || "sine";
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.1, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(c.destination);
    o.start(t);
    o.stop(t + dur + 0.03);
  }

  function sfx(name) {
    if (muted) return;
    if (window.LASfx && typeof window.LASfx[name] === "function") {
      try { window.LASfx[name](); return; } catch (e) {}
    }
    if (name === "tap") tone(620, 0.045, "triangle", 0.07);
    else if (name === "correct") { tone(587, 0.11, "sine", 0.11); tone(880, 0.16, "sine", 0.11, 0.085); }
    else if (name === "wrong") { tone(210, 0.15, "sawtooth", 0.05); tone(165, 0.17, "sawtooth", 0.05, 0.1); }
    else if (name === "win") { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.24, "triangle", 0.12, i * 0.1); }); }
  }

  function speak(text) {
    if (muted || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = "en-US";
      u.rate = 0.94;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  function setFeedback(text, kind) {
    feedbackEl.textContent = text;
    feedbackEl.className = "av-feedback" + (kind ? " is-" + kind : "");
  }

  function setBlank(text, state) {
    blankEl.textContent = text;
    blankEl.className = "av-blank " + (state || "is-empty");
  }

  function updateHud() {
    var total = deck.length || ITEMS.length;
    var shownStep = Math.min(idx + 1, total);
    var pct = Math.round(((solved ? idx + 1 : idx) / total) * 100);
    stepEl.textContent = shownStep + " / " + total;
    scoreEl.textContent = String(score);
    streakEl.textContent = String(streak);
    progressFill.style.width = pct + "%";
    if (progressBar) progressBar.setAttribute("aria-valuenow", String(pct));
  }

  /* ---------- Chart helpers ---------- */
  function resetChart() {
    VERBS.forEach(function (v) {
      var list = document.getElementById("av-list-" + v.id);
      if (list) list.innerHTML = "";
    });
    addToChart(EXAMPLE.verb, EXAMPLE.phrase, true);
  }

  function addToChart(verbId, phrase, isExample) {
    var list = document.getElementById("av-list-" + verbId);
    if (!list) return;
    var li = document.createElement("li");
    li.textContent = phrase;
    if (isExample) li.className = "is-example";
    list.appendChild(li);
  }

  /* ---------- Render Chips & Item ---------- */
  function buildChips() {
    chipsEl.innerHTML = "";
    VERBS.forEach(function (v, i) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "av-chip";
      btn.setAttribute("data-verb", v.id);
      btn.style.setProperty("--chip-color", "var(" + v.colorVar + ")");

      var num = document.createElement("span");
      num.className = "av-chip-num";
      num.setAttribute("aria-hidden", "true");
      num.textContent = String(i + 1);

      var txt = document.createElement("span");
      txt.textContent = v.label;

      btn.appendChild(num);
      btn.appendChild(txt);
      btn.addEventListener("click", function () { pickVerb(v.id); });
      chipsEl.appendChild(btn);
    });
  }

  function renderItem() {
    clearTimeout(advanceTimer);
    var item = deck[idx];
    if (!item) return;

    missedThis = false;
    solved = false;

    artEl.innerHTML = ICONS[item.icon] || "";
    artEl.style.color = "var(--av-accent)";

    setBlank("_____", "is-empty");
    restEl.textContent = item.phrase;
    setFeedback("", "");
    nextBtn.hidden = true;

    chipsEl.querySelectorAll(".av-chip").forEach(function (btn) {
      btn.disabled = false;
      btn.classList.remove("is-selected", "is-correct", "is-wrong");
    });

    cardEl.classList.remove("is-enter", "is-shake");
    void cardEl.offsetWidth;
    cardEl.classList.add("is-enter");

    updateHud();
  }

  function pickVerb(verbId) {
    if (solved) return;
    var item = deck[idx];
    if (!item) return;

    var chip = chipsEl.querySelector('.av-chip[data-verb="' + verbId + '"]');

    // Show the chosen verb right inside the blank space!
    if (verbId === item.verb) {
      solved = true;
      setBlank(verbId, "is-correct");
      artEl.style.color = "var(" + verbMeta(verbId).colorVar + ")";
      sfx("correct");
      speak(verbId + " " + item.phrase);

      if (!missedThis) {
        score++;
        streak++;
      }

      if (chip) chip.classList.add("is-correct");
      chipsEl.querySelectorAll(".av-chip").forEach(function (b) {
        b.disabled = true;
        b.classList.remove("is-wrong");
      });

      addToChart(item.verb, item.phrase, false);
      setFeedback("Yes! " + verbId + " " + item.phrase, "ok");
      nextBtn.hidden = false;
      updateHud();

      advanceTimer = setTimeout(goNext, 1350);
    } else {
      if (!missedThis) {
        missedThis = true;
        streak = 0;
        mistakes.push({
          prompt: "_____ " + item.phrase,
          correct: item.verb + " " + item.phrase
        });
      }

      setBlank(verbId, "is-wrong");
      sfx("wrong");
      if (chip) chip.classList.add("is-wrong");
      cardEl.classList.remove("is-shake");
      void cardEl.offsetWidth;
      cardEl.classList.add("is-shake");
      setFeedback("Not \"" + verbId + "\" — try another verb!", "no");
      updateHud();

      clearTimeout(advanceTimer);
      advanceTimer = setTimeout(function () {
        if (!solved) setBlank("_____", "is-empty");
      }, 850);
    }
  }

  function goNext() {
    clearTimeout(advanceTimer);
    if (!solved) return;
    if (idx + 1 >= deck.length) {
      completeGame();
      return;
    }
    idx++;
    renderItem();
  }

  /* ---------- Finish ---------- */
  function celebrate() {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var colors = ["#0284c7", "#0d9488", "#6366f1", "#d97706", "#22c55e"];
    var layer = document.createElement("div");
    layer.className = "av-confetti";
    layer.setAttribute("aria-hidden", "true");
    for (var i = 0; i < 55; i++) {
      var p = document.createElement("i");
      p.style.left = (Math.random() * 100) + "%";
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = (Math.random() * 0.35) + "s";
      p.style.animationDuration = (1.7 + Math.random() * 1.4) + "s";
      layer.appendChild(p);
    }
    document.body.appendChild(layer);
    setTimeout(function () { if (layer.parentNode) layer.parentNode.removeChild(layer); }, 3500);
  }

  function completeGame() {
    var elapsed = Date.now() - startedAt;
    if (window.LAFinish && typeof window.LAFinish.stopTimer === "function") {
      try { elapsed = window.LAFinish.stopTimer(); } catch (e) {}
    }
    sfx("win");
    celebrate();

    var total = deck.length;
    var ratio = score / Math.max(1, total);
    var stars = ratio >= 0.9 ? 3 : (ratio >= 0.6 ? 2 : 1);

    if (window.LAStars) {
      try {
        window.LAStars.recordPlay(GAME_ID);
        window.LAStars.save(GAME_ID, stars);
      } catch (e) {}
    }

    if (window.LAFinish && typeof window.LAFinish.show === "function") {
      try {
        window.LAFinish.show({
          gameId: GAME_ID,
          score: score,
          total: total,
          stars: stars,
          timeMs: elapsed,
          mistakes: mistakes.length ? mistakes : undefined,
          onAgain: startGame,
          onModes: startGame,
          backHref: "../"
        });
        return;
      } catch (e) {}
    }
  }

  /* ---------- Controls ---------- */
  function startGame() {
    clearTimeout(advanceTimer);
    deck = shuffle(ITEMS);
    idx = 0;
    score = 0;
    streak = 0;
    mistakes = [];
    solved = false;
    missedThis = false;
    startedAt = Date.now();
    if (window.LAFinish && typeof window.LAFinish.startTimer === "function") {
      try { window.LAFinish.startTimer(); } catch (e) {}
    }
    resetChart();
    renderItem();
  }

  function setMuted(val) {
    muted = !!val;
    try { localStorage.setItem("av-muted", muted ? "1" : "0"); } catch (e) {}
    muteBtn.setAttribute("aria-pressed", muted ? "true" : "false");
    muteBtn.setAttribute("aria-label", muted ? "Unmute sound effects" : "Mute sound effects");
  }

  function toggleTheme() {
    var cur = document.documentElement.getAttribute("data-theme");
    var next = cur === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch (e) {}
  }

  nextBtn.addEventListener("click", goNext);
  muteBtn.addEventListener("click", function () { setMuted(!muted); });
  themeBtn.addEventListener("click", toggleTheme);

  document.addEventListener("keydown", function (ev) {
    if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
    if (ev.key >= "1" && ev.key <= "4") {
      var v = VERBS[Number(ev.key) - 1];
      if (v && !solved) { ev.preventDefault(); pickVerb(v.id); }
    } else if ((ev.key === "Enter" || ev.key === " ") && solved) {
      ev.preventDefault();
      goNext();
    } else if (ev.key.toLowerCase() === "r") {
      ev.preventDefault();
      startGame();
    }
  });

  /* ---------- Init ---------- */
  setMuted(muted);
  buildChips();
  startGame();
})();
