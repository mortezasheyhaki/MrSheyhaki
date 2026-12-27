/**
 * Listen & Repeat · AEF Starter Unit 11B (Irregular Past Verbs)
 * - Uses natural Gemini TTS via /api/unit11a/tts (NO robotic speechSynthesis).
 * - Uses Web SpeechRecognition with automatic MediaRecorder → /api/unit11a/transcribe fallback.
 * - Prefetches next verb audio for instant playback.
 * - Strict zero-scroll desktop & mobile layout.
 */
(function () {
  "use strict";

  var GAME_ID = "starter-11b-listen-and-repeat";
  var GAME_NAME = "Listen & Repeat (11B)";
  var MUTE_KEY = "laFinishMuted";
  var VOICE_KEY = "lrVoice11";
  var THEME_KEY = "mrsheyhaki-theme";
  var SESSION_COUNT = 10;

  var host = location.hostname.toLowerCase();
  var savedApi = "";
  try { savedApi = (localStorage.getItem("laAdminApiBase") || "").replace(/\/+$/, ""); } catch (e) {}
  var API = /^(www\.)?mrsheyhaki\.ir$|\.github\.io$/.test(host) ? (savedApi || "https://mrsheyhaki-multiplayer.onrender.com") : "";

  var VERBS = [
    { base: "am / is", past: "was",    ipa: "/wʌz/",   accept: ["was"] },
    { base: "are",     past: "were",   ipa: "/wər/",   accept: ["were", "whir"] },
    { base: "buy",     past: "bought", ipa: "/bɔt/",   accept: ["bought"] },
    { base: "do",      past: "did",    ipa: "/dɪd/",   accept: ["did"] },
    { base: "get",     past: "got",    ipa: "/ɡɑt/",   accept: ["got"] },
    { base: "go",      past: "went",   ipa: "/wɛnt/",  accept: ["went"] },
    { base: "have",    past: "had",    ipa: "/hæd/",   accept: ["had"] },
    { base: "leave",   past: "left",   ipa: "/lɛft/",  accept: ["left"] },
    { base: "say",     past: "said",   ipa: "/sɛd/",   accept: ["said"] },
    { base: "see",     past: "saw",    ipa: "/sɔ/",    accept: ["saw"] },
    { base: "send",    past: "sent",   ipa: "/sɛnt/",  accept: ["sent", "cent", "scent"] },
    { base: "sit",     past: "sat",    ipa: "/sæt/",   accept: ["sat"] },
    { base: "tell",    past: "told",   ipa: "/toʊld/", accept: ["told"] },
    { base: "write",   past: "wrote",  ipa: "/roʊt/",  accept: ["wrote", "rote"] }
  ];

  var VOICES = ["Kore", "Puck"];

  var $ = function (id) { return document.getElementById(id); };
  var startScreen = $("startScreen");
  var gameScreen = $("gameScreen");
  var endScreen = $("endScreen");
  var voiceBtn = $("voiceBtn");
  var muteBtn = $("muteBtn");
  var themeBtn = $("themeBtn");
  var voiceNote = $("voiceNote");
  var startBtn = $("startBtn");
  var modeTag = $("modeTag");
  var progressText = $("progressText");
  var scoreText = $("scoreText");
  var streakText = $("streakText");
  var progressFill = $("progressFill");
  var stageCard = $("stageCard");
  var stageLabel = $("stageLabel");
  var verbWord = $("verbWord");
  var verbSub = $("verbSub");
  var listenBtn = $("listenBtn");
  var listenLabel = $("listenLabel");
  var slowBtn = $("slowBtn");
  var revealBtn = $("revealBtn");
  var micBtn = $("micBtn");
  var micStatus = $("micStatus");
  var heardLine = $("heardLine");
  var feedbackBar = $("feedbackBar");
  var skipBtn = $("skipBtn");
  var nextBtn = $("nextBtn");
  var quitBtn = $("quitBtn");
  var playAgainBtn = $("playAgainBtn");
  var changeModeBtn = $("changeModeBtn");
  var sparkleLayer = $("sparkleLayer");

  var selectedMode = "repeat";
  var activeMode = "repeat";
  var voiceName = "Kore";
  try {
    var savedV = localStorage.getItem(VOICE_KEY);
    if (savedV && VOICES.indexOf(savedV) !== -1) voiceName = savedV;
  } catch (e) {}

  var poolQueue = [];
  var deck = [];
  var index = 0;
  var score = 0;
  var streak = 0;
  var bestStreak = 0;
  var correctCount = 0;
  var answered = false;
  var revealed = false;
  var attempts = 0;
  var mistakes = [];
  var currentVerb = null;

  // Audio playback state
  var player = new Audio();
  var ttsCache = {};
  var ttsInflight = {};
  var playToken = 0;

  // Speech recognition state
  var SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  var recognition = null;
  var mediaRecorder = null;
  var mediaStream = null;
  var audioChunks = [];
  var isListening = false;
  var isTranscribing = false;
  var gotLiveMatch = false;

  function syncViewport() {
    var h = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    document.documentElement.style.setProperty("--lr-vvh", Math.round(h) + "px");
  }
  syncViewport();
  window.addEventListener("resize", syncViewport);
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", syncViewport);
    window.visualViewport.addEventListener("scroll", syncViewport);
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function isMuted() { try { return localStorage.getItem(MUTE_KEY) === "1"; } catch (e) { return false; } }
  function sfx(name) { if (!isMuted()) try { if (window.LASfx && LASfx[name]) LASfx[name](); } catch (e) {} }

  function paintPrefs() {
    var m = isMuted();
    muteBtn.textContent = m ? "🔇" : "🔊";
    muteBtn.classList.toggle("is-off", m);
    voiceNote.innerHTML = "Natural voice: <strong>" + voiceName + "</strong> · " + SESSION_COUNT + " verbs per round";
    voiceBtn.title = "Voice: " + voiceName + " (tap to switch)";
  }

  function applyTheme(dark) {
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#0c111d" : "#f4f6fb");
    themeBtn.textContent = dark ? "☀️" : "🌙";
    try { localStorage.setItem(THEME_KEY, dark ? "dark" : "light"); } catch (e) {}
  }

  function drawVerbs(count) {
    var out = [];
    while (out.length < count) {
      if (!poolQueue.length) poolQueue = shuffle(VERBS);
      var next = poolQueue.pop();
      if (out.indexOf(next) === -1) out.push(next);
    }
    return out;
  }

  function show(screen) {
    startScreen.hidden = screen !== "start";
    gameScreen.hidden = screen !== "game";
    endScreen.hidden = screen !== "end";
  }

  // ── Natural Voice Engine (Gemini TTS via /api/unit11a/tts) ────────────────
  function ttsKey(word) { return voiceName + "|" + word; }

  function fetchTts(word) {
    var key = ttsKey(word);
    if (ttsCache[key]) return Promise.resolve(ttsCache[key]);
    if (ttsInflight[key]) return ttsInflight[key];
    var p = fetch(API + "/api/unit11a/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: word + ".", voice: voiceName })
    })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d && d.ok && d.audio) {
          var src = "data:" + (d.mime || "audio/wav") + ";base64," + d.audio;
          ttsCache[key] = src;
          return src;
        }
        throw new Error((d && d.error) || "Voice unavailable");
      })
      .finally(function () { delete ttsInflight[key]; });
    ttsInflight[key] = p;
    return p;
  }

  function stopAudio() {
    playToken += 1;
    try { player.pause(); player.currentTime = 0; } catch (e) {}
    listenBtn.classList.remove("is-playing");
    slowBtn.classList.remove("is-playing");
    listenLabel.textContent = "Listen";
  }

  function playVerb(rate) {
    if (!currentVerb) return;
    if (isListening) stopListening();
    stopAudio();
    var myToken = ++playToken;
    var activeBtn = rate < 1 ? slowBtn : listenBtn;
    listenLabel.textContent = rate < 1 ? "Listen" : "Loading…";
    activeBtn.classList.add("is-playing");

    fetchTts(currentVerb.past)
      .then(function (src) {
        if (myToken !== playToken) return;
        player.src = src;
        player.playbackRate = rate || 1;
        player.defaultPlaybackRate = rate || 1;
        listenLabel.textContent = rate < 1 ? "Listen" : "Playing…";
        return player.play();
      })
      .catch(function () {
        if (myToken !== playToken) return;
        stopAudio();
        micStatus.textContent = "Voice audio couldn't load — check connection and tap Listen.";
      });
  }

  player.addEventListener("ended", stopAudio);
  player.addEventListener("error", stopAudio);

  function prefetchNext() {
    var nextV = deck[index + 1];
    if (nextV && !ttsCache[ttsKey(nextV.past)]) {
      fetchTts(nextV.past).catch(function () {});
    }
  }

  // ── Transcript Normalization & Matching ───────────────────────────────────
  function normalize(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/[\u2018\u2019`]/g, "'")
      .replace(/[^a-z\s']/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function matchesVerb(transcript, verb) {
    var norm = normalize(transcript);
    if (!norm) return false;
    var accepted = [verb.past.toLowerCase()].concat(verb.accept || []);
    for (var i = 0; i < accepted.length; i++) {
      var target = normalize(accepted[i]);
      if (norm === target) return true;
      // Allow short spoken phrases like "I bought" or "she went"
      if ((" " + norm + " ").indexOf(" " + target + " ") !== -1 && norm.split(" ").length <= 5) {
        return true;
      }
    }
    return false;
  }

  function burstSparkles(el) {
    if (!sparkleLayer || !el) return;
    var rect = el.getBoundingClientRect();
    var cx = rect.left + rect.width / 2;
    var cy = rect.top + rect.height / 2;
    var colors = ["#4f46e5", "#7c3aed", "#10b981", "#f59e0b", "#0284c7"];
    for (var i = 0; i < 12; i++) {
      var dot = document.createElement("span");
      dot.className = "sparkle";
      var ang = (Math.PI * 2 * i) / 12 + (Math.random() * 0.4 - 0.2);
      var dist = 42 + Math.random() * 44;
      dot.style.left = cx + "px";
      dot.style.top = cy + "px";
      dot.style.background = colors[i % colors.length];
      dot.style.setProperty("--dx", Math.cos(ang) * dist + "px");
      dot.style.setProperty("--dy", Math.sin(ang) * dist + "px");
      sparkleLayer.appendChild(dot);
      setTimeout(function (node) { node.remove(); }, 600, dot);
    }
  }

  function revealWord() {
    if (!currentVerb) return;
    revealed = true;
    verbWord.textContent = currentVerb.past;
    verbWord.classList.remove("is-mystery");
    verbSub.textContent = currentVerb.base + " → " + currentVerb.past + " · " + currentVerb.ipa;
    revealBtn.hidden = true;
  }

  function handleTranscript(alternatives) {
    if (answered || !currentVerb) return;
    var list = Array.isArray(alternatives) ? alternatives : [alternatives];
    var bestText = String(list[0] || "").trim();
    if (!bestText) {
      micStatus.textContent = "Didn't catch that — tap the mic and try again.";
      return;
    }

    heardLine.textContent = "You said: “" + bestText + "”";
    heardLine.hidden = false;

    var ok = false;
    for (var i = 0; i < list.length; i++) {
      if (matchesVerb(list[i], currentVerb)) { ok = true; break; }
    }

    attempts += 1;
    if (ok) {
      answered = true;
      correctCount += 1;
      streak += 1;
      if (streak > bestStreak) bestStreak = streak;
      score += (attempts === 1 ? 100 : 70) + streak * 10;
      revealWord();
      stageCard.classList.remove("is-wrong");
      stageCard.classList.add("is-correct");
      feedbackBar.textContent = attempts === 1
        ? (streak >= 3 ? "Great pronunciation! Streak ×" + streak : "Spot on!")
        : "Nice! You got it!";
      feedbackBar.className = "feedback-bar ok";
      micStatus.textContent = "Tap Next to continue";
      micStatus.classList.remove("is-rec");
      skipBtn.hidden = true;
      nextBtn.textContent = index + 1 >= deck.length ? "See results →" : "Next →";
      nextBtn.hidden = false;
      sfx("correct");
      burstSparkles(micBtn);
      updateHud();
    } else {
      streak = 0;
      stageCard.classList.remove("is-correct", "is-wrong");
      void stageCard.offsetWidth;
      stageCard.classList.add("is-wrong");
      feedbackBar.textContent = "Try again — listen closely to “" + (activeMode === "mystery" && !revealed ? "the ending" : currentVerb.past) + "”";
      feedbackBar.className = "feedback-bar bad";
      micStatus.textContent = "Tap Listen, then tap the mic to retry";
      micStatus.classList.remove("is-rec");
      sfx("wrong");
      updateHud();
    }
  }

  // ── Voice Input (SpeechRecognition + MediaRecorder/Gemini fallback) ───────
  function stopListening() {
    isListening = false;
    micBtn.classList.remove("is-listening");
    micStatus.classList.remove("is-rec");
    if (recognition) {
      try { recognition.abort(); } catch (e) {}
      recognition = null;
    }
    if (mediaRecorder && mediaRecorder.state === "recording") {
      try { mediaRecorder.stop(); } catch (e) {}
    } else if (mediaStream) {
      mediaStream.getTracks().forEach(function (t) { t.stop(); });
      mediaStream = null;
    }
  }

  function startListening() {
    if (answered || isTranscribing) return;
    if (isListening) {
      // For MediaRecorder, stopping triggers transcription
      if (mediaRecorder && mediaRecorder.state === "recording") {
        try { mediaRecorder.stop(); } catch (e) {}
      } else {
        stopListening();
        micStatus.textContent = "Tap the mic and say the verb";
      }
      return;
    }
    stopAudio();

    if (SpeechRec) {
      try {
        gotLiveMatch = false;
        recognition = new SpeechRec();
        recognition.lang = "en-US";
        recognition.interimResults = true;
        recognition.maxAlternatives = 5;
        recognition.onstart = function () {
          isListening = true;
          micBtn.classList.add("is-listening");
          micStatus.textContent = "Listening… say the verb clearly";
          micStatus.classList.add("is-rec");
        };
        recognition.onresult = function (e) {
          var res = e.results[e.results.length - 1];
          if (!res) return;
          var alts = [];
          for (var i = 0; i < res.length; i++) alts.push(res[i].transcript);
          if (res.isFinal) {
            gotLiveMatch = true;
            stopListening();
            handleTranscript(alts);
          } else {
            heardLine.textContent = "Hearing: “" + (alts[0] || "").trim() + "”";
            heardLine.hidden = false;
            for (var j = 0; j < alts.length; j++) {
              if (matchesVerb(alts[j], currentVerb)) {
                gotLiveMatch = true;
                stopListening();
                handleTranscript([alts[j]]);
                return;
              }
            }
          }
        };
        recognition.onerror = function (ev) {
          var err = ev && ev.error;
          stopListening();
          if (err === "not-allowed" || err === "service-not-allowed") {
            micStatus.textContent = "Please allow microphone access in your browser.";
          } else if (err === "no-speech") {
            micStatus.textContent = "No voice heard — tap the mic and try again.";
          } else {
            // Try fallback recorder seamlessly if browser speech service failed
            startFallbackRecorder();
          }
        };
        recognition.onend = function () {
          isListening = false;
          micBtn.classList.remove("is-listening");
          micStatus.classList.remove("is-rec");
          if (!answered && !gotLiveMatch && micStatus.textContent.indexOf("Listening") === 0) {
            micStatus.textContent = "Tap the mic and try again";
          }
        };
        recognition.start();
        return;
      } catch (e) {}
    }

    startFallbackRecorder();
  }

  function startFallbackRecorder() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
      micStatus.textContent = "Microphone recognition isn't supported in this browser.";
      return;
    }
    navigator.mediaDevices.getUserMedia({ audio: true })
      .then(function (stream) {
        mediaStream = stream;
        audioChunks = [];
        var mime = MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "audio/mp4";
        mediaRecorder = new MediaRecorder(stream, { mimeType: mime });
        mediaRecorder.ondataavailable = function (ev) { if (ev.data && ev.data.size > 0) audioChunks.push(ev.data); };
        mediaRecorder.onstop = function () {
          isListening = false;
          micBtn.classList.remove("is-listening");
          micStatus.classList.remove("is-rec");
          if (mediaStream) { mediaStream.getTracks().forEach(function (t) { t.stop(); }); mediaStream = null; }
          if (!audioChunks.length || answered) return;
          var blob = new Blob(audioChunks, { type: mime });
          isTranscribing = true;
          micBtn.disabled = true;
          micStatus.textContent = "Checking your voice…";
          var reader = new FileReader();
          reader.onloadend = function () {
            var base64 = String(reader.result || "").split(",")[1] || "";
            fetch(API + "/api/unit11a/transcribe", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ audio: base64, mime: mime })
            })
              .then(function (r) { return r.json(); })
              .then(function (d) {
                isTranscribing = false;
                micBtn.disabled = false;
                if (d && d.ok && d.transcript) {
                  handleTranscript([d.transcript]);
                } else {
                  micStatus.textContent = (d && d.error) || "Could not hear clearly — try again.";
                }
              })
              .catch(function () {
                isTranscribing = false;
                micBtn.disabled = false;
                micStatus.textContent = "Speech check unavailable — try again.";
              });
          };
          reader.readAsDataURL(blob);
        };
        mediaRecorder.start();
        isListening = true;
        micBtn.classList.add("is-listening");
        micStatus.textContent = "Recording… tap mic again when done";
        micStatus.classList.add("is-rec");
      })
      .catch(function () {
        micStatus.textContent = "Please allow microphone access to play.";
      });
  }

  function updateHud() {
    var total = deck.length || SESSION_COUNT;
    progressText.textContent = Math.min(index + 1, total) + " / " + total;
    scoreText.textContent = score + " pts";
    streakText.textContent = "×" + streak;
    progressFill.style.width = (((answered ? index + 1 : index) / total) * 100) + "%";
    modeTag.textContent = activeMode === "mystery" ? "Mystery Ear · 10 Verbs" : "Repeat · 10 Verbs";
  }

  function renderVerb(autoPlay) {
    stopListening();
    stopAudio();
    currentVerb = deck[index];
    answered = false;
    revealed = activeMode !== "mystery";
    attempts = 0;

    stageCard.classList.remove("is-correct", "is-wrong");
    feedbackBar.textContent = "";
    feedbackBar.className = "feedback-bar";
    heardLine.hidden = true;
    heardLine.textContent = "";
    micStatus.textContent = "Tap the mic and repeat the verb";
    micStatus.classList.remove("is-rec");
    skipBtn.hidden = false;
    nextBtn.hidden = true;

    if (activeMode === "mystery") {
      stageLabel.textContent = "Listen carefully and repeat";
      verbWord.textContent = "? ? ?";
      verbWord.classList.add("is-mystery");
      verbSub.textContent = "Say the past verb you hear";
      revealBtn.hidden = false;
    } else {
      stageLabel.textContent = "Listen & say the past form";
      verbWord.textContent = currentVerb.past;
      verbWord.classList.remove("is-mystery");
      verbSub.textContent = currentVerb.base + " → " + currentVerb.past + " · " + currentVerb.ipa;
      revealBtn.hidden = true;
    }

    updateHud();
    prefetchNext();
    if (autoPlay) playVerb(1);
  }

  function goNext() {
    stopListening();
    stopAudio();
    if (index + 1 >= deck.length) {
      finish();
      return;
    }
    index += 1;
    renderVerb(true);
  }

  function skipVerb() {
    if (!currentVerb) return;
    streak = 0;
    mistakes.push({ prompt: currentVerb.base, answer: currentVerb.past, picked: "skipped" });
    revealWord();
    goNext();
  }

  function startGame(mode) {
    sfx("click");
    activeMode = mode || selectedMode;
    deck = drawVerbs(SESSION_COUNT);
    index = 0;
    score = 0;
    streak = 0;
    bestStreak = 0;
    correctCount = 0;
    mistakes = [];
    show("game");
    renderVerb(true);
    try { if (window.LAFinish && LAFinish.startTimer) LAFinish.startTimer(); } catch (e) {}
  }

  function finish() {
    stopListening();
    stopAudio();
    var accuracy = Math.round((correctCount / SESSION_COUNT) * 100);
    var timeMs = 0;
    try { if (window.LAFinish && LAFinish.stopTimer) timeMs = LAFinish.stopTimer() || 0; } catch (e) {}
    sfx("win");

    $("finalScore").textContent = String(score);
    $("finalAccuracy").textContent = accuracy + "%";
    $("finalStreak").textContent = String(bestStreak);
    $("endTitle").textContent = accuracy === 100 ? "Awesome speaking!" : accuracy >= 70 ? "Great job!" : "Keep practicing!";
    $("endSummary").textContent = "You repeated " + correctCount + " of " + SESSION_COUNT + " irregular past verbs clearly.";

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
        gameName: GAME_NAME + (activeMode === "mystery" ? " (Mystery Ear)" : ""),
        category: "Speaking",
        unit: "AEF Starter · Unit 11B",
        score: correctCount,
        total: SESSION_COUNT,
        accuracy: accuracy,
        timeMs: timeMs,
        mistakes: mistakes,
        onAgain: function () { startGame(activeMode); },
        onModes: function () { show("start"); },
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

  function backToModes() {
    stopListening();
    stopAudio();
    show("start");
  }

  document.querySelectorAll(".mode-card").forEach(function (card) {
    card.addEventListener("click", function () {
      sfx("click");
      selectedMode = card.dataset.mode || "repeat";
      document.querySelectorAll(".mode-card").forEach(function (c) {
        var on = c === card;
        c.classList.toggle("is-active", on);
        c.setAttribute("aria-checked", on ? "true" : "false");
      });
    });
  });

  startBtn.addEventListener("click", function () { startGame(selectedMode); });
  listenBtn.addEventListener("click", function () { playVerb(1); });
  slowBtn.addEventListener("click", function () { playVerb(0.78); });
  revealBtn.addEventListener("click", revealWord);
  micBtn.addEventListener("click", startListening);
  skipBtn.addEventListener("click", function () { sfx("click"); skipVerb(); });
  nextBtn.addEventListener("click", function () { sfx("click"); goNext(); });
  quitBtn.addEventListener("click", function () { sfx("click"); backToModes(); });
  playAgainBtn.addEventListener("click", function () { startGame(activeMode); });
  changeModeBtn.addEventListener("click", backToModes);

  voiceBtn.addEventListener("click", function () {
    sfx("click");
    voiceName = VOICES[(VOICES.indexOf(voiceName) + 1) % VOICES.length];
    try { localStorage.setItem(VOICE_KEY, voiceName); } catch (e) {}
    paintPrefs();
    if (!gameScreen.hidden && currentVerb) playVerb(1);
  });
  muteBtn.addEventListener("click", function () {
    var next = !isMuted();
    try { localStorage.setItem(MUTE_KEY, next ? "1" : "0"); } catch (e) {}
    paintPrefs();
    if (!next) sfx("click");
  });
  themeBtn.addEventListener("click", function () {
    sfx("click");
    applyTheme(document.documentElement.getAttribute("data-theme") !== "dark");
  });

  document.addEventListener("keydown", function (e) {
    if (!startScreen.hidden && e.key === "Enter") { e.preventDefault(); startGame(selectedMode); return; }
    if (!gameScreen.hidden) {
      if (e.key === "l" || e.key === "L") playVerb(1);
      else if (e.key === " " && !answered) { e.preventDefault(); startListening(); }
      else if (e.key === "Enter" && answered) { e.preventDefault(); goNext(); }
    }
  });

  window.addEventListener("pagehide", function () { stopListening(); stopAudio(); });

  applyTheme(document.documentElement.getAttribute("data-theme") === "dark");
  paintPrefs();
})();
