/* Prepositions: Statements — Teen2Teen 1 · Unit 7 (Grammar: in / on / under / at)
 * Exact 8 worksheet statements, one sentence at a time. */
(function () {
  "use strict";

  var GAME_ID = "prepositions-statements";

  var STATEMENTS = [
    {
      before: "My homework is",
      after: "my bag.",
      options: ["in", "at"],
      answer: "in",
      tip: "Inside a bag or container → use in."
    },
    {
      before: "Is your MP3 player",
      after: "your bed?",
      options: ["on", "in"],
      answer: "on",
      tip: "Resting on top of a bed → use on."
    },
    {
      before: "The bag is",
      after: "the sofa.",
      options: ["in", "on"],
      answer: "on",
      tip: "On the surface of a sofa → use on."
    },
    {
      before: "My parents are",
      after: "work now.",
      options: ["under", "at"],
      answer: "at",
      tip: "Use at for fixed expressions like at work, at home, at school."
    },
    {
      before: "His backpack is",
      after: "his desk.",
      options: ["at", "under"],
      answer: "under",
      tip: "Below something → use under."
    },
    {
      before: "Is the book",
      after: "the fridge?",
      options: ["at", "on"],
      answer: "on",
      tip: "Resting on top of the fridge → use on."
    },
    {
      before: "Your book is",
      after: "the chair.",
      options: ["at", "under"],
      answer: "under",
      tip: "Below the chair → use under."
    },
    {
      before: "Their homework is",
      after: "the table.",
      options: ["on", "in"],
      answer: "on",
      tip: "On a flat surface like a table → use on."
    }
  ];

  var PRAISE = ["Correct!", "Nice!", "Spot on!", "Great grammar!", "You got it!"];

  function diagramSvg(prep) {
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 60 50");
    svg.setAttribute("class", "ps-diagram");
    svg.setAttribute("aria-hidden", "true");

    function add(tag, attrs) {
      var n = document.createElementNS(ns, tag);
      Object.keys(attrs).forEach(function (k) { n.setAttribute(k, String(attrs[k])); });
      svg.appendChild(n);
    }

    if (prep === "in") {
      add("rect", { x: 12, y: 14, width: 36, height: 28, rx: 5, fill: "none", stroke: "currentColor", "stroke-width": 3 });
      add("circle", { cx: 30, cy: 28, r: 7, fill: "#16a34a" });
    } else if (prep === "on") {
      add("rect", { x: 10, y: 26, width: 40, height: 14, rx: 4, fill: "none", stroke: "currentColor", "stroke-width": 3 });
      add("circle", { cx: 30, cy: 17, r: 7, fill: "#16a34a" });
    } else if (prep === "under") {
      add("rect", { x: 10, y: 10, width: 40, height: 14, rx: 4, fill: "none", stroke: "currentColor", "stroke-width": 3 });
      add("circle", { cx: 30, cy: 36, r: 7, fill: "#16a34a" });
    } else {
      // "at" — location pin at a place
      add("path", { d: "M30 8c-8 0-14 6-14 14 0 10 14 22 14 22s14-12 14-22c0-8-6-14-14-14z", fill: "none", stroke: "currentColor", "stroke-width": 3 });
      add("circle", { cx: 30, cy: 22, r: 5.5, fill: "#16a34a" });
    }
    return svg;
  }

  function fullSentence(item) {
    return item.before + " " + item.answer + " " + item.after;
  }

  function speakSentence(item) {
    var text = fullSentence(item);
    U7.playClip(null, { fallbackText: text });
  }

  var shell = U7.mount({
    title: "Prepositions: Statements",
    eyebrow: "Teen2Teen 1 · Unit 7 · Grammar",
    backHref: "../",
    hasAudio: true
  });
  shell.app.classList.add("ps-app");

  var state = {
    index: 0,
    firstTry: 0,
    streak: 0,
    tries: 0,
    wrongPicked: [],
    chosen: "",
    done: false,
    status: "",   // "" | "good" | "bad"
    feedback: "",
    mistakes: [],
    fresh: true
  };

  function current() {
    return STATEMENTS[state.index];
  }

  function start() {
    state.index = 0;
    state.firstTry = 0;
    state.streak = 0;
    state.mistakes = [];
    U7.startTimer();
    loadItem();
  }

  function loadItem() {
    state.tries = 0;
    state.wrongPicked = [];
    state.chosen = "";
    state.done = false;
    state.status = "";
    state.feedback = "Choose the correct preposition to complete the sentence.";
    state.fresh = true;
    render();
  }

  function pickOption(opt) {
    if (state.done) return;
    if (state.wrongPicked.indexOf(opt) !== -1) return;
    var item = current();
    state.chosen = opt;

    if (opt === item.answer) {
      state.done = true;
      state.status = "good";
      if (state.tries === 0) {
        state.firstTry++;
        state.streak++;
      } else {
        state.streak = 0;
      }
      state.feedback = "";
      U7.SFX.ok();
      if (state.streak >= 3) U7.burst(["⭐", "✨", "🎯"]);
      speakSentence(item);
      render();
    } else {
      state.tries++;
      state.streak = 0;
      state.wrongPicked.push(opt);
      state.status = "bad";
      state.feedback = "Not “" + opt + "” — try the other option!";
      if (state.mistakes.indexOf(fullSentence(item)) === -1) {
        state.mistakes.push(fullSentence(item));
      }
      U7.SFX.wrong();
      render();
    }
  }

  function nextItem() {
    if (!state.done) return;
    if (state.index < STATEMENTS.length - 1) {
      state.index++;
      U7.SFX.tap();
      loadItem();
      return;
    }
    U7.SFX.win();
    U7.finish({
      gameId: GAME_ID,
      correct: state.firstTry,
      total: STATEMENTS.length,
      timeMs: U7.stopTimer(),
      mistakes: state.mistakes,
      onAgain: start,
      backHref: "../"
    });
  }

  function render() {
    var item = current();
    var completed = state.index + (state.done ? 1 : 0);
    U7.setProgress(completed / STATEMENTS.length);
    U7.setHud([
      { label: "Statement", value: (state.index + 1) + " / " + STATEMENTS.length },
      { label: "First try", value: state.firstTry },
      { label: "Streak", value: state.streak, streak: state.streak >= 3 }
    ]);
    U7.setShortcuts([
      { key: "1 / 2", label: "Choose" },
      { key: "Space", label: "Listen" },
      { key: "Enter", label: "Next" }
    ]);

    var cardCls = "ps-card" +
      (state.status === "good" ? " is-good" : state.status === "bad" ? " is-bad" : "") +
      (state.fresh ? " is-enter" : "");

    var blankText = state.chosen || "under";
    var blankEl = U7.el("span", {
      class: "ps-blank" + (state.chosen ? "" : " is-empty"),
      text: blankText,
      "aria-label": state.chosen ? state.chosen : "blank"
    });

    var cardChildren = [
      U7.el("div", { class: "ps-meta" }, [
        U7.el("span", { text: "Complete the statement" }),
        U7.el("span", { class: "ps-sep", "aria-hidden": "true", text: "·" }),
        U7.el("span", { text: "in, on, under, at" }),
        state.index === 0 ? U7.el("span", { class: "ps-sep", "aria-hidden": "true", text: "·" }) : null,
        state.index === 0 ? U7.el("span", { text: "Worksheet #1" }) : null
      ]),
      U7.el("p", { class: "ps-sentence" }, [
        item.before + " ",
        blankEl,
        " " + item.after
      ])
    ];

    if (!state.done) {
      var choiceBtns = item.options.map(function (opt, idx) {
        var isWrong = state.wrongPicked.indexOf(opt) !== -1;
        return U7.el("button", {
          class: "ps-choice" + (isWrong ? " is-no" : ""),
          type: "button",
          disabled: isWrong,
          "aria-label": "Choose " + opt,
          onclick: function () { pickOption(opt); }
        }, [
          U7.el("span", { class: "ps-key", "aria-hidden": "true", text: String(idx + 1) }),
          opt
        ]);
      });
      cardChildren.push(U7.el("div", { class: "ps-choices", role: "group", "aria-label": "Preposition choices" }, choiceBtns));
      cardChildren.push(U7.el("p", {
        class: "ps-feedback",
        role: "status",
        "aria-live": "polite",
        text: state.feedback
      }));
    } else {
      var praise = state.tries === 0
        ? (state.streak >= 3 ? state.streak + " in a row!" : PRAISE[state.index % PRAISE.length])
        : "Got it!";
      cardChildren.push(U7.el("div", { class: "ps-explain" }, [
        diagramSvg(item.answer),
        U7.el("div", { class: "ps-explain-copy" }, [
          U7.el("span", { class: "ps-explain-title", text: praise + " “" + item.answer + "”" }),
          U7.el("span", { class: "ps-explain-tip", text: item.tip })
        ]),
        U7.el("button", {
          class: "ps-listen-btn",
          type: "button",
          "aria-label": "Listen to completed sentence",
          onclick: function () { speakSentence(item); }
        }, ["🔊", "Listen"])
      ]));
    }

    var wrapChildren = [U7.el("section", { class: cardCls }, cardChildren)];

    if (state.done) {
      var isLast = state.index === STATEMENTS.length - 1;
      wrapChildren.push(U7.el("div", { class: "ps-actions" }, [
        U7.el("button", {
          class: "u7-btn ps-next",
          type: "button",
          id: "ps-next",
          text: isLast ? "See results →" : "Next statement →",
          onclick: nextItem
        })
      ]));
    }

    shell.stage.innerHTML = "";
    shell.stage.appendChild(U7.el("div", { class: "ps-wrap" }, wrapChildren));
    state.fresh = false;

    if (state.done) {
      var nextBtn = document.getElementById("ps-next");
      if (nextBtn) nextBtn.focus();
    }
  }

  document.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!shell.stage.querySelector(".ps-wrap")) return;
    var item = current();

    if (state.done) {
      if (e.key === "Enter") {
        e.preventDefault();
        nextItem();
      } else if (e.key === " ") {
        e.preventDefault();
        speakSentence(item);
      }
      return;
    }

    if (e.key === "1") {
      e.preventDefault();
      pickOption(item.options[0]);
    } else if (e.key === "2") {
      e.preventDefault();
      pickOption(item.options[1]);
    }
  });

  start();
})();
