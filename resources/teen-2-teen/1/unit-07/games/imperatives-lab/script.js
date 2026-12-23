/* Imperatives Lab — Teen2Teen 1 · Unit 7 (Two-part Grammar Game)
 * Part 1: Match the halves of the imperative statements (1–7 ↔ a–g).
 * Part 2: Complete the statements with the correct form of the imperative (writing). */
(function () {
  "use strict";

  var GAME_ID = "imperatives-lab";

  var MATCH_PAIRS = [
    { id: 1, letter: "e", start: "Write in", end: "your notebook.", example: true },
    { id: 2, letter: "f", start: "Don’t use", end: "your phone in class." },
    { id: 3, letter: "a", start: "Listen to", end: "the teacher." },
    { id: 4, letter: "d", start: "Don’t be", end: "late." },
    { id: 5, letter: "g", start: "Do", end: "your homework now." },
    { id: 6, letter: "c", start: "Speak", end: "English." },
    { id: 7, letter: "b", start: "Don’t write on", end: "your desk." }
  ];

  // Display order of endings in worksheet (a–g)
  var ENDINGS_ORDER = ["a", "b", "c", "d", "e", "f", "g"];
  var MATCH_SCORED = MATCH_PAIRS.filter(function (p) { return !p.example; });

  var WRITE_ITEMS = [
    {
      num: 1,
      example: true,
      lead: "Listen to me.",
      before: "",
      after: "to your MP3 player.",
      canonical: "Don’t listen",
      accepted: ["dont listen", "do not listen"],
      verb: "listen",
      negative: true,
      hint: "Opposite of “Listen to me” → Don’t listen."
    },
    {
      num: 2,
      lead: "Don’t look on the desk.",
      before: "",
      after: "in your backpack.",
      canonical: "Look",
      accepted: ["look"],
      verb: "look",
      negative: false,
      hint: "Opposite of “Don’t look” → positive verb: Look."
    },
    {
      num: 3,
      lead: "Call your mother.",
      before: "",
      after: "your brother.",
      canonical: "Don’t call",
      accepted: ["dont call", "do not call"],
      verb: "call",
      negative: true,
      hint: "Opposite of “Call your mother” → negative: Don’t call."
    },
    {
      num: 4,
      lead: "Don’t write in my book.",
      before: "",
      after: "in your book.",
      canonical: "Write",
      accepted: ["write"],
      verb: "write",
      negative: false,
      hint: "Opposite of “Don’t write” → positive verb: Write."
    },
    {
      num: 5,
      lead: "Use a pencil.",
      before: "",
      after: "a pen.",
      canonical: "Don’t use",
      accepted: ["dont use", "do not use"],
      verb: "use",
      negative: true,
      hint: "Opposite of “Use a pencil” → negative: Don’t use."
    },
    {
      num: 6,
      lead: "Don’t do your homework in the kitchen.",
      before: "",
      after: "it in your room.",
      canonical: "Do",
      accepted: ["do"],
      verb: "do",
      negative: false,
      hint: "Opposite of “Don’t do” → positive verb: Do."
    },
    {
      num: 7,
      lead: "Speak English in class.",
      before: "",
      after: "French.",
      canonical: "Don’t speak",
      accepted: ["dont speak", "do not speak"],
      verb: "speak",
      negative: true,
      hint: "Opposite of “Speak English” → negative: Don’t speak."
    }
  ];
  var WRITE_SCORED = WRITE_ITEMS.filter(function (w) { return !w.example; });
  var TOTAL_SCORED = MATCH_SCORED.length + WRITE_SCORED.length; // 6 + 6 = 12

  function cleanWrite(str) {
    return String(str || "")
      .replace(/[’‘`]/g, "'")
      .toLowerCase()
      .replace(/'/g, "")
      .replace(/[^a-z\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function diagnoseWrite(item, raw) {
    var c = cleanWrite(raw);
    if (!c) return "Type the imperative form using “" + item.verb + "”.";
    if (item.negative && c === item.verb) {
      return "Almost! You need the negative form: “Don’t " + item.verb + "”.";
    }
    if (!item.negative && (c === "dont " + item.verb || c === "do not " + item.verb)) {
      return "This one is positive — drop “Don’t” and write “" + item.canonical + "”.";
    }
    return item.hint;
  }

  function speak(text) {
    U7.playClip(null, { fallbackText: text });
  }

  var shell = U7.mount({
    title: "Imperatives Lab",
    eyebrow: "Teen2Teen 1 · Unit 7 · Grammar",
    backHref: "../",
    hasAudio: true
  });
  shell.app.classList.add("imp-app");

  var state = {
    part: 1,                  // 1 = Match, 2 = Write
    matchedIds: { 1: true },  // #1 pre-matched as example
    matchFirstTry: 0,
    matchMissedIds: {},
    selStartId: null,
    selEndLetter: null,
    wrongStartId: null,
    wrongEndLetter: null,
    values: {},
    writeResults: {},
    hintsShown: {},
    writeCheckedOnce: false,
    writeFirstTry: null,
    mistakes: [],
    completed: false
  };

  WRITE_ITEMS.forEach(function (w) {
    state.values[w.num] = w.example ? w.canonical : "";
  });

  function countMatchedScored() {
    return MATCH_SCORED.filter(function (p) { return !!state.matchedIds[p.id]; }).length;
  }

  function countWriteCorrect() {
    return WRITE_SCORED.filter(function (w) { return state.writeResults[w.num] && state.writeResults[w.num].ok; }).length;
  }

  function addMistake(txt) {
    if (state.mistakes.indexOf(txt) === -1) state.mistakes.push(txt);
  }

  function updateChrome() {
    var done = countMatchedScored() + countWriteCorrect();
    U7.setProgress(done / TOTAL_SCORED);
    U7.setHud([
      { label: "Part 1", value: countMatchedScored() + " / " + MATCH_SCORED.length },
      { label: "Part 2", value: countWriteCorrect() + " / " + WRITE_SCORED.length },
      { label: "Total", value: done + " / " + TOTAL_SCORED }
    ]);
  }

  function resetAll() {
    state.part = 1;
    state.matchedIds = { 1: true };
    state.matchFirstTry = 0;
    state.matchMissedIds = {};
    state.selStartId = null;
    state.selEndLetter = null;
    state.wrongStartId = null;
    state.wrongEndLetter = null;
    state.values = {};
    state.writeResults = {};
    state.hintsShown = {};
    state.writeCheckedOnce = false;
    state.writeFirstTry = null;
    state.mistakes = [];
    state.completed = false;
    WRITE_ITEMS.forEach(function (w) {
      state.values[w.num] = w.example ? w.canonical : "";
    });
    U7.startTimer();
    render();
  }

  function tryMatch() {
    if (state.selStartId === null || state.selEndLetter === null) {
      render();
      return;
    }
    var pair = MATCH_PAIRS.filter(function (p) { return p.id === state.selStartId; })[0];
    if (!pair) return;

    if (pair.letter === state.selEndLetter) {
      state.matchedIds[pair.id] = true;
      if (!state.matchMissedIds[pair.id]) state.matchFirstTry++;
      state.selStartId = null;
      state.selEndLetter = null;
      U7.SFX.ok();
      speak(pair.start + " " + pair.end);
      if (countMatchedScored() === MATCH_SCORED.length) {
        U7.burst(["⭐", "✨", "🎯"]);
      }
      render();
    } else {
      state.matchMissedIds[pair.id] = true;
      state.wrongStartId = state.selStartId;
      state.wrongEndLetter = state.selEndLetter;
      addMistake(pair.start + " " + pair.end);
      U7.SFX.wrong();
      render();
      setTimeout(function () {
        state.wrongStartId = null;
        state.wrongEndLetter = null;
        state.selStartId = null;
        state.selEndLetter = null;
        render();
      }, 420);
    }
  }

  function checkWrite() {
    var okCount = 0;
    var firstPass = !state.writeCheckedOnce;
    state.writeCheckedOnce = true;

    WRITE_SCORED.forEach(function (w) {
      var raw = state.values[w.num] || "";
      var c = cleanWrite(raw);
      if (w.accepted.indexOf(c) !== -1) {
        okCount++;
        state.writeResults[w.num] = { ok: true, msg: "Correct! “" + w.canonical + "”" };
      } else {
        if (firstPass) addMistake(w.lead + " " + w.canonical + " " + w.after);
        state.writeResults[w.num] = { ok: false, msg: diagnoseWrite(w, raw) };
      }
    });

    if (firstPass) state.writeFirstTry = okCount;

    if (okCount === WRITE_SCORED.length) {
      U7.SFX.win();
      U7.burst(["🎉", "✍️", "⭐"]);
    } else if (okCount > 0) {
      U7.SFX.ok();
    } else {
      U7.SFX.wrong();
    }
    render();
  }

  function finishGame() {
    if (state.completed) return;
    state.completed = true;
    var wScore = state.writeFirstTry !== null ? state.writeFirstTry : countWriteCorrect();
    var totalScore = state.matchFirstTry + wScore;
    U7.SFX.win();
    U7.finish({
      gameId: GAME_ID,
      correct: totalScore,
      total: TOTAL_SCORED,
      timeMs: U7.stopTimer(),
      mistakes: state.mistakes,
      onAgain: resetAll,
      backHref: "../"
    });
  }

  function renderTabs() {
    var mDone = countMatchedScored();
    var wDone = countWriteCorrect();
    return U7.el("div", { class: "imp-tabs", role: "tablist", "aria-label": "Game parts" }, [
      U7.el("button", {
        class: "imp-tab" + (state.part === 1 ? " is-active" : "") + (mDone === MATCH_SCORED.length ? " is-done" : ""),
        type: "button",
        role: "tab",
        "aria-selected": state.part === 1 ? "true" : "false",
        onclick: function () { state.part = 1; U7.SFX.tap(); render(); }
      }, [
        "Part 1 · Match ",
        U7.el("span", { class: "imp-tab-count", text: mDone + "/" + MATCH_SCORED.length })
      ]),
      U7.el("button", {
        class: "imp-tab" + (state.part === 2 ? " is-active" : "") + (wDone === WRITE_SCORED.length ? " is-done" : ""),
        type: "button",
        role: "tab",
        "aria-selected": state.part === 2 ? "true" : "false",
        onclick: function () { state.part = 2; U7.SFX.tap(); render(); }
      }, [
        "Part 2 · Write ",
        U7.el("span", { class: "imp-tab-count", text: wDone + "/" + WRITE_SCORED.length })
      ])
    ]);
  }

  function renderPart1() {
    var mDone = countMatchedScored();
    var allMatched = mDone === MATCH_SCORED.length;

    var startCol = [U7.el("h3", { class: "imp-col-title", text: "1–7 · Starters" })];
    MATCH_PAIRS.forEach(function (p) {
      var matched = !!state.matchedIds[p.id];
      var selected = state.selStartId === p.id;
      var wrong = state.wrongStartId === p.id;
      startCol.push(U7.el("button", {
        class: "imp-tile" + (matched ? " is-matched" : "") + (selected ? " is-selected" : "") + (wrong ? " is-wrong" : ""),
        type: "button",
        disabled: matched,
        onclick: function () {
          if (matched || state.wrongStartId !== null) return;
          U7.SFX.tap();
          state.selStartId = (state.selStartId === p.id) ? null : p.id;
          tryMatch();
        }
      }, [
        U7.el("span", { class: "imp-tile-left" }, [
          U7.el("span", { class: "imp-idx", text: p.id + "." }),
          U7.el("span", { text: p.start })
        ]),
        matched ? U7.el("span", { class: "imp-match-tag", text: p.example ? "Ex: " + p.letter : "→ " + p.letter }) : null
      ]));
    });

    var endCol = [U7.el("h3", { class: "imp-col-title", text: "a–g · Endings" })];
    ENDINGS_ORDER.forEach(function (letter) {
      var pair = MATCH_PAIRS.filter(function (p) { return p.letter === letter; })[0];
      var matched = !!state.matchedIds[pair.id];
      var selected = state.selEndLetter === letter;
      var wrong = state.wrongEndLetter === letter;
      endCol.push(U7.el("button", {
        class: "imp-tile" + (matched ? " is-matched" : "") + (selected ? " is-selected" : "") + (wrong ? " is-wrong" : ""),
        type: "button",
        disabled: matched,
        onclick: function () {
          if (matched || state.wrongEndLetter !== null) return;
          U7.SFX.tap();
          state.selEndLetter = (state.selEndLetter === letter) ? null : letter;
          tryMatch();
        }
      }, [
        U7.el("span", { class: "imp-tile-left" }, [
          U7.el("span", { class: "imp-idx", text: letter + "." }),
          U7.el("span", { text: pair.end })
        ]),
        matched ? U7.el("span", { class: "imp-match-tag", text: "✓ " + pair.id }) : null
      ]));
    });

    var nodes = [
      U7.el("div", { class: "imp-head" }, [
        U7.el("h2", { text: "Match the halves of the imperative statements." }),
        U7.el("p", { text: "Tap one starter (1–7) and its matching ending (a–g). #1 is already matched as an example." })
      ]),
      U7.el("div", { class: "imp-match-grid" }, [
        U7.el("div", { class: "imp-col" }, startCol),
        U7.el("div", { class: "imp-col" }, endCol)
      ])
    ];

    var matchedRows = MATCH_PAIRS.filter(function (p) { return !!state.matchedIds[p.id]; });
    if (matchedRows.length) {
      nodes.push(U7.el("div", { class: "imp-found-list" }, [
        U7.el("p", { class: "imp-found-title", text: "Completed sentences (" + matchedRows.length + " / " + MATCH_PAIRS.length + ")" })
      ].concat(matchedRows.map(function (p) {
        var sent = p.start + " " + p.end;
        return U7.el("div", { class: "imp-found-row" }, [
          U7.el("span", { text: p.id + ". " + sent + (p.example ? " (example)" : "") }),
          U7.el("button", {
            class: "imp-say-mini",
            type: "button",
            "aria-label": "Listen to " + sent,
            text: "🔊",
            onclick: function () { speak(sent); }
          })
        ]);
      }))));
    }

    nodes.push(U7.el("div", { class: "imp-actions" }, [
      U7.el("div", {
        class: "imp-summary" + (allMatched ? "" : " is-muted"),
        role: "status",
        "aria-live": "polite",
        text: allMatched
          ? "Part 1 complete! Ready to write the opposites?"
          : mDone + " of " + MATCH_SCORED.length + " matched — tap a left and right card to pair them."
      }),
      U7.el("div", { class: "imp-btns" }, [
        U7.el("button", {
          class: "u7-btn ghost",
          type: "button",
          text: "Reset",
          onclick: resetAll
        }),
        U7.el("button", {
          class: "u7-btn imp-primary",
          type: "button",
          text: allMatched ? "Start Part 2: Write →" : "Skip to Part 2 →",
          onclick: function () { state.part = 2; U7.SFX.tap(); render(); }
        })
      ])
    ]));

    return nodes;
  }

  function renderPart2() {
    var wDone = countWriteCorrect();
    var allWriteDone = wDone === WRITE_SCORED.length;
    var allMatchDone = countMatchedScored() === MATCH_SCORED.length;

    var cards = WRITE_ITEMS.map(function (w) {
      var res = state.writeResults[w.num];
      var cls = "imp-w-card" +
        (w.example ? " is-example" : "") +
        (res ? (res.ok ? " is-ok" : " is-no") : "");

      var inputEl = U7.el("input", {
        class: "imp-input",
        type: "text",
        id: "imp-in-" + w.num,
        value: state.values[w.num] || "",
        readonly: !!w.example,
        placeholder: w.example ? "" : "Type here…",
        autocomplete: "off",
        autocapitalize: "sentences",
        "aria-label": "Statement " + w.num + " blank"
      });

      if (!w.example) {
        inputEl.addEventListener("input", function () {
          state.values[w.num] = inputEl.value;
        });
        inputEl.addEventListener("keydown", function (e) {
          if (e.key === "Enter") {
            e.preventDefault();
            var nextEl = document.getElementById("imp-in-" + (w.num + 1));
            if (nextEl) nextEl.focus();
            else checkWrite();
          }
        });
      }

      var sideBtn;
      var fullLine = w.lead + " " + w.canonical + " " + w.after;
      if (w.example || (res && res.ok)) {
        sideBtn = U7.el("button", {
          class: "imp-w-btn",
          type: "button",
          "aria-label": "Listen to statement " + w.num,
          text: "🔊",
          onclick: function () { speak(fullLine); }
        });
      } else {
        sideBtn = U7.el("button", {
          class: "imp-w-btn",
          type: "button",
          text: state.hintsShown[w.num] ? "Answer" : "Hint",
          onclick: function () {
            if (!state.hintsShown[w.num]) {
              state.hintsShown[w.num] = true;
              U7.SFX.tap();
            } else {
              state.values[w.num] = w.canonical;
              if (!state.writeCheckedOnce) addMistake(fullLine);
              state.writeResults[w.num] = { ok: true, msg: "Model answer filled in: “" + w.canonical + "”." };
              U7.SFX.flip();
              speak(fullLine);
            }
            render();
          }
        });
      }

      var kids = [
        U7.el("div", { class: "imp-w-row" }, [
          U7.el("div", { class: "imp-w-sentence" }, [
            U7.el("span", { class: "imp-w-num", text: w.num + "." }),
            U7.el("span", { class: "imp-lead", text: w.lead }),
            " ",
            inputEl,
            " ",
            w.after,
            w.example ? " (example)" : ""
          ]),
          sideBtn
        ])
      ];

      if (res && res.msg) {
        kids.push(U7.el("p", { class: "imp-w-msg", text: res.msg }));
      } else if (state.hintsShown[w.num] && !w.example) {
        kids.push(U7.el("p", { class: "imp-w-msg", text: w.hint }));
      }

      return U7.el("article", { class: cls }, kids);
    });

    var summaryText = allWriteDone && allMatchDone
      ? "Both parts complete! Save your stars."
      : allWriteDone
        ? "Part 2 complete! Finish Part 1 to earn all stars."
        : state.writeCheckedOnce
          ? wDone + " of " + WRITE_SCORED.length + " correct — fix any red boxes and check again."
          : "Write the opposite imperative in #2–#7 (e.g. Look / Don’t call).";

    var actionBtns = [
      U7.el("button", {
        class: "u7-btn ghost",
        type: "button",
        text: "← Part 1",
        onclick: function () { state.part = 1; U7.SFX.tap(); render(); }
      })
    ];

    if (allWriteDone) {
      actionBtns.push(U7.el("button", {
        class: "u7-btn imp-primary",
        type: "button",
        text: allMatchDone ? "Finish & save stars →" : "Finish Part 1 →",
        onclick: allMatchDone ? finishGame : function () { state.part = 1; render(); }
      }));
    } else {
      actionBtns.push(U7.el("button", {
        class: "u7-btn imp-primary",
        type: "button",
        text: "Check answers",
        onclick: checkWrite
      }));
    }

    return [
      U7.el("div", { class: "imp-head" }, [
        U7.el("h2", { text: "Complete the statements with the correct form of the imperative." }),
        U7.el("p", { text: "Positive ↔ Negative: use the base verb or “Don’t + verb”. #1 is your example." })
      ]),
      U7.el("div", { class: "imp-write-list" }, cards),
      U7.el("div", { class: "imp-actions" }, [
        U7.el("div", {
          class: "imp-summary" + (state.writeCheckedOnce || allWriteDone ? "" : " is-muted"),
          role: "status",
          "aria-live": "polite",
          text: summaryText
        }),
        U7.el("div", { class: "imp-btns" }, actionBtns)
      ])
    ];
  }

  function render() {
    updateChrome();
    shell.stage.innerHTML = "";
    shell.stage.appendChild(renderTabs());
    var content = state.part === 1 ? renderPart1() : renderPart2();
    content.forEach(function (n) { shell.stage.appendChild(n); });
  }

  U7.setShortcuts(null);
  U7.startTimer();
  render();
})();
