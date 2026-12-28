/* Third person spelling · Teen2Teen 2 Unit 6
 * He / She / It: add -s, -es or -ies to the verb. One verb at a time.
 * Tap the ending. The verbs are shuffled every time a player plays.
 * Uses the Unit 5 kit (U4) for the screen, sounds and finish.
 */
(function () {
  "use strict";

  var U4 = window.U4;
  if (!U4) return;
  var GAME = "third-person-spelling";
  var ENDINGS = ["-s", "-es", "-ies"];

  // base = the verb (first word). rest = the words after it. ans = the ending to add.
  var ITEMS = [
    { base: "get",    rest: "up",              ans: "-s",  full: "gets",    hint: "Most verbs just add -s." },
    { base: "brush",  rest: "my teeth",        ans: "-es", full: "brushes", hint: "Verbs ending in -sh add -es." },
    { base: "get",    rest: "dressed",         ans: "-s",  full: "gets",    hint: "Most verbs just add -s." },
    { base: "comb",   rest: "my hair",         ans: "-s",  full: "combs",   hint: "Most verbs just add -s." },
    { base: "go",     rest: "to school",       ans: "-es", full: "goes",    hint: "Verbs ending in -o add -es." },
    { base: "hang",   rest: "out with my friends", ans: "-s", full: "hangs", hint: "Most verbs just add -s." },
    { base: "come",   rest: "home",            ans: "-s",  full: "comes",   hint: "Most verbs just add -s." },
    { base: "relax",  rest: "",                ans: "-es", full: "relaxes", hint: "Verbs ending in -x add -es." },
    { base: "exercise", rest: "",              ans: "-s",  full: "exercises", hint: "Most verbs just add -s." },
    { base: "get",    rest: "undressed",       ans: "-s",  full: "gets",    hint: "Most verbs just add -s." },
    { base: "take",   rest: "a shower",        ans: "-s",  full: "takes",   hint: "Most verbs just add -s." },
    { base: "go",     rest: "to bed",          ans: "-es", full: "goes",    hint: "Verbs ending in -o add -es." }
  ];
  var TOTAL = ITEMS.length;

  var app = U4.mount({ title: "Third person spelling", eyebrow: "Unit 6 · Grammar", backHref: "../", hasAudio: false });
  var stage = app.stage;
  U4.setShortcuts([{ key: "Tap", label: "Choose" }]);

  var order = [];
  var idx = 0;
  var firstTry = 0;
  var mistakes = [];
  var locked = false;
  var wrongOnThis = 0;
  var timers = [];

  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }

  function intro() {
    stage.innerHTML = "";
    stage.appendChild(U4.el("section", { class: "sg-card" }, [
      U4.el("p", { class: "sg-kicker", text: "He / She / It" }),
      U4.el("p", { class: "sg-help", text: "Add the ending to the verb. Rules:" }),
      U4.el("ul", { class: "tp-rules" }, [
        U4.el("li", { text: "Most verbs: add -s  (come → comes)" }),
        U4.el("li", { text: "Verbs ending in -ch, -o, -s, -sh, -x: add -es  (go → goes, brush → brushes)" }),
        U4.el("li", { text: "Consonant + y: change y to i, add -es  (study → studies)" }),
        U4.el("li", { text: "Irregular: have → has" })
      ]),
      U4.el("button", { class: "u4-btn sg-start", type: "button", text: "Start →", onclick: start })
    ]));
  }

  function start() {
    clearTimers();
    order = U4.shuffle(ITEMS);
    idx = 0; firstTry = 0; mistakes = [];
    U4.startTimer();
    show();
  }

  function show() {
    locked = false;
    wrongOnThis = 0;
    var it = order[idx];
    U4.setProgress(idx / TOTAL);
    var chips = U4.shuffle(ENDINGS.slice());
    stage.innerHTML = "";
    stage.appendChild(U4.el("section", { class: "sg-card" }, [
      U4.el("p", { class: "sg-count", text: "Verb " + (idx + 1) + " of " + TOTAL }),
      U4.el("p", { class: "sg-help", text: "She / He / It …  Add the ending." }),
      U4.el("p", { class: "hm-q", id: "ts-q" }, [
        U4.el("span", { class: "tp-base", text: it.base }),
        U4.el("span", { class: "hm-blank", id: "ts-b", text: "______" }),
        (it.rest ? " " + it.rest : "") + "."
      ]),
      U4.el("div", { class: "sg-chips", id: "ts-chips" }, chips.map(function (c) {
        return U4.el("button", { class: "sg-chip", type: "button", "data-e": c, text: c, onclick: function () { choose(c); } });
      })),
      U4.el("p", { class: "sg-feedback", id: "ts-msg", "aria-live": "polite", text: "\u00a0" })
    ]));
  }

  function choose(c) {
    if (locked) return;
    var it = order[idx];
    var msg = document.getElementById("ts-msg");
    var blank = document.getElementById("ts-b");
    var btn = stage.querySelector('.sg-chip[data-e="' + c + '"]');
    if (c === it.ans) {
      locked = true;
      if (wrongOnThis === 0) firstTry++;
      if (btn) btn.classList.add("is-right");
      stage.querySelectorAll(".sg-chip").forEach(function (b) { b.disabled = true; });
      blank.textContent = it.full.slice(it.base.length);
      blank.className = "hm-blank is-right";
      msg.textContent = "Yes! " + it.full + (it.rest ? " " + it.rest : "") + ".";
      msg.className = "sg-feedback is-ok";
      U4.SFX.ok();
      later(next, 1300);
      return;
    }
    wrongOnThis++;
    mistakes.push({ verb: it.base, typed: c, answer: it.ans });
    if (btn) { btn.classList.add("is-wrong"); btn.disabled = true; }
    msg.textContent = wrongOnThis >= 2 ? "Hint: " + it.hint + " Answer: " + it.full : "Not quite. " + it.hint;
    msg.className = "sg-feedback is-bad";
    U4.SFX.wrong();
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

  intro();
})();
