/* Always, Usually, Never · Teen2Teen 2 Unit 6 (Upgraded & Polished)
 * Word order: [adverb of frequency] -> [main verb]
 * - 2 modes: Standard (rule & frequency meter) & Challenge (no rule hint)
 * - Live Score, Streak & Best Streak HUD
 * - Visual Frequency Meter (always 100% -> never 0%)
 * - Tap placed tile to undo before committing
 * - Speech audio via U4.playClip + 0.75x slow speed + keyboard shortcuts (1/2, U, L, Enter)
 * - Accurate LAFinish mistake objects ({ prompt, yours, answer }) & stars
 */
(function () {
  "use strict";

  var U4 = window.U4;
  if (!U4) return;
  var GAME = "frequency-order";
  var GAME_NAME = "Always, Usually, Never";

  var FREQ_PCT = {
    always: 100,
    usually: 80,
    often: 60,
    sometimes: 40,
    never: 0
  };

  var ITEMS = [
    { pre: "I", adv: "always", verb: "get up", post: "at 7:00 in the morning." },
    { pre: "She", adv: "usually", verb: "brushes", post: "her teeth after breakfast." },
    { pre: "My brother", adv: "often", verb: "gets dressed", post: "in his bedroom." },
    { pre: "He", adv: "sometimes", verb: "brushes", post: "his hair before school." },
    { pre: "They", adv: "always", verb: "go", post: "to school by bus." },
    { pre: "Tom and his friends", adv: "often", verb: "hang out", post: "after school." },
    { pre: "We", adv: "usually", verb: "come", post: "home at 6:00." },
    { pre: "My mother", adv: "sometimes", verb: "relaxes", post: "on the sofa." },
    { pre: "You", adv: "often", verb: "exercise", post: "in the gym." },
    { pre: "He", adv: "never", verb: "gets undressed", post: "in the living room." },
    { pre: "Emma", adv: "usually", verb: "takes", post: "a shower in the morning." },
    { pre: "They", adv: "sometimes", verb: "take", post: "a bath in the evening." },
    { pre: "I", adv: "always", verb: "go", post: "to bed at 10:30." },
    { pre: "We", adv: "often", verb: "relax", post: "after dinner." },
    { pre: "My father", adv: "never", verb: "gets up", post: "late." }
  ];
  var TOTAL = ITEMS.length;

  var app = U4.mount({ title: "Always, usually, never", eyebrow: "Teen2Teen 2 · Unit 6", backHref: "../", hasAudio: true });
  var stage = app.stage;
  U4.setShortcuts([
    { key: "1 / 2", label: "Pick tile" },
    { key: "U", label: "Undo" },
    { key: "L", label: "Listen" },
    { key: "Enter", label: "Next" }
  ]);

  var mode = "standard"; // "standard" | "challenge"
  var phase = "start";   // "start" | "play" | "done"
  var order = [];
  var idx = 0;
  var firstTry = 0;
  var streak = 0;
  var bestStreak = 0;
  var mistakes = [];
  var locked = false;
  var solved = false;
  var wrongOnThis = 0;
  var tiles = [];
  var placed = [];
  var timers = [];

  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }

  function fullSentence(it) {
    return it.pre + " " + it.adv + " " + it.verb + " " + it.post;
  }

  function speakText(text, btn) {
    if (!text) return;
    if (btn) btn.classList.add("is-playing");
    U4.playClip("", {
      fallbackText: text,
      onEnd: function () { if (btn) btn.classList.remove("is-playing"); }
    });
  }

  function updateHud() {
    if (phase === "start") {
      U4.setHud([]);
      return;
    }
    U4.setHud([
      { label: "Sentence", value: (Math.min(idx + 1, TOTAL)) + " / " + TOTAL },
      { label: "Score", value: firstTry },
      { label: "Streak", value: streak + "🔥", streak: streak >= 2 }
    ]);
  }

  function buildFreqMeter(adv) {
    var pct = Object.prototype.hasOwnProperty.call(FREQ_PCT, adv) ? FREQ_PCT[adv] : 50;
    return U4.el("div", { class: "fo-meter", "aria-label": adv + " means about " + pct + " percent of the time" }, [
      U4.el("div", { class: "fo-meter-head" }, [
        U4.el("span", { class: "fo-meter-word", text: adv }),
        U4.el("span", { class: "fo-meter-pct", text: pct + "%" })
      ]),
      U4.el("div", { class: "fo-meter-track" }, [
        U4.el("span", { class: "fo-meter-fill fo-pct-" + pct, style: "width:" + pct + "%" })
      ])
    ]);
  }

  function example() {
    clearTimers();
    if (U4.stopClip) U4.stopClip();
    phase = "start";
    solved = false;
    locked = false;
    U4.setProgress(0);
    updateHud();
    stage.innerHTML = "";
    var exListen = U4.el("button", {
      class: "fo-listen",
      type: "button",
      text: "🔊 Hear example",
      onclick: function () { speakText("He sometimes brushes his hair before school.", exListen); }
    });
    stage.appendChild(U4.el("section", { class: "sg-card" }, [
      U4.el("p", { class: "sg-kicker", text: "Grammar · Word Order" }),
      U4.el("div", { class: "fo-rule", "aria-label": "Rule: adverb comes before the main verb" }, [
        U4.el("span", { class: "fo-rule-chip is-adv", text: "adverb" }),
        U4.el("span", { class: "fo-rule-arrow", "aria-hidden": "true", text: "→" }),
        U4.el("span", { class: "fo-rule-chip is-verb", text: "main verb" })
      ]),
      U4.el("p", { class: "hm-example" }, [
        U4.el("span", { class: "hm-stem", text: "He" }),
        U4.el("span", { class: "hm-blank-demo", text: "sometimes" }),
        U4.el("span", { class: "hm-blank-demo is-second", text: "brushes" }),
        U4.el("span", { class: "hm-stem", text: "his hair before school." })
      ]),
      exListen,
      U4.el("div", { class: "fo-mode-grid" }, [
        U4.el("button", {
          class: "fo-mode-btn is-primary",
          type: "button",
          onclick: function () { U4.SFX.tap(); start("standard"); }
        }, [
          U4.el("span", { class: "fo-mode-ico", "aria-hidden": "true", text: "📊" }),
          U4.el("span", { class: "fo-mode-name", text: "Standard (15)" }),
          U4.el("span", { class: "fo-mode-sub", text: "Shows rule & frequency meter" })
        ]),
        U4.el("button", {
          class: "fo-mode-btn",
          type: "button",
          onclick: function () { U4.SFX.tap(); start("challenge"); }
        }, [
          U4.el("span", { class: "fo-mode-ico", "aria-hidden": "true", text: "⚡" }),
          U4.el("span", { class: "fo-mode-name", text: "Challenge (15)" }),
          U4.el("span", { class: "fo-mode-sub", text: "No rule hint on cards" })
        ])
      ])
    ]));
  }

  function start(selectedMode) {
    if (selectedMode === "standard" || selectedMode === "challenge") mode = selectedMode;
    clearTimers();
    if (U4.stopClip) U4.stopClip();
    phase = "play";
    order = U4.shuffle(ITEMS);
    idx = 0;
    firstTry = 0;
    streak = 0;
    bestStreak = 0;
    mistakes = [];
    U4.startTimer();
    show();
  }

  function show() {
    clearTimers();
    locked = false;
    solved = false;
    wrongOnThis = 0;
    placed = [];
    var it = order[idx];
    U4.setProgress(idx / TOTAL);
    updateHud();
    tiles = U4.shuffle([
      { word: it.adv, isAdv: true },
      { word: it.verb, isAdv: false }
    ]);

    var blank0 = U4.el("button", {
      class: "hm-blank",
      id: "fo-b0",
      type: "button",
      "aria-label": "First blank. Tap to undo when filled.",
      onclick: undoFirst
    }, ["______"]);

    var listenBtn = U4.el("button", {
      class: "fo-listen",
      id: "fo-listen",
      type: "button",
      text: "🔊 Listen",
      onclick: function () {
        var text = solved
          ? fullSentence(it)
          : it.pre + " ... " + it.post;
        speakText(text, listenBtn);
      }
    });

    var kids = [
      U4.el("p", { class: "sg-count", text: (mode === "challenge" ? "Challenge · " : "") + "Sentence " + (idx + 1) + " of " + TOTAL })
    ];

    if (mode === "standard") {
      kids.push(U4.el("div", { class: "fo-rule is-compact" }, [
        U4.el("span", { class: "fo-rule-chip is-adv", text: "adverb" }),
        U4.el("span", { class: "fo-rule-arrow", "aria-hidden": "true", text: "→" }),
        U4.el("span", { class: "fo-rule-chip is-verb", text: "main verb" })
      ]));
      kids.push(buildFreqMeter(it.adv));
    } else {
      kids.push(U4.el("p", { class: "sg-help", text: "Tap the two word tiles in the right order." }));
    }

    kids.push(U4.el("p", { class: "hm-q", id: "fo-q" }, [
      it.pre + " ",
      blank0,
      " ",
      U4.el("span", { class: "hm-blank", id: "fo-b1", text: "______" }),
      " " + it.post
    ]));

    kids.push(U4.el("div", { class: "sg-chips", id: "fo-tiles" }, tiles.map(function (t, i) {
      return U4.el("button", {
        class: "sg-chip",
        type: "button",
        "data-i": String(i),
        onclick: function () { tap(i); }
      }, [
        U4.el("span", { class: "fo-key-num", "aria-hidden": "true", text: String(i + 1) }),
        U4.el("span", { text: t.word })
      ]);
    })));

    kids.push(U4.el("p", { class: "sg-feedback", id: "fo-msg", "aria-live": "polite", text: "\u00a0" }));
    kids.push(U4.el("div", { class: "fo-result-actions", id: "fo-actions" }, [listenBtn]));

    stage.innerHTML = "";
    stage.appendChild(U4.el("section", { class: "sg-card fo-enter" }, kids));
  }

  function setBlank(pos, text, state) {
    var b = document.getElementById("fo-b" + pos);
    if (!b) return;
    b.textContent = text;
    b.className = "hm-blank" + (state ? " " + state : "");
  }

  function undoFirst() {
    if (locked || solved || placed.length !== 1) return;
    var first = placed.pop();
    var btn = stage.querySelector('.sg-chip[data-i="' + first.i + '"]');
    if (btn) {
      btn.disabled = false;
      btn.classList.remove("is-picked");
    }
    setBlank(0, "______", "");
    U4.SFX.tap();
  }

  function tap(i) {
    if (locked || solved) return;
    var btn = stage.querySelector('.sg-chip[data-i="' + i + '"]');
    if (!btn || btn.disabled) return;
    btn.disabled = true;
    btn.classList.add("is-picked");
    placed.push({ i: i, tile: tiles[i] });
    U4.SFX.tap();
    setBlank(placed.length - 1, tiles[i].word, placed.length === 1 ? "is-filled is-undoable" : "is-filled");
    if (placed.length === 2) check();
  }

  function check() {
    locked = true;
    var it = order[idx];
    var first = placed[0].tile;
    var fb = document.getElementById("fo-msg");
    if (first.isAdv) {
      solved = true;
      if (wrongOnThis === 0) {
        firstTry++;
        streak++;
        if (streak > bestStreak) bestStreak = streak;
      } else {
        streak = 0;
      }
      setBlank(0, placed[0].tile.word, "is-right");
      setBlank(1, placed[1].tile.word, "is-right");
      stage.querySelectorAll(".sg-chip").forEach(function (b) { b.classList.add("is-right"); });
      fb.textContent = "Yes! " + fullSentence(it);
      fb.className = "sg-feedback is-ok";
      U4.SFX.ok();
      U4.burst(["✨", "⭐", "🎉"]);
      updateHud();

      var actions = document.getElementById("fo-actions");
      if (actions) {
        var listenBtn = document.getElementById("fo-listen");
        if (listenBtn) listenBtn.textContent = "🔊 Hear sentence";
        var nextBtn = U4.el("button", {
          class: "fo-next",
          id: "fo-next",
          type: "button",
          text: idx + 1 >= TOTAL ? "Finish →" : "Next →",
          onclick: function () { U4.SFX.tap(); next(); }
        });
        actions.appendChild(nextBtn);
        nextBtn.focus({ preventScroll: true });
      }
      later(next, 2600);
      return;
    }

    wrongOnThis++;
    streak = 0;
    if (wrongOnThis === 1) {
      mistakes.push({
        prompt: it.pre + " ___ ___ " + it.post,
        yours: placed[0].tile.word + " " + placed[1].tile.word,
        answer: it.adv + " " + it.verb
      });
    }
    updateHud();
    setBlank(0, placed[0].tile.word, "is-wrong");
    setBlank(1, placed[1].tile.word, "is-wrong");
    stage.querySelectorAll(".sg-chip").forEach(function (b) { b.classList.add("is-wrong"); });
    fb.textContent = "Not quite — the adverb of frequency comes before the verb.";
    fb.className = "sg-feedback is-bad";
    U4.SFX.wrong();
    later(function () {
      placed = [];
      locked = false;
      setBlank(0, "______", "");
      setBlank(1, "______", "");
      stage.querySelectorAll(".sg-chip").forEach(function (b) {
        b.disabled = false;
        b.classList.remove("is-picked", "is-wrong");
      });
      fb.textContent = "\u00a0";
      fb.className = "sg-feedback";
    }, 1150);
  }

  function next() {
    clearTimers();
    if (phase !== "play") return;
    idx++;
    if (idx >= TOTAL) return finish();
    show();
  }

  function finish() {
    clearTimers();
    if (U4.stopClip) U4.stopClip();
    phase = "done";
    U4.setProgress(1);
    U4.SFX.win();
    var acc = Math.round((firstTry / TOTAL) * 100);
    var stars = acc >= 90 ? 3 : acc >= 70 ? 2 : acc >= 40 ? 1 : 0;
    U4.finish({
      gameId: GAME,
      gameName: GAME_NAME,
      unit: "Teen2Teen 2 · Unit 6",
      correct: firstTry,
      total: TOTAL,
      accuracy: acc,
      stars: stars,
      bestStreak: bestStreak,
      timeMs: U4.stopTimer(),
      mistakes: mistakes,
      onAgain: function () { start(mode); },
      onModes: example,
      backHref: "../",
      nextHref: "../be-frequency-order/",
      nextLabel: "Next: Be + Adverb"
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : "";
    if (phase === "start") {
      if (e.key === "Enter" && tag !== "button" && tag !== "a") {
        e.preventDefault();
        start("standard");
      }
      return;
    }
    if (phase !== "play") return;
    if (e.key === "1" && !locked && !solved) {
      e.preventDefault();
      tap(0);
    } else if (e.key === "2" && !locked && !solved) {
      e.preventDefault();
      tap(1);
    } else if ((e.key === "u" || e.key === "U" || e.key === "Backspace") && !locked && !solved) {
      if (placed.length === 1) {
        e.preventDefault();
        undoFirst();
      }
    } else if (e.key === "l" || e.key === "L") {
      var lb = document.getElementById("fo-listen");
      if (lb) {
        e.preventDefault();
        lb.click();
      }
    } else if (e.key === "Enter" && solved && tag !== "button" && tag !== "a") {
      e.preventDefault();
      next();
    }
  });

  example();
})();
