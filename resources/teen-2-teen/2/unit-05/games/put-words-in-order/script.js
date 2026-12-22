/* Put the words in order · Teen2Teen 2 Unit 5
 * Tap the word tiles in the right order to make each statement.
 * Uses the Unit 5 kit (U4) for the screen, sounds and finish.
 */
(function () {
  "use strict";

  var U4 = window.U4;
  if (!U4) return;
  var GAME = "put-words-in-order";

  // words = the tiles shown. answer = the statement, in the right order.
  var ITEMS = [
    { words: ["need", "We", "milk"],                    answer: "We need milk." },
    { words: ["a glass of water", "want", "I"],         answer: "I want a glass of water." },
    { words: ["like", "doesn't", "She", "meat"],        answer: "She doesn't like meat." },
    { words: ["soda", "like", "They"],                  answer: "They like soda." },
    { words: ["chicken", "wants", "The dog"],           answer: "The dog wants chicken." },
    { words: ["have", "don't", "I", "sandwiches", "any"], answer: "I don't have any sandwiches." },
    { words: ["three", "He", "brothers", "has"],        answer: "He has three brothers." },
    { words: ["don't", "They", "any", "need", "eggs"],  answer: "They don't need any eggs." }
  ];

  var app = U4.mount({ title: "Put the words in order", eyebrow: "Unit 5 · Sentences", backHref: "../", hasAudio: false });
  var stage = app.stage;
  U4.setShortcuts([{ key: "Tap", label: "Build" }]);

  var order = [];
  var idx = 0;
  var firstTry = 0;
  var mistakes = [];
  var placed = [];       // tile indexes placed, in order
  var wrongOnThis = 0;
  var busy = false;

  function clean(s) {
    return String(s).toLowerCase().replace(/[.!?]+$/, "").replace(/’/g, "'").replace(/\s+/g, " ").trim();
  }

  function example() {
    stage.innerHTML = "";
    stage.appendChild(U4.el("section", { class: "pio-card" }, [
      U4.el("p", { class: "pio-kicker", text: "Put the words in order" }),
      U4.el("p", { class: "pio-help", text: "Tap the words in the right order to make a statement." }),
      U4.el("p", { class: "pio-example" }, [
        U4.el("span", { class: "pio-from", text: "need / We / milk" }),
        U4.el("span", { class: "pio-arrow", text: "→" }),
        U4.el("span", { class: "pio-to", text: "We need milk." })
      ]),
      U4.el("button", { class: "u4-btn pio-start", type: "button", text: "Start →", onclick: start })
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
    placed = [];
    wrongOnThis = 0;
    busy = false;
    var item = order[idx];
    U4.setProgress(idx / order.length);

    var tiles = U4.shuffle(item.words.map(function (_w, i) { return i; }));
    var slots = U4.el("div", { class: "pio-slots", id: "pio-slots" });
    var pool = U4.el("div", { class: "pio-pool", id: "pio-pool", role: "group", "aria-label": "Word tiles" });
    var feedback = U4.el("p", { class: "pio-feedback", id: "pio-feedback", "aria-live": "polite", text: "\u00a0" });
    var undo = U4.el("button", { class: "pio-ghost", type: "button", id: "pio-undo", text: "↶ Undo", onclick: undoLast });
    var clear = U4.el("button", { class: "pio-ghost", type: "button", id: "pio-clear", text: "Clear", onclick: clearAll });

    stage.appendChild(U4.el("section", { class: "pio-card" }, [
      U4.el("p", { class: "pio-count", text: "Sentence " + (idx + 1) + " of " + order.length }),
      slots,
      pool,
      U4.el("div", { class: "pio-foot" }, [undo, clear]),
      feedback
    ]));

    function drawTiles() {
      pool.innerHTML = "";
      tiles.forEach(function (t) {
        if (placed.indexOf(t) !== -1) return;
        pool.appendChild(U4.el("button", {
          class: "pio-tile", type: "button", "data-t": t, text: item.words[t],
          onclick: function () { tap(t); }
        }));
      });
    }
    function drawSlots() {
      slots.innerHTML = "";
      placed.forEach(function (t, pos) {
        slots.appendChild(U4.el("button", {
          class: "pio-slot is-filled", type: "button", text: item.words[t],
          onclick: function () { untap(pos); }
        }));
      });
      for (var k = placed.length; k < item.words.length; k++) {
        slots.appendChild(U4.el("span", { class: "pio-slot" }, ["\u00a0"]));
      }
      undo.disabled = busy || placed.length === 0;
      clear.disabled = busy || placed.length === 0;
    }
    function redraw() { drawSlots(); drawTiles(); }
    stage.__redraw = redraw;
    redraw();
  }

  function tap(t) {
    if (busy) return;
    placed.push(t);
    U4.SFX.tap();
    stage.__redraw();
    if (placed.length === order[idx].words.length) check();
  }

  function untap(pos) {
    if (busy) return;
    placed.splice(pos, 1);
    U4.SFX.tap();
    stage.__redraw();
  }

  function undoLast() {
    if (busy || !placed.length) return;
    placed.pop();
    U4.SFX.tap();
    stage.__redraw();
  }

  function clearAll() {
    if (busy || !placed.length) return;
    placed = [];
    U4.SFX.tap();
    stage.__redraw();
  }

  function check() {
    var item = order[idx];
    var said = placed.map(function (t) { return item.words[t]; }).join(" ");
    var fb = document.getElementById("pio-feedback");
    if (clean(said) === clean(item.answer)) {
      busy = true;
      if (wrongOnThis === 0) firstTry++;
      U4.SFX.ok();
      fb.textContent = "Yes! " + item.answer;
      fb.className = "pio-feedback is-ok";
      document.querySelectorAll(".pio-slot").forEach(function (s) { s.classList.add("is-right"); });
      setTimeout(next, 1100);
      return;
    }
    wrongOnThis++;
    mistakes.push({ sentence: item.answer, built: said });
    U4.SFX.wrong();
    fb.textContent = "Not quite. Check the order of the words.";
    fb.className = "pio-feedback is-bad";
    document.querySelectorAll(".pio-slot.is-filled").forEach(function (s) { s.classList.add("is-wrong"); });
    busy = true;
    setTimeout(function () {
      placed = [];
      busy = false;
      stage.__redraw();
      fb.textContent = "\u00a0";
      fb.className = "pio-feedback";
    }, 900);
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
