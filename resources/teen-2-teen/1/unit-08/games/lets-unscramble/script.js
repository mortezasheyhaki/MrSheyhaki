/* Teen2Teen 1 · Unit 8 — Let's Unscramble (Grammar)
 * Exact sentences from the worksheet:
 *   1. (Example) Let's go to the park.
 *   2. Let's not go to the beach.
 *   3. Let's stay home and watch TV.
 *   4. Let's not play video games.
 *   5. Let's go to the mall.
 *   6. Let's not do our homework.
 */
(function () {
  "use strict";

  var GAME_ID = "t2t1-u08-lets-unscramble";

  var ITEMS = [
    {
      id: "beach",
      scrambled: ["not", "Let’s", "the beach", "to", "go"],
      answer: ["Let’s", "not", "go", "to", "the beach"],
      spoken: "Let's not go to the beach.",
      icon: "beach"
    },
    {
      id: "stay-home-tv",
      scrambled: ["and watch", "home", "stay", "TV", "Let’s"],
      answer: ["Let’s", "stay", "home", "and watch", "TV"],
      spoken: "Let's stay home and watch TV.",
      icon: "tv"
    },
    {
      id: "video-games",
      scrambled: ["video games", "not", "Let’s", "play"],
      answer: ["Let’s", "not", "play", "video games"],
      spoken: "Let's not play video games.",
      icon: "gamepad"
    },
    {
      id: "mall",
      scrambled: ["go", "the mall", "to", "Let’s"],
      answer: ["Let’s", "go", "to", "the mall"],
      spoken: "Let's go to the mall.",
      icon: "mall"
    },
    {
      id: "homework",
      scrambled: ["do", "Let’s", "our homework", "not"],
      answer: ["Let’s", "not", "do", "our homework"],
      spoken: "Let's not do our homework.",
      icon: "book"
    }
  ];

  var ICONS = {
    beach:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M12 12v8"/><path d="M12 3a9 9 0 0 1 9 9H3a9 9 0 0 1 9-9z"/>' +
      '<path d="M2 20c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0"/>' +
      '</svg>',
    tv:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      '<rect x="2" y="7" width="20" height="14" rx="2"/>' +
      '<polyline points="17 2 12 7 7 2"/>' +
      '</svg>',
    gamepad:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      '<rect x="2" y="6" width="20" height="12" rx="5"/>' +
      '<line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/>' +
      '<circle cx="15.5" cy="11" r="1" fill="currentColor" stroke="none"/>' +
      '<circle cx="18" cy="13" r="1" fill="currentColor" stroke="none"/>' +
      '</svg>',
    mall:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>' +
      '<line x1="3" y1="6" x2="21" y2="6"/>' +
      '<path d="M16 10a4 4 0 0 1-8 0"/>' +
      '</svg>',
    book:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>' +
      '<path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>' +
      '<line x1="9" y1="8" x2="15" y2="8"/><line x1="9" y1="12" x2="13" y2="12"/>' +
      '</svg>'
  };

  /* ---------- DOM ---------- */
  var cardEl = document.getElementById("lu-card");
  var artEl = document.getElementById("lu-art");
  var answerBox = document.getElementById("lu-answer-box");
  var answerEl = document.getElementById("lu-answer");
  var bankEl = document.getElementById("lu-bank");
  var feedbackEl = document.getElementById("lu-feedback");
  var sayBtn = document.getElementById("lu-say");
  var clearBtn = document.getElementById("lu-clear");
  var hintBtn = document.getElementById("lu-hint");
  var checkBtn = document.getElementById("lu-check");
  var nextBtn = document.getElementById("lu-next");
  var stepEl = document.getElementById("lu-step");
  var scoreEl = document.getElementById("lu-score");
  var streakEl = document.getElementById("lu-streak");
  var progressFill = document.getElementById("lu-progress-fill");
  var progressBar = document.querySelector(".lu-progress");
  var muteBtn = document.getElementById("lu-mute");
  var themeBtn = document.getElementById("lu-theme");

  /* ---------- State ---------- */
  var idx = 0;
  var placed = [];         // array of bank indices
  var checkedMarks = null; // null | boolean[] per slot
  var score = 0;
  var streak = 0;
  var missedThis = false;
  var solved = false;
  var mistakes = [];
  var startedAt = 0;
  var muted = false;
  var audioCtx = null;

  try { muted = localStorage.getItem("lu-muted") === "1"; } catch (e) {}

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

  function speak(text) {
    if (muted || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = "en-US";
      u.rate = 0.93;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  /* ---------- UI helpers ---------- */
  function setFeedback(text, kind) {
    feedbackEl.textContent = text;
    feedbackEl.className = "lu-feedback" + (kind ? " is-" + kind : "");
  }

  function updateHud() {
    var total = ITEMS.length;
    var pct = Math.round(((solved ? idx + 1 : idx) / total) * 100);
    stepEl.textContent = (idx + 1) + " / " + total;
    scoreEl.textContent = String(score);
    streakEl.textContent = String(streak);
    progressFill.style.width = pct + "%";
    if (progressBar) progressBar.setAttribute("aria-valuenow", String(pct));
  }

  function renderTokens() {
    var item = ITEMS[idx];
    if (!item) return;

    // Answer tray
    answerEl.innerHTML = "";
    answerBox.classList.toggle("has-words", placed.length > 0);
    answerBox.classList.toggle("is-correct", solved);
    answerBox.classList.toggle("is-wrong", !solved && checkedMarks !== null);

    if (!placed.length) {
      var ph = document.createElement("span");
      ph.className = "lu-answer-empty";
      ph.textContent = "Your sentence appears here…";
      answerEl.appendChild(ph);
    } else {
      placed.forEach(function (bankIdx, slotIdx) {
        var btn = document.createElement("button");
        btn.type = "button";
        var cls = "lu-chip is-placed";
        if (solved) cls += " is-pos-ok";
        else if (checkedMarks) cls += checkedMarks[slotIdx] ? " is-pos-ok" : " is-pos-bad";
        btn.className = cls;
        btn.textContent = item.scrambled[bankIdx];
        btn.disabled = solved;
        btn.setAttribute("aria-label", "Remove " + item.scrambled[bankIdx]);
        btn.addEventListener("click", function () { removeSlot(slotIdx); });
        answerEl.appendChild(btn);
      });
    }

    // Word bank
    bankEl.innerHTML = "";
    item.scrambled.forEach(function (word, bankIdx) {
      var used = placed.indexOf(bankIdx) !== -1;
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "lu-chip" + (used ? " is-used" : "");
      btn.textContent = word;
      btn.disabled = used || solved;
      btn.setAttribute("aria-label", used ? word + " (placed)" : "Add " + word);
      btn.addEventListener("click", function () { addBankIndex(bankIdx); });
      bankEl.appendChild(btn);
    });

    // Buttons
    checkBtn.hidden = solved;
    checkBtn.disabled = solved || placed.length !== item.answer.length;
    nextBtn.hidden = !solved;
    clearBtn.disabled = solved || placed.length === 0;
    hintBtn.disabled = solved;
    sayBtn.hidden = !solved;
  }

  function renderItem() {
    var item = ITEMS[idx];
    if (!item) return;

    placed = [];
    checkedMarks = null;
    missedThis = false;
    solved = false;

    artEl.innerHTML = ICONS[item.icon] || "";
    setFeedback("", "");
    renderTokens();
    updateHud();

    cardEl.classList.remove("is-enter", "is-shake");
    void cardEl.offsetWidth;
    cardEl.classList.add("is-enter");
  }

  function addBankIndex(bankIdx) {
    if (solved || placed.indexOf(bankIdx) !== -1) return;
    checkedMarks = null;
    placed.push(bankIdx);
    sfx("tap");
    setFeedback("", "");
    renderTokens();
  }

  function removeSlot(slotIdx) {
    if (solved || slotIdx < 0 || slotIdx >= placed.length) return;
    checkedMarks = null;
    placed.splice(slotIdx, 1);
    sfx("tap");
    setFeedback("", "");
    renderTokens();
  }

  function clearAnswer() {
    if (solved || !placed.length) return;
    placed = [];
    checkedMarks = null;
    sfx("tap");
    setFeedback("", "");
    renderTokens();
  }

  function giveHint() {
    if (solved) return;
    var item = ITEMS[idx];
    if (!item) return;

    // Find the first position that isn't matching the expected word
    var fixPos = 0;
    while (fixPos < placed.length && item.scrambled[placed[fixPos]] === item.answer[fixPos]) {
      fixPos++;
    }
    if (fixPos >= item.answer.length) return;

    // Trim any misplaced words from fixPos onward so the student sees the exact next step
    placed = placed.slice(0, fixPos);
    var neededWord = item.answer[fixPos];
    var bankIdx = -1;
    for (var i = 0; i < item.scrambled.length; i++) {
      if (item.scrambled[i] === neededWord && placed.indexOf(i) === -1) {
        bankIdx = i;
        break;
      }
    }
    if (bankIdx === -1) return;

    checkedMarks = null;
    placed.push(bankIdx);
    missedThis = true;
    streak = 0;
    sfx("tap");
    setFeedback("Hint placed: \"" + neededWord + "\"", "");
    renderTokens();
    updateHud();
  }

  function checkAnswer() {
    if (solved) return;
    var item = ITEMS[idx];
    if (!item || placed.length !== item.answer.length) return;

    var marks = placed.map(function (bIdx, slot) {
      return item.scrambled[bIdx] === item.answer[slot];
    });
    var allRight = marks.every(Boolean);

    if (allRight) {
      solved = true;
      checkedMarks = marks;
      if (!missedThis) {
        score++;
        streak++;
      }
      sfx("correct");
      speak(item.spoken);
      setFeedback("Great! " + item.answer.join(" ") + ".", "ok");
      renderTokens();
      updateHud();
    } else {
      if (!missedThis) {
        missedThis = true;
        streak = 0;
        mistakes.push({
          prompt: item.scrambled.join(" / "),
          correct: item.answer.join(" ") + "."
        });
      }
      checkedMarks = marks;
      sfx("wrong");
      cardEl.classList.remove("is-shake");
      void cardEl.offsetWidth;
      cardEl.classList.add("is-shake");
      setFeedback("Almost! Tap the red words to move them, then check again.", "no");
      renderTokens();
      updateHud();
    }
  }

  function goNext() {
    if (!solved) return;
    if (idx + 1 >= ITEMS.length) {
      completeGame();
      return;
    }
    idx++;
    renderItem();
  }

  /* ---------- Finish ---------- */
  function celebrate() {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var colors = ["#7c3aed", "#4f46e5", "#0284c7", "#16a34a", "#f59e0b"];
    var layer = document.createElement("div");
    layer.className = "lu-confetti";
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

    var total = ITEMS.length;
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
    idx = 0;
    score = 0;
    streak = 0;
    mistakes = [];
    startedAt = Date.now();
    if (window.LAFinish && typeof window.LAFinish.startTimer === "function") {
      try { window.LAFinish.startTimer(); } catch (e) {}
    }
    renderItem();
  }

  function setMuted(val) {
    muted = !!val;
    try { localStorage.setItem("lu-muted", muted ? "1" : "0"); } catch (e) {}
    muteBtn.setAttribute("aria-pressed", muted ? "true" : "false");
    muteBtn.setAttribute("aria-label", muted ? "Unmute sound effects" : "Mute sound effects");
  }

  function toggleTheme() {
    var cur = document.documentElement.getAttribute("data-theme");
    var next = cur === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch (e) {}
  }

  clearBtn.addEventListener("click", clearAnswer);
  hintBtn.addEventListener("click", giveHint);
  checkBtn.addEventListener("click", checkAnswer);
  nextBtn.addEventListener("click", goNext);
  sayBtn.addEventListener("click", function () {
    var item = ITEMS[idx];
    if (item) speak(item.spoken);
  });
  muteBtn.addEventListener("click", function () { setMuted(!muted); });
  themeBtn.addEventListener("click", toggleTheme);

  document.addEventListener("keydown", function (ev) {
    if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
    if (ev.key === "Backspace" && !solved && placed.length) {
      ev.preventDefault();
      removeSlot(placed.length - 1);
    } else if (ev.key === "Enter") {
      if (solved) { ev.preventDefault(); goNext(); }
      else if (!checkBtn.disabled) { ev.preventDefault(); checkAnswer(); }
    } else if (ev.key.toLowerCase() === "h" && !solved) {
      ev.preventDefault();
      giveHint();
    } else if (ev.key.toLowerCase() === "r") {
      ev.preventDefault();
      startGame();
    }
  });

  /* ---------- Init ---------- */
  setMuted(muted);
  startGame();
})();
