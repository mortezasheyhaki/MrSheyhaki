/* My Bedroom — Teen2Teen 1 · Unit 7 (Full-page Reading Game)
 * Passage + Dos and don'ts + Part 1 (Check things) + Part 2 (Circle info) + Part 3 (Write full statements). */
(function () {
  "use strict";

  var GAME_ID = "reading-my-bedroom";
  var IMAGE_URL = "https://cdn.imgurl.ir/uploads/p90256_.jpeg";

  var PASSAGE = [
    "My bedroom is awesome. It’s my favorite room at home. My bed is big and it’s new.",
    "My books are on the table and a picture of my friends, Jack and Josh, is on the table, too. Jack and Josh are tall and I’m short.",
    "My notebooks, pencils, pens, eraser, and markers are on my big desk, and my MP3 player is on the chair.",
    "My identity card, my old pencil case, and my new phone are in my backpack under my desk."
  ];

  var DOS_DONTS = [
    "Have fun! :)",
    "Don’t do your homework in my room. Do it at home!",
    "Use my phone. Text your friends.",
    "Don’t read my books. Read our events page!"
  ];

  var STORY_AUDIO_TEXT = "My Bedroom, by Sam. " + PASSAGE.join(" ") + " Dos and don'ts in my bedroom: " + DOS_DONTS.join(" ");

  // Part 1: #1 pre-checked example; #2–#8 scored (7 items)
  var CHECK_ITEMS = [
    { num: 1, label: "a pencil case", inRoom: true, example: true },
    { num: 2, label: "a fridge", inRoom: false },
    { num: 3, label: "a desk", inRoom: true },
    { num: 4, label: "a sofa", inRoom: false },
    { num: 5, label: "a table", inRoom: true },
    { num: 6, label: "a chair", inRoom: true },
    { num: 7, label: "a bathtub", inRoom: false },
    { num: 8, label: "a sink", inRoom: false }
  ];
  var CHECK_SCORED = CHECK_ITEMS.filter(function (x) { return !x.example; });

  // Part 2: #1 pre-answered example; #2–#6 scored (5 items)
  var MC_ITEMS = [
    { num: 1, before: "Sam’s bed is", after: ".", opts: ["old", "new"], answer: "new", example: true },
    { num: 2, before: "Jack and Josh are Sam’s", after: ".", opts: ["brothers", "friends"], answer: "friends" },
    { num: 3, before: "Sam is", after: ".", opts: ["tall", "short"], answer: "short" },
    { num: 4, before: "His", after: "is on the desk.", opts: ["eraser", "phone"], answer: "eraser" },
    { num: 5, before: "Sam’s phone is", after: "the desk.", opts: ["on", "under"], answer: "under" },
    { num: 6, before: "", after: "your homework in Sam’s room!", opts: ["Do", "Don’t do"], answer: "Don’t do" }
  ];
  var MC_SCORED = MC_ITEMS.filter(function (x) { return !x.example; });

  // Part 3: #1 pre-answered example; #2–#5 scored (4 items)
  var WRITE_ITEMS = [
    {
      num: 1,
      q: "Where are Sam’s books?",
      example: true,
      canonical: "They’re on the table.",
      check: function () { return true; }
    },
    {
      num: 2,
      q: "Are Jack and Josh short?",
      canonical: "No, they aren’t. They’re tall.",
      hint: "Look at paragraph 2: “Jack and Josh are tall…” Start with “No, they aren’t.”",
      check: function (c) {
        return /\bno\b/.test(c) && /\bthey\b/.test(c) && (/\barent\b/.test(c) || /\bare not\b/.test(c) || /\btall\b/.test(c));
      }
    },
    {
      num: 3,
      q: "Where is his MP3 player?",
      canonical: "It’s on the chair.",
      hint: "Look at paragraph 3: “…my MP3 player is on the chair.”",
      check: function (c) {
        return /\bon the chair\b/.test(c) && (/\bits\b/.test(c) || /\bit is\b/.test(c) || /\bmp3 player is\b/.test(c));
      }
    },
    {
      num: 4,
      q: "What is in Sam’s backpack?",
      canonical: "His identity card, his old pencil case, and his new phone.",
      hint: "Look at paragraph 4: list all three things inside his backpack.",
      check: function (c) {
        return /identity card/.test(c) && /pencil case/.test(c) && /phone/.test(c);
      }
    },
    {
      num: 5,
      q: "Where is Sam’s backpack?",
      canonical: "It’s under his desk.",
      hint: "Look at paragraph 4: “…in my backpack under my desk.”",
      check: function (c) {
        return /\bunder (his|the|sams) desk\b/.test(c) && (/\bits\b/.test(c) || /\bit is\b/.test(c) || /\bbackpack is\b/.test(c));
      }
    }
  ];
  var WRITE_SCORED = WRITE_ITEMS.filter(function (x) { return !x.example; });

  var TOTAL = CHECK_SCORED.length + MC_SCORED.length + WRITE_SCORED.length; // 7 + 5 + 4 = 16

  function clean(s) {
    return String(s || "")
      .replace(/[’‘`]/g, "'")
      .toLowerCase()
      .replace(/'/g, "")
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function speak(text) {
    U7.playClip(null, { fallbackText: text });
  }

  var shell = U7.mount({
    title: "My Bedroom",
    eyebrow: "Teen2Teen 1 · Unit 7 · Reading",
    backHref: "../",
    hasAudio: true
  });
  shell.app.classList.add("rd-app");

  var state = {
    checkedMap: { 1: true },
    part1Checked: false,
    part1OkMap: {},
    part1FirstScore: null,
    mcDone: { 1: true },
    mcTries: {},
    mcWrong: {},
    mcFirstScore: 0,
    writeVals: { 1: WRITE_ITEMS[0].canonical },
    writeRes: {},
    writeHints: {},
    writeCheckedOnce: false,
    writeFirstScore: null,
    mistakes: [],
    completed: false
  };

  function addMistake(txt) {
    if (state.mistakes.indexOf(txt) === -1) state.mistakes.push(txt);
  }

  // Lightbox modal for picture zoom
  var modalImg = U7.el("img", { src: IMAGE_URL, alt: "Zoomed illustration of Sam's bedroom", referrerpolicy: "no-referrer" });
  var modalClose = U7.el("button", {
    class: "rd-modal-close",
    type: "button",
    "aria-label": "Close zoom view",
    text: "×",
    onclick: function () { modal.hidden = true; }
  });
  var modal = U7.el("div", {
    class: "rd-modal",
    hidden: true,
    role: "dialog",
    "aria-modal": "true",
    "aria-label": "Sam's bedroom picture zoom",
    onclick: function (e) { if (e.target === modal) modal.hidden = true; }
  }, [modalClose, modalImg]);
  document.body.appendChild(modal);

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !modal.hidden) modal.hidden = true;
  });

  function countP1Ok() {
    return CHECK_SCORED.filter(function (x) { return state.part1OkMap[x.num] === true; }).length;
  }

  function countP2Ok() {
    return MC_SCORED.filter(function (x) { return !!state.mcDone[x.num]; }).length;
  }

  function countP3Ok() {
    return WRITE_SCORED.filter(function (x) { return state.writeRes[x.num] && state.writeRes[x.num].ok; }).length;
  }

  function updateChrome() {
    var done = countP1Ok() + countP2Ok() + countP3Ok();
    U7.setProgress(done / TOTAL);
    U7.setHud([
      { label: "Part 1", value: countP1Ok() + "/" + CHECK_SCORED.length },
      { label: "Part 2", value: countP2Ok() + "/" + MC_SCORED.length },
      { label: "Part 3", value: countP3Ok() + "/" + WRITE_SCORED.length }
    ]);
  }

  function checkPart1() {
    var ok = 0;
    var first = !state.part1Checked;
    state.part1Checked = true;

    CHECK_SCORED.forEach(function (it) {
      var userChecked = !!state.checkedMap[it.num];
      var right = (userChecked === it.inRoom);
      state.part1OkMap[it.num] = right;
      if (right) ok++;
      else if (first) addMistake("Part 1: " + it.label + (it.inRoom ? " (in room)" : " (not in room)"));
    });

    if (first) state.part1FirstScore = ok;
    if (ok === CHECK_SCORED.length) U7.SFX.ok();
    else U7.SFX.wrong();
    render();
  }

  function checkPart3() {
    var ok = 0;
    var first = !state.writeCheckedOnce;
    state.writeCheckedOnce = true;

    WRITE_SCORED.forEach(function (w) {
      var raw = state.writeVals[w.num] || "";
      var c = clean(raw);
      if (w.check(c)) {
        ok++;
        state.writeRes[w.num] = { ok: true, msg: "Great answer!" };
      } else {
        if (first) addMistake(w.q + " → " + w.canonical);
        state.writeRes[w.num] = { ok: false, msg: c ? w.hint : "Write a complete sentence using the text above." };
      }
    });

    if (first) state.writeFirstScore = ok;
    if (ok === WRITE_SCORED.length) {
      U7.SFX.win();
      U7.burst(["⭐", "📖", "✨"]);
    } else if (ok > 0) {
      U7.SFX.ok();
    } else {
      U7.SFX.wrong();
    }
    render();
  }

  function finishAll() {
    if (state.completed) return;
    state.completed = true;
    var p1 = state.part1FirstScore !== null ? state.part1FirstScore : countP1Ok();
    var p2 = state.mcFirstScore;
    var p3 = state.writeFirstScore !== null ? state.writeFirstScore : countP3Ok();
    U7.SFX.win();
    U7.finish({
      gameId: GAME_ID,
      correct: p1 + p2 + p3,
      total: TOTAL,
      timeMs: U7.stopTimer(),
      mistakes: state.mistakes,
      onAgain: resetAll,
      backHref: "../"
    });
  }

  function resetAll() {
    state.checkedMap = { 1: true };
    state.part1Checked = false;
    state.part1OkMap = {};
    state.part1FirstScore = null;
    state.mcDone = { 1: true };
    state.mcTries = {};
    state.mcWrong = {};
    state.mcFirstScore = 0;
    state.writeVals = { 1: WRITE_ITEMS[0].canonical };
    state.writeRes = {};
    state.writeHints = {};
    state.writeCheckedOnce = false;
    state.writeFirstScore = null;
    state.mistakes = [];
    state.completed = false;
    U7.startTimer();
    render();
    window.scrollTo(0, 0);
  }

  function buildReadingCard() {
    var img = U7.el("img", {
      src: IMAGE_URL,
      alt: "Sam's bedroom with a bed, books and photo on the table, desk, chair with MP3 player, and backpack under the desk.",
      referrerpolicy: "no-referrer"
    });
    var picBtn = U7.el("button", {
      class: "rd-pic-btn",
      type: "button",
      "aria-label": "Zoom in on Sam's bedroom picture",
      onclick: function () { modal.hidden = false; modalClose.focus(); }
    }, [img]);
    img.addEventListener("error", function () {
      picBtn.replaceWith(U7.el("div", {
        class: "rd-pic-fallback",
        text: "Picture could not load right now. Read the text to answer every question."
      }));
    });

    return U7.el("article", { class: "rd-article" }, [
      U7.el("div", { class: "rd-pic-col" }, [
        picBtn,
        U7.el("div", { class: "rd-pic-caption" }, [
          U7.el("span", { text: "Sam’s bedroom" }),
          U7.el("span", { class: "rd-zoom-link", text: "Tap image to zoom" })
        ])
      ]),
      U7.el("div", { class: "rd-text-col" }, [
        U7.el("div", { class: "rd-title-row" }, [
          U7.el("div", {}, [
            U7.el("h2", { text: "My Bedroom" }),
            U7.el("p", { class: "rd-byline", text: "By Sam" })
          ]),
          U7.el("button", {
            class: "rd-listen-story",
            type: "button",
            onclick: function () { speak(STORY_AUDIO_TEXT); }
          }, ["🔊", "Listen"])
        ]),
        U7.el("div", { class: "rd-prose" }, PASSAGE.map(function (p) {
          return U7.el("p", { text: p });
        })),
        U7.el("aside", { class: "rd-note" }, [
          U7.el("h3", { text: "Dos and don’ts in my bedroom:" }),
          U7.el("ul", {}, DOS_DONTS.map(function (line) {
            return U7.el("li", { text: line });
          }))
        ])
      ])
    ]);
  }

  function buildPart1() {
    var p1Ok = countP1Ok();
    var p1All = p1Ok === CHECK_SCORED.length;

    var grid = U7.el("div", { class: "rd-check-grid" }, CHECK_ITEMS.map(function (it) {
      var isChecked = !!state.checkedMap[it.num];
      var res = state.part1OkMap[it.num];
      var cls = "rd-check-item" +
        (it.example ? " is-example" : "") +
        (!it.example && isChecked ? " is-checked" : "") +
        (!it.example && state.part1Checked && res === true ? " is-ok" : "") +
        (!it.example && state.part1Checked && res === false ? " is-no" : "");
      var symbol = it.example ? "✓" : (state.part1Checked && res === false ? "!" : (isChecked ? "✓" : ""));

      return U7.el("button", {
        class: cls,
        type: "button",
        disabled: !!it.example,
        "aria-pressed": isChecked ? "true" : "false",
        onclick: function () {
          if (it.example) return;
          state.checkedMap[it.num] = !state.checkedMap[it.num];
          delete state.part1OkMap[it.num];
          state.part1Checked = false;
          U7.SFX.tap();
          render();
        }
      }, [
        U7.el("span", { text: it.num + ". " + it.label + (it.example ? " (ex.)" : "") }),
        U7.el("span", { class: "rd-box", "aria-hidden": "true", text: symbol })
      ]);
    }));

    var noteTxt = p1All
      ? "All 7 checked correctly!"
      : state.part1Checked
        ? p1Ok + " of " + CHECK_SCORED.length + " right — toggle any red box and check again."
        : "Check only the things mentioned in Sam’s room.";

    return U7.el("section", { class: "rd-section" }, [
      U7.el("div", { class: "rd-sec-head" }, [
        U7.el("h3", {}, [U7.el("span", { class: "rd-sec-num", text: "1." }), "Read the text. Check ✓ the things in Sam’s room."]),
        U7.el("span", { class: "rd-sec-meta", text: p1Ok + " / " + CHECK_SCORED.length })
      ]),
      grid,
      U7.el("div", { class: "rd-check-bar" }, [
        U7.el("span", { class: "rd-check-note" + (p1All ? " is-ok" : state.part1Checked ? " is-no" : ""), text: noteTxt }),
        p1All ? null : U7.el("button", { class: "u7-btn rd-btn-amber", type: "button", text: "Check Part 1", onclick: checkPart1 })
      ])
    ]);
  }

  function buildPart2() {
    var p2Ok = countP2Ok();

    var list = U7.el("div", { class: "rd-mc-list" }, MC_ITEMS.map(function (it) {
      var done = !!state.mcDone[it.num];
      var cls = "rd-mc-card" + (it.example ? " is-example" : done ? " is-ok" : "");
      var wrongMap = state.mcWrong[it.num] || {};

      var stmtKids = [U7.el("span", { class: "rd-mc-num", text: it.num + "." })];
      if (it.before) stmtKids.push(it.before + " ");
      stmtKids.push(done ? U7.el("span", { class: "rd-mc-fill", text: it.answer }) : "_____");
      if (it.after) stmtKids.push((it.after === "." ? "" : " ") + it.after);
      if (it.example) stmtKids.push(" (example)");

      var optsEl = U7.el("div", { class: "rd-mc-opts" }, it.opts.map(function (opt) {
        var isRight = done && opt === it.answer;
        var isWrong = !!wrongMap[opt];
        return U7.el("button", {
          class: "rd-opt-btn" + (isRight ? " is-ok" : isWrong ? " is-no" : ""),
          type: "button",
          disabled: done || isWrong,
          text: opt,
          onclick: function () {
            if (done) return;
            if (opt === it.answer) {
              state.mcDone[it.num] = true;
              if (!state.mcTries[it.num]) state.mcFirstScore++;
              U7.SFX.ok();
              render();
            } else {
              state.mcTries[it.num] = (state.mcTries[it.num] || 0) + 1;
              if (!state.mcWrong[it.num]) state.mcWrong[it.num] = {};
              state.mcWrong[it.num][opt] = true;
              addMistake("Part 2 #" + it.num + ": " + it.answer);
              U7.SFX.wrong();
              render();
            }
          }
        });
      }));

      return U7.el("div", { class: cls }, [
        U7.el("div", { class: "rd-mc-stmt" }, stmtKids),
        it.example ? null : optsEl
      ]);
    }));

    return U7.el("section", { class: "rd-section" }, [
      U7.el("div", { class: "rd-sec-head" }, [
        U7.el("h3", {}, [U7.el("span", { class: "rd-sec-num", text: "2." }), "Complete the statements. Choose the correct word."]),
        U7.el("span", { class: "rd-sec-meta", text: p2Ok + " / " + MC_SCORED.length })
      ]),
      list
    ]);
  }

  function buildPart3() {
    var p3Ok = countP3Ok();
    var p3All = p3Ok === WRITE_SCORED.length;

    var list = U7.el("div", { class: "rd-write-list" }, WRITE_ITEMS.map(function (w) {
      var res = state.writeRes[w.num];
      var cls = "rd-w-card" + (w.example ? " is-example" : res ? (res.ok ? " is-ok" : " is-no") : "");

      var inputEl = U7.el("input", {
        class: "rd-input",
        type: "text",
        id: "rd-in-" + w.num,
        value: state.writeVals[w.num] || "",
        readonly: !!w.example,
        placeholder: w.example ? "" : "Write a full sentence…",
        autocomplete: "off",
        autocapitalize: "sentences",
        "aria-label": "Question " + w.num + ": " + w.q
      });

      if (!w.example) {
        inputEl.addEventListener("input", function () {
          state.writeVals[w.num] = inputEl.value;
        });
        inputEl.addEventListener("keydown", function (e) {
          if (e.key === "Enter") {
            e.preventDefault();
            var nxt = document.getElementById("rd-in-" + (w.num + 1));
            if (nxt) nxt.focus();
            else checkPart3();
          }
        });
      }

      var sideBtn;
      if (w.example || (res && res.ok)) {
        sideBtn = U7.el("button", {
          class: "rd-mini-btn",
          type: "button",
          "aria-label": "Listen to answer " + w.num,
          text: "🔊",
          onclick: function () { speak(w.canonical); }
        });
      } else {
        sideBtn = U7.el("button", {
          class: "rd-mini-btn",
          type: "button",
          text: state.writeHints[w.num] ? "Answer" : "Hint",
          onclick: function () {
            if (!state.writeHints[w.num]) {
              state.writeHints[w.num] = true;
              U7.SFX.tap();
            } else {
              state.writeVals[w.num] = w.canonical;
              if (!state.writeCheckedOnce) addMistake(w.q + " → " + w.canonical);
              state.writeRes[w.num] = { ok: true, msg: "Model answer filled in — read it aloud!" };
              U7.SFX.flip();
              speak(w.canonical);
            }
            render();
          }
        });
      }

      var kids = [
        U7.el("p", { class: "rd-w-q" }, [
          U7.el("span", { class: "rd-mc-num", text: w.num + "." }),
          w.q + (w.example ? " (example)" : "")
        ]),
        U7.el("div", { class: "rd-w-row" }, [inputEl, sideBtn])
      ];
      if (res && res.msg) kids.push(U7.el("p", { class: "rd-w-msg", text: res.msg }));
      else if (state.writeHints[w.num] && !w.example) kids.push(U7.el("p", { class: "rd-w-msg", text: w.hint }));

      return U7.el("article", { class: cls }, kids);
    }));

    return U7.el("section", { class: "rd-section" }, [
      U7.el("div", { class: "rd-sec-head" }, [
        U7.el("h3", {}, [U7.el("span", { class: "rd-sec-num", text: "3." }), "Answer the questions. Write full statements."]),
        U7.el("span", { class: "rd-sec-meta", text: p3Ok + " / " + WRITE_SCORED.length })
      ]),
      list,
      p3All ? null : U7.el("div", { class: "rd-check-bar" }, [
        U7.el("span", { class: "rd-check-note", text: "Use the text above to write #2–#5." }),
        U7.el("button", { class: "u7-btn rd-btn-amber", type: "button", text: "Check Part 3", onclick: checkPart3 })
      ])
    ]);
  }

  function render() {
    updateChrome();
    var doneCount = countP1Ok() + countP2Ok() + countP3Ok();
    var allDone = doneCount === TOTAL;

    shell.stage.innerHTML = "";
    shell.stage.appendChild(buildReadingCard());
    shell.stage.appendChild(buildPart1());
    shell.stage.appendChild(buildPart2());
    shell.stage.appendChild(buildPart3());
    shell.stage.appendChild(U7.el("div", { class: "rd-actions" }, [
      U7.el("div", {
        class: "rd-summary",
        role: "status",
        "aria-live": "polite",
        text: allDone
          ? "All 16 answers complete! Great reading."
          : doneCount + " of " + TOTAL + " done — complete Parts 1, 2, and 3."
      }),
      U7.el("div", { class: "rd-action-btns" }, [
        U7.el("button", { class: "u7-btn ghost", type: "button", text: "Reset", onclick: resetAll }),
        U7.el("button", {
          class: "u7-btn rd-btn-amber",
          type: "button",
          disabled: !allDone,
          text: allDone ? "Finish & save stars →" : "Finish all " + TOTAL + " first",
          onclick: finishAll
        })
      ])
    ]));
  }

  U7.setShortcuts(null);
  U7.startTimer();
  render();
})();
