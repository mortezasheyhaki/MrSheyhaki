/* Negative forms · American English File Starter Unit 10A
 * One sentence at a time. Tap "is" or "are" for the blank.
 * Uses LAStars + LAFinish + LASfx when present.
 */
(function () {
  "use strict";

  var GAME_ID = "starter-10a-questions";
  var GAME_NAME = "Questions";
  var BACK = "../";

  // the blank comes at the start of the question. reply = the short answer shown.
  var SENTENCES = [
    { rest: "a bed in the room?",          ans: "Is there",  reply: "Yes, there is.",     hint: "One thing (a) → Is there" },
    { rest: "a table in the room?",        ans: "Is there",  reply: "Yes, there is.",     hint: "One thing (a) → Is there" },
    { rest: "a lamp on the table?",        ans: "Is there",  reply: "No, there isn't.",   hint: "One thing (a) → Is there" },
    { rest: "a remote control?",           ans: "Is there",  reply: "Yes, there is.",     hint: "One thing (a) → Is there" },
    { rest: "a bathroom?",                 ans: "Is there",  reply: "Yes, there is.",     hint: "One thing (a) → Is there" },
    { rest: "a bathtub?",                  ans: "Is there",  reply: "No, there isn't.",   hint: "One thing (a) → Is there" },
    { rest: "any towels?",                 ans: "Are there", reply: "Yes, there are.",    hint: "Plural with any → Are there" },
    { rest: "a shower?",                   ans: "Is there",  reply: "Yes, there is.",     hint: "One thing (a) → Is there" },
    { rest: "any restrooms?",              ans: "Are there", reply: "No, there aren’t.",  hint: "Plural with any → Are there" },
    { rest: "a swimming pool?",            ans: "Is there",  reply: "Yes, there is.",     hint: "One thing (a) → Is there" }
  ];
  var CHOICES = ["Is there", "Are there"];
  var TOTAL = SENTENCES.length;
  var deck = SENTENCES.slice();   // this game's order (shuffled at every start)

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  var app = document.getElementById("game-app");
  if (!app) return;

  var phase = "start";
  var index = 0;          // current sentence
  var locked = false;     // the current sentence is answered
  var firstTry = 0;       // sentences answered right on the first try
  var mistakes = 0;
  var wrongPick = null;   // chip tapped wrong on this sentence
  var animating = false;
  var playRecorded = false;
  var timers = [];
  var lastFeedback = null;

  function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function sfx(name) {
    try { if (window.LASfx && typeof LASfx[name] === "function") LASfx[name](); } catch (e) {}
  }
  function sentenceText(s, filled) {
    return (filled ? s.ans : "___") + " " + s.rest;
  }

  /* ---------- flow ---------- */

  function startGame() {
    clearTimers();
    animating = false;
    if (window.LAFinish) LAFinish.startTimer();
    deck = shuffle(SENTENCES);   // a new order every time a player plays
    index = 0;
    firstTry = 0;
    mistakes = 0;
    playRecorded = false;
    phase = "play";
    beginSentence(false);
  }

  function beginSentence(animate) {
    locked = false;
    wrongPick = null;
    lastFeedback = null;
    render(animate);
  }

  function pick(choice) {
    if (locked || animating) return;
    var s = deck[index];
    sfx("click");
    if (choice === s.ans) {
      locked = true;
      if (wrongPick === null) firstTry++;
      sfx("correct");
      lastFeedback = { ok: true, text: "Correct! " + sentenceText(s, true) };
      render(false);
      later(advance, 1100);
      return;
    }
    mistakes++;
    wrongPick = choice;
    sfx("wrong");
    lastFeedback = { ok: false, text: "Not quite. " + s.hint + "." };
    render(false);
  }

  // called automatically after a correct answer
  function advance() {
    if (!locked || animating) return;
    if (index >= TOTAL - 1) { finish(); return; }
    animating = true;
    index++;
    var stage = app.querySelector(".tia-stage");
    if (stage && !reduceMotion()) {
      stage.classList.add("is-leaving");
      later(function () { animating = false; beginSentence(true); }, 260);
    } else {
      animating = false;
      beginSentence(false);
    }
  }

  function reduceMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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
    saveProgress(s);   // fallback when the shared finish screen is not on the page
    render(false);
  }

  /* ---------- views ---------- */

  function topBar(counter) {
    return (
      '<header class="tia-top">' +
      '<a class="tia-back" href="' + BACK + '" aria-label="Back to games">←</a>' +
      '<div class="tia-title"><span>Unit 10A · Grammar</span><strong>' + esc(GAME_NAME) + "</strong></div>" +
      '<span class="tia-count">' + esc(counter || "") + "</span>" +
      "</header>"
    );
  }

  function renderStart() {
    app.innerHTML =
      topBar("") +
      '<section class="tia-intro">' +
      '<div class="tia-hero" aria-hidden="true">❓</div>' +
      "<h1>" + esc(GAME_NAME) + "</h1>" +
      '<p class="tia-lede">Write the question for each answer. Choose <strong>Is there</strong> or <strong>Are there</strong>.</p>' +
      '<button type="button" class="tia-btn primary" id="tia-start">Start →</button>' +
      '<p class="tia-tip">One thing → <strong>Is there</strong>. Plural with <em>any</em> → <strong>Are there</strong>.</p>' +
      "</section>";
    document.getElementById("tia-start").onclick = startGame;
  }

  function chipsHtml(s) {
    return CHOICES.map(function (c) {
      var cls = "tia-chip";
      if (locked && c === s.ans) cls += " is-right";
      if (!locked && wrongPick === c) cls += " is-wrong";
      if (locked && c !== s.ans) cls += " is-idle";
      return '<button type="button" class="' + cls + '" data-c="' + c + '"' + (locked ? " disabled" : "") + ">" + c + "</button>";
    }).join("");
  }


  function render(animate) {
    if (phase === "start") return renderStart();
    if (phase === "done") return renderDone();
    var s = deck[index];
    var pct = Math.round(((index + (locked ? 1 : 0)) / TOTAL) * 100);
    app.innerHTML =
      topBar((index + 1) + " / " + TOTAL) +
      '<div class="tia-progress" aria-hidden="true"><span style="width:' + pct + '%"></span></div>' +
      '<main class="tia-body">' +
      '<section class="tia-stage' + (animate ? " is-entering" : "") + '" aria-label="Sentence ' + (index + 1) + ' of ' + TOTAL + '">' +
      '<p class="tia-sentence"><span class="tia-blank' + (locked ? " is-filled" : "") + '">' + (locked ? esc(s.ans) : "") + "</span> " + esc(s.rest) + "</p>" +
      '<p class="tia-reply">' + esc(s.reply) + "</p>" +
      "</section>" +
      '<div class="tia-chips" role="group" aria-label="Choose Is there or Are there">' + chipsHtml(s) + "</div>" +
      '<p class="tia-feedback' + (lastFeedback ? (lastFeedback.ok ? " is-ok" : " is-bad") : "") + '" aria-live="polite">' + (lastFeedback ? esc(lastFeedback.text) : "&nbsp;") + "</p>" +
      "</main>";
    bind();
  }

  function renderDone() {
    var s = stars();
    var headline = s === 3 ? "Perfect!" : s >= 2 ? "Great job!" : "Keep practising!";
    app.innerHTML =
      topBar("") +
      '<section class="tia-intro">' +
      '<div class="tia-hero" aria-hidden="true">🏆</div>' +
      "<h1>" + headline + "</h1>" +
      '<p class="tia-lede">You got ' + firstTry + " of " + TOTAL + " right the first time.</p>" +
      '<p class="tia-stars" aria-label="' + s + ' of 3 stars">' +
      '<span class="' + (s >= 1 ? "on" : "") + '">★</span><span class="' + (s >= 2 ? "on" : "") + '">★</span><span class="' + (s >= 3 ? "on" : "") + '">★</span>' +
      "</p>" +
      '<div class="tia-done-actions">' +
      '<button type="button" class="tia-btn primary" id="tia-again">Play again</button>' +
      '<a class="tia-btn secondary" href="' + BACK + '">Back to games</a>' +
      "</div></section>";
    document.getElementById("tia-again").onclick = startGame;
  }

  function bind() {
    app.querySelectorAll(".tia-chip").forEach(function (b) {
      b.onclick = function () { pick(b.getAttribute("data-c")); };
    });
    var st = app.querySelector(".tia-stage.is-entering");
    if (st) later(function () { st.classList.remove("is-entering"); }, 520);
  }

  document.addEventListener("keydown", function (e) {
    if (phase !== "play") return;
    var k = e.key.toLowerCase();
    if (k === "1") pick(CHOICES[0]);
    else if (k === "2") pick(CHOICES[1]);
  });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { render(false); });
  else render(false);
})();
