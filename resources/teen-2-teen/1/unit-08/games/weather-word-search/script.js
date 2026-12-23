/* Teen2Teen 1 · Unit 8 — Weather Word Search
 * Exact 7x7 puzzle from the Unit 8 workbook activity:
 * Example: HOT (32°C) pre-circled vertically in column 0 (rows 3–5).
 * Find 5 more: SUNNY, WINDY, RAINY, COLD, CLOUDY.
 */
(function () {
  "use strict";

  var GAME_ID = "t2t1-u08-weather-word-search";

  var GRID = [
    "UPCOEWT",
    "FAVOFIC",
    "PRSALNL",
    "HEAEXDO",
    "OGXIGYU",
    "TSUNNYD",
    "TUKMIYY"
  ];
  var SIZE = GRID.length;

  var WORDS = [
    {
      id: "hot",
      word: "HOT",
      display: "hot",
      clue: "32°C",
      colorVar: "--c-hot",
      cells: [[3, 0], [4, 0], [5, 0]],
      example: true,
      icon: "hot"
    },
    {
      id: "sunny",
      word: "SUNNY",
      display: "sunny",
      clue: "Sun symbol",
      colorVar: "--c-sunny",
      cells: [[5, 1], [5, 2], [5, 3], [5, 4], [5, 5]],
      example: false,
      icon: "sun"
    },
    {
      id: "windy",
      word: "WINDY",
      display: "windy",
      clue: "Wind symbol",
      colorVar: "--c-windy",
      cells: [[0, 5], [1, 5], [2, 5], [3, 5], [4, 5]],
      example: false,
      icon: "wind"
    },
    {
      id: "rainy",
      word: "RAINY",
      display: "rainy",
      clue: "Raindrop symbol",
      colorVar: "--c-rainy",
      cells: [[2, 1], [3, 2], [4, 3], [5, 4], [6, 5]],
      example: false,
      icon: "rain"
    },
    {
      id: "cold",
      word: "COLD",
      display: "cold",
      clue: "2°C",
      colorVar: "--c-cold",
      cells: [[0, 2], [1, 3], [2, 4], [3, 5]],
      example: false,
      icon: "cold"
    },
    {
      id: "cloudy",
      word: "CLOUDY",
      display: "cloudy",
      clue: "Cloud symbol",
      colorVar: "--c-cloudy",
      cells: [[1, 6], [2, 6], [3, 6], [4, 6], [5, 6], [6, 6]],
      example: false,
      icon: "cloud"
    }
  ];

  var TARGET_TOTAL = WORDS.filter(function (w) { return !w.example; }).length; // 5

  var ICONS = {
    sun:
      '<svg viewBox="0 0 64 64" fill="currentColor" aria-hidden="true">' +
      '<circle cx="32" cy="32" r="13"/>' +
      '<g stroke="currentColor" stroke-width="4.5" stroke-linecap="round">' +
      '<line x1="32" y1="7" x2="32" y2="14"/><line x1="32" y1="50" x2="32" y2="57"/>' +
      '<line x1="7" y1="32" x2="14" y2="32"/><line x1="50" y1="32" x2="57" y2="32"/>' +
      '<line x1="14.3" y1="14.3" x2="19.3" y2="19.3"/><line x1="44.7" y1="44.7" x2="49.7" y2="49.7"/>' +
      '<line x1="49.7" y1="14.3" x2="44.7" y2="19.3"/><line x1="19.3" y1="44.7" x2="14.3" y2="49.7"/>' +
      '</g></svg>',
    wind:
      '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M8 24h28a7 7 0 1 0-6-10.5"/>' +
      '<path d="M10 35h38a6.5 6.5 0 1 0-5.5-10"/>' +
      '<path d="M14 46h22a6 6 0 1 1-5 9.2"/>' +
      '</svg>',
    rain:
      '<svg viewBox="0 0 64 64" fill="currentColor" aria-hidden="true">' +
      '<path d="M32 7C26 20 16 30 16 40a16 16 0 0 0 32 0c0-10-10-20-16-33z"/>' +
      '<path d="M26 39a6 6 0 0 0 5 6" fill="none" stroke="rgba(255,255,255,0.55)" stroke-width="3.2" stroke-linecap="round"/>' +
      '</svg>',
    cloud:
      '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M19 48h27a11 11 0 0 0 1-22A15 15 0 0 0 18.5 23 12 12 0 0 0 19 48z"/>' +
      '</svg>',
    hot: '<span class="wws-sym-temp">32°C</span>',
    cold: '<span class="wws-sym-temp">2°C</span>'
  };

  /* ---------- DOM ---------- */
  var boardWrap = document.getElementById("wws-board-wrap");
  var overlayEl = document.getElementById("wws-overlay");
  var gridEl = document.getElementById("wws-grid");
  var symbolsEl = document.getElementById("wws-symbols");
  var feedbackEl = document.getElementById("wws-feedback");
  var countEl = document.getElementById("wws-count");
  var timerEl = document.getElementById("wws-timer");
  var progressFill = document.getElementById("wws-progress-fill");
  var progressBar = document.querySelector(".wws-progress");
  var hintBtn = document.getElementById("wws-hint");
  var resetBtn = document.getElementById("wws-reset");
  var muteBtn = document.getElementById("wws-mute");
  var themeBtn = document.getElementById("wws-theme");

  /* ---------- State ---------- */
  var found = {};
  var cells = [];         // cells[r][c] = button
  var startCell = null;   // [r, c]
  var dragActive = false;
  var dragMoved = false;
  var previewPath = [];
  var hintsUsed = 0;
  var mistakes = 0;
  var startedAt = 0;
  var timerInt = null;
  var finished = false;
  var muted = false;
  var audioCtx = null;

  try { muted = localStorage.getItem("wws-muted") === "1"; } catch (e) {}

  /* ---------- Audio ---------- */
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

  function speak(word) {
    if (muted || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(word);
      u.lang = "en-US";
      u.rate = 0.92;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  /* ---------- Utilities ---------- */
  function cssColor(varName) {
    return getComputedStyle(document.documentElement).getPropertyValue(varName).trim() || "#0284c7";
  }

  function formatTime(ms) {
    var s = Math.max(0, Math.floor(ms / 1000));
    var m = Math.floor(s / 60);
    return m + ":" + String(s % 60).padStart(2, "0");
  }

  function setFeedback(text, kind) {
    feedbackEl.textContent = text;
    feedbackEl.className = "wws-feedback" + (kind ? " is-" + kind : "");
  }

  function lineCells(a, b) {
    var dr = b[0] - a[0];
    var dc = b[1] - a[1];
    var ar = Math.abs(dr);
    var ac = Math.abs(dc);
    if (!(dr === 0 || dc === 0 || ar === ac)) return null;
    var steps = Math.max(ar, ac);
    var sr = Math.sign(dr);
    var sc = Math.sign(dc);
    var out = [];
    for (var i = 0; i <= steps; i++) {
      out.push([a[0] + sr * i, a[1] + sc * i]);
    }
    return out;
  }

  function cellAtPoint(x, y) {
    var el = document.elementFromPoint(x, y);
    if (!el || !el.classList || !el.classList.contains("wws-cell")) return null;
    return [Number(el.getAttribute("data-r")), Number(el.getAttribute("data-c"))];
  }

  function foundUserCount() {
    var n = 0;
    WORDS.forEach(function (w) { if (!w.example && found[w.id]) n++; });
    return n;
  }

  function updateHud() {
    var done = foundUserCount();
    var pct = Math.round((done / TARGET_TOTAL) * 100);
    countEl.textContent = done + " / " + TARGET_TOTAL;
    progressFill.style.width = pct + "%";
    if (progressBar) progressBar.setAttribute("aria-valuenow", String(pct));
    hintBtn.disabled = finished || done >= TARGET_TOTAL;
  }

  function startTimer() {
    clearInterval(timerInt);
    startedAt = Date.now();
    timerEl.textContent = "0:00";
    if (window.LAFinish && typeof window.LAFinish.startTimer === "function") {
      try { window.LAFinish.startTimer(); } catch (e) {}
    }
    timerInt = setInterval(function () {
      if (!finished) timerEl.textContent = formatTime(Date.now() - startedAt);
    }, 500);
  }

  function stopTimer() {
    clearInterval(timerInt);
    if (window.LAFinish && typeof window.LAFinish.stopTimer === "function") {
      try { return window.LAFinish.stopTimer(); } catch (e) {}
    }
    return Date.now() - startedAt;
  }

  /* ---------- Build Board & Symbols ---------- */
  function buildGrid() {
    gridEl.innerHTML = "";
    cells = [];
    for (var r = 0; r < SIZE; r++) {
      var row = [];
      for (var c = 0; c < SIZE; c++) {
        var ch = GRID[r][c];
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "wws-cell";
        btn.setAttribute("data-r", String(r));
        btn.setAttribute("data-c", String(c));
        btn.setAttribute("role", "gridcell");
        btn.setAttribute("aria-label", ch + ", row " + (r + 1) + ", column " + (c + 1));
        btn.textContent = ch;
        gridEl.appendChild(btn);
        row.push(btn);
      }
      cells.push(row);
    }
  }

  function buildSymbols() {
    symbolsEl.innerHTML = "";
    WORDS.forEach(function (w) {
      var isFound = !!found[w.id];
      var card = document.createElement("button");
      card.type = "button";
      card.className = "wws-sym" + (isFound ? " is-found" : "");
      card.setAttribute("data-id", w.id);
      card.style.setProperty("--sym-color", "var(" + w.colorVar + ")");
      card.setAttribute(
        "aria-label",
        isFound ? w.display + (w.example ? " (example)" : " (found)") : w.clue + ", " + w.word.length + " letters"
      );

      var art = document.createElement("div");
      art.className = "wws-sym-art";
      art.innerHTML = ICONS[w.icon];

      var label = document.createElement("span");
      label.className = "wws-sym-label";
      label.textContent = isFound ? w.display : w.word.length + " letters";

      var meta = document.createElement("span");
      meta.className = "wws-sym-meta";
      if (w.example) meta.textContent = "Example";
      else if (isFound) meta.textContent = "Found · tap to hear";
      else meta.textContent = "Tap for hint";

      card.appendChild(art);
      card.appendChild(label);
      card.appendChild(meta);

      card.addEventListener("click", function () {
        if (found[w.id]) {
          sfx("tap");
          speak(w.display);
          setFeedback(w.display.charAt(0).toUpperCase() + w.display.slice(1) + " — " + w.clue, "ok");
        } else {
          pulseWordHint(w, true);
        }
      });

      symbolsEl.appendChild(card);
    });
  }

  function markSymbolFound(w) {
    var card = symbolsEl.querySelector('.wws-sym[data-id="' + w.id + '"]');
    if (!card) return;
    card.classList.add("is-found", "is-pop");
    card.setAttribute("aria-label", w.display + " (found)");
    var label = card.querySelector(".wws-sym-label");
    var meta = card.querySelector(".wws-sym-meta");
    if (label) label.textContent = w.display;
    if (meta) meta.textContent = "Found · tap to hear";
    setTimeout(function () { card.classList.remove("is-pop"); }, 420);
  }

  /* ---------- SVG Capsule Overlay ---------- */
  function cellCenter(r, c) {
    var wrapRect = boardWrap.getBoundingClientRect();
    var rect = cells[r][c].getBoundingClientRect();
    return {
      x: rect.left - wrapRect.left + rect.width / 2,
      y: rect.top - wrapRect.top + rect.height / 2,
      size: Math.min(rect.width, rect.height)
    };
  }

  function drawOverlay() {
    var wrapRect = boardWrap.getBoundingClientRect();
    if (!wrapRect.width || !wrapRect.height) return;
    overlayEl.setAttribute("viewBox", "0 0 " + wrapRect.width + " " + wrapRect.height);
    var svgNS = "http://www.w3.org/2000/svg";
    overlayEl.innerHTML = "";

    // Found words (including example HOT)
    WORDS.forEach(function (w) {
      if (!found[w.id]) return;
      var a = cellCenter(w.cells[0][0], w.cells[0][1]);
      var b = cellCenter(w.cells[w.cells.length - 1][0], w.cells[w.cells.length - 1][1]);
      var col = cssColor(w.colorVar);
      var strokeW = a.size * 0.72;

      var fillLine = document.createElementNS(svgNS, "line");
      fillLine.setAttribute("x1", a.x);
      fillLine.setAttribute("y1", a.y);
      fillLine.setAttribute("x2", b.x);
      fillLine.setAttribute("y2", b.y);
      fillLine.setAttribute("stroke", col);
      fillLine.setAttribute("stroke-width", strokeW);
      fillLine.setAttribute("class", "wws-stroke-found");
      overlayEl.appendChild(fillLine);

      var rx = document.createElementNS(svgNS, "rect");
      var dx = b.x - a.x;
      var dy = b.y - a.y;
      var len = Math.hypot(dx, dy);
      var angle = (Math.atan2(dy, dx) * 180) / Math.PI;
      var h = a.size * 0.74;
      rx.setAttribute("x", -h / 2);
      rx.setAttribute("y", -h / 2);
      rx.setAttribute("width", len + h);
      rx.setAttribute("height", h);
      rx.setAttribute("rx", h / 2);
      rx.setAttribute("fill", "none");
      rx.setAttribute("stroke", col);
      rx.setAttribute("stroke-width", w.example ? "2.4" : "2.6");
      rx.setAttribute("stroke-opacity", w.example ? "0.78" : "0.9");
      rx.setAttribute("transform", "translate(" + a.x + " " + a.y + ") rotate(" + angle + ")");
      overlayEl.appendChild(rx);
    });

    // Live drag / selection line
    if (previewPath.length >= 1) {
      var pA = cellCenter(previewPath[0][0], previewPath[0][1]);
      var pB = cellCenter(previewPath[previewPath.length - 1][0], previewPath[previewPath.length - 1][1]);
      var live = document.createElementNS(svgNS, "line");
      live.setAttribute("x1", pA.x);
      live.setAttribute("y1", pA.y);
      live.setAttribute("x2", pB.x);
      live.setAttribute("y2", pB.y);
      live.setAttribute("stroke-width", pA.size * 0.74);
      live.setAttribute("class", "wws-stroke-live");
      overlayEl.appendChild(live);
    }
  }

  function clearClasses(cls) {
    for (var r = 0; r < SIZE; r++) {
      for (var c = 0; c < SIZE; c++) {
        cells[r][c].classList.remove(cls);
      }
    }
  }

  function setPreview(path) {
    clearClasses("is-preview");
    previewPath = path || [];
    previewPath.forEach(function (rc) {
      cells[rc[0]][rc[1]].classList.add("is-preview");
    });
    drawOverlay();
  }

  /* ---------- Word Checking ---------- */
  function matchWord(path) {
    var fwd = path.map(function (rc) { return GRID[rc[0]][rc[1]]; }).join("");
    var rev = fwd.split("").reverse().join("");
    for (var i = 0; i < WORDS.length; i++) {
      var w = WORDS[i];
      if (found[w.id]) continue;
      if (fwd === w.word || rev === w.word) return w;
    }
    return null;
  }

  function commitPath(path) {
    clearClasses("is-start");
    setPreview([]);
    startCell = null;

    if (!path || path.length < 2) return;

    // Check if the user re-selected the already-found example or word
    var fwd = path.map(function (rc) { return GRID[rc[0]][rc[1]]; }).join("");
    var rev = fwd.split("").reverse().join("");
    var already = WORDS.filter(function (w) { return found[w.id] && (fwd === w.word || rev === w.word); })[0];
    if (already) {
      speak(already.display);
      setFeedback(
        already.example
          ? "Hot is already circled as the example — find 5 more!"
          : "You already found " + already.display + "!",
        ""
      );
      return;
    }

    var hit = matchWord(path);
    if (hit) {
      found[hit.id] = true;
      sfx("correct");
      speak(hit.display);
      markSymbolFound(hit);
      drawOverlay();
      updateHud();

      var done = foundUserCount();
      if (done >= TARGET_TOTAL) {
        setFeedback("Awesome! You found all 5 weather words!", "ok");
        setTimeout(completeGame, 650);
      } else {
        var left = TARGET_TOTAL - done;
        setFeedback(
          "Nice! You found " + hit.display.toUpperCase() + " — " + left + " left to go.",
          "ok"
        );
      }
    } else {
      mistakes++;
      sfx("wrong");
      path.forEach(function (rc) {
        var el = cells[rc[0]][rc[1]];
        el.classList.add("is-wrong");
        setTimeout(function () { el.classList.remove("is-wrong"); }, 460);
      });
      boardWrap.classList.remove("is-shake");
      void boardWrap.offsetWidth;
      boardWrap.classList.add("is-shake");
      setFeedback("Not a weather word there — try another line!", "no");
    }
  }

  /* ---------- Hint ---------- */
  function pulseWordHint(word, countHint) {
    if (finished || found[word.id]) return;
    if (countHint) hintsUsed++;
    sfx("tap");
    clearClasses("is-hint");
    var start = word.cells[0];
    var cell = cells[start[0]][start[1]];
    cell.classList.remove("is-hint");
    void cell.offsetWidth;
    cell.classList.add("is-hint");
    setFeedback(
      "Hint: look for a " + word.word.length + "-letter word starting with \"" + GRID[start[0]][start[1]] + "\".",
      ""
    );
    setTimeout(function () { cell.classList.remove("is-hint"); }, 2800);
  }

  function giveHint() {
    var remaining = WORDS.filter(function (w) { return !w.example && !found[w.id]; });
    if (!remaining.length) return;
    pulseWordHint(remaining[0], true);
  }

  /* ---------- Pointer & Tap Interaction ---------- */
  gridEl.addEventListener("pointerdown", function (ev) {
    if (finished || ev.button === 2) return;
    var rc = cellAtPoint(ev.clientX, ev.clientY);
    if (!rc) return;
    ev.preventDefault();
    try { gridEl.setPointerCapture(ev.pointerId); } catch (e) {}

    // If user already tapped a start cell earlier and now clicks an end cell
    if (startCell && !(startCell[0] === rc[0] && startCell[1] === rc[1])) {
      var tapPath = lineCells(startCell, rc);
      if (tapPath) {
        commitPath(tapPath);
        dragActive = false;
        return;
      }
      // Non-straight tap: shift start to this new cell
      clearClasses("is-start");
      startCell = rc;
      cells[rc[0]][rc[1]].classList.add("is-start");
      setPreview([rc]);
      sfx("tap");
      dragActive = true;
      dragMoved = false;
      return;
    }

    // Re-tapping the same start cell cancels selection
    if (startCell && startCell[0] === rc[0] && startCell[1] === rc[1]) {
      clearClasses("is-start");
      setPreview([]);
      startCell = null;
      dragActive = false;
      return;
    }

    startCell = rc;
    dragActive = true;
    dragMoved = false;
    clearClasses("is-start");
    cells[rc[0]][rc[1]].classList.add("is-start");
    setPreview([rc]);
    sfx("tap");
  });

  gridEl.addEventListener("pointermove", function (ev) {
    if (!dragActive || !startCell || finished) return;
    var rc = cellAtPoint(ev.clientX, ev.clientY);
    if (!rc) return;
    if (rc[0] !== startCell[0] || rc[1] !== startCell[1]) dragMoved = true;
    var path = lineCells(startCell, rc);
    if (path) {
      setPreview(path);
    }
  });

  function endPointer(ev) {
    if (!dragActive) return;
    dragActive = false;
    if (dragMoved && previewPath.length >= 2) {
      commitPath(previewPath.slice());
    } else {
      // Keep startCell active for tap-first -> tap-second mode
      setPreview([]);
    }
  }

  gridEl.addEventListener("pointerup", endPointer);
  gridEl.addEventListener("pointercancel", function () {
    dragActive = false;
    dragMoved = false;
    clearClasses("is-start");
    setPreview([]);
    startCell = null;
  });

  /* ---------- Finish ---------- */
  function celebrate() {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var colors = ["#0284c7", "#f59e0b", "#0d9488", "#6366f1", "#ef4444", "#22c55e"];
    var layer = document.createElement("div");
    layer.className = "wws-confetti";
    layer.setAttribute("aria-hidden", "true");
    for (var i = 0; i < 60; i++) {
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
    finished = true;
    var elapsed = stopTimer();
    timerEl.textContent = formatTime(elapsed);
    sfx("win");
    celebrate();
    updateHud();

    var stars = hintsUsed === 0 ? 3 : (hintsUsed <= 2 ? 2 : 1);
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
          score: TARGET_TOTAL,
          total: TARGET_TOTAL,
          stars: stars,
          timeMs: elapsed,
          onAgain: resetGame,
          onModes: resetGame,
          backHref: "../"
        });
        return;
      } catch (e) {}
    }
  }

  /* ---------- Controls & Shortcuts ---------- */
  function setMuted(val) {
    muted = !!val;
    try { localStorage.setItem("wws-muted", muted ? "1" : "0"); } catch (e) {}
    muteBtn.setAttribute("aria-pressed", muted ? "true" : "false");
    muteBtn.setAttribute("aria-label", muted ? "Unmute sound effects" : "Mute sound effects");
  }

  function toggleTheme() {
    var cur = document.documentElement.getAttribute("data-theme");
    var next = cur === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch (e) {}
    requestAnimationFrame(drawOverlay);
  }

  function resetGame() {
    found = { hot: true }; // Example word HOT stays circled just like the worksheet
    startCell = null;
    dragActive = false;
    dragMoved = false;
    previewPath = [];
    hintsUsed = 0;
    mistakes = 0;
    finished = false;
    clearClasses("is-start");
    clearClasses("is-preview");
    clearClasses("is-hint");
    clearClasses("is-wrong");
    buildSymbols();
    updateHud();
    setFeedback("Drag across letters, or tap the first and last letter.", "");
    startTimer();
    requestAnimationFrame(drawOverlay);
  }

  hintBtn.addEventListener("click", giveHint);
  resetBtn.addEventListener("click", resetGame);
  muteBtn.addEventListener("click", function () { setMuted(!muted); });
  themeBtn.addEventListener("click", toggleTheme);

  document.addEventListener("keydown", function (ev) {
    if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
    var k = ev.key.toLowerCase();
    if (k === "h") { ev.preventDefault(); giveHint(); }
    else if (k === "r") { ev.preventDefault(); resetGame(); }
    else if (k === "escape" && startCell) {
      clearClasses("is-start");
      setPreview([]);
      startCell = null;
    }
  });

  window.addEventListener("resize", function () {
    requestAnimationFrame(drawOverlay);
  });

  /* ---------- Init ---------- */
  setMuted(muted);
  buildGrid();
  resetGame();
})();
