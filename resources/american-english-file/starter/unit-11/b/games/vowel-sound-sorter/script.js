/**
 * Vowel Sound Sorter · AEF Starter Unit 11B
 * - Sort the 10 irregular past verbs across 4 shared vowel groups:
 *   /ɔ/ (saw), /ɛ/ (egg), /æ/ (cat), /oʊ/ (boat)
 * - See & Sort + Ear & Sort (natural TTS audio-first)
 */
(function () {
  "use strict";

  var GAME_ID = "starter-11b-vowel-sound-sorter";
  var GAME_NAME = "Vowel Sound Sorter (11B)";

  var TARGET_VERBS = U11B.VERBS.filter(function (v) {
    return ["ɔ", "ɛ", "æ", "oʊ"].indexOf(v.vowel) !== -1;
  });

  var $ = function (id) { return document.getElementById(id); };
  var startScreen = $("startScreen");
  var gameScreen = $("gameScreen");
  var endScreen = $("endScreen");
  var voiceBtn = $("voiceBtn");
  var hudLabel = $("hudLabel");
  var progressText = $("progressText");
  var scoreText = $("scoreText");
  var streakText = $("streakText");
  var progressFill = $("progressFill");
  var stageCard = $("stageCard");
  var stageKicker = $("stageKicker");
  var verbWord = $("verbWord");
  var verbSub = $("verbSub");
  var listenBtn = $("listenBtn");
  var slowBtn = $("slowBtn");
  var bucketGrid = $("bucketGrid");
  var feedbackBar = $("feedbackBar");
  var nextBtn = $("nextBtn");
  var sparkleLayer = $("sparkleLayer");

  U11B.syncViewport();
  U11B.bindThemeButton($("themeBtn"));
  U11B.bindMuteButton($("muteBtn"));

  voiceBtn.title = "Voice: " + U11B.getVoice();
  voiceBtn.addEventListener("click", function () {
    var v = U11B.cycleVoice();
    voiceBtn.title = "Voice: " + v;
    if (!gameScreen.hidden && current) U11B.speak(current.past + ".", { button: listenBtn });
  });

  var selectedMode = "see";
  var activeMode = "see";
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
      selectedMode = btn.getAttribute("data-mode") || "see";
    });
  });

  function renderBuckets() {
    bucketGrid.innerHTML = "";
    U11B.VOWEL_GROUPS.forEach(function (g) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "bucket-btn";
      b.setAttribute("data-vowel", g.key);
      b.innerHTML = "<span class=\"bucket-ipa\">" + g.label + "</span><span class=\"bucket-cue\">like &ldquo;" + g.cue + "&rdquo;</span>";
      b.addEventListener("click", function () { pickBucket(g.key, b); });
      bucketGrid.appendChild(b);
    });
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
    nextBtn.hidden = true;
    feedbackBar.className = "feedback-bar";
    feedbackBar.textContent = "Tap the matching vowel sound.";

    if (activeMode === "ear") {
      stageKicker.textContent = "Listen and choose the vowel sound";
      verbWord.textContent = "• • •";
      verbWord.classList.add("is-hidden");
      verbSub.textContent = "Word reveals after you answer";
    } else {
      stageKicker.textContent = "Which vowel sound is in this verb?";
      verbWord.textContent = current.past;
      verbWord.classList.remove("is-hidden");
      verbSub.textContent = current.base + " → " + current.past;
    }

    renderBuckets();
    updateHud();

    if (deck[index + 1]) U11B.prefetch(deck[index + 1].past + ".");
    if (activeMode === "ear") {
      U11B.speak(current.past + ".", {
        button: listenBtn,
        onError: function () { feedbackBar.textContent = "Audio unavailable — tap Listen to retry."; }
      });
    } else {
      U11B.prefetch(current.past + ".");
    }
  }

  function pickBucket(vowelKey, btn) {
    if (answered) return;
    answered = true;
    var ok = vowelKey === current.vowel;
    var group = U11B.VOWEL_GROUPS.filter(function (g) { return g.key === current.vowel; })[0];

    bucketGrid.querySelectorAll(".bucket-btn").forEach(function (el) {
      el.disabled = true;
      var k = el.getAttribute("data-vowel");
      if (k === current.vowel) el.classList.add("is-ok");
      else if (el === btn && !ok) el.classList.add("is-bad");
    });

    verbWord.textContent = current.past;
    verbWord.classList.remove("is-hidden");
    verbSub.textContent = current.base + " → " + current.past + "  " + current.ipa;

    if (ok) {
      correctCount += 1;
      streak += 1;
      if (streak > bestStreak) bestStreak = streak;
      score += 100 + Math.min(streak - 1, 5) * 15;
      stageCard.classList.add("is-ok");
      U11B.sfx("correct");
      U11B.burst(sparkleLayer, btn);
      feedbackBar.className = "feedback-bar ok";
      feedbackBar.textContent = "Right! " + current.past + " has " + group.label + " (like \"" + group.cue + "\").";
    } else {
      streak = 0;
      stageCard.classList.add("is-bad");
      U11B.sfx("wrong");
      feedbackBar.className = "feedback-bar bad";
      feedbackBar.textContent = current.past + " is " + group.label + " (like \"" + group.cue + "\").";
    }

    nextBtn.hidden = false;
    nextBtn.textContent = index === deck.length - 1 ? "See score →" : "Next →";
    updateHud();
    progressFill.style.transform = "scaleX(" + ((index + 1) / deck.length) + ")";
  }

  function startGame() {
    activeMode = selectedMode;
    deck = U11B.shuffle(TARGET_VERBS);
    index = 0;
    score = 0;
    streak = 0;
    bestStreak = 0;
    correctCount = 0;
    hudLabel.textContent = (activeMode === "ear" ? "Ear & Sort" : "See & Sort") + " · " + deck.length + " verbs";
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
        $("endSummary").textContent = "You sorted " + correctCount + " of " + deck.length + " verbs correctly (" + acc + "%).";
        $("finalScore").textContent = String(score);
        $("finalAccuracy").textContent = acc + "%";
        $("finalStreak").textContent = String(bestStreak);
        U11B.paintEndStars(document.querySelector(".end-stars"), stars);
        show("end");
      }
    }
  }

  listenBtn.addEventListener("click", function () { if (current) U11B.speak(current.past + ".", { button: listenBtn }); });
  slowBtn.addEventListener("click", function () { if (current) U11B.speak(current.past + ".", { rate: 0.8, button: slowBtn }); });
  nextBtn.addEventListener("click", nextItem);
  $("startBtn").addEventListener("click", startGame);
  $("quitBtn").addEventListener("click", function () { U11B.stopAudio(); show("start"); });
  $("playAgainBtn").addEventListener("click", startGame);
  $("changeModeBtn").addEventListener("click", function () { show("start"); });
})();
