/* Write the verb · American English File Starter Unit 10B
 * Type was / were / wasn’t / weren’t. [brackets] mark the blanks.
 */
(function () {
  "use strict";
  var GAME_ID = "starter-10b-listen-and-write";
  var GAME_NAME = "Listen and write";
  var BACK = "../";
  var ITEMS = [
    ["She was a teacher.", "d217313_"],
    ["Was he an actor?", "y48459_"],
    ["We weren’t very happy.", "d384_"],
    ["It wasn’t expensive.", "m873285_"],
    ["They were terrible.", "r959499_"],
    ["Were you a student?", "i300198_"],
    ["I wasn’t tired.", "n126967_"],
    ["You were in my class.", "u74087_"]
  ];
  var AUDIO = "https://cdn.imgurl.ir/uploads/";
  var TOTAL = ITEMS.length, NEXT_DELAY = 1600, REVEAL_AFTER = 3;
  var deck = [], skipped = 0, player = null;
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
    return String(t || "").toLowerCase().replace(/[’‘`´ʼ]/g, "'")
      .replace(/\b(was|were) not\b/g, "$1n't").replace(/[^a-z' ]+/g, " ").trim().split(/\s+/).join(" ");
  }
  function play(rate) {
    if (!player) return;
    player.playbackRate = rate || 1;
    player.currentTime = 0;
    var p = player.play();
    var b = nodes.listen;
    player.onplaying = function () { b.classList.add("is-playing"); };
    player.onended = player.onpause = function () { b.classList.remove("is-playing"); };
    if (p && p.catch) p.catch(function () { setFeedback("Tap 🔊 Listen to hear the sentence.", ""); });
  }
  function stopAudio() { if (player) player.pause(); }

  function startGame() {
    clearTimers();
    animating = false;
    if (window.LAFinish) LAFinish.startTimer();
    deck = shuffle(ITEMS);
    index = 0; firstTry = 0; skipped = 0; playRecorded = false; phase = "play";
    buildPlay();
    showSentence(false);
  }

  function submit() {
    if (phase !== "play" || locked || animating) return;
    var typed = words(nodes.input.value), answer = deck[index][0];
    sfx("click");
    if (!typed) { setFeedback("Listen, then write the sentence.", "bad"); return; }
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
    var msg = i === a.length ? "There are extra words at the end." : "Check word " + (i + 1) + ". Listen again.";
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
    stopAudio();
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
        onModes: function () { stopAudio(); phase = "start"; render(); },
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
      '<section class="tia-intro"><div class="tia-hero" aria-hidden="true">🎧</div><h1>' + esc(GAME_NAME) + '</h1>' +
      '<p class="tia-lede">Listen and write the sentence with <strong>was</strong> or <strong>were</strong>.</p>' +
      '<button type="button" class="tia-btn primary" id="tia-start">Start →</button></section>';
    document.getElementById("tia-start").onclick = startGame;
  }

  function buildPlay() {
    app.innerHTML = topBar("1 / " + TOTAL) +
      '<div class="tia-progress" aria-hidden="true"><span id="tia-bar"></span></div>' +
      '<main class="tia-body"><section class="tia-stage" id="tia-stage"><span class="tia-pill is-positive">🎧 Listen and write</span>' +
      '<div class="lw-audio"><button type="button" class="lw-play" id="tia-listen" aria-label="Listen" title="Listen"><svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg></button>' +
      '<button type="button" class="lw-slow" id="tia-slow">🐢 Slow</button></div>' +
      '<input class="tia-gap" id="tia-input" aria-label="Write the sentence" placeholder="Write what you hear…" autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck="false">' +
      '<p class="tia-feedback" id="tia-feedback" aria-live="polite">&nbsp;</p></section>' +
      '<div class="lw-actions"><button type="button" class="lw-icon lw-skip" id="tia-skip" aria-label="Skip" title="Skip"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5l9 7-9 7V5zM19 5v14"/></svg></button>' +
      '<button type="button" class="lw-icon lw-check" id="tia-check" aria-label="Check" title="Check"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5"/></svg></button></div></main>';
    nodes = {};
    ["count", "bar", "stage", "listen", "slow", "input", "check", "skip", "feedback"].forEach(function (k) {
      nodes[k] = document.getElementById("tia-" + k);
    });
    nodes.check.onclick = submit;
    nodes.skip.onclick = skip;
    nodes.listen.onclick = function () { play(1); };
    nodes.slow.onclick = function () { play(0.7); };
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
    stopAudio();
    player = new Audio(AUDIO + deck[index][1] + ".mp3");
    player.onerror = function () { setFeedback("The audio didn’t load. Check your internet or skip.", "bad"); };
    play(1);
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
