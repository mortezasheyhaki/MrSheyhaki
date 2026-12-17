/* Make it plural · Teen2Teen 2 Unit 5 · writing
 * First the example, then one phrase at a time: type the plural with two, three or four.
 * Uses the Unit 5 kit (U4) for the screen, sounds and finish.
 */
(function () {
  "use strict";

  var U4 = window.U4;
  if (!U4) return;
  var GAME = "plural-writing";

  // phrase = the singular phrase shown. plural = the noun phrase after the number.
  var ITEMS = [
    { phrase: "a cup of tea",          plural: "cups of tea" },
    { phrase: "a can of soda",         plural: "cans of soda" },
    { phrase: "a bottle of water",     plural: "bottles of water" },
    { phrase: "a box of chocolate",    plural: "boxes of chocolate" },
    { phrase: "a loaf of bread",       plural: "loaves of bread" },
    { phrase: "a kilo of apples",      plural: "kilos of apples" }
  ];
  var NUMBERS = ["two", "three", "four", "2", "3", "4"];

  var app = U4.mount({ title: "Make it plural", eyebrow: "Unit 5 · Writing", backHref: "../", hasAudio: false });
  var stage = app.stage;
  U4.setShortcuts([{ key: "Enter", label: "Check" }]);

  var idx = 0;
  var order = [];
  var firstTry = 0;
  var mistakes = [];
  var wrongOnThis = 0;
  var locked = false;

  function norm(s) {
    return String(s).toLowerCase().replace(/[.!?]+$/, "").replace(/\s+/g, " ").trim();
  }
  // accept any of two / three / four (or 2 / 3 / 4) followed by the plural phrase
  function correct(text, item) {
    var t = norm(text);
    return NUMBERS.some(function (n) { return t === n + " " + item.plural; });
  }

  function example() {
    stage.innerHTML = "";
    stage.appendChild(U4.el("section", { class: "pl-card" }, [
      U4.el("p", { class: "pl-kicker", text: "Change it to plural" }),
      U4.el("p", { class: "pl-example" }, [
        U4.el("span", { class: "pl-from", text: "a cup of tea" }),
        U4.el("span", { class: "pl-arrow", text: "→" }),
        U4.el("span", { class: "pl-to", text: "two cups of tea" })
      ]),
      U4.el("p", { class: "pl-help", text: "Use a number (two, three or four) and make the noun plural." }),
      U4.el("button", { class: "u4-btn pl-start", type: "button", text: "Start →", onclick: start })
    ]));
  }

  function start() {
    order = U4.shuffle(ITEMS);
    idx = 0;
    firstTry = 0;
    mistakes = [];
    U4.startTimer();
    show();
  }

  function show() {
    stage.innerHTML = "";
    locked = false;
    wrongOnThis = 0;
    var item = order[idx];
    U4.setProgress(idx / order.length);

    var input = U4.el("input", {
      class: "pl-input", id: "pl-input", type: "text", autocomplete: "off",
      autocapitalize: "off", autocorrect: "off", spellcheck: "false",
      placeholder: "e.g. two … tea", "aria-label": "Write the plural phrase"
    });
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") submit(); });

    stage.appendChild(U4.el("section", { class: "pl-card" }, [
      U4.el("p", { class: "pl-count", text: "Phrase " + (idx + 1) + " of " + order.length }),
      U4.el("p", { class: "pl-prompt", text: "Change to plural:" }),
      U4.el("p", { class: "pl-phrase", text: item.phrase }),
      U4.el("p", { class: "pl-help", text: "Start with two, three or four." }),
      input,
      U4.el("button", { class: "u4-btn pl-check", type: "button", id: "pl-check", text: "Check", onclick: submit }),
      U4.el("p", { class: "pl-feedback", id: "pl-feedback", "aria-live": "polite", text: "\u00a0" })
    ]));
    setTimeout(function () { input.focus(); }, 30);
  }

  function submit() {
    if (locked) return;
    var input = document.getElementById("pl-input");
    var fb = document.getElementById("pl-feedback");
    var item = order[idx];
    if (!input || !input.value.trim()) { fb.textContent = "Write the plural phrase first."; fb.className = "pl-feedback is-bad"; return; }

    if (correct(input.value, item)) {
      locked = true;
      if (wrongOnThis === 0) firstTry++;
      U4.SFX.ok();
      input.disabled = true;
      input.classList.add("is-right");
      fb.textContent = "Yes! " + item.phrase + " → two " + item.plural + ".";
      fb.className = "pl-feedback is-ok";
      document.getElementById("pl-check").disabled = true;
      setTimeout(next, 1100);
      return;
    }

    wrongOnThis++;
    mistakes.push({ phrase: item.phrase, typed: input.value });
    U4.SFX.wrong();
    input.classList.add("is-wrong");
    setTimeout(function () { input.classList.remove("is-wrong"); }, 380);
    fb.textContent = wrongOnThis >= 2
      ? "Answer: two " + item.plural + " (or three / four)."
      : "Not quite. Use two, three or four, and make the noun plural.";
    fb.className = "pl-feedback is-bad";
    input.select();
  }

  function next() {
    idx++;
    if (idx >= order.length) return finish();
    show();
  }

  function finish() {
    U4.setProgress(1);
    U4.SFX.win();
    U4.finish({
      gameId: GAME,
      correct: firstTry,
      total: order.length,
      timeMs: U4.stopTimer(),
      mistakes: mistakes,
      onAgain: start,
      backHref: "../"
    });
  }

  example();
})();
