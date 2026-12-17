/* Plural word · Teen2Teen 2 Unit 5
 * Choose the plural word in each line. Items and chips are shuffled every time.
 * Uses the Unit 5 kit (U4) for the screen, sounds and finish.
 */
(function () {
  "use strict";

  var U4 = window.U4;
  if (!U4) return;
  var GAME = "plural-word";

  // words = the three choices. answer = the plural one. hint = why the others are not plural.
  var ITEMS = [
    { words: ["banana", "bananas", "fruit"],        answer: "bananas",   hint: "banana and fruit are singular" },
    { words: ["sandwich", "sandwiches", "food"],     answer: "sandwiches", hint: "sandwich and food are singular" },
    { words: ["tomato", "tomatoes", "food"],         answer: "tomatoes",  hint: "tomato and food are singular" },
    { words: ["candy", "candies", "chocolate"],      answer: "candies",   hint: "candy and chocolate are singular" },
    { words: ["loaf", "loaves", "bread"],            answer: "loaves",    hint: "loaf and bread are singular" },
    { words: ["child", "children", "person"],        answer: "children",  hint: "child and person are singular" },
    { words: ["man", "men", "person"],               answer: "men",       hint: "man and person are singular" },
    { words: ["woman", "women", "family"],           answer: "women",     hint: "woman and family are singular" },
    { words: ["foot", "feet", "shoe"],               answer: "feet",      hint: "foot and shoe are singular" },
    { words: ["tooth", "teeth", "mouth"],            answer: "teeth",     hint: "tooth and mouth are singular" }
  ];

  var app = U4.mount({ title: "Plural word", eyebrow: "Unit 5 · Choosing", backHref: "../", hasAudio: false });
  var stage = app.stage;
  U4.setShortcuts([{ key: "Tap", label: "Choose" }]);

  var order = [];
  var idx = 0;
  var firstTry = 0;
  var mistakes = [];
  var locked = false;
  var wrongOnThis = 0;

  function example() {
    stage.innerHTML = "";
    stage.appendChild(U4.el("section", { class: "sg-card" }, [
      U4.el("p", { class: "sg-kicker", text: "Choose the plural word" }),
      U4.el("p", { class: "sg-help", text: "In each line, one word is plural. The other two are singular." }),
      U4.el("p", { class: "sg-example" }, [
        U4.el("span", { class: "sg-plural", text: "book" }),
        U4.el("span", { class: "sg-sep", text: "/" }),
        U4.el("span", { class: "sg-plural", text: "books" }),
        U4.el("span", { class: "sg-sep", text: "/" }),
        U4.el("span", { class: "sg-single", text: "paper" })
      ]),
      U4.el("p", { class: "sg-help", text: "Bananas is the plural word." }),
      U4.el("button", { class: "u4-btn sg-start", type: "button", text: "Start →", onclick: start })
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

    var chips = U4.shuffle(item.words).map(function (w) {
      return U4.el("button", {
        class: "sg-chip", type: "button", "data-w": w, text: w,
        onclick: function () { choose(w, this); }
      });
    });

    stage.appendChild(U4.el("section", { class: "sg-card" }, [
      U4.el("p", { class: "sg-count", text: "Line " + (idx + 1) + " of " + order.length }),
      U4.el("p", { class: "sg-help", text: "Choose the plural word." }),
      U4.el("div", { class: "sg-chips", role: "group", "aria-label": "Choose the plural word" }, chips),
      U4.el("p", { class: "sg-feedback", id: "sg-feedback", "aria-live": "polite", text: "\u00a0" })
    ]));
  }

  function choose(w, btn) {
    if (locked) return;
    var item = order[idx];
    var fb = document.getElementById("sg-feedback");
    if (w === item.answer) {
      locked = true;
      if (wrongOnThis === 0) firstTry++;
      U4.SFX.ok();
      btn.classList.add("is-right");
      document.querySelectorAll(".sg-chip").forEach(function (c) { c.disabled = true; });
      fb.textContent = "Yes! " + item.answer + " is the plural word.";
      fb.className = "sg-feedback is-ok";
      setTimeout(next, 1000);
      return;
    }
    wrongOnThis++;
    mistakes.push({ line: item.words.join(" / "), chosen: w });
    U4.SFX.wrong();
    btn.classList.add("is-wrong");
    btn.disabled = true;
    fb.textContent = "Not quite. " + item.hint + ".";
    fb.className = "sg-feedback is-bad";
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
