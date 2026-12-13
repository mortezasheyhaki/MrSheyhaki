/* Match the details · Tactics For Listening Basic Unit 6
 * One recording. Match each person on the left with the detail about them on
 * the right. Tap a name, then its detail. Uses TFLUnit6Player + LAStars + LAFinish + LASfx.
 */
(function () {
  "use strict";

  var GAME_ID = "tfl-basic-u6-match-the-details";
  var GAME_NAME = "Match the details";
  var UNIT = "Unit 6 · Basic";
  var BACK = "../../";
  var AUDIO = "https://cdn.imgurl.ir/uploads/s549745_.mp3";

  var PEOPLE = ["Ryan", "Bridget", "Jake", "Marie", "Suzanne", "Rose", "Patrick", "Alison"];

  // detail letter -> text
  var DETAILS = {
    a: "is a teacher.",
    b: "just graduated from college.",
    c: "is trying to find a new job.",
    d: "works in a bookstore.",
    e: "works in a bank.",
    f: "works in a restaurant.",
    g: "is a receptionist.",
    h: "is a lawyer."
  };
  var LETTERS = ["a", "b", "c", "d", "e", "f", "g", "h"];

  // correct letter for each person, in the order of PEOPLE
  var ANSWERS = ["e", "f", "b", "h", "g", "c", "a", "d"];
  var TOTAL = PEOPLE.length;

  var app = document.getElementById("game-app");
  if (!app) return;

  var phase = "start";
  var matched = {};        // person index -> letter
  var matchedLetter = {};  // letter -> person index
  var selected = null;     // { side: "L"|"R", id }
  var mistakes = 0;
  var mistakeLog = [];
  var locked = false;
  var shake = null;
  var shakeTimer = null;
  var playRecorded = false;
  var msg = { text: "", kind: "" };

  var player = window.TFLUnit6Player
    ? window.TFLUnit6Player.createTrackPlayer({
        src: AUDIO,
        rewindSec: 5,
        subtitle: "Listen, then match each person with a detail"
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

  function matchedCount() { return Object.keys(matched).length; }

  function calcStars() {
    if (mistakes === 0) return 3;
    if (mistakes <= 2) return 2;
    return 1;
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
          score: matchedCount(),
          maxScore: TOTAL,
          accuracy: Math.round((matchedCount() / TOTAL) * 100),
          completed: true,
          stars: stars
        });
      }
    } catch (e) {}
  }

  function startGame() {
    stopAudio();
    if (window.LAFinish) LAFinish.startTimer();
    matched = {};
    matchedLetter = {};
    selected = null;
    mistakes = 0;
    mistakeLog = [];
    locked = false;
    shake = null;
    playRecorded = false;
    msg = { text: "Tap a name, then the detail you heard about that person.", kind: "" };
    phase = "play";
    render();
  }

  function tapLeft(p) {
    if (locked || matched[p] !== undefined) return;
    if (selected && selected.side === "L" && selected.id === p) {
      selected = null;
      msg = { text: "Tap a name, then the detail you heard about that person.", kind: "" };
      sfx("click");
      syncPlayUI();
      return;
    }
    if (selected && selected.side === "R") { evaluate(p, selected.id); return; }
    selected = { side: "L", id: p };
    msg = { text: "Now tap the detail about " + PEOPLE[p] + ".", kind: "" };
    sfx("click");
    syncPlayUI();
  }

  function tapRight(letter) {
    if (locked || matchedLetter[letter] !== undefined) return;
    if (selected && selected.side === "R" && selected.id === letter) {
      selected = null;
      msg = { text: "Tap a name, then the detail you heard about that person.", kind: "" };
      sfx("click");
      syncPlayUI();
      return;
    }
    if (selected && selected.side === "L") { evaluate(selected.id, letter); return; }
    selected = { side: "R", id: letter };
    msg = { text: "Now tap the name of the person this detail is about.", kind: "" };
    sfx("click");
    syncPlayUI();
  }

  function evaluate(p, letter) {
    selected = null;
    if (ANSWERS[p] === letter) {
      matched[p] = letter;
      matchedLetter[letter] = p;
      sfx("pop");
      msg = { text: "Yes! " + PEOPLE[p] + " " + DETAILS[letter], kind: "is-ok" };
      syncPlayUI();
      if (matchedCount() >= TOTAL) {
        locked = true;
        syncPlayUI();
        setTimeout(finish, 950);
      }
      return;
    }
    mistakes++;
    mistakeLog.push({
      prompt: PEOPLE[p],
      yours: "(" + letter + ") " + DETAILS[letter],
      answer: "(" + ANSWERS[p] + ") " + DETAILS[ANSWERS[p]]
    });
    sfx("wrong");
    shake = { p: p, letter: letter };
    msg = { text: "Not quite. Listen again and try another match.", kind: "is-bad" };
    syncPlayUI();
    if (shakeTimer) clearTimeout(shakeTimer);
    shakeTimer = setTimeout(function () { shake = null; syncPlayUI(); }, 380);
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
        score: matchedCount(),
        total: TOTAL,
        stars: stars,
        accuracy: Math.round((matchedCount() / TOTAL) * 100),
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

  /* ---------- views ---------- */

  function topBar(counter) {
    return (
      '<header class="lc-top">' +
      '<a class="lc-back" href="' + BACK + '" aria-label="Back to unit">←<span>Unit</span></a>' +
      '<div class="lc-top-center"><span class="lc-eyebrow">' + esc(UNIT) + "</span>" +
      "<strong>" + esc(GAME_NAME) + "</strong></div>" +
      '<span class="lc-counter" id="md-counter">' + esc(counter || "") + "</span>" +
      "</header>"
    );
  }

  function leftHtml(p) {
    var isMatched = matched[p] !== undefined;
    var isSel = selected && selected.side === "L" && selected.id === p;
    var cls = "md-item md-left";
    if (isMatched) cls += " is-matched";
    if (isSel) cls += " is-selected";
    if (shake && shake.p === p) cls += " is-shake";
    return (
      '<button type="button" class="' + cls + '" data-l="' + p + '"' + (isMatched || locked ? " disabled" : "") + ">" +
      '<span class="md-badge">' + (p + 1) + "</span>" +
      '<span class="md-text">' + esc(PEOPLE[p]) + "</span>" +
      '<span class="md-state' + (isMatched ? " is-filled" : "") + '">' + (isMatched ? esc(matched[p]) : "") + "</span>" +
      "</button>"
    );
  }

  function rightHtml(letter) {
    var isMatched = matchedLetter[letter] !== undefined;
    var isSel = selected && selected.side === "R" && selected.id === letter;
    var cls = "md-item md-right";
    if (isMatched) cls += " is-matched";
    if (isSel) cls += " is-selected";
    if (shake && shake.letter === letter) cls += " is-shake";
    return (
      '<button type="button" class="' + cls + '" data-r="' + letter + '"' + (isMatched || locked ? " disabled" : "") + ">" +
      '<span class="md-badge">' + letter + "</span>" +
      '<span class="md-text">' + esc(DETAILS[letter]) + "</span>" +
      '<span class="md-state' + (isMatched ? " is-filled" : "") + '">' + (isMatched ? esc(matchedLetter[letter] + 1) : "") + "</span>" +
      "</button>"
    );
  }

  function syncPlayUI() {
    var counter = document.getElementById("md-counter");
    if (counter) counter.textContent = matchedCount() + " / " + TOTAL;

    PEOPLE.forEach(function (_name, p) {
      var btn = app.querySelector('[data-l="' + p + '"]');
      if (!btn) return;
      var isMatched = matched[p] !== undefined;
      var isSel = !!(selected && selected.side === "L" && selected.id === p);
      var isShaking = !!(shake && shake.p === p);
      btn.disabled = isMatched || locked;
      btn.classList.toggle("is-matched", isMatched);
      btn.classList.toggle("is-selected", isSel);
      btn.classList.toggle("is-shake", isShaking);
      var stateEl = btn.querySelector(".md-state");
      if (stateEl) {
        stateEl.classList.toggle("is-filled", isMatched);
        stateEl.textContent = isMatched ? matched[p] : "";
      }
    });

    LETTERS.forEach(function (letter) {
      var btn = app.querySelector('[data-r="' + letter + '"]');
      if (!btn) return;
      var isMatched = matchedLetter[letter] !== undefined;
      var isSel = !!(selected && selected.side === "R" && selected.id === letter);
      var isShaking = !!(shake && shake.letter === letter);
      btn.disabled = isMatched || locked;
      btn.classList.toggle("is-matched", isMatched);
      btn.classList.toggle("is-selected", isSel);
      btn.classList.toggle("is-shake", isShaking);
      var stateEl = btn.querySelector(".md-state");
      if (stateEl) {
        stateEl.classList.toggle("is-filled", isMatched);
        stateEl.textContent = isMatched ? String(matchedLetter[letter] + 1) : "";
      }
    });

    app.querySelectorAll(".md-status").forEach(function (el) {
      var desktop = el.classList.contains("md-desktop-status");
      el.className = "md-status " + (desktop ? "md-desktop-status " : "md-mobile-status ") + (msg.kind || "");
      el.textContent = msg.text;
    });
  }

  function renderPlay() {
    app.innerHTML =
      topBar(matchedCount() + " / " + TOTAL) +
      '<main class="md-main">' +
        '<div class="md-deck">' +
          '<div class="mon-listen tfl-sticky-listen" id="md-listen"></div>' +
          '<p class="md-status md-desktop-status ' + msg.kind + '" aria-live="polite">' + esc(msg.text) + "</p>" +
          '<span class="lc-kbd">Shortcuts: <kbd>1</kbd>–<kbd>8</kbd> person · <kbd>A</kbd>–<kbd>H</kbd> detail · <kbd>Space</kbd>/<kbd>R</kbd> play · <kbd>←</kbd>/<kbd>→</kbd> seek</span>' +
        "</div>" +
        '<div class="md-board">' +
          '<section class="md-col" aria-label="People">' +
            '<h2 class="md-col-head">People</h2>' +
            PEOPLE.map(function (_n, p) { return leftHtml(p); }).join("") +
          "</section>" +
          '<section class="md-col" aria-label="Details">' +
            '<h2 class="md-col-head">Details</h2>' +
            LETTERS.map(rightHtml).join("") +
          "</section>" +
        "</div>" +
        '<p class="md-status md-mobile-status ' + msg.kind + '" aria-live="polite">' + esc(msg.text) + "</p>" +
      "</main>";

    var listenHost = document.getElementById("md-listen");
    if (player && listenHost) player.mount(listenHost);

    app.querySelectorAll("[data-l]").forEach(function (b) {
      b.onclick = function () { tapLeft(+b.getAttribute("data-l")); };
    });
    app.querySelectorAll("[data-r]").forEach(function (b) {
      b.onclick = function () { tapRight(b.getAttribute("data-r")); };
    });
  }

  function renderStart() {
    app.innerHTML =
      topBar("") +
      '<section class="lc-intro">' +
      '<div class="lc-intro-main">' +
      '<div class="lc-hero-icon" aria-hidden="true">🔎</div>' +
      "<h1>" + esc(GAME_NAME) + "</h1>" +
      '<p class="lc-intro-lede">Listen for the details. Match each person with what you hear about them.</p>' +
      '<div class="lc-start-row"><button type="button" class="lc-btn primary" id="md-start">Start listening →</button></div>' +
      "</div>" +
      '<ol class="lc-steps">' +
      '<li><span class="tip-num">1</span><span>Tap <strong>Play</strong> to hear the recording</span></li>' +
      '<li><span class="tip-num">2</span><span>Tap a <strong>name</strong>, then its <strong>detail</strong></span></li>' +
      '<li><span class="tip-num">3</span><span>Match all <strong>' + TOTAL + "</strong> people</span></li>" +
      "</ol></section>";
    document.getElementById("md-start").onclick = startGame;
  }

  function renderDone() {
    var stars = calcStars();
    var p = Math.round((matchedCount() / TOTAL) * 100);
    var headline = stars === 3 ? "Perfect!" : stars >= 2 ? "Great job!" : "Keep practising!";
    app.innerHTML =
      topBar("") +
      '<section class="lc-done"><div class="lc-result">' +
      '<div class="lc-ring" style="--p:' + p + '" aria-hidden="true"><div class="lc-ring-inner">' +
      '<span class="lc-ring-score">' + matchedCount() + "</span>" +
      '<span class="lc-ring-of">of ' + TOTAL + "</span></div></div>" +
      '<div class="lc-star-row" aria-label="' + stars + ' of 3 stars">' +
      '<span class="star' + (stars >= 1 ? " filled" : "") + '">★</span>' +
      '<span class="star' + (stars >= 2 ? " filled" : "") + '">★</span>' +
      '<span class="star' + (stars >= 3 ? " filled" : "") + '">★</span>' +
      "</div>" +
      "<h1>" + headline + "</h1>" +
      "<p>You matched " + TOTAL + " people with " + mistakes + (mistakes === 1 ? " mistake." : " mistakes.") + "</p>" +
      '<div class="lc-done-actions">' +
      '<button type="button" class="lc-btn primary" id="md-again">Play again</button>' +
      '<a class="lc-btn secondary" href="' + BACK + '">Back to unit</a>' +
      "</div></div></section>";
    document.getElementById("md-again").onclick = startGame;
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
    if (/^[1-8]$/.test(k)) { e.preventDefault(); tapLeft(+k - 1); }
    else if (LETTERS.indexOf(k) !== -1) { e.preventDefault(); tapRight(k); }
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
