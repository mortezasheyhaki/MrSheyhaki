/* Dictation · Tactics For Listening Basic Unit 6
 * One recording. Listen to the conversation and write the missing words.
 * Uses LAStars + LAFinish + LASfx when present.
 */
(function () {
  "use strict";

  var GAME_ID = "tfl-basic-u6-dictation-my-job";
  var GAME_NAME = "Dictation";
  var UNIT = "Unit 6 · Basic";
  var BACK = "../../";
  var AUDIO = "https://cdn.imgurl.ir/uploads/i804627_.mp3";

  // the five missing answers, as on the answer sheet
  var ITEMS = [
    { answer: "receptionist" },
    { answer: "architect" },
    { answer: "make money" },   // two words, two blanks
    { answer: "office" },
    { answer: "classes" }
  ];
  var TOTAL = ITEMS.length;
  // which item each text box belongs to (six boxes, five items)
  var INPUT_ITEM = [0, 1, 2, 2, 3, 4];
  var INPUTS = INPUT_ITEM.length;
  // box widths in characters, roughly the length of each missing word
  var INPUT_WIDTH = [11, 9, 4, 5, 6, 7];

  // the conversation. Numbers are text box indexes.
  var LINES = [
    { s: "A", parts: ["My job is so boring. I really don't like being a ", 0, "."] },
    { s: "B", parts: ["Really? Maybe you should try something new."] },
    { s: "A", parts: ["I don't know. I've always wanted to be an ", 1, ", but I'd have to go back to school."] },
    { s: "B", parts: ["So do it!"] },
    { s: "A", parts: ["I can't. I need to ", 2, " ", 3, ", so I can't quit my job."] },
    { s: "B", parts: ["Could you work part time in an ", 4, " and also take ", 5, "?"] },
    { s: "A", parts: ["Well, maybe. I'll think about it."] }
  ];

  var app = document.getElementById("game-app");
  if (!app) return;

  var phase = "start";
  var values = [];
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
  function norm(s) {
    return String(s || "").toLowerCase().replace(/[.,!?'"]/g, "").replace(/\s+/g, " ").trim();
  }

  /* ---------- audio ---------- */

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
    var b = document.getElementById("dc-play");
    var t = document.getElementById("dc-play-title");
    if (b) {
      b.className = "mon-play" + (playing ? " is-playing" : "") + (audioError ? " is-error" : "");
      b.setAttribute("aria-label", playLabel());
      b.innerHTML = playIcon();
    }
    if (t) t.textContent = playLabel();
  }

  /* ---------- grading ---------- */

  function itemValue(i) {
    var parts = [];
    INPUT_ITEM.forEach(function (item, k) {
      if (item === i) parts.push(values[k] || "");
    });
    return parts.join(" ");
  }
  function itemRight(i) {
    return norm(itemValue(i)) === norm(ITEMS[i].answer);
  }
  function score() {
    var n = 0;
    ITEMS.forEach(function (_it, i) { if (itemRight(i)) n++; });
    return n;
  }
  // an answer is filled when any of its boxes has text, so "make money"
  // can be written in one box or in two
  function itemFilled(i) {
    return INPUT_ITEM.some(function (item, k) {
      return item === i && String(values[k] || "").trim() !== "";
    });
  }
  function filledCount() {
    var n = 0;
    ITEMS.forEach(function (_it, i) { if (itemFilled(i)) n++; });
    return n;
  }
  function calcStars() {
    var s = score();
    if (s === TOTAL) return 3;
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

  /* ---------- flow ---------- */

  function startGame() {
    if (window.LAFinish) LAFinish.startTimer();
    values = [];
    for (var k = 0; k < INPUTS; k++) values.push("");
    checked = false;
    playRecorded = false;
    stopAudio();
    phase = "play";
    render();
  }

  function check() {
    if (checked || filledCount() < TOTAL) return;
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

  function boxHtml(k) {
    var cls = "dc-input";
    if (checked) cls += itemRight(INPUT_ITEM[k]) ? " is-right" : " is-wrong";
    return (
      '<input type="text" class="' + cls + '" data-k="' + k + '" value="' + esc(values[k]) + '"' +
      (checked ? " disabled" : "") + ' autocomplete="off" autocapitalize="off" spellcheck="false"' +
      ' aria-label="Missing word ' + (k + 1) + '" style="--w:' + INPUT_WIDTH[k] + 'ch">'
    );
  }

  function lineHtml(line) {
    var inner = line.parts.map(function (p) {
      return typeof p === "number" ? boxHtml(p) : esc(p);
    }).join("");
    return (
      '<p class="dc-line"><span class="dc-speaker dc-' + (line.s === "A" ? "a" : "b") + '" aria-label="Speaker ' + esc(line.s) + '">' +
      esc(line.s) + "</span><span class=\"dc-text\">" + inner + "</span></p>"
    );
  }

  function answerKeyHtml() {
    if (!checked) return "";
    return (
      '<p class="dc-key"><strong>Answers:</strong> ' +
      ITEMS.map(function (it, i) {
        return (i + 1) + ". " + esc(it.answer);
      }).join(" · ") +
      "</p>"
    );
  }

  function footHtml() {
    if (checked) {
      return (
        '<div class="mon-foot-action">' +
        '<span class="mon-foot-text ' + (score() === TOTAL ? "is-ok" : "") + '">You got ' + score() + " of " + TOTAL + " right.</span>" +
        '<button type="button" class="mon-next" id="dc-results">See results →</button>' +
        "</div>"
      );
    }
    if (filledCount() === TOTAL) {
      return (
        '<div class="mon-foot-action">' +
        '<span class="mon-foot-text">All answers written.</span>' +
        '<button type="button" class="mon-next" id="dc-check">Check answers</button>' +
        "</div>"
      );
    }
    return '<div class="mon-foot"><p class="mon-foot-text">Write the missing words. ' + filledCount() + " of " + TOTAL + " answers filled.</p></div>";
  }

  function renderStart() {
    app.innerHTML =
      topBar("") +
      '<section class="lc-intro">' +
      '<div class="lc-intro-main">' +
      '<div class="lc-hero-icon" aria-hidden="true">✍️</div>' +
      "<h1>" + esc(GAME_NAME) + "</h1>" +
      '<p class="lc-intro-lede">Listen to the conversation and write the missing words.</p>' +
      '<div class="lc-start-row"><button type="button" class="lc-btn primary" id="dc-start">Start listening →</button></div>' +
      "</div>" +
      '<ol class="lc-steps">' +
      '<li><span class="tip-num">1</span><span>Tap <strong>Play</strong> to hear the conversation</span></li>' +
      '<li><span class="tip-num">2</span><span>Write each <strong>missing word</strong></span></li>' +
      '<li><span class="tip-num">3</span><span>Check your answers</span></li>' +
      "</ol></section>";
    document.getElementById("dc-start").onclick = startGame;
  }

  function renderPlay() {
    var playCls = "mon-play" + (playing ? " is-playing" : "") + (audioError ? " is-error" : "");
    app.innerHTML =
      topBar(filledCount() + " / " + TOTAL) +
      '<main class="dc-main">' +
      '<div class="mon-listen">' +
      '<button type="button" class="' + playCls + '" id="dc-play" aria-label="' + esc(playLabel()) + '">' + playIcon() + "</button>" +
      '<div class="mon-listen-text">' +
      '<p class="mon-listen-title" id="dc-play-title">' + esc(playLabel()) + "</p>" +
      '<p class="mon-listen-sub">Listen, then write the missing words</p>' +
      "</div></div>" +
      '<section class="dc-card" aria-label="Conversation">' +
      '<p class="dc-head">Conversation</p>' +
      LINES.map(lineHtml).join("") +
      "</section>" +
      answerKeyHtml() +
      '<div class="dc-foot">' + footHtml() + "</div>" +
      "</main>";
    bind();
  }

  function bind() {
    var p = document.getElementById("dc-play");
    if (p) p.onclick = function () { if (playing) { stopAudio(); updatePlayUI(); } else play(); };
    app.querySelectorAll(".dc-input").forEach(function (box) {
      box.oninput = function () {
        values[+box.getAttribute("data-k")] = box.value;
        updateFoot();
      };
      box.onkeydown = function (e) {
        if (e.key === "Enter") {
          e.preventDefault();
          var next = app.querySelector('.dc-input[data-k="' + (+box.getAttribute("data-k") + 1) + '"]');
          if (next) next.focus(); else check();
        }
      };
    });
    var c = document.getElementById("dc-check");
    if (c) c.onclick = check;
    var r = document.getElementById("dc-results");
    if (r) r.onclick = finish;
  }

  // update only the footer while typing, so the text box keeps focus
  function updateFoot() {
    if (checked) return;
    var f = app.querySelector(".dc-foot");
    if (!f) return;
    f.innerHTML = footHtml();
    var c = document.getElementById("dc-check");
    if (c) c.onclick = check;
  }

  function focusBox(k) {
    var b = app.querySelector('.dc-input[data-k="' + k + '"]');
    if (b) b.focus();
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
      "<p>You got " + s + " of " + TOTAL + " words right.</p>" +
      '<div class="lc-done-actions">' +
      '<button type="button" class="lc-btn primary" id="dc-again">Play again</button>' +
      '<a class="lc-btn secondary" href="' + BACK + '">Back to unit</a>' +
      "</div></div></section>";
    document.getElementById("dc-again").onclick = startGame;
  }

  function render() {
    if (phase === "start") renderStart();
    else if (phase === "play") renderPlay();
    else renderDone();
  }

  document.addEventListener("keydown", function (e) {
    if (phase !== "play" || e.target.tagName === "INPUT") return;
    if (e.key.toLowerCase() === "r") { e.preventDefault(); if (playing) { stopAudio(); updatePlayUI(); } else play(); }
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
