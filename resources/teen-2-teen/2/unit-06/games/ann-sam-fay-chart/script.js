/* Ann, Sam & Fay Chart · Teen2Teen 2 Unit 6
 * Workbook exercise: Look at the chart. Write yes/no questions and short answers.
 *   - Build Mode: 2-step chip builder (Question → Short Answer) beside the chart.
 *   - Write Mode: Scrollable 6-item worksheet where students type both lines.
 */
(function () {
  "use strict";

  var U4 = window.U4;
  if (!U4) return;

  var GAME = "ann-sam-fay-chart";
  var GAME_NAME = "Ann, Sam & Fay Chart";

  var CHART = [
    { key: "guitar",  activity: "play guitar",  ann: true,  sam: false, fay: false },
    { key: "hats",    activity: "wear hats",    ann: true,  sam: false, fay: true  },
    { key: "running", activity: "like running", ann: false, sam: true,  fay: true  }
  ];

  var ITEMS = [
    {
      num: 1,
      prompt: "Ann / play guitar?",
      activityKey: "guitar",
      people: ["ann"],
      aux: "Does",
      wrongAux: "Do",
      subjectQ: "Ann",
      baseVerb: "play",
      wrongVerb: "plays",
      q: "Does Ann play guitar?",
      qChunks: ["Does", "Ann", "play", "guitar?"],
      qDistractors: ["Do", "plays"],
      a: "Yes, she does.",
      isYes: true,
      pronoun: "she",
      saAux: "does.",
      qTip: "Use 'Does' with Ann (she) + base verb 'play'.",
      aTip: "Ann has ✓ for play guitar → Yes, she does.",
      isExample: true
    },
    {
      num: 2,
      prompt: "Sam / wear hats?",
      activityKey: "hats",
      people: ["sam"],
      aux: "Does",
      wrongAux: "Do",
      subjectQ: "Sam",
      baseVerb: "wear",
      wrongVerb: "wears",
      q: "Does Sam wear hats?",
      qChunks: ["Does", "Sam", "wear", "hats?"],
      qDistractors: ["Do", "wears"],
      a: "No, he doesn't.",
      isYes: false,
      pronoun: "he",
      saAux: "doesn't.",
      qTip: "Use 'Does' with Sam (he) + base verb 'wear'.",
      aTip: "Sam has ✗ for wear hats → No, he doesn't."
    },
    {
      num: 3,
      prompt: "Sam and Fay / play guitar?",
      activityKey: "guitar",
      people: ["sam", "fay"],
      aux: "Do",
      wrongAux: "Does",
      subjectQ: "Sam and Fay",
      baseVerb: "play",
      wrongVerb: "plays",
      q: "Do Sam and Fay play guitar?",
      qChunks: ["Do", "Sam and Fay", "play", "guitar?"],
      qDistractors: ["Does", "plays"],
      a: "No, they don't.",
      isYes: false,
      pronoun: "they",
      saAux: "don't.",
      qTip: "'Sam and Fay' is plural (they) → use 'Do'.",
      aTip: "Both Sam and Fay have ✗ for play guitar → No, they don't."
    },
    {
      num: 4,
      prompt: "Sam and Fay / like running?",
      activityKey: "running",
      people: ["sam", "fay"],
      aux: "Do",
      wrongAux: "Does",
      subjectQ: "Sam and Fay",
      baseVerb: "like",
      wrongVerb: "likes",
      q: "Do Sam and Fay like running?",
      qChunks: ["Do", "Sam and Fay", "like", "running?"],
      qDistractors: ["Does", "likes"],
      a: "Yes, they do.",
      isYes: true,
      pronoun: "they",
      saAux: "do.",
      qTip: "'Sam and Fay' is plural (they) → use 'Do'.",
      aTip: "Both Sam and Fay have ✓ for like running → Yes, they do."
    },
    {
      num: 5,
      prompt: "Ann / like running?",
      activityKey: "running",
      people: ["ann"],
      aux: "Does",
      wrongAux: "Do",
      subjectQ: "Ann",
      baseVerb: "like",
      wrongVerb: "likes",
      q: "Does Ann like running?",
      qChunks: ["Does", "Ann", "like", "running?"],
      qDistractors: ["Do", "likes"],
      a: "No, she doesn't.",
      isYes: false,
      pronoun: "she",
      saAux: "doesn't.",
      qTip: "Use 'Does' with Ann (she) + base verb 'like'.",
      aTip: "Ann has ✗ for like running → No, she doesn't."
    },
    {
      num: 6,
      prompt: "Fay / wear hats?",
      activityKey: "hats",
      people: ["fay"],
      aux: "Does",
      wrongAux: "Do",
      subjectQ: "Fay",
      baseVerb: "wear",
      wrongVerb: "wears",
      q: "Does Fay wear hats?",
      qChunks: ["Does", "Fay", "wear", "hats?"],
      qDistractors: ["Do", "wears"],
      a: "Yes, she does.",
      isYes: true,
      pronoun: "she",
      saAux: "does.",
      qTip: "Use 'Does' with Fay (she) + base verb 'wear'.",
      aTip: "Fay has ✓ for wear hats → Yes, she does."
    }
  ];

  var SA_BANK = ["Yes,", "No,", "he", "she", "they", "do.", "don't.", "does.", "doesn't."];

  var app = U4.mount({
    title: "Ann, Sam & Fay Chart",
    eyebrow: "Teen2Teen 2 · Unit 6",
    backHref: "../",
    hasAudio: true
  });
  var stage = app.stage;
  U4.setShortcuts([
    { key: "Tap", label: "Place / undo chip" },
    { key: "L", label: "Listen" },
    { key: "Enter", label: "Check / Next" }
  ]);

  var phase = "start"; // "start" | "play" | "done"
  var mode = "build";  // "build" | "write"
  var showGuide = false;

  // Build state
  var idx = 0;
  var step = "q"; // "q" | "a"
  var bank = [];
  var placed = [];
  var requiredLen = 0;
  var locked = false;
  var buildDone = {};     // { [i]: true }
  var buildWrong = {};    // { [i]: count }

  // Write state
  var writeQ = ITEMS.map(function () { return ""; });
  var writeA = ITEMS.map(function () { return ""; });
  var writeDone = {};
  var writeWrong = {};
  var writeMsg = {};
  var activeWsIdx = 0;

  var streak = 0;
  var bestStreak = 0;
  var mistakes = [];

  function speakText(text, btn) {
    if (!text) return;
    if (btn) btn.classList.add("is-playing");
    U4.playClip("", {
      fallbackText: text,
      onEnd: function () { if (btn) btn.classList.remove("is-playing"); }
    });
  }

  function countDone() {
    var map = mode === "build" ? buildDone : writeDone;
    var n = 0;
    for (var i = 0; i < ITEMS.length; i++) if (map[i]) n++;
    return n;
  }

  function countFirstTry() {
    var doneMap = mode === "build" ? buildDone : writeDone;
    var wrongMap = mode === "build" ? buildWrong : writeWrong;
    var n = 0;
    for (var i = 0; i < ITEMS.length; i++) {
      if (doneMap[i] && !wrongMap[i]) n++;
    }
    return n;
  }

  function updateHud() {
    if (phase === "start") {
      U4.setHud([]);
      U4.setProgress(0);
      return;
    }
    var done = countDone();
    U4.setProgress(done / ITEMS.length);
    U4.setHud([
      { label: "Done", value: done + " / " + ITEMS.length },
      { label: "1st Try", value: countFirstTry() },
      { label: "Streak", value: streak + "🔥", streak: streak >= 2 }
    ]);
  }

  function markBadge(val) {
    return U4.el("span", {
      class: "asf-mark " + (val ? "is-yes" : "is-no"),
      "aria-label": val ? "Yes" : "No",
      text: val ? "✓" : "✗"
    });
  }

  function buildChartPanel(options) {
    var opts = options || {};
    var interactive = opts.interactive !== false;
    var focus = opts.focusItem || null;
    var solved = Boolean(opts.solved);
    var spotlight = Boolean(interactive && focus && (showGuide || solved));

    var rows = CHART.map(function (row) {
      var isRow = spotlight && focus.activityKey === row.key;
      function cellCls(p) {
        if (!isRow || focus.people.indexOf(p) === -1) return "asf-mark-cell";
        return "asf-mark-cell " + (solved ? "is-cell-correct" : "is-cell-target");
      }
      return U4.el("tr", { class: isRow ? "is-row-focus" : "" }, [
        U4.el("td", { class: "asf-act-cell", text: row.activity }),
        U4.el("td", { class: cellCls("ann") }, [markBadge(row.ann)]),
        U4.el("td", { class: cellCls("sam") }, [markBadge(row.sam)]),
        U4.el("td", { class: cellCls("fay") }, [markBadge(row.fay)])
      ]);
    });

    function thCls(p) {
      return "asf-col-p" + (spotlight && focus.people.indexOf(p) !== -1 ? " is-col-focus" : "");
    }

    var headChildren = [
      U4.el("h3", { class: "asf-chart-title" }, [
        U4.el("span", { "aria-hidden": "true", text: "📋" }),
        U4.el("span", { text: "Ann, Sam & Fay" })
      ])
    ];
    if (interactive) {
      headChildren.push(U4.el("button", {
        type: "button",
        class: "asf-guide-btn" + (showGuide ? " is-on" : ""),
        text: showGuide ? "Guide: ON" : "Guide: OFF",
        "aria-pressed": showGuide ? "true" : "false",
        onclick: function () { U4.SFX.tap(); showGuide = !showGuide; refreshChartSlot(); }
      }));
    }

    return U4.el("aside", { class: "asf-card asf-chart-panel", "aria-label": "Ann, Sam, and Fay chart" }, [
      U4.el("div", { class: "asf-chart-head" }, headChildren),
      U4.el("div", { class: "asf-table-wrap" }, [
        U4.el("table", { class: "asf-table" }, [
          U4.el("thead", {}, [
            U4.el("tr", {}, [
              U4.el("th", { text: "Activity" }),
              U4.el("th", { class: thCls("ann") }, [
                U4.el("span", { class: "asf-phead" }, [
                  U4.el("span", { class: "asf-pdot is-ann", "aria-hidden": "true" }),
                  U4.el("span", { text: "Ann" })
                ])
              ]),
              U4.el("th", { class: thCls("sam") }, [
                U4.el("span", { class: "asf-phead" }, [
                  U4.el("span", { class: "asf-pdot is-sam", "aria-hidden": "true" }),
                  U4.el("span", { text: "Sam" })
                ])
              ]),
              U4.el("th", { class: thCls("fay") }, [
                U4.el("span", { class: "asf-phead" }, [
                  U4.el("span", { class: "asf-pdot is-fay", "aria-hidden": "true" }),
                  U4.el("span", { text: "Fay" })
                ])
              ])
            ])
          ]),
          U4.el("tbody", {}, rows)
        ])
      ]),
      U4.el("div", { class: "asf-tip-box" }, [
        U4.el("strong", { text: "Tip: " }),
        document.createTextNode("One person (Ann, Sam, Fay) → "),
        U4.el("strong", { text: "Does" }),
        document.createTextNode(". Two people (Sam and Fay) → "),
        U4.el("strong", { text: "Do" }),
        document.createTextNode(". Always use the base verb in questions!")
      ])
    ]);
  }

  function refreshChartSlot() {
    var slot = document.getElementById("asf-chart-slot");
    if (!slot) return;
    var focus = phase === "play" ? (mode === "build" ? ITEMS[idx] : ITEMS[activeWsIdx]) : null;
    var solved = mode === "build" ? Boolean(buildDone[idx] && locked) : Boolean(writeDone[activeWsIdx]);
    slot.innerHTML = "";
    slot.appendChild(buildChartPanel({ interactive: true, focusItem: focus, solved: solved }));
  }

  /* ---------------- Intro ---------------- */
  function intro() {
    if (U4.stopClip) U4.stopClip();
    phase = "start";
    updateHud();
    stage.innerHTML = "";

    stage.appendChild(U4.el("div", { class: "asf-intro asf-enter" }, [
      U4.el("section", { class: "asf-card asf-intro-hero" }, [
        U4.el("p", { class: "asf-kicker", text: "Teen2Teen 2 · Unit 6 · Grammar Chart" }),
        U4.el("h2", { class: "asf-intro-title", text: "Ann, Sam & Fay: Questions & Answers" }),
        U4.el("p", { class: "asf-intro-sub", text: "Use the chart to make all 6 Do / Does yes/no questions and short answers — tap chips or type them like the workbook." }),
        U4.el("div", { class: "asf-example" }, [
          U4.el("span", { text: "Example #1: Ann / play guitar? →" }),
          U4.el("strong", { text: "Does Ann play guitar? Yes, she does." })
        ])
      ]),
      U4.el("div", { class: "asf-mode-grid" }, [
        U4.el("button", {
          type: "button",
          class: "asf-mode-btn is-primary",
          onclick: function () { U4.SFX.tap(); start("build"); }
        }, [
          U4.el("span", { class: "asf-mode-badge", text: "Recommended · 2-Step Chips" }),
          U4.el("span", { class: "asf-mode-title", text: "🧩 Build with Chips" }),
          U4.el("span", { class: "asf-mode-desc", text: "First build the question, then pick the matching short answer from the chart." })
        ]),
        U4.el("button", {
          type: "button",
          class: "asf-mode-btn",
          onclick: function () { U4.SFX.tap(); start("write"); }
        }, [
          U4.el("span", { class: "asf-mode-badge", text: "Scrollable Worksheet · Type" }),
          U4.el("span", { class: "asf-mode-title", text: "✍️ Write All 6 Q&As" }),
          U4.el("span", { class: "asf-mode-desc", text: "Type all 6 questions and short answers beside the sticky chart on desktop." })
        ])
      ]),
      buildChartPanel({ interactive: false })
    ]));
  }

  function start(selectedMode) {
    if (U4.stopClip) U4.stopClip();
    mode = selectedMode === "write" ? "write" : "build";
    phase = "play";
    idx = 0;
    step = "q";
    activeWsIdx = 0;
    streak = 0;
    bestStreak = 0;
    mistakes = [];
    buildDone = {};
    buildWrong = {};
    writeQ = ITEMS.map(function () { return ""; });
    writeA = ITEMS.map(function () { return ""; });
    writeDone = {};
    writeWrong = {};
    writeMsg = {};
    U4.startTimer();
    if (mode === "build") prepareBuildItem(0);
    else renderWorkspace();
  }

  function switchMode(nextMode) {
    if (mode === nextMode) return;
    U4.SFX.tap();
    start(nextMode);
  }

  function modeBar() {
    return U4.el("div", { class: "asf-mode-bar" }, [
      U4.el("div", { class: "asf-seg", role: "tablist", "aria-label": "Game mode" }, [
        U4.el("button", {
          type: "button",
          role: "tab",
          class: mode === "build" ? "is-active" : "",
          text: "🧩 Build",
          onclick: function () { switchMode("build"); }
        }),
        U4.el("button", {
          type: "button",
          role: "tab",
          class: mode === "write" ? "is-active" : "",
          text: "✍️ Write All 6",
          onclick: function () { switchMode("write"); }
        })
      ]),
      U4.el("span", {
        class: "asf-scroll-hint",
        text: mode === "write" ? "Scroll to answer all 6" : "Item " + (idx + 1) + " of " + ITEMS.length
      })
    ]);
  }

  function renderWorkspace() {
    updateHud();
    stage.innerHTML = "";
    var chartSlot = U4.el("div", { id: "asf-chart-slot" });
    var workCol = U4.el("div", { class: "asf-work-col" });
    workCol.appendChild(modeBar());
    workCol.appendChild(mode === "build" ? renderBuildCard() : renderWriteList());
    stage.appendChild(U4.el("div", { class: "asf-layout asf-enter" }, [chartSlot, workCol]));
    refreshChartSlot();
  }

  /* ---------------- Build Mode ---------------- */
  function prepareBuildItem(nextIdx) {
    idx = nextIdx;
    placed = [];
    var it = ITEMS[idx];
    if (buildDone[idx]) {
      step = "a";
      locked = true;
      bank = [];
      requiredLen = 0;
    } else {
      step = "q";
      locked = false;
      requiredLen = it.qChunks.length;
      bank = U4.shuffle(it.qChunks.concat(it.qDistractors)).map(function (t) { return { text: t, used: false }; });
    }
    renderWorkspace();
  }

  function renderBuildCard() {
    var it = ITEMS[idx];
    var qSolved = step === "a" || Boolean(buildDone[idx]);
    var aSolved = Boolean(buildDone[idx]);

    var qRow = U4.el("div", { class: "asf-step-row" + (qSolved ? " is-done" : " is-active") }, [
      U4.el("div", { class: "asf-step-label" }, [
        U4.el("span", { text: "1. Yes / No Question" }),
        U4.el("span", { text: qSolved ? "Done ✓" : "Build now" })
      ]),
      qSolved
        ? U4.el("div", { class: "asf-tray is-right" }, [U4.el("span", { class: "asf-locked-text", text: it.q })])
        : U4.el("div", { class: "asf-tray", id: "asf-tray" })
    ]);

    var aRow = U4.el("div", { class: "asf-step-row" + (aSolved ? " is-done" : (step === "a" ? " is-active" : "")) }, [
      U4.el("div", { class: "asf-step-label" }, [
        U4.el("span", { text: "2. Short Answer (from chart)" }),
        U4.el("span", { text: aSolved ? "Done ✓" : (step === "a" ? "Build now" : "Next") })
      ]),
      aSolved
        ? U4.el("div", { class: "asf-tray is-right" }, [U4.el("span", { class: "asf-locked-text", text: it.a })])
        : (step === "a"
          ? U4.el("div", { class: "asf-tray", id: "asf-tray" })
          : U4.el("div", { class: "asf-tray" }, [U4.el("span", { class: "asf-placeholder", text: "Yes / No …" })]))
    ]);

    var card = U4.el("section", { class: "asf-card asf-build-card" }, [
      U4.el("div", { class: "asf-meta-row" }, [
        U4.el("span", { class: "asf-num-pill", text: "Item " + it.num + " / " + ITEMS.length + (it.isExample ? " · Example" : "") }),
        U4.el("span", { class: "asf-scroll-hint", text: it.people.length > 1 ? "Plural (they)" : "Singular" })
      ]),
      U4.el("div", { class: "asf-prompt-box" }, [
        U4.el("span", { class: "asf-prompt-label", text: "Look at the chart and write Q & A" }),
        U4.el("p", { class: "asf-prompt-text", text: it.prompt })
      ]),
      U4.el("div", { class: "asf-step-rows" }, [qRow, aRow]),
      U4.el("div", { class: "asf-bank", id: "asf-bank" }),
      U4.el("p", {
        class: "asf-feedback" + (locked ? " is-ok" : ""),
        id: "asf-msg",
        "aria-live": "polite",
        text: locked ? "✓ " + it.q + " — " + it.a : "\u00a0"
      }),
      U4.el("div", { class: "asf-actions", id: "asf-actions" }),
      U4.el("div", { class: "asf-qdots", "aria-label": "Jump to item" }, ITEMS.map(function (item, i) {
        return U4.el("button", {
          type: "button",
          class: "asf-qdot" + (i === idx ? " is-current" : "") + (buildDone[i] ? " is-done" : ""),
          text: buildDone[i] ? "✓" : String(item.num),
          onclick: function () { U4.SFX.tap(); prepareBuildItem(i); }
        });
      }))
    ]);

    setTimeout(paintBuildParts, 0);
    return card;
  }

  function paintBuildParts() {
    var tray = document.getElementById("asf-tray");
    var bankEl = document.getElementById("asf-bank");
    var actions = document.getElementById("asf-actions");
    if (!bankEl || !actions) return;

    if (tray && !locked) {
      tray.innerHTML = "";
      if (!placed.length) {
        tray.appendChild(U4.el("span", {
          class: "asf-placeholder",
          text: step === "q" ? "Tap chips to build the question…" : "Tap: Yes/No + pronoun + aux."
        }));
      } else {
        placed.forEach(function (bi, posIdx) {
          tray.appendChild(U4.el("button", {
            type: "button",
            class: "asf-chip is-placed",
            text: bank[bi].text,
            onclick: function () { removePlaced(posIdx); }
          }));
        });
      }
    }

    bankEl.innerHTML = "";
    if (!locked) {
      bank.forEach(function (chip, bi) {
        bankEl.appendChild(U4.el("button", {
          type: "button",
          class: "asf-chip" + (chip.used ? " is-used" : ""),
          text: chip.text,
          disabled: chip.used || placed.length >= requiredLen,
          onclick: function () { pickChip(bi); }
        }));
      });
    }

    actions.innerHTML = "";
    var listenBtn = U4.el("button", {
      type: "button",
      class: "asf-btn",
      id: "asf-listen",
      text: locked ? "🔊 Hear Q & A" : "🔊 Listen",
      onclick: function () {
        var it = ITEMS[idx];
        speakText(locked ? it.q + " " + it.a : (step === "a" ? it.q : it.prompt), listenBtn);
      }
    });
    actions.appendChild(listenBtn);

    if (locked) {
      var allDone = countDone() === ITEMS.length;
      actions.appendChild(U4.el("button", {
        type: "button",
        class: "asf-btn is-next",
        id: "asf-next",
        text: allDone ? "Finish →" : "Next →",
        onclick: function () { U4.SFX.tap(); advanceBuild(); }
      }));
    } else {
      actions.appendChild(U4.el("button", {
        type: "button",
        class: "asf-btn",
        text: "💡 Hint",
        onclick: function () {
          U4.SFX.tap();
          showGuide = true;
          refreshChartSlot();
          setBuildMsg("Hint", step === "q" ? ITEMS[idx].qTip : ITEMS[idx].aTip, "");
        }
      }));
      actions.appendChild(U4.el("button", {
        type: "button",
        class: "asf-btn",
        text: "↶ Undo",
        disabled: placed.length === 0,
        onclick: undoBuild
      }));
      actions.appendChild(U4.el("button", {
        type: "button",
        class: "asf-btn",
        text: "Clear",
        disabled: placed.length === 0,
        onclick: clearBuild
      }));
      actions.appendChild(U4.el("button", {
        type: "button",
        class: "asf-btn is-check",
        id: "asf-check",
        text: "Check ✓",
        disabled: placed.length !== requiredLen,
        onclick: checkBuild
      }));
    }
  }

  function setBuildMsg(main, sub, kind) {
    var el = document.getElementById("asf-msg");
    if (!el) return;
    el.innerHTML = "";
    el.className = "asf-feedback" + (kind ? " " + kind : "");
    if (!main) { el.textContent = "\u00a0"; return; }
    el.appendChild(U4.el("span", { text: main }));
    if (sub) el.appendChild(U4.el("small", { text: sub }));
  }

  function pickChip(bi) {
    if (locked || bank[bi].used || placed.length >= requiredLen) return;
    U4.SFX.tap();
    bank[bi].used = true;
    placed.push(bi);
    var tray = document.getElementById("asf-tray");
    if (tray) tray.classList.remove("is-wrong");
    setBuildMsg("", "", "");
    paintBuildParts();
  }

  function removePlaced(posIdx) {
    if (locked) return;
    U4.SFX.tap();
    var bi = placed.splice(posIdx, 1)[0];
    if (bank[bi]) bank[bi].used = false;
    paintBuildParts();
  }

  function undoBuild() {
    if (locked || !placed.length) return;
    removePlaced(placed.length - 1);
  }

  function clearBuild() {
    if (locked || !placed.length) return;
    U4.SFX.tap();
    placed.forEach(function (bi) { bank[bi].used = false; });
    placed = [];
    paintBuildParts();
  }

  function checkBuild() {
    if (locked || placed.length !== requiredLen) return;
    var it = ITEMS[idx];
    var yours = placed.map(function (bi) { return bank[bi].text; }).join(" ");
    var expected = step === "q" ? it.q : it.a;
    var tray = document.getElementById("asf-tray");

    if (yours === expected) {
      U4.SFX.ok();
      if (step === "q") {
        step = "a";
        placed = [];
        requiredLen = 3;
        bank = SA_BANK.map(function (t) { return { text: t, used: false }; });
        renderWorkspace();
        setBuildMsg("Great! Now check the chart and build the short answer.", "", "is-ok");
        return;
      }

      locked = true;
      buildDone[idx] = true;
      if (!buildWrong[idx]) {
        streak++;
        if (streak > bestStreak) bestStreak = streak;
      } else {
        streak = 0;
      }
      U4.burst(["✨", "⭐", "🎉"]);
      renderWorkspace();
      var nb = document.getElementById("asf-next");
      if (nb) nb.focus({ preventScroll: true });
      return;
    }

    buildWrong[idx] = (buildWrong[idx] || 0) + 1;
    streak = 0;
    if (buildWrong[idx] === 1) {
      mistakes.push({ prompt: it.prompt + (step === "q" ? " (Q)" : " (A)"), yours: yours, answer: expected });
    }
    U4.SFX.wrong();
    updateHud();
    if (tray) {
      tray.classList.remove("is-wrong");
      void tray.offsetWidth;
      tray.classList.add("is-wrong");
    }
    setBuildMsg("Not quite — try again!", step === "q" ? it.qTip : it.aTip, "is-bad");
  }

  function advanceBuild() {
    if (countDone() === ITEMS.length) {
      finish();
      return;
    }
    for (var s = 1; s <= ITEMS.length; s++) {
      var next = (idx + s) % ITEMS.length;
      if (!buildDone[next]) {
        prepareBuildItem(next);
        return;
      }
    }
  }

  /* ---------------- Write Mode ---------------- */
  function normQ(s) {
    return String(s || "").trim().replace(/[’‘]/g, "'").replace(/\s+/g, " ").replace(/\?+$/, "").toLowerCase();
  }

  function normA(s) {
    return String(s || "").trim().replace(/[’‘]/g, "'").replace(/\s+/g, " ").replace(/,/g, ", ").replace(/\s+/g, " ").replace(/\.+$/, "").toLowerCase();
  }

  function diagnoseWrite(it, rq, ra) {
    var q = normQ(rq);
    var a = normA(ra);
    if (q !== normQ(it.q)) {
      if (q.indexOf(it.wrongAux.toLowerCase() + " ") === 0) return it.qTip;
      if (q.indexOf(it.wrongVerb) !== -1) return "Use the base verb '" + it.baseVerb + "' after " + it.aux + ".";
      return it.qTip;
    }
    if (a !== normA(it.a)) {
      return it.aTip;
    }
    return it.aTip;
  }

  function renderWriteList() {
    var list = U4.el("div", { class: "asf-ws-list" }, ITEMS.map(function (it, i) {
      var isDone = Boolean(writeDone[i]);
      var msg = writeMsg[i];
      var cls = "asf-ws-item" + (isDone ? " is-done" : (msg && msg.kind === "is-bad" ? " is-wrong" : ""));

      var qIn = U4.el("input", {
        type: "text",
        class: "asf-input",
        id: "asf-q-" + i,
        autocomplete: "off",
        spellcheck: "false",
        value: isDone ? it.q : writeQ[i],
        disabled: isDone,
        placeholder: it.isExample ? "Example: Does Ann play guitar?" : "Does / Do ... ?",
        onfocus: function () { activeWsIdx = i; refreshChartSlot(); },
        oninput: function (e) { writeQ[i] = e.target.value; },
        onkeydown: function (e) {
          if (e.key === "Enter") {
            e.preventDefault();
            var ai = document.getElementById("asf-a-" + i);
            if (ai) ai.focus();
          }
        }
      });

      var aIn = U4.el("input", {
        type: "text",
        class: "asf-input",
        id: "asf-a-" + i,
        autocomplete: "off",
        spellcheck: "false",
        value: isDone ? it.a : writeA[i],
        disabled: isDone,
        placeholder: it.isExample ? "Example: Yes, she does." : "Yes, ... / No, ...",
        onfocus: function () { activeWsIdx = i; refreshChartSlot(); },
        oninput: function (e) { writeA[i] = e.target.value; },
        onkeydown: function (e) {
          if (e.key === "Enter") {
            e.preventDefault();
            checkWriteItem(i, true);
          }
        }
      });

      var miniAudio = U4.el("button", {
        type: "button",
        class: "asf-mini-btn",
        text: "🔊",
        "aria-label": "Listen to item " + it.num,
        onclick: function () { speakText(isDone ? it.q + " " + it.a : it.prompt, miniAudio); }
      });

      var rightBtns = [miniAudio];
      if (!isDone) {
        rightBtns.push(U4.el("button", {
          type: "button",
          class: "asf-mini-btn",
          text: "💡",
          "aria-label": "Hint for item " + it.num,
          onclick: function () {
            U4.SFX.tap();
            activeWsIdx = i;
            showGuide = true;
            writeMsg[i] = { text: it.qTip + " " + it.aTip, kind: "" };
            renderWorkspace();
          }
        }));
      }

      return U4.el("article", { class: cls, id: "asf-ws-" + i }, [
        U4.el("div", { class: "asf-ws-top" }, [
          U4.el("div", { class: "asf-ws-prompt" }, [
            U4.el("span", { class: "asf-ws-num", text: isDone ? "✓" : String(it.num) }),
            U4.el("span", { text: it.prompt })
          ]),
          U4.el("div", { style: "display:flex;gap:6px;" }, rightBtns)
        ]),
        U4.el("div", { class: "asf-ws-field" }, [
          U4.el("label", { class: "asf-ws-label", for: "asf-q-" + i, text: "Question" }),
          qIn
        ]),
        U4.el("div", { class: "asf-ws-field" }, [
          U4.el("label", { class: "asf-ws-label", for: "asf-a-" + i, text: "Answer" }),
          aIn
        ]),
        U4.el("div", { class: "asf-ws-actions" }, [
          U4.el("p", {
            class: "asf-ws-msg " + (isDone ? "is-ok" : (msg ? msg.kind : "")),
            text: isDone ? "✓ Great! " + it.q + " — " + it.a : (msg ? msg.text : "")
          }),
          isDone
            ? U4.el("button", { type: "button", class: "asf-btn is-next", text: "✓ Done", disabled: true })
            : U4.el("button", {
                type: "button",
                class: "asf-btn is-check",
                text: "Check",
                onclick: function () { checkWriteItem(i, false); }
              })
        ])
      ]);
    }));

    var allDone = countDone() === ITEMS.length;
    var footer = U4.el("div", { class: "asf-ws-footer" }, [
      U4.el("span", { class: "asf-ws-score", text: countDone() + " / " + ITEMS.length + " complete" }),
      allDone
        ? U4.el("button", { type: "button", class: "asf-btn is-next", text: "See Results →", onclick: finish })
        : U4.el("button", { type: "button", class: "asf-btn is-check", text: "Check All ✓", onclick: checkAllWrite })
    ]);
    return U4.el("div", { class: "asf-work-col" }, [list, footer]);
  }

  function checkWriteItem(i, focusNext) {
    if (writeDone[i]) return;
    activeWsIdx = i;
    var it = ITEMS[i];
    var qEl = document.getElementById("asf-q-" + i);
    var aEl = document.getElementById("asf-a-" + i);
    var rq = qEl ? qEl.value : writeQ[i];
    var ra = aEl ? aEl.value : writeA[i];
    writeQ[i] = rq;
    writeA[i] = ra;

    if (normQ(rq) === normQ(it.q) && normA(ra) === normA(it.a)) {
      writeDone[i] = true;
      writeQ[i] = it.q;
      writeA[i] = it.a;
      if (!writeWrong[i]) {
        streak++;
        if (streak > bestStreak) bestStreak = streak;
      } else {
        streak = 0;
      }
      U4.SFX.ok();
      U4.burst(["✨", "⭐"]);
      renderWorkspace();
      if (countDone() === ITEMS.length) {
        setTimeout(finish, 450);
        return;
      }
      if (focusNext) {
        for (var j = i + 1; j < ITEMS.length; j++) {
          if (!writeDone[j]) {
            var nextEl = document.getElementById("asf-q-" + j);
            if (nextEl) {
              nextEl.focus();
              nextEl.scrollIntoView({ behavior: "smooth", block: "center" });
            }
            break;
          }
        }
      }
      return;
    }

    writeWrong[i] = (writeWrong[i] || 0) + 1;
    streak = 0;
    if (writeWrong[i] === 1) {
      mistakes.push({ prompt: it.prompt, yours: rq.trim() + " / " + ra.trim(), answer: it.q + " " + it.a });
    }
    writeMsg[i] = { text: "Not quite — " + diagnoseWrite(it, rq, ra), kind: "is-bad" };
    U4.SFX.wrong();
    renderWorkspace();
  }

  function checkAllWrite() {
    var firstBad = -1;
    var newlyRight = 0;
    ITEMS.forEach(function (it, i) {
      if (writeDone[i]) return;
      var qEl = document.getElementById("asf-q-" + i);
      var aEl = document.getElementById("asf-a-" + i);
      var rq = qEl ? qEl.value : writeQ[i];
      var ra = aEl ? aEl.value : writeA[i];
      writeQ[i] = rq;
      writeA[i] = ra;
      if (normQ(rq) === normQ(it.q) && normA(ra) === normA(it.a)) {
        writeDone[i] = true;
        writeQ[i] = it.q;
        writeA[i] = it.a;
        if (!writeWrong[i]) {
          streak++;
          if (streak > bestStreak) bestStreak = streak;
        }
        newlyRight++;
      } else {
        writeWrong[i] = (writeWrong[i] || 0) + 1;
        if (writeWrong[i] === 1) {
          mistakes.push({ prompt: it.prompt, yours: (rq.trim() || "(blank)") + " / " + (ra.trim() || "(blank)"), answer: it.q + " " + it.a });
        }
        writeMsg[i] = { text: "Not quite — " + diagnoseWrite(it, rq, ra), kind: "is-bad" };
        if (firstBad === -1) firstBad = i;
      }
    });
    if (firstBad !== -1) streak = 0;
    if (newlyRight > 0) U4.SFX.ok();
    else U4.SFX.wrong();
    if (countDone() === ITEMS.length) U4.burst(["✨", "⭐", "🎉"]);
    renderWorkspace();
    if (countDone() === ITEMS.length) {
      setTimeout(finish, 450);
    } else if (firstBad !== -1) {
      var badCard = document.getElementById("asf-ws-" + firstBad);
      if (badCard) badCard.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  function finish() {
    if (phase === "done") return;
    if (U4.stopClip) U4.stopClip();
    phase = "done";
    U4.setProgress(1);
    U4.SFX.win();
    var correct = countFirstTry();
    var acc = Math.round((correct / ITEMS.length) * 100);
    var stars = acc >= 90 ? 3 : acc >= 70 ? 2 : acc >= 40 ? 1 : 0;
    U4.finish({
      gameId: GAME,
      gameName: GAME_NAME,
      unit: "Teen2Teen 2 · Unit 6",
      correct: correct,
      total: ITEMS.length,
      accuracy: acc,
      stars: stars,
      bestStreak: bestStreak,
      timeMs: U4.stopTimer(),
      mistakes: mistakes,
      onAgain: function () { start(mode); },
      onModes: intro,
      backHref: "../",
      nextHref: "../",
      nextLabel: "Unit 6 Games"
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : "";
    if (phase === "start" && e.key === "Enter" && tag !== "button" && tag !== "a") {
      e.preventDefault();
      start("build");
      return;
    }
    if (phase !== "play" || mode !== "build") return;
    if ((e.key === "l" || e.key === "L") && tag !== "input") {
      var lb = document.getElementById("asf-listen");
      if (lb) { e.preventDefault(); lb.click(); }
    } else if (e.key === "Backspace" && !locked && placed.length > 0 && tag !== "input") {
      e.preventDefault();
      undoBuild();
    } else if (e.key === "Enter" && tag !== "button" && tag !== "a") {
      if (locked) {
        var nb = document.getElementById("asf-next");
        if (nb) { e.preventDefault(); nb.click(); }
      } else if (placed.length === requiredLen) {
        e.preventDefault();
        checkBuild();
      }
    }
  });

  intro();
})();
