/* Choose the question word · American English File Starter Unit 2B
 * Type was / were / wasn’t / weren’t. [brackets] mark the blanks.
 */
(function () {
  "use strict";
  var GAME_ID = "starter-2b-question-word-chips";
  var GAME_NAME = "Choose the question word";
  var BACK = "../";
  // [question word, rest of the question, answer]
  var ITEMS = [
    ["Who", " is he?", "He is my brother."],
    ["Who", " is she?", "She is my teacher."],
    ["Who", " are they?", "They are my friends."],
    ["What", " is this?", "It is a book."],
    ["What", " is your name?", "My name is Anna. (Or: I am Anna.)"],
    ["What", " are these?", "They are apples."],
    ["Where", " is the cat?", "It is under the table."],
    ["Where", " are you from?", "I am from Iran."],
    ["Where", " is your mother?", "She is at home."],
    ["When", " is the English class?", "It is on Monday."],
    ["When", " is your birthday?", "It is in May."],
    ["How", " are you?", "I am fine."],
    ["How", " is the weather?", "It is sunny."],
    ["How old", " are you?", "I am ten years old."],
    ["How old", " is your dog?", "It is two years old."]
  ];
  var CHIPS = ["Who", "What", "Where", "When", "How", "How old"];
  var chipOrder = [];
  var TOTAL = ITEMS.length, NEXT_DELAY = 1600, REVEAL_AFTER = 3;
  var deck = [], skipped = 0;
  var app = document.getElementById("game-app");
  if (!app) return;
  var phase = "start", index = 0, locked = false, firstTry = 0, wrongCount = 0;
  var animating = false, playRecorded = false, timers = [], nodes = {};
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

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


  function words(t) {
    return String(t || "").toLowerCase().replace(/[’‘`´ʼ]/g, "'").replace(/é/g, "e")
      .replace(/\b(was|were) not\b/g, "$1n't").replace(/[^a-z' ]+/g, " ").trim().split(/\s+/).join(" ");
  }
  function startGame() {
    clearTimers();
    animating = false;
    if (window.LAFinish) LAFinish.startTimer();
    deck = shuffle(ITEMS);
    chipOrder = shuffle(CHIPS);
    index = 0; firstTry = 0; skipped = 0; playRecorded = false; phase = "play";
    buildPlay();
    showSentence(false);
  }

  function choose(chip) {
    if (phase !== "play" || locked || animating) return;
    var word = chip.textContent, blank = nodes.now.querySelector(".qw-blank");
    if (word === deck[index][0]) {
      locked = true;
      if (wrongCount === 0) firstTry++;
      blank.textContent = word;
      blank.className = "qw-blank is-ok";
      Array.prototype.forEach.call(nodes.chips.children, function (c) { c.disabled = true; });
      nodes.skip.disabled = true;
      nodes.bar.style.width = Math.round(((index + 1) / TOTAL) * 100) + "%";
      sfx("correct");
      setFeedback("Correct! ✓", "ok");
      later(advance, NEXT_DELAY);
      return;
    }
    wrongCount++;
    chip.disabled = true; // muted until the next question
    sfx("wrong");
    setFeedback("Not “" + word + "”. Read the answer again.", "bad");
  }

  // a skipped sentence is not counted as an answer
  function skip() {
    if (phase !== "play" || locked || animating) return;
    sfx("click");
    skipped++;
    locked = true;
    nodes.bar.style.width = Math.round(((index + 1) / TOTAL) * 100) + "%";
    advance();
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
    if (firstTry >= 6) return 2;
    if (firstTry >= 4) return 1;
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
    var answered = TOTAL - skipped;
    if (window.LAFinish && answered) {
      var timeMs = LAFinish.stopTimer ? LAFinish.stopTimer() : 0;
      LAFinish.show({
        gameId: GAME_ID,
        score: firstTry,
        total: answered,
        stars: s,
        accuracy: Math.round((firstTry / answered) * 100),
        timeMs: timeMs,
        onAgain: startGame,
        onModes: function () { phase = "start"; render(); },
        backHref: BACK
      });
      return;
    }
    if (answered) saveProgress(s);   // fallback when the shared finish screen is not on the page
    render();
  }

  /* ---------- views ---------- */

  function topBar(counter) {
    return (
      '<header class="tia-top">' +
      '<a class="tia-back" href="' + BACK + '" aria-label="Back to games">←</a>' +
      '<div class="tia-title"><span>Unit 2B · Grammar</span><strong>' + esc(GAME_NAME) + "</strong></div>" +
      '<span class="tia-count" id="tia-count">' + esc(counter || "") + "</span>" +
      "</header>"
    );
  }

  function render() {
    if (phase === "done") return renderDone();
    return renderStart();
  }

  function renderStart() {
    app.innerHTML = topBar("") +
      '<section class="tia-intro"><div class="tia-hero" aria-hidden="true">❓</div><h1>' + esc(GAME_NAME) + '</h1>' +
      '<p class="tia-lede">Read the answer. Tap the question word.</p>' +
      '<button type="button" class="tia-btn primary" id="tia-start">Start →</button></section>';
    document.getElementById("tia-start").onclick = startGame;
  }

  function buildPlay() {
    app.innerHTML = topBar("1 / " + TOTAL) +
      '<div class="tia-progress" aria-hidden="true"><span id="tia-bar"></span></div>' +
      '<main class="tia-body"><section class="tia-stage" id="tia-stage"><span class="tia-pill is-positive">❓ Question words</span>' +
      '<p class="rw-now" id="tia-now"></p>' +
      '<p class="qw-answer" id="tia-reply"></p><div class="qw-chips" id="tia-chips"></div>' +
      '<p class="tia-feedback" id="tia-feedback" aria-live="polite">&nbsp;</p></section>' +
      '<div class="lw-actions"><button type="button" class="lw-icon lw-skip" id="tia-skip" aria-label="Skip" title="Skip"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5l9 7-9 7V5zM19 5v14"/></svg></button>' +
      '</div></main>';
    nodes = {};
    ["count", "bar", "stage", "now", "reply", "chips", "skip", "feedback"].forEach(function (k) {
      nodes[k] = document.getElementById("tia-" + k);
    });
    nodes.skip.onclick = skip;
    fit();
  }

  function setFeedback(text, kind) {
    nodes.feedback.textContent = text || "\u00a0";
    nodes.feedback.className = "tia-feedback" + (kind ? " is-" + kind : "");
  }

  function showSentence(animate) {
    locked = false; wrongCount = 0;
    nodes.count.textContent = (index + 1) + " / " + TOTAL;
    nodes.bar.style.width = Math.round((index / TOTAL) * 100) + "%";
    nodes.skip.disabled = false;
    setFeedback("", "");
    if (animate) {
      nodes.stage.classList.add("is-entering");
      later(function () { nodes.stage.classList.remove("is-entering"); }, 520);
    }
    var item = deck[index];
    nodes.now.innerHTML = 'Q: <span class="qw-blank"></span>' + esc(item[1]);
    nodes.reply.textContent = "A: " + item[2];
    nodes.chips.innerHTML = "";
    chipOrder.forEach(function (w) {
      var c = document.createElement("button");
      c.type = "button";
      c.className = "qw-chip";
      c.textContent = w;
      c.onclick = function () { choose(c); };
      nodes.chips.appendChild(c);
    });
  }

  function renderDone() {
    var s = stars();
    var headline = s === 3 ? "Perfect!" : s >= 2 ? "Great job!" : "Keep practising!";
    app.innerHTML =
      topBar("") +
      '<section class="tia-intro">' +
      '<div class="tia-hero" aria-hidden="true">🏆</div>' +
      "<h1>" + headline + "</h1>" +
      '<p class="tia-lede">You got ' + firstTry + " of " + (TOTAL - skipped) + " right the first time. Skipped: " + skipped + ".</p>" +
      '<p class="tia-stars" aria-label="' + s + ' of 3 stars">' +
      '<span class="' + (s >= 1 ? "on" : "") + '">★</span><span class="' + (s >= 2 ? "on" : "") + '">★</span><span class="' + (s >= 3 ? "on" : "") + '">★</span>' +
      "</p>" +
      '<div class="tia-done-actions">' +
      '<button type="button" class="tia-btn primary" id="tia-again">Play again</button>' +
      '<a class="tia-btn secondary" href="' + BACK + '">Back to games</a>' +
      "</div></section>";
    document.getElementById("tia-again").onclick = startGame;
  }

  fit();
  render();
})();
