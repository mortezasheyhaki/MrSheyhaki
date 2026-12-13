/* Listening for topics · Tactics For Listening Basic Unit 7 (Favorites · Task 1)
 * Play each audio one at a time, show the six topics as chip buttons,
 * and let players listen and choose the matching topic.
 */
(function () {
  "use strict";

  var GAME_ID = "tfl-basic-u7-listening-for-topics";
  var GAME_NAME = "Listening for topics";
  var UNIT = "Unit 7 · Basic";
  var BACK = "../../";

  var TOPICS = [
    { id: "a", label: "shopping" },
    { id: "b", label: "travel" },
    { id: "c", label: "music" },
    { id: "d", label: "news" },
    { id: "e", label: "social networking" },
    { id: "f", label: "video sharing" }
  ];

  var ITEMS = [
    { audio: "https://cdn.imgurl.ir/uploads/l93159_.mp3",  correct: "c" },
    { audio: "https://cdn.imgurl.ir/uploads/b541880_.mp3", correct: "e" },
    { audio: "https://cdn.imgurl.ir/uploads/m727111_.mp3", correct: "f" },
    { audio: "https://cdn.imgurl.ir/uploads/491409_.mp3",  correct: "b" },
    { audio: "https://cdn.imgurl.ir/uploads/g585023_.mp3", correct: "a" },
    { audio: "https://cdn.imgurl.ir/uploads/x323721_.mp3", correct: "d" }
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

  function topicLabel(id) {
    for (var i = 0; i < TOPICS.length; i++) {
      if (TOPICS[i].id === id) return TOPICS[i].label;
    }
    return id;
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
      : "Recording " + (current + 1) + " of " + TOTAL;
    return { title: listenTitle, sub: listenSub };
  }

  function updateAudioUI() {
    var btn = document.getElementById("tp-play");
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

  function pick(topicId) {
    if (checked[current]) return;
    sfx("click");
    choice[current] = topicId;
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
      '<div class="lc-seg" role="img" aria-label="Recording ' + (current + 1) + " of " + TOTAL + '">' +
      ITEMS.map(function (_, i) {
        var cls = i < current ? "is-done" : i === current ? "is-current" : "";
        if (checked[i]) cls = choice[i] === ITEMS[i].correct ? "is-right" : "is-wrong";
        return '<i class="' + cls + '"></i>';
      }).join("") + "</div>"
    );
  }

  function chipHtml(t) {
    var it = ITEMS[current];
    var mine = choice[current];
    var cls = "tp-chip";
    var tick = "";
    if (checked[current]) {
      if (t.id === it.correct) {
        cls += " is-correct";
        tick = '<span class="tp-chip-tick" aria-hidden="true">✓</span>';
      } else if (t.id === mine) {
        cls += " is-wrong";
        tick = '<span class="tp-chip-tick" aria-hidden="true">✕</span>';
      } else {
        cls += " is-dim";
      }
    } else if (t.id === mine) {
      cls += " is-picked";
    }
    return (
      '<button type="button" class="' + cls + '" data-topic="' + esc(t.id) + '"' +
      (checked[current] ? " disabled" : "") + ">" +
      '<span class="tp-chip-key" aria-hidden="true">' + esc(t.id) + "</span>" +
      '<span class="tp-chip-label">' + esc(t.label) + "</span>" + tick + "</button>"
    );
  }

  function footHtml() {
    var last = current + 1 >= TOTAL;
    if (choice[current] !== null && !checked[current]) {
      return (
        '<div class="al-foot"><span class="al-foot-text">You can change your chip, then Check.</span>' +
        '<button type="button" class="al-next" id="tp-check">Check ✓</button></div>'
      );
    }
    if (checked[current]) {
      var it = ITEMS[current];
      var ok = choice[current] === it.correct;
      var msg = ok
        ? "Correct! It’s about " + topicLabel(it.correct) + "."
        : "Not quite. The answer is " + it.correct + ": " + topicLabel(it.correct) + ".";
      return (
        '<div class="al-foot"><span class="al-foot-text ' + (ok ? "is-ok" : "is-bad") + '">' + esc(msg) + "</span>" +
        '<button type="button" class="al-next" id="tp-next">' + (last ? "See results →" : "Next →") + "</button></div>"
      );
    }
    var hint = played ? "Tap a topic chip." : "Tap play to listen first.";
    return '<div class="al-foot"><span class="al-foot-text">' + esc(hint) + "</span></div>";
  }

  function renderStart() {
    app.innerHTML =
      topBar("") +
      '<section class="lc-intro">' +
      '<div class="lc-intro-main">' +
      '<div class="lc-hero-icon" aria-hidden="true">🎯</div>' +
      "<h1>" + esc(GAME_NAME) + "</h1>" +
      '<p class="lc-intro-lede">Listen to six speakers one at a time and tap the topic chip each person is talking about.</p>' +
      '<div class="lc-start-row"><button type="button" class="lc-btn primary" id="tp-start">Start listening →</button></div>' +
      "</div>" +
      '<ol class="lc-steps">' +
      '<li><span class="tip-num">1</span><span>Tap <strong>Play</strong> to hear one recording</span></li>' +
      '<li><span class="tip-num">2</span><span>Choose a topic <strong>chip button</strong></span></li>' +
      '<li><span class="tip-num">3</span><span><strong>6</strong> recordings · one at a time</span></li>' +
      "</ol></section>";
    document.getElementById("tp-start").onclick = startGame;
  }

  function renderPlay() {
    var counter = (current + 1) + " / " + TOTAL;
    var playCls = "al-play" + (playing ? " is-playing" : "") + (audioError ? " is-error" : "");
    var labels = listenLabels();

    app.innerHTML =
      topBar(counter) +
      segments() +
      '<main class="lc-main">' +
      '<div class="al-listen">' +
      '<button type="button" class="' + playCls + '" id="tp-play" aria-label="' + esc(labels.title) + '"' +
      (HAS_AUDIO ? "" : " disabled") + ">" +
      (audioError ? ALERT_ICON : playing ? BARS_ICON : PLAY_ICON) + "</button>" +
      '<div class="al-listen-text"><p class="al-listen-title">' + esc(labels.title) + "</p>" +
      '<p class="al-listen-sub">' + esc(labels.sub) + "</p></div>" +
      "</div>" +
      '<section class="al-set" aria-label="Topic choices">' +
      '<p class="tf-statement">What is speaker ' + (current + 1) + " talking about?</p>" +
      '<p class="st-hint">Listen and choose the matching topic chip.</p>' +
      '<div class="tp-chips" role="group" aria-label="Topics">' +
      TOPICS.map(chipHtml).join("") +
      "</div></section>" +
      footHtml() +
      '<p class="tp-kbd">Shortcuts: <kbd>A</kbd>–<kbd>F</kbd> or <kbd>1</kbd>–<kbd>6</kbd> choose · <kbd>Space</kbd> / <kbd>R</kbd> play · <kbd>Enter</kbd> check / next</p>' +
      "</main>";

    bind();
  }

  function bind() {
    var p = document.getElementById("tp-play");
    if (p) {
      p.onclick = function () {
        if (playing) { stopAudio(); updateAudioUI(); }
        else { play(); }
      };
    }
    app.querySelectorAll(".tp-chip").forEach(function (b) {
      b.onclick = function () { pick(b.getAttribute("data-topic")); };
    });
    var ck = document.getElementById("tp-check");
    if (ck) ck.onclick = checkAnswer;
    var n = document.getElementById("tp-next");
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
      "<p>You got " + score + " out of " + TOTAL + " topics right.</p>" +
      '<div class="lc-done-actions">' +
      '<button type="button" class="lc-btn primary" id="tp-again">Play again</button>' +
      '<a class="lc-btn secondary" href="' + BACK + '">Back to unit</a>' +
      "</div></div></section>";
    document.getElementById("tp-again").onclick = startGame;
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
    var map = {
      a: "a", b: "b", c: "c", d: "d", e: "e", f: "f",
      "1": "a", "2": "b", "3": "c", "4": "d", "5": "e", "6": "f"
    };
    if (!checked[current] && map[k]) {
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
