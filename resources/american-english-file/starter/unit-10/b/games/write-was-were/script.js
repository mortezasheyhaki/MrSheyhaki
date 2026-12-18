/* Write the verb · American English File Starter Unit 10B
 * Type was / were / wasn’t / weren’t. [brackets] mark the blanks.
 */
(function () {
  "use strict";
  var GAME_ID = "starter-10b-write-was-were";
  var GAME_NAME = "Write the verb";
  var BACK = "../";
  var GROUPS = [
    { kind: "positive", label: "+  Positive", items: [
      "I [was] at home yesterday at 7:00 p.m.",
      "She [was] in the kitchen at 7:00 p.m.",
      "My brother [was] at work yesterday evening.",
      "We [were] in the park yesterday at 7:00 p.m.",
      "They [were] at a restaurant last night.",
      "The students [were] at college yesterday afternoon.",
      "There [was] a big park near my house.",
      "There [were] three chairs in the kitchen.",
      "There [were] a lot of children in the pool."] },
    { kind: "negative", label: "−  Negative", items: [
      "I [wasn’t] at school yesterday at 7:00 p.m.",
      "He [wasn’t] in bed at 7:00 p.m.",
      "My sister [wasn’t] at a museum last night.",
      "The children [weren’t] in my car at 7:00 p.m.",
      "We [weren’t] on a boat yesterday evening.",
      "You [weren’t] in a shopping mall at 7:00 p.m.",
      "There [wasn’t] a pool at the hostel.",
      "There [weren’t] any students in the classroom.",
      "There [wasn’t] any milk in the fridge."] },
    { kind: "positive", label: "?  Question and answer", items: [
      "[Were] you at school yesterday at 7:00 p.m.?|– Yes, I [was].",
      "[Was] he in bed at 7:00 p.m.?|– No, he [wasn’t].",
      "[Was] your sister at a museum last night?|– Yes, she [was].",
      "[Were] the children in my car at 7:00 p.m.?|– No, they [weren’t].",
      "[Were] you and your friends on a boat yesterday evening?|– Yes, we [were].",
      "[Were] your parents on a train last night?|– No, they [weren’t].",
      "[Was] there a TV in the room?|– Yes, there [was].",
      "[Were] there any taxis at the station?|– No, there [weren’t].",
      "[Were] there a lot of people at the beach?|– Yes, there [were]."] }
  ];
  var TOTAL = 27, NEXT_DELAY = 1200, REVEAL_AFTER = 3;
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
    var a = norm(ans), t = norm(typed);
    if (!t) return "Write the verb in every blank.";
    if (t === "wasnt" || t === "werent") return "Don’t forget the apostrophe: wasn’t / weren’t.";
    if (!/^(was|were)(n't| not)?$/.test(t)) return "Write was, were, wasn’t or weren’t. Check your spelling.";
    if ((a.indexOf("was") === 0) !== (t.indexOf("was") === 0)) return "was: I, he, she, it, one person · were: you, we, they, more than one.";
    return /n't/.test(a) ? "This one is negative." : "This one is positive.";
  }

  function startGame() {
    clearTimers();
    animating = false;
    if (window.LAFinish) LAFinish.startTimer();
    deck = [];
    GROUPS.forEach(function (g) {
      shuffle(g.items).forEach(function (text) { deck.push({ text: text, kind: g.kind, label: g.label }); });
    });
    index = 0; firstTry = 0; playRecorded = false; phase = "play";
    buildPlay();
    showSentence(false);
  }

  function submit() {
    if (phase !== "play" || locked || animating) return;
    var bad = null;
    nodes.inputs.forEach(function (el) {
      var ok = isRight(el.getAttribute("data-a"), el.value);
      el.className = "tia-gap" + (ok ? " is-ok" : "");
      if (!ok && !bad) bad = el;
    });
    sfx("click");
    if (!bad) {
      locked = true;
      if (wrongCount === 0) firstTry++;
      nodes.inputs.forEach(function (el) { el.readOnly = true; });
      nodes.check.disabled = true;
      nodes.bar.style.width = Math.round(((index + 1) / TOTAL) * 100) + "%";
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
    if (firstTry >= 14) return 2;
    if (firstTry >= 9) return 1;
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
      '<p class="tia-lede">Write <strong>was</strong>, <strong>were</strong>, <strong>wasn’t</strong> or <strong>weren’t</strong>.</p>' +
      '<button type="button" class="tia-btn primary" id="tia-start">Start →</button>' +
      '<p class="tia-tip"><strong>was / wasn’t</strong>: I, he, she, it<br><strong>were / weren’t</strong>: you, we, they</p></section>';
    document.getElementById("tia-start").onclick = startGame;
  }

  function buildPlay() {
    app.innerHTML = topBar("1 / " + TOTAL) +
      '<div class="tia-progress" aria-hidden="true"><span id="tia-bar"></span></div>' +
      '<main class="tia-body"><section class="tia-stage" id="tia-stage"><span class="tia-pill" id="tia-pill"></span>' +
      '<div class="tia-sentence" id="tia-prompt"></div></section>' +
      '<button type="button" class="tia-btn primary" id="tia-check">Check</button>' +
      '<p class="tia-feedback" id="tia-feedback" aria-live="polite">&nbsp;</p></main>';
    nodes = {};
    ["count", "bar", "stage", "pill", "prompt", "check", "feedback"].forEach(function (k) {
      nodes[k] = document.getElementById("tia-" + k);
    });
    nodes.check.onclick = submit;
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
    nodes.count.textContent = (index + 1) + " / " + TOTAL;
    nodes.bar.style.width = Math.round((index / TOTAL) * 100) + "%";
    nodes.pill.className = "tia-pill is-" + s.kind;
    nodes.pill.textContent = s.label;
    var n = 0;
    nodes.prompt.innerHTML = s.text.split("|").map(function (line) {
      return "<p>" + esc(line).replace(/\[([^\]]+)\]/g, function (m, a) {
        return '<input class="tia-gap" data-a="' + a + '" aria-label="Verb ' + (++n) + '" size="7" maxlength="10" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">';
      }) + "</p>";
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
    setFeedback("", "");
    if (animate) {
      nodes.stage.classList.add("is-entering");
      later(function () { nodes.stage.classList.remove("is-entering"); }, 520);
    }
    nodes.inputs[0].focus({ preventScroll: true });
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

  fit();
  render();
})();
