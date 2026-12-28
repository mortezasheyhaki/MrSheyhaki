/* Positive, Negative, Does & Short Answers · Teen2Teen 2 Unit 6
 * 4-part sentence transformation game using 7 third-person singular sentences, one sentence at a time:
 *   Part 1: Positive sentences (with frequency adverbs & -s/-es verbs)
 *   Part 2: Negative sentences (doesn't + base verb)
 *   Part 3: Questions with Does only (+ base verb)
 *   Part 4: Short answers — both positive (Yes, ... does.) AND negative (No, ... doesn't.)
 */
(function () {
  "use strict";

  var U4 = window.U4;
  if (!U4) return;
  var GAME = "does-doesnt-4parts";
  var GAME_NAME = "Positive, Negative & Does";

  var DATA = [
    {
      pos: "He always gets up at 7:00 in the morning.",
      posChunks: ["He", "always", "gets up", "at 7:00", "in the morning."],
      neg: "He doesn't get up at 7:00 in the morning.",
      negChunks: ["He", "doesn't", "get up", "at 7:00", "in the morning."],
      negDistractors: ["don't", "gets up"],
      q: "Does he get up at 7:00 in the morning?",
      qChunks: ["Does", "he", "get up", "at 7:00", "in the morning?"],
      qDistractors: ["gets up"],
      saPronouns: ["he"],
      saDisplay: "he",
      saTip: "Keep 'he' in the short answer."
    },
    {
      pos: "She usually brushes her teeth after breakfast.",
      posChunks: ["She", "usually", "brushes", "her teeth", "after breakfast."],
      neg: "She doesn't brush her teeth after breakfast.",
      negChunks: ["She", "doesn't", "brush", "her teeth", "after breakfast."],
      negDistractors: ["don't", "brushes"],
      q: "Does she brush her teeth after breakfast?",
      qChunks: ["Does", "she", "brush", "her teeth", "after breakfast?"],
      qDistractors: ["brushes"],
      saPronouns: ["she"],
      saDisplay: "she",
      saTip: "Keep 'she' in the short answer."
    },
    {
      pos: "My brother often gets dressed quickly.",
      posChunks: ["My brother", "often", "gets dressed", "quickly."],
      neg: "My brother doesn't get dressed quickly.",
      negChunks: ["My brother", "doesn't", "get dressed", "quickly."],
      negDistractors: ["don't", "gets dressed"],
      q: "Does my brother get dressed quickly?",
      qChunks: ["Does", "my brother", "get dressed", "quickly?"],
      qDistractors: ["gets dressed"],
      saPronouns: ["he"],
      saDisplay: "he",
      saTip: "'My brother' becomes 'he' in short answers."
    },
    {
      pos: "Sara sometimes hangs out with her friend.",
      posChunks: ["Sara", "sometimes", "hangs out", "with her friend."],
      neg: "Sara doesn't hang out with her friend.",
      negChunks: ["Sara", "doesn't", "hang out", "with her friend."],
      negDistractors: ["don't", "hangs out"],
      q: "Does Sara hang out with her friend?",
      qChunks: ["Does", "Sara", "hang out", "with her friend?"],
      qDistractors: ["hangs out"],
      saPronouns: ["she"],
      saDisplay: "she",
      saTip: "'Sara' becomes 'she' in short answers."
    },
    {
      pos: "The boy usually exercises in the park.",
      posChunks: ["The boy", "usually", "exercises", "in the park."],
      neg: "The boy doesn't exercise in the park.",
      negChunks: ["The boy", "doesn't", "exercise", "in the park."],
      negDistractors: ["don't", "exercises"],
      q: "Does the boy exercise in the park?",
      qChunks: ["Does", "the boy", "exercise", "in the park?"],
      qDistractors: ["exercises"],
      saPronouns: ["he"],
      saDisplay: "he",
      saTip: "'The boy' becomes 'he' in short answers."
    },
    {
      pos: "My father always comes home at 6:00.",
      posChunks: ["My father", "always", "comes home", "at 6:00."],
      neg: "My father doesn't come home at 6:00.",
      negChunks: ["My father", "doesn't", "come home", "at 6:00."],
      negDistractors: ["don't", "comes home"],
      q: "Does my father come home at 6:00?",
      qChunks: ["Does", "my father", "come home", "at 6:00?"],
      qDistractors: ["comes home"],
      saPronouns: ["he"],
      saDisplay: "he",
      saTip: "'My father' becomes 'he' in short answers."
    },
    {
      pos: "The cat never sleeps in the kitchen.",
      posChunks: ["The cat", "never", "sleeps", "in the kitchen."],
      neg: "The cat doesn't sleep in the kitchen.",
      negChunks: ["The cat", "doesn't", "sleep", "in the kitchen."],
      negDistractors: ["don't", "sleeps"],
      negTip: "Drop 'never' with doesn't (no double negative), and use base verb 'sleep'.",
      q: "Does the cat sleep in the kitchen?",
      qChunks: ["Does", "the cat", "sleep", "in the kitchen?"],
      qDistractors: ["sleeps"],
      qTip: "Drop 'never' in the Does question, and use base verb 'sleep'.",
      saPronouns: ["it"],
      saDisplay: "it",
      saTip: "'The cat' becomes 'it' in short answers."
    }
  ];

  var PARTS = [
    { key: "pos", short: "1 Positive", label: "Part 1 · Positive Sentences",   ico: "✅", help: "Tap the chips in order to build each positive sentence." },
    { key: "neg", short: "2 Negative", label: "Part 2 · Negative (doesn't)", ico: "🚫", help: "Change the sentence to negative using doesn't + base verb." },
    { key: "q",   short: "3 Does ?",   label: "Part 3 · Questions with Does", ico: "❓", help: "Build a Yes / No question starting with Does + base verb." },
    { key: "sa",  short: "4 Answers",  label: "Part 4 · Short Answers",      ico: "💬", help: "Read the question and build BOTH the positive and negative short answers." }
  ];

  var SA_BANK = ["Yes,", "No,", "he", "she", "it", "they", "does.", "doesn't."];

  var app = U4.mount({ title: "Does / Doesn't · 4 Parts", eyebrow: "Teen2Teen 2 · Unit 6", backHref: "../", hasAudio: true });
  var stage = app.stage;
  U4.setShortcuts([
    { key: "Tap", label: "Place / undo chip" },
    { key: "L", label: "Listen" },
    { key: "Enter", label: "Check / Next" }
  ]);

  var runMode = "all"; // "all" | "single"
  var phase = "start"; // "start" | "play" | "banner" | "done"
  var partIdx = 0;     // 0..3
  var itemIdx = 0;     // 0..6
  var saStep = "pos";  // "pos" | "neg" (used inside Part 4)
  var saPosBuilt = ""; // completed positive short answer text for Part 4

  var bank = [];       // [{ text, used }]
  var placed = [];     // [bankIndex]
  var requiredLen = 0;
  var locked = false;
  var wrongOnThis = 0;

  var totalSteps = 0;
  var completedSteps = 0;
  var firstTry = 0;
  var streak = 0;
  var bestStreak = 0;
  var mistakes = [];
  var timers = [];

  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }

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
      { label: "Part", value: (partIdx + 1) + " / 4 · " + (Math.min(itemIdx + 1, DATA.length)) + "/" + DATA.length },
      { label: "Score", value: firstTry },
      { label: "Streak", value: streak + "🔥", streak: streak >= 2 }
    ]);
  }

  function updateProgress() {
    if (totalSteps <= 0) { U4.setProgress(0); return; }
    U4.setProgress(Math.min(1, completedSteps / totalSteps));
  }

  function stepperEl() {
    return U4.el("div", { class: "dp-stepper", "aria-label": "Game parts" }, PARTS.map(function (p, i) {
      var cls = "dp-step";
      if (runMode === "all" && i < partIdx) cls += " is-done";
      else if (i === partIdx) cls += " is-active";
      return U4.el("span", { class: cls, text: (runMode === "all" && i < partIdx ? "✓ " : "") + p.short });
    }));
  }

  function intro() {
    clearTimers();
    if (U4.stopClip) U4.stopClip();
    phase = "start";
    U4.setProgress(0);
    updateHud();
    stage.innerHTML = "";

    var grid = U4.el("div", { class: "dp-part-grid" }, PARTS.map(function (p, i) {
      return U4.el("button", {
        class: "dp-part-card",
        type: "button",
        onclick: function () { U4.SFX.tap(); start("single", i); }
      }, [
        U4.el("span", { class: "dp-part-num", text: "Part " + (i + 1) + " · 7 items" }),
        U4.el("span", { class: "dp-part-name", text: p.ico + " " + p.label.replace(/^Part \d+ · /, "") }),
        U4.el("span", { class: "dp-part-sub", text: i === 0 ? "Build with frequency adverbs & -s / -es" : i === 1 ? "Make negatives with doesn't + base verb" : i === 2 ? "Ask questions with Does only" : "Yes, ... does. & No, ... doesn't." })
      ]);
    }));

    stage.appendChild(U4.el("section", { class: "dp-card dp-enter" }, [
      U4.el("p", { class: "dp-kicker", text: "Teen2Teen 2 · Unit 6 · 4 Parts" }),
      U4.el("h2", { class: "dp-intro-title", text: "Positive, Negative, Does & Short Answers" }),
      U4.el("p", { class: "dp-help", text: "Practice all 7 sentences one at a time across 4 parts — or tap any single part below." }),
      U4.el("button", {
        class: "dp-start-btn",
        type: "button",
        text: "Start All 4 Parts →",
        onclick: function () { U4.SFX.tap(); start("all", 0); }
      }),
      grid
    ]));
  }

  function start(selectedMode, startPart) {
    clearTimers();
    if (U4.stopClip) U4.stopClip();
    runMode = selectedMode === "single" ? "single" : "all";
    partIdx = typeof startPart === "number" ? startPart : 0;
    itemIdx = 0;
    saStep = "pos";
    saPosBuilt = "";
    firstTry = 0;
    streak = 0;
    bestStreak = 0;
    mistakes = [];
    completedSteps = 0;
    totalSteps = runMode === "all" ? DATA.length * 4 : DATA.length;
    phase = "play";
    U4.startTimer();
    prepareStep();
  }

  function currentTarget() {
    var it = DATA[itemIdx];
    var pKey = PARTS[partIdx].key;
    if (pKey === "pos") {
      return { answer: it.pos, chunks: it.posChunks, distractors: [], tip: "Put the adverb of frequency before the -s / -es verb." };
    }
    if (pKey === "neg") {
      return { answer: it.neg, chunks: it.negChunks, distractors: it.negDistractors || [], tip: it.negTip || "Use doesn't + base verb (no -s) for he, she, it, and singular nouns." };
    }
    if (pKey === "q") {
      return { answer: it.q, chunks: it.qChunks, distractors: it.qDistractors || [], tip: it.qTip || "Start with Does + subject + base verb (no -s)." };
    }
    // Part 4 short answers
    var isPos = saStep === "pos";
    return {
      answer: (isPos ? "Yes, " : "No, ") + it.saDisplay + (isPos ? " does." : " doesn't."),
      acceptedPronouns: it.saPronouns,
      isPos: isPos,
      tip: it.saTip
    };
  }

  function prepareStep() {
    clearTimers();
    locked = false;
    wrongOnThis = 0;
    placed = [];
    var pKey = PARTS[partIdx].key;
    if (pKey === "sa") {
      requiredLen = 3;
      bank = SA_BANK.map(function (t) { return { text: t, used: false }; });
    } else {
      var target = currentTarget();
      requiredLen = target.chunks.length;
      var pool = target.chunks.concat(target.distractors || []);
      bank = U4.shuffle(pool).map(function (t) { return { text: t, used: false }; });
    }
    renderPlay();
  }

  function setFeedback(mainText, subText, kind) {
    var fb = document.getElementById("dp-msg");
    if (!fb) return;
    fb.innerHTML = "";
    fb.className = "dp-feedback" + (kind ? " " + kind : "");
    if (!mainText) {
      fb.textContent = "\u00a0";
      return;
    }
    fb.appendChild(U4.el("span", { text: mainText }));
    if (subText) fb.appendChild(U4.el("small", { text: subText }));
  }

  function builtText() {
    return placed.map(function (bi) { return bank[bi].text; }).join(" ");
  }

  function renderPlay() {
    var it = DATA[itemIdx];
    var p = PARTS[partIdx];
    var isSA = p.key === "sa";
    updateHud();
    updateProgress();
    stage.innerHTML = "";

    var kids = [
      stepperEl(),
      U4.el("p", { class: "dp-count", text: p.label + " · " + (itemIdx + 1) + " of " + DATA.length })
    ];

    if (p.key === "pos") {
      kids.push(U4.el("p", { class: "dp-help", text: p.help }));
    } else if (p.key === "neg") {
      kids.push(U4.el("div", { class: "dp-ref" }, [
        U4.el("span", { class: "dp-ref-tag", text: "Make this negative (use doesn't)" }),
        U4.el("p", { class: "dp-ref-text", text: it.pos })
      ]));
    } else if (p.key === "q") {
      kids.push(U4.el("div", { class: "dp-ref" }, [
        U4.el("span", { class: "dp-ref-tag", text: "Make a question with Does" }),
        U4.el("p", { class: "dp-ref-text", text: it.pos })
      ]));
    } else {
      kids.push(U4.el("div", { class: "dp-ref is-question" }, [
        U4.el("span", { class: "dp-ref-tag", text: "Question" }),
        U4.el("p", { class: "dp-ref-text", text: it.q })
      ]));
    }

    if (isSA) {
      var posRow = U4.el("div", { class: "dp-sa-row is-pos" + (saStep === "pos" ? " is-active" : " is-done"), id: "dp-sa-pos" }, [
        U4.el("div", { class: "dp-sa-label" }, [
          U4.el("span", { text: "✓ Positive short answer" }),
          U4.el("span", { text: saStep === "pos" ? "Build now" : "Done ✓" })
        ]),
        saStep === "pos"
          ? U4.el("div", { class: "dp-tray is-compact", id: "dp-tray" })
          : U4.el("div", { class: "dp-tray is-compact is-right" }, [U4.el("span", { class: "dp-chip is-locked-text", text: saPosBuilt })])
      ]);

      var negRow = U4.el("div", { class: "dp-sa-row is-neg" + (saStep === "neg" ? " is-active" : ""), id: "dp-sa-neg" }, [
        U4.el("div", { class: "dp-sa-label" }, [
          U4.el("span", { text: "✗ Negative short answer" }),
          U4.el("span", { text: saStep === "neg" ? "Build now" : "Next" })
        ]),
        saStep === "neg"
          ? U4.el("div", { class: "dp-tray is-compact", id: "dp-tray" })
          : U4.el("div", { class: "dp-tray is-compact" }, [U4.el("span", { class: "dp-placeholder", text: "Yes / No …" })])
      ]);

      kids.push(U4.el("div", { class: "dp-sa-rows" }, [posRow, negRow]));
    } else {
      kids.push(U4.el("div", { class: "dp-tray", id: "dp-tray" }));
    }

    kids.push(U4.el("div", { class: "dp-bank", id: "dp-bank" }));
    kids.push(U4.el("p", { class: "dp-feedback", id: "dp-msg", "aria-live": "polite", text: "\u00a0" }));

    var listenBtn = U4.el("button", {
      class: "dp-btn",
      id: "dp-listen",
      type: "button",
      text: "🔊 Listen",
      onclick: function () {
        var speech = isSA
          ? (locked ? it.q + " " + saPosBuilt + " " + builtText() : it.q)
          : (locked ? currentTarget().answer : it.pos);
        speakText(speech, listenBtn);
      }
    });

    var undoBtn = U4.el("button", {
      class: "dp-btn",
      id: "dp-undo",
      type: "button",
      text: "↶ Undo",
      disabled: true,
      onclick: undoLast
    });

    var clearBtn = U4.el("button", {
      class: "dp-btn",
      id: "dp-clear",
      type: "button",
      text: "Clear",
      disabled: true,
      onclick: clearAll
    });

    var checkBtn = U4.el("button", {
      class: "dp-btn is-check",
      id: "dp-check",
      type: "button",
      text: "Check ✓",
      disabled: true,
      onclick: check
    });

    kids.push(U4.el("div", { class: "dp-actions", id: "dp-actions" }, [listenBtn, undoBtn, clearBtn, checkBtn]));

    stage.appendChild(U4.el("section", { class: "dp-card dp-enter" }, kids));
    paintTrayAndBank();
  }

  function paintTrayAndBank() {
    var tray = document.getElementById("dp-tray");
    var bankEl = document.getElementById("dp-bank");
    if (!tray || !bankEl) return;

    tray.innerHTML = "";
    if (!placed.length) {
      tray.appendChild(U4.el("span", {
        class: "dp-placeholder",
        text: PARTS[partIdx].key === "sa"
          ? (saStep === "pos" ? "Tap: Yes, + pronoun + does." : "Tap: No, + pronoun + doesn't.")
          : "Tap the chips below in order…"
      }));
    } else {
      placed.forEach(function (bi, posIdx) {
        tray.appendChild(U4.el("button", {
          class: "dp-chip is-placed" + (locked ? " is-right" : ""),
          type: "button",
          text: bank[bi].text,
          disabled: locked,
          "aria-label": "Remove " + bank[bi].text,
          onclick: function () { removePlaced(posIdx); }
        }));
      });
    }

    bankEl.innerHTML = "";
    bank.forEach(function (chip, bi) {
      bankEl.appendChild(U4.el("button", {
        class: "dp-chip" + (chip.used ? " is-used" : ""),
        type: "button",
        text: chip.text,
        disabled: locked || chip.used || placed.length >= requiredLen,
        onclick: function () { pickChip(bi); }
      }));
    });

    var undoBtn = document.getElementById("dp-undo");
    var clearBtn = document.getElementById("dp-clear");
    var checkBtn = document.getElementById("dp-check");
    if (undoBtn) undoBtn.disabled = locked || placed.length === 0;
    if (clearBtn) clearBtn.disabled = locked || placed.length === 0;
    if (checkBtn) checkBtn.disabled = locked || placed.length !== requiredLen;
  }

  function pickChip(bi) {
    if (locked || bank[bi].used || placed.length >= requiredLen) return;
    U4.SFX.tap();
    bank[bi].used = true;
    placed.push(bi);
    var tray = document.getElementById("dp-tray");
    if (tray) tray.classList.remove("is-wrong");
    setFeedback("", "", "");
    paintTrayAndBank();
  }

  function removePlaced(posIdx) {
    if (locked) return;
    U4.SFX.tap();
    var bi = placed.splice(posIdx, 1)[0];
    if (bank[bi]) bank[bi].used = false;
    var tray = document.getElementById("dp-tray");
    if (tray) tray.classList.remove("is-wrong");
    paintTrayAndBank();
  }

  function undoLast() {
    if (locked || !placed.length) return;
    removePlaced(placed.length - 1);
  }

  function clearAll() {
    if (locked || !placed.length) return;
    U4.SFX.tap();
    placed.forEach(function (bi) { bank[bi].used = false; });
    placed = [];
    var tray = document.getElementById("dp-tray");
    if (tray) tray.classList.remove("is-wrong");
    setFeedback("", "", "");
    paintTrayAndBank();
  }

  function check() {
    if (locked || placed.length !== requiredLen || phase !== "play") return;
    var it = DATA[itemIdx];
    var p = PARTS[partIdx];
    var target = currentTarget();
    var yours = builtText();
    var ok = false;

    if (p.key === "sa") {
      var w0 = bank[placed[0]].text;
      var w1 = bank[placed[1]].text;
      var w2 = bank[placed[2]].text;
      var okHead = saStep === "pos" ? w0 === "Yes," : w0 === "No,";
      var okPron = target.acceptedPronouns.indexOf(w1) !== -1;
      var okAux = saStep === "pos" ? w2 === "does." : w2 === "doesn't.";
      ok = okHead && okPron && okAux;
    } else {
      ok = yours === target.answer;
    }

    var tray = document.getElementById("dp-tray");
    var saRow = p.key === "sa" ? document.getElementById(saStep === "pos" ? "dp-sa-pos" : "dp-sa-neg") : null;

    if (ok) {
      U4.SFX.ok();
      if (tray) tray.className = "dp-tray is-right" + (p.key === "sa" ? " is-compact" : "");

      // Inside Part 4, after Positive short answer move straight to Negative short answer for the same question
      if (p.key === "sa" && saStep === "pos") {
        locked = true;
        saPosBuilt = yours;
        var posWrong = wrongOnThis;
        setFeedback("Great! Now build the negative short answer.", "", "is-ok");
        later(function () {
          saStep = "neg";
          locked = false;
          wrongOnThis = posWrong;
          placed = [];
          bank = SA_BANK.map(function (t) { return { text: t, used: false }; });
          renderPlay();
        }, 700);
        return;
      }

      locked = true;
      completedSteps++;
      updateProgress();
      if (wrongOnThis === 0) {
        firstTry++;
        streak++;
        if (streak > bestStreak) bestStreak = streak;
      } else {
        streak = 0;
      }
      updateHud();
      U4.burst(["✨", "⭐", "🎉"]);
      paintTrayAndBank();

      if (p.key === "sa") {
        setFeedback("Yes! " + saPosBuilt + " / " + yours, target.tip, "is-ok");
      } else {
        setFeedback("Yes! " + target.answer, target.tip, "is-ok");
      }

      var actions = document.getElementById("dp-actions");
      if (actions) {
        var listenBtn = document.getElementById("dp-listen");
        var isLastInPart = itemIdx + 1 >= DATA.length;
        var isVeryLast = isLastInPart && (runMode === "single" || partIdx + 1 >= PARTS.length);
        var nextLabel = isVeryLast
          ? "Finish →"
          : (isLastInPart ? "Next Part →" : "Next →");
        var nextBtn = U4.el("button", {
          class: "dp-btn is-next",
          id: "dp-next",
          type: "button",
          text: nextLabel,
          onclick: function () { U4.SFX.tap(); advance(); }
        });
        actions.innerHTML = "";
        if (listenBtn) {
          listenBtn.textContent = "🔊 Hear answer";
          actions.appendChild(listenBtn);
        }
        actions.appendChild(nextBtn);
        nextBtn.focus({ preventScroll: true });
      }
      return;
    }

    // Wrong answer
    wrongOnThis++;
    streak = 0;
    if (wrongOnThis === 1) {
      mistakes.push({
        prompt: p.key === "sa"
          ? it.q + " (" + (saStep === "pos" ? "positive" : "negative") + ")"
          : p.short.replace(/^\d+\s+/, "") + ": " + (p.key === "pos" ? it.posChunks[0] + " …" : it.pos),
        yours: yours,
        answer: target.answer
      });
    }
    updateHud();
    U4.SFX.wrong();
    if (tray) {
      tray.classList.remove("is-wrong");
      void tray.offsetWidth;
      tray.classList.add("is-wrong");
    }
    if (saRow) {
      saRow.classList.remove("is-wrong");
      void saRow.offsetWidth;
      saRow.classList.add("is-wrong");
      later(function () { saRow.classList.remove("is-wrong"); }, 420);
    }
    setFeedback("Not quite — check the order and verb form!", target.tip, "is-bad");
  }

  function advance() {
    clearTimers();
    if (phase !== "play") return;
    saStep = "pos";
    saPosBuilt = "";
    itemIdx++;
    if (itemIdx < DATA.length) {
      prepareStep();
      return;
    }
    if (runMode === "single" || partIdx + 1 >= PARTS.length) {
      finish();
      return;
    }
    // Show part transition banner
    partIdx++;
    itemIdx = 0;
    showPartBanner();
  }

  function showPartBanner() {
    phase = "banner";
    var p = PARTS[partIdx];
    stage.innerHTML = "";
    stage.appendChild(U4.el("section", { class: "dp-card dp-enter" }, [
      stepperEl(),
      U4.el("div", { class: "dp-banner" }, [
        U4.el("span", { class: "dp-banner-ico", "aria-hidden": "true", text: p.ico }),
        U4.el("p", { class: "dp-kicker", text: "Part " + partIdx + " Complete!" }),
        U4.el("h2", { text: p.label }),
        U4.el("p", { class: "dp-help", text: p.help }),
        U4.el("button", {
          class: "dp-start-btn",
          id: "dp-go-part",
          type: "button",
          text: "Start Part " + (partIdx + 1) + " →",
          onclick: function () {
            U4.SFX.tap();
            phase = "play";
            prepareStep();
          }
        })
      ])
    ]));
    var goBtn = document.getElementById("dp-go-part");
    if (goBtn) goBtn.focus({ preventScroll: true });
  }

  function finish() {
    clearTimers();
    if (U4.stopClip) U4.stopClip();
    phase = "done";
    U4.setProgress(1);
    U4.SFX.win();
    var acc = Math.round((firstTry / totalSteps) * 100);
    var stars = acc >= 90 ? 3 : acc >= 70 ? 2 : acc >= 40 ? 1 : 0;
    U4.finish({
      gameId: GAME,
      gameName: GAME_NAME,
      unit: "Teen2Teen 2 · Unit 6",
      correct: firstTry,
      total: totalSteps,
      accuracy: acc,
      stars: stars,
      bestStreak: bestStreak,
      timeMs: U4.stopTimer(),
      mistakes: mistakes,
      onAgain: function () { start(runMode, runMode === "all" ? 0 : partIdx); },
      onModes: intro,
      backHref: "../",
      nextHref: "../mark-sara-chart/",
      nextLabel: "Mark & Sara Chart →"
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : "";
    if (phase === "start") {
      if (e.key === "Enter" && tag !== "button" && tag !== "a") {
        e.preventDefault();
        start("all", 0);
      }
      return;
    }
    if (phase === "banner") {
      if (e.key === "Enter" && tag !== "button" && tag !== "a") {
        e.preventDefault();
        var gb = document.getElementById("dp-go-part");
        if (gb) gb.click();
      }
      return;
    }
    if (phase !== "play") return;
    if ((e.key === "l" || e.key === "L") && tag !== "input") {
      var lb = document.getElementById("dp-listen");
      if (lb) {
        e.preventDefault();
        lb.click();
      }
    } else if (e.key === "Backspace" && !locked && placed.length > 0 && tag !== "input") {
      e.preventDefault();
      undoLast();
    } else if (e.key === "Enter" && tag !== "button" && tag !== "a") {
      if (locked) {
        var nb = document.getElementById("dp-next");
        if (nb) { e.preventDefault(); nb.click(); }
      } else if (placed.length === requiredLen) {
        e.preventDefault();
        check();
      }
    }
  });

  intro();
})();
