/* Write Negative Sentences · American English File Starter Unit 10A
 * One sentence at a time. Read the positive sentence, then type it as a negative sentence.
 * Five sentences, shuffled at every start.
 * Uses LAStars + LAFinish + LASfx when present.
 */
(function () {
  "use strict";

  var GAME_ID = "starter-10a-write-negative-sentences";
  var GAME_NAME = "Write Negative Sentences";
  var BACK = "../";
  var NEXT_DELAY = 1300;
  var REVEAL_AFTER = 3;   // wrong tries before the answer is shown

  // prompt = the positive sentence the student sees
  // plural = "There are some …" (needs aren't + any)
  // rest   = what comes after "There isn't / aren't"
  // noun   = used in the hints
  var SENTENCES = [
    { prompt: "There’s a gym in the hotel.",              plural: false, rest: "a gym in the hotel",              noun: "gym" },
    { prompt: "There are some pillows in the closet.",    plural: true,  rest: "any pillows in the closet",       noun: "pillows" },
    { prompt: "There are some lamps in the room.",        plural: true,  rest: "any lamps in the room",           noun: "lamps" },
    { prompt: "There’s a restaurant on the first floor.", plural: false, rest: "a restaurant on the first floor", noun: "restaurant" },
    { prompt: "There’s a swimming pool in the yard.",     plural: false, rest: "a swimming pool in the yard",     noun: "swimming pool" }
  ];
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
  var wrongCount = 0;       // wrong tries on the current sentence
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

  /* ---------- answers ---------- */

  function negVerb(s) { return s.plural ? "aren’t" : "isn’t"; }
  function answerText(s) { return "There " + negVerb(s) + " " + s.rest + "."; }

  // lower case, straight apostrophes, single spaces, no final full stop
  function normalize(t) {
    return String(t || "")
      .toLowerCase()
      .replace(/[’‘`´ʼ]/g, "'")
      .replace(/\s+/g, " ")
      .replace(/[.!\s]+$/, "")
      .trim();
  }

  // contracted and full forms are both correct English
  function accepted(s) {
    var starts = s.plural
      ? ["there aren't", "there are not"]
      : ["there isn't", "there is not", "there's not"];
    return starts.map(function (p) { return p + " " + s.rest; });
  }

  function isRight(s, typed) { return accepted(s).indexOf(normalize(typed)) >= 0; }

  function distance(a, b) {   // small edit distance, for spelling hints
    var m = a.length, n = b.length, d = [], i, j;
    for (i = 0; i <= m; i++) { d[i] = [i]; }
    for (j = 1; j <= n; j++) { d[0][j] = j; }
    for (i = 1; i <= m; i++) {
      for (j = 1; j <= n; j++) {
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
    }
    return d[m][n];
  }

  // say what is wrong, without giving the whole answer away
  function explain(s, raw) {
    var t = normalize(raw);
    if (!t) return "Write the negative sentence.";
    var startsSingular = /^there (isn't|is not|'s not|is|'s)\b|^there's\b/.test(t);
    var startsPlural = /^there (aren't|are not|are)\b/.test(t);
    var hasNegative = /n't\b| not\b/.test(t);

    if (/\b(isnt|arent)\b/.test(t)) return "Don’t forget the apostrophe: " + negVerb(s) + ".";
    if (!hasNegative) {
      return "That is still a positive sentence. Make it negative: " + negVerb(s) + ".";
    }
    if (s.plural && startsSingular) return "“" + s.noun + "” is plural → There aren’t …";
    if (!s.plural && startsPlural) return "One " + s.noun + " → There isn’t …";
    if (/\bsome\b/.test(t)) {
      return s.plural ? "In a negative sentence, use “any” instead of “some”." : "One " + s.noun + " → use “a”.";
    }
    if (s.plural && !/\bany\b/.test(t)) return "Negative sentence with a plural noun → use “any”.";
    if (!s.plural && /\bany\b/.test(t)) return "One " + s.noun + " → use “a”, not “any”.";

    // verb is fine: compare the rest, word by word
    var typedWords = t.split(" ");
    var typedRest = typedWords.slice(typedWords[1] === "is" || typedWords[1] === "are" ? 3 : 2);
    var ansRest = s.rest.split(" ");
    for (var i = 0; i < Math.min(typedRest.length, ansRest.length); i++) {
      if (typedRest[i] !== ansRest[i]) {
        if (distance(typedRest[i], ansRest[i]) <= 2) return "Check the spelling of “" + typedRest[i] + "”.";
        return "Check the words after “" + (i === 0 ? "There " + negVerb(s) : typedRest[i - 1]) + "”.";
      }
    }
    if (typedRest.length < ansRest.length) return "Your sentence is too short. Compare it with the positive sentence.";
    if (typedRest.length > ansRest.length) return "Your sentence is too long. Compare it with the positive sentence.";
    return "Not quite. Check your sentence again.";
  }

  /* ---------- fit the screen (keeps the game scroll-free, even with the phone keyboard open) ---------- */

  function fit() {
    var vv = window.visualViewport;
    var h = vv ? vv.height : window.innerHeight;
    app.style.setProperty("--tia-h", Math.round(h) + "px");
    app.style.transform = vv && vv.offsetTop > 0 ? "translateY(" + Math.round(vv.offsetTop) + "px)" : "";
    app.classList.toggle("is-compact", h < 560);
    app.classList.toggle("is-tiny", h < 400);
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

  function submit() {
    if (phase !== "play" || locked || animating) return;
    var s = deck[index];
    var typed = nodes.input.value;
    if (!normalize(typed)) {
      setFeedback("Write the negative sentence.", "bad");
      nodes.input.focus();
      return;
    }
    sfx("click");
    if (isRight(s, typed)) {
      locked = true;
      if (wrongCount === 0) firstTry++;
      nodes.input.value = answerText(s);
      nodes.input.readOnly = true;
      nodes.input.className = "tia-write is-ok";
      nodes.check.disabled = true;
      nodes.bar.style.width = Math.round(((index + 1) / TOTAL) * 100) + "%";
      sfx("correct");
      setFeedback("Correct! ✓", "ok");
      later(advance, NEXT_DELAY);
      return;
    }
    mistakes++;
    wrongCount++;
    sfx("wrong");
    var msg = explain(s, typed);
    if (wrongCount >= REVEAL_AFTER) msg += " Answer: " + answerText(s);
    setFeedback(msg, "bad");
    nodes.input.className = "tia-write";
    void nodes.input.offsetWidth;                 // restart the shake animation
    nodes.input.className = "tia-write is-wrong";
    nodes.input.focus();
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
    if (firstTry >= 4) return 2;
    if (firstTry >= 3) return 1;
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
      '<div class="tia-hero" aria-hidden="true">✍️</div>' +
      "<h1>" + esc(GAME_NAME) + "</h1>" +
      '<p class="tia-lede">Read the positive sentence. Then type it as a <strong>negative</strong> sentence.</p>' +
      '<button type="button" class="tia-btn primary" id="tia-start">Start →</button>' +
      '<p class="tia-tip">One thing → <strong>There isn’t a …</strong><br>More than one → <strong>There aren’t any …</strong></p>' +
      "</section>";
    document.getElementById("tia-start").onclick = startGame;
  }

  // the play screen is built once so the text box (and the phone keyboard) stays open between sentences
  function buildPlay() {
    app.innerHTML =
      topBar("1 / " + TOTAL) +
      '<div class="tia-progress" aria-hidden="true"><span id="tia-bar"></span></div>' +
      '<main class="tia-body">' +
      '<section class="tia-stage" id="tia-stage">' +
      '<span class="tia-pill is-positive">+  Positive</span>' +
      '<p class="tia-sentence" id="tia-prompt"></p>' +
      "</section>" +
      '<div class="tia-answer">' +
      '<span class="tia-pill is-negative">−  Write the negative sentence</span>' +
      '<div class="tia-answer-row">' +
      '<textarea id="tia-input" class="tia-write" rows="2" autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck="false" enterkeyhint="done" maxlength="90" placeholder="There …"></textarea>' +
      '<button type="button" class="tia-btn primary" id="tia-check">Check</button>' +
      "</div></div>" +
      '<p class="tia-feedback" id="tia-feedback" aria-live="polite">&nbsp;</p>' +
      "</main>";

    nodes = {
      count: document.getElementById("tia-count"),
      bar: document.getElementById("tia-bar"),
      stage: document.getElementById("tia-stage"),
      prompt: document.getElementById("tia-prompt"),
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
      // some phone keyboards put a new line in instead of sending Enter
      if (/[\r\n]/.test(nodes.input.value)) {
        nodes.input.value = nodes.input.value.replace(/[\r\n]+/g, " ").replace(/\s+$/, "");
        submit();
        return;
      }
      if (!locked) nodes.input.className = "tia-write";
    });
    fit();
  }

  function setFeedback(text, kind) {
    nodes.feedback.textContent = text || "\u00a0";
    nodes.feedback.className = "tia-feedback" + (kind ? " is-" + kind : "");
  }

  function showSentence(animate) {
    var s = deck[index];
    locked = false;
    wrongCount = 0;
    nodes.count.textContent = (index + 1) + " / " + TOTAL;
    nodes.bar.style.width = Math.round((index / TOTAL) * 100) + "%";
    nodes.prompt.textContent = s.prompt;
    nodes.input.value = "";
    nodes.input.readOnly = false;
    nodes.input.className = "tia-write";
    nodes.input.setAttribute("aria-label", "Negative sentence " + (index + 1) + " of " + TOTAL);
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

  // desktop: start typing anywhere and the letters go into the text box
  document.addEventListener("keydown", function (e) {
    if (phase !== "play" || locked || animating || !nodes.input) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (document.activeElement !== nodes.input && /^[a-z]$/i.test(e.key)) nodes.input.focus();
  });

  fit();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { fit(); render(); });
  else render();
})();
