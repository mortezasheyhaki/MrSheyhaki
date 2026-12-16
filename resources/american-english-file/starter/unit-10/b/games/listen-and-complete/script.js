/* Write the verb · American English File Starter Unit 10B
 * Type was / were / wasn’t / weren’t. [brackets] mark the blanks.
 */
(function () {
  "use strict";
  var GAME_ID = "starter-10b-listen-and-complete";
  var GAME_NAME = "Listen and complete";
  var BACK = "../";
  var GROUPS = [{ lines: [
    "2. Were you at [home]?",
    "3. I was [alone].",
    "4. I [wasn’t] with my [friends].",
    "5. Were your [children] at [school]?",
    "6. My [wife] was at [work]."
  ] }];
  var player = new Audio("https://cdn.imgurl.ir/uploads/h46971_.mp3");
  var TOTAL = 7, ROUNDS = 1, skipped = 0, NEXT_DELAY = 2200, REVEAL_AFTER = 3;
  var deck = [];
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


  function norm(t) {
    return String(t || "").toLowerCase().replace(/[’‘`´ʼ]/g, "'").replace(/\s+/g, " ").replace(/[.!?\s]+$/, "").trim();
  }
  function isRight(ans, typed) {
    var a = norm(ans), t = norm(typed);
    return t === a || t === a.replace("n't", " not");
  }
  function explain(ans, typed) {
    return norm(typed) ? "Not quite. Listen again." : "Write a word in every blank.";
  }
  function stopAudio() { player.pause(); }

  function skip(row) {
    if (phase !== "play" || locked) return;
    sfx("click");
    Array.prototype.forEach.call(row.querySelectorAll("input"), function (el) {
      if (el.firstRight) firstTry--;
      el.skipped = true; el.disabled = true; el.value = ""; el.className = "tia-gap";
      skipped++;
    });
    row.classList.add("is-skipped");
    row.querySelector("button").disabled = true;
    if (nodes.inputs.every(function (el) { return el.skipped; })) { locked = true; advance(); }
  }

  function startGame() {
    clearTimers();
    animating = false;
    if (window.LAFinish) LAFinish.startTimer();
    deck = GROUPS;
    player.pause();
    if (player.readyState) player.currentTime = 0;
    index = 0; firstTry = 0; skipped = 0; playRecorded = false; phase = "play";
    buildPlay();
    showSentence(false);
  }

  function submit() {
    if (phase !== "play" || locked || animating) return;
    var bad = null;
    var live = nodes.inputs.filter(function (el) { return !el.skipped; });
    live.forEach(function (el) {
      var ok = isRight(el.getAttribute("data-a"), el.value);
      el.className = "tia-gap" + (ok ? " is-ok" : "");
      if (!ok && !bad) bad = el;
    });
    sfx("click");
    // a blank counts if it is right the first time it is checked with an answer in it
    nodes.inputs.forEach(function (el) {
      if (el.skipped || el.counted || !norm(el.value)) return;
      el.counted = true;
      el.firstRight = isRight(el.getAttribute("data-a"), el.value);
      if (el.firstRight) firstTry++;
    });
    var done = live.filter(function (el) { return el.className.indexOf("is-ok") > -1; }).length;
    nodes.count.textContent = done + " / " + TOTAL;
    nodes.bar.style.width = Math.round((done / TOTAL) * 100) + "%";
    if (!bad) {
      locked = true;
      nodes.inputs.forEach(function (el) { el.readOnly = true; });
      nodes.check.disabled = true;
            sfx("correct");
      setFeedback("Correct! ✓", "ok");
      later(advance, NEXT_DELAY);
      return;
    }
    if (norm(bad.value)) { wrongCount++; sfx("wrong"); }
    var msg = explain(bad.getAttribute("data-a"), bad.value);
    if (wrongCount >= REVEAL_AFTER) msg += " Answer: " + bad.getAttribute("data-a");
    setFeedback(msg, "bad");
    void bad.offsetWidth;
    bad.className = "tia-gap is-wrong";
    bad.focus();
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
    if (index >= ROUNDS - 1) { stopAudio(); finish(); return; }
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
    if (firstTry >= 5) return 2;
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
      '<section class="tia-intro"><div class="tia-hero" aria-hidden="true">✍️</div><h1>' + esc(GAME_NAME) + '</h1>' +
      '<p class="tia-lede">Listen and complete the sentences.</p>' +
      '<p class="tia-tip"><strong>Where</strong> were <strong>you last night</strong>?</p>' +
      '<button type="button" class="tia-btn primary" id="tia-start">Start →</button>' +
      '<p class="tia-tip"><strong>was / wasn’t</strong>: I, he, she, it<br><strong>were / weren’t</strong>: you, we, they</p></section>';
    document.getElementById("tia-start").onclick = startGame;
  }

  function buildPlay() {
    app.innerHTML = topBar("0 / " + TOTAL) +
      '<div class="tia-progress" aria-hidden="true"><span id="tia-bar"></span></div>' +
      '<main class="tia-body"><section class="tia-stage" id="tia-stage">' +
      '<div class="lc-audio"><button type="button" class="lc-btn" id="tia-back">↺ 5s</button>' +
      '<button type="button" class="lc-btn lc-play" id="tia-play">▶ Play</button>' +
      '<button type="button" class="lc-btn" id="tia-slow" aria-pressed="false">🐢 Slow</button></div>' +
      '<div class="tia-sentence" id="tia-prompt"></div></section>' +
      '<div class="lw-actions"><button type="button" class="lw-icon lw-check" id="tia-check" aria-label="Check" title="Check"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5"/></svg></button></div>' +
      '<p class="tia-feedback" id="tia-feedback" aria-live="polite">&nbsp;</p></main>';
    nodes = {};
    ["count", "bar", "stage", "prompt", "back", "play", "slow", "check", "feedback"].forEach(function (k) {
      nodes[k] = document.getElementById("tia-" + k);
    });
    nodes.check.onclick = submit;
    // one recording for every sentence, so the position is kept between screens
    function label() { nodes.play.textContent = player.paused ? "▶ Play" : "⏸ Pause"; }
    function slow() {
      var on = player.playbackRate < 1;
      nodes.slow.setAttribute("aria-pressed", on ? "true" : "false");
    }
    player.onplay = player.onpause = player.onended = label;
    player.onerror = function () { setFeedback("The audio didn’t load. Check your internet or skip.", "bad"); };
    nodes.play.onclick = function () {
      if (!player.paused) { player.pause(); return; }
      var p = player.play();
      if (p && p.catch) p.catch(function () { setFeedback("The audio couldn’t play. Try again.", "bad"); });
    };
    nodes.back.onclick = function () { player.currentTime = Math.max(0, player.currentTime - 5); };
    nodes.slow.onclick = function () { player.playbackRate = player.playbackRate < 1 ? 1 : 0.75; slow(); };
    label(); slow();
    nodes.check.addEventListener("mousedown", function (e) { e.preventDefault(); });
    fit();
  }

  function setFeedback(text, kind) {
    nodes.feedback.textContent = text || "\u00a0";
    nodes.feedback.className = "tia-feedback" + (kind ? " is-" + kind : "");
  }

  function showSentence(animate) {
    var s = deck[index];
    locked = false; wrongCount = 0;
    var n = 0;
    nodes.prompt.innerHTML = s.lines.map(function (line) {
      return '<div class="lc-row"><p>' + esc(line).replace(/^(A|B):/, "<b>$1</b>").replace(/\*([^*]+)\*/, "<u><b>$1</b></u>").replace(/\[([^\]]+)\]/g, function (m, a) {
        return '<input class="tia-gap" data-a="' + a + '" aria-label="Verb ' + (++n) + '" size="7" maxlength="10" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">';
      }) + '</p><button type="button" class="lc-skip" aria-label="Skip this sentence" title="Skip"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5l9 7-9 7V5zM19 5v14"/></svg></button></div>';
    }).join("");
    nodes.inputs = Array.prototype.slice.call(nodes.prompt.querySelectorAll("input"));
    nodes.inputs.forEach(function (el, i) {
      el.addEventListener("keydown", function (e) {
        if (e.key !== "Enter") return;
        e.preventDefault();
        var next = nodes.inputs[i + 1];
        if (next && !norm(next.value)) next.focus(); else submit();
      });
      el.addEventListener("input", function () { if (!locked) el.className = "tia-gap"; });
    });
    nodes.check.disabled = false;
    Array.prototype.forEach.call(nodes.prompt.querySelectorAll(".lc-row"), function (row) {
      row.querySelector("button").onclick = function () { skip(row); };
    });
    setFeedback("", "");
    if (animate) {
      nodes.stage.classList.add("is-entering");
      later(function () { nodes.stage.classList.remove("is-entering"); }, 520);
    }
    
  }

  function renderDone() {
    var s = stars();
    var headline = s === 3 ? "Perfect!" : s >= 2 ? "Great job!" : "Keep practising!";
    app.innerHTML =
      topBar("") +
      '<section class="tia-intro">' +
      '<div class="tia-hero" aria-hidden="true">🏆</div>' +
      "<h1>" + headline + "</h1>" +
      '<p class="tia-lede">You got ' + firstTry + " of " + (TOTAL - skipped) + " right the first time.</p>" +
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
