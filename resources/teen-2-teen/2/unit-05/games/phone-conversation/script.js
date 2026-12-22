/* Phone conversation · Teen2Teen 2 Unit 5 · writing
 * Part 1: write the verbs in the telephone conversation (simple present).
 * Part 2: correct the sentences according to the conversation.
 * Both parts are on one scrolling page, checked together.
 * Uses the Unit 5 kit (U4) for the screen, sounds and finish.
 */
(function () {
  "use strict";

  var U4 = window.U4;
  if (!U4) return;
  var GAME = "phone-conversation";

  // Part 1 blanks: ans = what to write, hint = the verb in brackets (from the worksheet).
  var BLANKS = [
    { ans: "wants",        hint: "want" },
    { ans: "doesn't have", hint: "not have" },
    { ans: "doesn't want", hint: "not want" },
    { ans: "want",         hint: "want" },
    { ans: "don't want",   hint: "not want" },
    { ans: "likes",        hint: "like" },
    { ans: "doesn't need", hint: "not need" },
    { ans: "has",          hint: "have" }
  ];
  // Part 1 conversation. Blank n is written as { b: n }; the example is written as { ex: "need" }.
  var LINES = [
    { s: "Joanna", p: ["Hi, Mom. I'm at the mall."] },
    { s: "Mom",    p: ["Oh, hi, Joanna. Great — you can do some shopping. We ", { ex: "need" }, " bread and milk."] },
    { s: "Joanna", p: ["Sure."] },
    { s: "Mom",    p: ["And your dad ", { b: 0 }, " some soda. He ", { b: 1 }, " any right now, and he ", { b: 2 }, " to drink coffee all day."] },
    { s: "Joanna", p: ["OK. Soda for Dad. Anything else?"] },
    { s: "Mom",    p: ["I ", { b: 3 }, " some fish and some meat to cook tonight. But don't buy chicken — I ", { b: 4 }, " any chicken."] },
    { s: "Joanna", p: ["What about the cat? It ", { b: 5 }, " chicken."] },
    { s: "Mom",    p: ["I know, but it ", { b: 6 }, " any. It ", { b: 7 }, " some cans of chicken in the cupboard."] },
    { s: "Joanna", p: ["OK, Mom."] }
  ];

  // Part 2: correct the sentences. The first one is the worked example (not scored).
  var EXAMPLE_FIX = { wrong: "Joanna's dad doesn't want soda.", fixed: "Joanna's dad wants soda." };
  var FIXES = [
    { wrong: "Joanna's dad wants to drink coffee all day.", ans: "Joanna's dad doesn't want to drink coffee all day." },
    { wrong: "Joanna's mom doesn't want fish.",             ans: "Joanna's mom wants fish." },
    { wrong: "Joanna's mom wants chicken.",                 ans: "Joanna's mom doesn't want any chicken." },
    { wrong: "The cat doesn't like chicken",                ans: "The cat likes chicken." },
    { wrong: "The cat needs chicken.",                      ans: "The cat doesn't need any chicken." },
    { wrong: "The cat doesn't have any cans of chicken.",   ans: "The cat has some cans of chicken in the cupboard." }
  ];

  var TOTAL = BLANKS.length + FIXES.length;

  var app = U4.mount({ title: "Phone conversation", eyebrow: "Unit 5 · Writing", backHref: "../", hasAudio: false });
  var stage = app.stage;
  U4.setShortcuts([{ key: "Enter", label: "Next" }]);

  var values = [];        // Part 1 typed verbs
  var fixes = [];         // Part 2 typed sentences
  var state = [];         // per item (blanks then fixes): null | "right" | "wrong"
  var tries = [];
  var firstTry = 0;
  var mistakes = [];
  var checked = false;
  var message = { text: "", kind: "" };

  function clean(s) {
    return String(s).toLowerCase()
      .replace(/[’']/g, "")
      .replace(/does not/g, "doesnt")
      .replace(/do not/g, "dont")
      .replace(/doesn't/g, "doesnt")
      .replace(/don't/g, "dont")
      .replace(/[.,!?]+$/, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function example() {
    stage.innerHTML = "";
    stage.appendChild(U4.el("section", { class: "phc-card" }, [
      U4.el("p", { class: "phc-kicker", text: "Two parts" }),
      U4.el("p", { class: "phc-help", text: "Part 1: write the verbs in the simple present. Part 2: correct the sentences." }),
      U4.el("p", { class: "phc-example" }, [
        U4.el("span", { class: "phc-from", text: "I (want)" }),
        U4.el("span", { class: "phc-arrow", text: "→" }),
        U4.el("span", { class: "phc-to", text: "I want" })
      ]),
      U4.el("button", { class: "u4-btn phc-start", type: "button", text: "Start →", onclick: start })
    ]));
  }

  function start() {
    values = BLANKS.map(function () { return ""; });
    fixes = FIXES.map(function () { return ""; });
    state = BLANKS.concat(FIXES).map(function () { return null; });
    tries = state.map(function () { return 0; });
    firstTry = 0;
    mistakes = [];
    checked = false;
    message = { text: "", kind: "" };
    U4.startTimer();
    show();
  }

  function allFilled() {
    return values.every(function (v) { return String(v).trim() !== ""; }) &&
           fixes.every(function (v) { return String(v).trim() !== ""; });
  }

  function inputFor(kind, i, value, placeholder, label) {
    var idx = kind === "fix" ? BLANKS.length + i : i;
    var st = state[idx];
    var cls = "phc-input" + (kind === "fix" ? " phc-input-wide" : "") +
      (st === "right" ? " is-right" : (st === "wrong" ? " is-wrong" : ""));
    var inp = U4.el("input", {
      class: cls, type: "text", "data-k": kind, "data-i": String(i), value: value,
      placeholder: placeholder, autocomplete: "off", autocapitalize: "off", autocorrect: "off",
      spellcheck: "false", "aria-label": label
    });
    if (st === "right") inp.disabled = true;
    return inp;
  }

  function show() {
    stage.innerHTML = "";
    var convoLines = LINES.map(function (line) {
      var parts = line.p.map(function (part) {
        if (typeof part === "string") return document.createTextNode(part);
        if (part.ex !== undefined) return U4.el("span", { class: "phc-ex", text: part.ex });
        return inputFor("blank", part.b, values[part.b], "(" + BLANKS[part.b].hint + ")", "Verb for blank " + (part.b + 1));
      });
      return U4.el("p", { class: "phc-line" }, [U4.el("span", { class: "phc-who", text: line.s + ":" })].concat(parts));
    });

    var fixLines = [U4.el("p", { class: "phc-fix phc-fix-ex" }, [
      U4.el("span", { class: "phc-num", text: "Example" }),
      U4.el("span", { class: "phc-wrong", text: EXAMPLE_FIX.wrong }),
      U4.el("span", { class: "phc-arrow", text: "→" }),
      U4.el("span", { class: "phc-right", text: EXAMPLE_FIX.fixed })
    ])];
    FIXES.forEach(function (f, i) {
      fixLines.push(U4.el("p", { class: "phc-fix" }, [
        U4.el("span", { class: "phc-num", text: String(i + 1) }),
        U4.el("span", { class: "phc-wrong", text: f.wrong }),
        inputFor("fix", i, fixes[i], "write the correct sentence", "Correct sentence " + (i + 1))
      ]));
    });

    var msg = U4.el("p", { class: "phc-feedback " + message.kind, id: "phc-feedback", "aria-live": "polite", text: message.text || "\u00a0" });
    var check = U4.el("button", { class: "u4-btn phc-check", type: "button", id: "phc-check", text: "Check answers", onclick: doCheck });
    check.disabled = !allFilled() || checked;

    stage.appendChild(U4.el("section", { class: "phc-card" }, [
      U4.el("p", { class: "phc-part" }, ["Part 1 · Write the verbs"]),
      U4.el("div", { class: "phc-dialogue" }, convoLines),
      U4.el("p", { class: "phc-part" }, ["Part 2 · Correct the sentences (according to the conversation)"]),
      U4.el("div", { class: "phc-fixes" }, fixLines),
      U4.el("div", { class: "phc-foot" }, [msg, check])
    ]));

    stage.querySelectorAll("input[data-k]").forEach(function (inp) {
      inp.addEventListener("input", function () {
        var kind = inp.getAttribute("data-k"), i = +inp.getAttribute("data-i");
        if (kind === "blank") values[i] = inp.value; else fixes[i] = inp.value;
        var idx = kind === "fix" ? BLANKS.length + i : i;
        if (state[idx] === "wrong") state[idx] = null;
        var c = document.getElementById("phc-check");
        if (c) c.disabled = !allFilled();
      });
      inp.addEventListener("keydown", function (e) {
        if (e.key !== "Enter") return;
        e.preventDefault();
        var inputs = Array.prototype.slice.call(stage.querySelectorAll("input[data-k]:not([disabled])"));
        var pos = inputs.indexOf(inp);
        if (pos > -1 && pos < inputs.length - 1) inputs[pos + 1].focus();
        else doCheck();
      });
    });
  }

  function doCheck() {
    if (checked || !allFilled()) return;
    var wrong = 0;
    var all = BLANKS.map(function (b, i) { return { typed: values[i], ans: b.ans, label: "Part 1, blank " + (i + 1) }; })
      .concat(FIXES.map(function (f, i) { return { typed: fixes[i], ans: f.ans, label: "Part 2, sentence " + (i + 1) }; }));
    all.forEach(function (it, idx) {
      if (state[idx] === "right") return;
      tries[idx]++;
      if (clean(it.typed) === clean(it.ans)) {
        state[idx] = "right";
        if (tries[idx] === 1) firstTry++;
      } else {
        state[idx] = "wrong";
        wrong++;
        mistakes.push({ item: it.label, typed: it.typed, answer: it.ans });
      }
    });
    if (wrong === 0) {
      checked = true;
      U4.SFX.ok();
      U4.setProgress(1);
      message = { text: "All correct! Well done.", kind: "is-ok" };
      show();
      setTimeout(finish, 1100);
      return;
    }
    U4.SFX.wrong();
    message = { text: "Not quite — check the red boxes. Remember he / she / it add -s, and don't / doesn't use the base verb.", kind: "is-bad" };
    show();
    var f = stage.querySelector("input.is-wrong");
    if (f) { f.focus(); f.scrollIntoView({ block: "center", behavior: "smooth" }); }
  }

  function finish() {
    U4.SFX.win();
    U4.finish({
      gameId: GAME,
      correct: firstTry,
      total: TOTAL,
      timeMs: U4.stopTimer(),
      mistakes: mistakes,
      onAgain: start,
      backHref: "../"
    });
  }

  example();
})();
