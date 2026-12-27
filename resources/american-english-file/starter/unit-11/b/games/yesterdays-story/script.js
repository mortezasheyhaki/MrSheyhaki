/**
 * Yesterday's Story Builder · AEF Starter Unit 11B
 * - Two short diary stories covering all 14 irregular past verbs (7 + 7)
 * - Tap-to-place word bank (mobile friendly, zero drag struggles)
 * - Natural audio narration unlocks once solved via /api/unit11a/tts
 */
(function () {
  "use strict";

  var GAME_ID = "starter-11b-yesterdays-story";
  var GAME_NAME = "Story Builder (11B)";

  var STORIES = [
    {
      title: "A Busy Day",
      parts: [
        "Yesterday ", " a very busy day. I ", " up at six and ", " the house at seven. I ",
        " to the city by train, ", " a sandwich, and ", " a quick lunch. Then I ", " by the river for ten minutes."
      ],
      answers: ["was", "got", "left", "went", "bought", "had", "sat"]
    },
    {
      title: "Weekend Message",
      parts: [
        "On Saturday my friends ", " in town. I ", " them at the café and ", " hello. Later, Sara ",
        " me some photos, and I ", " a short email back. I ", " my brother everything, and we ", " our homework on Sunday."
      ],
      answers: ["were", "saw", "said", "sent", "wrote", "told", "did"]
    }
  ];

  var $ = function (id) { return document.getElementById(id); };
  var startScreen = $("startScreen");
  var gameScreen = $("gameScreen");
  var endScreen = $("endScreen");
  var voiceBtn = $("voiceBtn");
  var hudLabel = $("hudLabel");
  var filledText = $("filledText");
  var triesText = $("triesText");
  var progressFill = $("progressFill");
  var storyCard = $("storyCard");
  var bankWrap = $("bankWrap");
  var feedbackBar = $("feedbackBar");
  var checkBtn = $("checkBtn");
  var listenStoryBtn = $("listenStoryBtn");
  var nextStoryBtn = $("nextStoryBtn");
  var sparkleLayer = $("sparkleLayer");

  U11B.syncViewport();
  U11B.bindThemeButton($("themeBtn"));
  U11B.bindMuteButton($("muteBtn"));

  voiceBtn.title = "Voice: " + U11B.getVoice();
  voiceBtn.addEventListener("click", function () {
    var v = U11B.cycleVoice();
    voiceBtn.title = "Voice: " + v;
  });

  var selectedStoryIdx = 0;
  var activeStoryIdx = 0;
  var slots = [];       // array of word strings or ""
  var bankOrder = [];   // shuffled words
  var activeSlot = 0;
  var tries = 1;
  var solved = false;
  var lockedOk = [];    // boolean per slot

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
      selectedStoryIdx = Number(btn.getAttribute("data-story")) || 0;
    });
  });

  function fullStoryText(story) {
    var out = "";
    for (var i = 0; i < story.answers.length; i++) {
      out += story.parts[i] + story.answers[i];
    }
    return out + story.parts[story.answers.length];
  }

  function findNextEmpty(fromIdx) {
    for (var i = fromIdx; i < slots.length; i++) {
      if (!slots[i] && !lockedOk[i]) return i;
    }
    for (var j = 0; j < slots.length; j++) {
      if (!slots[j] && !lockedOk[j]) return j;
    }
    return -1;
  }

  function render() {
    var story = STORIES[activeStoryIdx];
    var filledCount = slots.filter(Boolean).length;
    filledText.textContent = filledCount + " / " + slots.length;
    triesText.textContent = "Try " + tries;
    progressFill.style.width = "100%";
    progressFill.style.transform = "scaleX(" + (filledCount / slots.length) + ")";
    checkBtn.disabled = solved || filledCount < slots.length;

    // Render story paragraph
    var p = document.createElement("p");
    for (var i = 0; i < story.answers.length; i++) {
      p.appendChild(document.createTextNode(story.parts[i]));
      var b = document.createElement("button");
      b.type = "button";
      b.className = "blank-btn";
      if (lockedOk[i]) b.classList.add("is-ok");
      else if (slots[i]) b.classList.add("is-filled");
      if (!solved && i === activeSlot && !lockedOk[i]) b.classList.add("is-active");
      b.textContent = slots[i] || "___";
      b.setAttribute("aria-label", "Blank " + (i + 1) + (slots[i] ? ": " + slots[i] : ", empty"));
      b.disabled = solved || lockedOk[i];
      (function (slotIdx) {
        b.addEventListener("click", function () {
          if (solved || lockedOk[slotIdx]) return;
          if (slots[slotIdx]) {
            slots[slotIdx] = "";
            U11B.sfx("tap");
          }
          activeSlot = slotIdx;
          render();
        });
      })(i);
      p.appendChild(b);
    }
    p.appendChild(document.createTextNode(story.parts[story.answers.length]));
    storyCard.innerHTML = "";
    storyCard.appendChild(p);

    // Render word bank
    bankWrap.innerHTML = "";
    bankOrder.forEach(function (word) {
      var used = slots.indexOf(word) !== -1;
      var chip = document.createElement("button");
      chip.type = "button";
      chip.className = "bank-chip" + (used ? " is-used" : "");
      chip.textContent = word;
      chip.disabled = solved || used;
      chip.addEventListener("click", function () {
        if (solved || used) return;
        var target = (activeSlot >= 0 && !lockedOk[activeSlot]) ? activeSlot : findNextEmpty(0);
        if (target === -1) return;
        slots[target] = word;
        U11B.sfx("tap");
        var nextEmpty = findNextEmpty(target + 1);
        activeSlot = nextEmpty;
        render();
      });
      bankWrap.appendChild(chip);
    });
  }

  function startStory(idx) {
    activeStoryIdx = idx;
    var story = STORIES[activeStoryIdx];
    slots = story.answers.map(function () { return ""; });
    lockedOk = story.answers.map(function () { return false; });
    bankOrder = U11B.shuffle(story.answers);
    activeSlot = 0;
    tries = 1;
    solved = false;
    hudLabel.textContent = story.title + " · " + story.answers.length + " blanks";
    feedbackBar.className = "feedback-bar";
    feedbackBar.textContent = "Tap a word from the bank to fill the highlighted blank.";
    checkBtn.hidden = false;
    listenStoryBtn.hidden = true;
    nextStoryBtn.hidden = true;
    show("game");
    render();
    U11B.prefetch(fullStoryText(story));
  }

  checkBtn.addEventListener("click", function () {
    if (solved) return;
    var story = STORIES[activeStoryIdx];
    var wrongCount = 0;
    for (var i = 0; i < story.answers.length; i++) {
      if (slots[i] === story.answers[i]) {
        lockedOk[i] = true;
      } else {
        wrongCount += 1;
      }
    }

    if (wrongCount === 0) {
      solved = true;
      U11B.sfx("win");
      U11B.burst(sparkleLayer, storyCard);
      feedbackBar.className = "feedback-bar ok";
      feedbackBar.textContent = "Perfect! Tap Listen to hear the whole story.";
      checkBtn.hidden = true;
      listenStoryBtn.hidden = false;
      nextStoryBtn.hidden = false;
      nextStoryBtn.textContent = activeStoryIdx === 0 ? "Story 2 →" : "Finish →";
      render();
      U11B.speak(fullStoryText(story), { button: listenStoryBtn });
    } else {
      tries += 1;
      U11B.sfx("wrong");
      feedbackBar.className = "feedback-bar bad";
      feedbackBar.textContent = wrongCount + (wrongCount === 1 ? " verb is" : " verbs are") + " out of place — tap to fix it.";
      render();
      // Visually mark wrong slots
      var blankBtns = storyCard.querySelectorAll(".blank-btn");
      for (var j = 0; j < story.answers.length; j++) {
        if (!lockedOk[j] && blankBtns[j]) {
          blankBtns[j].classList.add("is-bad");
        }
      }
    }
  });

  listenStoryBtn.addEventListener("click", function () {
    U11B.speak(fullStoryText(STORIES[activeStoryIdx]), { button: listenStoryBtn });
  });

  nextStoryBtn.addEventListener("click", function () {
    U11B.stopAudio();
    if (activeStoryIdx === 0) {
      startStory(1);
    } else {
      var score = Math.max(200, 700 - (tries - 1) * 100);
      var stars = tries === 1 ? 3 : tries <= 2 ? 2 : 1;
      var handled = U11B.finish({
        gameId: GAME_ID,
        gameName: GAME_NAME,
        score: score,
        total: 700,
        accuracy: tries === 1 ? 100 : tries === 2 ? 80 : 60,
        stars: stars,
        bestStreak: 7,
        onPlayAgain: function () { startStory(0); },
        onChangeMode: function () { U11B.stopAudio(); show("start"); }
      });
      if (!handled) {
        $("endSummary").textContent = "You completed the story using the irregular past verbs.";
        $("finalCorrect").textContent = "7/7";
        $("finalTries").textContent = String(tries);
        $("finalScore").textContent = String(score);
        U11B.paintEndStars(document.querySelector(".end-stars"), stars);
        show("end");
      }
    }
  });

  $("startBtn").addEventListener("click", function () { startStory(selectedStoryIdx); });
  $("quitBtn").addEventListener("click", function () { U11B.stopAudio(); show("start"); });
  $("playAgainBtn").addEventListener("click", function () { startStory(activeStoryIdx); });
  $("changeModeBtn").addEventListener("click", function () { show("start"); });
})();
