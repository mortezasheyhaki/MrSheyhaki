/* Follow the Directions (Listening Maze) — Practical English 6 */
(function () {
  "use strict";

  var GAME_ID = "starter-pe6-follow-directions";
  var GAME_NAME = "Follow the Directions";

  var ITEMS = [
    { target: "bank",        clue: "It’s on the top-left corner, next to the restaurant." },
    { target: "restaurant",  clue: "Go past the bank on the top street. Stop right next to it." },
    { target: "school",      clue: "It’s on the top street, between the restaurant and the pharmacy." },
    { target: "pharmacy",    clue: "It’s across from the hospital, right next to the school." },
    { target: "post-office", clue: "Walk along the top street to the right. It’s next to the train station." },
    { target: "train",       clue: "It’s on the top-right corner, next to the post office." },
    { target: "museum",      clue: "Look in the middle row. It’s next to the hospital, across from the gas station." },
    { target: "hospital",    clue: "It’s right in the center, between the museum and the parking lot." },
    { target: "supermarket", clue: "It’s on the right side, across from the movie theater." },
    { target: "park",        clue: "It’s the big green square between the hotel and the movie theater." }
  ];

  var $ = function (id) { return document.getElementById(id); };
  var startScreen = $("startScreen");
  var gameScreen = $("gameScreen");
  var endScreen = $("endScreen");
  var clueCopy = $("clueCopy");
  var listenBtn = $("listenBtn");
  var hotspots = $("hotspots");
  var feedbackBar = $("feedbackBar");
  var nextBtn = $("nextBtn");
  var progressFill = $("progressFill");
  var progressText = $("progressText");
  var scoreText = $("scoreText");
  var hudLabel = $("hudLabel");
  var sparkleLayer = $("sparkleLayer");

  var selectedMode = "read";
  var activeMode = "read";
  var deck = [];
  var idx = 0;
  var correctCount = 0;
  var streak = 0;
  var bestStreak = 0;
  var answered = false;
  var mistakes = [];

  PE6.syncViewport();
  PE6.bindThemeButton($("themeBtn"));
  PE6.bindMuteButton($("muteBtn"));
  PE6.bindVoiceButton($("voiceBtn"));

  function show(w) {
    startScreen.hidden = w !== "start";
    gameScreen.hidden = w !== "game";
    endScreen.hidden = w !== "end";
  }

  function placeById(id) {
    return PE6.PLACES.find(function (p) { return p.id === id; });
  }

  function buildHotspots() {
    hotspots.innerHTML = "";
    PE6.PLACES.forEach(function (p) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "spot";
      btn.dataset.id = p.id;
      btn.style.left = p.box.left + "%";
      btn.style.top = p.box.top + "%";
      btn.style.width = p.box.width + "%";
      btn.style.height = p.box.height + "%";
      btn.setAttribute("aria-label", p.name);
      btn.addEventListener("click", function () { pick(p, btn); });
      hotspots.appendChild(btn);
    });
  }

  function updateHud() {
    progressText.textContent = Math.min(idx + 1, deck.length) + " / " + deck.length;
    scoreText.textContent = correctCount + " / " + deck.length;
    hudLabel.textContent = activeMode === "listen" ? "Listen Only · Ears mode" : "Read + Listen";
    progressFill.style.transform = "scaleX(" + (idx / deck.length) + ")";
  }

  function renderItem() {
    answered = false;
    nextBtn.hidden = true;
    feedbackBar.className = "feedback-bar";
    feedbackBar.textContent = "Tap the building on the map!";

    var item = deck[idx];
    clueCopy.textContent = activeMode === "listen"
      ? "Tap Play and listen carefully — then tap the building!"
      : item.clue;

    hotspots.querySelectorAll(".spot").forEach(function (b) {
      b.disabled = false;
      b.classList.remove("is-ok", "is-bad");
    });

    updateHud();
    if (deck[idx + 1]) PE6.prefetch(deck[idx + 1].clue);
    PE6.speak(item.clue, { button: listenBtn });
  }

  function pick(place, btn) {
    if (answered) return;
    answered = true;
    var item = deck[idx];
    var targetPlace = placeById(item.target);
    var ok = place.id === item.target;

    clueCopy.textContent = item.clue;
    hotspots.querySelectorAll(".spot").forEach(function (b) {
      b.disabled = true;
      if (b.dataset.id === item.target) b.classList.add("is-ok");
      else if (b === btn && !ok) b.classList.add("is-bad");
    });

    if (ok) {
      correctCount += 1;
      streak += 1;
      if (streak > bestStreak) bestStreak = streak;
      feedbackBar.className = "feedback-bar ok";
      feedbackBar.textContent = "✓ Found the " + targetPlace.name + "!";
      PE6.sfx("correct");
      PE6.burst(sparkleLayer, btn);
    } else {
      streak = 0;
      mistakes.push({ prompt: item.clue, yours: place.name, answer: targetPlace.name });
      feedbackBar.className = "feedback-bar bad";
      feedbackBar.textContent = "✕ That was the " + place.name + ". Look at the " + targetPlace.name + "!";
      PE6.sfx("wrong");
    }

    scoreText.textContent = correctCount + " / " + deck.length;
    progressFill.style.transform = "scaleX(" + ((idx + 1) / deck.length) + ")";
    nextBtn.hidden = false;
    nextBtn.textContent = idx + 1 >= deck.length ? "Finish →" : "Next →";
  }

  function advance() {
    PE6.stopAudio();
    if (idx + 1 >= deck.length) finishGame();
    else { idx += 1; renderItem(); }
  }

  function finishGame() {
    PE6.stopAudio();
    var acc = Math.round((correctCount / deck.length) * 100);
    var stars = PE6.calcStars(acc);
    PE6.sfx("win");
    var handled = PE6.finish({
      gameId: GAME_ID,
      gameName: GAME_NAME + (activeMode === "listen" ? " (Listen Only)" : ""),
      score: correctCount,
      total: deck.length,
      accuracy: acc,
      stars: stars,
      bestStreak: bestStreak,
      mistakes: mistakes,
      onAgain: function () { startGame(activeMode); },
      onModes: function () { PE6.stopAudio(); show("start"); }
    });
    if (!handled) {
      $("finalScore").textContent = correctCount + " / " + deck.length;
      $("finalAccuracy").textContent = acc + "%";
      $("finalStreak").textContent = String(bestStreak);
      $("endSummary").textContent = "You found " + correctCount + " of " + deck.length + " places on the map!";
      PE6.paintEndStars(document.querySelector(".end-stars"), stars);
      show("end");
    }
  }

  function startGame(mode) {
    activeMode = mode || selectedMode;
    PE6.stopAudio();
    deck = PE6.shuffle(ITEMS);
    idx = 0;
    correctCount = 0;
    streak = 0;
    bestStreak = 0;
    mistakes = [];
    buildHotspots();
    show("game");
    PE6.startTimer();
    renderItem();
  }

  document.querySelectorAll(".mode-card").forEach(function (card) {
    card.addEventListener("click", function () {
      PE6.sfx("click");
      selectedMode = card.dataset.mode || "read";
      document.querySelectorAll(".mode-card").forEach(function (c) {
        var on = c === card;
        c.classList.toggle("is-active", on);
        c.setAttribute("aria-checked", on ? "true" : "false");
      });
    });
  });

  $("startBtn").addEventListener("click", function () { PE6.sfx("click"); startGame(selectedMode); });
  listenBtn.addEventListener("click", function () { if (deck[idx]) PE6.speak(deck[idx].clue, { button: listenBtn }); });
  nextBtn.addEventListener("click", function () { PE6.sfx("click"); advance(); });
  $("quitBtn").addEventListener("click", function () { PE6.stopAudio(); show("start"); });
  $("playAgainBtn").addEventListener("click", function () { startGame(activeMode); });
  $("changeModeBtn").addEventListener("click", function () { PE6.stopAudio(); show("start"); });
})();
