/* Excuse Me! Dialogue Order — Practical English 6 */
(function () {
  "use strict";

  var GAME_ID = "starter-pe6-excuse-me-order";
  var GAME_NAME = "Excuse Me! Order";

  var DIALOGUES = [
    {
      title: "Finding the bank",
      lines: [
        { spk: "A", text: "Excuse me. Is there a bank near here?" },
        { spk: "B", text: "Yes. Go straight on and turn left." },
        { spk: "A", text: "Thank you very much!" },
        { spk: "B", text: "You’re welcome!" }
      ]
    },
    {
      title: "Where is the pharmacy?",
      lines: [
        { spk: "A", text: "Excuse me, where’s the pharmacy?" },
        { spk: "B", text: "It’s on First Street, next to the school." },
        { spk: "A", text: "Is it across from the hospital?" },
        { spk: "B", text: "Yes, that’s right!" }
      ]
    },
    {
      title: "To the train station",
      lines: [
        { spk: "A", text: "Excuse me. Can you help me?" },
        { spk: "B", text: "Of course. Where do you want to go?" },
        { spk: "A", text: "To the train station, please." },
        { spk: "B", text: "Turn right at the corner. It’s on the right." }
      ]
    },
    {
      title: "Finding the park",
      lines: [
        { spk: "A", text: "Excuse me. Where’s the park?" },
        { spk: "B", text: "It’s between the hotel and the movie theater." },
        { spk: "A", text: "Is it far from here?" },
        { spk: "B", text: "No, just walk straight for two minutes." }
      ]
    },
    {
      title: "At the museum",
      lines: [
        { spk: "A", text: "Excuse me. Is this the museum?" },
        { spk: "B", text: "No, this is the hospital." },
        { spk: "A", text: "Oh, sorry! Where’s the museum?" },
        { spk: "B", text: "It’s right next to the hospital, on the left." }
      ]
    },
    {
      title: "Parking lot help",
      lines: [
        { spk: "A", text: "Excuse me. Is there a parking lot near here?" },
        { spk: "B", text: "Yes! Turn left at the supermarket." },
        { spk: "A", text: "Great, thanks a lot!" },
        { spk: "B", text: "No problem. Have a good day!" }
      ]
    }
  ];

  var $ = function (id) { return document.getElementById(id); };
  var startScreen = $("startScreen");
  var gameScreen = $("gameScreen");
  var endScreen = $("endScreen");
  var hudLabel = $("hudLabel");
  var progressText = $("progressText");
  var scoreText = $("scoreText");
  var progressFill = $("progressFill");
  var builtList = $("builtList");
  var poolList = $("poolList");
  var feedbackBar = $("feedbackBar");
  var listenBtn = $("listenBtn");
  var nextBtn = $("nextBtn");
  var sparkleLayer = $("sparkleLayer");

  var selectedMode = "all";
  var activeMode = "all";
  var deck = [];
  var idx = 0;
  var step = 0;
  var totalMistakes = 0;
  var dialogueMistake = false;
  var perfectDialogues = 0;

  PE6.syncViewport();
  PE6.bindThemeButton($("themeBtn"));
  PE6.bindMuteButton($("muteBtn"));
  PE6.bindVoiceButton($("voiceBtn"));

  function show(w) {
    startScreen.hidden = w !== "start";
    gameScreen.hidden = w !== "game";
    endScreen.hidden = w !== "end";
  }

  function dialogueScript(d) {
    return d.lines.map(function (l) { return l.text; }).join(" ");
  }

  function renderDialogue() {
    var d = deck[idx];
    step = 0;
    dialogueMistake = false;
    listenBtn.hidden = true;
    nextBtn.hidden = true;
    hudLabel.textContent = d.title;
    progressText.textContent = (idx + 1) + " / " + deck.length;
    scoreText.textContent = perfectDialogues + " perfect";
    progressFill.style.transform = "scaleX(" + (idx / deck.length) + ")";

    builtList.innerHTML = "<div class=\"built-empty\">Tap line 1 below to start the conversation</div>";
    feedbackBar.className = "feedback-bar";
    feedbackBar.textContent = "Tap the FIRST line of the conversation!";

    var order = PE6.shuffle(d.lines.map(function (line, i) { return { i: i, line: line }; }));
    poolList.innerHTML = "";
    order.forEach(function (entry) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "line-btn";
      btn.textContent = entry.line.text;
      btn.addEventListener("click", function () { pickLine(entry, btn); });
      poolList.appendChild(btn);
    });

    PE6.prefetch(dialogueScript(d));
  }

  function pickLine(entry, btn) {
    var d = deck[idx];
    if (entry.i === step) {
      if (step === 0) builtList.innerHTML = "";
      var row = document.createElement("div");
      row.className = "built-line";
      row.innerHTML = "<span class=\"spk\">" + entry.line.spk + ":</span><span>" + entry.line.text + "</span>";
      builtList.appendChild(row);
      btn.disabled = true;
      step += 1;
      PE6.sfx("click");

      if (step >= d.lines.length) {
        if (!dialogueMistake) perfectDialogues += 1;
        scoreText.textContent = perfectDialogues + " perfect";
        progressFill.style.transform = "scaleX(" + ((idx + 1) / deck.length) + ")";
        feedbackBar.className = "feedback-bar ok";
        feedbackBar.textContent = "✓ Dialogue complete! Listen or continue.";
        listenBtn.hidden = false;
        nextBtn.hidden = false;
        nextBtn.textContent = idx + 1 >= deck.length ? "Finish →" : "Next dialogue →";
        PE6.sfx("correct");
        PE6.burst(sparkleLayer, builtList);
      } else {
        feedbackBar.className = "feedback-bar";
        feedbackBar.textContent = "Good! Now tap line " + (step + 1) + ".";
      }
    } else {
      dialogueMistake = true;
      totalMistakes += 1;
      btn.classList.remove("is-bad");
      void btn.offsetWidth;
      btn.classList.add("is-bad");
      feedbackBar.className = "feedback-bar bad";
      feedbackBar.textContent = "✕ Not that line yet — read carefully and try again!";
      PE6.sfx("wrong");
    }
  }

  function advance() {
    PE6.stopAudio();
    if (idx + 1 >= deck.length) finishGame();
    else { idx += 1; renderDialogue(); }
  }

  function finishGame() {
    PE6.stopAudio();
    var totalLines = deck.reduce(function (s, d) { return s + d.lines.length; }, 0);
    var acc = Math.max(40, Math.round(((totalLines - Math.min(totalMistakes, totalLines)) / totalLines) * 100));
    var stars = PE6.calcStars(acc);
    PE6.sfx("win");
    var handled = PE6.finish({
      gameId: GAME_ID,
      gameName: GAME_NAME + (activeMode === "quick" ? " (Quick 3)" : ""),
      score: perfectDialogues,
      total: deck.length,
      accuracy: acc,
      stars: stars,
      onAgain: function () { startGame(activeMode); },
      onModes: function () { PE6.stopAudio(); show("start"); }
    });
    if (!handled) {
      $("finalScore").textContent = perfectDialogues + " / " + deck.length;
      $("finalAccuracy").textContent = acc + "%";
      $("finalMistakes").textContent = String(totalMistakes);
      $("endSummary").textContent = "You completed " + deck.length + " dialogues with " + totalMistakes + " slips.";
      PE6.paintEndStars(document.querySelector(".end-stars"), stars);
      show("end");
    }
  }

  function startGame(mode) {
    activeMode = mode || selectedMode;
    PE6.stopAudio();
    deck = PE6.shuffle(DIALOGUES).slice(0, activeMode === "quick" ? 3 : DIALOGUES.length);
    idx = 0;
    totalMistakes = 0;
    perfectDialogues = 0;
    show("game");
    PE6.startTimer();
    renderDialogue();
  }

  document.querySelectorAll(".mode-card").forEach(function (card) {
    card.addEventListener("click", function () {
      PE6.sfx("click");
      selectedMode = card.dataset.mode || "all";
      document.querySelectorAll(".mode-card").forEach(function (c) {
        var on = c === card;
        c.classList.toggle("is-active", on);
        c.setAttribute("aria-checked", on ? "true" : "false");
      });
    });
  });

  $("startBtn").addEventListener("click", function () { PE6.sfx("click"); startGame(selectedMode); });
  listenBtn.addEventListener("click", function () {
    if (deck[idx]) PE6.speak(dialogueScript(deck[idx]), { button: listenBtn });
  });
  nextBtn.addEventListener("click", function () { PE6.sfx("click"); advance(); });
  $("quitBtn").addEventListener("click", function () { PE6.stopAudio(); show("start"); });
  $("playAgainBtn").addEventListener("click", function () { startGame(activeMode); });
  $("changeModeBtn").addEventListener("click", function () { PE6.stopAudio(); show("start"); });
})();
