/* Write the sentences in the simple past · American English File Starter Unit 11A.
 * Instruction first, then one sentence at a time. Type the simple past form.
 */
(function () {
  "use strict";

  var GAME_ID = "starter-11a-simple-past-writing";
  var INSTRUCTION = "Write the sentences in the simple past.";
  var EXAMPLE = { from: "He watches a lot of TV.", to: "He watched a lot of TV." };

  // from = the present sentence. ans = the simple past sentence to write.
  var ITEMS = [
    { from: "They work in a bank.",              ans: "They worked in a bank." },
    { from: "He finishes work late.",            ans: "He finished work late." },
    { from: "We live in Brazil.",                ans: "We lived in Brazil." },
    { from: "I carry a big bag.",                ans: "I carried a big bag." },
    { from: "She walks to work.",                ans: "She walked to work." },
    { from: "The train stops in Chicago.",       ans: "The train stopped in Chicago." },
    { from: "We play tennis.",                   ans: "We played tennis." },
    { from: "You talk a lot!",                   ans: "You talked a lot!" },
    { from: "I relax on the weekend.",           ans: "I relaxed on the weekend." },
    { from: "He waits for the bus.",             ans: "He waited for the bus." },
    { from: "She prefers the red car.",          ans: "She preferred the red car." },
    { from: "She needs a new coat.",             ans: "She needed a new coat." }
  ];

  var app = document.getElementById("game-app");
  if (!app) return;

  var phase = "start";
  var idx = 0;
  var firstTry = 0;
  var wrongOnThis = 0;
  var mistakes = 0;
  var locked = false;
  var animating = false;
  var timers = [];
  var playRecorded = false;

  function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function sfx(name) { try { if (window.LASfx && LASfx[name]) LASfx[name](); } catch (e) {} }
  function reduceMotion() { return window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches; }

  // compare ignoring capitals, extra spaces, and the final punctuation mark
  function norm(s) {
    return String(s).toLowerCase().replace(/[’]/g, "'").replace(/[.!?]+$/, "").replace(/\s+/g, " ").trim();
  }

  function topBar(counter) {
    return (
      '<header class="sp-top">' +
        '<a class="sp-back" href="../" aria-label="Back to games">←</a>' +
        '<div class="sp-title"><span>Unit 11A · Simple past</span><strong>Write in the simple past</strong></div>' +
        '<span class="sp-count">' + esc(counter || "") + "</span>" +
      "</header>"
    );
  }

  function start() {
    clearTimers();
    idx = 0; firstTry = 0; mistakes = 0; wrongOnThis = 0;
    playRecorded = false;
    try { if (window.LAFinish) LAFinish.startTimer(); } catch (e) {}
    phase = "play";
    show(false);
  }

  function renderStart() {
    app.innerHTML =
      topBar("") +
      '<section class="sp-card sp-intro">' +
        '<p class="sp-kicker">Instruction</p>' +
        '<h1 class="sp-instruction">' + esc(INSTRUCTION) + "</h1>" +
        '<p class="sp-help">Change each sentence from the present to the simple past. Type the new sentence.</p>' +
        '<div class="sp-example">' +
          '<p class="sp-ex-label">Example</p>' +
          '<p class="sp-ex-from">' + esc(EXAMPLE.from) + "</p>" +
          '<p class="sp-ex-to">' + esc(EXAMPLE.to) + "</p>" +
        "</div>" +
        '<button type="button" class="sp-btn" id="sp-start">Start →</button>' +
      "</section>";
    document.getElementById("sp-start").onclick = function () { sfx("click"); start(); };
  }

  function show(animate) {
    locked = false;
    wrongOnThis = 0;
    var item = ITEMS[idx];
    var pct = Math.round((idx / ITEMS.length) * 100);
    app.innerHTML =
      topBar((idx + 1) + " / " + ITEMS.length) +
      '<div class="sp-progress" aria-hidden="true"><span style="width:' + pct + '%"></span></div>' +
      '<section class="sp-card sp-stage' + (animate && !reduceMotion() ? " is-entering" : "") + '" aria-label="Sentence ' + (idx + 1) + ' of ' + ITEMS.length + '">' +
        '<p class="sp-kicker">Simple past</p>' +
        '<p class="sp-from">' + esc(item.from) + "</p>" +
        '<form class="sp-form" id="sp-form" autocomplete="off">' +
          '<input type="text" class="sp-input" id="sp-input" placeholder="type the simple past sentence" aria-label="Simple past sentence" autocapitalize="off" autocorrect="off" spellcheck="false">' +
          '<button type="submit" class="sp-btn sp-check" id="sp-check">Check</button>' +
        "</form>" +
        '<p class="sp-feedback" id="sp-feedback" aria-live="polite">&nbsp;</p>' +
      "</section>";
    var form = document.getElementById("sp-form");
    form.onsubmit = function (e) { e.preventDefault(); submit(); };
    setTimeout(function () { var i = document.getElementById("sp-input"); if (i) i.focus(); }, 30);
  }

  function submit() {
    if (locked || animating) return;
    var input = document.getElementById("sp-input");
    var fb = document.getElementById("sp-feedback");
    var item = ITEMS[idx];
    var typed = input.value;
    if (!typed.trim()) { fb.textContent = "Write the sentence first."; fb.className = "sp-feedback is-bad"; return; }

    if (norm(typed) === norm(item.ans)) {
      locked = true;
      if (wrongOnThis === 0) firstTry++;
      sfx("correct");
      input.disabled = true;
      input.classList.add("is-right");
      document.getElementById("sp-check").disabled = true;
      fb.textContent = "Yes! " + item.ans;
      fb.className = "sp-feedback is-ok";
      later(advance, 1200);
      return;
    }
    wrongOnThis++;
    mistakes++;
    sfx("wrong");
    input.classList.add("is-wrong");
    later(function () { input.classList.remove("is-wrong"); }, 380);
    fb.textContent = wrongOnThis >= 2
      ? "Answer: " + item.ans
      : "Not quite. Check the past form of the verb.";
    fb.className = "sp-feedback is-bad";
    input.select();
  }

  function advance() {
    if (!locked || animating) return;
    idx++;
    if (idx >= ITEMS.length) return finish();
    animating = true;
    var stage = app.querySelector(".sp-stage");
    if (stage && !reduceMotion()) {
      stage.classList.add("is-leaving");
      later(function () { animating = false; show(true); }, 260);
    } else {
      animating = false;
      show(false);
    }
  }

  function stars() {
    if (mistakes === 0) return 3;
    if (mistakes <= 3) return 2;
    if (mistakes <= 6) return 1;
    return 0;
  }

  function finish() {
    phase = "done";
    var s = stars();
    sfx("win");
    try { if (window.LAStars) { if (!playRecorded) { LAStars.recordPlay(GAME_ID); playRecorded = true; } if (s > 0) LAStars.save(GAME_ID, s); } } catch (e) {}
    if (window.LAFinish) {
      var timeMs = LAFinish.stopTimer ? LAFinish.stopTimer() : 0;
      LAFinish.show({
        gameId: GAME_ID, score: firstTry, total: ITEMS.length, stars: s,
        accuracy: Math.round((firstTry / ITEMS.length) * 100), mistakes: mistakes, timeMs: timeMs,
        onAgain: start, onModes: function () { phase = "start"; renderStart(); }, backHref: "../", save: false
      });
      return;
    }
    app.innerHTML = topBar("") + '<section class="sp-card"><h1>Well done!</h1><p>' + firstTry + " of " + ITEMS.length + ' right the first time.</p><a class="sp-btn" href="../">Back to games</a></section>';
  }

  renderStart();
})();
