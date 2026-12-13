/* Job updates · Tactics For Listening Basic Unit 6
 * One recording. Eight people talk about their work. For each person, tap the
 * column that is correct: has the same job, has a new job, or isn't working now.
 * Uses LAStars + LAFinish + LASfx when present.
 */
(function () {
  "use strict";

  var GAME_ID = "tfl-basic-u6-job-updates";
  var GAME_NAME = "Job updates";
  var UNIT = "Unit 6 · Basic";
  var BACK = "../../";
  var AUDIO = "https://cdn.imgurl.ir/uploads/s549745_.mp3";

  var COLUMNS = ["Has the same job", "Has a new job", "Isn't working now"];
  var SHORT = ["Same job", "New job", "Not working"];

  // correct column per person (0 = same job, 1 = new job, 2 = not working)
  var PEOPLE = [
    { name: "Ryan", correct: 0 },
    { name: "Bridget", correct: 1 },
    { name: "Jake", correct: 2 },
    { name: "Marie", correct: 0 },
    { name: "Suzanne", correct: 1 },
    { name: "Rose", correct: 2 },
    { name: "Patrick", correct: 1 },
    { name: "Alison", correct: 0 }
  ];
  var TOTAL = PEOPLE.length;

  var app = document.getElementById("game-app");
  if (!app) return;

  var phase = "start";
  var picks = [];           // per person: chosen column or null
  var checked = false;
  var playRecorded = false;
  var playing = false;
  var audioError = false;
  var audio = null;

  var PLAY_ICON = '<span class="mon-play-tri" aria-hidden="true"></span>';
  var BARS_ICON = '<span class="mon-play-bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>';
  var ALERT_ICON = '<span class="mon-play-alert" aria-hidden="true">!</span>';

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function sfx(name) {
    try { if (window.LASfx && typeof LASfx[name] === "function") LASfx[name](); } catch (e) {}
  }

  /* ---------- audio: one recording for the whole game ---------- */

  function stopAudio() {
    playing = false;
    if (audio) { try { audio.pause(); audio.currentTime = 0; } catch (e) {} }
  }

  function play() {
    if (typeof window.Audio !== "function") return;
    stopAudio();
    audioError = false;
    audio = new Audio(AUDIO);
    audio.preload = "auto";
    playing = true;
    audio.onended = function () { playing = false; updatePlayUI(); };
    audio.onerror = function () { playing = false; audioError = true; updatePlayUI(); };
    var p = audio.play();
    if (p && p.catch) p.catch(function () { playing = false; audioError = true; updatePlayUI(); });
    updatePlayUI();
  }

  function playIcon() {
    if (audioError) return ALERT_ICON;
    if (playing) return BARS_ICON;
    return PLAY_ICON;
  }
  function playLabel() {
    if (audioError) return "Audio unavailable";
    if (playing) return "Playing…";
    return "Play the recording";
  }
  function updatePlayUI() {
    var b = document.getElementById("ju-play");
    var t = document.getElementById("ju-play-title");
    if (b) {
      b.className = "mon-play" + (playing ? " is-playing" : "") + (audioError ? " is-error" : "");
      b.setAttribute("aria-label", playLabel());
      b.innerHTML = playIcon();
    }
    if (t) t.textContent = playLabel();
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
    if (s >= 6) return 2;
    if (s >= 4) return 1;
    return 0;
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
    checked = false;
    playRecorded = false;
    stopAudio();
    phase = "play";
    render();
  }

  function pick(p, c) {
    if (checked) return;
    picks[p] = c;
    sfx("click");
    renderPlay();
  }

  function check() {
    if (checked || answered() < TOTAL) return;
    checked = true;
    stopAudio();
    sfx(score() === TOTAL ? "correct" : "win");
    renderPlay();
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
      '<span class="lc-counter">' + esc(counter || "") + "</span>" +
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
    }
    return (
      '<button type="button" class="' + cls + '" data-p="' + p + '" data-c="' + c + '"' +
      (checked ? " disabled" : "") + ' aria-label="' + esc(person.name + ": " + COLUMNS[c]) + '">' +
      '<span class="ju-dot" aria-hidden="true">' + (mark || "") + "</span>" +
      "</button>"
    );
  }

  function tableHtml() {
    var head =
      '<div class="ju-row ju-head" role="row">' +
      '<span class="ju-name" role="columnheader"></span>' +
      COLUMNS.map(function (label, c) {
        return (
          '<span class="ju-col" role="columnheader">' +
          '<span class="ju-full">' + esc(label) + "</span>" +
          '<span class="ju-short">' + esc(SHORT[c]) + "</span></span>"
        );
      }).join("") +
      "</div>";
    var rows = PEOPLE.map(function (person, p) {
      var rowCls = "ju-row";
      if (checked) rowCls += picks[p] === person.correct ? " is-row-right" : " is-row-wrong";
      return (
        '<div class="' + rowCls + '" role="row">' +
        '<span class="ju-name" role="rowheader">' + (p + 1) + ". " + esc(person.name) + "</span>" +
        COLUMNS.map(function (_l, c) { return cellHtml(p, c); }).join("") +
        "</div>"
      );
    }).join("");
    return '<div class="ju-table" role="table" aria-label="Job updates">' + head + rows + "</div>";
  }

  function footHtml() {
    if (checked) {
      var s = score();
      return (
        '<div class="ju-foot">' +
        '<span class="ju-foot-text ' + (s === TOTAL ? "is-ok" : "") + '">You got ' + s + " of " + TOTAL + " right.</span>" +
        '<button type="button" class="mon-next" id="ju-results">' + "See results →</button>" +
        "</div>"
      );
    }
    if (answered() === TOTAL) {
      return (
        '<div class="ju-foot">' +
        '<span class="ju-foot-text">All eight answered.</span>' +
        '<button type="button" class="mon-next" id="ju-check">Check answers</button>' +
        "</div>"
      );
    }
    return (
      '<div class="ju-foot"><span class="ju-foot-text">Answered ' + answered() + " of " + TOTAL +
      ". Tap a column for each person.</span></div>"
    );
  }

  function renderStart() {
    app.innerHTML =
      topBar("") +
      '<section class="lc-intro">' +
      '<div class="lc-intro-main">' +
      '<div class="lc-hero-icon" aria-hidden="true">💼</div>' +
      "<h1>" + esc(GAME_NAME) + "</h1>" +
      '<p class="lc-intro-lede">Eight people talk about their work. Listen, then tick the correct column for each one.</p>' +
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
    var playCls = "mon-play" + (playing ? " is-playing" : "") + (audioError ? " is-error" : "");
    app.innerHTML =
      topBar(counter) +
      '<main class="ju-main">' +
      '<div class="mon-listen">' +
      '<button type="button" class="' + playCls + '" id="ju-play" aria-label="' + esc(playLabel()) + '">' + playIcon() + "</button>" +
      '<div class="mon-listen-text">' +
      '<p class="mon-listen-title" id="ju-play-title">' + esc(playLabel()) + "</p>" +
      '<p class="mon-listen-sub">Listen once, then tick one column for each person</p>' +
      "</div></div>" +
      tableHtml() +
      footHtml() +
      "</main>";
    bind();
  }

  function bind() {
    var p = document.getElementById("ju-play");
    if (p) p.onclick = function () { if (playing) { stopAudio(); updatePlayUI(); } else play(); };
    app.querySelectorAll(".ju-cell").forEach(function (b) {
      b.onclick = function () { pick(+b.getAttribute("data-p"), +b.getAttribute("data-c")); };
    });
    var c = document.getElementById("ju-check");
    if (c) c.onclick = check;
    var r = document.getElementById("ju-results");
    if (r) r.onclick = finish;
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
    var k = e.key.toLowerCase();
    if (k === "r") { e.preventDefault(); if (playing) { stopAudio(); updatePlayUI(); } else play(); }
  });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { stopAudio(); updatePlayUI(); }
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", render);
  } else {
    render();
  }
})();
