/* Sentence Speaking – Clothes · AEF Starter Unit 9B */
(function () {
  "use strict";

  var prompts = [
    { sentence: "I'm wearing a shirt and a skirt.", image: "https://cdn.imgurl.ir/uploads/n182445_a_shirt_and_a_st.png" },
    { sentence: "I'm wearing a red sweater.", image: "https://cdn.imgurl.ir/uploads/e340185_a_red_swer.png" },
    { sentence: "I'm wearing a new suit.", image: "https://cdn.imgurl.ir/uploads/j111_a_new_suit.png" },
    { sentence: "I'm wearing an old coat.", image: "https://cdn.imgurl.ir/uploads/r091876_an_old_coat.png" },
    { sentence: "I'm wearing a black jacket.", image: "https://cdn.imgurl.ir/uploads/y75934_a_black_jacket.png" },
    { sentence: "I'm wearing blue shoes.", image: "https://cdn.imgurl.ir/uploads/l4986_blue_shoes.png" },
    { sentence: "I'm wearing green sneakers.", image: "https://cdn.imgurl.ir/uploads/p38982_green_sneakers.png" }
  ];

  var GAME_ID = "starter-9b-sentence-speaking";
  var SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  var startScreen = document.querySelector("#startScreen");
  var gameScreen = document.querySelector("#gameScreen");
  var finishScreen = document.querySelector("#finishScreen");
  var startButton = document.querySelector("#startButton");
  var againButton = document.querySelector("#againButton");
  var picture = document.querySelector("#picture");
  var sentence = document.querySelector("#sentence");
  var progressText = document.querySelector("#progressText");
  var progressFill = document.querySelector("#progressFill");
  var heard = document.querySelector("#heard");
  var feedback = document.querySelector("#feedback");
  var micButton = document.querySelector("#micButton");
  var micText = document.querySelector("#micText");
  var listenBtn = document.querySelector("#listenBtn");
  var supportMessage = document.querySelector("#supportMessage");
  var fallbackBox = document.querySelector("#fallbackBox");
  var fallbackInput = document.querySelector("#fallbackInput");
  var fallbackCheck = document.querySelector("#fallbackCheck");
  var typeToggleBtn = document.querySelector("#typeToggleBtn");
  var finishScore = document.querySelector("#finishScore");

  var order = [];
  var index = 0;
  var score = 0;
  var recognition = null;
  var listening = false;
  var answerLocked = false;
  var advanceTimer = null;

  function sfx(kind) {
    var U = window.U9B && window.U9B.sfx;
    if (U) {
      if (kind === "ok") return U.ok();
      if (kind === "bad") return U.bad();
      if (kind === "win") return U.win();
      if (kind === "micOn") return U.micOn();
      if (kind === "micOff") return U.micOff();
      return U.tap();
    }
    try {
      if (window.LASfx) {
        if (kind === "ok" && LASfx.correct) LASfx.correct();
        else if (kind === "bad" && LASfx.wrong) LASfx.wrong();
        else if (kind === "win" && LASfx.win) LASfx.win();
      }
    } catch (_) {}
  }

  function shuffle(items) {
    var copy = items.slice();
    for (var i = copy.length - 1; i > 0; i -= 1) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function normalize(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/[’‘]/g, "'")
      .replace(/\bi am\b/g, "i'm")
      .replace(/[.,!?;:]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function currentPrompt() { return order[index]; }

  function showFallback(show) {
    if (!fallbackBox) return;
    fallbackBox.classList.toggle("hidden", !show);
    if (typeToggleBtn) {
      typeToggleBtn.textContent = show ? "Hide typing box" : "Prefer typing?";
    }
    if (show && fallbackInput) {
      setTimeout(function () {
        try { fallbackInput.focus({ preventScroll: true }); } catch (_) {}
      }, 60);
    }
  }

  function stopRecognition(silent) {
    var wasListening = listening;
    if (recognition) {
      try { recognition.stop(); } catch (_) {}
    }
    listening = false;
    if (wasListening && !silent) sfx("micOff");
    micButton.classList.remove("is-listening");
    micButton.setAttribute("aria-pressed", "false");
    micText.textContent = "Speak";
  }

  function setFeedback(message, type) {
    feedback.textContent = message;
    feedback.className = "ss-feedback" + (type ? " " + type : "");
  }

  function renderRound() {
    var prompt = currentPrompt();
    if (!prompt) return finishGame();
    if (advanceTimer) { clearTimeout(advanceTimer); advanceTimer = null; }
    answerLocked = false;
    picture.src = prompt.image;
    picture.alt = "Picture for: " + prompt.sentence;
    sentence.textContent = prompt.sentence;
    progressText.textContent = (index + 1) + " / " + order.length;
    if (progressFill) {
      progressFill.style.width = Math.round(((index + 1) / order.length) * 100) + "%";
    }
    heard.textContent = SpeechRecognition ? "Press the microphone and speak." : "Listen to the model or type the sentence below.";
    setFeedback("", "");
    if (fallbackInput) {
      fallbackInput.value = "";
      fallbackInput.disabled = false;
    }
    if (fallbackCheck) fallbackCheck.disabled = false;
    stopRecognition(true);
    exposeState();
  }

  function setupRecognition() {
    if (!SpeechRecognition) {
      micButton.disabled = true;
      micButton.classList.add("hidden");
      if (typeToggleBtn) typeToggleBtn.classList.add("hidden");
      showFallback(true);
      supportMessage.textContent = "Voice recognition is unavailable in this browser. Type the sentence above instead.";
      return false;
    }
    recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = function () {
      listening = true;
      sfx("micOn");
      micButton.classList.add("is-listening");
      micButton.setAttribute("aria-pressed", "true");
      micText.textContent = "Listening";
      heard.textContent = "Listening… say the sentence now.";
      setFeedback("", "");
    };

    recognition.onresult = function (event) {
      var transcript = "";
      for (var i = event.resultIndex; i < event.results.length; i += 1) {
        transcript += event.results[i][0].transcript;
      }
      heard.textContent = "Heard: “" + transcript.trim() + "”";

      var finalResult = event.results[event.results.length - 1];
      if (finalResult && finalResult.isFinal) checkAnswer(transcript);
    };

    recognition.onerror = function (event) {
      listening = false;
      sfx("micOff");
      micButton.classList.remove("is-listening");
      micButton.setAttribute("aria-pressed", "false");
      micText.textContent = "Speak";
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setFeedback("Microphone access was blocked. Allow microphone access or type below.", "bad");
        showFallback(true);
      } else if (event.error === "no-speech") {
        setFeedback("I didn't hear you. Press the microphone and try again.", "bad");
      } else {
        setFeedback("Voice recognition stopped. Press the microphone and try again.", "bad");
      }
      sfx("bad");
    };

    recognition.onend = function () {
      listening = false;
      micButton.classList.remove("is-listening");
      micButton.setAttribute("aria-pressed", "false");
      micText.textContent = "Speak";
    };
    return true;
  }

  function startListening() {
    if (answerLocked) return;
    if (!SpeechRecognition) return;
    if (!recognition) setupRecognition();
    if (!recognition) return;
    if (listening) { stopRecognition(); return; }
    heard.textContent = "Listening… say the sentence now.";
    try { recognition.start(); }
    catch (_) { stopRecognition(); }
  }

  function checkAnswer(transcript) {
    if (answerLocked) return;
    var expected = normalize(currentPrompt().sentence);
    var spoken = normalize(transcript);
    if (!spoken) return;
    if (spoken === expected) {
      answerLocked = true;
      stopRecognition(true);
      if (fallbackInput) fallbackInput.disabled = true;
      if (fallbackCheck) fallbackCheck.disabled = true;
      score += 1;
      setFeedback("✓ Correct!", "good");
      heard.textContent = "Accepted: “" + String(transcript).trim() + "”";
      sfx("ok");
      if (window.U9B && U9B.burst) U9B.burst(sentence, ["🎙️", "✨", "⭐"]);
      advanceTimer = window.setTimeout(function () {
        index += 1;
        if (index >= order.length) finishGame();
        else renderRound();
      }, 900);
    } else {
      sfx("bad");
      setFeedback("Not accepted. Say or type the exact sentence shown above.", "bad");
    }
  }

  function startGame() {
    if (advanceTimer) { clearTimeout(advanceTimer); advanceTimer = null; }
    if (window.LAFinish) { try { LAFinish.startTimer(); } catch (_) {} }
    stopRecognition(true);
    order = shuffle(prompts);
    index = 0;
    score = 0;
    startScreen.classList.add("hidden");
    finishScreen.classList.add("hidden");
    gameScreen.classList.remove("hidden");
    setupRecognition();
    renderRound();
  }

  function finishGame() {
    stopRecognition(true);
    sfx("win");
    if (window.U9B && U9B.celebrate) U9B.celebrate();
    var total = prompts.length;
    var accuracy = total ? Math.round((score / total) * 100) : 0;
    var stars = accuracy >= 90 ? 3 : accuracy >= 70 ? 2 : accuracy >= 40 ? 1 : 0;
    try {
      if (window.LAStars) {
        LAStars.recordPlay(GAME_ID);
        LAStars.saveFromAccuracy(GAME_ID, accuracy);
      }
    } catch (_) {}
    finishScore.textContent = score + " / " + total;
    document.querySelector("#finishMessage").textContent = "You completed all " + total + " sentences with " + accuracy + "% exact matches.";
    gameScreen.classList.add("hidden");
    finishScreen.classList.remove("hidden");
    try {
      if (window.LAFinish) {
        var timeMs = LAFinish.stopTimer();
        LAFinish.show({
          gameId: GAME_ID,
          score: score,
          total: total,
          stars: stars,
          timeMs: timeMs,
          onAgain: startGame,
          onModes: function () { location.href = "../"; },
          backHref: "../",
          save: false
        });
        return;
      }
    } catch (_) {}
    exposeState();
  }

  function exposeState() {
    var p = currentPrompt();
    window.__sentenceSpeakingState = { index: index, score: score, total: prompts.length, expected: p ? p.sentence : null, listening: listening };
  }

  startButton.addEventListener("click", startGame);
  againButton.addEventListener("click", startGame);
  micButton.addEventListener("click", startListening);
  if (listenBtn) {
    listenBtn.addEventListener("click", function () {
      var p = currentPrompt();
      if (p && window.U9B && U9B.speakText) U9B.speakText(p.sentence);
    });
  }
  if (typeToggleBtn) {
    typeToggleBtn.addEventListener("click", function () {
      var isHidden = fallbackBox && fallbackBox.classList.contains("hidden");
      showFallback(isHidden);
    });
  }
  if (fallbackCheck) {
    fallbackCheck.addEventListener("click", function () {
      if (fallbackInput) checkAnswer(fallbackInput.value);
    });
  }
  if (fallbackInput) {
    fallbackInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        checkAnswer(fallbackInput.value);
      }
    });
  }

  setupRecognition();
  exposeState();
})();
