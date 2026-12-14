/* Mixed grammar · American English File Starter Unit 10A
 * Complete positive, negative and question sentences with a, an, some or any.
 * Three chips per card; one sentence at a time.
 * Uses LAStars + LAFinish + LASfx when present.
 */
(function () {
  "use strict";

  var GAME_ID = "starter-10a-mixed-grammar";
  var GAME_NAME = "Mixed grammar";
  var BACK = "../";
  var ALL = ["a", "an", "some", "any"];

  // pre = the start of the sentence, rest = the end. ans = the word for the blank.
  var SENTENCES = [
    { kind: "Positive", pre: "There is", rest: "bed in the hotel room.",        ans: "a",    hint: "Singular, positive → a" },
    { kind: "Positive", pre: "There is", rest: "elevator near the reception.",  ans: "an",   hint: "Vowel sound → an" },
    { kind: "Positive", pre: "There are", rest: "pillows on the bed.",          ans: "some", hint: "Plural, positive → some" },
    { kind: "Positive", pre: "There are", rest: "towels in the bathroom.",      ans: "some", hint: "Plural, positive → some" },
    { kind: "Positive", pre: "There is", rest: "remote control on the table.",  ans: "a",    hint: "Singular, positive → a" },
    { kind: "Negative", pre: "There isn’t", rest: "swimming pool in this hotel.", ans: "a",   hint: "Singular, negative → a" },
    { kind: "Negative", pre: "There isn’t", rest: "spa on the first floor.",     ans: "a",    hint: "Singular, negative → a" },
    { kind: "Negative", pre: "There aren’t", rest: "restrooms near the restaurant.", ans: "any", hint: "Plural, negative → any" },
    { kind: "Negative", pre: "There aren’t", rest: "lamps in the room.",          ans: "any",  hint: "Plural, negative → any" },
    { kind: "Negative", pre: "There isn’t", rest: "gift shop in the hotel.",     ans: "a",    hint: "Singular, negative → a" },
    { kind: "Question", pre: "Is there", rest: "bathtub in the bathroom?",        ans: "a",    hint: "Singular, question → a" },
    { kind: "Question", pre: "Is there", rest: "kitchen in the hotel room?",      ans: "a",    hint: "Singular, question → a" },
    { kind: "Question", pre: "Are there", rest: "showers in the gym?",            ans: "any",  hint: "Plural, question → any" },
    { kind: "Question", pre: "Are there", rest: "chairs in the restaurant?",      ans: "any",  hint: "Plural, question → any" },
    { kind: "Question", pre: "Is there", rest: "elevator in the building?",       ans: "an",   hint: "Vowel sound → an" }
  ];
  var TOTAL = SENTENCES.length;

  var app = document.getElementById("game-app");
  if (!app) return;

  var phase = "start";
  var deck = [];            // this game's order and chips (shuffled at every start)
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

  // a new order every time, and three chips per card: the answer plus two others
  function makeDeck() {
    return shuffle(SENTENCES).map(function (item) {
      var others = shuffle(ALL.filter(function (w) { return w !== item.ans; })).slice(0, 2);
      return Object.assign({}, item, { options: shuffle([item.ans].concat(others)) });
    });
  }

  /* ---------- flow ---------- */

  function startGame() {
    clearTimers();
    animating = false;
    if (window.LAFinish) LAFinish.startTimer();
    deck = makeDeck();
    index = 0;
    firstTry = 0;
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

  function pick(k) {
    if (locked || animating) return;
    var s = deck[index];
    var choice = s.options[k];
    sfx("click");
    if (choice === s.ans) {
      locked = true;
      if (wrongPick === null) firstTry++;
      sfx("correct");
      lastFeedback = { ok: true, text: "Correct! " + s.pre + " " + s.ans + " " + s.rest };
      render(false);
      later(advance, 1100);
      return;
    }
    wrongPick = choice;
    sfx("wrong");
    lastFeedback = { ok: false, text: "Not quite. " + s.hint + "." };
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
      later(function () { animating = false; beginSentence(true); }, 260);
    } else {
      animating = false;
      beginSentence(false);
    }
  }

  function stars() {
    if (firstTry === TOTAL) return 3;
    if (firstTry >= 12) return 2;
    if (firstTry >= 8) return 1;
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
      '<div class="tia-hero" aria-hidden="true">🧩</div>' +
      "<h1>" + esc(GAME_NAME) + "</h1>" +
      '<p class="tia-lede">Choose <strong>a</strong>, <strong>an</strong>, <strong>some</strong> or <strong>any</strong> for each sentence and question about a hotel.</p>' +
      '<button type="button" class="tia-btn primary" id="tia-start">Start →</button>' +
      '<p class="tia-tip">One thing → <strong>a / an</strong>. Plural → <strong>some</strong> (positive) or <strong>any</strong> (negative and questions).</p>' +
      "</section>";
    document.getElementById("tia-start").onclick = startGame;
  }

  function chipsHtml(s) {
    return s.options.map(function (w, k) {
      var cls = "tia-chip";
      if (locked && w === s.ans) cls += " is-right";
      if (!locked && wrongPick === w) cls += " is-wrong";
      if (locked && w !== s.ans) cls += " is-idle";
      return '<button type="button" class="' + cls + '" data-k="' + k + '"' + (locked ? " disabled" : "") + ">" + esc(w) + "</button>";
    }).join("");
  }

  function render(animate) {
    if (phase === "start") return renderStart();
    if (phase === "done") return;
    var s = deck[index];
    var pct = Math.round(((index + (locked ? 1 : 0)) / TOTAL) * 100);
    app.innerHTML =
      topBar((index + 1) + " / " + TOTAL) +
      '<div class="tia-progress" aria-hidden="true"><span style="width:' + pct + '%"></span></div>' +
      '<main class="tia-body">' +
      '<section class="tia-stage' + (animate ? " is-entering" : "") + '" aria-label="Item ' + (index + 1) + ' of ' + TOTAL + '">' +
      '<p class="tia-kind tia-kind-' + s.kind.toLowerCase() + '">' + esc(s.kind) + "</p>" +
      '<p class="tia-sentence">' + esc(s.pre) + ' <span class="tia-blank' + (locked ? " is-filled" : "") + '">' + (locked ? esc(s.ans) : "") + "</span> " + esc(s.rest) + "</p>" +
      "</section>" +
      '<div class="tia-chips tia-chips-3" role="group" aria-label="Choose a, an, some or any">' + chipsHtml(s) + "</div>" +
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
    var k = e.key;
    if (k === "1" || k === "2" || k === "3") pick(+k - 1);
  });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { render(false); });
  else render(false);
})();
