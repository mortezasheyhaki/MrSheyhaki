/* Do they like their job? · Tactics For Listening Basic Unit 6
 * One recording. Five people talk about their jobs. For each person, tap Yes
 * or No: do they like their job? Uses TFLUnit6Player + LAStars + LAFinish + LASfx.
 */
(function () {
  "use strict";

  var GAME_ID = "tfl-basic-u6-like-their-job";
  var GAME_NAME = "Do they like their job?";
  var UNIT = "Unit 6 · Basic";
  var BACK = "../../";
  var AUDIO = "https://cdn.imgurl.ir/uploads/g069391_.mp3";

  var COLUMNS = ["Yes", "No"];

  // correct column per person (0 = Yes, 1 = No), from the answer sheet
  var PEOPLE = [
    { name: "Person 1", correct: 1 },
    { name: "Person 2", correct: 0 },
    { name: "Person 3", correct: 0 },
    { name: "Person 4", correct: 0 },
    { name: "Person 5", correct: 1 }
  ];
  var TOTAL = PEOPLE.length;

  var app = document.getElementById("game-app");
  if (!app) return;

  var phase = "start";
  var picks = [];           // per person: chosen column or null
  var activeRow = 0;        // keyboard focus row on desktop
  var checked = false;
  var playRecorded = false;

  var player = window.TFLUnit6Player
    ? window.TFLUnit6Player.createTrackPlayer({
        src: AUDIO,
        rewindSec: 5,
        subtitle: "Listen, then choose Yes or No for each person"
      })
    : null;

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function sfx(name) {
    try { if (window.LASfx && typeof LASfx[name] === "function") LASfx[name](); } catch (e) {}
  }

  function stopAudio() {
    if (player) player.stop();
  }

  /* ---------- state ---------- */

  function answered() {
    var n = 0;
    picks.forEach(function (p) { if (p !== null) n++; });
    return n;
  }
  function score() {
    var n = 0;
    PEOPLE.forEach(function (p, i) { if (picks[i] === p.correct) n++; });
    return n;
  }
  function calcStars() {
    var s = score();
    if (s === TOTAL) return 3;
    if (s >= 4) return 2;
    if (s >= 3) return 1;
    return 0;
  }
  function buildMistakes() {
    var list = [];
    PEOPLE.forEach(function (person, i) {
      if (picks[i] !== person.correct) {
        list.push({
          prompt: person.name,
          yours: picks[i] != null ? COLUMNS[picks[i]] : "No answer",
          answer: COLUMNS[person.correct]
        });
      }
    });
    return list;
  }

  function saveProgress(stars) {
    if (!window.LAStars) return;
    if (!playRecorded) { LAStars.recordPlay(GAME_ID); playRecorded = true; }
    LAStars.save(GAME_ID, stars);
    try {
      if (typeof window.LAProgressSave === "function") {
        window.LAProgressSave({
          gameId: GAME_ID,
          gameName: GAME_NAME,
          category: "tactics-for-listening",
          unit: "basic-6",
          score: score(),
          maxScore: TOTAL,
          accuracy: Math.round((score() / TOTAL) * 100),
          completed: true,
          stars: stars
        });
      }
    } catch (e) {}
  }

  function startGame() {
    if (window.LAFinish) LAFinish.startTimer();
    picks = PEOPLE.map(function () { return null; });
    activeRow = 0;
    checked = false;
    playRecorded = false;
    stopAudio();
    phase = "play";
    render();
  }

  function pick(p, c, advanceRow) {
    if (checked || p < 0 || p >= TOTAL) return;
    picks[p] = c;
    activeRow = advanceRow ? Math.min(TOTAL - 1, p + 1) : p;
    sfx("click");
    syncPlayUI();
  }

  function check() {
    if (checked || answered() < TOTAL) return;
    checked = true;
    stopAudio();
    sfx(score() === TOTAL ? "correct" : "win");
    syncPlayUI();
  }

  function finish() {
    stopAudio();
    var stars = calcStars();
    saveProgress(stars);
    phase = "done";
    sfx("win");
    if (window.LAFinish) {
      var timeMs = LAFinish.stopTimer ? LAFinish.stopTimer() : 0;
      LAFinish.show({
        gameId: GAME_ID,
        score: score(),
        total: TOTAL,
        stars: stars,
        accuracy: Math.round((score() / TOTAL) * 100),
        mistakes: buildMistakes(),
        timeMs: timeMs,
        onAgain: startGame,
        onModes: function () { phase = "start"; render(); },
        backHref: BACK,
        save: false
      });
      return;
    }
    render();
  }

  /* ---------- views ---------- */

  function topBar(counter) {
    return (
      '<header class="lc-top">' +
      '<a class="lc-back" href="' + BACK + '" aria-label="Back to unit">←<span>Unit</span></a>' +
      '<div class="lc-top-center"><span class="lc-eyebrow">' + esc(UNIT) + "</span>" +
      "<strong>" + esc(GAME_NAME) + "</strong></div>" +
      '<span class="lc-counter" id="ju-counter">' + esc(counter || "") + "</span>" +
      "</header>"
    );
  }

  function cellHtml(p, c) {
    var person = PEOPLE[p];
    var cls = "ju-cell";
    var mark = "";
    if (checked) {
      if (c === person.correct) { cls += " is-right"; mark = "✓"; }
      else if (c === picks[p]) { cls += " is-wrong"; mark = "✕"; }
      else { cls += " is-idle"; }
    } else if (picks[p] === c) {
      cls += " is-selected";
      mark = "✓";
    }
    return (
      '<button type="button" class="' + cls + '" data-p="' + p + '" data-c="' + c + '"' +
      (checked ? " disabled" : "") + ' aria-label="' + esc(person.name + ": " + COLUMNS[c]) + '"' +
      ' aria-pressed="' + (picks[p] === c ? "true" : "false") + '">' +
      '<span class="ju-dot" aria-hidden="true">' + mark + "</span>" +
      "</button>"
    );
  }

  function tableHtml() {
    var head =
      '<div class="ju-row ju-head" role="row">' +
      '<span class="ju-name" role="columnheader"></span>' +
      COLUMNS.map(function (label) {
        return '<span class="ju-col" role="columnheader">' + esc(label) + "</span>";
      }).join("") +
      "</div>";
    var rows = PEOPLE.map(function (person, p) {
      var rowCls = "ju-row";
      if (!checked && p === activeRow) rowCls += " is-active-row";
      if (checked) rowCls += picks[p] === person.correct ? " is-row-right" : " is-row-wrong";
      return (
        '<div class="' + rowCls + '" data-row="' + p + '" role="row">' +
        '<span class="ju-name" role="rowheader">' + esc(person.name) + "</span>" +
        COLUMNS.map(function (_l, c) { return cellHtml(p, c); }).join("") +
        "</div>"
      );
    }).join("");
    return '<div class="ju-table" role="table" aria-label="Do they like their job?">' + head + rows + "</div>";
  }

  function footInnerHtml(idPrefix) {
    if (checked) {
      var s = score();
      return (
        '<span class="ju-foot-text ' + (s === TOTAL ? "is-ok" : "") + '">You got ' + s + " of " + TOTAL + " right.</span>" +
        '<button type="button" class="mon-next" data-action="results" id="' + idPrefix + '-results">See results →</button>'
      );
    }
    if (answered() === TOTAL) {
      return (
        '<span class="ju-foot-text">All five answered.</span>' +
        '<button type="button" class="mon-next" data-action="check" id="' + idPrefix + '-check">Check answers</button>'
      );
    }
    return (
      '<span class="ju-foot-text">Answered ' + answered() + " of " + TOTAL +
      ". Tap a column for each person.</span>"
    );
  }

  function syncPlayUI() {
    var counter = document.getElementById("ju-counter");
    if (counter) counter.textContent = answered() + " / " + TOTAL;

    PEOPLE.forEach(function (person, p) {
      var row = app.querySelector('.ju-row[data-row="' + p + '"]');
      if (row) {
        row.classList.toggle("is-active-row", !checked && p === activeRow);
        row.classList.toggle("is-row-right", checked && picks[p] === person.correct);
        row.classList.toggle("is-row-wrong", checked && picks[p] !== person.correct);
      }
      for (var c = 0; c < COLUMNS.length; c++) {
        var btn = app.querySelector('.ju-cell[data-p="' + p + '"][data-c="' + c + '"]');
        if (!btn) continue;
        var dot = btn.querySelector(".ju-dot");
        btn.classList.remove("is-selected", "is-right", "is-wrong", "is-idle");
        btn.disabled = checked;
        btn.setAttribute("aria-pressed", picks[p] === c ? "true" : "false");
        if (checked) {
          if (c === person.correct) { btn.classList.add("is-right"); if (dot) dot.textContent = "✓"; }
          else if (c === picks[p]) { btn.classList.add("is-wrong"); if (dot) dot.textContent = "✕"; }
          else { btn.classList.add("is-idle"); if (dot) dot.textContent = ""; }
        } else if (picks[p] === c) {
          btn.classList.add("is-selected");
          if (dot) dot.textContent = "✓";
        } else if (dot) {
          dot.textContent = "";
        }
      }
    });

    var df = document.getElementById("ju-foot-desktop");
    var mf = document.getElementById("ju-foot-mobile");
    if (df) df.innerHTML = footInnerHtml("jud");
    if (mf) mf.innerHTML = footInnerHtml("jum");
    bindFootActions();
  }

  function bindFootActions() {
    app.querySelectorAll('[data-action="check"]').forEach(function (b) { b.onclick = check; });
    app.querySelectorAll('[data-action="results"]').forEach(function (b) { b.onclick = finish; });
  }

  function renderStart() {
    app.innerHTML =
      topBar("") +
      '<section class="lc-intro">' +
      '<div class="lc-intro-main">' +
      '<div class="lc-hero-icon" aria-hidden="true">💼</div>' +
      "<h1>" + esc(GAME_NAME) + "</h1>" +
      '<p class="lc-intro-lede">Five people talk about their jobs. Listen, then say whether each person likes their job.</p>' +
      '<div class="lc-start-row"><button type="button" class="lc-btn primary" id="ju-start">Start listening →</button></div>' +
      "</div>" +
      '<ol class="lc-steps">' +
      '<li><span class="tip-num">1</span><span>Tap <strong>Play</strong> to hear the recording</span></li>' +
      '<li><span class="tip-num">2</span><span>Tap one column for <strong>each person</strong></span></li>' +
      '<li><span class="tip-num">3</span><span>Check your answers</span></li>' +
      "</ol></section>";
    document.getElementById("ju-start").onclick = startGame;
  }

  function renderPlay() {
    var counter = answered() + " / " + TOTAL;
    app.innerHTML =
      topBar(counter) +
      '<main class="ju-main">' +
        '<div class="ju-deck">' +
          '<div class="mon-listen tfl-sticky-listen" id="ju-listen"></div>' +
          '<div class="ju-foot ju-desktop-foot" id="ju-foot-desktop">' + footInnerHtml("jud") + "</div>" +
          '<span class="lc-kbd">Shortcuts: <kbd>Space</kbd>/<kbd>R</kbd> play · <kbd>←</kbd>/<kbd>→</kbd> seek · <kbd>↑</kbd>/<kbd>↓</kbd> person · <kbd>Y</kbd>/<kbd>N</kbd> choose · <kbd>Enter</kbd> check</span>' +
        "</div>" +
        tableHtml() +
        '<div class="ju-foot ju-mobile-foot" id="ju-foot-mobile">' + footInnerHtml("jum") + "</div>" +
      "</main>";

    var listenHost = document.getElementById("ju-listen");
    if (player && listenHost) player.mount(listenHost);

    app.querySelectorAll(".ju-cell").forEach(function (b) {
      b.onclick = function () { pick(+b.getAttribute("data-p"), +b.getAttribute("data-c"), false); };
    });
    bindFootActions();
  }

  function renderDone() {
    var s = score();
    var stars = calcStars();
    var headline = stars === 3 ? "Perfect!" : stars >= 2 ? "Great job!" : "Keep practising!";
    app.innerHTML =
      topBar("") +
      '<section class="lc-done"><div class="lc-result">' +
      '<div class="lc-ring" style="--p:' + Math.round((s / TOTAL) * 100) + '" aria-hidden="true"><div class="lc-ring-inner">' +
      '<span class="lc-ring-score">' + s + "</span>" +
      '<span class="lc-ring-of">of ' + TOTAL + "</span></div></div>" +
      '<div class="lc-star-row" aria-label="' + stars + ' of 3 stars">' +
      '<span class="star' + (stars >= 1 ? " filled" : "") + '">★</span>' +
      '<span class="star' + (stars >= 2 ? " filled" : "") + '">★</span>' +
      '<span class="star' + (stars >= 3 ? " filled" : "") + '">★</span>' +
      "</div>" +
      "<h1>" + headline + "</h1>" +
      "<p>You got " + s + " of " + TOTAL + " people right.</p>" +
      '<div class="lc-done-actions">' +
      '<button type="button" class="lc-btn primary" id="ju-again">Play again</button>' +
      '<a class="lc-btn secondary" href="' + BACK + '">Back to unit</a>' +
      "</div></div></section>";
    document.getElementById("ju-again").onclick = startGame;
  }

  function render() {
    if (phase === "start") renderStart();
    else if (phase === "play") renderPlay();
    else renderDone();
  }

  document.addEventListener("keydown", function (e) {
    if (phase !== "play") return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var k = e.key.toLowerCase();
    if (k === "r" || (k === " " && !(document.activeElement && document.activeElement.tagName === "INPUT"))) {
      e.preventDefault();
      if (player) player.toggle();
      return;
    }
    if (k === "arrowleft") { e.preventDefault(); if (player) player.nudge(-5); return; }
    if (k === "arrowright") { e.preventDefault(); if (player) player.nudge(5); return; }
    if (!checked) {
      if (k === "arrowup") { e.preventDefault(); activeRow = Math.max(0, activeRow - 1); syncPlayUI(); return; }
      if (k === "arrowdown") { e.preventDefault(); activeRow = Math.min(TOTAL - 1, activeRow + 1); syncPlayUI(); return; }
      if (k === "1" || k === "y") { e.preventDefault(); pick(activeRow, 0, true); return; }
      if (k === "2" || k === "n") { e.preventDefault(); pick(activeRow, 1, true); return; }
    }
    if (k === "enter") {
      if (!checked && answered() === TOTAL) { e.preventDefault(); check(); }
      else if (checked) { e.preventDefault(); finish(); }
    }
  });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && player) player.pause();
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", render);
  } else {
    render();
  }
})();
