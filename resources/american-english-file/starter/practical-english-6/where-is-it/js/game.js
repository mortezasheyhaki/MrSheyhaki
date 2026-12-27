/* Where Is It? — Practical English 6 (Upgraded)
 * - Dual theme, natural TTS via /api/unit11a/tts, LASfx, LAStars & LAFinish
 * - Practice (unlimited tries + quick chips) & Challenge (3 lives)
 * - Checks all SpeechRecognition alternatives, no forced mobile keyboard focus
 */
(function () {
  "use strict";

  var GAME_ID = "starter-pe6-where-is-it";
  var GAME_NAME = "Where Is It?";
  var MAX_LIVES = 3;
  var IMG_ASK = "assets/bob-ask.png";
  var IMG_HAPPY = "assets/bob-happy.png";
  var MUTE_KEY = "laFinishMuted";
  var VOICE_KEY = "lrVoicePe6";
  var THEME_KEY = "mrsheyhaki-theme";
  var VOICES = ["Kore", "Puck"];

  var host = location.hostname.toLowerCase();
  var savedApi = "";
  try { savedApi = (localStorage.getItem("laAdminApiBase") || "").replace(/\/+$/, ""); } catch (e) {}
  var API = /^(www\.)?mrsheyhaki\.ir$|\.github\.io$/.test(host) ? (savedApi || "https://mrsheyhaki-multiplayer.onrender.com") : "";

  var PREP_CHIPS = ["next to", "across from", "between", "on the corner", "on the left", "on the right"];

  var ALL_LANDMARKS = [
    "the bank", "the restaurant", "the school", "the pharmacy", "the post office",
    "the train station", "the bookstore", "the gas station", "the museum",
    "the hospital", "the parking lot", "the supermarket", "the hotel", "the park", "the movie theater"
  ];

  var QUESTIONS = [
    { ask: "Excuse me, where’s the bank?", sample: "It’s next to the restaurant.", highlight: { left: 2, top: 2, width: 14, height: 20 }, accept: [{ prep: "next to", landmarks: ["restaurant"] }, { prep: "on the corner", landmarks: [] }, { prep: "on the left", landmarks: [] }], chips: ["the restaurant", "the school"] },
    { ask: "Excuse me, where’s the restaurant?", sample: "It’s next to the bank.", highlight: { left: 14, top: 2, width: 12, height: 20 }, accept: [{ prep: "next to", landmarks: ["bank"] }, { prep: "across from", landmarks: ["school"] }], chips: ["the bank", "the school"] },
    { ask: "Excuse me, where’s the school?", sample: "It’s next to the pharmacy.", highlight: { left: 32, top: 2, width: 16, height: 22 }, accept: [{ prep: "next to", landmarks: ["pharmacy"] }, { prep: "across from", landmarks: ["restaurant"] }, { prep: "between", landmarks: ["restaurant", "pharmacy"] }], chips: ["the pharmacy", "the restaurant"] },
    { ask: "Excuse me, where’s the pharmacy?", sample: "It’s across from the hospital.", highlight: { left: 46, top: 2, width: 12, height: 20 }, accept: [{ prep: "next to", landmarks: ["school"] }, { prep: "across from", landmarks: ["hospital"] }, { prep: "between", landmarks: ["school", "post office"] }], chips: ["the school", "the hospital", "the post office"] },
    { ask: "Excuse me, where’s the post office?", sample: "It’s next to the train station.", highlight: { left: 66, top: 2, width: 14, height: 20 }, accept: [{ prep: "next to", landmarks: ["train station"] }, { prep: "across from", landmarks: ["pharmacy"] }], chips: ["the train station", "the pharmacy"] },
    { ask: "Excuse me, where’s the train station?", sample: "It’s next to the post office.", highlight: { left: 78, top: 2, width: 18, height: 22 }, accept: [{ prep: "next to", landmarks: ["post office"] }, { prep: "on the corner", landmarks: [] }, { prep: "on the right", landmarks: [] }], chips: ["the post office", "the bank"] },
    { ask: "Excuse me, where’s the bookstore?", sample: "It’s next to the gas station.", highlight: { left: 2, top: 28, width: 14, height: 18 }, accept: [{ prep: "next to", landmarks: ["gas station"] }, { prep: "on the left", landmarks: [] }, { prep: "across from", landmarks: ["museum"] }], chips: ["the gas station", "the museum"] },
    { ask: "Excuse me, where’s the gas station?", sample: "It’s next to the bookstore.", highlight: { left: 10, top: 36, width: 16, height: 16 }, accept: [{ prep: "next to", landmarks: ["bookstore"] }, { prep: "across from", landmarks: ["museum"] }, { prep: "on the corner", landmarks: [] }], chips: ["the bookstore", "the museum"] },
    { ask: "Excuse me, where’s the museum?", sample: "It’s next to the hospital.", highlight: { left: 32, top: 32, width: 14, height: 20 }, accept: [{ prep: "next to", landmarks: ["hospital"] }, { prep: "across from", landmarks: ["gas station"] }, { prep: "between", landmarks: ["gas station", "hospital"] }], chips: ["the hospital", "the gas station"] },
    { ask: "Excuse me, where’s the hospital?", sample: "It’s between the museum and the parking lot.", highlight: { left: 44, top: 30, width: 16, height: 22 }, accept: [{ prep: "next to", landmarks: ["museum"] }, { prep: "across from", landmarks: ["pharmacy"] }, { prep: "between", landmarks: ["museum", "parking"] }, { prep: "between", landmarks: ["museum", "parking lot"] }], chips: ["the museum", "the parking lot", "the pharmacy"] },
    { ask: "Excuse me, where’s the parking lot?", sample: "It’s next to the supermarket.", highlight: { left: 66, top: 32, width: 14, height: 20 }, accept: [{ prep: "next to", landmarks: ["supermarket"] }, { prep: "across from", landmarks: ["hospital"] }], chips: ["the supermarket", "the hospital"] },
    { ask: "Excuse me, where’s the supermarket?", sample: "It’s across from the movie theater.", highlight: { left: 78, top: 30, width: 18, height: 22 }, accept: [{ prep: "next to", landmarks: ["parking", "parking lot"] }, { prep: "across from", landmarks: ["movie theater", "theater", "cinema"] }, { prep: "on the right", landmarks: [] }, { prep: "on the corner", landmarks: [] }], chips: ["the parking lot", "the movie theater"] },
    { ask: "Excuse me, where’s the hotel?", sample: "It’s across from the park.", highlight: { left: 6, top: 58, width: 18, height: 28 }, accept: [{ prep: "on the corner", landmarks: [] }, { prep: "across from", landmarks: ["park"] }, { prep: "on the left", landmarks: [] }], chips: ["the park", "the hospital"] },
    { ask: "Excuse me, where’s the park?", sample: "It’s between the hotel and the movie theater.", highlight: { left: 32, top: 56, width: 30, height: 30 }, accept: [{ prep: "across from", landmarks: ["hotel"] }, { prep: "across from", landmarks: ["movie theater", "theater", "cinema"] }, { prep: "between", landmarks: ["hotel", "movie theater"] }, { prep: "between", landmarks: ["hotel", "theater"] }], chips: ["the hotel", "the movie theater"] },
    { ask: "Excuse me, where’s the movie theater?", sample: "It’s across from the supermarket.", highlight: { left: 72, top: 58, width: 24, height: 28 }, accept: [{ prep: "across from", landmarks: ["supermarket"] }, { prep: "across from", landmarks: ["park"] }, { prep: "on the corner", landmarks: [] }, { prep: "on the right", landmarks: [] }], chips: ["the supermarket", "the park"] }
  ];

  var RIGHT_LINES = ["Thanks!", "Great, I see it!", "Perfect, thank you!", "Awesome — found it!"];

  var $ = function (id) { return document.getElementById(id); };
  var startScreen = $("startScreen");
  var playScreen = $("playScreen");
  var endScreen = $("endScreen");
  var highlightEl = $("highlight");
  var bobImg = $("bobImg");
  var bobQuestion = $("bobQuestion");
  var answerInput = $("answerInput");
  var feedback = $("feedback");
  var micBtn = $("micBtn");
  var listenBtn = $("listenBtn");
  var nextBtn = $("nextBtn");
  var progressFill = $("progressFill");
  var livesEl = $("livesEl");
  var progressEl = $("progressEl");
  var scoreEl = $("scoreEl");
  var hudModeLabel = $("hudModeLabel");
  var prepChips = $("prepChips");
  var landmarkChips = $("landmarkChips");

  var selectedMode = "practice";
  var activeMode = "practice";
  var deck = [];
  var qi = 0;
  var lives = MAX_LIVES;
  var correctFirst = 0;
  var hadWrong = false;
  var locked = false;
  var mistakes = [];
  var recognition = null;
  var listening = false;
  var voiceSupported = false;

  // Viewport sync
  function syncViewport() {
    var apply = function () {
      var h = window.visualViewport ? window.visualViewport.height : window.innerHeight;
      document.documentElement.style.setProperty("--vvh", Math.round(h) + "px");
    };
    apply();
    window.addEventListener("resize", apply);
    if (window.visualViewport) window.visualViewport.addEventListener("resize", apply);
  }
  syncViewport();

  // Theme / Mute / Voice
  function isMuted() { try { return localStorage.getItem(MUTE_KEY) === "1"; } catch (e) { return false; } }
  function sfx(name) { if (!isMuted()) try { if (window.LASfx && LASfx[name]) LASfx[name](); } catch (e) {} }
  function getVoice() { try { var v = localStorage.getItem(VOICE_KEY); return VOICES.indexOf(v) !== -1 ? v : "Kore"; } catch (e) { return "Kore"; } }

  var themeBtn = $("themeBtn");
  function paintTheme() {
    var dark = document.documentElement.getAttribute("data-theme") === "dark";
    themeBtn.textContent = dark ? "☀️" : "🌙";
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute("content", dark ? "#0c111d" : "#f5f3ff");
  }
  paintTheme();
  themeBtn.addEventListener("click", function () {
    var dark = document.documentElement.getAttribute("data-theme") !== "dark";
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
    try { localStorage.setItem(THEME_KEY, dark ? "dark" : "light"); } catch (e) {}
    paintTheme();
  });

  var muteBtn = $("muteBtn");
  function paintMute() {
    var m = isMuted();
    muteBtn.textContent = m ? "🔇" : "🔊";
    muteBtn.classList.toggle("is-off", m);
  }
  paintMute();
  muteBtn.addEventListener("click", function () {
    try { localStorage.setItem(MUTE_KEY, isMuted() ? "0" : "1"); } catch (e) {}
    paintMute();
  });

  $("voiceBtn").addEventListener("click", function () {
    var next = VOICES[(VOICES.indexOf(getVoice()) + 1) % VOICES.length];
    try { localStorage.setItem(VOICE_KEY, next); } catch (e) {}
    sfx("click");
  });

  // Natural TTS audio
  var audioEl = new Audio();
  var ttsCache = {};
  var playToken = 0;
  function stopAudio() {
    playToken += 1;
    try { audioEl.pause(); audioEl.currentTime = 0; } catch (e) {}
    listenBtn.classList.remove("is-playing");
  }
  audioEl.addEventListener("ended", function () { listenBtn.classList.remove("is-playing"); });
  audioEl.addEventListener("error", function () { listenBtn.classList.remove("is-playing"); });

  function fetchTts(text) {
    var voice = getVoice();
    var key = voice + "|" + text;
    if (ttsCache[key]) return Promise.resolve(ttsCache[key]);
    return fetch(API + "/api/unit11a/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: text, voice: voice })
    })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d && d.ok && d.audio) {
          var src = "data:" + (d.mime || "audio/wav") + ";base64," + d.audio;
          ttsCache[key] = src;
          return src;
        }
        throw new Error("Voice unavailable");
      });
  }

  function speakBob(text) {
    stopAudio();
    var myTok = ++playToken;
    listenBtn.classList.add("is-playing");
    fetchTts(text)
      .then(function (src) {
        if (myTok !== playToken) return;
        audioEl.src = src;
        return audioEl.play();
      })
      .catch(function () { listenBtn.classList.remove("is-playing"); });
  }

  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function showScreen(name) {
    startScreen.hidden = name !== "start";
    playScreen.hidden = name !== "play";
    endScreen.hidden = name !== "end";
  }

  function setHighlight(hl) {
    if (!hl) { highlightEl.hidden = true; return; }
    highlightEl.hidden = false;
    highlightEl.style.left = hl.left + "%";
    highlightEl.style.top = hl.top + "%";
    highlightEl.style.width = hl.width + "%";
    highlightEl.style.height = hl.height + "%";
  }

  function normalize(s) {
    return (s || "").toLowerCase().replace(/[’']/g, "'").replace(/[.,!?]/g, " ").replace(/\s+/g, " ").trim();
  }

  function hasPrep(text, prep) {
    var t = normalize(text);
    if (prep === "across from") return /\bacross\s+from\b/.test(t) || /\bacross\b/.test(t);
    if (prep === "next to") return /\bnext\s+to\b/.test(t) || /\bbeside\b/.test(t);
    if (prep === "on the corner") return /\bon\s+the\s+corner\b/.test(t) || /\bcorner\b/.test(t);
    if (prep === "on the left") return /\bon\s+the\s+left\b/.test(t) || /\bto\s+the\s+left\b/.test(t);
    if (prep === "on the right") return /\bon\s+the\s+right\b/.test(t) || /\bto\s+the\s+right\b/.test(t);
    if (prep === "between") return /\bbetween\b/.test(t);
    return t.indexOf(prep) !== -1;
  }

  function hasLandmark(text, name) {
    var t = normalize(text);
    var n = normalize(name);
    if (n === "parking" || n === "parking lot") return /\bparking\b/.test(t);
    if (n === "movie theater" || n === "theater" || n === "cinema") return /\bmovie\s+theater\b/.test(t) || /\btheater\b/.test(t) || /\bcinema\b/.test(t);
    if (n === "post office") return /\bpost\s+office\b/.test(t);
    if (n === "gas station") return /\bgas\s+station\b/.test(t) || /\bgas\b/.test(t);
    if (n === "train station") return /\btrain\s+station\b/.test(t) || /\bstation\b/.test(t);
    return t.indexOf(n) !== -1;
  }

  function checkAnswer(raw) {
    var q = deck[qi];
    var t = normalize(raw);
    if (!t) return false;
    for (var i = 0; i < q.accept.length; i++) {
      var rule = q.accept[i];
      if (!hasPrep(t, rule.prep)) continue;
      if (!rule.landmarks || rule.landmarks.length === 0) return true;
      if (rule.prep === "between") {
        if (rule.landmarks.every(function (lm) { return hasLandmark(t, lm); })) return true;
      } else {
        if (rule.landmarks.some(function (lm) { return hasLandmark(t, lm); })) return true;
      }
    }
    return false;
  }

  function insertChipText(text, isPrep) {
    if (locked) return;
    sfx("click");
    var cur = answerInput.value.trim();
    if (isPrep) {
      if (text === "on the corner" || text === "on the left" || text === "on the right") {
        answerInput.value = "It’s " + text + ".";
      } else {
        answerInput.value = "It’s " + text + " ";
      }
    } else if (!cur) {
      answerInput.value = "It’s next to " + text + ".";
    } else if (/between\b/i.test(cur) && !/\band\b/i.test(cur)) {
      var trimmed = cur.replace(/\.$/, "");
      var hasFirst = ALL_LANDMARKS.some(function (lm) { return trimmed.toLowerCase().indexOf(lm) !== -1; });
      answerInput.value = hasFirst ? (trimmed + " and " + text + ".") : (trimmed + " " + text + " and ");
    } else {
      answerInput.value = cur.replace(/\.$/, "") + " " + text + ".";
    }
  }

  function renderChips(q) {
    prepChips.innerHTML = "";
    PREP_CHIPS.forEach(function (p) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.textContent = p;
      b.addEventListener("click", function () { insertChipText(p, true); });
      prepChips.appendChild(b);
    });

    landmarkChips.innerHTML = "";
    var extra = ALL_LANDMARKS.filter(function (lm) {
      return q.chips.indexOf(lm) === -1 && q.ask.toLowerCase().indexOf(lm) === -1;
    });
    var items = shuffle(q.chips.concat(shuffle(extra).slice(0, 1)));
    items.forEach(function (lm) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chip is-landmark";
      b.textContent = lm;
      b.addEventListener("click", function () { insertChipText(lm, false); });
      landmarkChips.appendChild(b);
    });
  }

  function renderHud() {
    livesEl.textContent = activeMode === "practice" ? "∞" : ("❤️".repeat(Math.max(0, lives)) + (lives <= 0 ? "💔" : ""));
    progressEl.textContent = Math.min(qi + 1, deck.length) + " / " + deck.length;
    scoreEl.textContent = correctFirst + " right";
    hudModeLabel.textContent = activeMode === "practice" ? "Practice · No lives" : "Challenge · 3 lives";
    progressFill.style.transform = "scaleX(" + (qi / deck.length) + ")";
  }

  function askQuestion() {
    locked = false;
    hadWrong = false;
    nextBtn.hidden = true;
    answerInput.value = "";
    bobImg.src = IMG_ASK;
    var q = deck[qi];
    bobQuestion.textContent = q.ask;
    setHighlight(q.highlight);
    renderChips(q);
    feedback.className = "feedback";
    feedback.innerHTML = "Use a full sentence: <em>It’s …</em>";
    renderHud();
    // Prefetch current and next audio without forcing mobile keyboard open
    fetchTts(q.ask).catch(function () {});
    if (deck[qi + 1]) fetchTts(deck[qi + 1].ask).catch(function () {});
  }

  function submitAnswer(candidateList) {
    if (locked) return;
    var list = Array.isArray(candidateList) && candidateList.length ? candidateList : [answerInput.value.trim()];
    if (!list[0]) {
      feedback.className = "feedback info";
      feedback.textContent = "Tap chips, speak, or type a full sentence.";
      return;
    }

    var matchedText = null;
    for (var i = 0; i < list.length; i++) {
      if (checkAnswer(list[i])) { matchedText = list[i]; break; }
    }

    if (matchedText) {
      locked = true;
      stopListening();
      if (!hadWrong) correctFirst += 1;
      bobImg.src = IMG_HAPPY;
      var line = RIGHT_LINES[Math.floor(Math.random() * RIGHT_LINES.length)];
      feedback.className = "feedback ok";
      feedback.textContent = "✓ " + line;
      nextBtn.hidden = false;
      nextBtn.textContent = qi + 1 >= deck.length ? "Finish →" : "Next →";
      progressFill.style.transform = "scaleX(" + ((qi + 1) / deck.length) + ")";
      scoreEl.textContent = correctFirst + " right";
      sfx("correct");
    } else {
      hadWrong = true;
      bobImg.src = IMG_ASK;
      var q = deck[qi];
      mistakes.push({ prompt: q.ask, yours: list[0], answer: q.sample });
      feedback.className = "feedback bad";
      feedback.textContent = "✕ Try: \"" + q.sample + "\"";
      sfx("wrong");
      if (activeMode === "challenge") {
        lives -= 1;
        renderHud();
        if (lives <= 0) {
          locked = true;
          stopListening();
          setTimeout(function () { finishGame(false); }, 900);
        }
      }
    }
  }

  function advance() {
    stopAudio();
    if (qi + 1 >= deck.length) finishGame(true);
    else { qi += 1; askQuestion(); }
  }

  function finishGame(won) {
    stopListening();
    stopAudio();
    setHighlight(null);
    var acc = Math.round((correctFirst / deck.length) * 100);
    var stars = acc >= 90 ? 3 : acc >= 70 ? 2 : (won ? 1 : 0);
    var timeMs = 0;
    try { if (window.LAFinish && LAFinish.stopTimer) timeMs = LAFinish.stopTimer() || 0; } catch (e) {}
    sfx(won ? "win" : "wrong");

    if (window.LAFinish && LAFinish.show) {
      LAFinish.show({
        gameId: GAME_ID,
        gameName: GAME_NAME + (activeMode === "challenge" ? " (Challenge)" : ""),
        unit: "AEF Starter · Practical English 6",
        score: correctFirst,
        total: deck.length,
        accuracy: acc,
        stars: stars,
        timeMs: timeMs,
        mistakes: mistakes,
        onAgain: function () { startGame(activeMode); },
        onModes: function () { showScreen("start"); },
        backHref: "../games/",
        sound: !isMuted()
      });
    } else {
      try { if (window.LAStars && LAStars.save) LAStars.save(GAME_ID, stars, correctFirst); } catch (e) {}
      $("endBob").src = won ? IMG_HAPPY : IMG_ASK;
      $("endTitle").textContent = won ? "Well done!" : "Out of lives";
      $("endMsg").textContent = "You got " + correctFirst + " of " + deck.length + " right on the first try.";
      showScreen("end");
    }
  }

  function startGame(mode) {
    activeMode = mode || selectedMode;
    stopAudio();
    deck = shuffle(QUESTIONS);
    qi = 0;
    lives = MAX_LIVES;
    correctFirst = 0;
    mistakes = [];
    showScreen("play");
    try { if (window.LAFinish && LAFinish.startTimer) LAFinish.startTimer(); } catch (e) {}
    askQuestion();
  }

  // Speech recognition (checks ALL maxAlternatives!)
  function initVoice() {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      voiceSupported = false;
      micBtn.disabled = true;
      micBtn.title = "Voice not supported in this browser";
      return;
    }
    voiceSupported = true;
    recognition = new SR();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.continuous = false;
    recognition.maxAlternatives = 3;

    recognition.onresult = function (ev) {
      var alts = [];
      for (var i = 0; i < ev.results.length; i++) {
        var res = ev.results[i];
        for (var j = 0; j < res.length; j++) {
          if (res[j] && res[j].transcript) alts.push(res[j].transcript.trim());
        }
      }
      if (alts.length) {
        answerInput.value = alts[0];
        submitAnswer(alts);
      }
    };
    recognition.onerror = function (ev) {
      if (ev.error === "not-allowed") {
        feedback.className = "feedback bad";
        feedback.textContent = "Microphone blocked — use quick chips or typing.";
      }
      stopListening();
    };
    recognition.onend = function () {
      listening = false;
      micBtn.classList.remove("active");
    };
  }

  function startListening() {
    if (!voiceSupported || locked || listening) return;
    stopAudio();
    try {
      listening = true;
      micBtn.classList.add("active");
      feedback.className = "feedback info";
      feedback.textContent = "Listening… say “It’s …”";
      recognition.start();
    } catch (e) { stopListening(); }
  }
  function stopListening() {
    listening = false;
    micBtn.classList.remove("active");
    if (recognition) try { recognition.stop(); } catch (e) {}
  }

  document.querySelectorAll(".wi-mode").forEach(function (card) {
    card.addEventListener("click", function () {
      sfx("click");
      selectedMode = card.dataset.mode || "practice";
      document.querySelectorAll(".wi-mode").forEach(function (c) {
        var on = c === card;
        c.classList.toggle("is-active", on);
        c.setAttribute("aria-checked", on ? "true" : "false");
      });
    });
  });

  $("startBtn").addEventListener("click", function () { sfx("click"); startGame(selectedMode); });
  listenBtn.addEventListener("click", function () { if (deck[qi]) speakBob(deck[qi].ask); });
  $("submitBtn").addEventListener("click", function () { submitAnswer(); });
  nextBtn.addEventListener("click", function () { sfx("click"); advance(); });
  answerInput.addEventListener("keydown", function (e) {
    if (e.key !== "Enter") return;
    e.preventDefault();
    if (!nextBtn.hidden) advance();
    else submitAnswer();
  });
  micBtn.addEventListener("click", function () {
    if (listening) stopListening();
    else startListening();
  });
  $("againBtn").addEventListener("click", function () { startGame(activeMode); });

  initVoice();
})();
