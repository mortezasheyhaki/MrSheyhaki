/* Simple past conversations · American English File Starter Unit 11A · exercise b.
 * Three parts, one at a time: + positive, - negative, ? questions.
 * Each part shows its instruction first.
 */
(function () {
  "use strict";

  var GAME_ID = "starter-11a-simple-past-conversations";
  var INSTRUCTION = "Complete the conversations with the verb in parentheses in the simple past +, −, or ?.";
  var EXAMPLE = [
    { s: "A", t: "Did you play golf last weekend?" },
    { s: "B", t: "Yes, I played on Saturday." }
  ];

  // parts: each item has lines (speaker + text). {b:n} = blank n, with answers[n] to write.
  var PARTS = [
    { id: "pos", sym: "+", title: "Positive answers",
      help: "Write the simple past form of the verb in brackets. Use the verb as a past-tense statement.",
      items: [
        { verb: "park",    lines: [{ s: "B", p: ["I ", { b: 0 }, " it near the restaurant."] }],   answers: ["parked"] },
        { verb: "study",   lines: [{ s: "B", p: ["I ", { b: 0 }, " economics."] }],                answers: ["studied"] },
        { verb: "watch",   lines: [{ s: "B", p: ["Yes, we ", { b: 0 }, " a very good show."] }],   answers: ["watched"] },
        { verb: "close",   lines: [{ s: "B", p: ["Of course I ", { b: 0 }, " it!"] }],             answers: ["closed"] },
        { verb: "cry",     lines: [{ s: "B", p: ["Yes, I ", { b: 0 }, " a lot!"] }],               answers: ["cried"] },
        { verb: "arrive",  lines: [{ s: "B", p: ["We ", { b: 0 }, " very late, about 1:00 a.m."] }], answers: ["arrived"] }
      ] },
    { id: "neg", sym: "−", title: "Negative answers",
      help: "Write the negative simple past: didn’t + the base form of the verb.",
      items: [
        { verb: "finish", lines: [{ s: "B", p: ["No, I ", { b: 0 }, " it. It was very difficult."] }], answers: ["didn't finish"] },
        { verb: "like",   lines: [{ s: "B", p: ["No, I ", { b: 0 }, " it very much. The singers were terrible."] }], answers: ["didn't like"] }
      ] },
    { id: "q", sym: "?", title: "Questions",
      help: "Write the question: did + subject + the base form of the verb.",
      items: [
        { verb: "park",   lines: [{ s: "A", p: ["Where ", { b: 0 }, " you ", { b: 1 }, " the car?"] }],   answers: ["did", "park"] },
        { verb: "finish", lines: [{ s: "A", p: [{ b: 0 }, " you ", { b: 1 }, " your homework?"] }],        answers: ["did", "finish"] },
        { verb: "study",  lines: [{ s: "A", p: ["What ", { b: 0 }, " you ", { b: 1 }, " in college?"] }], answers: ["did", "study"] },
        { verb: "like",   lines: [{ s: "A", p: [{ b: 0 }, " you ", { b: 1 }, " the concert?"] }],        answers: ["did", "like"] },
        { verb: "watch",  lines: [{ s: "A", p: [{ b: 0 }, " you ", { b: 1 }, " TV last night?"] }],     answers: ["did", "watch"] },
        { verb: "close",  lines: [{ s: "A", p: [{ b: 0 }, " you ", { b: 1 }, " the door when you went out?"] }], answers: ["did", "close"] },
        { verb: "cry",    lines: [{ s: "A", p: [{ b: 0 }, " you ", { b: 1 }, " at the end of the movie?"] }], answers: ["did", "cry"] },
        { verb: "arrive", lines: [{ s: "A", p: ["What time ", { b: 0 }, " you ", { b: 1 }, " in Tokyo?"] }], answers: ["did", "arrive"] }
      ] }
  ];

  var TOTAL = PARTS.reduce(function (n, p) { return n + p.items.length; }, 0);

  var app = document.getElementById("game-app");
  if (!app) return;

  var phase = "start";     // start | intro | item | done
  var partIdx = 0, itemIdx = 0;
  var firstTry = 0, mistakes = 0, wrongOnItem = 0, locked = false, animating = false;
  var timers = [], playRecorded = false;

  function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function sfx(name) { try { if (window.LASfx && LASfx[name]) LASfx[name](); } catch (e) {} }
  function reduceMotion() { return window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches; }
  // compare ignoring capitals, apostrophe style, the final punctuation mark, and "did not" = "didn't"
  function norm(s) {
    return String(s).toLowerCase().replace(/[’]/g, "'").replace(/\bdid not\b/g, "didn't").replace(/[.!?]+$/, "").replace(/\s+/g, " ").trim();
  }

  function part() { return PARTS[partIdx]; }
  function item() { return part().items[itemIdx]; }
  function overall() {
    var n = 0;
    for (var k = 0; k < partIdx; k++) n += PARTS[k].items.length;
    return n + itemIdx;
  }

  function topBar(counter) {
    return (
      '<header class="sp-top">' +
        '<a class="sp-back" href="../" aria-label="Back to games">←</a>' +
        '<div class="sp-title"><span>Unit 11A · Simple past</span><strong>Conversations</strong></div>' +
        '<span class="sp-count">' + esc(counter || "") + "</span>" +
      "</header>"
    );
  }

  function renderStart() {
    app.innerHTML =
      topBar("") +
      '<section class="sp-card sp-intro">' +
        '<p class="sp-kicker">Instruction</p>' +
        '<h1 class="sp-instruction">' + esc(INSTRUCTION) + "</h1>" +
        '<div class="sp-example">' +
          '<p class="sp-ex-label">Example</p>' +
          EXAMPLE.map(function (l) { return '<p class="sp-ex-line"><strong>' + l.s + ":</strong> " + esc(l.t) + "</p>"; }).join("") +
        "</div>" +
        '<button type="button" class="sp-btn" id="sp-start">Start →</button>' +
      "</section>";
    document.getElementById("sp-start").onclick = function () { sfx("click"); start(); };
  }

  function start() {
    clearTimers();
    partIdx = 0; itemIdx = 0; firstTry = 0; mistakes = 0;
    playRecorded = false;
    try { if (window.LAFinish) LAFinish.startTimer(); } catch (e) {}
    showPartIntro(false);
  }

  function showPartIntro(animate) {
    phase = "intro";
    var p = part();
    app.innerHTML =
      topBar("Part " + (partIdx + 1) + " / " + PARTS.length) +
      '<div class="sp-progress" aria-hidden="true"><span style="width:' + Math.round((overall() / TOTAL) * 100) + '%"></span></div>' +
      '<section class="sp-card sp-intro' + (animate && !reduceMotion() ? " is-entering" : "") + '">' +
        '<p class="sp-sym" aria-hidden="true">' + p.sym + "</p>" +
        '<p class="sp-kicker">Part ' + (partIdx + 1) + " · " + p.items.length + " items</p>" +
        '<h1 class="sp-instruction">' + esc(p.title) + "</h1>" +
        '<p class="sp-help">' + esc(p.help) + "</p>" +
        '<button type="button" class="sp-btn" id="sp-go">Start part ' + (partIdx + 1) + " →</button>" +
      "</section>";
    document.getElementById("sp-go").onclick = function () { sfx("click"); itemIdx = 0; showItem(false); };
  }

  function lineHtml(it, withInputs) {
    return it.lines.map(function (line) {
      var inner = line.p.map(function (x) {
        if (typeof x === "string") return esc(x);
        return '<input type="text" class="sp-blank-input" data-b="' + x.b + '" aria-label="Blank ' + (x.b + 1) + '" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off">';
      }).join("");
      return '<p class="sc-line"><span class="sc-who">' + esc(line.s) + ":</span> " + inner + "</p>";
    }).join("");
  }

  function showItem(animate) {
    phase = "item";
    locked = false;
    wrongOnItem = 0;
    var it = item();
    app.innerHTML =
      topBar((overall() + 1) + " / " + TOTAL) +
      '<div class="sp-progress" aria-hidden="true"><span style="width:' + Math.round((overall() / TOTAL) * 100) + '%"></span></div>' +
      '<section class="sp-card sp-stage' + (animate && !reduceMotion() ? " is-entering" : "") + '" aria-label="Item">' +
        '<p class="sp-kicker">' + esc(part().sym + " " + part().title) + "</p>" +
        '<p class="sc-verb">(' + esc(it.verb) + ")</p>" +
        '<div class="sc-convo">' + lineHtml(it) + "</div>" +
        '<form class="sp-form" id="sp-form" autocomplete="off"><button type="submit" class="sp-btn sp-check" id="sp-check">Check</button></form>' +
        '<p class="sp-feedback" id="sp-feedback" aria-live="polite">&nbsp;</p>' +
      "</section>";
    document.getElementById("sp-form").onsubmit = function (e) { e.preventDefault(); submit(); };
    var first = app.querySelector(".sp-blank-input");
    if (first) setTimeout(function () { first.focus(); }, 30);
    app.querySelectorAll(".sp-blank-input").forEach(function (inp, i, all) {
      inp.addEventListener("keydown", function (e) {
        if (e.key === "Enter") { e.preventDefault(); if (i < all.length - 1) all[i + 1].focus(); else submit(); }
      });
    });
  }

  function submit() {
    if (locked || animating) return;
    var it = item();
    var inputs = Array.prototype.slice.call(app.querySelectorAll(".sp-blank-input"));
    var fb = document.getElementById("sp-feedback");
    if (inputs.some(function (i) { return !i.value.trim(); })) {
      fb.textContent = "Fill in every blank first."; fb.className = "sp-feedback is-bad"; return;
    }
    var ok = inputs.every(function (inp, i) { return norm(inp.value) === norm(it.answers[i]); });
    if (ok) {
      locked = true;
      if (wrongOnItem === 0) firstTry++;
      sfx("correct");
      inputs.forEach(function (inp) { inp.disabled = true; inp.classList.add("is-right"); });
      document.getElementById("sp-check").disabled = true;
      fb.textContent = "Yes! " + it.answers.join(" ");
      fb.className = "sp-feedback is-ok";
      later(advance, 1200);
      return;
    }
    wrongOnItem++; mistakes++;
    sfx("wrong");
    inputs.forEach(function (inp, i) {
      if (norm(inp.value) !== norm(it.answers[i])) {
        inp.classList.add("is-wrong");
        later(function () { inp.classList.remove("is-wrong"); }, 380);
      }
    });
    fb.textContent = wrongOnItem >= 2 ? "Answer: " + it.answers.join(" ") : "Not quite. Check the past form of the verb.";
    fb.className = "sp-feedback is-bad";
  }

  function advance() {
    if (!locked || animating) return;
    itemIdx++;
    if (itemIdx >= part().items.length) {
      partIdx++;
      if (partIdx >= PARTS.length) return finish();
      return showPartIntro(true);
    }
    animating = true;
    var stage = app.querySelector(".sp-stage");
    if (stage && !reduceMotion()) {
      stage.classList.add("is-leaving");
      later(function () { animating = false; showItem(true); }, 260);
    } else {
      animating = false;
      showItem(false);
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
        gameId: GAME_ID, score: firstTry, total: TOTAL, stars: s,
        accuracy: Math.round((firstTry / TOTAL) * 100), mistakes: mistakes, timeMs: timeMs,
        onAgain: start, onModes: function () { phase = "start"; renderStart(); }, backHref: "../", save: false
      });
      return;
    }
    app.innerHTML = topBar("") + '<section class="sp-card"><h1>Well done!</h1><p>' + firstTry + " of " + TOTAL + ' right the first time.</p><a class="sp-btn" href="../">Back to games</a></section>';
  }

  renderStart();
})();
