/* Always, Usually, Never · Teen2Teen 2 Unit 6
 * One sentence at a time. Two blanks: the adverb of frequency, then the verb.
 * Tap the two word tiles in the right order (adverb first).
 * Sentences and tile positions are shuffled every time a player plays.
 * Uses the Unit 5 kit (U4) for the screen, sounds and finish.
 */
(function () {
  "use strict";

  var U4 = window.U4;
  if (!U4) return;
  var GAME = "frequency-order";

  // pre / post = words around the blanks. adv = adverb of frequency. verb = the verb in the right form.
  var ITEMS = [
    { pre: "I", adv: "always", verb: "get up", post: "at 7:00 in the morning." },
    { pre: "She", adv: "usually", verb: "brushes", post: "her teeth after breakfast." },
    { pre: "My brother", adv: "often", verb: "gets dressed", post: "in his bedroom." },
    { pre: "He", adv: "sometimes", verb: "brushes", post: "his hair before school." },
    { pre: "They", adv: "always", verb: "go", post: "to school by bus." },
    { pre: "Tom and his friends", adv: "often", verb: "hang out", post: "after school." },
    { pre: "We", adv: "usually", verb: "come", post: "home at 6:00." },
    { pre: "My mother", adv: "sometimes", verb: "relaxes", post: "on the sofa." },
    { pre: "You", adv: "often", verb: "exercise", post: "in the gym." },
    { pre: "He", adv: "never", verb: "gets undressed", post: "in the living room." },
    { pre: "Emma", adv: "usually", verb: "takes", post: "a shower in the morning." },
    { pre: "They", adv: "sometimes", verb: "take", post: "a bath in the evening." },
    { pre: "I", adv: "always", verb: "go", post: "to bed at 10:30." },
    { pre: "We", adv: "often", verb: "relax", post: "after dinner." },
    { pre: "My father", adv: "never", verb: "gets up", post: "late." }
  ];
  var TOTAL = ITEMS.length;

  var app = U4.mount({ title: "Always, usually, never", eyebrow: "Unit 6 · Grammar", backHref: "../", hasAudio: false });
  var stage = app.stage;
  U4.setShortcuts([{ key: "Tap", label: "Choose" }]);

  var order = [];        // shuffled sentences for this play
  var idx = 0;
  var firstTry = 0;
  var mistakes = [];
  var locked = false;
  var wrongOnThis = 0;
  var tiles = [];        // [{word, isAdv}] shown in a random order for this sentence
  var placed = [];       // tiles placed into the blanks, in order (max 2)
  var timers = [];

  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }

  function example() {
    stage.innerHTML = "";
    stage.appendChild(U4.el("section", { class: "sg-card" }, [
      U4.el("p", { class: "sg-kicker", text: "Always, usually, never" }),
      U4.el("p", { class: "sg-help", text: "Put the adverb of frequency first, then the verb." }),
      U4.el("p", { class: "hm-example" }, [
        U4.el("span", { class: "hm-blank-demo", text: "He" }),
        U4.el("span", { class: "hm-blank-demo", text: "_____" }),
        U4.el("span", { class: "hm-blank-demo", text: "______" }),
        U4.el("span", { class: "hm-stem", text: "hair before school." })
      ]),
      U4.el("p", { class: "sg-help", text: "Example: He sometimes brushes his hair before school. Tap sometimes, then brushes." }),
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
    clearTimers();
    locked = false;
    wrongOnThis = 0;
    placed = [];
    var it = order[idx];
    U4.setProgress(idx / TOTAL);
    // the two tiles, in a random position each time
    tiles = U4.shuffle([{ word: it.adv, isAdv: true }, { word: it.verb, isAdv: false }]);
    stage.innerHTML = "";
    var q = U4.el("p", { class: "hm-q", id: "fo-q" }, []);
    stage.appendChild(U4.el("section", { class: "sg-card" }, [
      U4.el("p", { class: "sg-count", text: "Sentence " + (idx + 1) + " of " + TOTAL }),
      U4.el("p", { class: "sg-help", text: "Tap the adverb first, then the verb." }),
      U4.el("p", { class: "hm-q", id: "fo-q" }, [
        it.pre + " ",
        U4.el("span", { class: "hm-blank", id: "fo-b0", text: "______" }),
        " ",
        U4.el("span", { class: "hm-blank", id: "fo-b1", text: "______" }),
        " " + it.post
      ]),
      U4.el("div", { class: "sg-chips", id: "fo-tiles" }, tiles.map(function (t, i) {
        return U4.el("button", { class: "sg-chip", type: "button", "data-i": String(i), text: t.word, onclick: function () { tap(i); } });
      })),
      U4.el("p", { class: "sg-feedback", id: "fo-msg", "aria-live": "polite", text: "\u00a0" })
    ]));
  }

  function setBlank(pos, text, state) {
    var b = document.getElementById("fo-b" + pos);
    if (!b) return;
    b.textContent = text;
    b.className = "hm-blank" + (state ? " " + state : "");
  }

  function tap(i) {
    if (locked) return;
    var btn = stage.querySelector('.sg-chip[data-i="' + i + '"]');
    if (!btn || btn.disabled) return;
    btn.disabled = true;
    btn.classList.add("is-picked");
    placed.push({ i: i, tile: tiles[i] });
    U4.SFX.tap();
    setBlank(placed.length - 1, tiles[i].word, "is-filled");
    if (placed.length === 2) check();
  }

  function check() {
    locked = true;
    var first = placed[0].tile;
    var fb = document.getElementById("fo-msg");
    if (first.isAdv) {
      if (wrongOnThis === 0) firstTry++;
      setBlank(0, placed[0].tile.word, "is-right");
      setBlank(1, placed[1].tile.word, "is-right");
      stage.querySelectorAll(".sg-chip").forEach(function (b) { b.classList.add("is-right"); });
      fb.textContent = "Yes! " + order[idx].pre + " " + order[idx].adv + " " + order[idx].verb + " " + order[idx].post;
      fb.className = "sg-feedback is-ok";
      U4.SFX.ok();
      later(next, 1400);
      return;
    }
    // the verb was put first: wrong order. Show it, then reset the blanks.
    wrongOnThis++;
    mistakes.push({ sentence: order[idx].pre + " " + order[idx].adv + " " + order[idx].verb + " " + order[idx].post, typed: placed[0].tile.word + " " + placed[1].tile.word });
    setBlank(0, placed[0].tile.word, "is-wrong");
    setBlank(1, placed[1].tile.word, "is-wrong");
    fb.textContent = "Not quite. The adverb of frequency comes before the verb.";
    fb.className = "sg-feedback is-bad";
    U4.SFX.wrong();
    later(function () {
      placed = [];
      locked = false;
      setBlank(0, "______", "");
      setBlank(1, "______", "");
      stage.querySelectorAll(".sg-chip").forEach(function (b) { b.disabled = false; b.classList.remove("is-picked"); });
      fb.textContent = "\u00a0";
      fb.className = "sg-feedback";
    }, 1200);
  }

  function next() {
    idx++;
    if (idx >= TOTAL) return finish();
    show();
  }

  function finish() {
    U4.setProgress(1);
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
