/* Listen & Find – Teen2Teen 1 Unit 7
 * Hear the word and pick the matching room or furniture picture out of 4. */
(function () {
  "use strict";

  var GAME_ID = "listen-find";
  var deck = [];
  var idx = 0;
  var score = 0;
  var streak = 0;
  var misses = 0;
  var locked = false;
  var mistakes = [];
  var stageEl = null;

  function updateHud() {
    U7.setProgress(idx / deck.length);
    U7.setHud([
      { label: "Item", value: Math.min(idx + 1, deck.length) + " / " + deck.length },
      { label: "Score", value: score },
      { label: "Streak", value: streak + "🔥", streak: true }
    ]);
  }

  function makeChoices(target) {
    var sameCat = U7.ITEMS.filter(function (it) {
      return it.id !== target.id && it.category === target.category;
    });
    var others = U7.ITEMS.filter(function (it) {
      return it.id !== target.id && it.category !== target.category;
    });
    var pool = U7.shuffle(sameCat).concat(U7.shuffle(others)).slice(0, 3);
    return U7.shuffle([target].concat(pool));
  }

  function playCurrent(btn) {
    var item = deck[idx];
    if (!item) return;
    if (btn) btn.classList.add("is-playing");
    U7.playItem(item, function () {
      if (btn) btn.classList.remove("is-playing");
    });
  }

  function renderRound() {
    if (idx >= deck.length) {
      U7.setProgress(1);
      U7.SFX.win();
      U7.finish({
        gameId: GAME_ID,
        correct: score,
        total: deck.length,
        timeMs: U7.stopTimer(),
        mistakes: mistakes,
        onAgain: start
      });
      return;
    }

    locked = false;
    misses = 0;
    updateHud();

    var target = deck[idx];
    var choices = makeChoices(target);

    var speakerBtn = U7.el("button", {
      type: "button",
      class: "u7-speaker",
      id: "lf-play",
      onclick: function () { playCurrent(this); }
    }, ["🔊 Listen again"]);

    var prompt = U7.el("div", { class: "u7-prompt-card" }, [
      U7.el("h2", { class: "u7-prompt-title", text: "Listen and find the picture" }),
      U7.el("p", { class: "u7-prompt-sub", text: "Tap a picture or press 1–4" }),
      speakerBtn
    ]);

    var grid = U7.el("div", { class: "u7-choices" }, choices.map(function (c, cIdx) {
      return U7.el("button", {
        type: "button",
        class: "u7-pic-choice",
        "data-id": c.id,
        "aria-label": "Choice " + (cIdx + 1) + ": " + c.label,
        onclick: function () { pick(c, this); }
      }, [
        U7.el("span", { class: "u7-choice-num", "aria-hidden": "true", text: String(cIdx + 1) }),
        U7.media(c),
        U7.el("span", { class: "u7-choice-tag", text: "" })
      ]);
    }));

    var fb = U7.el("p", { class: "u7-feedback", id: "lf-fb", "aria-live": "polite", text: "" });

    stageEl.innerHTML = "";
    stageEl.appendChild(prompt);
    stageEl.appendChild(grid);
    stageEl.appendChild(fb);

    setTimeout(function () { playCurrent(speakerBtn); }, 180);
  }

  function pick(choice, btn) {
    if (locked) return;
    var target = deck[idx];
    var fb = document.getElementById("lf-fb");
    var tag = btn.querySelector(".u7-choice-tag");

    if (choice.id === target.id) {
      locked = true;
      if (misses === 0) {
        score++;
        streak++;
      }
      btn.classList.add("ok");
      if (tag) tag.textContent = target.label;
      if (fb) {
        fb.textContent = "Yes! " + target.label;
        fb.className = "u7-feedback ok";
      }
      U7.SFX.ok();
      U7.burst(["✨", "🎧", "⭐"]);
      updateHud();
      setTimeout(function () {
        idx++;
        renderRound();
      }, 920);
    } else {
      misses++;
      streak = 0;
      if (misses === 1) {
        mistakes.push({
          prompt: "Listen: " + target.label,
          yours: choice.label,
          answer: target.label
        });
      }
      btn.classList.add("no");
      btn.disabled = true;
      if (tag) tag.textContent = choice.label;
      if (fb) {
        fb.textContent = "That's " + choice.label + " — listen again!";
        fb.className = "u7-feedback no";
      }
      U7.SFX.wrong();
      updateHud();
    }
  }

  function onKey(e) {
    if (idx >= deck.length) return;
    if (e.key === "r" || e.key === "R") {
      e.preventDefault();
      playCurrent(document.getElementById("lf-play"));
    } else if (!locked && e.key >= "1" && e.key <= "4") {
      var btns = stageEl.querySelectorAll(".u7-pic-choice");
      var targetBtn = btns[Number(e.key) - 1];
      if (targetBtn && !targetBtn.disabled) {
        e.preventDefault();
        targetBtn.click();
      }
    }
  }

  function start() {
    U7.stopClip();
    U7.startTimer();
    deck = U7.shuffle(U7.ITEMS);
    idx = 0;
    score = 0;
    streak = 0;
    misses = 0;
    mistakes = [];
    renderRound();
  }

  var shell = U7.mount({
    title: "Listen & Find",
    eyebrow: "Teen2Teen 1 · Unit 7 · Listening"
  });
  stageEl = shell.stage;
  U7.setShortcuts([
    { key: "1–4", label: "Choose picture" },
    { key: "R", label: "Play again" }
  ]);
  document.addEventListener("keydown", onKey);
  start();
})();
