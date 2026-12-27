/**
 * Listen & Complete · AEF Starter Unit 11B
 * - Natural American English sentence audio via /api/unit11a/tts (zero robotic voices)
 * - Choose (3 chips) & Type It modes
 */
(function () {
  "use strict";

  var GAME_ID = "starter-11b-listen-and-complete";
  var GAME_NAME = "Listen & Complete (11B)";
  var ROUND_SIZE = 10;

  var $ = function (id) { return document.getElementById(id); };
  var startScreen = $("startScreen");
  var gameScreen = $("gameScreen");
  var endScreen = $("endScreen");
  var voiceBtn = $("voiceBtn");
  var voiceNote = $("voiceNote");
  var hudLabel = $("hudLabel");
  var progressText = $("progressText");
  var scoreText = $("scoreText");
  var streakText = $("streakText");
  var progressFill = $("progressFill");
  var stageCard = $("stageCard");
  var gapSentence = $("gapSentence");
  var listenBtn = $("listenBtn");
  var slowBtn = $("slowBtn");
  var chipsGrid = $("chipsGrid");
  var typeForm = $("typeForm");
  var typeInput = $("typeInput");
  var checkBtn = $("checkBtn");
  var feedbackBar = $("feedbackBar");
  var nextBtn = $("nextBtn");
  var sparkleLayer = $("sparkleLayer");

  U11B.syncViewport();
  U11B.bindThemeButton($("themeBtn"));
  U11B.bindMuteButton($("muteBtn"));

  function paintVoice() {
    var v = U11B.getVoice();
    voiceBtn.title = "Voice: " + v;
    voiceNote.innerHTML = "Natural voice: <strong>" + v + "</strong> · " + ROUND_SIZE + " sentences per round";
  }
  paintVoice();
  voiceBtn.addEventListener("click", function () {
    U11B.cycleVoice();
    paintVoice();
    if (!gameScreen.hidden && current) U11B.speak(current.full, { button: listenBtn });
  });

  var selectedMode = "choice";
  var activeMode = "choice";
  var deck = [];
  var index = 0;
  var score = 0;
  var streak = 0;
  var bestStreak = 0;
  var correctCount = 0;
  var answered = false;
  var current = null;

  function show(s) {
    startScreen.hidden = s !== "start";
    gameScreen.hidden = s !== "game";
    endScreen.hidden = s !== "end";
  }

  document.querySelectorAll(".mode-card").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll(".mode-card").forEach(function (b) {
        var on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-checked", on ? "true" : "false");
      });
      selectedMode = btn.getAttribute("data-mode") || "choice";
    });
  });

  function escapeHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function renderGap(text, filledWord) {
    var parts = text.split("___");
    var slot = filledWord
      ? "<span class=\"gap-slot is-filled\">" + escapeHtml(filledWord) + "</span>"
      : "<span class=\"gap-slot\">&nbsp;&nbsp;&nbsp;&nbsp;</span>";
    gapSentence.innerHTML = escapeHtml(parts[0] || "") + slot + escapeHtml(parts[1] || "");
  }

  function pickDistractors(verb) {
    var pool = U11B.VERBS.filter(function (v) { return v.past !== verb.past; });
    return U11B.shuffle(pool).slice(0, 2).map(function (v) { return v.past; });
  }

  function updateHud() {
    progressText.textContent = (index + 1) + " / " + deck.length;
    scoreText.textContent = score + " pts";
    streakText.textContent = "×" + streak;
    progressFill.style.width = "100%";
    progressFill.style.transform = "scaleX(" + (index / deck.length) + ")";
  }

  function renderItem() {
    current = deck[index];
    answered = false;
    stageCard.className = "stage-card";
    renderGap(current.blank, "");
    nextBtn.hidden = true;
    feedbackBar.className = "feedback-bar";
    feedbackBar.textContent = activeMode === "choice" ? "Listen and tap the missing verb." : "Listen and type the missing verb.";

    if (activeMode === "choice") {
      chipsGrid.hidden = false;
      typeForm.hidden = true;
      chipsGrid.innerHTML = "";
      var options = U11B.shuffle([current.past].concat(pickDistractors(current)));
      options.forEach(function (word) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "chip-btn";
        b.textContent = word;
        b.addEventListener("click", function () { submitChoice(word, b); });
        chipsGrid.appendChild(b);
      });
    } else {
      chipsGrid.hidden = true;
      typeForm.hidden = false;
      typeInput.value = "";
      typeInput.className = "";
      typeInput.disabled = false;
      checkBtn.disabled = false;
      setTimeout(function () { try { typeInput.focus(); } catch (e) {} }, 40);
    }

    updateHud();
    if (deck[index + 1]) U11B.prefetch(deck[index + 1].full);
    U11B.speak(current.full, {
      button: listenBtn,
      onError: function () { feedbackBar.textContent = "Audio unavailable — tap Listen to retry."; }
    });
  }

  function completeItem(ok, msg) {
    answered = true;
    renderGap(current.blank, current.past);
    if (ok) {
      correctCount += 1;
      streak += 1;
      if (streak > bestStreak) bestStreak = streak;
      score += 100 + Math.min(streak - 1, 5) * 15;
      stageCard.classList.add("is-ok");
      U11B.sfx("correct");
      U11B.burst(sparkleLayer, stageCard);
      feedbackBar.className = "feedback-bar ok";
    } else {
      streak = 0;
      stageCard.classList.add("is-bad");
      U11B.sfx("wrong");
      feedbackBar.className = "feedback-bar bad";
    }
    feedbackBar.textContent = msg;
    nextBtn.hidden = false;
    nextBtn.textContent = index === deck.length - 1 ? "See score →" : "Next →";
    updateHud();
    progressFill.style.transform = "scaleX(" + ((index + 1) / deck.length) + ")";
  }

  function submitChoice(word, btn) {
    if (answered) return;
    var ok = word === current.past;
    chipsGrid.querySelectorAll(".chip-btn").forEach(function (el) {
      el.disabled = true;
      if (el.textContent === current.past) el.classList.add("is-ok");
      else if (el === btn && !ok) el.classList.add("is-bad");
    });
    completeItem(ok, ok ? "Correct! " + current.base + " → " + current.past + " " + current.ipa : "It was \"" + current.past + "\" (" + current.base + ").");
  }

  typeForm.addEventListener("submit", function (e) {
    e.preventDefault();
    if (answered) return nextItem();
    var typed = U11B.norm(typeInput.value);
    if (!typed) {
      feedbackBar.className = "feedback-bar bad";
      feedbackBar.textContent = "Type the verb you heard.";
      return;
    }
    var ok = typed === current.past.toLowerCase();
    typeInput.classList.add(ok ? "is-ok" : "is-bad");
    typeInput.disabled = true;
    checkBtn.disabled = true;
    completeItem(ok, ok ? "Correct! " + current.base + " → " + current.past + " " + current.ipa : "You wrote \"" + typed + "\" — answer is \"" + current.past + "\".");
  });

  function startGame() {
    activeMode = selectedMode;
    deck = U11B.shuffle(U11B.VERBS).slice(0, ROUND_SIZE);
    index = 0;
    score = 0;
    streak = 0;
    bestStreak = 0;
    correctCount = 0;
    hudLabel.textContent = (activeMode === "type" ? "Type It" : "Choose") + " · " + ROUND_SIZE + " sentences";
    show("game");
    renderItem();
  }

  function nextItem() {
    U11B.stopAudio();
    if (index < deck.length - 1) {
      index += 1;
      renderItem();
    } else {
      var acc = Math.round((correctCount / deck.length) * 100);
      var stars = U11B.calcStars(acc);
      U11B.sfx("win");
      var handled = U11B.finish({
        gameId: GAME_ID,
        gameName: GAME_NAME,
        score: score,
        total: deck.length * 100,
        accuracy: acc,
        stars: stars,
        bestStreak: bestStreak,
        onPlayAgain: startGame,
        onChangeMode: function () { U11B.stopAudio(); show("start"); }
      });
      if (!handled) {
        $("endSummary").textContent = "You completed " + correctCount + " of " + deck.length + " sentences (" + acc + "%).";
        $("finalScore").textContent = String(score);
        $("finalAccuracy").textContent = acc + "%";
        $("finalStreak").textContent = String(bestStreak);
        U11B.paintEndStars(document.querySelector(".end-stars"), stars);
        show("end");
      }
    }
  }

  listenBtn.addEventListener("click", function () { if (current) U11B.speak(current.full, { button: listenBtn }); });
  slowBtn.addEventListener("click", function () { if (current) U11B.speak(current.full, { rate: 0.8, button: slowBtn }); });
  nextBtn.addEventListener("click", nextItem);
  $("startBtn").addEventListener("click", startGame);
  $("quitBtn").addEventListener("click", function () { U11B.stopAudio(); show("start"); });
  $("playAgainBtn").addEventListener("click", startGame);
  $("changeModeBtn").addEventListener("click", function () { show("start"); });
})();
