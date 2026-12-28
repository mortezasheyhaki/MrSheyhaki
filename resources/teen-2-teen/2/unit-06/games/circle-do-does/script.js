/* Circle Do or Does · Teen2Teen 2 Unit 6
 * Workbook exercise: Circle the correct words to complete 8 yes/no questions & short answers.
 *   - One by One mode: big, focused Q&A dialogue card for phones & classroom screens.
 *   - All 8 mode: scrollable worksheet with instant circling feedback.
 */
(function () {
  "use strict";

  var U4 = window.U4;
  if (!U4) return;

  var GAME = "circle-do-does";
  var GAME_NAME = "Circle Do or Does";

  var ITEMS = [
    {
      num: 1,
      qOpts: ["Do", "Does"],
      qAns: "Do",
      qAfter: "you exercise?",
      aBefore: "No, I",
      aOpts: ["don't", "doesn't"],
      aAns: "don't",
      aAfter: ".",
      subjectHint: "you / I → Do / don't",
      qTip: "Use 'Do' with 'you'.",
      aTip: "Use 'don't' with 'I'.",
      isExample: true
    },
    {
      num: 2,
      qOpts: ["Do", "Does"],
      qAns: "Do",
      qAfter: "you go to bed late at night?",
      aBefore: "Yes, I",
      aOpts: ["do", "does"],
      aAns: "do",
      aAfter: ".",
      subjectHint: "you / I → Do / do",
      qTip: "Use 'Do' with 'you'.",
      aTip: "Use 'do' with 'I'."
    },
    {
      num: 3,
      qOpts: ["Do", "Does"],
      qAns: "Does",
      qAfter: "your mom make good pizza?",
      aBefore: "Yes, she",
      aOpts: ["do", "does"],
      aAns: "does",
      aAfter: ".",
      subjectHint: "your mom / she → Does / does",
      qTip: "'Your mom' = she → use 'Does'.",
      aTip: "Use 'does' with 'she'."
    },
    {
      num: 4,
      qOpts: ["Do", "Does"],
      qAns: "Do",
      qAfter: "I know you?",
      aBefore: "No, you",
      aOpts: ["don't", "doesn't"],
      aAns: "don't",
      aAfter: ".",
      subjectHint: "I / you → Do / don't",
      qTip: "Use 'Do' with 'I'.",
      aTip: "Use 'don't' with 'you'."
    },
    {
      num: 5,
      qOpts: ["Do", "Does"],
      qAns: "Does",
      qAfter: "Harry like fish?",
      aBefore: "No, he",
      aOpts: ["don't", "doesn't"],
      aAns: "doesn't",
      aAfter: ".",
      subjectHint: "Harry / he → Does / doesn't",
      qTip: "'Harry' = he → use 'Does'.",
      aTip: "Use 'doesn't' with 'he'."
    },
    {
      num: 6,
      qOpts: ["Do", "Does"],
      qAns: "Do",
      qAfter: "your classmates like English?",
      aBefore: "Yes, they",
      aOpts: ["do", "does"],
      aAns: "do",
      aAfter: ".",
      subjectHint: "your classmates / they → Do / do",
      qTip: "'Your classmates' (plural) = they → use 'Do'.",
      aTip: "Use 'do' with 'they'."
    },
    {
      num: 7,
      qOpts: ["Do", "Does"],
      qAns: "Does",
      qAfter: "Mr. Jackson teach French?",
      aBefore: "No, he",
      aOpts: ["don't", "doesn't"],
      aAns: "doesn't",
      aAfter: ".",
      subjectHint: "Mr. Jackson / he → Does / doesn't",
      qTip: "'Mr. Jackson' = he → use 'Does'.",
      aTip: "Use 'doesn't' with 'he'."
    },
    {
      num: 8,
      qOpts: ["Do", "Does"],
      qAns: "Do",
      qAfter: "you and your friends like chocolate?",
      aBefore: "Yes, we",
      aOpts: ["do", "does"],
      aAns: "do",
      aAfter: ".",
      subjectHint: "you and your friends / we → Do / do",
      qTip: "'You and your friends' (plural) → use 'Do'.",
      aTip: "Use 'do' with 'we'."
    }
  ];

  var TOTAL_CHOICES = ITEMS.length * 2;

  var app = U4.mount({
    title: "Circle Do or Does",
    eyebrow: "Teen2Teen 2 · Unit 6",
    backHref: "../",
    hasAudio: true
  });
  var stage = app.stage;
  U4.setShortcuts([
    { key: "Tap", label: "Circle the word" },
    { key: "L", label: "Listen" },
    { key: "Enter", label: "Next" }
  ]);

  var phase = "start"; // "start" | "play" | "done"
  var mode = "focus";  // "focus" (One by One) | "all" (Worksheet)
  var idx = 0;

  // state[i] = { qDone, aDone, qWrong, aWrong, msg, msgKind }
  var state = [];
  var streak = 0;
  var bestStreak = 0;
  var mistakes = [];

  function resetState() {
    state = ITEMS.map(function () {
      return { qDone: false, aDone: false, qWrong: 0, aWrong: 0, msg: "", msgKind: "" };
    });
    idx = 0;
    streak = 0;
    bestStreak = 0;
    mistakes = [];
  }

  function fullQuestion(it) { return it.qAns + " " + it.qAfter; }
  function fullAnswer(it) { return it.aBefore + " " + it.aAns + it.aAfter; }

  function countSolvedChoices() {
    var n = 0;
    state.forEach(function (s) {
      if (s.qDone) n++;
      if (s.aDone) n++;
    });
    return n;
  }

  function countFirstTry() {
    var n = 0;
    state.forEach(function (s) {
      if (s.qDone && !s.qWrong) n++;
      if (s.aDone && !s.aWrong) n++;
    });
    return n;
  }

  function countSolvedPairs() {
    var n = 0;
    state.forEach(function (s) { if (s.qDone && s.aDone) n++; });
    return n;
  }

  function updateHud() {
    if (phase === "start") {
      U4.setHud([]);
      U4.setProgress(0);
      return;
    }
    var solved = countSolvedChoices();
    U4.setProgress(solved / TOTAL_CHOICES);
    U4.setHud([
      { label: "Circled", value: solved + " / " + TOTAL_CHOICES },
      { label: "1st Try", value: countFirstTry() },
      { label: "Streak", value: streak + "🔥", streak: streak >= 2 }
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

  function intro() {
    if (U4.stopClip) U4.stopClip();
    phase = "start";
    updateHud();
    stage.innerHTML = "";

    stage.appendChild(U4.el("section", { class: "cd-card cd-enter" }, [
      U4.el("p", { class: "cd-kicker", text: "Teen2Teen 2 · Unit 6 · Grammar" }),
      U4.el("h2", { class: "cd-title", text: "Circle the Correct Words" }),
      U4.el("p", { class: "cd-sub", text: "Tap the right word in each question and short answer to circle it — 8 dialogues, 16 choices." }),
      U4.el("div", { class: "cd-example" }, [
        U4.el("span", { class: "cd-ex-tag", text: "Example #1" }),
        U4.el("div", {}, [
          U4.el("span", { class: "cd-demo-ring", text: "Do" }),
          document.createTextNode(" / Does you exercise?")
        ]),
        U4.el("div", {}, [
          document.createTextNode("No, I "),
          U4.el("span", { class: "cd-demo-ring", text: "don't" }),
          document.createTextNode(" / doesn't.")
        ])
      ]),
      U4.el("div", { class: "cd-mode-grid" }, [
        U4.el("button", {
          class: "cd-mode-btn is-primary",
          type: "button",
          onclick: function () { U4.SFX.tap(); start("focus"); }
        }, [
          U4.el("span", { class: "cd-mode-badge", text: "Big Screen Friendly" }),
          U4.el("span", { class: "cd-mode-name", text: "🎯 One by One" }),
          U4.el("span", { class: "cd-mode-desc", text: "Large Q&A card with one dialogue at a time, audio, and quick jump dots." })
        ]),
        U4.el("button", {
          class: "cd-mode-btn",
          type: "button",
          onclick: function () { U4.SFX.tap(); start("all"); }
        }, [
          U4.el("span", { class: "cd-mode-badge", text: "Scrollable Worksheet" }),
          U4.el("span", { class: "cd-mode-name", text: "📋 All 8 Together" }),
          U4.el("span", { class: "cd-mode-desc", text: "See all 8 questions and short answers at once and circle them all." })
        ])
      ])
    ]));
  }

  function start(selectedMode) {
    if (U4.stopClip) U4.stopClip();
    mode = selectedMode === "all" ? "all" : "focus";
    phase = "play";
    resetState();
    U4.startTimer();
    render();
  }

  function switchMode(nextMode) {
    if (mode === nextMode) return;
    U4.SFX.tap();
    mode = nextMode;
    render();
  }

  function modeBar() {
    return U4.el("div", { class: "cd-bar" }, [
      U4.el("div", { class: "cd-seg", role: "tablist", "aria-label": "View mode" }, [
        U4.el("button", {
          type: "button",
          role: "tab",
          "aria-selected": mode === "focus" ? "true" : "false",
          class: mode === "focus" ? "is-active" : "",
          text: "🎯 One by One",
          onclick: function () { switchMode("focus"); }
        }),
        U4.el("button", {
          type: "button",
          role: "tab",
          "aria-selected": mode === "all" ? "true" : "false",
          class: mode === "all" ? "is-active" : "",
          text: "📋 All 8",
          onclick: function () { switchMode("all"); }
        })
      ]),
      U4.el("span", {
        class: "cd-bar-meta",
        text: countSolvedPairs() + " / " + ITEMS.length + " dialogues complete"
      })
    ]);
  }

  function makePairEl(i, kind, opts, correctAns) {
    var st = state[i];
    var done = kind === "q" ? st.qDone : st.aDone;
    var pair = U4.el("span", { class: "cd-pair" });

    opts.forEach(function (opt, oi) {
      if (oi > 0) pair.appendChild(U4.el("span", { class: "cd-slash", text: "/" }));
      var cls = "cd-opt";
      if (done) {
        cls += opt === correctAns ? " is-right" : " is-dim";
      }
      var btn = U4.el("button", {
        type: "button",
        class: cls,
        text: opt,
        disabled: done,
        "aria-pressed": done && opt === correctAns ? "true" : "false",
        onclick: function () { pick(i, kind, opt, btn); }
      });
      pair.appendChild(btn);
    });
    return pair;
  }

  function makeDialogueEl(i) {
    var it = ITEMS[i];
    var st = state[i];
    var qLine = U4.el("div", { class: "cd-line is-question" + (st.qDone ? " is-solved" : "") }, [
      U4.el("span", { class: "cd-role", text: "Q" }),
      makePairEl(i, "q", it.qOpts, it.qAns),
      document.createTextNode(" " + it.qAfter)
    ]);
    var aLine = U4.el("div", { class: "cd-line" + (st.aDone ? " is-solved" : "") }, [
      U4.el("span", { class: "cd-role", text: "A" }),
      document.createTextNode(it.aBefore + " "),
      makePairEl(i, "a", it.aOpts, it.aAns),
      document.createTextNode(it.aAfter)
    ]);
    return U4.el("div", { class: "cd-dialogue" }, [qLine, aLine]);
  }

  function render() {
    updateHud();
    stage.innerHTML = "";
    stage.appendChild(modeBar());

    if (mode === "focus") {
      renderFocus();
    } else {
      renderAll();
    }
  }

  function renderFocus() {
    var it = ITEMS[idx];
    var st = state[idx];
    var pairDone = st.qDone && st.aDone;
    var allDone = countSolvedPairs() === ITEMS.length;

    var listenBtn = U4.el("button", {
      type: "button",
      class: "cd-btn",
      id: "cd-listen",
      text: pairDone ? "🔊 Hear dialogue" : "🔊 Listen",
      onclick: function () {
        speakText(fullQuestion(it) + " " + fullAnswer(it), listenBtn);
      }
    });

    var actions = [listenBtn];
    if (pairDone) {
      actions.push(U4.el("button", {
        type: "button",
        class: "cd-btn is-next",
        id: "cd-next",
        text: allDone ? "Finish →" : "Next →",
        onclick: function () { U4.SFX.tap(); advanceFocus(); }
      }));
    }

    var dots = U4.el("div", { class: "cd-qdots", "aria-label": "Jump to dialogue" }, ITEMS.map(function (item, i) {
      var done = state[i].qDone && state[i].aDone;
      return U4.el("button", {
        type: "button",
        class: "cd-qdot" + (i === idx ? " is-current" : "") + (done ? " is-done" : ""),
        text: done ? "✓" : String(item.num),
        "aria-label": "Dialogue " + item.num,
        onclick: function () { U4.SFX.tap(); idx = i; render(); }
      });
    }));

    var fbText = st.msg || (pairDone ? "✓ " + fullQuestion(it) + " — " + fullAnswer(it) : "Tap the right word in both the question and answer.");
    var fbKind = st.msgKind || (pairDone ? "is-ok" : "");

    var fbEl = U4.el("p", { class: "cd-feedback" + (fbKind ? " " + fbKind : ""), id: "cd-msg", "aria-live": "polite" }, [
      U4.el("span", { text: fbText })
    ]);
    if (pairDone && !st.msg) {
      fbEl.appendChild(U4.el("small", { text: it.subjectHint }));
    }

    stage.appendChild(U4.el("section", { class: "cd-card cd-enter" }, [
      U4.el("div", { class: "cd-item-head" }, [
        U4.el("span", { class: "cd-num-pill", text: "Dialogue " + it.num + " of " + ITEMS.length + (it.isExample ? " · Example" : "") }),
        U4.el("span", { class: "cd-subject-pill", text: pairDone ? "✓ Complete" : ((st.qDone ? 1 : 0) + (st.aDone ? 1 : 0)) + " / 2 circled" })
      ]),
      makeDialogueEl(idx),
      fbEl,
      U4.el("div", { class: "cd-actions" }, actions),
      dots
    ]));

    if (pairDone) {
      var nb = document.getElementById("cd-next");
      if (nb) nb.focus({ preventScroll: true });
    }
  }

  function renderAll() {
    var list = U4.el("div", { class: "cd-ws cd-enter" }, ITEMS.map(function (it, i) {
      var st = state[i];
      var pairDone = st.qDone && st.aDone;
      var audioBtn = U4.el("button", {
        type: "button",
        class: "cd-mini-audio",
        text: "🔊 Hear",
        "aria-label": "Listen to dialogue " + it.num,
        onclick: function () { speakText(fullQuestion(it) + " " + fullAnswer(it), audioBtn); }
      });

      var kids = [
        U4.el("div", { class: "cd-ws-top" }, [
          U4.el("span", { class: "cd-num-pill", text: (pairDone ? "✓ " : "") + "#" + it.num + (it.isExample ? " · Example" : "") }),
          audioBtn
        ]),
        makeDialogueEl(i)
      ];

      if (st.msg || pairDone) {
        kids.push(U4.el("p", {
          class: "cd-ws-msg " + (pairDone && !st.msgKind ? "is-ok" : st.msgKind),
          text: st.msg || ("✓ " + it.subjectHint)
        }));
      }

      return U4.el("article", { class: "cd-ws-item" + (pairDone ? " is-done" : ""), id: "cd-ws-" + i }, kids);
    }));

    var allDone = countSolvedPairs() === ITEMS.length;
    var footer = U4.el("div", { class: "cd-ws-footer" }, [
      U4.el("span", { class: "cd-ws-score", text: countSolvedChoices() + " / " + TOTAL_CHOICES + " circled" }),
      allDone
        ? U4.el("button", { type: "button", class: "cd-btn is-next", text: "See Results →", onclick: finish })
        : U4.el("button", { type: "button", class: "cd-btn", text: "↻ Restart", onclick: function () { U4.SFX.tap(); start("all"); } })
    ]);
    list.appendChild(footer);
    stage.appendChild(list);
  }

  function pick(i, kind, chosen, btnEl) {
    var it = ITEMS[i];
    var st = state[i];
    var isQ = kind === "q";
    if (isQ ? st.qDone : st.aDone) return;

    var answer = isQ ? it.qAns : it.aAns;
    var tip = isQ ? it.qTip : it.aTip;

    if (chosen === answer) {
      if (isQ) st.qDone = true;
      else st.aDone = true;
      var wasFirst = isQ ? !st.qWrong : !st.aWrong;
      if (wasFirst) {
        streak++;
        if (streak > bestStreak) bestStreak = streak;
      } else {
        streak = 0;
      }
      var pairDone = st.qDone && st.aDone;
      st.msg = pairDone ? ("✓ " + it.subjectHint) : ("✓ " + answer + "! Now circle the " + (isQ ? "short answer." : "question."));
      st.msgKind = "is-ok";
      U4.SFX.ok();
      if (pairDone) U4.burst(["✨", "⭐"]);
      render();
      if (countSolvedChoices() === TOTAL_CHOICES) {
        setTimeout(finish, 550);
      }
      return;
    }

    // Wrong choice
    if (isQ) st.qWrong++;
    else st.aWrong++;
    streak = 0;
    if ((isQ ? st.qWrong : st.aWrong) === 1) {
      mistakes.push({
        prompt: isQ ? ("___ " + it.qAfter) : (it.aBefore + " ___" + it.aAfter),
        yours: chosen,
        answer: answer
      });
    }
    st.msg = "Not quite — " + tip;
    st.msgKind = "is-bad";
    U4.SFX.wrong();
    updateHud();

    if (btnEl) {
      btnEl.classList.remove("is-wrong");
      void btnEl.offsetWidth;
      btnEl.classList.add("is-wrong");
      setTimeout(function () { btnEl.classList.remove("is-wrong"); }, 400);
    }

    if (mode === "focus") {
      var fb = document.getElementById("cd-msg");
      if (fb) {
        fb.className = "cd-feedback is-bad";
        fb.textContent = st.msg;
      }
    } else {
      render();
    }
  }

  function advanceFocus() {
    if (countSolvedPairs() === ITEMS.length) {
      finish();
      return;
    }
    for (var step = 1; step <= ITEMS.length; step++) {
      var next = (idx + step) % ITEMS.length;
      if (!(state[next].qDone && state[next].aDone)) {
        idx = next;
        render();
        return;
      }
    }
  }

  function finish() {
    if (phase === "done") return;
    if (U4.stopClip) U4.stopClip();
    phase = "done";
    U4.setProgress(1);
    U4.SFX.win();
    var correct = countFirstTry();
    var acc = Math.round((correct / TOTAL_CHOICES) * 100);
    var stars = acc >= 90 ? 3 : acc >= 70 ? 2 : acc >= 40 ? 1 : 0;
    U4.finish({
      gameId: GAME,
      gameName: GAME_NAME,
      unit: "Teen2Teen 2 · Unit 6",
      correct: correct,
      total: TOTAL_CHOICES,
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
      start("focus");
      return;
    }
    if (phase !== "play" || mode !== "focus") return;
    if ((e.key === "l" || e.key === "L") && tag !== "input") {
      var lb = document.getElementById("cd-listen");
      if (lb) { e.preventDefault(); lb.click(); }
    } else if (e.key === "Enter" && tag !== "button" && tag !== "a") {
      var nb = document.getElementById("cd-next");
      if (nb) { e.preventDefault(); nb.click(); }
    }
  });

  intro();
})();
