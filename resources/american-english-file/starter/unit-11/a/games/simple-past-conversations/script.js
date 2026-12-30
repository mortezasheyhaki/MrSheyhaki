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

  var phase = "start";     // start | intro | part | done
  var partIdx = 0;
  var done = [];           // per part: array of booleans, one per item
  var checks = [];         // per part: array of check counts, one per item
  var firstTry = 0, mistakes = 0, locked = false;
  var playRecorded = false;

  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function sfx(name) { try { if (window.LASfx && LASfx[name]) LASfx[name](); } catch (e) {} }
  function reduceMotion() { return window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches; }
  // compare ignoring capitals, apostrophe style, the final punctuation mark, and "did not" = "didn't"
  function norm(s) {
    return String(s).toLowerCase().replace(/[’]/g, "'").replace(/\bdid not\b/g, "didn't").replace(/[.!?]+$/, "").replace(/\s+/g, " ").trim();
  }
  function part() { return PARTS[partIdx]; }

  function topBar(counter) {
    return (
      '<header class="sp-top">' +
        '<a class="sp-back" href="../" aria-label="Back to games">←</a>' +
        '<div class="sp-title"><span>Unit 11A · Simple past</span><strong>Conversations</strong></div>' +
        '<span class="sp-count">' + esc(counter || "") + "</span>" +
      "</header>"
    );
  }

  function overallProgress() {
    var total = 0, got = 0;
    PARTS.forEach(function (p, pi) {
      p.items.forEach(function (_it, ii) {
        total++;
        if (done[pi] && done[pi][ii]) got++;
      });
    });
    return { got: got, total: total };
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
    partIdx = 0; firstTry = 0; mistakes = 0; playRecorded = false;
    done = PARTS.map(function (p) { return p.items.map(function () { return false; }); });
    checks = PARTS.map(function (p) { return p.items.map(function () { return 0; }); });
    try { if (window.LAFinish) LAFinish.startTimer(); } catch (e) {}
    showPartIntro(false);
  }

  function showPartIntro(animate) {
    phase = "intro";
    var p = part();
    var prog = overallProgress();
    app.innerHTML =
      topBar("Part " + (partIdx + 1) + " / " + PARTS.length) +
      '<div class="sp-progress" aria-hidden="true"><span style="width:' + Math.round((prog.got / prog.total) * 100) + '%"></span></div>' +
      '<section class="sp-card sp-intro' + (animate && !reduceMotion() ? " is-entering" : "") + '">' +
        '<p class="sp-sym" aria-hidden="true">' + p.sym + "</p>" +
        '<p class="sp-kicker">Part ' + (partIdx + 1) + " · " + p.items.length + " items</p>" +
        '<h1 class="sp-instruction">' + esc(p.title) + "</h1>" +
        '<p class="sp-help">' + esc(p.help) + "</p>" +
        '<button type="button" class="sp-btn" id="sp-go">Start part ' + (partIdx + 1) + " →</button>" +
      "</section>";
    document.getElementById("sp-go").onclick = function () { sfx("click"); showPart(false); };
  }

  function itemHtml(it, pi, ii) {
    var isDone = done[pi][ii];
    var lines = it.lines.map(function (line) {
      var inner = line.p.map(function (x) {
        if (typeof x === "string") return esc(x);
        return '<input type="text" class="sp-blank-input" data-i="' + ii + '" data-b="' + x.b + '" aria-label="Item ' + (ii + 1) + ", blank " + (x.b + 1) + '" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off"' + (isDone ? " disabled" : "") + ">";
      }).join("");
      return '<p class="sc-line"><span class="sc-who">' + esc(line.s) + ":</span> " + inner + "</p>";
    }).join("");
    return (
      '<div class="sc-item' + (isDone ? " is-done" : "") + '" data-item="' + ii + '">' +
        '<p class="sc-num">' + (ii + 1) + '</p>' +
        '<div class="sc-body"><p class="sc-verb">(' + esc(it.verb) + ")</p>" +
        '<div class="sc-convo">' + lines + "</div></div>" +
      "</div>"
    );
  }

  function showPart(animate) {
    phase = "part";
    locked = false;
    var p = part();
    var prog = overallProgress();
    var allDone = done[partIdx].every(function (d) { return d; });
    var isLast = partIdx >= PARTS.length - 1;
    var button = allDone
      ? '<button type="submit" class="sp-btn sp-check" id="sp-next">' + (isLast ? "See results →" : "Next part →") + "</button>"
      : '<button type="submit" class="sp-btn sp-check" id="sp-check">Check part</button>';
    app.innerHTML =
      topBar("Part " + (partIdx + 1) + " / " + PARTS.length) +
      '<div class="sp-progress" aria-hidden="true"><span style="width:' + Math.round((prog.got / prog.total) * 100) + '%"></span></div>' +
      '<section class="sp-part' + (animate && !reduceMotion() ? " is-entering" : "") + '" aria-label="' + esc(p.title) + '">' +
        '<div class="sp-part-head"><span class="sp-part-sym" aria-hidden="true">' + p.sym + "</span>" +
          '<div><p class="sp-kicker">Part ' + (partIdx + 1) + "</p><h2 class=\"sp-part-title\">" + esc(p.title) + "</h2></div></div>" +
        '<div class="sp-items">' + p.items.map(function (it, ii) { return itemHtml(it, partIdx, ii); }).join("") + "</div>" +
        '<form class="sp-form sp-part-foot" id="sp-form" autocomplete="off">' +
          '<p class="sp-feedback" id="sp-feedback" aria-live="polite">&nbsp;</p>' + button +
        "</form>" +
      "</section>";
    document.getElementById("sp-form").onsubmit = function (e) {
      e.preventDefault();
      if (document.getElementById("sp-next")) nextPart(); else checkPart();
    };
    var inputs = app.querySelectorAll(".sp-blank-input:not([disabled])");
    inputs.forEach(function (inp, i, all) {
      inp.addEventListener("keydown", function (e) {
        if (e.key !== "Enter") return;
        e.preventDefault();
        if (i < all.length - 1) all[i + 1].focus(); else checkPart();
      });
    });
    if (inputs[0]) setTimeout(function () { inputs[0].focus(); }, 30);
  }

  function itemAnswers(pi, ii) {
    var it = PARTS[pi].items[ii];
    return it.answers;
  }

  // read what the student typed for one item, one value per blank
  function typedFor(pi, ii) {
    var inputs = app.querySelectorAll('.sp-blank-input[data-i="' + ii + '"]');
    return Array.prototype.map.call(inputs, function (i) { return i.value; });
  }

  function checkPart() {
    if (locked) return;
    var fb = document.getElementById("sp-feedback");
    var pi = partIdx;
    var items = part().items;
    // every blank must be filled before checking
    var empty = items.some(function (_it, ii) {
      if (done[pi][ii]) return false;
      return typedFor(pi, ii).some(function (v) { return !v.trim(); });
    });
    if (empty) { fb.textContent = "Fill in every blank first."; fb.className = "sp-feedback is-bad"; return; }

    var wrong = 0;
    items.forEach(function (it, ii) {
      if (done[pi][ii]) return;
      checks[pi][ii]++;
      var typed = typedFor(pi, ii);
      var ok = typed.every(function (v, k) { return norm(v) === norm(it.answers[k]); });
      var row = app.querySelector('.sc-item[data-item="' + ii + '"]');
      if (ok) {
        done[pi][ii] = true;
        if (checks[pi][ii] === 1) firstTry++;
        app.querySelectorAll('.sp-blank-input[data-i="' + ii + '"]').forEach(function (inp) {
          inp.disabled = true; inp.classList.remove("is-wrong"); inp.classList.add("is-right");
        });
        if (row) { row.classList.add("is-done"); }
      } else {
        wrong++; mistakes++;
        app.querySelectorAll('.sp-blank-input[data-i="' + ii + '"]').forEach(function (inp, k) {
          if (norm(inp.value) !== norm(it.answers[k])) {
            inp.classList.add("is-wrong");
          }
        });
        if (row) { row.classList.add("is-wrong"); }
      }
    });

    var allDone = done[pi].every(function (d) { return d; });
    if (allDone) {
      sfx("correct");
      fb.textContent = "All correct! Well done.";
      fb.className = "sp-feedback is-ok";
    } else {
      sfx("wrong");
      fb.textContent = wrong + (wrong === 1 ? " answer is" : " answers are") + " not right. Check the red blanks.";
      fb.className = "sp-feedback is-bad";
    }
    // refresh the progress bar and the button without losing typed values
    refreshButtonAndProgress(allDone);
  }

  function refreshButtonAndProgress(allDone) {
    var prog = overallProgress();
    var bar = app.querySelector(".sp-progress span");
    if (bar) bar.style.width = Math.round((prog.got / prog.total) * 100) + "%";
    var btn = document.getElementById("sp-check") || document.getElementById("sp-next");
    if (!btn) return;
    if (allDone) {
      var isLast = partIdx >= PARTS.length - 1;
      btn.id = "sp-next";
      btn.textContent = isLast ? "See results →" : "Next part →";
      btn.onclick = null;
    }
  }

  function nextPart() {
    partIdx++;
    if (partIdx >= PARTS.length) return finish();
    showPartIntro(true);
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

  // the Next part button is wired by submit (form), so no separate click handler is needed
  renderStart();
})();
