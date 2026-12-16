/* Write the verb · American English File Starter Unit 10B
 * Type was / were / wasn’t / weren’t. [brackets] mark the blanks.
 */
(function () {
  "use strict";
  var GAME_ID = "starter-10b-missing-words";
  var GAME_NAME = "Missing words";
  var BACK = "../";
  // [before, word, after]
  var ITEMS = [
    ["There’s a new", "luxury", "hotel in town – it’s very expensive to stay there."],
    ["Please don’t tell my friends about me and John. It’s a", "secret", "."],
    ["The castle has very", "strong", "walls."],
    ["In the 19th", "century", "the building was a factory, but it’s a hotel now."],
    ["Toby’s parents went to school", "together", "."]
  ];
  var CHIPS = ["century", "last", "luxury", "secret", "strong", "suspect", "together"];
  var EXAMPLE = ["last", "suspect"];
  var used = [];
  var asking = false;
  var TOTAL = ITEMS.length * 2, NEXT_DELAY = 1600, REVEAL_AFTER = 3;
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
    deck = ITEMS.concat(shuffle(ITEMS)); // round 1: chips, round 2: type the word
    used = EXAMPLE.slice();
    index = 0; firstTry = 0; skipped = 0; asking = false; playRecorded = false; phase = "play";
    buildPlay();
    showSentence(false);
  }

  function choose(chip) {
    if (phase !== "play" || locked || animating) return;
    var word = chip.textContent, blank = nodes.now.querySelector(".mw-blank");
    blank.textContent = word;
    chip.disabled = true;
    if (word === deck[index][1]) {
      locked = true;
      if (wrongCount === 0) firstTry++;
      used.push(word);
      blank.className = "mw-blank is-ok";
      nodes.skip.disabled = true;
      nodes.bar.style.width = Math.round(((index + 1) / TOTAL) * 100) + "%";
      sfx("correct");
      setFeedback("Correct! ✓", "ok");
      later(advance, NEXT_DELAY);
      return;
    }
    wrongCount++;
    locked = true;
    blank.className = "mw-blank is-wrong";
    sfx("wrong");
    setFeedback("Not “" + word + "” here. Try another word.", "bad");
    later(function () {
      blank.textContent = "";
      blank.className = "mw-blank";
      chip.disabled = false;
      locked = false;
    }, 900);
  }

  function clean(t) {
    return String(t || "").toLowerCase().replace(/[’‘`´ʼ]/g, "'").replace(/[^a-z' ]+/g, " ").trim().replace(/\s+/g, " ");
  }
  function check() {
    if (phase !== "play" || !asking || locked || animating) return;
    var word = deck[index][1], typed = clean(nodes.answer.value);
    if (!typed) { setFeedback("Write the missing word.", "bad"); return; }
    if (typed === word) {
      locked = true;
      if (wrongCount === 0) firstTry++;
      nodes.answer.value = word;
      nodes.now.querySelector(".mw-blank").textContent = word;
      nodes.bar.style.width = Math.round(((index + 1) / TOTAL) * 100) + "%";
      nodes.answer.readOnly = true;
      nodes.answer.className = "tia-gap is-ok";
      nodes.skip.disabled = nodes.check.disabled = true;
      sfx("correct");
      setFeedback("Correct! ✓", "ok");
      later(advance, NEXT_DELAY);
      return;
    }
    wrongCount++;
    sfx("wrong");
    var msg = "Not quite. Check the meaning and the spelling.";
    if (wrongCount >= REVEAL_AFTER) msg += " Answer: " + word;
    setFeedback(msg, "bad");
    nodes.answer.className = "tia-gap is-wrong";
    nodes.answer.focus();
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
      '<div class="tia-title"><span>Unit 10B · Writing</span><strong>' + esc(GAME_NAME) + "</strong></div>" +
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
      '<section class="tia-intro"><div class="tia-hero" aria-hidden="true">🧩</div><h1>' + esc(GAME_NAME) + '</h1>' +
      '<p class="tia-lede">First tap the words. Then type them from memory.</p>' +
      '<p class="tia-tip">There was a robbery at the bank <strong>last</strong> night and that man in the photo is a <strong>suspect</strong>.</p>' +
      '<button type="button" class="tia-btn primary" id="tia-start">Start →</button></section>';
    document.getElementById("tia-start").onclick = startGame;
  }

  function buildPlay() {
    app.innerHTML = topBar("1 / " + TOTAL) +
      '<div class="tia-progress" aria-hidden="true"><span id="tia-bar"></span></div>' +
      '<main class="tia-body"><section class="tia-stage" id="tia-stage"><span class="tia-pill is-positive">🧩 Missing words</span>' +
      '<p class="rw-now" id="tia-now"></p>' +
      '<div class="mw-chips" id="tia-chips"></div>' +
      '<div class="mw-ask" id="tia-ask" hidden>' +
      '<input class="tia-gap" id="tia-answer" aria-label="Missing word" placeholder="Type the word…" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false">' +
      '<button type="button" class="lw-icon lw-check" id="tia-check" aria-label="Check" title="Check">✓</button></div>' +
      '<p class="tia-feedback" id="tia-feedback" aria-live="polite">&nbsp;</p></section>' +
      '<div class="lw-actions"><button type="button" class="lw-icon lw-skip" id="tia-skip" aria-label="Skip" title="Skip"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5l9 7-9 7V5zM19 5v14"/></svg></button>' +
      '</div></main>';
    nodes = {};
    ["count", "bar", "stage", "now", "chips", "ask", "answer", "check", "skip", "feedback"].forEach(function (k) {
      nodes[k] = document.getElementById("tia-" + k);
    });
    nodes.skip.onclick = skip;
    nodes.check.onclick = check;
    nodes.answer.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); check(); }
    });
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
    asking = index >= ITEMS.length;
    nodes.ask.hidden = !asking;
    nodes.chips.hidden = asking;
    nodes.answer.value = "";
    nodes.answer.readOnly = false;
    nodes.answer.className = "tia-gap";
    nodes.check.disabled = false;
    nodes.now.innerHTML = esc(item[0]) + ' <span class="mw-blank"></span>' + (item[2] === "." ? "." : " " + esc(item[2]));
    nodes.chips.innerHTML = "";
    CHIPS.forEach(function (w) {
      var c = document.createElement("button");
      c.type = "button";
      c.className = "mw-chip";
      c.textContent = w;
      c.disabled = used.indexOf(w) > -1;
      c.onclick = function () { choose(c); };
      nodes.chips.appendChild(c);
    });
    if (asking) nodes.answer.focus({ preventScroll: true });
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
