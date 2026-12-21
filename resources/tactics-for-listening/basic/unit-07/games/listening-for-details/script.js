/* Listening for details · Tactics For Listening Basic Unit 7 (Favorites · Task 2)
 * Play one recording, then decide if each statement is true or false.
 * Check all six answers at the end.
 */
(function () {
  "use strict";

  var GAME_ID = "tfl-basic-u7-listening-for-details";
  var GAME_NAME = "Listening for details";
  var UNIT = "Unit 7 · Basic";
  var BACK = "../../";

  var AUDIO = "https://cdn.imgurl.ir/uploads/h163181_.mp3";

  // true = true statement, false = false statement (answers from the Teacher's answer key)
  var STATEMENTS = [
    { text: "She thinks the website is expensive.",                      correct: false },
    { text: "He spends too much time on his favorite website.",          correct: true },
    { text: "She has posted lots of videos on her favorite website.",    correct: false },
    { text: "He can save money on travel with this website.",            correct: true },
    { text: "She often shops at the mall.",                              correct: false },
    { text: "He visits this website in the morning.",                    correct: true }
  ];
  var TOTAL = STATEMENTS.length;

  var app = document.getElementById("game-app");
  if (!app) return;

  var phase = "start";
  var choice = [];      // per statement: null | true | false
  var checked = false;  // all answers checked
  var score = 0;
  var mistakes = 0;
  var playing = false;
  var played = false;
  var audio = null;
  var audioError = false;
  var playRecorded = false;
  var HAS_AUDIO = typeof window.Audio === "function";

  var PLAY_ICON = '<span class="al-play-tri" aria-hidden="true"></span>';
  var BARS_ICON = '<span class="al-play-bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>';
  var ALERT_ICON = '<span class="al-play-alert" aria-hidden="true">!</span>';

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function sfx(name) {
    try { if (window.LASfx && typeof LASfx[name] === "function") LASfx[name](); } catch (e) {}
  }

  /* ---------- audio ---------- */

  function stopAudio() {
    playing = false;
    if (audio) {
      try { audio.pause(); audio.currentTime = 0; } catch (e) {}
      audio.onended = null;
      audio.onerror = null;
      audio = null;
    }
  }

  function listenLabels() {
    var title = audioError ? "Audio unavailable" : playing ? "Playing…" : played ? "Listen again" : "Tap to listen";
    var sub = !HAS_AUDIO ? "Audio is not supported in this browser."
      : audioError ? "This recording could not load. Check your connection."
      : playing ? "Listen carefully, then mark each statement."
      : "One recording · you can replay it as often as you like.";
    return { title: title, sub: sub };
  }

  function updateAudioUI() {
    var btn = document.getElementById("td-play");
    var titleEl = document.querySelector(".al-listen-title");
    var subEl = document.querySelector(".al-listen-sub");
    var labels = listenLabels();
    if (btn) {
      btn.className = "al-play" + (playing ? " is-playing" : "") + (audioError ? " is-error" : "");
      btn.setAttribute("aria-label", labels.title);
      btn.innerHTML = audioError ? ALERT_ICON : playing ? BARS_ICON : PLAY_ICON;
    }
    if (titleEl) titleEl.textContent = labels.title;
    if (subEl) subEl.textContent = labels.sub;
  }

  function play() {
    if (!HAS_AUDIO) return;
    sfx("click");
    stopAudio();
    audioError = false;
    audio = new Audio(AUDIO);
    audio.preload = "auto";
    playing = true;
    played = true;
    renderPlay();
    audio.onended = function () { playing = false; updateAudioUI(); };
    audio.onerror = function () { playing = false; audioError = true; updateAudioUI(); };
    var p = audio.play();
    if (p && p.catch) {
      p.catch(function () { playing = false; audioError = true; updateAudioUI(); });
    }
  }

  /* ---------- game ---------- */

  function setupGame() {
    choice = STATEMENTS.map(function () { return null; });
    checked = false;
    score = 0;
    mistakes = 0;
    played = false;
    audioError = false;
    stopAudio();
  }

  function calcStars() {
    if (score >= TOTAL) return 3;
    if (score >= 4) return 2;
    if (score >= 2) return 1;
    return 0;
  }

  function saveProgress(stars) {
    if (!window.LAStars) return;
    if (!playRecorded) { LAStars.recordPlay(GAME_ID); playRecorded = true; }
    LAStars.save(GAME_ID, stars);
    try {
      if (typeof window.LAProgressSave === "function") {
        window.LAProgressSave({
          gameId: GAME_ID, gameName: GAME_NAME, category: "tactics-for-listening",
          unit: "basic-7", score: score, maxScore: TOTAL,
          accuracy: Math.round((score / TOTAL) * 100), completed: true, stars: stars
        });
      }
    } catch (e) {}
  }

  function startGame() {
    if (window.LAFinish) LAFinish.startTimer();
    setupGame();
    playRecorded = false;
    phase = "play";
    render();
  }

  function pick(i, value) {
    if (checked) return;
    sfx("click");
    choice[i] = value;
    renderPlay();
  }

  function checkAll() {
    if (checked || choice.some(function (c) { return c === null; })) return;
    checked = true;
    score = 0;
    mistakes = 0;
    STATEMENTS.forEach(function (s, i) {
      if (choice[i] === s.correct) score++;
      else mistakes++;
    });
    stopAudio();
    sfx(score === TOTAL ? "correct" : "wrong");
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
        gameId: GAME_ID, score: score, total: TOTAL, stars: stars,
        accuracy: Math.round((score / TOTAL) * 100), mistakes: mistakes, timeMs: timeMs,
        onAgain: startGame, onModes: function () { phase = "start"; render(); },
        backHref: BACK, save: false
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

  function renderStart() {
    app.innerHTML =
      topBar("") +
      '<section class="lc-intro">' +
      '<div class="lc-intro-main">' +
      '<div class="lc-hero-icon" aria-hidden="true">✅</div>' +
      "<h1>" + esc(GAME_NAME) + "</h1>" +
      '<p class="lc-intro-lede">Listen to one recording, then decide if each of the six statements is true or false.</p>' +
      '<div class="lc-start-row"><button type="button" class="lc-btn primary" id="td-start">Start listening →</button></div>' +
      "</div>" +
      '<ol class="lc-steps">' +
      '<li><span class="tip-num">1</span><span>Tap <strong>Play</strong> to hear the recording</span></li>' +
      '<li><span class="tip-num">2</span><span>Mark each statement <strong>True</strong> or <strong>False</strong></span></li>' +
      '<li><span class="tip-num">3</span><span>Check your answers</span></li>' +
      "</ol></section>";
    document.getElementById("td-start").onclick = startGame;
  }

  function rowHtml(s, i) {
    var mine = choice[i];
    var cls = "td-row";
    if (checked) cls += mine === s.correct ? " is-right" : " is-wrong";
    var chip = function (value, label, key) {
      var c = "tp-chip";
      if (mine === value) c += " is-picked";
      if (checked) {
        if (value === s.correct) c += " is-correct";
        else if (mine === value) c += " is-wrong";
        else c += " is-dim";
      }
      return (
        '<button type="button" class="' + c + '" data-i="' + i + '" data-v="' + value + '"' + (checked ? " disabled" : "") + ">" +
        '<span class="tp-chip-key" aria-hidden="true">' + key + "</span>" +
        '<span class="tp-chip-label">' + label + "</span></button>"
      );
    };
    var mark = "";
    return (
      '<li class="' + cls + '">' +
      '<span class="td-num">' + (i + 1) + "</span>" +
      '<span class="td-text">' + esc(s.text) + "</span>" +
      '<span class="td-chips">' + chip(true, "True", "T") + chip(false, "False", "F") + "</span>" +
      mark +
      "</li>"
    );
  }

  function footHtml() {
    if (checked) {
      var msg = score === TOTAL ? "Perfect! All six are right."
        : "You got " + score + " of " + TOTAL + " right.";
      return (
        '<div class="al-foot"><span class="al-foot-text ' + (score === TOTAL ? "is-ok" : "") + '">' + esc(msg) + "</span>" +
        '<button type="button" class="al-next" id="td-finish">See results →</button></div>'
      );
    }
    var done = choice.filter(function (c) { return c !== null; }).length;
    if (done === TOTAL) {
      return (
        '<div class="al-foot"><span class="al-foot-text">All statements marked. Check your answers.</span>' +
        '<button type="button" class="al-next" id="td-check">Check ✓</button></div>'
      );
    }
    var hint = played ? "Mark each statement True or False. " + done + " of " + TOTAL + " done."
      : "Tap Play to listen first.";
    return '<div class="al-foot"><span class="al-foot-text">' + esc(hint) + "</span></div>";
  }

  function segments() {
    var done = choice.filter(function (c) { return c !== null; }).length;
    return (
      '<div class="lc-seg" role="img" aria-label="' + done + " of " + TOTAL + ' statements marked">' +
      STATEMENTS.map(function (s, i) {
        var cls = "";
        if (checked) cls = choice[i] === s.correct ? "is-right" : "is-wrong";
        else if (choice[i] !== null) cls = "is-done";
        return '<i class="' + cls + '"></i>';
      }).join("") + "</div>"
    );
  }

  function renderPlay() {
    var counter = (checked ? TOTAL : choice.filter(function (c) { return c !== null; }).length) + " / " + TOTAL;
    var playCls = "al-play" + (playing ? " is-playing" : "") + (audioError ? " is-error" : "");
    var labels = listenLabels();

    app.innerHTML =
      topBar(counter) +
      segments() +
      '<main class="lc-main tfd-main">' +
      '<div class="al-listen">' +
      '<button type="button" class="' + playCls + '" id="td-play" aria-label="' + esc(labels.title) + '"' +
      (HAS_AUDIO ? "" : " disabled") + ">" +
      (audioError ? ALERT_ICON : playing ? BARS_ICON : PLAY_ICON) + "</button>" +
      '<div class="al-listen-text"><p class="al-listen-title">' + esc(labels.title) + "</p>" +
      '<p class="al-listen-sub">' + esc(labels.sub) + "</p></div>" +
      "</div>" +
      '<section class="tfd-set" aria-label="Statements">' +
      '<div class="tfd-head"><span></span><span>Statement</span><span class="tfd-hd-chip">True</span><span class="tfd-hd-chip">False</span></div>' +
      '<ol class="tfd-list">' + STATEMENTS.map(rowHtml).join("") + "</ol>" +
      "</section>" +
      footHtml() +
      "</main>";

    bind();
  }

  function bind() {
    var p = document.getElementById("td-play");
    if (p) {
      p.onclick = function () {
        if (playing) { stopAudio(); updateAudioUI(); }
        else { play(); }
      };
    }
    app.querySelectorAll(".tp-chip").forEach(function (b) {
      b.onclick = function () { pick(+b.getAttribute("data-i"), b.getAttribute("data-v") === "true"); };
    });
    var ck = document.getElementById("td-check");
    if (ck) ck.onclick = checkAll;
    var fn = document.getElementById("td-finish");
    if (fn) fn.onclick = finish;
  }

  function renderDone() {
    var stars = calcStars();
    var p = Math.round((score / TOTAL) * 100);
    var headline = stars === 3 ? "Perfect!" : stars >= 2 ? "Great job!" : "Keep practising!";
    app.innerHTML =
      topBar("") +
      '<section class="lc-done"><div class="lc-result">' +
      '<div class="lc-ring" style="--p:' + p + '" aria-hidden="true"><div class="lc-ring-inner">' +
      '<span class="lc-ring-score">' + score + "</span>" +
      '<span class="lc-ring-of">of ' + TOTAL + "</span></div></div>" +
      '<div class="lc-star-row" aria-label="' + stars + ' of 3 stars">' +
      '<span class="star' + (stars >= 1 ? " filled" : "") + '">★</span>' +
      '<span class="star' + (stars >= 2 ? " filled" : "") + '">★</span>' +
      '<span class="star' + (stars >= 3 ? " filled" : "") + '">★</span>' +
      "</div>" +
      "<h1>" + headline + "</h1>" +
      "<p>You got " + score + " out of " + TOTAL + " statements right.</p>" +
      '<div class="lc-done-actions">' +
      '<button type="button" class="lc-btn primary" id="td-again">Play again</button>' +
      '<a class="lc-btn secondary" href="' + BACK + '">Back to unit</a>' +
      "</div></div></section>";
    document.getElementById("td-again").onclick = startGame;
  }

  function render() {
    if (phase === "start") renderStart();
    else if (phase === "play") renderPlay();
    else renderDone();
  }

  document.addEventListener("keydown", function (e) {
    if (phase !== "play") return;
    var k = e.key.toLowerCase();
    if (k === " " || k === "r") {
      e.preventDefault();
      if (playing) { stopAudio(); updateAudioUI(); } else { play(); }
    }
  });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      stopAudio();
      if (phase === "play") updateAudioUI();
    }
  });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render);
  else render();
})();
