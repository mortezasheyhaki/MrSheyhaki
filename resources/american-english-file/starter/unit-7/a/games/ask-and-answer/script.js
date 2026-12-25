/**
 * Ask & Answer (AI) · AEF Starter Unit 7A
 * Players answer the 16 Student A & B questions by speaking or typing.
 * Friendly CEFR A1 AI Assistant checks answers and offers natural Gemini TTS audio.
 */
(function () {
  "use strict";

  var GAME_ID = "starter-7a-ask-and-answer";
  var GAME_NAME = "Ask & Answer (AI)";
  var MUTE_KEY = "laFinishMuted";
  var THEME_KEY = "mrsheyhaki-theme";
  var VOICE_KEY = "unit7a-coach-voice";
  var AUTO_SPEAK_KEY = "unit7a-auto-speak";

  var host = location.hostname.toLowerCase();
  var savedApi = "";
  try { savedApi = (localStorage.getItem("laAdminApiBase") || "").replace(/\/+$/, ""); } catch (e) {}
  var API = /^(www\.)?mrsheyhaki\.ir$|\.github\.io$/.test(host) ? (savedApi || "https://mrsheyhaki-multiplayer.onrender.com") : "";

  var SET_A = [
    { set: "A", num: 1, q: "Where do you usually go on vacation?", hint: "Try: I usually go to the beach." },
    { set: "A", num: 2, q: "What are your favorite stores?", hint: "Try: My favorite stores are Nike and Zara." },
    { set: "A", num: 3, q: "What games do you play on your phone?", hint: "Try: I play puzzle games on my phone." },
    { set: "A", num: 4, q: "Do you eat fast food on the weekend?", hint: "Try: Yes, I do. I eat pizza." },
    { set: "A", num: 5, q: "Who do you usually meet on the weekend?", hint: "Try: I usually meet my friends." },
    { set: "A", num: 6, q: "Do you have a big breakfast on the weekend?", hint: "Try: No, I don't. I have coffee and toast." },
    { set: "A", num: 7, q: "What TV shows do you watch in the evening?", hint: "Try: I watch comedy shows on TV." },
    { set: "A", num: 8, q: "What do you usually do on Saturday morning?", hint: "Try: I usually sleep late and have breakfast." }
  ];

  var SET_B = [
    { set: "B", num: 1, q: "Do you read on the weekend?", hint: "Try: Yes, I do. I read books." },
    { set: "B", num: 2, q: "What's your favorite restaurant?", hint: "Try: My favorite restaurant is a pizza place." },
    { set: "B", num: 3, q: "What do you do with your friends on the weekend?", hint: "Try: We go to a cafe and talk." },
    { set: "B", num: 4, q: "Are you usually at home on Sunday night?", hint: "Try: Yes, I am. I watch TV at home." },
    { set: "B", num: 5, q: "When do you usually take vacation?", hint: "Try: I usually take vacation in the summer." },
    { set: "B", num: 6, q: "What do you usually do after dinner?", hint: "Try: I usually watch TV or read." },
    { set: "B", num: 7, q: "Do you go to the movies on the weekend?", hint: "Try: Sometimes I go to the movies." },
    { set: "B", num: 8, q: "How do you relax in the evening?", hint: "Try: I listen to music and read." }
  ];

  var $ = function (id) { return document.getElementById(id); };

  var startScreen = $("startScreen");
  var gameScreen = $("gameScreen");
  var endScreen = $("endScreen");
  var startBtn = $("startBtn");
  var playAgainBtn = $("playAgainBtn");
  var muteBtn = $("muteBtn");
  var themeBtn = $("themeBtn");
  var voiceSelect = $("voiceSelect");
  var autoSpeakToggle = $("autoSpeakToggle");
  var progressFill = $("progressFill");
  var roundText = $("roundText");
  var scoreText = $("scoreText");
  var streakText = $("streakText");
  var stage = $("stage");
  var qCard = $("qCard");
  var setTag = $("setTag");
  var listenBtn = $("listenBtn");
  var qText = $("qText");
  var helpBtn = $("helpBtn");
  var helperHint = $("helperHint");
  var userBubble = $("userBubble");
  var userBubbleText = $("userBubbleText");
  var aiCard = $("aiCard");
  var aiAvatar = $("aiAvatar");
  var aiVerdict = $("aiVerdict");
  var listenReplyBtn = $("listenReplyBtn");
  var listenReplyLabel = $("listenReplyLabel");
  var aiLoading = $("aiLoading");
  var aiBody = $("aiBody");
  var aiReply = $("aiReply");
  var aiCorrectedBox = $("aiCorrectedBox");
  var aiCorrectedText = $("aiCorrectedText");
  var listenFixBtn = $("listenFixBtn");
  var aiExampleBox = $("aiExampleBox");
  var aiExampleText = $("aiExampleText");
  var listenExampleBtn = $("listenExampleBtn");
  var aiTip = $("aiTip");
  var aiError = $("aiError");
  var answerForm = $("answerForm");
  var micBtn = $("micBtn");
  var answerInput = $("answerInput");
  var checkBtn = $("checkBtn");
  var micStatus = $("micStatus");
  var actionRow = $("actionRow");
  var retryBtn = $("retryBtn");
  var nextBtn = $("nextBtn");

  var selectedSet = "a";
  var selectedVoice = "Kore";
  var autoSpeakReplies = true;
  var currentReplySpoken = "";
  var deck = [];
  var index = 0;
  var score = 0;
  var streak = 0;
  var bestStreak = 0;
  var goodFirstTry = 0;
  var triesOnCurrent = 0;
  var roundScored = false;
  var currentOk = false;
  var mistakeLogged = false;
  var mistakes = [];
  var busy = false;
  var transitioning = false;

  // Natural Gemini TTS playback
  var ttsAudio = new Audio();
  ttsAudio.preload = "none";
  var ttsCache = {};
  var activeAudioBtn = null;
  var ttsToken = 0;

  // Voice recognition state
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  var hasMediaRec = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  var recognizer = null;
  var mediaRec = null;
  var mediaStream = null;
  var mediaChunks = [];
  var isListening = false;

  try {
    var savedVoice = localStorage.getItem(VOICE_KEY);
    if (savedVoice && ["Puck", "Kore", "Zephyr"].indexOf(savedVoice) !== -1) {
      selectedVoice = savedVoice;
      if (voiceSelect) voiceSelect.value = savedVoice;
    }
    var savedAutoSpeak = localStorage.getItem(AUTO_SPEAK_KEY);
    if (savedAutoSpeak === "0") {
      autoSpeakReplies = false;
      if (autoSpeakToggle) autoSpeakToggle.checked = false;
    }
  } catch (e) {}

  function syncViewport() {
    var h = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    document.documentElement.style.setProperty("--aaa-vvh", Math.round(h) + "px");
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
    var nextMuted = !isMuted();
    try { localStorage.setItem(MUTE_KEY, nextMuted ? "1" : "0"); } catch (e) {}
    if (nextMuted) stopTts();
    paintMute();
    if (!nextMuted) sfx("click");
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

  function scrollStageBottom() {
    requestAnimationFrame(function () {
      try { stage.scrollTo({ top: stage.scrollHeight, behavior: "smooth" }); } catch (e) { stage.scrollTop = stage.scrollHeight; }
    });
  }

  function setReplyBtnState(mode) {
    if (!listenReplyBtn) return;
    var ico = listenReplyBtn.querySelector(".reply-btn-ico");
    if (mode === "loading") {
      if (ico) ico.textContent = "⏳";
      if (listenReplyLabel) listenReplyLabel.textContent = "Voice…";
      listenReplyBtn.classList.add("is-playing");
      listenReplyBtn.setAttribute("aria-label", "Loading her voice");
    } else if (mode === "playing") {
      if (ico) ico.textContent = "⏹";
      if (listenReplyLabel) listenReplyLabel.textContent = "Stop";
      listenReplyBtn.classList.add("is-playing");
      listenReplyBtn.setAttribute("aria-label", "Stop her voice");
      if (aiAvatar) aiAvatar.classList.add("is-speaking");
    } else {
      if (ico) ico.textContent = "🔊";
      if (listenReplyLabel) listenReplyLabel.textContent = "Listen";
      listenReplyBtn.classList.remove("is-playing");
      listenReplyBtn.setAttribute("aria-label", "Hear her reply");
      if (aiAvatar) aiAvatar.classList.remove("is-speaking");
    }
  }

  function clearAudioButton() {
    if (activeAudioBtn) {
      activeAudioBtn.classList.remove("is-playing");
      if (activeAudioBtn === listenReplyBtn) setReplyBtnState("idle");
      activeAudioBtn = null;
    }
    if (aiAvatar) aiAvatar.classList.remove("is-speaking");
  }

  function stopTts() {
    ttsToken += 1;
    try { ttsAudio.pause(); } catch (e) {}
    clearAudioButton();
  }

  function playNaturalTts(text, btn, opts) {
    if (!text) return;
    if (activeAudioBtn === btn && !ttsAudio.paused) {
      stopTts();
      return;
    }
    stopTts();
    var myToken = ttsToken;
    var isTeacherReply = !!(opts && opts.isTeacherReply);
    activeAudioBtn = btn || null;
    if (activeAudioBtn) activeAudioBtn.classList.add("is-playing");
    if (isTeacherReply) setReplyBtnState("loading");

    var startPlay = function (src) {
      if (myToken !== ttsToken) return;
      ttsAudio.src = src;
      ttsAudio.play()
        .then(function () {
          if (myToken !== ttsToken) return;
          if (isTeacherReply) setReplyBtnState("playing");
        })
        .catch(function () {
          if (myToken === ttsToken) clearAudioButton();
        });
    };

    var key = selectedVoice + "|" + text;
    if (ttsCache[key]) {
      startPlay(ttsCache[key]);
      return;
    }

    fetch(API + "/api/unit7a/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: text, voice: selectedVoice })
    })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (myToken !== ttsToken) return;
        if (data && data.ok && data.audio) {
          var src = "data:" + (data.mime || "audio/wav") + ";base64," + data.audio;
          ttsCache[key] = src;
          startPlay(src);
          return;
        }
        clearAudioButton();
      })
      .catch(function () {
        if (myToken === ttsToken) clearAudioButton();
      });
  }
  ttsAudio.addEventListener("ended", clearAudioButton);
  ttsAudio.addEventListener("pause", function () {
    if (ttsAudio.ended || !activeAudioBtn) clearAudioButton();
  });

  function setMicStatus(msg, isRec) {
    micStatus.textContent = msg || "";
    micStatus.className = "mic-status" + (isRec ? " is-rec" : "");
    micStatus.hidden = !msg;
  }

  function stopVoice() {
    isListening = false;
    micBtn.classList.remove("is-listening");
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
    var clean = String(rawText || "").trim();
    if (!clean) {
      setMicStatus("Could not hear clearly. Try again or type.", false);
      return;
    }
    answerInput.value = clean;
    setMicStatus("Heard you! Tap Check or edit your answer.", false);
    sfx("pop");
  }

  function toggleVoice() {
    if (busy || transitioning) return;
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
        setMicStatus("Listening… speak your answer now.", true);

        recognizer.onresult = function (ev) {
          var txt = "";
          for (var i = 0; i < ev.results.length; i++) {
            txt += ev.results[i][0].transcript + " ";
          }
          answerInput.value = txt.trim();
          if (ev.results[ev.results.length - 1].isFinal) {
            applyTranscript(txt.trim());
          }
        };
        recognizer.onerror = function (ev) {
          stopVoice();
          if (ev.error === "not-allowed") {
            setMicStatus("Microphone blocked — allow mic access or type your answer.", false);
          } else if (ev.error !== "aborted") {
            setMicStatus("Could not hear clearly. Try again or type.", false);
          }
        };
        recognizer.onend = function () {
          isListening = false;
          micBtn.classList.remove("is-listening");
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
        setMicStatus("Recording… tap the mic again to stop.", true);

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
        setMicStatus("Microphone blocked — allow mic access or type.", false);
      });
    } else {
      setMicStatus("Voice typing is not supported on this browser. Please type.", false);
    }
  }

  function updateStats() {
    var total = deck.length || 8;
    roundText.textContent = Math.min(index + 1, total) + " / " + total;
    scoreText.textContent = score + " pts";
    streakText.textContent = "×" + streak;
    progressFill.style.width = (((roundScored ? index + 1 : index) / total) * 100) + "%";
  }

  function setComposerEnabled(enabled) {
    answerInput.disabled = !enabled;
    micBtn.disabled = !enabled;
    checkBtn.disabled = !enabled;
  }

  function renderRound(withSlide) {
    stopVoice();
    stopTts();
    var item = deck[index];

    triesOnCurrent = 0;
    roundScored = false;
    currentOk = false;
    currentReplySpoken = "";
    mistakeLogged = false;
    busy = false;

    setTag.textContent = "Student " + item.set + " · Q" + item.num;
    qText.textContent = item.q;
    helperHint.textContent = "";
    helperHint.hidden = true;
    helpBtn.hidden = false;

    userBubble.hidden = true;
    userBubbleText.textContent = "";

    aiCard.hidden = true;
    aiCard.className = "ai-card";
    aiLoading.hidden = true;
    aiBody.hidden = true;
    aiError.hidden = true;
    if (listenReplyBtn) listenReplyBtn.hidden = true;
    setReplyBtnState("idle");

    answerForm.hidden = false;
    actionRow.hidden = true;
    retryBtn.hidden = true;
    answerInput.value = "";
    setComposerEnabled(true);
    setMicStatus("", false);
    updateStats();

    stage.scrollTop = 0;
    if (withSlide) {
      qCard.classList.remove("slide-in", "slide-out");
      void qCard.offsetWidth;
      qCard.classList.add("slide-in");
      setTimeout(function () { qCard.classList.remove("slide-in"); }, 340);
    }

    if (window.innerWidth > 760) {
      setTimeout(function () { try { answerInput.focus(); } catch (e) {} }, 60);
    }
  }

  function submitAnswer(e) {
    e.preventDefault();
    if (busy || transitioning) return;
    stopVoice();

    var text = answerInput.value.trim();
    if (!text) {
      setMicStatus("Say or type your answer first.", false);
      answerInput.focus();
      return;
    }

    var item = deck[index];
    busy = true;
    triesOnCurrent += 1;
    setMicStatus("", false);
    setComposerEnabled(false);

    userBubbleText.textContent = text;
    userBubble.hidden = false;

    aiCard.hidden = false;
    aiCard.className = "ai-card";
    aiVerdict.textContent = "Checking your answer…";
    aiLoading.hidden = false;
    aiBody.hidden = true;
    aiError.hidden = true;
    actionRow.hidden = true;
    scrollStageBottom();

    fetch(API + "/api/unit7a/check-answer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: item.q, answer: text })
    })
      .then(function (r) { return r.json().then(function (d) { return { status: r.status, data: d }; }); })
      .then(function (res) {
        busy = false;
        aiLoading.hidden = true;

        if (!res.data || !res.data.ok || !res.data.result) {
          var errMsg = (res.data && res.data.error) || "Could not check your answer right now. Try again.";
          aiCard.className = "ai-card is-error";
          aiVerdict.textContent = "Connection problem";
          aiError.textContent = errMsg;
          aiError.hidden = false;
          setComposerEnabled(true);
          actionRow.hidden = false;
          retryBtn.hidden = true;
          nextBtn.textContent = index + 1 >= deck.length ? "See results →" : "Skip →";
          scrollStageBottom();
          return;
        }

        var result = res.data.result;
        currentOk = !!result.ok;

        var replyText = result.reply || (currentOk ? "Great job!" : "Good try! Let's make it better.");
        aiReply.textContent = replyText;

        if (result.corrected) {
          aiCorrectedText.textContent = result.corrected;
          aiCorrectedBox.hidden = false;
        } else {
          aiCorrectedBox.hidden = true;
          aiCorrectedText.textContent = "";
        }

        if (result.suggestedAnswer) {
          aiExampleText.textContent = result.suggestedAnswer;
          aiExampleBox.hidden = false;
        } else {
          aiExampleBox.hidden = true;
          aiExampleText.textContent = "";
        }

        if (result.tip) {
          aiTip.textContent = "Tip: " + result.tip;
          aiTip.hidden = false;
        } else {
          aiTip.hidden = true;
        }

        currentReplySpoken = replyText;
        if (!currentOk && result.corrected) {
          currentReplySpoken += " You can say: " + result.corrected;
        }
        if (listenReplyBtn) {
          listenReplyBtn.hidden = !currentReplySpoken;
          setReplyBtnState("idle");
        }

        aiBody.hidden = false;
        answerForm.hidden = true;
        actionRow.hidden = false;

        if (currentOk) {
          aiCard.className = "ai-card is-ok";
          aiVerdict.textContent = result.corrected ? "Good answer! Small tip below" : "Great answer!";
          if (!roundScored) {
            roundScored = true;
            if (triesOnCurrent === 1) goodFirstTry += 1;
            score += triesOnCurrent === 1 ? 100 + streak * 10 : 70;
            streak += 1;
            if (streak > bestStreak) bestStreak = streak;
          }
          retryBtn.hidden = true;
          nextBtn.textContent = index + 1 >= deck.length ? "See results →" : "Next →";
          sfx("correct");
        } else {
          aiCard.className = "ai-card is-retry";
          aiVerdict.textContent = "Good try! Let's fix it";
          streak = 0;
          if (!mistakeLogged) {
            mistakeLogged = true;
            mistakes.push({
              prompt: item.q,
              answer: result.corrected || result.suggestedAnswer || item.hint.replace(/^Try:\s*/i, ""),
              picked: text
            });
          }
          retryBtn.hidden = false;
          nextBtn.textContent = index + 1 >= deck.length ? "Finish →" : "Next →";
          sfx("wrong");
        }

        updateStats();
        scrollStageBottom();

        if (autoSpeakReplies && !isMuted() && currentReplySpoken) {
          playNaturalTts(currentReplySpoken, listenReplyBtn, { isTeacherReply: true });
        }
      })
      .catch(function () {
        busy = false;
        aiLoading.hidden = true;
        aiCard.className = "ai-card is-error";
        aiVerdict.textContent = "Offline right now";
        aiError.textContent = "AI Assistant is unavailable. Here is an A1 example: " + item.hint.replace(/^Try:\s*/i, "");
        aiError.hidden = false;
        setComposerEnabled(true);
        actionRow.hidden = false;
        retryBtn.hidden = true;
        nextBtn.textContent = index + 1 >= deck.length ? "See results →" : "Next →";
        scrollStageBottom();
      });
  }

  function tryAgain() {
    if (busy || transitioning) return;
    stopTts();
    sfx("click");
    answerForm.hidden = false;
    actionRow.hidden = true;
    setComposerEnabled(true);
    setMicStatus("Try saying or typing your new answer.", false);
    if (window.innerWidth > 760) {
      setTimeout(function () { try { answerInput.focus(); } catch (e) {} }, 50);
    }
  }

  function goNext() {
    if (busy || transitioning) return;
    stopVoice();
    stopTts();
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
    }, 220);
  }

  function finish() {
    var total = deck.length;
    var accuracy = total ? Math.round((goodFirstTry / total) * 100) : 0;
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
    $("endTitle").textContent = accuracy >= 90 ? "Awesome speaking!" : accuracy >= 70 ? "Great job!" : "Good practice!";
    $("endSummary").textContent = "You gave a clear A1 answer on the first try for " + goodFirstTry + " of " + total + " questions.";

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
        category: "Speaking",
        unit: "AEF Starter · Unit 7A",
        score: goodFirstTry,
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
    stopTts();
    sfx("click");
    deck = selectedSet === "a" ? SET_A.slice() : selectedSet === "b" ? SET_B.slice() : SET_A.concat(SET_B);
    index = 0;
    score = 0;
    streak = 0;
    bestStreak = 0;
    goodFirstTry = 0;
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

  if (voiceSelect) {
    voiceSelect.addEventListener("change", function () {
      selectedVoice = voiceSelect.value || "Kore";
      try { localStorage.setItem(VOICE_KEY, selectedVoice); } catch (e) {}
    });
  }
  if (autoSpeakToggle) {
    autoSpeakToggle.addEventListener("change", function () {
      autoSpeakReplies = !!autoSpeakToggle.checked;
      try { localStorage.setItem(AUTO_SPEAK_KEY, autoSpeakReplies ? "1" : "0"); } catch (e) {}
      if (!autoSpeakReplies) stopTts();
    });
  }

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      sfx("click");
      applyTheme(document.documentElement.getAttribute("data-theme") !== "dark");
    });
  }
  if (muteBtn) muteBtn.addEventListener("click", toggleMute);

  listenBtn.addEventListener("click", function () {
    var item = deck[index];
    if (item) playNaturalTts(item.q, listenBtn);
  });
  if (listenReplyBtn) {
    listenReplyBtn.addEventListener("click", function () {
      if (currentReplySpoken) playNaturalTts(currentReplySpoken, listenReplyBtn, { isTeacherReply: true });
    });
  }
  listenFixBtn.addEventListener("click", function () {
    var t = aiCorrectedText.textContent.trim();
    if (t) playNaturalTts(t, listenFixBtn);
  });
  listenExampleBtn.addEventListener("click", function () {
    var t = aiExampleText.textContent.trim();
    if (t) playNaturalTts(t, listenExampleBtn);
  });

  helpBtn.addEventListener("click", function () {
    var item = deck[index];
    if (!item) return;
    sfx("click");
    helperHint.textContent = item.hint;
    helperHint.hidden = false;
    helpBtn.hidden = true;
  });

  micBtn.addEventListener("click", toggleVoice);
  startBtn.addEventListener("click", startGame);
  playAgainBtn.addEventListener("click", startGame);
  answerForm.addEventListener("submit", submitAnswer);
  retryBtn.addEventListener("click", tryAgain);
  nextBtn.addEventListener("click", goNext);

  document.addEventListener("keydown", function (e) {
    if (!startScreen.hidden && e.key === "Enter") {
      e.preventDefault();
      startGame();
    } else if (!gameScreen.hidden && !actionRow.hidden && e.key === "Enter") {
      e.preventDefault();
      goNext();
    }
  });

  applyTheme(document.documentElement.getAttribute("data-theme") === "dark");
  paintMute();
})();
