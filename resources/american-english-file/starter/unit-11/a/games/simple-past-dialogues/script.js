/* Simple past dialogues · American English File Starter Unit 11A.
 * One A and B exchange at a time. Write each missing verb in the simple past.
 */
(function () {
  "use strict";

  var GAME_ID = "starter-11a-simple-past-dialogues";
  var INSTRUCTION = "Complete the conversations with the verb in parentheses in the simple past.";

  // Each exchange: verb = the verb in parentheses. lines use {b:n} for blank n (numbered across the exchange).
  // answers[n] = what goes in blank n. The first exchange is the example.
  var EXCHANGES = [
    { verb: "play", lines: [
        { s: "A", p: [{ b: 0 }, " you ", { b: 1 }, " golf last weekend?"] },
        { s: "B", p: ["Yes, I ", { b: 2 }, " on Sunday."] } ],
      answers: ["did", "play", "played"] },
    { verb: "park", lines: [
        { s: "A", p: ["Where ", { b: 0 }, " you ", { b: 1 }, " the car?"] },
        { s: "B", p: ["I ", { b: 2 }, " it near the restaurant."] } ],
      answers: ["did", "park", "parked"] },
    { verb: "finish", lines: [
        { s: "A", p: [{ b: 0 }, " you ", { b: 1 }, " your homework?"] },
        { s: "B", p: ["No, I ", { b: 2 }, " it. It was very difficult."] } ],
      answers: ["did", "finish", "didn't finish"] },
    { verb: "study", lines: [
        { s: "A", p: ["What ", { b: 0 }, " you ", { b: 1 }, " in college?"] },
        { s: "B", p: ["I ", { b: 2 }, " economics."] } ],
      answers: ["did", "study", "studied"] },
    { verb: "like", lines: [
        { s: "A", p: [{ b: 0 }, " you ", { b: 1 }, " the concert?"] },
        { s: "B", p: ["No, I ", { b: 2 }, " it very much. The singers were terrible."] } ],
      answers: ["did", "like", "didn't like"] },
    { verb: "watch", lines: [
        { s: "A", p: [{ b: 0 }, " you ", { b: 1 }, " TV last night?"] },
        { s: "B", p: ["Yes, we ", { b: 2 }, " a very good show."] } ],
      answers: ["did", "watch", "watched"] },
    { verb: "close", lines: [
        { s: "A", p: [{ b: 0 }, " you ", { b: 1 }, " the door when you went out?"] },
        { s: "B", p: ["Of course I ", { b: 2 }, " it!"] } ],
      answers: ["did", "close", "closed"] },
    { verb: "cry", lines: [
        { s: "A", p: [{ b: 0 }, " you ", { b: 1 }, " at the end of the movie?"] },
        { s: "B", p: ["Yes, I ", { b: 2 }, " a lot!"] } ],
      answers: ["did", "cry", "cried"] },
    { verb: "arrive", lines: [
        { s: "A", p: ["What time ", { b: 0 }, " you ", { b: 1 }, " in Tokyo?"] },
        { s: "B", p: ["We ", { b: 2 }, " very late, about 1:00 a.m."] } ],
      answers: ["did", "arrive", "arrived"] }
  ];
  var TOTAL = EXCHANGES.length;

  var app = document.getElementById("game-app");
  if (!app) return;

  var idx = 0, firstTry = 0, mistakes = 0, wrongOnThis = 0, locked = false, animating = false;
  var timers = [], playRecorded = false;

  function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function sfx(name) { try { if (window.LASfx && LASfx[name]) LASfx[name](); } catch (e) {} }
  function reduceMotion() { return window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches; }
  function norm(s) {
    return String(s).toLowerCase().replace(/[’]/g, "'").replace(/\bdid not\b/g, "didn't").replace(/[.!?]+$/, "").replace(/\s+/g, " ").trim();
  }

  function topBar(counter) {
    return (
      '<header class="sp-top">' +
        '<a class="sp-back" href="../" aria-label="Back to games">←</a>' +
        '<div class="sp-title"><span>Unit 11A · Simple past</span><strong>Dialogues</strong></div>' +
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
        '<p class="sp-help">Work through the conversations one A and B exchange at a time.</p>' +
        '<button type="button" class="sp-btn" id="sp-start">Start →</button>' +
      "</section>";
    document.getElementById("sp-start").onclick = function () { sfx("click"); start(); };
  }

  function start() {
    clearTimers();
    idx = 0; firstTry = 0; mistakes = 0; playRecorded = false;
    try { if (window.LAFinish) LAFinish.startTimer(); } catch (e) {}
    show(false);
  }

  function lineHtml(line, offset) {
    var inner = line.p.map(function (x) {
      if (typeof x === "string") return esc(x);
      return '<input type="text" class="sp-blank-input" data-b="' + x.b + '" aria-label="Blank ' + (x.b + 1) + '" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off">';
    }).join("");
    return '<p class="sc-line"><span class="sc-who">' + esc(line.s) + ":</span> " + inner + "</p>";
  }

  function show(animate) {
    locked = false; wrongOnThis = 0;
    var ex = EXCHANGES[idx];
    app.innerHTML =
      topBar((idx + 1) + " / " + TOTAL) +
      '<div class="sp-progress" aria-hidden="true"><span style="width:' + Math.round((idx / TOTAL) * 100) + '%"></span></div>' +
      '<section class="sp-card sp-stage' + (animate && !reduceMotion() ? " is-entering" : "") + '" aria-label="Exchange ' + (idx + 1) + ' of ' + TOTAL + '">' +
        '<p class="sp-kicker">Exchange ' + (idx + 1) + (idx === 0 ? " · example" : "") + "</p>" +
        '<p class="sc-verb">(' + esc(ex.verb) + ")</p>" +
        '<div class="sc-convo">' + ex.lines.map(function (l) { return lineHtml(l); }).join("") + "</div>" +
        '<form class="sp-form" id="sp-form" autocomplete="off"><button type="submit" class="sp-btn sp-check" id="sp-check">Check</button></form>' +
        '<p class="sp-feedback" id="sp-feedback" aria-live="polite">&nbsp;</p>' +
      "</section>";
    document.getElementById("sp-form").onsubmit = function (e) { e.preventDefault(); submit(); };
    var inputs = app.querySelectorAll(".sp-blank-input");
    inputs.forEach(function (inp, i, all) {
      inp.addEventListener("keydown", function (e) {
        if (e.key !== "Enter") return;
        e.preventDefault();
        if (i < all.length - 1) all[i + 1].focus(); else submit();
      });
    });
    if (inputs[0]) setTimeout(function () { inputs[0].focus(); }, 30);
  }

  function typed() {
    return Array.prototype.map.call(app.querySelectorAll(".sp-blank-input"), function (i) { return i.value; });
  }

  function submit() {
    if (locked || animating) return;
    var ex = EXCHANGES[idx];
    var fb = document.getElementById("sp-feedback");
    var values = typed();
    if (values.some(function (v) { return !v.trim(); })) {
      fb.textContent = "Fill in every blank first."; fb.className = "sp-feedback is-bad"; return;
    }
    var inputs = app.querySelectorAll(".sp-blank-input");
    var ok = values.every(function (v, k) { return norm(v) === norm(ex.answers[k]); });
    if (ok) {
      locked = true;
      if (wrongOnThis === 0) firstTry++;
      sfx("correct");
      inputs.forEach(function (inp) { inp.disabled = true; inp.classList.add("is-right"); });
      document.getElementById("sp-check").disabled = true;
      fb.textContent = "Yes! " + ex.answers.join(" ");
      fb.className = "sp-feedback is-ok";
      later(advance, 1200);
      return;
    }
    wrongOnThis++; mistakes++;
    sfx("wrong");
    inputs.forEach(function (inp, k) {
      if (norm(values[k]) !== norm(ex.answers[k])) {
        inp.classList.add("is-wrong");
        later(function () { inp.classList.remove("is-wrong"); }, 380);
      }
    });
    fb.textContent = wrongOnThis >= 2 ? "Answer: " + ex.answers.join(" / ") : "Not quite. Check the blanks in red.";
    fb.className = "sp-feedback is-bad";
  }

  function advance() {
    if (!locked || animating) return;
    idx++;
    if (idx >= TOTAL) return finish();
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
    if (mistakes <= 2) return 2;
    if (mistakes <= 4) return 1;
    return 0;
  }

  function finish() {
    var s = stars();
    sfx("win");
    try { if (window.LAStars) { if (!playRecorded) { LAStars.recordPlay(GAME_ID); playRecorded = true; } if (s > 0) LAStars.save(GAME_ID, s); } } catch (e) {}
    if (window.LAFinish) {
      var timeMs = LAFinish.stopTimer ? LAFinish.stopTimer() : 0;
      LAFinish.show({
        gameId: GAME_ID, score: firstTry, total: TOTAL, stars: s,
        accuracy: Math.round((firstTry / TOTAL) * 100), mistakes: mistakes, timeMs: timeMs,
        onAgain: start, onModes: renderStart, backHref: "../", save: false
      });
      return;
    }
    app.innerHTML = topBar("") + '<section class="sp-card"><h1>Well done!</h1><p>' + firstTry + " of " + TOTAL + ' right the first time.</p><a class="sp-btn" href="../">Back to games</a></section>';
  }

  renderStart();
})();
