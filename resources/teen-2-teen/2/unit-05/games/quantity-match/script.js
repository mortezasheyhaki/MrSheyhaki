/* Quantity match · Teen2Teen 2 Unit 5
 * Tap the quantity for each food: _____ of soda → a can.
 * Three chips each time. Uses the Unit 4 kit (U4) for the screen, sounds and finish.
 */
(function () {
  "use strict";

  var U4 = window.U4;
  if (!U4) return;
  var GAME = "quantity-match";

  // every quantity (as chips)
  var QUANTITIES = ["cup", "can", "bottle", "box", "loaf", "kilo"];

  // each food and the quantities that go with it
  var FOODS = [
    { food: "tea",         ok: ["cup"] },
    { food: "coffee",      ok: ["cup"] },
    { food: "milk",        ok: ["cup", "bottle"] },
    { food: "soda",        ok: ["can"] },
    { food: "juice",       ok: ["can", "bottle"] },
    { food: "water",       ok: ["can", "bottle"] },
    { food: "chocolate",   ok: ["box"] },
    { food: "pasta",       ok: ["box"] },
    { food: "rice",        ok: ["box"] },
    { food: "bread",       ok: ["loaf"] },
    { food: "white bread", ok: ["loaf"] },
    { food: "brown bread", ok: ["loaf"] },
    { food: "apples",      ok: ["kilo"] },
    { food: "meat",        ok: ["kilo"] },
    { food: "onions",      ok: ["kilo"] }
  ];

  function chipLabel(q) { return "a " + q; }

  var app = U4.mount({ title: "Quantity match", eyebrow: "Unit 5 · Matching", backHref: "../", hasAudio: false });
  var stage = app.stage;
  U4.setShortcuts([{ key: "Tap", label: "Choose" }]);

  var order = [];           // shuffled foods
  var idx = 0;
  var chips = [];           // three quantities for this food
  var locked = false;
  var firstTry = 0;
  var mistakes = [];

  function buildOrder() {
    order = U4.shuffle(FOODS);
    idx = 0;
    firstTry = 0;
    mistakes = [];
  }

  // three chips: one right quantity and two wrong ones
  function chipsFor(item) {
    var right = U4.shuffle(item.ok)[0];
    var wrong = U4.shuffle(QUANTITIES.filter(function (q) { return item.ok.indexOf(q) === -1; })).slice(0, 2);
    return U4.shuffle([right].concat(wrong));
  }

  function show() {
    stage.innerHTML = "";
    var item = order[idx];
    chips = chipsFor(item);
    locked = false;
    U4.setProgress(idx / order.length);

    var blank = U4.el("span", { class: "qm-blank", id: "qm-blank", "aria-label": "missing quantity" }, ["\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0"]);
    var prompt = U4.el("p", { class: "qm-prompt" }, [blank, U4.el("span", { class: "qm-of" }, [" of " + item.food])]);
    var counter = U4.el("p", { class: "qm-count", text: "Food " + (idx + 1) + " of " + order.length });
    var chipRow = U4.el("div", { class: "qm-chips", role: "group", "aria-label": "Choose a quantity" },
      chips.map(function (q) {
        return U4.el("button", {
          class: "qm-chip", type: "button", "data-q": q, text: chipLabel(q),
          onclick: function () { choose(q, this); }
        });
      })
    );
    var feedback = U4.el("p", { class: "qm-feedback", id: "qm-feedback", "aria-live": "polite", text: "\u00a0" });
    var card = U4.el("section", { class: "qm-card" }, [counter, prompt, chipRow, feedback]);
    stage.appendChild(card);
  }

  function choose(q, btn) {
    if (locked) return;
    var item = order[idx];
    var fb = document.getElementById("qm-feedback");
    var blank = document.getElementById("qm-blank");
    if (item.ok.indexOf(q) !== -1) {
      locked = true;
      if (!mistakes.some(function (m) { return m.food === item.food; })) firstTry++;
      U4.SFX.ok();
      btn.classList.add("is-right");
      blank.textContent = chipLabel(q);
      blank.classList.add("is-right");
      fb.textContent = "Yes! " + chipLabel(q) + " of " + item.food + ".";
      fb.className = "qm-feedback is-ok";
      document.querySelectorAll(".qm-chip").forEach(function (c) { c.disabled = true; });
      setTimeout(next, 900);
    } else {
      U4.SFX.wrong();
      btn.classList.add("is-wrong");
      btn.disabled = true;
      mistakes.push({ food: item.food, chosen: q });
      fb.textContent = "Not quite. Try another quantity.";
      fb.className = "qm-feedback is-bad";
    }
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
      onAgain: function () {
        buildOrder();
        U4.startTimer();
        show();
      },
      backHref: "../"
    });
  }

  buildOrder();
  U4.startTimer();
  show();
})();
