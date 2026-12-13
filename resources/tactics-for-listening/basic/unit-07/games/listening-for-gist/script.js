/* Listening for gist · Tactics For Listening Basic Unit 7 (Favorites)
 * Six speakers, shown one part at a time.
 * Listen to each person and choose a, b, or c: what they are talking about.
 */
(function () {
  "use strict";

  var GAME_ID = "tfl-basic-u7-listening-for-gist";
  var GAME_NAME = "Listening for gist";
  var UNIT = "Unit 7 · Basic";
  var BACK = "../../";
  var LETTERS = ["a", "b", "c"];

  var ITEMS = [
    {
      audio: "https://cdn.imgurl.ir/uploads/e624376_.mp3",
      options: [
        "his favorite TV show",
        "his favorite website",
        "his favorite movie"
      ],
      correct: 0
    },
    {
      audio: "https://cdn.imgurl.ir/uploads/y32663_.mp3",
      options: [
        "her favorite singer",
        "her favorite actor",
        "her favorite athlete"
      ],
      correct: 0
    },
    {
      audio: "https://cdn.imgurl.ir/uploads/j762816_.mp3",
      options: [
        "her favorite actor",
        "her favorite singer",
        "her favorite athlete"
      ],
      correct: 2
    },
    {
      audio: "https://cdn.imgurl.ir/uploads/556033_.mp3",
      options: [
        "his favorite radio station",
        "his favorite video game",
        "his favorite TV show"
      ],
      correct: 1
    },
    {
      audio: "https://cdn.imgurl.ir/uploads/m013733_.mp3",
      options: [
        "his favorite singer",
        "his favorite store",
        "his favorite restaurant"
      ],
      correct: 2
    },
    {
      audio: "https://cdn.imgurl.ir/uploads/w425441_.mp3",
      options: [
        "her favorite singer",
        "her favorite radio station",
        "her favorite song"
      ],
      correct: 1
    }
  ];

  var TOTAL = ITEMS.length;
  var app = document.getElementById("game-app");
  if (!app) return;

  var phase = "start";
  var current = 0;
  var choice = [];
  var checked = [];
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
    var listenTitle = audioError ? "Audio unavailable"
      : playing ? "Playing… tap to stop"
      : played ? "Play again" : "Play the recording";
    var listenSub = !HAS_AUDIO ? "Audio is not supported in this browser."
      : audioError ? "This recording could not load. Check your connection."
      : playing ? "Tap the button to stop."
      : played ? "You can play it again before you check."
      : "Person " + (current + 1) + " of " + TOTAL;
    return { title: listenTitle, sub: listenSub };
  }

  function updateAudioUI() {
    var btn = document.getElementById("fg-play");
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
    audio = new Audio(ITEMS[current].audio);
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

  /* ---------- state ---------- */

  function setupGame() {
    choice = ITEMS.map(function () { return null; });
    checked = ITEMS.map(function () { return false; });
    current = 0;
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
          gameId: GAME_ID,
          gameName: GAME_NAME,
          category: "tactics-for-listening",
          unit: "basic-7",
          score: score,
          maxScore: TOTAL,
          accuracy: Math.round((score / TOTAL) * 100),
          completed: true,
          stars: stars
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

  /* ---------- interaction ---------- */

  function pick(i) {
    if (checked[current]) return;
    choice[current] = i;
    renderPlay();
  }

  function checkAnswer() {
    if (checked[current] || choice[current] === null) return;
    checked[current] = true;
    if (choice[current] === ITEMS[current].correct) {
      score++;
      sfx("correct");
    } else {
      mistakes++;
      sfx("wrong");
    }
    stopAudio();
    renderPlay();
  }

  function next() {
    if (!checked[current]) return;
    if (current + 1 >= TOTAL) {
      finish();
      return;
    }
    current++;
    played = false;
    audioError = false;
    stopAudio();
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
        score: score,
        total: TOTAL,
        stars: stars,
        accuracy: Math.round((score / TOTAL) * 100),
        mistakes: mistakes,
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

  function segments() {
    return (
      '<div class="lc-seg" role="img" aria-label="Person ' + (current + 1) + " of " + TOTAL + '">' +
      ITEMS.map(function (_, i) {
        var cls = i < current ? "is-done" : i === current ? "is-current" : "";
        if (checked[i]) cls = choice[i] === ITEMS[i].correct ? "is-right" : "is-wrong";
        return '<i class="' + cls + '"></i>';
      }).join("") + "</div>"
    );
  }

  function optHtml(i) {
    var it = ITEMS[current];
    var mine = choice[current];
    var cls = "al-opt wd-opt";
    var tick = "";
    if (checked[current]) {
      if (i === it.correct) {
        cls += " is-correct";
        tick = '<span class="al-tick" aria-hidden="true">✓</span>';
      } else if (i === mine) {
        cls += " is-wrong";
        tick = '<span class="al-tick" aria-hidden="true">✕</span>';
      } else {
        cls += " is-dim";
      }
    } else if (i === mine) {
      cls += " is-picked";
    }
    return (
      '<button type="button" class="' + cls + '" data-i="' + i + '"' +
      (checked[current] ? " disabled" : "") + ">" +
      '<span class="wd-letter" aria-hidden="true">' + LETTERS[i] + "</span>" +
      '<span class="wd-text">' + esc(it.options[i]) + "</span>" + tick + "</button>"
    );
  }

  function footHtml() {
    var last = current + 1 >= TOTAL;
    if (choice[current] !== null && !checked[current]) {
      return (
        '<div class="al-foot"><span class="al-foot-text">You can change your answer, then Check.</span>' +
        '<button type="button" class="al-next" id="fg-check">Check ✓</button></div>'
      );
    }
    if (checked[current]) {
      var it = ITEMS[current];
      var ok = choice[current] === it.correct;
      var msg = ok
        ? "Correct!"
        : "Not quite. The answer is " + LETTERS[it.correct] + ": " + it.options[it.correct] + ".";
      return (
        '<div class="al-foot"><span class="al-foot-text ' + (ok ? "is-ok" : "is-bad") + '">' + esc(msg) + "</span>" +
        '<button type="button" class="al-next" id="fg-next">' + (last ? "See results →" : "Next →") + "</button></div>"
      );
    }
    var hint = played ? "Choose a, b or c." : "Tap play to listen first.";
    return '<div class="al-foot"><span class="al-foot-text">' + esc(hint) + "</span></div>";
  }

  function renderStart() {
    app.innerHTML =
      topBar("") +
      '<section class="lc-intro">' +
      '<div class="lc-intro-main">' +
      '<div class="lc-hero-icon" aria-hidden="true">⭐</div>' +
      "<h1>" + esc(GAME_NAME) + "</h1>" +
      '<p class="lc-intro-lede">What is each person talking about? Listen to six speakers one at a time and choose the correct answer.</p>' +
      '<div class="lc-start-row"><button type="button" class="lc-btn primary" id="fg-start">Start listening →</button></div>' +
      "</div>" +
      '<ol class="lc-steps">' +
      '<li><span class="tip-num">1</span><span>Tap <strong>Play</strong> to hear each person</span></li>' +
      '<li><span class="tip-num">2</span><span>Choose <strong>a</strong>, <strong>b</strong> or <strong>c</strong></span></li>' +
      '<li><span class="tip-num">3</span><span><strong>6</strong> parts · one at a time</span></li>' +
      "</ol></section>";
    document.getElementById("fg-start").onclick = startGame;
  }

  function renderPlay() {
    var it = ITEMS[current];
    var counter = (current + 1) + " / " + TOTAL;
    var playCls = "al-play" + (playing ? " is-playing" : "") + (audioError ? " is-error" : "");
    var labels = listenLabels();

    app.innerHTML =
      topBar(counter) +
      segments() +
      '<main class="lc-main">' +
      '<div class="al-listen">' +
      '<button type="button" class="' + playCls + '" id="fg-play" aria-label="' + esc(labels.title) + '"' +
      (HAS_AUDIO ? "" : " disabled") + ">" +
      (audioError ? ALERT_ICON : playing ? BARS_ICON : PLAY_ICON) + "</button>" +
      '<div class="al-listen-text"><p class="al-listen-title">' + esc(labels.title) + "</p>" +
      '<p class="al-listen-sub">' + esc(labels.sub) + "</p></div>" +
      "</div>" +
      '<section class="al-set wd-single" aria-label="Question">' +
      '<p class="tf-statement">What is person ' + (current + 1) + " talking about?</p>" +
      '<p class="st-hint">Listen and choose the correct answer.</p>' +
      '<div class="al-opts wd-opts" role="group" aria-label="Answer choices">' +
      it.options.map(function (_, i) { return optHtml(i); }).join("") +
      "</div></section>" +
      footHtml() +
      '<p class="fg-kbd">Shortcuts: <kbd>A</kbd> <kbd>B</kbd> <kbd>C</kbd> or <kbd>1</kbd>–<kbd>3</kbd> choose · <kbd>Space</kbd> / <kbd>R</kbd> play · <kbd>Enter</kbd> check / next</p>' +
      "</main>";

    bind();
  }

  function bind() {
    var p = document.getElementById("fg-play");
    if (p) {
      p.onclick = function () {
        if (playing) { stopAudio(); updateAudioUI(); }
        else { play(); }
      };
    }
    app.querySelectorAll(".wd-opt").forEach(function (b) {
      b.onclick = function () { pick(+b.getAttribute("data-i")); };
    });
    var ck = document.getElementById("fg-check");
    if (ck) ck.onclick = checkAnswer;
    var n = document.getElementById("fg-next");
    if (n) n.onclick = next;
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
      "<p>You got " + score + " out of " + TOTAL + " questions right.</p>" +
      '<div class="lc-done-actions">' +
      '<button type="button" class="lc-btn primary" id="fg-again">Play again</button>' +
      '<a class="lc-btn secondary" href="' + BACK + '">Back to unit</a>' +
      "</div></div></section>";
    document.getElementById("fg-again").onclick = startGame;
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
      if (playing) { stopAudio(); updateAudioUI(); }
      else { play(); }
      return;
    }
    var map = { a: 0, b: 1, c: 2, "1": 0, "2": 1, "3": 2 };
    if (!checked[current] && map[k] !== undefined) {
      e.preventDefault();
      pick(map[k]);
      return;
    }
    if (k === "enter") {
      e.preventDefault();
      if (!checked[current] && choice[current] !== null) checkAnswer();
      else if (checked[current]) next();
    }
  });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      stopAudio();
      if (phase === "play") updateAudioUI();
    }
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", render);
  } else {
    render();
  }
})();
