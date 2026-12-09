/* What's Missing? – Teen2Teen 1 Unit 7
 * Memorize 4 home items briefly, then spot which one disappeared. */
(function () {
  "use strict";

  var GAME_ID = "whats-missing";
  var TOTAL_ROUNDS = 10;

  var rounds = [];
  var roundIdx = 0;
  var score = 0;
  var streak = 0;
  var misses = 0;
  var phase = "peek";
  var locked = false;
  var mistakes = [];
  var peekTimer = null;
  var tickTimer = null;
  var stageEl = null;

  function clearTimers() {
    if (peekTimer) { clearTimeout(peekTimer); peekTimer = null; }
    if (tickTimer) { clearInterval(tickTimer); tickTimer = null; }
  }

  function buildRounds() {
    var targets = U7.shuffle(U7.ITEMS).slice(0, TOTAL_ROUNDS);
    return targets.map(function (missing) {
      var trayOthers = U7.shuffle(U7.ITEMS.filter(function (it) { return it.id !== missing.id; })).slice(0, 3);
      var tray = U7.shuffle([missing].concat(trayOthers));
      var distractors = U7.shuffle(U7.ITEMS.filter(function (it) {
        return tray.every(function (t) { return t.id !== it.id; });
      })).slice(0, 3);
      var choices = U7.shuffle([missing].concat(distractors));
      return { missing: missing, tray: tray, choices: choices };
    });
  }

  function updateHud() {
    U7.setProgress(roundIdx / TOTAL_ROUNDS);
    U7.setHud([
      { label: "Round", value: Math.min(roundIdx + 1, TOTAL_ROUNDS) + " / " + TOTAL_ROUNDS },
      { label: "Score", value: score },
      { label: "Streak", value: streak + "🔥", streak: true }
    ]);
  }

  function renderPeek() {
    clearTimers();
    if (roundIdx >= TOTAL_ROUNDS) {
      U7.setProgress(1);
      U7.SFX.win();
      U7.finish({
        gameId: GAME_ID,
        correct: score,
        total: TOTAL_ROUNDS,
        timeMs: U7.stopTimer(),
        mistakes: mistakes,
        onAgain: start
      });
      return;
    }

    phase = "peek";
    locked = false;
    misses = 0;
    updateHud();

    var r = rounds[roundIdx];
    var secs = 3;
    var pill = U7.el("span", { class: "u7-timer-pill", text: "Memorize... " + secs + "s" });
    var readyBtn = U7.el("button", {
      type: "button",
      class: "u7-tab active",
      text: "Ready now ›",
      onclick: function () {
        U7.SFX.tap();
        renderGuess();
      }
    });

    var headerCard = U7.el("div", { class: "u7-prompt-card" }, [
      U7.el("h2", { class: "u7-prompt-title", text: "Memorize these 4 items!" }),
      U7.el("div", { style: "display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:center;" }, [pill, readyBtn])
    ]);

    var tray = U7.el("div", { class: "u7-tray" }, r.tray.map(function (it) {
      return U7.el("div", { class: "u7-peek-slot" }, [
        U7.media(it),
        U7.el("span", { class: "u7-peek-name", text: it.label })
      ]);
    }));

    stageEl.innerHTML = "";
    stageEl.appendChild(headerCard);
    stageEl.appendChild(tray);

    tickTimer = setInterval(function () {
      secs--;
      if (secs > 0) pill.textContent = "Memorize... " + secs + "s";
    }, 1000);

    peekTimer = setTimeout(renderGuess, 3200);
  }

  function renderGuess() {
    clearTimers();
    if (phase !== "peek") return;
    phase = "guess";

    var r = rounds[roundIdx];
    var headerCard = U7.el("div", { class: "u7-prompt-card" }, [
      U7.el("h2", { class: "u7-prompt-title", text: "What's missing?" }),
      U7.el("p", { class: "u7-prompt-sub", text: "Tap the missing room or furniture item" })
    ]);

    var tray = U7.el("div", { class: "u7-tray" }, r.tray.map(function (it) {
      if (it.id === r.missing.id) {
        return U7.el("div", { class: "u7-peek-slot is-missing", "aria-label": "Missing item" }, ["?"]);
      }
      return U7.el("div", { class: "u7-peek-slot" }, [
        U7.media(it),
        U7.el("span", { class: "u7-peek-name", text: it.label })
      ]);
    }));

    var choicesGrid = U7.el("div", { class: "u7-choices" }, r.choices.map(function (c, cIdx) {
      return U7.el("button", {
        type: "button",
        class: "u7-pic-choice",
        onclick: function () { handlePick(c, this); }
      }, [
        U7.el("span", { class: "u7-choice-num", "aria-hidden": "true", text: String(cIdx + 1) }),
        U7.media(c),
        U7.el("span", { class: "u7-choice-tag", text: c.label })
      ]);
    }));

    var fb = U7.el("p", { class: "u7-feedback", id: "wm-fb", "aria-live": "polite", text: "" });

    stageEl.innerHTML = "";
    stageEl.appendChild(headerCard);
    stageEl.appendChild(tray);
    stageEl.appendChild(choicesGrid);
    stageEl.appendChild(fb);
  }

  function handlePick(choice, btn) {
    if (locked || phase !== "guess") return;
    var r = rounds[roundIdx];
    var fb = document.getElementById("wm-fb");

    if (choice.id === r.missing.id) {
      locked = true;
      if (misses === 0) {
        score++;
        streak++;
      }
      btn.classList.add("ok");
      var missingSlot = stageEl.querySelector(".u7-peek-slot.is-missing");
      if (missingSlot) {
        missingSlot.classList.remove("is-missing");
        missingSlot.innerHTML = "";
        missingSlot.appendChild(U7.media(r.missing));
        missingSlot.appendChild(U7.el("span", { class: "u7-peek-name", text: r.missing.label }));
        missingSlot.style.borderColor = "var(--u7-good)";
      }
      if (fb) {
        fb.textContent = "Spot on! " + r.missing.label + " was missing.";
        fb.className = "u7-feedback ok";
      }
      U7.SFX.ok();
      U7.playItem(r.missing);
      U7.burst(["👀", "✨", "⭐"]);
      updateHud();
      setTimeout(function () {
        roundIdx++;
        renderPeek();
      }, 1050);
    } else {
      misses++;
      streak = 0;
      if (misses === 1) {
        mistakes.push({
          prompt: "What was missing?",
          yours: choice.label,
          answer: r.missing.label
        });
      }
      btn.classList.add("no");
      btn.disabled = true;
      if (fb) {
        fb.textContent = choice.label + " wasn't in the set — look again!";
        fb.className = "u7-feedback no";
      }
      U7.SFX.wrong();
      updateHud();
    }
  }

  function onKey(e) {
    if (phase === "peek" && (e.key === " " || e.key === "Enter")) {
      e.preventDefault();
      renderGuess();
      return;
    }
    if (phase === "guess" && !locked && e.key >= "1" && e.key <= "4") {
      var btns = stageEl.querySelectorAll(".u7-pic-choice");
      var b = btns[Number(e.key) - 1];
      if (b && !b.disabled) {
        e.preventDefault();
        b.click();
      }
    }
  }

  function start() {
    clearTimers();
    U7.stopClip();
    U7.startTimer();
    rounds = buildRounds();
    roundIdx = 0;
    score = 0;
    streak = 0;
    misses = 0;
    mistakes = [];
    renderPeek();
  }

  var shell = U7.mount({
    title: "What's Missing?",
    eyebrow: "Teen2Teen 1 · Unit 7 · Memory"
  });
  stageEl = shell.stage;
  U7.setShortcuts([
    { key: "Space", label: "Ready early" },
    { key: "1–4", label: "Pick missing item" }
  ]);
  document.addEventListener("keydown", onKey);
  start();
})();
