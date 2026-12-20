/* Wasn't or weren’t? · American English File Starter Unit 10B · positive past
 * The verb is removed. Tap was or were to finish each sentence.
 * Uses LAStars + LAFinish + LASfx when present.
 */
(function () {
  "use strict";

  var GAME_ID = "starter-10b-wasnt-werent-negative";
  var GAME_NAME = "Wasn't or weren’t?";
  var BACK = "../";
  var ALL = ["wasn’t", "weren’t"];

  // pre = the subject, rest = the rest of the sentence. ans = wasn’t / weren’t.
  var ITEMS = [
    { pre: "I",           rest: "at school yesterday at 7:00 p.m.",       ans: "wasn’t",  hint: "I → wasn’t" },
    { pre: "He",          rest: "in bed at 7:00 p.m.",                    ans: "wasn’t",  hint: "he → wasn’t" },
    { pre: "My sister",   rest: "at a museum last night.",                ans: "wasn’t",  hint: "one person (my sister) → wasn’t" },
    { pre: "The children", rest: "in my car at 7:00 p.m.",                ans: "weren’t", hint: "more than one (the children) → weren’t" },
    { pre: "We",          rest: "on a boat yesterday evening.",           ans: "weren’t", hint: "we → weren’t" },
    { pre: "You",         rest: "in a shopping mall at 7:00 p.m.",        ans: "weren’t", hint: "you → weren’t" },
    { pre: "The manager", rest: "in a hotel yesterday.",                  ans: "wasn’t",  hint: "one person (the manager) → wasn’t" },
    { pre: "They",        rest: "on a train last night.",                 ans: "weren’t", hint: "they → weren’t" },
    { pre: "My friend",   rest: "at a restaurant at 7:00 p.m.",           ans: "wasn’t",  hint: "one person (my friend) → wasn’t" },
    { pre: "The dog",     rest: "in the park yesterday evening.",         ans: "wasn’t",  hint: "one animal (the dog) → wasn’t" },
    { pre: "There", rest: "a TV in the room.", ans: "wasn’t", hint: "there + one thing (a TV) → wasn’t" },
    { pre: "There", rest: "any towels in the bathroom.", ans: "weren’t", hint: "there + more than one (towels) → weren’t" },
    { pre: "There", rest: "a bus to the airport.", ans: "wasn’t", hint: "there + one thing (a bus) → wasn’t" }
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

  // a new order every time; the two chips are was and were, in a shuffled order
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
      lastFeedback = { ok: true, text: "Correct! " + it.pre + " " + it.ans + " " + it.rest };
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
    if (firstTry >= 8) return 2;
    if (firstTry >= 5) return 1;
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
      '<div class="tia-title"><span>Unit 10B · Past simple</span><strong>' + esc(GAME_NAME) + "</strong></div>" +
      '<span class="tia-count">' + esc(counter || "") + "</span>" +
      "</header>"
    );
  }

  function renderStart() {
    app.innerHTML =
      topBar("") +
      '<section class="tia-intro">' +
      '<div class="tia-hero" aria-hidden="true">🕰️</div>' +
      "<h1>" + esc(GAME_NAME) + "</h1>" +
      '<p class="tia-lede">Choose <strong>wasn’t</strong> or <strong>weren’t</strong> to finish each negative sentence about yesterday.</p>' +
      '<button type="button" class="tia-btn primary" id="tia-start">Start →</button>' +
      '<p class="tia-tip"><strong>wasn’t</strong> for I, he, she, it and one person or thing · <strong>weren’t</strong> for you, we, they and more than one.</p>' +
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
      '<section class="tia-stage' + (animate ? " is-entering" : "") + '" aria-label="Sentence ' + (index + 1) + ' of ' + TOTAL + '">' +
      '<p class="tia-kind tia-kind-negative">Negative</p>' +
      '<p class="tia-sentence">' + esc(it.pre) + ' <span class="tia-blank' + (locked ? " is-filled" : "") + '">' + (locked ? esc(it.ans) : "") + "</span> " + esc(it.rest) + "</p>" +
      "</section>" +
      '<div class="tia-chips" role="group" aria-label="Choose wasn’t or weren’t">' + chipsHtml(it) + "</div>" +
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
    if (e.key === "1" || e.key === "2") pick(+e.key - 1);
  });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { render(false); });
  else render(false);
})();
