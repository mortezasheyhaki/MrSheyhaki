/* How much or how many? · Teen2Teen 2 Unit 5
 * One question at a time. The question word is missing: choose How much or How many.
 * Uses the Unit 5 kit (U4) for the screen, sounds and finish.
 */
(function () {
  "use strict";

  var U4 = window.U4;
  if (!U4) return;
  var GAME = "how-much-many";

  // stem = the question without "How much / How many". cue = the answer shown.
  // answer = "How much" (uncountable) or "How many" (countable, plural).
  var ITEMS = [
    { stem: "coffee is there in the cup?",   answer: "How much", cue: "There is a little coffee in the cup.",   full: "How much coffee is there in the cup?" },
    { stem: "juice is there in the bottle?", answer: "How much", cue: "There is one bottle of juice on the table.", full: "How much juice is there in the bottle?" },
    { stem: "milk is there in the fridge?",  answer: "How much", cue: "There are two cartons of milk in the fridge.", full: "How much milk is there in the fridge?" },
    { stem: "cans of soda are there?",       answer: "How many", cue: "There are three cans of soda in the bag.", full: "How many cans of soda are there?" },
    { stem: "tea is there in the cup?",      answer: "How much", cue: "There is one cup of hot tea.",          full: "How much tea is there in the cup?" },
    { stem: "water is there in the glass?",  answer: "How much", cue: "There are two glasses of cold water.",  full: "How much water is there in the glass?" },
    { stem: "bread is there?",               answer: "How much", cue: "There are two loaves of bread.",        full: "How much bread is there?" },
    { stem: "cheese is there?",              answer: "How much", cue: "There is a big piece of cheese.",       full: "How much cheese is there?" },
    { stem: "chicken is there?",             answer: "How much", cue: "There is one kilo of chicken.",         full: "How much chicken is there?" },
    { stem: "fish is there?",                answer: "How much", cue: "There are two big fish on the plate.",  full: "How much fish is there?" },
    { stem: "meat is there in the fridge?",  answer: "How much", cue: "There is a kilo of meat in the fridge.", full: "How much meat is there in the fridge?" },
    { stem: "pasta is there?",               answer: "How much", cue: "There is one box of pasta.",            full: "How much pasta is there?" },
    { stem: "rice is there?",                answer: "How much", cue: "There is one bag of rice.",             full: "How much rice is there?" },
    { stem: "sandwiches are there?",         answer: "How many", cue: "There are two sandwiches on the plate.", full: "How many sandwiches are there?" },
    { stem: "apples are there?",             answer: "How many", cue: "There are four apples in the bowl.",    full: "How many apples are there?" },
    { stem: "cheese is there in the fridge?", answer: "How much", cue: "There is a big piece of cheese in the fridge.", full: "How much cheese is there in the fridge?" },
    { stem: "movie theaters are there in your town?", answer: "How many", cue: "There are three movie theaters in my town.", full: "How many movie theaters are there in your town?" },
    { stem: "sandwiches are there in the bag?", answer: "How many", cue: "There are two sandwiches in the bag.", full: "How many sandwiches are there in the bag?" },
    { stem: "milk is there?", answer: "How much", cue: "There is one carton of milk.", full: "How much milk is there?" },
    { stem: "chairs are there in the kitchen?", answer: "How many", cue: "There are four chairs in the kitchen.", full: "How many chairs are there in the kitchen?" },
    { stem: "coffee should we buy?", answer: "How much", cue: "We should buy two bags of coffee.", full: "How much coffee should we buy?" },
    { stem: "pasta is there in the cupboard?", answer: "How much", cue: "There are two boxes of pasta in the cupboard.", full: "How much pasta is there in the cupboard?" },
    { stem: "students are in your class?", answer: "How many", cue: "There are twenty students in my class.", full: "How many students are in your class?" }
  ];
  var CHOICES = ["How much", "How many"];

  var app = U4.mount({ title: "How much or how many?", eyebrow: "Unit 5 · Questions", backHref: "../", hasAudio: false });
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
      U4.el("p", { class: "sg-kicker", text: "How much or how many?" }),
      U4.el("p", { class: "sg-help", text: "Look at the answer. Choose the question word." }),
      U4.el("p", { class: "hm-example" }, [
        U4.el("span", { class: "hm-blank-demo", text: "How ___" }),
        U4.el("span", { class: "sg-sep", text: "→" }),
        U4.el("span", { class: "sg-single", text: "There is a little coffee." })
      ]),
      U4.el("p", { class: "sg-help", text: "Uncountable things (coffee, milk) → How much.  Plural things (apples, cans) → How many." }),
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
      U4.el("div", { class: "sg-chips", role: "group", "aria-label": "Choose How much or How many" }, chips),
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
    fb.textContent = item.answer === "How much"
      ? "Not quite. Use How much with uncountable things."
      : "Not quite. Use How many with plural things.";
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
