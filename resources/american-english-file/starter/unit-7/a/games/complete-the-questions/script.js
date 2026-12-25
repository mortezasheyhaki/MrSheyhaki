/**
 * Complete the Questions · AEF Starter Unit 7A
 * Student A (8) & Student B (8) — one question at a time.
 * Players can type OR speak the question (SpeechRecognition + Gemini Transcribe fallback).
 */
(function () {
  "use strict";

  var GAME_ID = "starter-7a-complete-the-questions";
  var GAME_NAME = "Complete the Questions";
  var MUTE_KEY = "laFinishMuted";
  var THEME_KEY = "mrsheyhaki-theme";

  var host = location.hostname.toLowerCase();
  var savedApi = "";
  try { savedApi = (localStorage.getItem("laAdminApiBase") || "").replace(/\/+$/, ""); } catch (e) {}
  var API = /^(www\.)?mrsheyhaki\.ir$|\.github\.io$/.test(host) ? (savedApi || "https://mrsheyhaki-multiplayer.onrender.com") : "";

  var SET_A = [
    { set: "A", num: 1, example: true, starter: "Where", prompt: "do usually on vacation go you", answer: "do you usually go on vacation", full: "Where do you usually go on vacation?" },
    { set: "A", num: 2, starter: "What", prompt: "stores favorite your are", answer: "are your favorite stores", full: "What are your favorite stores?" },
    { set: "A", num: 3, starter: "What", prompt: "play your phone games on do you", answer: "games do you play on your phone", full: "What games do you play on your phone?" },
    { set: "A", num: 4, starter: "Do", prompt: "fast food on eat you weekend the", answer: "you eat fast food on the weekend", full: "Do you eat fast food on the weekend?" },
    { set: "A", num: 5, starter: "Who", prompt: "do meet you usually the on weekend", answer: "do you usually meet on the weekend", full: "Who do you usually meet on the weekend?" },
    { set: "A", num: 6, starter: "Do", prompt: "have breakfast a big weekend you on the", answer: "you have a big breakfast on the weekend", full: "Do you have a big breakfast on the weekend?" },
    { set: "A", num: 7, starter: "What", prompt: "shows TV you do in the watch evening", answer: "TV shows do you watch in the evening", full: "What TV shows do you watch in the evening?" },
    { set: "A", num: 8, starter: "What", prompt: "usually you do Saturday do on morning", answer: "do you usually do on Saturday morning", full: "What do you usually do on Saturday morning?" }
  ];

  var SET_B = [
    { set: "B", num: 1, example: true, starter: "Do", prompt: "read weekend the on you", answer: "you read on the weekend", full: "Do you read on the weekend?" },
    { set: "B", num: 2, starter: "What", prompt: "'s restaurant favorite your", answer: "'s your favorite restaurant", altAnswers: ["is your favorite restaurant", "s your favorite restaurant"], full: "What's your favorite restaurant?" },
    { set: "B", num: 3, starter: "What", prompt: "you do with weekend on friends the your do", answer: "do you do with your friends on the weekend", full: "What do you do with your friends on the weekend?" },
    { set: "B", num: 4, starter: "Are", prompt: "you usually are at home on night Sunday", answer: "you usually at home on Sunday night", full: "Are you usually at home on Sunday night?" },
    { set: "B", num: 5, starter: "When", prompt: "do usually vacation take you", answer: "do you usually take vacation", full: "When do you usually take vacation?" },
    { set: "B", num: 6, starter: "What", prompt: "do after dinner usually you do", answer: "do you usually do after dinner", full: "What do you usually do after dinner?" },
    { set: "B", num: 7, starter: "Do", prompt: "to movies go the you the weekend on", answer: "you go to the movies on the weekend", full: "Do you go to the movies on the weekend?" },
    { set: "B", num: 8, starter: "How", prompt: "in evening you relax do the", answer: "do you relax in the evening", full: "How do you relax in the evening?" }
  ];

  var $ = function (id) { return document.getElementById(id); };

  var startScreen = $("startScreen");
  var gameScreen = $("gameScreen");
  var endScreen = $("endScreen");
  var startBtn = $("startBtn");
  var playAgainBtn = $("playAgainBtn");
  var muteBtn = $("muteBtn");
  var themeBtn = $("themeBtn");
  var progressFill = $("progressFill");
  var roundText = $("roundText");
  var scoreText = $("scoreText");
  var streakText = $("streakText");
  var qCard = $("qCard");
  var setTag = $("setTag");
  var exampleTag = $("exampleTag");
  var listenBtn = $("listenBtn");
  var scrambledWords = $("scrambledWords");
  var starterWord = $("starterWord");
  var qForm = $("qForm");
  var answerInput = $("answerInput");
  var micBtn = $("micBtn");
  var micLabel = $("micLabel");
  var micStatus = $("micStatus");
  var checkBtn = $("checkBtn");
  var feedback = $("feedback");
  var hintBtn = $("hintBtn");
  var revealBtn = $("revealBtn");
  var nextBtn = $("nextBtn");

  var selectedSet = "a";
  var deck = [];
  var index = 0;
  var score = 0;
  var streak = 0;
  var bestStreak = 0;
  var firstTryCorrect = 0;
  var wrongOnCurrent = 0;
  var hintLevel = 0;
  var mistakeLogged = false;
  var mistakes = [];
  var locked = false;
  var transitioning = false;

  // Audio playback for Gemini TTS
  var ttsAudio = new Audio();
  ttsAudio.preload = "none";
  var ttsCache = {};

  // Voice recognition state
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  var hasMediaRec = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  var recognizer = null;
  var mediaRec = null;
  var mediaStream = null;
  var mediaChunks = [];
  var isListening = false;

  function syncViewport() {
    var h = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    document.documentElement.style.setProperty("--ctq-vvh", Math.round(h) + "px");
  }
  syncViewport();
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", syncViewport);
    window.visualViewport.addEventListener("scroll", syncViewport);
  }
  window.addEventListener("resize", syncViewport);

  function isMuted() {
    try { return localStorage.getItem(MUTE_KEY) === "1"; } catch (e) { return false; }
  }
  function sfx(name) {
    if (isMuted()) return;
    try {
      if (window.LASfx && typeof window.LASfx[name] === "function") window.LASfx[name]();
    } catch (e) {}
  }
  function paintMute() {
    if (!muteBtn) return;
    var m = isMuted();
    muteBtn.textContent = m ? "🔇" : "🔊";
    muteBtn.setAttribute("aria-label", m ? "Unmute sound effects" : "Mute sound effects");
  }
  function toggleMute() {
    try { localStorage.setItem(MUTE_KEY, isMuted() ? "0" : "1"); } catch (e) {}
    paintMute();
    if (!isMuted()) sfx("click");
  }
  function applyTheme(dark) {
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#0c111d" : "#f4f6fb");
    if (themeBtn) {
      themeBtn.textContent = dark ? "☀️" : "🌙";
      themeBtn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    }
    try { localStorage.setItem(THEME_KEY, dark ? "dark" : "light"); } catch (e) {}
  }

  function show(screen) {
    startScreen.hidden = screen !== "start";
    gameScreen.hidden = screen !== "game";
    endScreen.hidden = screen !== "end";
  }

  function normalize(str) {
    return String(str || "")
      .replace(/[\u2018\u2019\u02BC`]/g, "'")
      .replace(/[?.!,]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  function stripLeadingStarter(text, starter) {
    var clean = String(text || "").replace(/[?.!,]+$/g, "").trim();
    var stLow = starter.toLowerCase();
    var low = clean.toLowerCase();
    if (low === stLow) return "";
    if (low.indexOf(stLow + " ") === 0) {
      return clean.slice(starter.length).trim();
    }
    if (stLow === "what" && (low.indexOf("what's ") === 0 || low.indexOf("what\u2019s ") === 0)) {
      return "'s " + clean.slice(7).trim();
    }
    return clean;
  }

  function setMicStatus(msg, isRec) {
    if (!micStatus) return;
    micStatus.textContent = msg || "";
    micStatus.className = "mic-status" + (isRec ? " is-rec" : "");
    micStatus.hidden = !msg;
  }

  function stopVoice() {
    isListening = false;
    micBtn.classList.remove("is-listening");
    micLabel.textContent = "Speak";
    if (recognizer) {
      try { recognizer.abort(); } catch (e) {}
      recognizer = null;
    }
    if (mediaRec && mediaRec.state !== "inactive") {
      try { mediaRec.stop(); } catch (e) {}
    }
    if (mediaStream) {
      try { mediaStream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
      mediaStream = null;
    }
  }

  function applyTranscript(rawText) {
    var item = deck[index];
    if (!item || locked) return;
    var trimmed = stripLeadingStarter(rawText, item.starter);
    answerInput.value = trimmed;
    setMicStatus("", false);
    if (trimmed) {
      setFeedback("Heard you! Press Check or edit if needed.", "hint");
      sfx("pop");
    }
  }

  function toggleVoice() {
    if (locked || transitioning) return;
    if (isListening) {
      if (mediaRec && mediaRec.state === "recording") {
        try { mediaRec.stop(); } catch (e) {}
      } else {
        stopVoice();
        setMicStatus("", false);
      }
      return;
    }

    if (SR) {
      try {
        recognizer = new SR();
        recognizer.lang = "en-US";
        recognizer.interimResults = true;
        recognizer.maxAlternatives = 1;
        isListening = true;
        micBtn.classList.add("is-listening");
        micLabel.textContent = "Stop";
        setMicStatus("Listening… say the full question now.", true);

        recognizer.onresult = function (ev) {
          var txt = "";
          for (var i = 0; i < ev.results.length; i++) {
            txt += ev.results[i][0].transcript + " ";
          }
          var item = deck[index];
          if (item) answerInput.value = stripLeadingStarter(txt.trim(), item.starter);
          if (ev.results[ev.results.length - 1].isFinal) {
            applyTranscript(txt.trim());
          }
        };
        recognizer.onerror = function (ev) {
          stopVoice();
          if (ev.error === "not-allowed") {
            setMicStatus("Microphone blocked — please allow mic access or type instead.", false);
          } else if (ev.error !== "aborted") {
            setMicStatus("Could not hear clearly. Try again or type.", false);
          }
        };
        recognizer.onend = function () {
          isListening = false;
          micBtn.classList.remove("is-listening");
          micLabel.textContent = "Speak";
          if (micStatus.classList.contains("is-rec")) setMicStatus("", false);
        };
        recognizer.start();
        return;
      } catch (e) {
        stopVoice();
      }
    }

    if (hasMediaRec) {
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        mediaStream = stream;
        mediaChunks = [];
        var mime = MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "";
        mediaRec = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
        isListening = true;
        micBtn.classList.add("is-listening");
        micLabel.textContent = "Stop";
        setMicStatus("Recording… tap Stop when finished.", true);

        mediaRec.ondataavailable = function (ev) {
          if (ev.data && ev.data.size > 0) mediaChunks.push(ev.data);
        };
        mediaRec.onstop = function () {
          var blob = new Blob(mediaChunks, { type: mediaRec.mimeType || "audio/webm" });
          if (mediaStream) {
            mediaStream.getTracks().forEach(function (t) { t.stop(); });
            mediaStream = null;
          }
          isListening = false;
          micBtn.classList.remove("is-listening");
          micLabel.textContent = "Speak";
          setMicStatus("Writing what you said…", false);

          var reader = new FileReader();
          reader.onloadend = function () {
            var b64 = String(reader.result || "").split(",")[1] || "";
            fetch(API + "/api/unit7a/transcribe", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ audio: b64, mime: blob.type || "audio/webm" })
            })
              .then(function (r) { return r.json(); })
              .then(function (data) {
                if (data && data.ok && data.transcript) {
                  applyTranscript(data.transcript);
                } else {
                  setMicStatus("Could not hear clearly. Try again or type.", false);
                }
              })
              .catch(function () {
                setMicStatus("Voice service unavailable. You can type your answer.", false);
              });
          };
          reader.readAsDataURL(blob);
        };
        mediaRec.start();
      }).catch(function () {
        setMicStatus("Microphone blocked — please allow mic access or type.", false);
      });
    } else {
      setMicStatus("Voice typing is not supported on this browser. Please type.", false);
    }
  }

  function playNaturalTts(text) {
    if (!text) return;
    if (ttsCache[text]) {
      ttsAudio.src = ttsCache[text];
      ttsAudio.play().catch(function () {});
      return;
    }
    listenBtn.classList.add("is-playing");
    fetch(API + "/api/unit7a/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: text, voice: "Kore" })
    })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (data && data.ok && data.audio) {
          var src = "data:" + (data.mime || "audio/wav") + ";base64," + data.audio;
          ttsCache[text] = src;
          ttsAudio.src = src;
          return ttsAudio.play();
        }
        listenBtn.classList.remove("is-playing");
      })
      .catch(function () {
        listenBtn.classList.remove("is-playing");
      });
  }
  ttsAudio.addEventListener("ended", function () { listenBtn.classList.remove("is-playing"); });
  ttsAudio.addEventListener("pause", function () { listenBtn.classList.remove("is-playing"); });

  function setFeedback(msg, type) {
    feedback.textContent = msg || "";
    feedback.className = "feedback" + (type ? " " + type : "");
  }

  function updateStats() {
    var total = deck.length || 8;
    roundText.textContent = Math.min(index + 1, total) + " / " + total;
    scoreText.textContent = score + " pts";
    streakText.textContent = "×" + streak;
    if (progressFill) {
      progressFill.style.width = (((locked ? index + 1 : index) / total) * 100) + "%";
    }
  }

  function renderRound(withSlide) {
    stopVoice();
    ttsAudio.pause();
    var item = deck[index];
    locked = false;
    wrongOnCurrent = 0;
    hintLevel = 0;
    mistakeLogged = false;

    setTag.textContent = "Student " + item.set + " · Q" + item.num;
    exampleTag.hidden = !item.example;
    listenBtn.hidden = true;
    scrambledWords.textContent = item.prompt;
    starterWord.textContent = item.starter;

    answerInput.value = "";
    answerInput.disabled = false;
    micBtn.disabled = false;
    checkBtn.disabled = false;
    checkBtn.hidden = false;
    hintBtn.hidden = false;
    revealBtn.hidden = true;
    nextBtn.hidden = true;
    qCard.classList.remove("is-correct", "is-wrong", "slide-out");
    setMicStatus("", false);
    setFeedback("", "");
    updateStats();

    if (withSlide) {
      qCard.classList.remove("slide-in");
      void qCard.offsetWidth;
      qCard.classList.add("slide-in");
      setTimeout(function () { qCard.classList.remove("slide-in"); }, 360);
    }

    if (window.innerWidth > 760) {
      setTimeout(function () { try { answerInput.focus(); } catch (e) {} }, 60);
    }
  }

  function logMistake(item, picked) {
    if (mistakeLogged) return;
    mistakeLogged = true;
    mistakes.push({
      prompt: item.starter + " (" + item.prompt + ")",
      answer: item.full,
      picked: picked || "(empty)"
    });
  }

  function checkAnswer(e) {
    e.preventDefault();
    if (locked || transitioning) return;
    stopVoice();

    var item = deck[index];
    var raw = answerInput.value.trim();
    if (!raw) {
      setFeedback("Type or say the question first.", "hint");
      return;
    }

    var cleaned = stripLeadingStarter(raw, item.starter);
    var normRest = normalize(cleaned);
    var normFull = normalize(raw);
    var targetFull = normalize(item.full);

    var validRests = [normalize(item.answer)].concat((item.altAnswers || []).map(normalize));
    var ok = validRests.indexOf(normRest) !== -1 || normFull === targetFull;
    // Also accept "what is ..." if starter is What and rest starts with "'s"
    if (!ok && item.starter === "What" && item.answer.indexOf("'s ") === 0) {
      var noS = normalize(item.answer.slice(2));
      if (normFull === normalize("what is " + noS) || normFull === normalize("what's " + noS)) {
        ok = true;
      }
    }

    if (ok) {
      locked = true;
      answerInput.value = item.answer;
      answerInput.disabled = true;
      micBtn.disabled = true;
      checkBtn.hidden = true;
      hintBtn.hidden = true;
      revealBtn.hidden = true;
      listenBtn.hidden = false;
      nextBtn.hidden = false;
      nextBtn.textContent = index + 1 >= deck.length ? "See results →" : "Next →";

      if (wrongOnCurrent === 0) firstTryCorrect += 1;
      score += wrongOnCurrent === 0 ? 100 + streak * 10 : 65;
      streak += 1;
      if (streak > bestStreak) bestStreak = streak;

      sfx("correct");
      qCard.classList.remove("is-wrong");
      qCard.classList.add("is-correct");
      setFeedback("Correct! " + item.full, "ok");
      updateStats();
    } else {
      wrongOnCurrent += 1;
      streak = 0;
      logMistake(item, item.starter + " " + raw);
      sfx("wrong");
      qCard.classList.remove("is-wrong");
      void qCard.offsetWidth;
      qCard.classList.add("is-wrong");

      var tWords = normalize(item.answer).split(" ").filter(Boolean);
      var uWords = normRest.split(" ").filter(Boolean);
      if (uWords.length === tWords.length && uWords.slice().sort().join(" ") === tWords.slice().sort().join(" ")) {
        setFeedback("Right words! Check the word order.", "bad");
      } else {
        setFeedback("Not quite — use all the words and check the order.", "bad");
      }
      if (wrongOnCurrent >= 2) revealBtn.hidden = false;
      updateStats();
    }
  }

  function showHint() {
    if (locked || transitioning) return;
    var item = deck[index];
    var words = item.answer.split(/\s+/);
    hintLevel = Math.min(words.length - 1, hintLevel + 1);
    sfx("click");
    setFeedback("Hint: " + item.starter + " " + words.slice(0, hintLevel).join(" ") + " …", "hint");
  }

  function revealAnswer() {
    if (locked || transitioning) return;
    stopVoice();
    var item = deck[index];
    logMistake(item, answerInput.value.trim() ? item.starter + " " + answerInput.value.trim() : "(shown)");
    locked = true;
    streak = 0;
    answerInput.value = item.answer;
    answerInput.disabled = true;
    micBtn.disabled = true;
    checkBtn.hidden = true;
    hintBtn.hidden = true;
    revealBtn.hidden = true;
    listenBtn.hidden = false;
    nextBtn.hidden = false;
    nextBtn.textContent = index + 1 >= deck.length ? "See results →" : "Next →";
    qCard.classList.remove("is-wrong");
    qCard.classList.add("is-correct");
    sfx("pop");
    setFeedback("Answer: " + item.full, "hint");
    updateStats();
  }

  function goNext() {
    if (transitioning) return;
    stopVoice();
    ttsAudio.pause();
    if (index + 1 >= deck.length) {
      finish();
      return;
    }
    sfx("click");
    transitioning = true;
    qCard.classList.add("slide-out");
    setTimeout(function () {
      index += 1;
      transitioning = false;
      renderRound(true);
    }, 230);
  }

  function finish() {
    var total = deck.length;
    var accuracy = total ? Math.round((firstTryCorrect / total) * 100) : 0;
    var timeMs = 0;
    try {
      if (window.LAFinish && typeof window.LAFinish.stopTimer === "function") {
        timeMs = window.LAFinish.stopTimer() || 0;
      }
    } catch (e) {}

    sfx("win");

    $("finalScore").textContent = String(score);
    $("finalAccuracy").textContent = accuracy + "%";
    $("finalStreak").textContent = String(bestStreak);
    $("endTitle").textContent = accuracy === 100 ? "Perfect!" : accuracy >= 75 ? "Great job!" : "Good practice!";
    $("endSummary").textContent = "You completed " + firstTryCorrect + " of " + total + " questions on your first try.";

    var stars = accuracy >= 90 ? 3 : accuracy >= 70 ? 2 : accuracy >= 40 ? 1 : 0;
    endScreen.querySelectorAll(".end-stars .star").forEach(function (el) {
      var n = Number(el.getAttribute("data-n") || 0);
      el.classList.toggle("is-filled", n <= stars);
      el.textContent = n <= stars ? "★" : "☆";
    });

    if (window.LAFinish && typeof window.LAFinish.show === "function") {
      show("none");
      window.LAFinish.show({
        gameId: GAME_ID,
        gameName: GAME_NAME,
        category: "Grammar",
        unit: "AEF Starter · Unit 7A",
        score: firstTryCorrect,
        total: total,
        accuracy: accuracy,
        timeMs: timeMs,
        mistakes: mistakes,
        onAgain: startGame,
        backHref: "../",
        sound: !isMuted()
      });
    } else {
      try {
        if (window.LAStars) {
          window.LAStars.recordPlay(GAME_ID);
          window.LAStars.saveFromAccuracy(GAME_ID, accuracy);
          window.LAStars.apply(endScreen);
        }
      } catch (e) {}
      show("end");
    }
  }

  function startGame() {
    stopVoice();
    ttsAudio.pause();
    sfx("click");
    deck = selectedSet === "a" ? SET_A.slice() : selectedSet === "b" ? SET_B.slice() : SET_A.concat(SET_B);
    index = 0;
    score = 0;
    streak = 0;
    bestStreak = 0;
    firstTryCorrect = 0;
    mistakes = [];
    transitioning = false;

    try {
      if (window.LAFinish && typeof window.LAFinish.startTimer === "function") {
        window.LAFinish.startTimer();
      }
    } catch (e) {}

    show("game");
    renderRound(true);
  }

  document.querySelectorAll(".set-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      sfx("click");
      selectedSet = btn.dataset.set || "a";
      document.querySelectorAll(".set-btn").forEach(function (b) {
        var on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-checked", on ? "true" : "false");
      });
    });
  });

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      sfx("click");
      applyTheme(document.documentElement.getAttribute("data-theme") !== "dark");
    });
  }
  if (muteBtn) muteBtn.addEventListener("click", toggleMute);
  if (listenBtn) listenBtn.addEventListener("click", function () {
    var item = deck[index];
    if (item) playNaturalTts(item.full);
  });

  micBtn.addEventListener("click", toggleVoice);
  startBtn.addEventListener("click", startGame);
  playAgainBtn.addEventListener("click", startGame);
  qForm.addEventListener("submit", checkAnswer);
  hintBtn.addEventListener("click", showHint);
  revealBtn.addEventListener("click", revealAnswer);
  nextBtn.addEventListener("click", goNext);

  document.addEventListener("keydown", function (e) {
    if (!startScreen.hidden && e.key === "Enter") {
      e.preventDefault();
      startGame();
    } else if (!gameScreen.hidden && locked && !nextBtn.hidden && e.key === "Enter") {
      e.preventDefault();
      goNext();
    }
  });

  applyTheme(document.documentElement.getAttribute("data-theme") === "dark");
  paintMute();
})();
