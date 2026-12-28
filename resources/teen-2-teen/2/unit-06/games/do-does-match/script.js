/* Do & Does Match · Teen2Teen 2 Unit 6
 * Zero-scroll matchmaking game for both desktop and mobile.
 * Matches all 7 workbook questions (1-7) with their short answers (a-g).
 */
(function () {
  "use strict";

  var U4 = window.U4;
  if (!U4) return;

  var GAME = "do-does-match";
  var GAME_NAME = "Do & Does Match";

  var PAIRS = [
    {
      id: 1,
      letter: "d",
      q: "Do you go to bed late?",
      a: "No, I don't.",
      tip: "'Do you…?' is answered with 'I' + do/don't."
    },
    {
      id: 2,
      letter: "f",
      q: "Does John like basketball?",
      a: "Yes, he does.",
      tip: "John → 'he' with 'Does / does'."
    },
    {
      id: 3,
      letter: "b",
      q: "Do Sue and Jane have boyfriends?",
      a: "Yes, they do.",
      tip: "Sue and Jane (plural) → 'they' with 'do'."
    },
    {
      id: 4,
      letter: "g",
      q: "Does your mom play tennis?",
      a: "No, she doesn't.",
      tip: "Your mom → 'she' with 'doesn't'."
    },
    {
      id: 5,
      letter: "e",
      q: "Do I look good in these jeans?",
      a: "Yes, you do.",
      tip: "When someone asks 'Do I…?', answer with 'you'."
    },
    {
      id: 6,
      letter: "a",
      q: "Do you and your brother sleep in the same room?",
      a: "No, we don't.",
      tip: "'You and your brother' → 'we' with 'don't'."
    },
    {
      id: 7,
      letter: "c",
      q: "Does your bedroom have a window?",
      a: "Yes, it does.",
      tip: "Your bedroom (a thing) → 'it' with 'does'."
    }
  ];

  // 7 distinct, accessible pair colors (readable in both light and dark themes)
  var PAIR_COLORS = [
    { stroke: "#16a34a", bg: "rgba(22, 163, 74, 0.14)" },   // green
    { stroke: "#0284c7", bg: "rgba(2, 132, 199, 0.14)" },   // sky
    { stroke: "#9333ea", bg: "rgba(147, 51, 234, 0.14)" },  // purple
    { stroke: "#e11d48", bg: "rgba(225, 29, 72, 0.13)" },   // rose
    { stroke: "#ea580c", bg: "rgba(234, 88, 12, 0.14)" },   // orange
    { stroke: "#0d9488", bg: "rgba(13, 148, 136, 0.14)" },  // teal
    { stroke: "#4f46e5", bg: "rgba(79, 70, 229, 0.14)" }    // indigo
  ];

  var app = U4.mount({
    title: "Do & Does Match",
    eyebrow: "Teen2Teen 2 · Unit 6",
    backHref: "../",
    hasAudio: true
  });
  var stage = app.stage;

  var shuffledAnswers = [];
  var selectedQ = null;     // pair.id or null
  var selectedA = null;     // pair.id or null
  var matched = {};         // { [pairId]: colorIdx }
  var wrongCount = {};      // { [pairId]: count }
  var matchedOrder = [];    // [pairId]
  var streak = 0;
  var bestStreak = 0;
  var mistakes = [];
  var hintIds = null;       // { q, a }
  var finished = false;
  var statusTimer = null;
  var statusDefault = "Tap a question, then its matching short answer.";

  function clearStatusTimer() {
    if (statusTimer) { clearTimeout(statusTimer); statusTimer = null; }
  }

  function setStatus(text, kind, autoResetMs) {
    var el = document.getElementById("dm-status");
    if (!el) return;
    clearStatusTimer();
    el.textContent = text;
    el.className = "dm-status" + (kind ? " " + kind : "");
    if (autoResetMs) {
      statusTimer = setTimeout(function () {
        if (!finished && el) {
          el.textContent = statusDefault;
          el.className = "dm-status";
        }
      }, autoResetMs);
    }
  }

  function speakText(text, btn) {
    if (!text) return;
    if (btn) btn.classList.add("is-playing");
    U4.playClip("", {
      fallbackText: text,
      onEnd: function () { if (btn) btn.classList.remove("is-playing"); }
    });
  }

  function firstTryCount() {
    var c = 0;
    for (var i = 0; i < PAIRS.length; i++) {
      var id = PAIRS[i].id;
      if (matched[id] !== undefined && !wrongCount[id]) c++;
    }
    return c;
  }

  function updateHud() {
    var done = matchedOrder.length;
    U4.setProgress(done / PAIRS.length);
    U4.setHud([
      { label: "Matched", value: done + " / " + PAIRS.length },
      { label: "1st Try", value: firstTryCount() },
      { label: "Streak", value: streak + "🔥", streak: streak >= 2 }
    ]);
  }

  function start(shuffleOrder) {
    clearStatusTimer();
    if (U4.stopClip) U4.stopClip();
    selectedQ = null;
    selectedA = null;
    matched = {};
    wrongCount = {};
    matchedOrder = [];
    streak = 0;
    bestStreak = 0;
    mistakes = [];
    hintIds = null;
    finished = false;
    shuffledAnswers = shuffleOrder === false
      ? PAIRS.slice().sort(function (x, y) { return x.letter.localeCompare(y.letter); })
      : U4.shuffle(PAIRS.slice());
    U4.startTimer();
    renderBoard();
    updateHud();
    setStatus(statusDefault, "");
  }

  function renderBoard() {
    stage.innerHTML = "";

    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "dm-lines");
    svg.setAttribute("id", "dm-lines");
    svg.setAttribute("aria-hidden", "true");

    var qCol = U4.el("div", { class: "dm-col", id: "dm-q-col", "aria-label": "Questions" }, PAIRS.map(function (p) {
      return U4.el("button", {
        type: "button",
        class: "dm-card is-q",
        id: "dm-q-" + p.id,
        "data-id": String(p.id),
        onclick: function () { onPickQ(p.id); }
      }, [
        U4.el("span", { class: "dm-badge", text: String(p.id) }),
        U4.el("span", { class: "dm-text", text: p.q })
      ]);
    }));

    var aCol = U4.el("div", { class: "dm-col", id: "dm-a-col", "aria-label": "Short answers" }, shuffledAnswers.map(function (p) {
      return U4.el("button", {
        type: "button",
        class: "dm-card is-a",
        id: "dm-a-" + p.id,
        "data-id": String(p.id),
        onclick: function () { onPickA(p.id); }
      }, [
        U4.el("span", { class: "dm-badge", text: p.letter }),
        U4.el("span", { class: "dm-text", text: p.a })
      ]);
    }));

    var board = U4.el("div", { class: "dm-board", id: "dm-board" }, [qCol, svg, aCol]);

    var listenBtn = U4.el("button", {
      type: "button",
      class: "dm-btn",
      id: "dm-listen",
      text: "🔊 Listen",
      onclick: function () {
        if (selectedQ !== null) {
          var qp = byId(selectedQ);
          if (qp) speakText(qp.q, listenBtn);
          return;
        }
        if (selectedA !== null) {
          var ap = byId(selectedA);
          if (ap) speakText(ap.a, listenBtn);
          return;
        }
        // Speak the first unmatched question
        for (var i = 0; i < PAIRS.length; i++) {
          if (matched[PAIRS[i].id] === undefined) {
            speakText(PAIRS[i].q, listenBtn);
            return;
          }
        }
      }
    });

    var hintBtn = U4.el("button", {
      type: "button",
      class: "dm-btn",
      id: "dm-hint",
      text: "💡 Hint",
      onclick: showHint
    });

    var shuffleBtn = U4.el("button", {
      type: "button",
      class: "dm-btn is-primary",
      id: "dm-reset",
      text: "↻ Restart",
      onclick: function () { U4.SFX.tap(); start(true); }
    });

    var footer = U4.el("div", { class: "dm-footer" }, [
      U4.el("div", { class: "dm-footer-left" }, [listenBtn, hintBtn]),
      U4.el("div", { class: "dm-footer-right" }, [shuffleBtn])
    ]);

    var shell = U4.el("section", { class: "dm-shell" }, [
      U4.el("div", { class: "dm-status", id: "dm-status", "aria-live": "polite", text: statusDefault }),
      board,
      footer
    ]);

    stage.appendChild(shell);
    drawLines();
  }

  function byId(id) {
    for (var i = 0; i < PAIRS.length; i++) {
      if (PAIRS[i].id === id) return PAIRS[i];
    }
    return null;
  }

  function refreshSelection() {
    PAIRS.forEach(function (p) {
      var qEl = document.getElementById("dm-q-" + p.id);
      var aEl = document.getElementById("dm-a-" + p.id);
      var isMatched = matched[p.id] !== undefined;
      if (qEl) {
        qEl.classList.toggle("is-selected", !isMatched && selectedQ === p.id);
        qEl.classList.toggle("is-hint", !isMatched && Boolean(hintIds && hintIds.q === p.id));
      }
      if (aEl) {
        aEl.classList.toggle("is-selected", !isMatched && selectedA === p.id);
        aEl.classList.toggle("is-hint", !isMatched && Boolean(hintIds && hintIds.a === p.id));
      }
    });
  }

  function onPickQ(id) {
    if (finished || matched[id] !== undefined) return;
    U4.SFX.tap();
    selectedQ = selectedQ === id ? null : id;
    hintIds = null;
    refreshSelection();
    if (selectedQ !== null && selectedA !== null) {
      attemptMatch(selectedQ, selectedA);
    } else if (selectedQ !== null) {
      var p = byId(selectedQ);
      setStatus("Selected #" + p.id + ": tap its short answer →", "");
    }
  }

  function onPickA(id) {
    if (finished || matched[id] !== undefined) return;
    U4.SFX.tap();
    selectedA = selectedA === id ? null : id;
    hintIds = null;
    refreshSelection();
    if (selectedQ !== null && selectedA !== null) {
      attemptMatch(selectedQ, selectedA);
    } else if (selectedA !== null) {
      var p = byId(selectedA);
      setStatus("Selected (" + p.letter + ") " + p.a + " — tap the question ←", "");
    }
  }

  function attemptMatch(qId, aId) {
    var qEl = document.getElementById("dm-q-" + qId);
    var aEl = document.getElementById("dm-a-" + aId);
    var qPair = byId(qId);

    if (qId === aId) {
      var colorIdx = (qId - 1) % PAIR_COLORS.length;
      var col = PAIR_COLORS[colorIdx];
      matched[qId] = colorIdx;
      matchedOrder.push(qId);
      selectedQ = null;
      selectedA = null;
      hintIds = null;

      if (!wrongCount[qId]) {
        streak++;
        if (streak > bestStreak) bestStreak = streak;
      } else {
        streak = 0;
      }

      if (qEl) {
        qEl.disabled = true;
        qEl.classList.remove("is-selected", "is-wrong", "is-hint");
        qEl.classList.add("is-matched");
        qEl.style.setProperty("--pair-color", col.stroke);
        qEl.style.setProperty("--pair-bg", col.bg);
        qEl.appendChild(U4.el("span", {
          class: "dm-tag",
          style: "background:" + col.stroke,
          text: qPair.letter
        }));
      }
      if (aEl) {
        aEl.disabled = true;
        aEl.classList.remove("is-selected", "is-wrong", "is-hint");
        aEl.classList.add("is-matched");
        aEl.style.setProperty("--pair-color", col.stroke);
        aEl.style.setProperty("--pair-bg", col.bg);
        aEl.appendChild(U4.el("span", {
          class: "dm-tag",
          style: "background:" + col.stroke,
          text: String(qPair.id)
        }));
      }

      U4.SFX.ok();
      U4.burst(["✨", "⭐"]);
      updateHud();
      setStatus("✓ " + qPair.q + " → " + qPair.a, "is-ok", matchedOrder.length < PAIRS.length ? 2200 : 0);
      drawLines();

      if (matchedOrder.length === PAIRS.length) {
        finished = true;
        var hintBtn = document.getElementById("dm-hint");
        if (hintBtn) hintBtn.disabled = true;
        setTimeout(finish, 650);
      }
      return;
    }

    // Wrong match
    wrongCount[qId] = (wrongCount[qId] || 0) + 1;
    streak = 0;
    var aPair = byId(aId);
    if (wrongCount[qId] === 1) {
      mistakes.push({
        prompt: qPair.q,
        yours: aPair.a,
        answer: qPair.a
      });
    }

    U4.SFX.wrong();
    updateHud();
    setStatus("Not quite — " + qPair.tip, "is-bad", 2600);

    if (qEl) { qEl.classList.remove("is-wrong"); void qEl.offsetWidth; qEl.classList.add("is-wrong"); }
    if (aEl) { aEl.classList.remove("is-wrong"); void aEl.offsetWidth; aEl.classList.add("is-wrong"); }
    selectedQ = null;
    selectedA = null;
    setTimeout(function () {
      if (qEl) qEl.classList.remove("is-wrong");
      if (aEl) aEl.classList.remove("is-wrong");
      refreshSelection();
    }, 360);
  }

  function showHint() {
    if (finished) return;
    U4.SFX.tap();
    var targetId = null;
    if (selectedQ !== null && matched[selectedQ] === undefined) {
      targetId = selectedQ;
    } else {
      for (var i = 0; i < PAIRS.length; i++) {
        if (matched[PAIRS[i].id] === undefined) {
          targetId = PAIRS[i].id;
          break;
        }
      }
    }
    if (targetId === null) return;
    var p = byId(targetId);
    hintIds = { q: p.id, a: p.id };
    refreshSelection();
    setStatus("Hint: " + p.tip, "", 3000);
  }

  function drawLines() {
    var svg = document.getElementById("dm-lines");
    var board = document.getElementById("dm-board");
    if (!svg || !board) return;
    var bRect = board.getBoundingClientRect();
    if (bRect.width < 10 || bRect.height < 10) return;

    svg.setAttribute("viewBox", "0 0 " + bRect.width + " " + bRect.height);
    svg.innerHTML = "";

    matchedOrder.forEach(function (id) {
      var qEl = document.getElementById("dm-q-" + id);
      var aEl = document.getElementById("dm-a-" + id);
      if (!qEl || !aEl) return;
      var qr = qEl.getBoundingClientRect();
      var ar = aEl.getBoundingClientRect();
      var x1 = qr.right - bRect.left;
      var y1 = qr.top + qr.height / 2 - bRect.top;
      var x2 = ar.left - bRect.left;
      var y2 = ar.top + ar.height / 2 - bRect.top;
      var dx = Math.max(24, (x2 - x1) * 0.52);
      var col = PAIR_COLORS[matched[id]].stroke;

      var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", "M " + x1 + " " + y1 + " C " + (x1 + dx) + " " + y1 + ", " + (x2 - dx) + " " + y2 + ", " + x2 + " " + y2);
      path.setAttribute("fill", "none");
      path.setAttribute("stroke", col);
      path.setAttribute("stroke-width", "3.5");
      path.setAttribute("stroke-linecap", "round");
      path.setAttribute("stroke-opacity", "0.85");
      svg.appendChild(path);

      [[x1, y1], [x2, y2]].forEach(function (pt) {
        var dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        dot.setAttribute("cx", String(pt[0]));
        dot.setAttribute("cy", String(pt[1]));
        dot.setAttribute("r", "4.5");
        dot.setAttribute("fill", col);
        svg.appendChild(dot);
      });
    });
  }

  function finish() {
    if (U4.stopClip) U4.stopClip();
    U4.setProgress(1);
    U4.SFX.win();
    var correct = firstTryCount();
    var acc = Math.round((correct / PAIRS.length) * 100);
    var stars = acc >= 90 ? 3 : acc >= 70 ? 2 : acc >= 40 ? 1 : 0;
    U4.finish({
      gameId: GAME,
      gameName: GAME_NAME,
      unit: "Teen2Teen 2 · Unit 6",
      correct: correct,
      total: PAIRS.length,
      accuracy: acc,
      stars: stars,
      bestStreak: bestStreak,
      timeMs: U4.stopTimer(),
      mistakes: mistakes,
      onAgain: function () { start(true); },
      backHref: "../",
      nextHref: "../ann-sam-fay-chart/",
      nextLabel: "Ann, Sam & Fay →"
    });
  }

  window.addEventListener("resize", function () {
    if (!finished) drawLines();
  });

  document.addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey || finished) return;
    if (e.key >= "1" && e.key <= "7") {
      onPickQ(Number(e.key));
    } else if (e.key === "l" || e.key === "L") {
      var lb = document.getElementById("dm-listen");
      if (lb) { e.preventDefault(); lb.click(); }
    } else if (e.key === "Escape") {
      selectedQ = null;
      selectedA = null;
      hintIds = null;
      refreshSelection();
      setStatus(statusDefault, "");
    }
  });

  start(true);
})();
