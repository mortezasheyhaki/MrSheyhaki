/* At, in or on? · American English File Starter Unit 10B · vocabulary
 * One phrase at a time: ____ home. Tap at, in or on.
 * Uses LAStars + LAFinish + LASfx when present.
 */
(function () {
  "use strict";

  var GAME_ID = "starter-10b-at-in-on";
  var GAME_NAME = "At, in or on?";
  var BACK = "../";
  var ALL = ["at", "in", "on"];

  // rest = the phrase shown after the blank. ans = at / in / on.
  var ITEMS = [
    { kind: "Place",     rest: "home",         ans: "at", hint: "at home, at work, at school" },
    { kind: "Place",     rest: "work",         ans: "at", hint: "at home, at work, at school" },
    { kind: "Place",     rest: "school",       ans: "at", hint: "at home, at work, at school" },
    { kind: "Place",     rest: "college",      ans: "at", hint: "at college" },
    { kind: "Place",     rest: "bed",          ans: "in", hint: "in bed" },
    { kind: "Room",      rest: "the kitchen",  ans: "in", hint: "in + room: in the kitchen" },
    { kind: "Place",     rest: "my car",       ans: "in", hint: "in + car: in my car" },
    { kind: "Place",     rest: "New York",     ans: "in", hint: "in + city: in New York" },
    { kind: "Place",     rest: "the park",     ans: "in", hint: "in the park" },
    { kind: "Event",     rest: "a meeting",    ans: "in", hint: "in a meeting" },
    { kind: "Place",     rest: "a restaurant", ans: "in", hint: "in a restaurant" },
    { kind: "Place",     rest: "a museum",     ans: "in", hint: "in a museum" },
    { kind: "Place",     rest: "a shopping mall", ans: "in", hint: "in a shopping mall" },
    { kind: "Place",     rest: "a hotel",      ans: "in", hint: "in a hotel" },
    { kind: "Transport", rest: "a bus",        ans: "on", hint: "on + transport: on a bus" },
    { kind: "Transport", rest: "a train",      ans: "on", hint: "on a train" },
    { kind: "Transport", rest: "a plane",      ans: "on", hint: "on a plane" },
    { kind: "Transport", rest: "a boat",       ans: "on", hint: "on a boat" },
    { kind: "Place",     rest: "the street",   ans: "on", hint: "on the street" },
    { kind: "Place",     rest: "bus stop",     ans: "at", hint: "at the bus stop" }
  ];
  var TOTAL = ITEMS.length;

  var app = document.getElementById("game-app");
  if (!app) return;

  var phase = "start";
  var deck = [];
  var index = 0;
  var locked = false;
  var firstTry = 0;
  var wrongPick = null;
  var animating = false;
  var playRecorded = false;
  var timers = [];
  var lastFeedback = null;

  function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function sfx(name) {
    try { if (window.LASfx && typeof LASfx[name] === "function") LASfx[name](); } catch (e) {}
  }
  function reduceMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  // a new order every time; the three chips are always at, in and on, in a shuffled order
  function makeDeck() {
    return shuffle(ITEMS).map(function (item) {
      return Object.assign({}, item, { options: shuffle(ALL) });
    });
  }

  function startGame() {
    clearTimers();
    animating = false;
    if (window.LAFinish) LAFinish.startTimer();
    deck = makeDeck();
    index = 0;
    firstTry = 0;
    playRecorded = false;
    phase = "play";
    beginItem(false);
  }

  function beginItem(animate) {
    locked = false;
    wrongPick = null;
    lastFeedback = null;
    render(animate);
  }

  function pick(k) {
    if (locked || animating) return;
    var it = deck[index];
    var choice = it.options[k];
    sfx("click");
    if (choice === it.ans) {
      locked = true;
      if (wrongPick === null) firstTry++;
      sfx("correct");
      lastFeedback = { ok: true, text: "Correct! " + it.ans + " " + it.rest };
      render(false);
      later(advance, 1100);
      return;
    }
    wrongPick = choice;
    sfx("wrong");
    lastFeedback = { ok: false, text: "Not quite. Remember: " + it.hint + "." };
    render(false);
  }

  function advance() {
    if (!locked || animating) return;
    if (index >= TOTAL - 1) { finish(); return; }
    animating = true;
    index++;
    var stage = app.querySelector(".tia-stage");
    if (stage && !reduceMotion()) {
      stage.classList.add("is-leaving");
      later(function () { animating = false; beginItem(true); }, 260);
    } else {
      animating = false;
      beginItem(false);
    }
  }

  function stars() {
    if (firstTry === TOTAL) return 3;
    if (firstTry >= 16) return 2;
    if (firstTry >= 10) return 1;
    return 0;
  }

  function saveProgress(s) {
    if (!window.LAStars) return;
    if (!playRecorded) { LAStars.recordPlay(GAME_ID); playRecorded = true; }
    LAStars.save(GAME_ID, s);
  }

  function finish() {
    var s = stars();
    phase = "done";
    sfx("win");
    if (window.LAFinish) {
      var timeMs = LAFinish.stopTimer ? LAFinish.stopTimer() : 0;
      LAFinish.show({
        gameId: GAME_ID,
        score: firstTry,
        total: TOTAL,
        stars: s,
        accuracy: Math.round((firstTry / TOTAL) * 100),
        timeMs: timeMs,
        onAgain: startGame,
        onModes: function () { phase = "start"; render(false); },
        backHref: BACK
      });
      return;
    }
    saveProgress(s);
    render(false);
  }

  function topBar(counter) {
    return (
      '<header class="tia-top">' +
      '<a class="tia-back" href="' + BACK + '" aria-label="Back to games">←</a>' +
      '<div class="tia-title"><span>Unit 10B · Vocabulary</span><strong>' + esc(GAME_NAME) + "</strong></div>" +
      '<span class="tia-count">' + esc(counter || "") + "</span>" +
      "</header>"
    );
  }

  function renderStart() {
    app.innerHTML =
      topBar("") +
      '<section class="tia-intro">' +
      '<div class="tia-hero" aria-hidden="true">📍</div>' +
      "<h1>" + esc(GAME_NAME) + "</h1>" +
      '<p class="tia-lede">Choose <strong>at</strong>, <strong>in</strong> or <strong>on</strong> for each phrase, such as ____ home.</p>' +
      '<button type="button" class="tia-btn primary" id="tia-start">Start →</button>' +
      '' +
      "</section>";
    document.getElementById("tia-start").onclick = startGame;
  }

  function chipsHtml(it) {
    return it.options.map(function (w, k) {
      var cls = "tia-chip";
      if (locked && w === it.ans) cls += " is-right";
      if (!locked && wrongPick === w) cls += " is-wrong";
      if (locked && w !== it.ans) cls += " is-idle";
      return '<button type="button" class="' + cls + '" data-k="' + k + '"' + (locked ? " disabled" : "") + ">" + esc(w) + "</button>";
    }).join("");
  }

  function render(animate) {
    if (phase === "start") return renderStart();
    if (phase === "done") return;
    var it = deck[index];
    var pct = Math.round(((index + (locked ? 1 : 0)) / TOTAL) * 100);
    app.innerHTML =
      topBar((index + 1) + " / " + TOTAL) +
      '<div class="tia-progress" aria-hidden="true"><span style="width:' + pct + '%"></span></div>' +
      '<main class="tia-body">' +
      '<section class="tia-stage' + (animate ? " is-entering" : "") + '" aria-label="Phrase ' + (index + 1) + ' of ' + TOTAL + '">' +
      '<p class="tia-kind tia-kind-' + it.kind.toLowerCase() + '">' + esc(it.kind) + "</p>" +
      '<p class="tia-sentence"><span class="tia-blank' + (locked ? " is-filled" : "") + '">' + (locked ? esc(it.ans) : "") + "</span> " + esc(it.rest) + "</p>" +
      "</section>" +
      '<div class="tia-chips tia-chips-3" role="group" aria-label="Choose at, in or on">' + chipsHtml(it) + "</div>" +
      '<p class="tia-feedback' + (lastFeedback ? (lastFeedback.ok ? " is-ok" : " is-bad") : "") + '" aria-live="polite">' + (lastFeedback ? esc(lastFeedback.text) : "&nbsp;") + "</p>" +
      "</main>";
    bind();
  }

  function bind() {
    app.querySelectorAll(".tia-chip").forEach(function (b) {
      b.onclick = function () { pick(+b.getAttribute("data-k")); };
    });
    var st = app.querySelector(".tia-stage.is-entering");
    if (st) later(function () { st.classList.remove("is-entering"); }, 520);
  }

  document.addEventListener("keydown", function (e) {
    if (phase !== "play") return;
    if (e.key === "1" || e.key === "2" || e.key === "3") pick(+e.key - 1);
  });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { render(false); });
  else render(false);
})();
