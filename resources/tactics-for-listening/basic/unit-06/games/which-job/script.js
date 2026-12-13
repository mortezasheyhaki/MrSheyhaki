/* Which job? · Tactics For Listening Basic Unit 6
 * Listen to the clip and choose a or b: the job you hear.
 * Uses shared TFLUnit6Player for pause/resume, rewind, scrub, and 0.85x/1x speed.
 */
(function () {
  "use strict";

  var GAME_ID = "tfl-basic-u6-which-job";
  var GAME_NAME = "Which job?";
  var UNIT = "Unit 6 · Basic";
  var BACK = "../../";

  // correct: 0 = a, 1 = b
  var ITEMS = [
    {
      audio: "https://cdn.imgurl.ir/uploads/s147412_.mp3",
      options: ["salesperson", "office worker"],
      correct: 0
    },
    {
      audio: "https://cdn.imgurl.ir/uploads/l73817_.mp3",
      options: ["waiter", "actor"],
      correct: 1
    },
    {
      audio: "https://cdn.imgurl.ir/uploads/s732588_.mp3",
      options: ["teacher", "flight attendant"],
      correct: 1
    },
    {
      audio: "https://cdn.imgurl.ir/uploads/g74834_.mp3",
      options: ["chef", "nurse"],
      correct: 0
    },
    {
      audio: "https://cdn.imgurl.ir/uploads/n4279_.mp3",
      options: ["nurse", "businessperson"],
      correct: 0
    },
    {
      audio: "https://cdn.imgurl.ir/uploads/d527374_.mp3",
      options: ["receptionist", "construction worker"],
      correct: 1
    }
  ];

  var LETTERS = ["a", "b"];
  var TOTAL = ITEMS.length;
  var app = document.getElementById("game-app");
  if (!app) return;

  var phase = "start";
  var current = 0;
  var choice = null;
  var checked = false;
  var results = [];
  var mistakeLog = [];
  var playRecorded = false;

  var player = window.TFLUnit6Player
    ? window.TFLUnit6Player.createTrackPlayer({ src: ITEMS[0].audio, rewindSec: 3, subtitle: "Question 1 of " + TOTAL })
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

  function score() {
    var n = 0;
    for (var i = 0; i < results.length; i++) if (results[i]) n++;
    return n;
  }

  function calcStars() {
    var s = score();
    if (s >= TOTAL) return 3;
    if (s >= 4) return 2;
    if (s >= 3) return 1;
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
    current = 0;
    choice = null;
    checked = false;
    results = [];
    mistakeLog = [];
    playRecorded = false;
    if (player) {
      player.setSrc(ITEMS[0].audio, true);
      player.setSubtitle("Question 1 of " + TOTAL);
    }
    phase = "play";
    render();
    if (player) player.play();
  }

  function pick(i) {
    if (checked) return;
    choice = i;
    checked = true;
    var it = ITEMS[current];
    var ok = choice === it.correct;
    results[current] = ok;
    if (!ok) {
      mistakeLog.push({
        prompt: "Question " + (current + 1) + " (" + it.options[0] + " / " + it.options[1] + ")",
        yours: it.options[choice],
        answer: it.options[it.correct]
      });
    }
    sfx(ok ? "correct" : "wrong");
    // Update options, segments & footer in place so the audio card does not re-mount or interrupt replay
    syncQuestionUI();
  }

  function next() {
    if (!checked) return;
    if (current + 1 >= TOTAL) {
      finish();
      return;
    }
    current++;
    choice = null;
    checked = false;
    if (player) {
      player.setSrc(ITEMS[current].audio, true);
      player.setSubtitle("Question " + (current + 1) + " of " + TOTAL);
    }
    renderPlay();
    if (player) player.play();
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
        mistakes: mistakeLog,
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

  function topBar(counter) {
    return (
      '<header class="lc-top">' +
      '<a class="lc-back" href="' + BACK + '" aria-label="Back to unit">←<span>Unit</span></a>' +
      '<div class="lc-top-center"><span class="lc-eyebrow">' + esc(UNIT) + "</span>" +
      "<strong>" + esc(GAME_NAME) + "</strong></div>" +
      '<span class="lc-counter" id="wj-counter">' + esc(counter || "") + "</span>" +
      "</header>"
    );
  }

  function segmentsHtml() {
    return ITEMS.map(function (_, i) {
      var cls = i < current ? "is-done" : i === current ? "is-current" : "";
      if (i < results.length) cls = results[i] ? "is-right" : "is-wrong";
      return '<i class="' + cls + '"></i>';
    }).join("");
  }

  function optHtml(i) {
    var it = ITEMS[current];
    var cls = "mon-opt";
    var tick = "";
    if (checked) {
      if (i === it.correct) {
        cls += " is-correct";
        tick = "✓";
      } else if (i === choice) {
        cls += " is-wrong";
        tick = "✕";
      } else {
        cls += " is-idle";
      }
    }
    return (
      '<button type="button" class="' + cls + '" data-i="' + i + '"' +
      (checked ? " disabled" : "") + ">" +
      '<span class="mon-letter" aria-hidden="true">' + LETTERS[i] + "</span>" +
      '<span class="mon-text">' + esc(it.options[i]) + "</span>" +
      '<span class="mon-tick" aria-hidden="true">' + tick + "</span>" +
      "</button>"
    );
  }

  function footHtml() {
    var last = current + 1 >= TOTAL;
    if (!checked) {
      return '<div class="mon-foot is-idle" id="wj-foot"><span class="mon-foot-text">Listen, then choose a or b. Replay anytime to double-check.</span></div>';
    }
    var ok = results[current];
    var it = ITEMS[current];
    var msg = ok ? "Correct!" : "Not quite. The answer is " + LETTERS[it.correct] + " (" + it.options[it.correct] + ").";
    return (
      '<div class="mon-foot" id="wj-foot">' +
      '<span class="mon-foot-text ' + (ok ? "is-ok" : "is-bad") + '">' + esc(msg) + "</span>" +
      '<button type="button" class="mon-next" id="mon-next">' +
      (last ? "See results →" : "Next →") + "</button></div>"
    );
  }

  function syncQuestionUI() {
    var seg = document.getElementById("wj-seg");
    if (seg) seg.innerHTML = segmentsHtml();

    var it = ITEMS[current];
    app.querySelectorAll(".mon-opt").forEach(function (btn) {
      var i = parseInt(btn.getAttribute("data-i"), 10);
      var tickEl = btn.querySelector(".mon-tick");
      btn.classList.remove("is-correct", "is-wrong", "is-idle");
      btn.disabled = checked;
      if (checked) {
        if (i === it.correct) {
          btn.classList.add("is-correct");
          if (tickEl) tickEl.textContent = "✓";
        } else if (i === choice) {
          btn.classList.add("is-wrong");
          if (tickEl) tickEl.textContent = "✕";
        } else {
          btn.classList.add("is-idle");
          if (tickEl) tickEl.textContent = "";
        }
      } else if (tickEl) {
        tickEl.textContent = "";
      }
    });

    var foot = document.getElementById("wj-foot");
    if (foot) {
      foot.outerHTML = footHtml();
      var nextBtn = document.getElementById("mon-next");
      if (nextBtn) {
        nextBtn.onclick = next;
        nextBtn.focus();
      }
    }
  }

  function renderStart() {
    app.innerHTML =
      topBar("") +
      '<section class="lc-intro">' +
      '<div class="lc-intro-main">' +
      '<div class="lc-hero-icon" aria-hidden="true">🎧</div>' +
      "<h1>" + esc(GAME_NAME) + "</h1>" +
      '<p class="lc-intro-lede">Listen to each person. Choose the job you hear.</p>' +
      '<div class="lc-start-row"><button type="button" class="lc-btn primary" id="mon-start">Start listening →</button></div>' +
      "</div>" +
      '<ol class="lc-steps">' +
      '<li><span class="tip-num">1</span><span>Tap <strong>Play</strong> to hear the person</span></li>' +
      '<li><span class="tip-num">2</span><span>Choose <strong>a</strong> or <strong>b</strong></span></li>' +
      '<li><span class="tip-num">3</span><span><strong>6</strong> questions in total</span></li>' +
      "</ol></section>";
    document.getElementById("mon-start").onclick = startGame;
  }

  function renderPlay() {
    var counter = (current + 1) + " / " + TOTAL;
    app.innerHTML =
      topBar(counter) +
      '<div class="lc-seg" id="wj-seg" role="img" aria-label="Question ' + (current + 1) + " of " + TOTAL + '">' + segmentsHtml() + "</div>" +
      '<div class="mon-main">' +
        '<div class="mon-listen" id="wj-listen"></div>' +
        '<div class="mon-answer-col">' +
          '<p class="mon-prompt">Which job do you hear?</p>' +
          '<div class="mon-opts" role="group" aria-label="Choices">' +
            optHtml(0) + optHtml(1) +
          "</div>" +
          footHtml() +
          '<span class="lc-kbd">Shortcuts: <kbd>A</kbd>/<kbd>B</kbd> or <kbd>1</kbd>/<kbd>2</kbd> choose · <kbd>Space</kbd>/<kbd>R</kbd> play/pause · <kbd>Enter</kbd> next</span>' +
        "</div>" +
      "</div>";

    var listenHost = document.getElementById("wj-listen");
    if (player && listenHost) player.mount(listenHost);

    app.querySelectorAll(".mon-opt").forEach(function (btn) {
      btn.onclick = function () {
        if (btn.disabled) return;
        pick(parseInt(btn.getAttribute("data-i"), 10));
      };
    });

    var nextBtn = document.getElementById("mon-next");
    if (nextBtn) nextBtn.onclick = next;
  }

  function renderDone() {
    app.innerHTML =
      topBar("") +
      '<section class="lc-intro">' +
      '<div class="lc-intro-main">' +
      '<div class="lc-hero-icon" aria-hidden="true">🏆</div>' +
      "<h1>" + score() + " of " + TOTAL + " correct</h1>" +
      '<p class="lc-intro-lede">Listen carefully to the job words.</p>' +
      '<div class="lc-start-row" style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center">' +
      '<button type="button" class="lc-btn primary" id="mon-again">Play again</button>' +
      '<a class="lc-btn secondary" href="' + BACK + '">Back to Unit 6</a>' +
      "</div></div></section>";
    document.getElementById("mon-again").onclick = startGame;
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
    if (k === "r") {
      e.preventDefault();
      if (player) player.toggle();
      return;
    }
    if (k === " " && !checked) {
      e.preventDefault();
      if (player) player.toggle();
      return;
    }
    if (k === "arrowleft") { e.preventDefault(); if (player) player.nudge(-3); return; }
    if (k === "arrowright") { e.preventDefault(); if (player) player.nudge(3); return; }
    if (!checked && (k === "a" || k === "1")) { e.preventDefault(); pick(0); }
    if (!checked && (k === "b" || k === "2")) { e.preventDefault(); pick(1); }
    if (checked && (k === "enter" || k === " ")) {
      e.preventDefault();
      next();
    }
  });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden && player) player.pause();
  });

  render();
})();
