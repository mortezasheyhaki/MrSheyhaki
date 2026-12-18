/* Write Questions and Short Answers · American English File Starter Unit 10A
 * One word at a time. 1) Write the question (Is there a …? / Are there any …?).
 * 2) The game shows YES or NO (from the hotel signs), then write the short answer.
 * Nine words, shuffled at every start. Uses LAStars + LAFinish + LASfx when present.
 */
(function () {
  "use strict";

  var GAME_ID = "starter-10a-write-questions-answers";
  var GAME_NAME = "Questions and Short Answers";
  var BACK = "../";
  var NEXT_DELAY = 1400;
  var REVEAL_AFTER = 3;

  // word = what the player sees · plural = Are there any …? · yes = true if the hotel sign has no cross
  var WORDS = [
    { word: "restaurants",   plural: true,  yes: true  },
    { word: "parking lot",   plural: false, yes: false },
    { word: "gym",           plural: false, yes: false },
    { word: "gift shop",     plural: false, yes: true  },
    { word: "swimming pool", plural: false, yes: true  },
    { word: "elevators",     plural: true,  yes: false },
    { word: "yard",          plural: false, yes: true  },
    { word: "good view",     plural: false, yes: false },
    { word: "restrooms",     plural: true,  yes: true  }
  ];
  var TOTAL = WORDS.length;
  var deck = WORDS.slice();

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  var app = document.getElementById("game-app");
  if (!app) return;

  var phase = "start", index = 0, step = 1, locked = false, firstTry = 0, wrongCount = 0, itemWrong = 0;
  var animating = false, playRecorded = false, timers = [], nodes = {};

  function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function sfx(n) { try { if (window.LASfx && typeof LASfx[n] === "function") LASfx[n](); } catch (e) {} }
  function reduceMotion() { return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; }

  /* ---------- answers ---------- */
  function questionText(w) { return (w.plural ? "Are there any " : "Is there a ") + w.word + "?"; }
  function shortText(w) { return w.yes ? (w.plural ? "Yes, there are." : "Yes, there is.") : (w.plural ? "No, there aren’t." : "No, there isn’t."); }

  function normalize(t) {
    return String(t || "").toLowerCase().replace(/[’‘`´ʼ]/g, "'").replace(/[,]/g, " ").replace(/\s+/g, " ").replace(/[.!?\s]+$/, "").trim();
  }
  function isRightQuestion(w, typed) { return normalize(typed) === normalize(questionText(w)); }
  function isRightShort(w, typed) {
    var t = normalize(typed), plural = w.plural;
    var ok = w.yes ? [plural ? "yes there are" : "yes there is"]
                   : [plural ? "no there aren't" : "no there isn't", plural ? "no there are not" : "no there is not"];
    return ok.indexOf(t) >= 0;
  }
  function distance(a, b) {
    var m = a.length, n = b.length, d = [], i, j;
    for (i = 0; i <= m; i++) d[i] = [i];
    for (j = 1; j <= n; j++) d[0][j] = j;
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[m][n];
  }

  function explainQuestion(w, raw) {
    var t = normalize(raw);
    if (!t) return "Write a question about the " + w.word + ".";
    if (/^there (is|are)\b/.test(t)) return "A question starts with Is / Are: Is there …? / Are there …?";
    if (w.plural && /^is there\b/.test(t)) return "“" + w.word + "” is plural → Are there any …?";
    if (!w.plural && /^are there\b/.test(t)) return "One thing → Is there a …?";
    if (!/^(is|are) there\b/.test(t)) return "Start with “" + (w.plural ? "Are" : "Is") + " there …”.";
    if (w.plural && !/\bany\b/.test(t)) return "Plural noun → use “any”: Are there any …?";
    if (!w.plural && !/^is there a\b/.test(t)) return "One thing → use “a”: Is there a …?";
    var last = t.split(" ").slice(w.plural ? 3 : 3).join(" ");
    if (distance(last, w.word) <= 2 && last !== w.word) return "Check the spelling of “" + last + "”.";
    return "Not quite. Check your question again.";
  }
  function explainShort(w, raw) {
    var t = normalize(raw);
    if (!t) return "Write the short answer.";
    var said = /^yes\b/.test(t) ? "yes" : /^no\b/.test(t) ? "no" : "";
    if (!said) return "Start with " + (w.yes ? "Yes," : "No,") + " …";
    if ((said === "yes") !== w.yes) return "Look at the answer above: it is " + (w.yes ? "YES" : "NO") + ".";
    if (/^yes there'?s\b/.test(t)) return "After Yes, don’t shorten it: Yes, there is.";
    if (/\b(isnt|arent)\b/.test(t)) return "Don’t forget the apostrophe: " + (w.plural ? "aren’t" : "isn’t") + ".";
    if (w.plural && /\bis\b|isn't/.test(t)) return "Plural → there are / there aren’t.";
    if (!w.plural && /\bare\b|aren't/.test(t)) return "One thing → there is / there isn’t.";
    if (!/^(yes|no) there\b/.test(t)) return "Use: " + (w.yes ? "Yes" : "No") + ", there …";
    return "Not quite. Check your short answer again.";
  }

  /* ---------- fit the screen ---------- */
  function fit() {
    var vv = window.visualViewport, h = vv ? vv.height : window.innerHeight;
    app.style.setProperty("--tia-h", Math.round(h) + "px");
    app.style.transform = vv && vv.offsetTop > 0 ? "translateY(" + Math.round(vv.offsetTop) + "px)" : "";
    app.classList.toggle("is-compact", h < 560);
    app.classList.toggle("is-tiny", h < 400);
    if (window.scrollX || window.scrollY) window.scrollTo(0, 0);
  }
  if (window.visualViewport) { window.visualViewport.addEventListener("resize", fit); window.visualViewport.addEventListener("scroll", fit); }
  window.addEventListener("resize", fit);
  window.addEventListener("orientationchange", fit);

  /* ---------- flow ---------- */
  function startGame() {
    clearTimers(); animating = false;
    if (window.LAFinish) LAFinish.startTimer();
    deck = shuffle(WORDS); index = 0; firstTry = 0; playRecorded = false; phase = "play";
    buildPlay(); showWord(false);
  }

  function setFeedback(text, kind) {
    nodes.feedback.textContent = text || "\u00a0";
    nodes.feedback.className = "tia-feedback" + (kind ? " is-" + kind : "");
  }
  function shake(input) { input.className = "tia-write"; void input.offsetWidth; input.className = "tia-write is-wrong"; }

  function submit() {
    if (phase !== "play" || locked || animating) return;
    var w = deck[index];
    var input = step === 1 ? nodes.q : nodes.a;
    var typed = input.value;
    if (!normalize(typed)) { setFeedback(step === 1 ? "Write the question." : "Write the short answer.", "bad"); input.focus(); return; }
    sfx("click");
    var right = step === 1 ? isRightQuestion(w, typed) : isRightShort(w, typed);
    if (right) return step === 1 ? questionDone(w) : answerDone(w);
    itemWrong++; wrongCount++;
    sfx("wrong");
    var msg = step === 1 ? explainQuestion(w, typed) : explainShort(w, typed);
    if (wrongCount >= REVEAL_AFTER) msg += " Answer: " + (step === 1 ? questionText(w) : shortText(w));
    setFeedback(msg, "bad");
    shake(input); input.focus();
  }

  function questionDone(w) {
    sfx("correct");
    wrongCount = 0; step = 2;
    nodes.step1.hidden = true;
    nodes.asked.textContent = "✓ " + questionText(w); nodes.asked.hidden = false;
    nodes.yn.className = "qa-yn " + (w.yes ? "is-yes" : "is-no");
    nodes.yn.textContent = w.yes ? "YES ✅" : "NO ❌";
    nodes.step2.hidden = false;
    nodes.a.value = ""; nodes.a.className = "tia-write"; nodes.a.readOnly = false; nodes.checkA.disabled = false;
    setFeedback("Now write the short answer.", "");
    try { nodes.a.focus({ preventScroll: true }); } catch (e) { nodes.a.focus(); }
  }

  function answerDone(w) {
    locked = true;
    if (itemWrong === 0) firstTry++;
    nodes.a.value = shortText(w); nodes.a.readOnly = true; nodes.a.className = "tia-write is-ok"; nodes.checkA.disabled = true;
    nodes.bar.style.width = Math.round(((index + 1) / TOTAL) * 100) + "%";
    sfx("correct"); setFeedback("Correct! ✓", "ok");
    later(advance, NEXT_DELAY);
  }

  function advance() {
    if (!locked || animating) return;
    if (index >= TOTAL - 1) { finish(); return; }
    animating = true;
    if (!reduceMotion()) {
      nodes.stage.classList.add("is-leaving");
      later(function () { nodes.stage.classList.remove("is-leaving"); index++; animating = false; showWord(true); }, 260);
    } else { index++; animating = false; showWord(false); }
  }

  function stars() {
    if (firstTry === TOTAL) return 3;
    if (firstTry >= TOTAL - 1) return 2;
    if (firstTry >= TOTAL - 3) return 1;
    return 0;
  }
  function saveProgress(s) {
    if (!window.LAStars) return;
    if (!playRecorded) { LAStars.recordPlay(GAME_ID); playRecorded = true; }
    LAStars.save(GAME_ID, s);
  }
  function finish() {
    var s = stars(); phase = "done"; sfx("win");
    if (window.LAFinish) {
      LAFinish.show({
        gameId: GAME_ID, score: firstTry, total: TOTAL, stars: s,
        accuracy: Math.round((firstTry / TOTAL) * 100),
        timeMs: LAFinish.stopTimer ? LAFinish.stopTimer() : 0,
        onAgain: startGame, onModes: function () { phase = "start"; render(); }, backHref: BACK
      });
      return;
    }
    saveProgress(s); render();
  }

  /* ---------- views ---------- */
  function topBar(counter) {
    return '<header class="tia-top"><a class="tia-back" href="' + BACK + '" aria-label="Back to games">←</a>' +
      '<div class="tia-title"><span>Unit 10A · Grammar</span><strong>' + esc(GAME_NAME) + "</strong></div>" +
      '<span class="tia-count" id="tia-count">' + esc(counter || "") + "</span></header>";
  }
  function render() { if (phase === "done") return renderDone(); return renderStart(); }

  function renderStart() {
    app.innerHTML = topBar("") +
      '<section class="tia-intro"><div class="tia-hero" aria-hidden="true">🏨</div><h1>' + esc(GAME_NAME) + "</h1>" +
      '<p class="tia-lede">Read the word. Write the <strong>question</strong>. Then look at <strong>YES</strong> or <strong>NO</strong> and write the <strong>short answer</strong>.</p>' +
      '<button type="button" class="tia-btn primary" id="tia-start">Start →</button>' +
      '<p class="tia-tip">One thing → <strong>Is there a …?</strong> Yes, there is. / No, there isn’t.<br>More than one → <strong>Are there any …?</strong> Yes, there are. / No, there aren’t.</p></section>';
    document.getElementById("tia-start").onclick = startGame;
  }

  function buildPlay() {
    app.innerHTML = topBar("1 / " + TOTAL) +
      '<div class="tia-progress" aria-hidden="true"><span id="tia-bar"></span></div>' +
      '<main class="tia-body">' +
      '<section class="tia-stage" id="tia-stage"><span class="qa-num" id="qa-num"></span><p class="tia-sentence qa-word" id="qa-word"></p></section>' +
      '<div class="qa-step" id="qa-step1"><span class="tia-pill is-step">?  Write the question</span>' +
      '<div class="tia-answer-row"><input id="qa-q" class="tia-write" type="text" autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck="false" enterkeyhint="done" maxlength="60" placeholder="Write the question…" aria-label="Question">' +
      '<button type="button" class="tia-btn primary" id="qa-check1">Submit</button></div></div>' +
      '<p class="qa-asked" id="qa-asked" hidden></p>' +
      '<div class="qa-step" id="qa-step2" hidden><div class="qa-yn" id="qa-yn"></div><span class="tia-pill is-negative">Write the short answer</span>' +
      '<div class="tia-answer-row"><input id="qa-a" class="tia-write" type="text" autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck="false" enterkeyhint="done" maxlength="40" placeholder="Short answer…" aria-label="Short answer">' +
      '<button type="button" class="tia-btn primary" id="qa-check2">Check</button></div></div>' +
      '<p class="tia-feedback" id="tia-feedback" aria-live="polite">&nbsp;</p></main>';
    var g = function (id) { return document.getElementById(id); };
    nodes = { count: g("tia-count"), bar: g("tia-bar"), stage: g("tia-stage"), num: g("qa-num"), word: g("qa-word"),
      step1: g("qa-step1"), step2: g("qa-step2"), asked: g("qa-asked"), yn: g("qa-yn"),
      q: g("qa-q"), a: g("qa-a"), checkQ: g("qa-check1"), checkA: g("qa-check2"), feedback: g("tia-feedback") };
    [nodes.checkQ, nodes.checkA].forEach(function (b) { b.onclick = submit; b.addEventListener("mousedown", function (e) { e.preventDefault(); }); });
    [nodes.q, nodes.a].forEach(function (inp) {
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); submit(); } });
      inp.addEventListener("input", function () { if (!locked) inp.className = "tia-write"; });
    });
    fit();
  }

  function showWord(animate) {
    var w = deck[index];
    locked = false; step = 1; wrongCount = 0; itemWrong = 0;
    nodes.count.textContent = (index + 1) + " / " + TOTAL;
    nodes.bar.style.width = Math.round((index / TOTAL) * 100) + "%";
    nodes.num.textContent = "Word " + (index + 1);
    nodes.word.textContent = w.word + "?";
    nodes.step1.hidden = false; nodes.step2.hidden = true; nodes.asked.hidden = true;
    nodes.q.value = ""; nodes.q.className = "tia-write"; nodes.q.readOnly = false;
    setFeedback("", "");
    if (animate) { nodes.stage.classList.add("is-entering"); later(function () { nodes.stage.classList.remove("is-entering"); }, 520); }
    try { nodes.q.focus({ preventScroll: true }); } catch (e) { nodes.q.focus(); }
  }

  function renderDone() {
    var s = stars(), headline = s === 3 ? "Perfect!" : s >= 2 ? "Great job!" : "Keep practising!";
    app.innerHTML = topBar("") +
      '<section class="tia-intro"><div class="tia-hero" aria-hidden="true">🏆</div><h1>' + headline + "</h1>" +
      '<p class="tia-lede">You got ' + firstTry + " of " + TOTAL + " right the first time.</p>" +
      '<p class="tia-stars" aria-label="' + s + ' of 3 stars"><span class="' + (s >= 1 ? "on" : "") + '">★</span><span class="' + (s >= 2 ? "on" : "") + '">★</span><span class="' + (s >= 3 ? "on" : "") + '">★</span></p>' +
      '<div class="tia-done-actions"><button type="button" class="tia-btn primary" id="tia-again">Play again</button><a class="tia-btn secondary" href="' + BACK + '">Back to games</a></div></section>';
    document.getElementById("tia-again").onclick = startGame;
  }

  document.addEventListener("keydown", function (e) {
    if (phase !== "play" || locked || animating) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var input = step === 1 ? nodes.q : nodes.a;
    if (input && document.activeElement !== input && /^[a-z]$/i.test(e.key)) input.focus();
  });

  fit();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { fit(); render(); }); else render();
})();
