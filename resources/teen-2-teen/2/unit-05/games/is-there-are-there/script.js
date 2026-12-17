/* Is there or are there? · Teen2Teen 2 Unit 5
 * One question at a time. Choose Is there or Are there.
 * Uses the Unit 5 kit (U4) for the screen, sounds and finish.
 */
(function () {
  "use strict";

  var U4 = window.U4;
  if (!U4) return;
  var GAME = "is-there-are-there";

  // stem = the sentence without the question words. answer = "Is there" or "Are there".
  // Singular or uncountable (bread, juice, cheese) -> Is there. Plural (eggs, apples) -> Are there.
  var ITEMS = [
    { stem: "any bread here?",               answer: "Is there",  full: "Is there any bread here?",           hint: "bread is uncountable" },
    { stem: "any juice in the fridge?",      answer: "Is there",  full: "Is there any juice in the fridge?",  hint: "juice is uncountable" },
    { stem: "any eggs in this salad?",       answer: "Are there", full: "Are there any eggs in this salad?",  hint: "eggs are plural" },
    { stem: "any pasta or rice?",            answer: "Is there",  full: "Is there any pasta or rice?",        hint: "pasta and rice are uncountable" },
    { stem: "any sandwiches on the menu?",   answer: "Are there", full: "Are there any sandwiches on the menu?", hint: "sandwiches are plural" },
    { stem: "any cheese in the fridge?",     answer: "Is there",  full: "Is there any cheese in the fridge?", hint: "cheese is uncountable" },
    { stem: "any apples in the bowl?",       answer: "Are there", full: "Are there any apples in the bowl?",  hint: "apples are plural" },
    { stem: "any fish on the menu?",         answer: "Is there",  full: "Is there any fish on the menu?",     hint: "fish is uncountable" },
    { stem: "any milk in the bag?",          answer: "Is there",  full: "Is there any milk in the bag?",      hint: "milk is uncountable" },
    { stem: "any meat or chicken in the soup?", answer: "Is there", full: "Is there any meat or chicken in the soup?", hint: "meat and chicken are uncountable" }
  ];
  var CHOICES = ["Is there", "Are there"];

  var app = U4.mount({ title: "Is there or are there?", eyebrow: "Unit 5 · Questions", backHref: "../", hasAudio: false });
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
      U4.el("p", { class: "sg-kicker", text: "Is there or are there?" }),
      U4.el("p", { class: "sg-help", text: "Choose the right question start." }),
      U4.el("p", { class: "hm-example" }, [
        U4.el("span", { class: "hm-blank-demo", text: "___" }),
        U4.el("span", { class: "hm-stem", text: " any eggs in this salad?" })
      ]),
      U4.el("p", { class: "sg-help", text: "Uncountable things (bread, milk) → Is there.  Plural things (eggs, apples) → Are there." }),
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

    var chips = U4.shuffle(CHOICES).map(function (c) {
      return U4.el("button", {
        class: "sg-chip", type: "button", "data-w": c, text: c,
        onclick: function () { choose(c, this); }
      });
    });

    stage.appendChild(U4.el("section", { class: "sg-card" }, [
      U4.el("p", { class: "sg-count", text: "Question " + (idx + 1) + " of " + order.length }),
      U4.el("p", { class: "hm-q" }, [
        U4.el("span", { class: "hm-blank", id: "hm-blank", "aria-label": "question word" }, ["\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0"]),
        U4.el("span", { class: "hm-stem", text: " " + item.stem })
      ]),
      U4.el("p", { class: "hm-cue", text: item.cue }),
      U4.el("div", { class: "sg-chips", role: "group", "aria-label": "Choose Is there or Are there" }, chips),
      U4.el("p", { class: "sg-feedback", id: "hm-feedback", "aria-live": "polite", text: "\u00a0" })
    ]));
  }

  function choose(choice, btn) {
    if (locked) return;
    var item = order[idx];
    var fb = document.getElementById("hm-feedback");
    var blank = document.getElementById("hm-blank");
    if (choice === item.answer) {
      locked = true;
      if (wrongOnThis === 0) firstTry++;
      U4.SFX.ok();
      btn.classList.add("is-right");
      blank.textContent = item.answer;
      blank.classList.add("is-right");
      document.querySelectorAll(".sg-chip").forEach(function (c) { c.disabled = true; });
      fb.textContent = "Yes! " + item.full;
      fb.className = "sg-feedback is-ok";
      setTimeout(next, 1100);
      return;
    }
    wrongOnThis++;
    mistakes.push({ question: item.full, chosen: choice });
    U4.SFX.wrong();
    btn.classList.add("is-wrong");
    btn.disabled = true;
    fb.textContent = "Not quite. " + item.hint + ", so use " + item.answer + ".";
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
