/* Look & Write: Kitchen — Teen2Teen 1 · Unit 7 (Writing)
 * One full page: sticky kitchen photo on desktop, smooth scroll on mobile. */
(function () {
  "use strict";

  var GAME_ID = "kitchen-statements";
  var IMAGE_URL = "https://cdn.imgurl.ir/uploads/j58940_.jpeg";

  var ITEMS = [
    {
      num: 1,
      prompt: "boy / chair",
      example: true,
      canonical: "The boy is on the chair.",
      accepted: [
        "the boy is on the chair",
        "the boys on the chair",
        "a boy is on the chair"
      ],
      prep: "on",
      verb: "is",
      hint: "Example: Start with “The boy” + “is” + “on”."
    },
    {
      num: 2,
      prompt: "table / kitchen",
      canonical: "The table is in the kitchen.",
      accepted: [
        "the table is in the kitchen",
        "the tables in the kitchen",
        "a table is in the kitchen"
      ],
      prep: "in",
      verb: "is",
      hint: "Singular noun (table) → use “is” and “in the kitchen”."
    },
    {
      num: 3,
      prompt: "backpack / table",
      canonical: "The backpack is on the table.",
      accepted: [
        "the backpack is on the table",
        "the backpacks on the table",
        "his backpack is on the table",
        "a backpack is on the table"
      ],
      prep: "on",
      verb: "is",
      hint: "Singular noun (backpack) → use “is” and “on the table”."
    },
    {
      num: 4,
      prompt: "books / backpack",
      canonical: "The books are in the backpack.",
      accepted: [
        "the books are in the backpack",
        "his books are in the backpack",
        "the books are in his backpack",
        "his books are in his backpack"
      ],
      prep: "in",
      verb: "are",
      hint: "Plural noun (books) → use “are” and “in the backpack”."
    },
    {
      num: 5,
      prompt: "boy and his mom / kitchen",
      canonical: "The boy and his mom are in the kitchen.",
      accepted: [
        "the boy and his mom are in the kitchen",
        "the boy and his mother are in the kitchen",
        "the boy and mom are in the kitchen"
      ],
      prep: "in",
      verb: "are",
      hint: "Two people (boy and his mom) → use “are” and “in the kitchen”."
    },
    {
      num: 6,
      prompt: "his dad / work",
      canonical: "His dad is at work.",
      accepted: [
        "his dad is at work",
        "his dads at work",
        "his father is at work",
        "his fathers at work",
        "the dad is at work"
      ],
      prep: "at",
      verb: "is",
      hint: "Start with “His dad” + “is” + “at work”."
    }
  ];

  var SCORED = ITEMS.filter(function (it) { return !it.example; });

  function clean(str) {
    return String(str || "")
      .replace(/[’‘]/g, "'")
      .toLowerCase()
      .replace(/'s\b/g, "s")
      .replace(/[^a-z\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function diagnose(item, raw) {
    var txt = String(raw || "").toLowerCase().trim();
    if (!txt) return "Write a complete sentence using the two words above.";
    if (item.verb === "are" && /\bis\b/.test(txt) && !/\bare\b/.test(txt)) {
      return "Use “are” because the subject is plural.";
    }
    if (item.verb === "is" && /\bare\b/.test(txt) && !/\bis\b/.test(txt)) {
      return "Use “is” because the subject is singular.";
    }
    if (!new RegExp("\\b" + item.prep + "\\b").test(txt)) {
      return "Check the preposition: try using “" + item.prep + "”.";
    }
    if (!/\b(is|are)\b/.test(txt) && !/'s\b/.test(txt)) {
      return "Remember to add “" + item.verb + "” in your sentence.";
    }
    return item.hint;
  }

  function isMatch(item, raw) {
    var c = clean(raw);
    if (!c) return false;
    return item.accepted.indexOf(c) !== -1;
  }

  function speak(text) {
    U7.playClip(null, { fallbackText: text });
  }

  var shell = U7.mount({
    title: "Look & Write: Kitchen",
    eyebrow: "Teen2Teen 1 · Unit 7 · Writing",
    backHref: "../",
    hasAudio: true
  });
  shell.app.classList.add("ks-app");

  var state = {
    values: {},
    results: {},      // num -> { ok, msg, showAnswer }
    hintsShown: {},   // num -> true
    checkedOnce: false,
    firstTryScore: null,
    mistakes: [],
    completed: false
  };

  ITEMS.forEach(function (it) {
    state.values[it.num] = it.example ? it.canonical : "";
  });

  // Build zoom modal once
  var modalImg = U7.el("img", { src: IMAGE_URL, alt: "Zoomed kitchen scene", referrerpolicy: "no-referrer" });
  var modalClose = U7.el("button", {
    class: "ks-modal-close",
    type: "button",
    "aria-label": "Close zoom view",
    text: "×",
    onclick: function () { modal.hidden = true; }
  });
  var modal = U7.el("div", {
    class: "ks-modal",
    hidden: true,
    role: "dialog",
    "aria-modal": "true",
    "aria-label": "Kitchen picture zoom",
    onclick: function (e) { if (e.target === modal) modal.hidden = true; }
  }, [modalClose, modalImg]);
  document.body.appendChild(modal);

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !modal.hidden) modal.hidden = true;
  });

  function updateProgress() {
    var correctCount = SCORED.filter(function (it) {
      return state.results[it.num] && state.results[it.num].ok;
    }).length;
    U7.setProgress(correctCount / SCORED.length);
    U7.setHud([
      { label: "Sentences", value: SCORED.length },
      { label: "Correct", value: correctCount + " / " + SCORED.length }
    ]);
  }

  function checkAll() {
    var correctNow = 0;
    var firstPass = !state.checkedOnce;
    state.checkedOnce = true;

    SCORED.forEach(function (it) {
      var val = state.values[it.num] || "";
      var ok = isMatch(it, val);
      if (ok) {
        correctNow++;
        state.results[it.num] = { ok: true, msg: "Great sentence!" };
      } else {
        if (firstPass && state.mistakes.indexOf(it.canonical) === -1) {
          state.mistakes.push(it.canonical);
        }
        state.results[it.num] = { ok: false, msg: diagnose(it, val) };
      }
    });

    if (firstPass) {
      state.firstTryScore = correctNow;
    }

    if (correctNow === SCORED.length) {
      U7.SFX.win();
      U7.burst(["🎉", "⭐", "✍️"]);
    } else if (correctNow > 0) {
      U7.SFX.ok();
    } else {
      U7.SFX.wrong();
    }

    render();
  }

  function finishActivity() {
    if (state.completed) return;
    state.completed = true;
    var score = state.firstTryScore !== null
      ? state.firstTryScore
      : SCORED.filter(function (it) { return state.results[it.num] && state.results[it.num].ok; }).length;
    U7.SFX.win();
    U7.finish({
      gameId: GAME_ID,
      correct: score,
      total: SCORED.length,
      timeMs: U7.stopTimer(),
      mistakes: state.mistakes,
      onAgain: resetAll,
      backHref: "../"
    });
  }

  function resetAll() {
    state.values = {};
    state.results = {};
    state.hintsShown = {};
    state.checkedOnce = false;
    state.firstTryScore = null;
    state.mistakes = [];
    state.completed = false;
    ITEMS.forEach(function (it) {
      state.values[it.num] = it.example ? it.canonical : "";
    });
    U7.startTimer();
    render();
  }

  function buildPicPanel() {
    var img = U7.el("img", {
      src: IMAGE_URL,
      alt: "A boy sitting on a chair in the kitchen with his mom, a table, a backpack with books on the table, and a cat under the table.",
      referrerpolicy: "no-referrer"
    });
    var picBtn = U7.el("button", {
      class: "ks-pic-btn",
      type: "button",
      "aria-label": "Zoom in on the kitchen picture",
      onclick: function () { modal.hidden = false; modalClose.focus(); }
    }, [img]);

    img.addEventListener("error", function () {
      picBtn.replaceWith(U7.el("div", {
        class: "ks-pic-fallback",
        text: "Picture could not load right now. Check your internet connection or try refreshing."
      }));
    });

    return U7.el("aside", { class: "ks-pic-panel" }, [
      picBtn,
      U7.el("div", { class: "ks-pic-caption" }, [
        U7.el("span", { text: "Kitchen scene · Look carefully at where each item is" }),
        U7.el("span", { class: "ks-zoom-hint", text: "Tap image to zoom" })
      ]),
      U7.el("div", { class: "ks-help-line" }, [
        U7.el("strong", { text: "Tip: " }),
        "Use ",
        U7.el("strong", { text: "is / are" }),
        " and ",
        U7.el("strong", { text: "in / on / under / at" }),
        ". Start with a capital letter and end with a period."
      ])
    ]);
  }

  function buildItemCard(item) {
    var res = state.results[item.num];
    var cls = "ks-item" +
      (item.example ? " is-example" : "") +
      (res ? (res.ok ? " is-ok" : " is-no") : "");

    var statusText = item.example
      ? "Example"
      : res ? (res.ok ? "Correct" : "Check again") : "";

    var inputEl = U7.el("input", {
      class: "ks-input",
      type: "text",
      id: "ks-in-" + item.num,
      value: state.values[item.num] || "",
      readonly: !!item.example,
      placeholder: item.example ? "" : "Write your sentence…",
      autocomplete: "off",
      autocapitalize: "sentences",
      spellcheck: "true",
      "aria-label": "Statement " + item.num + ": " + item.prompt
    });

    if (!item.example) {
      inputEl.addEventListener("input", function () {
        state.values[item.num] = inputEl.value;
      });
      inputEl.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          e.preventDefault();
          var nextInput = document.getElementById("ks-in-" + (item.num + 1));
          if (nextInput) nextInput.focus();
          else checkAll();
        }
      });
    }

    var rowKids = [inputEl];

    if (item.example || (res && res.ok)) {
      rowKids.push(U7.el("button", {
        class: "ks-mini-btn",
        type: "button",
        "aria-label": "Listen to statement " + item.num,
        text: "🔊",
        onclick: function () { speak(item.canonical); }
      }));
    } else {
      rowKids.push(U7.el("button", {
        class: "ks-mini-btn",
        type: "button",
        text: state.hintsShown[item.num] ? "Answer" : "Hint",
        onclick: function () {
          if (!state.hintsShown[item.num]) {
            state.hintsShown[item.num] = true;
            U7.SFX.tap();
          } else {
            state.values[item.num] = item.canonical;
            if (!state.checkedOnce && state.mistakes.indexOf(item.canonical) === -1) {
              state.mistakes.push(item.canonical);
            }
            state.results[item.num] = { ok: true, msg: "Model answer filled in — read it aloud!" };
            U7.SFX.flip();
            speak(item.canonical);
          }
          render();
        }
      }));
    }

    var kids = [
      U7.el("div", { class: "ks-item-head" }, [
        U7.el("div", { class: "ks-prompt" }, [
          U7.el("span", { class: "ks-num", text: item.num + "." }),
          U7.el("span", { text: item.prompt })
        ]),
        statusText ? U7.el("span", { class: "ks-status-txt", text: statusText }) : null
      ]),
      U7.el("div", { class: "ks-input-row" }, rowKids)
    ];

    if (res && res.msg) {
      kids.push(U7.el("p", { class: "ks-msg", text: res.msg }));
    } else if (state.hintsShown[item.num] && !item.example) {
      kids.push(U7.el("p", { class: "ks-msg", text: item.hint }));
    }

    return U7.el("article", { class: cls }, kids);
  }

  function render() {
    updateProgress();

    var correctCount = SCORED.filter(function (it) {
      return state.results[it.num] && state.results[it.num].ok;
    }).length;
    var allDone = correctCount === SCORED.length;

    var summaryText = allDone
      ? "All 5 statements complete! Nice writing."
      : state.checkedOnce
        ? correctCount + " of " + SCORED.length + " correct — fix any red boxes and check again."
        : "Read each prompt, look at the picture, and write #2–#6.";

    var actionBtns = [
      U7.el("button", {
        class: "u7-btn ghost",
        type: "button",
        text: "Reset",
        onclick: resetAll
      })
    ];

    if (allDone) {
      actionBtns.push(U7.el("button", {
        class: "u7-btn ks-check-btn",
        type: "button",
        text: "Finish & save stars →",
        onclick: finishActivity
      }));
    } else {
      actionBtns.push(U7.el("button", {
        class: "u7-btn ks-check-btn",
        type: "button",
        text: "Check answers",
        onclick: checkAll
      }));
    }

    shell.stage.innerHTML = "";
    shell.stage.appendChild(U7.el("div", { class: "ks-intro" }, [
      U7.el("h2", { text: "Look at the picture and write statements." }),
      U7.el("span", { class: "ks-intro-meta", text: "1 example · 5 sentences to write" })
    ]));
    shell.stage.appendChild(U7.el("div", { class: "ks-grid" }, [
      buildPicPanel(),
      U7.el("div", { class: "ks-list" }, ITEMS.map(buildItemCard))
    ]));
    shell.stage.appendChild(U7.el("div", { class: "ks-actions" }, [
      U7.el("div", {
        class: "ks-summary" + (state.checkedOnce ? "" : " is-muted"),
        role: "status",
        "aria-live": "polite",
        text: summaryText
      }),
      U7.el("div", { class: "ks-action-btns" }, actionBtns)
    ]));
  }

  U7.setShortcuts(null);
  U7.startTimer();
  render();
})();
