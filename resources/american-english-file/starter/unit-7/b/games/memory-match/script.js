/* Memory Match — AEF Starter Unit 7B */
(function () {
  "use strict";

  var GAME_ID = "starter-7b-memory-match";
  var GAME_NAME = "Memory Match";

  var MOVIE_PAIRS = [
    { id: "action",    a: "Fast cars & stunts", b: "action",    speak: "action movie" },
    { id: "comedy",    a: "Funny jokes",        b: "comedy",    speak: "comedy" },
    { id: "horror",    a: "Ghosts & monsters",  b: "horror",    speak: "horror movie" },
    { id: "sci-fi",    a: "Aliens & robots",    b: "sci-fi",    speak: "sci-fi movie" },
    { id: "romance",   a: "Love story",         b: "romance",   speak: "romance movie" },
    { id: "animation", a: "Cartoon drawings",   b: "animation", speak: "animation" }
  ];

  var $ = function (id) { return document.getElementById(id); };
  var startScreen = $("startScreen");
  var gameScreen = $("gameScreen");
  var endScreen = $("endScreen");
  var memGrid = $("memGrid");
  var feedbackBar = $("feedbackBar");
  var hudLabel = $("hudLabel");
  var pairsText = $("pairsText");
  var movesText = $("movesText");
  var progressFill = $("progressFill");
  var sparkleLayer = $("sparkleLayer");

  var selectedMode = "pronouns";
  var activeMode = "pronouns";
  var cards = [];
  var openIdx = [];
  var matched = 0;
  var totalPairs = 0;
  var moves = 0;
  var locked = false;
  var flipTimer = null;

  U7B.syncViewport();
  U7B.bindThemeButton($("themeBtn"));
  U7B.bindMuteButton($("muteBtn"));
  U7B.bindVoiceButton($("voiceBtn"));

  function show(w) {
    startScreen.hidden = w !== "start";
    gameScreen.hidden = w !== "game";
    endScreen.hidden = w !== "end";
  }

  function clearFlip() {
    if (flipTimer) { clearTimeout(flipTimer); flipTimer = null; }
    locked = false;
  }

  function buildDeck(mode) {
    var list = [];
    if (mode === "pronouns") {
      // 7 pairs = 14 cards (clean balanced fit)
      U7B.PAIRS.forEach(function (p) {
        list.push({ pairId: p.id, text: p.subject, kind: "Subject", speak: p.subject });
        list.push({ pairId: p.id, text: p.object,  kind: "Object",  speak: p.object });
      });
    } else {
      // 6 pairs = 12 cards
      MOVIE_PAIRS.forEach(function (m) {
        list.push({ pairId: m.id, text: m.a, kind: "Clue",  speak: m.a });
        list.push({ pairId: m.id, text: m.b, kind: "Genre", speak: m.speak });
      });
    }
    totalPairs = list.length / 2;
    return U7B.shuffle(list);
  }

  function updateHud() {
    pairsText.textContent = matched + " / " + totalPairs + " pairs";
    movesText.textContent = moves + (moves === 1 ? " move" : " moves");
    progressFill.style.transform = "scaleX(" + (totalPairs ? matched / totalPairs : 0) + ")";
  }

  function renderBoard() {
    clearFlip();
    openIdx = [];
    matched = 0;
    moves = 0;
    cards = buildDeck(activeMode);
    hudLabel.textContent = activeMode === "pronouns" ? "Subject ↔ Object" : "Movie Clues ↔ Genre";
    feedbackBar.className = "feedback-bar";
    feedbackBar.textContent = "Flip any two cards to find a match!";
    memGrid.innerHTML = "";

    cards.forEach(function (c, i) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "mem-card";
      btn.dataset.idx = String(i);
      btn.setAttribute("aria-label", "Hidden card");
      btn.innerHTML =
        "<span class=\"face-back\" aria-hidden=\"true\">?</span>" +
        "<span class=\"face-front\">" +
          "<span class=\"card-kind\">" + c.kind + "</span>" +
          "<span>" + c.text + "</span>" +
        "</span>";
      btn.addEventListener("click", function () { flip(i, btn); });
      memGrid.appendChild(btn);
    });

    updateHud();
  }

  function flip(i, btn) {
    if (locked || btn.classList.contains("is-open") || btn.classList.contains("is-matched")) return;
    U7B.sfx("click");
    btn.classList.add("is-open");
    btn.setAttribute("aria-label", cards[i].kind + ": " + cards[i].text);
    openIdx.push(i);

    if (openIdx.length < 2) return;
    moves += 1;
    var aIdx = openIdx[0];
    var bIdx = openIdx[1];
    var a = cards[aIdx];
    var b = cards[bIdx];
    var elA = memGrid.children[aIdx];
    var elB = memGrid.children[bIdx];

    if (a.pairId === b.pairId) {
      matched += 1;
      elA.classList.remove("is-open");
      elB.classList.remove("is-open");
      elA.classList.add("is-matched");
      elB.classList.add("is-matched");
      elA.disabled = true;
      elB.disabled = true;
      openIdx = [];
      feedbackBar.className = "feedback-bar ok";
      feedbackBar.textContent = "✓ Match: " + a.text + " ↔ " + b.text;
      U7B.sfx("correct");
      U7B.burst(sparkleLayer, elB);
      U7B.speak(a.text + ", " + b.text);
      updateHud();

      if (matched === totalPairs) {
        setTimeout(finishGame, 520);
      }
    } else {
      locked = true;
      elA.classList.add("is-wrong");
      elB.classList.add("is-wrong");
      feedbackBar.className = "feedback-bar bad";
      feedbackBar.textContent = "✕ Not a match — remember their spots!";
      U7B.sfx("wrong");
      updateHud();

      flipTimer = setTimeout(function () {
        elA.classList.remove("is-open", "is-wrong");
        elB.classList.remove("is-open", "is-wrong");
        elA.setAttribute("aria-label", "Hidden card");
        elB.setAttribute("aria-label", "Hidden card");
        openIdx = [];
        locked = false;
        flipTimer = null;
      }, 720);
    }
  }

  function finishGame() {
    var acc = Math.min(100, Math.round((totalPairs / Math.max(moves, totalPairs)) * 100));
    var stars = moves <= totalPairs + 3 ? 3 : moves <= totalPairs + 7 ? 2 : 1;
    U7B.sfx("win");
    var handled = U7B.finish({
      gameId: GAME_ID,
      gameName: GAME_NAME + (activeMode === "movies" ? " (Movies)" : " (Pronouns)"),
      score: totalPairs,
      total: totalPairs,
      accuracy: acc,
      stars: stars,
      onAgain: function () { startGame(activeMode); },
      onModes: function () { clearFlip(); U7B.stopAudio(); show("start"); }
    });
    if (!handled) {
      $("finalPairs").textContent = totalPairs + " / " + totalPairs;
      $("finalMoves").textContent = String(moves);
      $("finalAccuracy").textContent = acc + "%";
      $("endSummary").textContent = "You found all " + totalPairs + " pairs in " + moves + " moves!";
      U7B.paintEndStars(document.querySelector(".end-stars"), stars);
      show("end");
    }
  }

  function startGame(mode) {
    activeMode = mode || selectedMode;
    U7B.stopAudio();
    show("game");
    U7B.startTimer();
    renderBoard();
  }

  document.querySelectorAll(".mode-card").forEach(function (card) {
    card.addEventListener("click", function () {
      U7B.sfx("click");
      selectedMode = card.dataset.mode || "pronouns";
      document.querySelectorAll(".mode-card").forEach(function (c) {
        var on = c === card;
        c.classList.toggle("is-active", on);
        c.setAttribute("aria-checked", on ? "true" : "false");
      });
    });
  });

  $("startBtn").addEventListener("click", function () { U7B.sfx("click"); startGame(selectedMode); });
  $("restartBtn").addEventListener("click", function () { U7B.sfx("click"); renderBoard(); });
  $("quitBtn").addEventListener("click", function () { clearFlip(); U7B.stopAudio(); show("start"); });
  $("playAgainBtn").addEventListener("click", function () { startGame(activeMode); });
  $("changeModeBtn").addEventListener("click", function () { clearFlip(); U7B.stopAudio(); show("start"); });
})();
