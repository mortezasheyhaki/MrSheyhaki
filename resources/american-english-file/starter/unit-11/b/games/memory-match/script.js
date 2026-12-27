/**
 * Memory Match · AEF Starter Unit 11B (Irregular Past Verbs)
 * - Match base form ↔ irregular past form
 * - Quick 6 Pairs (12 cards) & Challenge 8 Pairs (16 cards)
 * - Optional natural voice pronunciation on match via /api/unit11a/tts
 */
(function () {
  "use strict";

  var GAME_ID = "starter-11b-memory-match";
  var GAME_NAME = "Memory Match (11B)";
  var READ_KEY = "u11bMemAutoRead";

  var $ = function (id) { return document.getElementById(id); };
  var startScreen = $("startScreen");
  var gameScreen = $("gameScreen");
  var endScreen = $("endScreen");
  var board = $("board");
  var hudLabel = $("hudLabel");
  var pairsText = $("pairsText");
  var movesText = $("movesText");
  var timeText = $("timeText");
  var progressFill = $("progressFill");
  var feedbackBar = $("feedbackBar");
  var bestLine = $("bestLine");
  var voiceReadBtn = $("voiceReadBtn");
  var sparkleLayer = $("sparkleLayer");

  U11B.syncViewport();
  U11B.bindThemeButton($("themeBtn"));
  U11B.bindMuteButton($("muteBtn"));

  var autoRead = true;
  try {
    if (localStorage.getItem(READ_KEY) === "0") autoRead = false;
  } catch (e) {}

  function paintReadBtn() {
    voiceReadBtn.classList.toggle("is-off", !autoRead);
    voiceReadBtn.title = autoRead ? "Auto-pronounce matches: ON" : "Auto-pronounce matches: OFF";
  }
  paintReadBtn();
  voiceReadBtn.addEventListener("click", function () {
    autoRead = !autoRead;
    try { localStorage.setItem(READ_KEY, autoRead ? "1" : "0"); } catch (e) {}
    paintReadBtn();
  });

  var selectedPairs = 6;
  var totalPairs = 6;
  var cards = [];
  var flipped = [];
  var matchedPairs = 0;
  var moves = 0;
  var lock = false;
  var timerId = null;
  var startedAt = 0;
  var elapsedSec = 0;

  function show(screen) {
    startScreen.hidden = screen !== "start";
    gameScreen.hidden = screen !== "game";
    endScreen.hidden = screen !== "end";
  }

  function formatTime(sec) {
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return m + ":" + (s < 10 ? "0" + s : s);
  }

  function bestKey(pairs) {
    return "u11bMemBestMoves_" + pairs;
  }

  function paintBest() {
    var b = U11B.getBest(bestKey(selectedPairs));
    if (b > 0) {
      bestLine.hidden = false;
      bestLine.innerHTML = "Best (" + selectedPairs + " pairs): <strong>" + b + " moves</strong>";
    } else {
      bestLine.hidden = true;
    }
  }
  paintBest();

  document.querySelectorAll(".mode-card").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll(".mode-card").forEach(function (b) {
        var on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-checked", on ? "true" : "false");
      });
      selectedPairs = Number(btn.getAttribute("data-pairs")) || 6;
      paintBest();
    });
  });

  function stopTimer() {
    if (timerId) { clearInterval(timerId); timerId = null; }
  }

  function startTimer() {
    stopTimer();
    startedAt = Date.now();
    elapsedSec = 0;
    timeText.textContent = "0:00";
    timerId = setInterval(function () {
      elapsedSec = Math.floor((Date.now() - startedAt) / 1000);
      timeText.textContent = formatTime(elapsedSec);
    }, 500);
  }

  function updateHud() {
    pairsText.textContent = matchedPairs + " / " + totalPairs;
    movesText.textContent = moves + (moves === 1 ? " move" : " moves");
    progressFill.style.width = "100%";
    progressFill.style.transform = "scaleX(" + (matchedPairs / totalPairs) + ")";
  }

  function buildBoard() {
    totalPairs = selectedPairs;
    var chosen = U11B.shuffle(U11B.VERBS).slice(0, totalPairs);
    var deck = [];
    chosen.forEach(function (v) {
      deck.push({ pairId: v.id, kind: "base", text: v.base, ipa: v.baseIpa, verb: v });
      deck.push({ pairId: v.id, kind: "past", text: v.past, ipa: v.ipa, verb: v });
    });
    cards = U11B.shuffle(deck);
    flipped = [];
    matchedPairs = 0;
    moves = 0;
    lock = false;

    board.className = "board pairs-" + totalPairs;
    board.innerHTML = "";
    hudLabel.textContent = totalPairs + " pairs · Match base ↔ past";
    feedbackBar.className = "feedback-bar";
    feedbackBar.textContent = "Tap any two cards to find a match.";

    cards.forEach(function (card, idx) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "card-btn";
      btn.setAttribute("data-idx", String(idx));
      btn.setAttribute("aria-label", "Hidden card " + (idx + 1));

      var inner = document.createElement("div");
      inner.className = "card-inner";

      var front = document.createElement("div");
      front.className = "card-face card-front";
      front.textContent = "?";

      var back = document.createElement("div");
      back.className = "card-face card-back " + (card.kind === "past" ? "is-past" : "is-base");

      var role = document.createElement("span");
      role.className = "card-role";
      role.textContent = card.kind === "past" ? "past" : "base";

      var word = document.createElement("span");
      word.className = "card-word";
      word.textContent = card.text;

      var ipa = document.createElement("span");
      ipa.className = "card-ipa";
      ipa.textContent = card.ipa;

      back.appendChild(role);
      back.appendChild(word);
      back.appendChild(ipa);
      inner.appendChild(front);
      inner.appendChild(back);
      btn.appendChild(inner);

      btn.addEventListener("click", function () { onFlip(idx, btn); });
      board.appendChild(btn);
    });

    updateHud();
    startTimer();
    show("game");
  }

  function onFlip(idx, btn) {
    if (lock || btn.classList.contains("is-flipped") || btn.classList.contains("is-matched")) return;
    U11B.sfx("tap");
    btn.classList.add("is-flipped");
    var c = cards[idx];
    btn.setAttribute("aria-label", (c.kind === "past" ? "Past: " : "Base: ") + c.text);
    flipped.push({ idx: idx, btn: btn, card: c });

    if (flipped.length < 2) return;

    moves += 1;
    lock = true;
    var a = flipped[0];
    var b = flipped[1];
    var isMatch = a.card.pairId === b.card.pairId && a.card.kind !== b.card.kind;

    if (isMatch) {
      matchedPairs += 1;
      a.btn.classList.add("is-matched");
      b.btn.classList.add("is-matched");
      a.btn.disabled = true;
      b.btn.disabled = true;
      U11B.sfx("correct");
      U11B.burst(sparkleLayer, b.btn);
      feedbackBar.className = "feedback-bar ok";
      feedbackBar.textContent = "Match: " + a.card.verb.base + " → " + a.card.verb.past + " " + a.card.verb.ipa;
      if (autoRead) {
        U11B.speak(a.card.verb.past + ".");
      }
      flipped = [];
      lock = false;
      updateHud();

      if (matchedPairs === totalPairs) {
        stopTimer();
        setTimeout(finishGame, 480);
      }
    } else {
      a.btn.classList.add("is-miss");
      b.btn.classList.add("is-miss");
      U11B.sfx("wrong");
      feedbackBar.className = "feedback-bar bad";
      feedbackBar.textContent = "Not a pair — try again.";
      updateHud();
      setTimeout(function () {
        a.btn.classList.remove("is-flipped", "is-miss");
        b.btn.classList.remove("is-flipped", "is-miss");
        a.btn.setAttribute("aria-label", "Hidden card " + (a.idx + 1));
        b.btn.setAttribute("aria-label", "Hidden card " + (b.idx + 1));
        flipped = [];
        lock = false;
      }, 650);
    }
  }

  function finishGame() {
    var ideal = totalPairs;
    var efficiency = Math.min(100, Math.round((ideal / Math.max(ideal, moves)) * 100));
    var score = Math.max(100, totalPairs * 150 - Math.max(0, moves - totalPairs) * 20 - Math.max(0, elapsedSec - totalPairs * 4) * 2);
    var stars = moves <= totalPairs + 3 ? 3 : moves <= totalPairs * 2 ? 2 : 1;

    var prevBest = U11B.getBest(bestKey(totalPairs));
    if (!prevBest || moves < prevBest) U11B.setBest(bestKey(totalPairs), moves);
    paintBest();

    U11B.sfx("win");
    var handled = U11B.finish({
      gameId: GAME_ID,
      gameName: GAME_NAME,
      score: score,
      total: totalPairs * 150,
      accuracy: efficiency,
      stars: stars,
      bestStreak: totalPairs,
      onPlayAgain: buildBoard,
      onChangeMode: function () { stopTimer(); U11B.stopAudio(); show("start"); }
    });

    if (!handled) {
      $("finalMoves").textContent = String(moves);
      $("finalTime").textContent = formatTime(elapsedSec);
      $("finalScore").textContent = String(score);
      $("endSummary").textContent = "You matched all " + totalPairs + " irregular verb pairs in " + moves + " moves.";
      U11B.paintEndStars(document.querySelector(".end-stars"), stars);
      show("end");
    }
  }

  $("startBtn").addEventListener("click", buildBoard);
  $("restartBtn").addEventListener("click", function () { stopTimer(); U11B.stopAudio(); buildBoard(); });
  $("quitBtn").addEventListener("click", function () { stopTimer(); U11B.stopAudio(); show("start"); });
  $("playAgainBtn").addEventListener("click", buildBoard);
  $("changeModeBtn").addEventListener("click", function () { show("start"); });
})();
