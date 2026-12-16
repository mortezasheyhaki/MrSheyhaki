/* Write the verb · American English File Starter Unit 10B
 * Type was / were / wasn’t / weren’t. [brackets] mark the blanks.
 */
(function () {
  "use strict";
  var GAME_ID = "starter-10b-rewrite-in-past";
  var GAME_NAME = "Rewrite in the past";
  var BACK = "../";
  // [present, past, time]
  var ITEMS = [
    ["He’s at a restaurant tonight.", "He was at a restaurant", "last night."],
    ["We aren’t at school today.", "We weren’t at school", "yesterday."],
    ["Are you at work now?", "Were you at work", "last night?"],
    ["She’s at the airport this morning.", "She was at the airport", "yesterday evening."],
    ["Is he late today?", "Was he late", "yesterday?"],
    ["I’m not in a hurry this morning.", "I wasn’t in a hurry", "yesterday morning."],
    ["She’s not in a hotel tonight.", "She wasn’t in a hotel", "last night."],
    ["We’re in a café with friends this afternoon.", "We were in a café with friends", "yesterday afternoon."]
  ];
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
    deck = ITEMS;
    index = 0; firstTry = 0; skipped = 0; playRecorded = false; phase = "play";
    buildPlay();
    showSentence(false);
  }

  function submit() {
    if (phase !== "play" || locked || animating) return;
    var typed = words(nodes.input.value), answer = deck[index][1], time = words(deck[index][2]);
    // typing the time words too is fine
    if (typed.slice(-time.length - 1) === " " + time) typed = typed.slice(0, -time.length - 1);
    sfx("click");
    if (!typed) { setFeedback("Write the sentence in the past.", "bad"); return; }
    if (typed === words(answer)) {
      locked = true;
      if (wrongCount === 0) firstTry++;
      nodes.input.value = answer;
      nodes.input.readOnly = true;
      nodes.input.className = "tia-gap is-ok";
      nodes.check.disabled = nodes.skip.disabled = true;
      nodes.bar.style.width = Math.round(((index + 1) / TOTAL) * 100) + "%";
      sfx("correct");
      setFeedback("Correct! ✓", "ok");
      later(advance, NEXT_DELAY);
      return;
    }
    wrongCount++;
    sfx("wrong");
    var a = words(answer).split(" "), t = typed.split(" "), i = 0;
    while (i < a.length && a[i] === t[i]) i++;
    var msg = i === a.length ? "There are extra words at the end." : "Check word " + (i + 1) + ". Think about was / were.";
    if (wrongCount >= REVEAL_AFTER) msg += " Answer: " + answer;
    setFeedback(msg, "bad");
    nodes.input.className = "tia-gap";
    void nodes.input.offsetWidth;
    nodes.input.className = "tia-gap is-wrong";
    nodes.input.focus();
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
      '<section class="tia-intro"><div class="tia-hero" aria-hidden="true">🕰️</div><h1>' + esc(GAME_NAME) + '</h1>' +
      '<p class="tia-lede">Rewrite each sentence in the past.</p>' +
      '<p class="tia-tip">I’m at work now. → <strong>I was at work</strong> yesterday.<br>They aren’t at home today. → <strong>They weren’t at home</strong> yesterday.</p>' +
      '<button type="button" class="tia-btn primary" id="tia-start">Start →</button></section>';
    document.getElementById("tia-start").onclick = startGame;
  }

  function buildPlay() {
    app.innerHTML = topBar("1 / " + TOTAL) +
      '<div class="tia-progress" aria-hidden="true"><span id="tia-bar"></span></div>' +
      '<main class="tia-body"><section class="tia-stage" id="tia-stage"><span class="tia-pill is-positive">🕰️ Rewrite in the past</span>' +
      '<p class="rw-now" id="tia-now"></p>' +
      '<input class="tia-gap" id="tia-input" aria-label="Write the sentence" placeholder="Write it in the past…" autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck="false"><p class="rw-time" id="tia-time"></p>' +
      '<p class="tia-feedback" id="tia-feedback" aria-live="polite">&nbsp;</p></section>' +
      '<div class="lw-actions"><button type="button" class="lw-icon lw-skip" id="tia-skip" aria-label="Skip" title="Skip"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5l9 7-9 7V5zM19 5v14"/></svg></button>' +
      '<button type="button" class="lw-icon lw-check" id="tia-check" aria-label="Check" title="Check"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5"/></svg></button></div></main>';
    nodes = {};
    ["count", "bar", "stage", "now", "time", "input", "check", "skip", "feedback"].forEach(function (k) {
      nodes[k] = document.getElementById("tia-" + k);
    });
    nodes.check.onclick = submit;
    nodes.skip.onclick = skip;
    nodes.input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); submit(); }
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
    nodes.input.value = "";
    nodes.input.readOnly = false;
    nodes.input.className = "tia-gap";
    nodes.check.disabled = nodes.skip.disabled = false;
    setFeedback("", "");
    if (animate) {
      nodes.stage.classList.add("is-entering");
      later(function () { nodes.stage.classList.remove("is-entering"); }, 520);
    }
    nodes.now.textContent = deck[index][0];
    nodes.time.textContent = "… " + deck[index][2];
    nodes.input.focus({ preventScroll: true });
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
