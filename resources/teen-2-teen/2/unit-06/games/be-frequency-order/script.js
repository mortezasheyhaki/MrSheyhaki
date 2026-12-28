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
  var GAME = "be-frequency-order";

  // pre / post = words around the blanks. adv = adverb of frequency. verb = the verb in the right form.
  var ITEMS = [
    { pre: "I", be: "am", adv: "always", post: "on time for school." },
    { pre: "She", be: "is", adv: "usually", post: "happy in the morning." },
    { pre: "He", be: "is", adv: "often", post: "tired after school." },
    { pre: "We", be: "are", adv: "sometimes", post: "busy on weekends." },
    { pre: "They", be: "are", adv: "never", post: "late for class." },
    { pre: "My brother", be: "is", adv: "always", post: "hungry after school." },
    { pre: "My parents", be: "are", adv: "usually", post: "at home in the evening." },
    { pre: "I", be: "am", adv: "often", post: "sleepy in English class." },
    { pre: "Sara", be: "is", adv: "sometimes", post: "nervous before exams." },
    { pre: "You", be: "are", adv: "always", post: "friendly to your classmates." },
    { pre: "My friends", be: "are", adv: "usually", post: "excited about weekends." },
    { pre: "He", be: "is", adv: "never", post: "bored at home." },
    { pre: "We", be: "are", adv: "often", post: "ready for school at 7:30." },
    { pre: "My teacher", be: "is", adv: "always", post: "kind to students." },
    { pre: "The children", be: "are", adv: "sometimes", post: "noisy in the classroom." },
  ];
  var TOTAL = ITEMS.length;

  var app = U4.mount({ title: "Always, usually, never (be)", eyebrow: "Unit 6 · Grammar", backHref: "../", hasAudio: false });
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
      U4.el("p", { class: "sg-help", text: "Put the be-verb first, then the adverb of frequency." }),
      U4.el("p", { class: "hm-example" }, [
        U4.el("span", { class: "hm-blank-demo", text: "She" }),
        U4.el("span", { class: "hm-blank-demo", text: "_____" }),
        U4.el("span", { class: "hm-blank-demo", text: "______" }),
        U4.el("span", { class: "hm-stem", text: "happy in the morning." })
      ]),
      U4.el("p", { class: "sg-help", text: "Example: She is usually happy in the morning. Tap is, then usually." }),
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
    tiles = U4.shuffle([{ word: it.be, isBe: true }, { word: it.adv, isBe: false }]);
    stage.innerHTML = "";
    var q = U4.el("p", { class: "hm-q", id: "fo-q" }, []);
    stage.appendChild(U4.el("section", { class: "sg-card" }, [
      U4.el("p", { class: "sg-count", text: "Sentence " + (idx + 1) + " of " + TOTAL }),
      U4.el("p", { class: "sg-help", text: "Tap the be-verb first, then the adverb." }),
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
    if (first.isBe) {
      if (wrongOnThis === 0) firstTry++;
      setBlank(0, placed[0].tile.word, "is-right");
      setBlank(1, placed[1].tile.word, "is-right");
      stage.querySelectorAll(".sg-chip").forEach(function (b) { b.classList.add("is-right"); });
      fb.textContent = "Yes! " + order[idx].pre + " " + order[idx].be + " " + order[idx].adv + " " + order[idx].post;
      fb.className = "sg-feedback is-ok";
      U4.SFX.ok();
      later(next, 1400);
      return;
    }
    // the verb was put first: wrong order. Show it, then reset the blanks.
    wrongOnThis++;
    mistakes.push({ sentence: order[idx].pre + " " + order[idx].be + " " + order[idx].adv + " " + order[idx].post, typed: placed[0].tile.word + " " + placed[1].tile.word });
    setBlank(0, placed[0].tile.word, "is-wrong");
    setBlank(1, placed[1].tile.word, "is-wrong");
    fb.textContent = "Not quite. After am / is / are comes the adverb of frequency.";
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
