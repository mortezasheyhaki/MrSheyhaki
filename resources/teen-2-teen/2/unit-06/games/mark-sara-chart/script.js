/* Mark & Sara Frequency Chart · Teen2Teen 2 Unit 6
 * Two scroll-friendly modes using the exact workbook chart and 8 statements:
 *   - Build Mode: Tap word chips one statement at a time beside the chart.
 *   - Write Mode: Scrollable 8-item worksheet where students type each statement.
 */
(function () {
  "use strict";

  var U4 = window.U4;
  if (!U4) return;

  var GAME = "mark-sara-chart";
  var GAME_NAME = "Mark & Sara Chart";

  var FREQ_META = {
    always:    { dots: 4, label: "100%", cls: "is-always" },
    usually:   { dots: 3, label: "75%",  cls: "is-usually" },
    often:     { dots: 2, label: "50%",  cls: "is-often" },
    sometimes: { dots: 1, label: "25%",  cls: "is-sometimes" },
    never:     { dots: 0, label: "0%",   cls: "is-never" }
  };

  var CHART = [
    { key: "park",     activity: "go to the park",  mark: "often",     sara: "sometimes" },
    { key: "study",    activity: "study on Sunday", mark: "always",    sara: "never" },
    { key: "exercise", activity: "exercise",        mark: "never",     sara: "often" },
    { key: "time",     activity: "be on time",      mark: "usually",   sara: "always" },
    { key: "parties",  activity: "have parties",    mark: "sometimes", sara: "never" }
  ];

  var ITEMS = [
    {
      num: 1,
      person: "mark",
      name: "Mark",
      activityKey: "park",
      activity: "go to the park",
      prompt: "Mark / go to the park.",
      freq: "often",
      wrongFreq: "sometimes",
      baseVerb: "go",
      correctVerb: "goes",
      answer: "Mark often goes to the park.",
      chunks: ["Mark", "often", "goes", "to the park."],
      distractors: ["go", "sometimes"],
      isExample: true,
      tip: "Look at Mark's column: often. Add -es to go → goes."
    },
    {
      num: 2,
      person: "sara",
      name: "Sara",
      activityKey: "study",
      activity: "study on Sunday",
      prompt: "Sara / study on Sunday.",
      freq: "never",
      wrongFreq: "always",
      baseVerb: "study",
      correctVerb: "studies",
      answer: "Sara never studies on Sunday.",
      chunks: ["Sara", "never", "studies", "on Sunday."],
      distractors: ["study", "always"],
      tip: "After 'never', the verb still takes -ies: study → studies."
    },
    {
      num: 3,
      person: "sara",
      name: "Sara",
      activityKey: "exercise",
      activity: "exercise",
      prompt: "Sara / exercise.",
      freq: "often",
      wrongFreq: "never",
      baseVerb: "exercise",
      correctVerb: "exercises",
      answer: "Sara often exercises.",
      chunks: ["Sara", "often", "exercises."],
      distractors: ["exercise", "never"],
      tip: "Sara = often. Add -s to exercise → exercises."
    },
    {
      num: 4,
      person: "sara",
      name: "Sara",
      activityKey: "parties",
      activity: "have parties",
      prompt: "Sara / have parties.",
      freq: "never",
      wrongFreq: "sometimes",
      baseVerb: "have",
      correctVerb: "has",
      answer: "Sara never has parties.",
      chunks: ["Sara", "never", "has", "parties."],
      distractors: ["have", "sometimes"],
      tip: "Irregular verb: have → has after he, she, and names like Sara."
    },
    {
      num: 5,
      person: "mark",
      name: "Mark",
      activityKey: "time",
      activity: "be on time",
      prompt: "Mark / be on time.",
      freq: "usually",
      wrongFreq: "always",
      baseVerb: "be",
      correctVerb: "is",
      isBe: true,
      answer: "Mark is usually on time.",
      chunks: ["Mark", "is", "usually", "on time."],
      distractors: ["be", "always"],
      tip: "With 'be', put 'is' BEFORE the adverb: Mark is usually on time."
    },
    {
      num: 6,
      person: "sara",
      name: "Sara",
      activityKey: "park",
      activity: "go to the park",
      prompt: "Sara / go to the park.",
      freq: "sometimes",
      wrongFreq: "often",
      baseVerb: "go",
      correctVerb: "goes",
      answer: "Sara sometimes goes to the park.",
      chunks: ["Sara", "sometimes", "goes", "to the park."],
      distractors: ["go", "often"],
      tip: "Sara = sometimes. Add -es to go → goes."
    },
    {
      num: 7,
      person: "mark",
      name: "Mark",
      activityKey: "study",
      activity: "study on Sunday",
      prompt: "Mark / study on Sunday.",
      freq: "always",
      wrongFreq: "never",
      baseVerb: "study",
      correctVerb: "studies",
      answer: "Mark always studies on Sunday.",
      chunks: ["Mark", "always", "studies", "on Sunday."],
      distractors: ["study", "never"],
      tip: "Mark = always. Change -y to -ies: study → studies."
    },
    {
      num: 8,
      person: "sara",
      name: "Sara",
      activityKey: "time",
      activity: "be on time",
      prompt: "Sara / be on time.",
      freq: "always",
      wrongFreq: "usually",
      baseVerb: "be",
      correctVerb: "is",
      isBe: true,
      answer: "Sara is always on time.",
      chunks: ["Sara", "is", "always", "on time."],
      distractors: ["be", "usually"],
      tip: "With 'be', put 'is' BEFORE the adverb: Sara is always on time."
    }
  ];

  var app = U4.mount({
    title: "Mark & Sara Chart",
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

  // Build mode state
  var idx = 0;
  var bank = [];
  var placed = [];
  var requiredLen = 0;
  var locked = false;
  var buildDone = {};     // { [i]: true }
  var buildWrong = {};    // { [i]: count }

  // Write mode state
  var writeValues = ITEMS.map(function () { return ""; });
  var writeDone = {};     // { [i]: true }
  var writeWrong = {};    // { [i]: count }
  var writeMsg = {};      // { [i]: { text, kind } }
  var activeWsIdx = 0;

  // Shared scoring
  var streak = 0;
  var bestStreak = 0;
  var mistakes = [];
  var hintShown = {};

  function freqBadge(word) {
    var meta = FREQ_META[word] || { dots: 0, cls: "" };
    var dots = [];
    for (var i = 0; i < 4; i++) {
      dots.push(U4.el("span", { class: "ms-dot" + (i < meta.dots ? " is-on" : "") }));
    }
    return U4.el("span", { class: "ms-freq " + meta.cls }, [
      U4.el("span", { text: word }),
      U4.el("span", { class: "ms-dots", "aria-hidden": "true" }, dots)
    ]);
  }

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

  function currentFocusItem() {
    if (phase !== "play") return null;
    if (mode === "build") return ITEMS[idx];
    return ITEMS[activeWsIdx] || null;
  }

  function buildChartPanel(options) {
    var opts = options || {};
    var interactive = opts.interactive !== false;
    var focus = opts.focusItem || null;
    var solved = Boolean(opts.solved);
    var spotlight = Boolean(interactive && focus && (showGuide || solved));

    var rows = CHART.map(function (row) {
      var isRow = spotlight && focus.activityKey === row.key;
      var markCellCls = "ms-freq-cell" + (isRow && focus.person === "mark" ? (solved ? " is-cell-correct" : " is-cell-target") : "");
      var saraCellCls = "ms-freq-cell" + (isRow && focus.person === "sara" ? (solved ? " is-cell-correct" : " is-cell-target") : "");
      return U4.el("tr", { class: isRow ? "is-row-focus" : "" }, [
        U4.el("td", { class: "ms-act-cell", text: row.activity }),
        U4.el("td", { class: markCellCls }, [freqBadge(row.mark)]),
        U4.el("td", { class: saraCellCls }, [freqBadge(row.sara)])
      ]);
    });

    var markThCls = "ms-col-person" + (spotlight && focus.person === "mark" ? " is-col-focus" : "");
    var saraThCls = "ms-col-person" + (spotlight && focus.person === "sara" ? " is-col-focus" : "");

    var headerRight = interactive
      ? U4.el("button", {
          class: "ms-guide-toggle" + (showGuide ? " is-on" : ""),
          type: "button",
          text: showGuide ? "Guide: ON" : "Guide: OFF",
          "aria-pressed": showGuide ? "true" : "false",
          onclick: function () {
            U4.SFX.tap();
            showGuide = !showGuide;
            refreshChartSlot();
          }
        })
      : null;

    var headChildren = [
      U4.el("h3", { class: "ms-chart-title" }, [
        U4.el("span", { "aria-hidden": "true", text: "📊" }),
        U4.el("span", { text: "Mark & Sara Chart" })
      ])
    ];
    if (headerRight) headChildren.push(headerRight);

    return U4.el("aside", { class: "ms-card ms-chart-panel", id: "ms-chart-card", "aria-label": "Frequency chart" }, [
      U4.el("div", { class: "ms-chart-head" }, headChildren),
      U4.el("div", { class: "ms-table-wrap" }, [
        U4.el("table", { class: "ms-table" }, [
          U4.el("thead", {}, [
            U4.el("tr", {}, [
              U4.el("th", { text: "Activity" }),
              U4.el("th", { class: markThCls }, [
                U4.el("span", { class: "ms-person-head" }, [
                  U4.el("span", { class: "ms-person-dot is-mark", "aria-hidden": "true" }),
                  U4.el("span", { text: "Mark" })
                ])
              ]),
              U4.el("th", { class: saraThCls }, [
                U4.el("span", { class: "ms-person-head" }, [
                  U4.el("span", { class: "ms-person-dot is-sara", "aria-hidden": "true" }),
                  U4.el("span", { text: "Sara" })
                ])
              ])
            ])
          ]),
          U4.el("tbody", {}, rows)
        ])
      ]),
      U4.el("div", { class: "ms-legend", "aria-hidden": "true" }, [
        U4.el("span", { text: "always 100%" }),
        U4.el("span", { text: "usually 75%" }),
        U4.el("span", { text: "often 50%" }),
        U4.el("span", { text: "sometimes 25%" }),
        U4.el("span", { text: "never 0%" })
      ]),
      U4.el("div", { class: "ms-tip-box" }, [
        U4.el("strong", { text: "Rule: " }),
        document.createTextNode("Adverb before regular verbs (often goes, never studies), but AFTER "),
        U4.el("strong", { text: "be" }),
        document.createTextNode(" (is usually, is always).")
      ])
    ]);
  }

  function refreshChartSlot() {
    var slot = document.getElementById("ms-chart-slot");
    if (!slot) return;
    var focus = currentFocusItem();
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

    stage.appendChild(U4.el("div", { class: "ms-intro ms-enter" }, [
      U4.el("section", { class: "ms-card ms-intro-hero" }, [
        U4.el("p", { class: "ms-kicker", text: "Teen2Teen 2 · Unit 6 · Reading & Grammar" }),
        U4.el("h2", { class: "ms-intro-title", text: "Look at the Chart: Mark & Sara" }),
        U4.el("p", { class: "ms-intro-sub", text: "Read Mark and Sara's habits in the chart and make all 8 statements. Choose Chip Builder or Write Worksheet — scroll easily on phone or desktop!" }),
        U4.el("div", { class: "ms-example-strip" }, [
          U4.el("span", { text: "Example #1:" }),
          U4.el("span", { text: "Mark / go to the park." }),
          U4.el("span", { text: "→" }),
          U4.el("strong", { text: "Mark often goes to the park." })
        ])
      ]),
      U4.el("div", { class: "ms-mode-grid" }, [
        U4.el("button", {
          class: "ms-mode-btn is-primary",
          type: "button",
          onclick: function () { U4.SFX.tap(); start("build"); }
        }, [
          U4.el("span", { class: "ms-mode-badge", text: "Recommended · Tap & Play" }),
          U4.el("span", { class: "ms-mode-title", text: "🧩 Build with Chips" }),
          U4.el("span", { class: "ms-mode-desc", text: "One statement at a time with smart distractors (-s / -es / -ies, has, is & frequency words)." })
        ]),
        U4.el("button", {
          class: "ms-mode-btn",
          type: "button",
          onclick: function () { U4.SFX.tap(); start("write"); }
        }, [
          U4.el("span", { class: "ms-mode-badge", text: "Scrollable Worksheet · Type" }),
          U4.el("span", { class: "ms-mode-title", text: "✍️ Write All 8 Statements" }),
          U4.el("span", { class: "ms-mode-desc", text: "Type all 8 sentences beside the sticky chart on desktop (or right below it on mobile)." })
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
    activeWsIdx = 0;
    streak = 0;
    bestStreak = 0;
    mistakes = [];
    hintShown = {};
    buildDone = {};
    buildWrong = {};
    writeValues = ITEMS.map(function () { return ""; });
    writeDone = {};
    writeWrong = {};
    writeMsg = {};
    U4.startTimer();
    if (mode === "build") {
      prepareBuildItem(0);
    } else {
      renderWorkspace();
    }
  }

  function switchMode(nextMode) {
    if (mode === nextMode) return;
    U4.SFX.tap();
    start(nextMode);
  }

  function modeBar() {
    return U4.el("div", { class: "ms-mode-bar" }, [
      U4.el("div", { class: "ms-seg", role: "tablist", "aria-label": "Game mode" }, [
        U4.el("button", {
          type: "button",
          role: "tab",
          "aria-selected": mode === "build" ? "true" : "false",
          class: mode === "build" ? "is-active" : "",
          text: "🧩 Build",
          onclick: function () { switchMode("build"); }
        }),
        U4.el("button", {
          type: "button",
          role: "tab",
          "aria-selected": mode === "write" ? "true" : "false",
          class: mode === "write" ? "is-active" : "",
          text: "✍️ Write All 8",
          onclick: function () { switchMode("write"); }
        })
      ]),
      U4.el("span", {
        class: "ms-scroll-hint",
        text: mode === "write" ? "Scroll to answer all 8" : "Statement " + (idx + 1) + " of " + ITEMS.length
      })
    ]);
  }

  function renderWorkspace() {
    updateHud();
    stage.innerHTML = "";
    var chartSlot = U4.el("div", { id: "ms-chart-slot" });
    var workCol = U4.el("div", { class: "ms-work-col", id: "ms-work-col" });
    workCol.appendChild(modeBar());

    if (mode === "build") {
      workCol.appendChild(renderBuildCard());
    } else {
      workCol.appendChild(renderWriteList());
    }

    stage.appendChild(U4.el("div", { class: "ms-layout ms-enter" }, [chartSlot, workCol]));
    refreshChartSlot();
  }

  /* ---------------- Build Mode ---------------- */
  function prepareBuildItem(nextIdx) {
    idx = nextIdx;
    placed = [];
    locked = Boolean(buildDone[idx]);
    var it = ITEMS[idx];
    requiredLen = it.chunks.length;
    if (locked) {
      bank = it.chunks.map(function (t) { return { text: t, used: true }; });
      placed = it.chunks.map(function (_, i) { return i; });
    } else {
      bank = U4.shuffle(it.chunks.concat(it.distractors)).map(function (t) { return { text: t, used: false }; });
    }
    renderWorkspace();
  }

  function renderBuildCard() {
    var it = ITEMS[idx];
    var card = U4.el("section", { class: "ms-card ms-build-card" }, [
      U4.el("div", { class: "ms-item-meta" }, [
        U4.el("span", { class: "ms-num-pill", text: "Statement " + it.num + " / " + ITEMS.length + (it.isExample ? " · Example" : "") }),
        U4.el("span", { class: "ms-person-tag" }, [
          U4.el("span", { class: "ms-person-dot " + (it.person === "mark" ? "is-mark" : "is-sara"), "aria-hidden": "true" }),
          U4.el("span", { text: it.name })
        ])
      ]),
      U4.el("div", { class: "ms-prompt-box" }, [
        U4.el("span", { class: "ms-prompt-label", text: "Use the chart to write a statement" }),
        U4.el("p", { class: "ms-prompt-text", text: it.prompt })
      ]),
      U4.el("div", { class: "ms-tray" + (locked ? " is-right" : ""), id: "ms-tray" }),
      U4.el("div", { class: "ms-bank", id: "ms-bank" }),
      U4.el("p", {
        class: "ms-feedback" + (locked ? " is-ok" : ""),
        id: "ms-msg",
        "aria-live": "polite",
        text: locked ? "✓ " + it.answer : (hintShown[idx] ? it.tip : "\u00a0")
      }),
      U4.el("div", { class: "ms-actions", id: "ms-actions" }),
      U4.el("div", { class: "ms-dots-nav", "aria-label": "Jump to statement" }, ITEMS.map(function (item, i) {
        return U4.el("button", {
          type: "button",
          class: "ms-qdot" + (i === idx ? " is-current" : "") + (buildDone[i] ? " is-done" : ""),
          text: buildDone[i] ? "✓" : String(item.num),
          "aria-label": "Statement " + item.num,
          onclick: function () { U4.SFX.tap(); prepareBuildItem(i); }
        });
      }))
    ]);

    setTimeout(paintBuildParts, 0);
    return card;
  }

  function paintBuildParts() {
    var tray = document.getElementById("ms-tray");
    var bankEl = document.getElementById("ms-bank");
    var actions = document.getElementById("ms-actions");
    if (!tray || !bankEl || !actions) return;

    tray.innerHTML = "";
    if (!placed.length) {
      tray.appendChild(U4.el("span", { class: "ms-placeholder", text: "Tap the chips below in order…" }));
    } else {
      placed.forEach(function (bi, posIdx) {
        tray.appendChild(U4.el("button", {
          class: "ms-chip is-placed" + (locked ? " is-right" : ""),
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
        class: "ms-chip" + (chip.used ? " is-used" : ""),
        type: "button",
        text: chip.text,
        disabled: locked || chip.used || placed.length >= requiredLen,
        onclick: function () { pickChip(bi); }
      }));
    });

    actions.innerHTML = "";
    var listenBtn = U4.el("button", {
      class: "ms-btn",
      id: "ms-listen",
      type: "button",
      text: locked ? "🔊 Hear answer" : "🔊 Listen",
      onclick: function () {
        var it = ITEMS[idx];
        speakText(locked ? it.answer : it.name + ". " + it.activity, listenBtn);
      }
    });
    actions.appendChild(listenBtn);

    if (locked) {
      var allDone = countDone() === ITEMS.length;
      var nextBtn = U4.el("button", {
        class: "ms-btn is-next",
        id: "ms-next",
        type: "button",
        text: allDone ? "Finish →" : "Next →",
        onclick: function () { U4.SFX.tap(); advanceBuild(); }
      });
      actions.appendChild(nextBtn);
    } else {
      actions.appendChild(U4.el("button", {
        class: "ms-btn",
        type: "button",
        text: "💡 Hint",
        onclick: function () {
          U4.SFX.tap();
          hintShown[idx] = true;
          showGuide = true;
          refreshChartSlot();
          setBuildMsg("Hint", ITEMS[idx].tip, "");
        }
      }));
      actions.appendChild(U4.el("button", {
        class: "ms-btn",
        type: "button",
        text: "↶ Undo",
        disabled: placed.length === 0,
        onclick: undoBuild
      }));
      actions.appendChild(U4.el("button", {
        class: "ms-btn",
        type: "button",
        text: "Clear",
        disabled: placed.length === 0,
        onclick: clearBuild
      }));
      actions.appendChild(U4.el("button", {
        class: "ms-btn is-check",
        id: "ms-check",
        type: "button",
        text: "Check ✓",
        disabled: placed.length !== requiredLen,
        onclick: checkBuild
      }));
    }
  }

  function setBuildMsg(mainText, subText, kind) {
    var el = document.getElementById("ms-msg");
    if (!el) return;
    el.innerHTML = "";
    el.className = "ms-feedback" + (kind ? " " + kind : "");
    if (!mainText) { el.textContent = "\u00a0"; return; }
    el.appendChild(U4.el("span", { text: mainText }));
    if (subText) el.appendChild(U4.el("small", { text: subText }));
  }

  function pickChip(bi) {
    if (locked || bank[bi].used || placed.length >= requiredLen) return;
    U4.SFX.tap();
    bank[bi].used = true;
    placed.push(bi);
    var tray = document.getElementById("ms-tray");
    if (tray) tray.classList.remove("is-wrong");
    setBuildMsg("", "", "");
    paintBuildParts();
  }

  function removePlaced(posIdx) {
    if (locked) return;
    U4.SFX.tap();
    var bi = placed.splice(posIdx, 1)[0];
    if (bank[bi]) bank[bi].used = false;
    var tray = document.getElementById("ms-tray");
    if (tray) tray.classList.remove("is-wrong");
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
    var tray = document.getElementById("ms-tray");
    if (tray) tray.classList.remove("is-wrong");
    setBuildMsg("", "", "");
    paintBuildParts();
  }

  function checkBuild() {
    if (locked || placed.length !== requiredLen) return;
    var it = ITEMS[idx];
    var yours = placed.map(function (bi) { return bank[bi].text; }).join(" ");
    var tray = document.getElementById("ms-tray");

    if (yours === it.answer) {
      locked = true;
      buildDone[idx] = true;
      if (!buildWrong[idx]) {
        streak++;
        if (streak > bestStreak) bestStreak = streak;
      } else {
        streak = 0;
      }
      U4.SFX.ok();
      U4.burst(["✨", "⭐", "🎉"]);
      if (tray) tray.className = "ms-tray is-right";
      setBuildMsg("Yes! " + it.answer, it.tip, "is-ok");
      updateHud();
      refreshChartSlot();
      paintBuildParts();
      // Update jump dots
      var qdots = document.querySelectorAll(".ms-qdot");
      if (qdots[idx]) { qdots[idx].classList.add("is-done"); qdots[idx].textContent = "✓"; }
      var nb = document.getElementById("ms-next");
      if (nb) nb.focus({ preventScroll: true });
      return;
    }

    buildWrong[idx] = (buildWrong[idx] || 0) + 1;
    streak = 0;
    if (buildWrong[idx] === 1) {
      mistakes.push({ prompt: it.prompt, yours: yours, answer: it.answer });
    }
    U4.SFX.wrong();
    updateHud();
    if (tray) {
      tray.classList.remove("is-wrong");
      void tray.offsetWidth;
      tray.classList.add("is-wrong");
    }
    var reason = yours.indexOf(it.wrongFreq) !== -1
      ? "Check " + it.name + "'s column — that's the other person's adverb!"
      : (it.isBe && yours.indexOf(it.freq + " is") !== -1)
        ? "With 'be', put 'is' BEFORE '" + it.freq + "'."
        : it.tip;
    setBuildMsg("Not quite — try again!", reason, "is-bad");
  }

  function advanceBuild() {
    if (countDone() === ITEMS.length) {
      finish();
      return;
    }
    for (var step = 1; step <= ITEMS.length; step++) {
      var next = (idx + step) % ITEMS.length;
      if (!buildDone[next]) {
        prepareBuildItem(next);
        return;
      }
    }
  }

  /* ---------------- Write Mode (Scrollable Worksheet) ---------------- */
  function normalize(s) {
    return String(s || "")
      .trim()
      .replace(/[’‘]/g, "'")
      .replace(/\s+/g, " ")
      .replace(/\.+$/, "")
      .toLowerCase();
  }

  function diagnoseWrite(it, raw) {
    var val = normalize(raw);
    if (!val) return "Write a complete sentence using the chart first.";
    if (val.indexOf(it.name.toLowerCase()) === -1) {
      return "Start the sentence with '" + it.name + "'.";
    }
    if (val.indexOf(it.wrongFreq) !== -1 && val.indexOf(it.freq) === -1) {
      return "Check " + it.name + "'s column for '" + it.activity + "' in the chart.";
    }
    if (val.indexOf(it.freq) === -1) {
      return "Missing the right frequency adverb from the chart for " + it.name + ".";
    }
    if (it.isBe) {
      if (new RegExp("\\b" + it.freq + "\\s+is\\b").test(val)) {
        return "With 'be', put 'is' BEFORE the adverb: " + it.name + " is " + it.freq + " on time.";
      }
      if (!/\bis\b/.test(val)) {
        return "Change 'be' to 'is' for " + it.name + ".";
      }
    } else {
      if (it.baseVerb === "study" && /\bstudys\b/.test(val)) {
        return "Change -y to -ies: study → studies.";
      }
      if (new RegExp("\\b" + it.baseVerb + "\\b").test(val) && val.indexOf(it.correctVerb) === -1) {
        return "Use the third-person form: " + it.baseVerb + " → " + it.correctVerb + ".";
      }
      if (it.activityKey === "park" && /\bgoes\s+the\s+park\b/.test(val)) {
        return "Don't forget 'to': goes to the park.";
      }
    }
    return it.tip;
  }

  function renderWriteList() {
    var list = U4.el("div", { class: "ms-ws-list" }, ITEMS.map(function (it, i) {
      var isDone = Boolean(writeDone[i]);
      var msg = writeMsg[i];
      var cls = "ms-ws-item" + (isDone ? " is-right" : (msg && msg.kind === "is-bad" ? " is-wrong" : ""));

      var input = U4.el("input", {
        class: "ms-input",
        id: "ms-in-" + i,
        type: "text",
        autocomplete: "off",
        autocapitalize: "sentences",
        spellcheck: "false",
        value: isDone ? it.answer : writeValues[i],
        disabled: isDone,
        placeholder: it.isExample ? "Example: Mark often goes to the park." : "Write the sentence here…",
        "aria-label": "Statement " + it.num + ": " + it.prompt,
        onfocus: function () {
          activeWsIdx = i;
          refreshChartSlot();
        },
        oninput: function (e) {
          writeValues[i] = e.target.value;
          if (writeMsg[i] && writeMsg[i].kind === "is-bad") {
            writeMsg[i] = null;
            var card = document.getElementById("ms-ws-" + i);
            if (card) card.classList.remove("is-wrong");
            var m = document.getElementById("ms-ws-msg-" + i);
            if (m) { m.textContent = ""; m.className = "ms-ws-msg"; }
          }
        },
        onkeydown: function (e) {
          if (e.key === "Enter") {
            e.preventDefault();
            checkWriteItem(i, true);
          }
        }
      });

      var topRight = U4.el("div", { class: "ms-ws-mini-btns" });
      if (it.isExample) {
        topRight.appendChild(U4.el("span", { class: "ms-ws-example", text: "Example" }));
      }
      var listenMini = U4.el("button", {
        class: "ms-icon-mini",
        type: "button",
        text: "🔊",
        "aria-label": "Listen to statement " + it.num,
        onclick: function () {
          speakText(isDone ? it.answer : it.name + ". " + it.activity, listenMini);
        }
      });
      topRight.appendChild(listenMini);
      if (!isDone) {
        topRight.appendChild(U4.el("button", {
          class: "ms-icon-mini",
          type: "button",
          text: "💡",
          "aria-label": "Hint for statement " + it.num,
          onclick: function () {
            U4.SFX.tap();
            activeWsIdx = i;
            showGuide = true;
            writeMsg[i] = { text: "Hint: " + it.tip, kind: "" };
            refreshChartSlot();
            var m = document.getElementById("ms-ws-msg-" + i);
            if (m) { m.textContent = writeMsg[i].text; m.className = "ms-ws-msg"; }
          }
        }));
      }

      var checkBtn = isDone
        ? U4.el("button", { class: "ms-btn is-next", type: "button", text: "✓ Done", disabled: true })
        : U4.el("button", {
            class: "ms-btn is-check",
            type: "button",
            text: "Check",
            onclick: function () { checkWriteItem(i, false); }
          });

      var msgEl = U4.el("p", {
        class: "ms-ws-msg" + (msg && msg.kind ? " " + msg.kind : ""),
        id: "ms-ws-msg-" + i,
        "aria-live": "polite",
        text: isDone ? "✓ Great! " + it.tip : (msg ? msg.text : "")
      });

      return U4.el("article", { class: cls, id: "ms-ws-" + i }, [
        U4.el("div", { class: "ms-ws-top" }, [
          U4.el("div", { class: "ms-ws-prompt" }, [
            U4.el("span", { class: "ms-ws-num", text: isDone ? "✓" : String(it.num) }),
            U4.el("span", { text: it.prompt })
          ]),
          topRight
        ]),
        U4.el("div", { class: "ms-ws-controls" }, [input, checkBtn]),
        msgEl
      ]);
    }));

    var allDone = countDone() === ITEMS.length;
    var footer = U4.el("div", { class: "ms-ws-footer" }, [
      U4.el("span", { class: "ms-ws-score", id: "ms-ws-score", text: countDone() + " / " + ITEMS.length + " correct" }),
      allDone
        ? U4.el("button", {
            class: "ms-btn is-next",
            type: "button",
            text: "See Results →",
            onclick: finish
          })
        : U4.el("button", {
            class: "ms-btn is-check",
            type: "button",
            text: "Check All ✓",
            onclick: checkAllWrite
          })
    ]);

    return U4.el("div", { class: "ms-work-col" }, [list, footer]);
  }

  function checkWriteItem(i, focusNext) {
    if (writeDone[i]) return;
    activeWsIdx = i;
    var it = ITEMS[i];
    var inp = document.getElementById("ms-in-" + i);
    var raw = inp ? inp.value : writeValues[i];
    writeValues[i] = raw;

    if (normalize(raw) === normalize(it.answer)) {
      writeDone[i] = true;
      writeValues[i] = it.answer;
      writeMsg[i] = { text: "✓ Great! " + it.tip, kind: "is-ok" };
      if (!writeWrong[i]) {
        streak++;
        if (streak > bestStreak) bestStreak = streak;
      } else {
        streak = 0;
      }
      U4.SFX.ok();
      U4.burst(["✨", "⭐"]);
      updateHud();
      if (countDone() === ITEMS.length) {
        renderWorkspace();
        setTimeout(finish, 450);
        return;
      }
      renderWorkspace();
      if (focusNext) {
        for (var j = i + 1; j < ITEMS.length; j++) {
          if (!writeDone[j]) {
            var nextInp = document.getElementById("ms-in-" + j);
            if (nextInp) {
              nextInp.focus();
              nextInp.scrollIntoView({ behavior: "smooth", block: "center" });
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
      mistakes.push({ prompt: it.prompt, yours: raw.trim() || "(blank)", answer: it.answer });
    }
    var tip = diagnoseWrite(it, raw);
    writeMsg[i] = { text: "Not quite — " + tip, kind: "is-bad" };
    U4.SFX.wrong();
    updateHud();
    refreshChartSlot();
    var card = document.getElementById("ms-ws-" + i);
    if (card) card.classList.add("is-wrong");
    var m = document.getElementById("ms-ws-msg-" + i);
    if (m) { m.textContent = writeMsg[i].text; m.className = "ms-ws-msg is-bad"; }
  }

  function checkAllWrite() {
    var anyWrong = false;
    var firstWrong = -1;
    var newlyRight = 0;
    ITEMS.forEach(function (it, i) {
      if (writeDone[i]) return;
      var inp = document.getElementById("ms-in-" + i);
      var raw = inp ? inp.value : writeValues[i];
      writeValues[i] = raw;
      if (!raw.trim()) {
        anyWrong = true;
        if (firstWrong === -1) firstWrong = i;
        writeMsg[i] = { text: "Type this statement using the chart.", kind: "is-bad" };
        return;
      }
      if (normalize(raw) === normalize(it.answer)) {
        writeDone[i] = true;
        writeValues[i] = it.answer;
        writeMsg[i] = { text: "✓ Great! " + it.tip, kind: "is-ok" };
        if (!writeWrong[i]) {
          streak++;
          if (streak > bestStreak) bestStreak = streak;
        }
        newlyRight++;
      } else {
        writeWrong[i] = (writeWrong[i] || 0) + 1;
        if (writeWrong[i] === 1) {
          mistakes.push({ prompt: it.prompt, yours: raw.trim(), answer: it.answer });
        }
        writeMsg[i] = { text: "Not quite — " + diagnoseWrite(it, raw), kind: "is-bad" };
        anyWrong = true;
        if (firstWrong === -1) firstWrong = i;
      }
    });

    if (anyWrong) {
      streak = 0;
      if (newlyRight > 0) U4.SFX.ok(); else U4.SFX.wrong();
    } else {
      U4.SFX.ok();
      U4.burst(["✨", "⭐", "🎉"]);
    }
    updateHud();
    renderWorkspace();
    if (countDone() === ITEMS.length) {
      setTimeout(finish, 450);
    } else if (firstWrong !== -1) {
      var badEl = document.getElementById("ms-ws-" + firstWrong);
      if (badEl) badEl.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  /* ---------------- Finish ---------------- */
  function finish() {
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
      nextHref: "../do-does-match/",
      nextLabel: "Do & Does Match →"
    });
  }

  /* ---------------- Keyboard Shortcuts ---------------- */
  document.addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : "";
    if (phase === "start") {
      if (e.key === "Enter" && tag !== "button" && tag !== "a") {
        e.preventDefault();
        start("build");
      }
      return;
    }
    if (phase !== "play" || mode !== "build") return;
    if ((e.key === "l" || e.key === "L") && tag !== "input") {
      var lb = document.getElementById("ms-listen");
      if (lb) { e.preventDefault(); lb.click(); }
    } else if (e.key === "Backspace" && !locked && placed.length > 0 && tag !== "input") {
      e.preventDefault();
      undoBuild();
    } else if (e.key === "Enter" && tag !== "button" && tag !== "a") {
      if (locked) {
        var nb = document.getElementById("ms-next");
        if (nb) { e.preventDefault(); nb.click(); }
      } else if (placed.length === requiredLen) {
        e.preventDefault();
        checkBuild();
      }
    }
  });

  intro();
})();
