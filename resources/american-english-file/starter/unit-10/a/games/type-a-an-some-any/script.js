/* Type a / an / some / any · American English File Starter Unit 10A
 * One sentence at a time. Type the missing word straight into the blank.
 * Fifteen hotel sentences (positive, negative, questions), shuffled at every start.
 * Uses LAStars + LAFinish + LASfx when present.
 */
(function () {
  "use strict";

  var GAME_ID = "starter-10a-type-a-an-some-any";
  var GAME_NAME = "Type a / an / some / any";
  var BACK = "../";
  var NEXT_DELAY = 1200;

  // pre  = text before the blank, post = text after it
  // noun = the noun the answer belongs to (used in the hints)
  var SENTENCES = [
    // positive
    { type: "positive", pre: "There is",  post: "lamp next to the bed.",           ans: "a",    noun: "lamp" },
    { type: "positive", pre: "There is",  post: "towel on the floor.",             ans: "a",    noun: "towel" },
    { type: "positive", pre: "There are", post: "chairs in the yard.",             ans: "some", noun: "chairs" },
    { type: "positive", pre: "There are", post: "restaurants on the first floor.", ans: "some", noun: "restaurants" },
    { type: "positive", pre: "There is",  post: "shower in the bathroom.",         ans: "a",    noun: "shower" },
    // negative
    { type: "negative", pre: "There isn’t",  post: "bathtub in the room.",         ans: "a",    noun: "bathtub" },
    { type: "negative", pre: "There isn’t",  post: "parking lot behind the hotel.", ans: "a",   noun: "parking lot" },
    { type: "negative", pre: "There aren’t", post: "pillows on the bed.",          ans: "any",  noun: "pillows" },
    { type: "negative", pre: "There aren’t", post: "gift shops in the hotel.",     ans: "any",  noun: "gift shops" },
    { type: "negative", pre: "There isn’t",  post: "gym on the second floor.",     ans: "a",    noun: "gym" },
    // questions
    { type: "question", pre: "Is there",  post: "table in the room?",              ans: "a",    noun: "table" },
    { type: "question", pre: "Is there",  post: "closet in the bedroom?",          ans: "a",    noun: "closet" },
    { type: "question", pre: "Are there", post: "towels in the bathroom?",         ans: "any",  noun: "towels" },
    { type: "question", pre: "Are there", post: "elevators in the building?",      ans: "any",  noun: "elevators" },
    { type: "question", pre: "Is there",  post: "spa in the hotel?",               ans: "a",    noun: "spa" }
  ];
  var WORDS = ["a", "an", "some", "any"];
  var TYPE_META = {
    positive: { label: "Positive", symbol: "+" },
    negative: { label: "Negative", symbol: "−" },
    question: { label: "Question", symbol: "?" }
  };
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
  var index = 0;            // current sentence
  var locked = false;       // the current sentence is answered
  var firstTry = 0;         // sentences answered right on the first try
  var mistakes = 0;
  var wrongOnCurrent = false;
  var animating = false;
  var playRecorded = false;
  var timers = [];
  var nodes = {};           // the play screen is built once; only its text changes

  function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function sfx(name) {
    try { if (window.LASfx && typeof LASfx[name] === "function") LASfx[name](); } catch (e) {}
  }
  function reduceMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  function fullSentence(s) { return s.pre + " " + s.ans + " " + s.post; }

  /* ---------- fit the screen (keeps the game scroll-free, even with the phone keyboard open) ---------- */

  function fit() {
    var vv = window.visualViewport;
    var h = vv ? vv.height : window.innerHeight;
    app.style.setProperty("--tia-h", Math.round(h) + "px");
    app.style.transform = vv && vv.offsetTop > 0 ? "translateY(" + Math.round(vv.offsetTop) + "px)" : "";
    app.classList.toggle("is-compact", h < 560);
    if (window.scrollX || window.scrollY) window.scrollTo(0, 0);
  }
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", fit);
    window.visualViewport.addEventListener("scroll", fit);
  }
  window.addEventListener("resize", fit);
  window.addEventListener("orientationchange", fit);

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
    buildPlay();
    showSentence(false);
  }

  // what to say when the typed word is wrong: the rule, not just "wrong"
  function explain(s, typed) {
    if (!typed) return "Type a, an, some or any.";
    if (WORDS.indexOf(typed) < 0) return "Use a, an, some or any.";
    if (s.ans === "a") {
      if (typed === "an") return "“" + s.noun + "” starts with a consonant sound → a.";
      return "One " + s.noun + " → a. Use some / any with plural nouns.";
    }
    if (s.ans === "some") {
      if (typed === "any") return "Positive sentence → some.";
      return "“" + s.noun + "” is plural → some.";
    }
    if (typed === "some") return s.type === "question" ? "Question → any." : "Negative sentence → any.";
    return "“" + s.noun + "” is plural → any.";
  }

  function submit() {
    if (phase !== "play" || locked || animating) return;
    var s = deck[index];
    var typed = nodes.input.value.trim().toLowerCase();
    if (!typed) {
      setFeedback("Type a, an, some or any.", "bad");
      nodes.input.focus();
      return;
    }
    sfx("click");
    if (typed === s.ans) {
      locked = true;
      if (!wrongOnCurrent) firstTry++;
      nodes.input.value = s.ans;
      nodes.input.readOnly = true;
      nodes.input.className = "tia-type-input is-ok";
      nodes.check.disabled = true;
      nodes.bar.style.width = Math.round(((index + 1) / TOTAL) * 100) + "%";
      sfx("correct");
      setFeedback("Correct! " + fullSentence(s), "ok");
      later(advance, NEXT_DELAY);
      return;
    }
    mistakes++;
    wrongOnCurrent = true;
    sfx("wrong");
    setFeedback(explain(s, typed), "bad");
    nodes.input.className = "tia-type-input";
    void nodes.input.offsetWidth;                 // restart the shake animation
    nodes.input.className = "tia-type-input is-wrong";
    nodes.input.focus();
    nodes.input.select();
  }

  // called automatically after a correct answer
  function advance() {
    if (!locked || animating) return;
    if (index >= TOTAL - 1) { finish(); return; }
    animating = true;
    if (!reduceMotion()) {
      nodes.stage.classList.add("is-leaving");
      later(function () {
        nodes.stage.classList.remove("is-leaving");
        index++;
        animating = false;
        showSentence(true);
      }, 260);
    } else {
      index++;
      animating = false;
      showSentence(false);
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
        onModes: function () { phase = "start"; render(); },
        backHref: BACK
      });
      return;
    }
    saveProgress(s);   // fallback when the shared finish screen is not on the page
    render();
  }

  /* ---------- views ---------- */

  function topBar(counter) {
    return (
      '<header class="tia-top">' +
      '<a class="tia-back" href="' + BACK + '" aria-label="Back to games">←</a>' +
      '<div class="tia-title"><span>Unit 10A · Grammar</span><strong>' + esc(GAME_NAME) + "</strong></div>" +
      '<span class="tia-count" id="tia-count">' + esc(counter || "") + "</span>" +
      "</header>"
    );
  }

  function render() {
    if (phase === "done") return renderDone();
    return renderStart();
  }

  function renderStart() {
    app.innerHTML =
      topBar("") +
      '<section class="tia-intro">' +
      '<div class="tia-hero" aria-hidden="true">⌨️</div>' +
      "<h1>" + esc(GAME_NAME) + "</h1>" +
      '<p class="tia-lede">Type <strong>a</strong>, <strong>an</strong>, <strong>some</strong> or <strong>any</strong> to finish each sentence about a hotel.</p>' +
      '<button type="button" class="tia-btn primary" id="tia-start">Start →</button>' +
      '<p class="tia-tip"><strong>a / an</strong> → one thing · <strong>some</strong> → more than one (positive) · <strong>any</strong> → more than one (negative and questions)</p>' +
      "</section>";
    document.getElementById("tia-start").onclick = startGame;
  }

  // the play screen is built once so the input (and the phone keyboard) stays open between sentences
  function buildPlay() {
    app.innerHTML =
      topBar("1 / " + TOTAL) +
      '<div class="tia-progress" aria-hidden="true"><span id="tia-bar"></span></div>' +
      '<main class="tia-body">' +
      '<section class="tia-stage" id="tia-stage">' +
      '<span class="tia-pill" id="tia-pill"></span>' +
      '<p class="tia-sentence"><span id="tia-pre"></span> ' +
      '<input type="text" id="tia-input" class="tia-type-input" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" inputmode="text" maxlength="6">' +
      ' <span id="tia-post"></span></p>' +
      "</section>" +
      '<div class="tia-submit"><button type="button" class="tia-btn primary" id="tia-check">Check</button></div>' +
      '<p class="tia-feedback" id="tia-feedback" aria-live="polite">&nbsp;</p>' +
      "</main>";

    nodes = {
      count: document.getElementById("tia-count"),
      bar: document.getElementById("tia-bar"),
      stage: document.getElementById("tia-stage"),
      pill: document.getElementById("tia-pill"),
      pre: document.getElementById("tia-pre"),
      post: document.getElementById("tia-post"),
      input: document.getElementById("tia-input"),
      check: document.getElementById("tia-check"),
      feedback: document.getElementById("tia-feedback")
    };

    nodes.check.onclick = submit;
    // keep the keyboard open when tapping Check
    nodes.check.addEventListener("mousedown", function (e) { e.preventDefault(); });
    nodes.input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); submit(); }
    });
    nodes.input.addEventListener("input", function () {
      if (!locked) nodes.input.className = "tia-type-input";
    });
    fit();
  }

  function setFeedback(text, kind) {
    nodes.feedback.textContent = text || "\u00a0";
    nodes.feedback.className = "tia-feedback" + (kind ? " is-" + kind : "");
  }

  function showSentence(animate) {
    var s = deck[index];
    var meta = TYPE_META[s.type];
    locked = false;
    wrongOnCurrent = false;
    nodes.count.textContent = (index + 1) + " / " + TOTAL;
    nodes.bar.style.width = Math.round((index / TOTAL) * 100) + "%";
    nodes.pill.className = "tia-pill is-" + s.type;
    nodes.pill.textContent = meta.symbol + "  " + meta.label;
    nodes.pre.textContent = s.pre;
    nodes.post.textContent = s.post;
    nodes.input.value = "";
    nodes.input.readOnly = false;
    nodes.input.className = "tia-type-input";
    nodes.input.setAttribute("aria-label", "Missing word, sentence " + (index + 1) + " of " + TOTAL);
    nodes.check.disabled = false;
    nodes.stage.setAttribute("aria-label", "Sentence " + (index + 1) + " of " + TOTAL);
    setFeedback("", "");
    if (animate) {
      nodes.stage.classList.add("is-entering");
      later(function () { nodes.stage.classList.remove("is-entering"); }, 520);
    }
    try { nodes.input.focus({ preventScroll: true }); } catch (e) { nodes.input.focus(); }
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

  // desktop: start typing anywhere and the letters go into the blank
  document.addEventListener("keydown", function (e) {
    if (phase !== "play" || locked || animating || !nodes.input) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (document.activeElement !== nodes.input && /^[a-z]$/i.test(e.key)) nodes.input.focus();
  });

  fit();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { fit(); render(); });
  else render();
})();
