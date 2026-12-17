/* Word order questions · American English File Starter Unit 2B · writing version
 * One conversation per screen, as on the worksheet. Type each missing question
 * in the right word order, using the words in brackets.
 * Uses LAStars + LAFinish + LASfx when present.
 */
(function () {
  "use strict";

  var GAME_ID = "starter-2b-word-order-questions";
  var GAME_NAME = "Word order questions";
  var BACK = "../";

  // Each line: s = speaker, p = parts (text strings and {b: n} blanks).
  // Blank n: ans = the question to write, hint = the words to use.
  var CONVS = [
    {
      title: "Meeting with the baby",
      image: "https://cdn.imgurl.ir/uploads/z672370_1.png",
      blanks: [
        { ans: "Who is he?",    hint: "he / who / is" },
        { ans: "How old is he?", hint: "old / is / how / he" }
      ],
      lines: [
        { s: "Gill",  p: ["Hi Anna!"] },
        { s: "Anna",  p: ["Hello Gill. ", "How are you?"], note: "example" },
        { s: "Gill",  p: ["I'm fine, thanks. ", { b: 0 }] },
        { s: "Anna",  p: ["He's Sammy, my little boy."] },
        { s: "Gill",  p: [{ b: 1 }] },
        { s: "Anna",  p: ["He's one."] },
        { s: "Gill",  p: ["He's very nice."] }
      ]
    },
    {
      title: "At reception",
      image: "https://cdn.imgurl.ir/uploads/w472027_2.png",
      blanks: [
        { ans: "What's your first name?", hint: "your / first / what's / name" },
        { ans: "What's your last name?",  hint: "what's / last name / your" },
        { ans: "How do you spell it?",    hint: "spell / do / how / it / you" },
        { ans: "How old are you?",        hint: "you / old / are / how" }
      ],
      lines: [
        { s: "Woman", p: [{ b: 0 }] },
        { s: "Boy",   p: ["Henry."] },
        { s: "Woman", p: ["OK. ", { b: 1 }] },
        { s: "Boy",   p: ["Schultz."] },
        { s: "Woman", p: [{ b: 2 }] },
        { s: "Boy",   p: ["S-C-H-U-L-T-Z."] },
        { s: "Woman", p: ["Oh, yes. ", { b: 3 }] },
        { s: "Boy",   p: ["I'm 18."] },
        { s: "Woman", p: ["OK. That's fine."] }
      ]
    },
    {
      title: "On the phone",
      image: "https://cdn.imgurl.ir/uploads/866990_3.png",
      blanks: [
        { ans: "What's your address?",          hint: "your / address / what's" },
        { ans: "What's your zip code?",         hint: "zip code / what's / your" },
        { ans: "What's your home phone number?", hint: "home / what's / phone / your / number" },
        { ans: "What's your cell number?",      hint: "cell / your / number / what's" }
      ],
      lines: [
        { s: "Woman 1", p: [{ b: 0 }] },
        { s: "Woman 2", p: ["It's 72 Maple Street, Boston."] },
        { s: "Woman 1", p: [{ b: 1 }] },
        { s: "Woman 2", p: ["It's 02354."] },
        { s: "Woman 1", p: ["Thank you. ", { b: 2 }] },
        { s: "Woman 2", p: ["It's 617-555-7028."] },
        { s: "Woman 1", p: ["OK. ", { b: 3 }] },
        { s: "Woman 2", p: ["It's 781-555-3019."] }
      ]
    }
  ];
  var TOTAL = CONVS.reduce(function (n, c) { return n + c.blanks.length; }, 0);

  var app = document.getElementById("game-app");
  if (!app) return;

  var phase = "start";
  var ci = 0;                 // conversation index
  var values = [];            // typed text per blank of this conversation
  var state = [];             // per blank: null | "right" | "wrong"
  var tries = [];             // per blank: number of checks
  var firstTry = 0;           // blanks right on the first check (all conversations)
  var checked = false;
  var playRecorded = false;
  var timers = [];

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
  // compare ignoring capitals, punctuation, apostrophes and extra spaces
  function same(a, b) {
    var clean = function (x) {
      return String(x).toLowerCase().replace(/[’']/g, "").replace(/[?.!,]/g, "").replace(/\s+/g, " ").trim();
    };
    return clean(a) === clean(b);
  }

  /* ---------- flow ---------- */

  function startGame() {
    clearTimers();
    if (window.LAFinish) LAFinish.startTimer();
    firstTry = 0;
    playRecorded = false;
    ci = 0;
    startConv(false);
  }

  function startConv(animate) {
    var n = CONVS[ci].blanks.length;
    values = []; state = []; tries = [];
    for (var i = 0; i < n; i++) { values.push(""); state.push(null); tries.push(0); }
    checked = false;
    phase = "play";
    render(animate);
    var first = app.querySelector(".wo-input:not([disabled])");
    if (first && !reduceMotion()) first.focus();
  }

  function offset() {
    var n = 0;
    for (var k = 0; k < ci; k++) n += CONVS[k].blanks.length;
    return n;
  }

  function filledAll() {
    return values.every(function (v) { return String(v).trim() !== ""; });
  }

  function check() {
    if (checked || !filledAll()) return;
    var conv = CONVS[ci];
    var any = false;
    conv.blanks.forEach(function (b, i) {
      if (state[i] === "right") return;
      tries[i]++;
      if (same(values[i], b.ans)) {
        state[i] = "right";
        if (tries[i] === 1) firstTry++;
      } else {
        state[i] = "wrong";
        any = true;
      }
    });
    var allRight = state.every(function (s) { return s === "right"; });
    sfx(allRight ? "correct" : "wrong");
    if (allRight) {
      checked = true;
      render(false);
      later(nextConv, 1100);
      return;
    }
    checked = false;
    render(false);
    var firstWrong = app.querySelector(".wo-input.is-wrong");
    if (firstWrong) firstWrong.focus();
  }

  function nextConv() {
    if (ci >= CONVS.length - 1) { finish(); return; }
    ci++;
    phase = "between";
    render(false);
    later(function () { startConv(true); }, 350);
  }

  function stars() {
    if (firstTry === TOTAL) return 3;
    if (firstTry >= Math.round(TOTAL * 0.8)) return 2;
    if (firstTry >= Math.round(TOTAL * 0.5)) return 1;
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
        onModes: function () { phase = "start"; render(false); },
        backHref: BACK
      });
      return;
    }
    saveProgress(s);
    render(false);
  }

  /* ---------- views ---------- */

  function topBar(counter) {
    return (
      '<header class="wo-top">' +
      '<a class="wo-back" href="' + BACK + '" aria-label="Back to games">←</a>' +
      '<div class="wo-title"><span>Unit 2B · Questions</span><strong>' + esc(GAME_NAME) + "</strong></div>" +
      '<span class="wo-count">' + esc(counter || "") + "</span>" +
      "</header>"
    );
  }

  function renderStart() {
    app.innerHTML =
      topBar("") +
      '<section class="wo-intro">' +
      '<div class="wo-hero" aria-hidden="true">✍️</div>' +
      "<h1>" + esc(GAME_NAME) + "</h1>" +
      '<p class="wo-lede">Read each conversation. Write the missing questions in the right word order, using the words in brackets.</p>' +
      '<button type="button" class="wo-btn primary" id="wo-start">Start →</button>' +
      '<p class="wo-tip">Example: <strong>(you / how / are)</strong> → <strong>How are you?</strong></p>' +
      "</section>";
    document.getElementById("wo-start").onclick = startGame;
  }

  function blankHtml(conv, bi, locked) {
    var st = state[bi];
    var cls = "wo-input" + (st === "right" ? " is-right" : (st === "wrong" ? " is-wrong" : ""));
    var n = offset() + bi + 1;
    return (
      '<span class="wo-blankbox">' +
      '<span class="wo-num">' + n + "</span>" +
      '<input class="' + cls + '" type="text" data-b="' + bi + '" value="' + esc(values[bi]) + '"' +
      (st === "right" ? " disabled" : "") +
      ' autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Question ' + n + '" placeholder="(' + esc(conv.blanks[bi].hint) + ')">'  +
      "</span>"
    );
  }

  function lineHtml(conv, line) {
    var inner = line.p.map(function (part) {
      if (typeof part === "string") return esc(part);
      return blankHtml(conv, part.b);
    }).join("");
    var cls = "wo-line" + (line.note ? " is-example" : "");
    return (
      '<p class="' + cls + '"><span class="wo-who">' + esc(line.s) + "</span><span class=\"wo-text\">" + inner + "</span></p>"
    );
  }

  function render(animate) {
    if (phase === "start") return renderStart();
    if (phase === "done") return;
    var conv = CONVS[ci];
    var answered = 0;
    state.forEach(function (s) { if (s === "right") answered++; });
    var before = offset();
    var counter = (before + answered) + " / " + TOTAL;
    var pct = Math.round(((before + answered) / TOTAL) * 100);
    var msg;
    if (phase === "between") msg = "&nbsp;";
    else if (checked) msg = "All right! Next conversation…";
    else if (state.indexOf("wrong") !== -1) msg = "Some answers are not right. Check the red boxes and try again.";
    else msg = filledAll() ? "Ready? Tap Check." : "Write every question, then tap Check.";
    var isWrong = state.indexOf("wrong") !== -1 && !checked;
    app.innerHTML =
      topBar(counter) +
      '<div class="wo-progress" aria-hidden="true"><span style="width:' + pct + '%"></span></div>' +
      '<main class="wo-conv' + (animate && !reduceMotion() ? " is-entering" : "") + '">' +
      '<section class="wo-scene">' +
      '<img class="wo-img" src="' + esc(conv.image) + '" alt="" onerror="this.style.display=\'none\'">' +
      '<p class="wo-scene-title">' + esc(conv.title) + "</p>" +
      "</section>" +
      '<section class="wo-dialogue" aria-label="' + esc(conv.title) + '">' +
      conv.lines.map(function (l) { return lineHtml(conv, l); }).join("") +
      "</section>" +
      '<div class="wo-foot">' +
      '<p class="wo-feedback' + (isWrong ? " is-bad" : (checked ? " is-ok" : "")) + '" aria-live="polite">' + msg + "</p>" +
      (checked ? "" : '<button type="button" class="wo-btn primary" id="wo-check"' + (filledAll() ? "" : " disabled") + ">Check answers</button>") +
      "</div>" +
      "</main>";
    bind();
    if (animate && !reduceMotion()) {
      later(function () {
        var m = app.querySelector(".wo-conv.is-entering");
        if (m) m.classList.remove("is-entering");
      }, 450);
    }
  }

  function bind() {
    app.querySelectorAll(".wo-input").forEach(function (inp) {
      var bi = +inp.getAttribute("data-b");
      inp.oninput = function () {
        values[bi] = inp.value;
        if (state[bi] === "wrong") state[bi] = null;
        var btn = document.getElementById("wo-check");
        if (btn) btn.disabled = !filledAll();
      };
      inp.onkeydown = function (e) {
        if (e.key !== "Enter") return;
        e.preventDefault();
        var inputs = Array.prototype.slice.call(app.querySelectorAll(".wo-input:not([disabled])"));
        var pos = inputs.indexOf(inp);
        if (pos > -1 && pos < inputs.length - 1) inputs[pos + 1].focus();
        else check();
      };
    });
    var c = document.getElementById("wo-check");
    if (c) c.onclick = check;
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { render(false); });
  else render(false);
})();
