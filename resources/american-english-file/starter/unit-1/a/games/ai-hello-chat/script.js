/* AI Hello Chat · Starter Unit 1A (A0 Speak & Type) */
(function () {
  "use strict";

  var GAME_ID = "starter-1a-ai-hello-chat";
  var NAME_POOL = ["Alex", "Sara", "Tom", "Emma", "Leo", "Mia", "David", "Sofia", "Noah", "Lily"];

  var STEP_ORDER = ["GREETING", "GUESS_1", "GUESS_2", "ASK_NAME", "MEET_TOO"];
  var STEP_HINTS = {
    GREETING: ["I'm fine, thanks.", "I'm fine, thanks. And you?", "Good, thank you!"],
    GUESS_1: ["No, I'm not."],
    GUESS_2: ["No, I'm not."],
    ASK_NAME: ["I'm ", "My name is "],
    MEET_TOO: ["Nice to meet you, too."]
  };

  var chatLog = document.getElementById("chatLog");
  var chatBanner = document.getElementById("chatBanner");
  var hintBar = document.getElementById("hintBar");
  var hintChips = document.getElementById("hintChips");
  var stepTrack = document.getElementById("stepTrack");
  var scoreReadout = document.getElementById("scoreReadout");
  var partnerStatus = document.getElementById("partnerStatus");
  var aiAvatar = document.getElementById("aiAvatar");

  var chatForm = document.getElementById("chatForm");
  var textInput = document.getElementById("textInput");
  var sendBtn = document.getElementById("sendBtn");
  var micBtn = document.getElementById("micBtn");
  var micLabel = document.getElementById("micLabel");
  var voiceToggleBtn = document.getElementById("voiceToggleBtn");
  var speedToggleBtn = document.getElementById("speedToggleBtn");
  var hintToggleBtn = document.getElementById("hintToggleBtn");
  var restartBtn = document.getElementById("restartBtn");

  var SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  var recognition = null;
  var ttsAudioCache = {};
  var activeAudio = null;
  var speakRequestSeq = 0;

  var state = {
    step: "GREETING",
    guessName1: "Alex",
    guessName2: "Sara",
    playerName: "",
    attempt: 1,
    totalScore: 0,
    mistakes: [],
    voiceOn: true,
    slowSpeed: false,
    hintsOn: false,
    isBusy: false,
    isListening: false,
    finished: false
  };

  function pickTwoNames() {
    var copy = NAME_POOL.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return [copy[0], copy[1]];
  }

  function showBanner(type, msg) {
    if (!msg) {
      chatBanner.hidden = true;
      chatBanner.textContent = "";
      chatBanner.className = "hc-banner";
      return;
    }
    chatBanner.hidden = false;
    chatBanner.className = "hc-banner " + (type === "err" ? "is-err" : "is-warn");
    chatBanner.textContent = msg;
  }

  function stopSpeech() {
    speakRequestSeq += 1;
    aiAvatar.classList.remove("is-speaking");
    if (activeAudio) {
      try {
        activeAudio.pause();
        activeAudio.currentTime = 0;
      } catch (e) {}
      activeAudio = null;
    }
    if ("speechSynthesis" in window) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
  }

  function pickBestEnglishVoice() {
    if (!("speechSynthesis" in window) || !window.speechSynthesis.getVoices) return null;
    var voices = window.speechSynthesis.getVoices() || [];
    var enVoices = voices.filter(function (v) {
      return v && v.lang && /^en([-_]|$)/i.test(v.lang);
    });
    if (!enVoices.length) return null;

    var preferredPatterns = [
      /Microsoft.*Natural/i,
      /Google US English/i,
      /Samantha/i,
      /Ava|Allison|Jenny|Aria|Guy/i,
      /Google UK English/i,
      /Daniel|Serena/i,
      /en-US/i
    ];
    for (var i = 0; i < preferredPatterns.length; i++) {
      for (var j = 0; j < enVoices.length; j++) {
        if (preferredPatterns[i].test(enVoices[j].name + " " + enVoices[j].lang)) {
          return enVoices[j];
        }
      }
    }
    return enVoices[0];
  }

  if ("speechSynthesis" in window && typeof window.speechSynthesis.addEventListener === "function") {
    try { window.speechSynthesis.getVoices(); } catch (e) {}
  }

  function speakBrowserFallback(text, seq) {
    if (seq !== speakRequestSeq || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(String(text || ""));
      var bestVoice = pickBestEnglishVoice();
      if (bestVoice) u.voice = bestVoice;
      u.lang = (bestVoice && bestVoice.lang) || "en-US";
      u.rate = state.slowSpeed ? 0.78 : 0.94;
      u.pitch = 1.02;
      u.onstart = function () {
        if (seq === speakRequestSeq) aiAvatar.classList.add("is-speaking");
      };
      u.onend = function () { aiAvatar.classList.remove("is-speaking"); };
      u.onerror = function () { aiAvatar.classList.remove("is-speaking"); };
      window.speechSynthesis.speak(u);
    } catch (e) {
      aiAvatar.classList.remove("is-speaking");
    }
  }

  function playWavDataUrl(dataUrl, seq, fallbackText) {
    if (seq !== speakRequestSeq) return;
    try {
      var audio = new Audio(dataUrl);
      activeAudio = audio;
      audio.onplay = function () {
        if (seq === speakRequestSeq) aiAvatar.classList.add("is-speaking");
      };
      audio.onended = function () {
        if (activeAudio === audio) activeAudio = null;
        aiAvatar.classList.remove("is-speaking");
      };
      audio.onerror = function () {
        if (activeAudio === audio) activeAudio = null;
        aiAvatar.classList.remove("is-speaking");
        speakBrowserFallback(fallbackText, seq);
      };
      var p = audio.play();
      if (p && typeof p.catch === "function") {
        p.catch(function (err) {
          if (activeAudio === audio) activeAudio = null;
          aiAvatar.classList.remove("is-speaking");
          if (err && err.name === "NotAllowedError") {
            partnerStatus.textContent = "Tap 🔊 or Speak/Send to hear Sam.";
          } else {
            speakBrowserFallback(fallbackText, seq);
          }
        });
      }
    } catch (e) {
      speakBrowserFallback(fallbackText, seq);
    }
  }

  async function speakText(text, forceSpeak) {
    var clean = String(text || "").trim();
    if (!clean || (!state.voiceOn && !forceSpeak)) return;

    stopSpeech();
    var mySeq = speakRequestSeq;
    var speedMode = state.slowSpeed ? "slow" : "normal";
    var cacheKey = speedMode + "::" + clean;

    if (ttsAudioCache[cacheKey]) {
      playWavDataUrl(ttsAudioCache[cacheKey], mySeq, clean);
      return;
    }

    try {
      var resp = await fetch(getEndpointUrl("/api/unit1a/tts"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: clean, speed: speedMode })
      });
      if (mySeq !== speakRequestSeq) return;
      var data = await resp.json().catch(function () { return null; });
      if (resp.ok && data && data.ok && data.audioBase64) {
        var dataUrl = "data:" + (data.mimeType || "audio/wav") + ";base64," + data.audioBase64;
        ttsAudioCache[cacheKey] = dataUrl;
        playWavDataUrl(dataUrl, mySeq, clean);
        return;
      }
    } catch (e) {}

    speakBrowserFallback(clean, mySeq);
  }

  function scrollChatBottom() {
    requestAnimationFrame(function () {
      chatLog.scrollTop = chatLog.scrollHeight;
    });
  }

  function appendAiMessage(text) {
    var row = document.createElement("div");
    row.className = "hc-msg-row hc-msg-row--ai";

    var bubble = document.createElement("div");
    bubble.className = "hc-bubble";

    var span = document.createElement("span");
    span.textContent = text;
    bubble.appendChild(span);

    var replayBtn = document.createElement("button");
    replayBtn.type = "button";
    replayBtn.className = "hc-speak-again";
    replayBtn.title = "Listen again";
    replayBtn.setAttribute("aria-label", "Listen again");
    replayBtn.textContent = "🔊";
    replayBtn.addEventListener("click", function () {
      speakText(text, true);
    });
    bubble.appendChild(replayBtn);

    var meta = document.createElement("span");
    meta.className = "hc-msg-meta";
    meta.textContent = "Sam (AI)";

    row.appendChild(bubble);
    row.appendChild(meta);
    chatLog.appendChild(row);
    scrollChatBottom();
    speakText(text, false);
  }

  function appendUserMessage(text, viaVoice) {
    var row = document.createElement("div");
    row.className = "hc-msg-row hc-msg-row--user";

    var bubble = document.createElement("div");
    bubble.className = "hc-bubble";
    bubble.textContent = text;

    var meta = document.createElement("span");
    meta.className = "hc-msg-meta";
    meta.textContent = viaVoice ? "🎙️ Spoken" : "⌨️ Typed";

    row.appendChild(bubble);
    row.appendChild(meta);
    chatLog.appendChild(row);
    scrollChatBottom();
    return row;
  }

  function appendTip(tipText) {
    if (!tipText) return;
    var card = document.createElement("div");
    card.className = "hc-tip-card";
    card.textContent = "💡 Tip: " + tipText;
    chatLog.appendChild(card);
    scrollChatBottom();
  }

  var typingEl = null;
  function setTyping(on) {
    if (on) {
      if (!typingEl) {
        typingEl = document.createElement("div");
        typingEl.className = "hc-typing";
        typingEl.setAttribute("aria-label", "Sam is thinking");
        typingEl.innerHTML = "<span></span><span></span><span></span>";
        chatLog.appendChild(typingEl);
        scrollChatBottom();
      }
    } else if (typingEl && typingEl.parentNode) {
      typingEl.parentNode.removeChild(typingEl);
      typingEl = null;
    }
  }

  function updateProgressUi() {
    var activeIdx = state.step === "DONE" ? 5 : STEP_ORDER.indexOf(state.step);
    stepTrack.querySelectorAll(".hc-step-dot").forEach(function (dot, i) {
      dot.classList.toggle("is-done", i < activeIdx);
      dot.classList.toggle("is-active", i === activeIdx);
    });
    scoreReadout.textContent = state.totalScore + " / 100 pts";
  }

  function renderHints() {
    hintBar.hidden = !state.hintsOn || state.step === "DONE";
    hintChips.innerHTML = "";
    if (hintBar.hidden) return;
    var items = STEP_HINTS[state.step] || [];
    items.forEach(function (phrase) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hc-hint-chip";
      btn.textContent = phrase;
      btn.addEventListener("click", function () {
        if (state.isBusy || state.finished) return;
        textInput.value = phrase;
        textInput.focus();
      });
      hintChips.appendChild(btn);
    });
  }

  function syncControls() {
    var disabled = state.isBusy || state.finished;
    textInput.disabled = disabled;
    sendBtn.disabled = disabled;
    micBtn.disabled = disabled || !SpeechRecognition;
    micBtn.classList.toggle("is-listening", state.isListening);
    if (!SpeechRecognition) {
      micLabel.textContent = "Mic N/A";
    } else {
      micLabel.textContent = state.isListening ? "Listening…" : "Speak";
    }
  }

  function getEndpointUrl(apiPath) {
    var h = String(location.hostname || "").toLowerCase();
    var isStatic = h === "mrsheyhaki.ir" || h === "www.mrsheyhaki.ir" || h.endsWith(".github.io");
    var savedApi = "";
    try { savedApi = String(localStorage.getItem("laAdminApiBase") || "").replace(/\/+$/, ""); } catch (e) {}
    return isStatic
      ? ((savedApi || "https://mrsheyhaki-multiplayer.onrender.com") + apiPath)
      : apiPath;
  }

  function getApiUrl() {
    return getEndpointUrl("/api/unit1a/hello-chat");
  }

  async function sendTurn(rawText, viaVoice) {
    var clean = String(rawText || "").trim();
    if (!clean || state.isBusy || state.finished) return;

    showBanner(null, "");
    var pendingRow = appendUserMessage(clean, viaVoice);
    state.isBusy = true;
    partnerStatus.textContent = "Sam is reading your reply…";
    syncControls();
    setTyping(true);

    try {
      var payloadStr = JSON.stringify({
        step: state.step,
        userText: clean,
        guessName1: state.guessName1,
        guessName2: state.guessName2,
        playerName: state.playerName,
        attempt: state.attempt
      });
      var resp = await fetch(getApiUrl(), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payloadStr
      });
      if (resp.status === 429) {
        partnerStatus.textContent = "Sam is catching up… retrying in a second";
        await new Promise(function (r) { setTimeout(r, 1800); });
        resp = await fetch(getApiUrl(), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payloadStr
        });
      }
      var data = await resp.json().catch(function () { return {}; });
      if (!resp.ok || !data || !data.ok || !data.result) {
        throw new Error((data && data.error) || "Could not reach AI partner right now.");
      }

      var r = data.result;
      setTyping(false);

      if (r.coachingTip) {
        appendTip(r.coachingTip);
        state.mistakes.push({
          prompt: "Step: " + state.step,
          yours: clean,
          answer: r.coachingTip
        });
      }

      if (r.passed) {
        state.totalScore = Math.min(100, state.totalScore + Number(r.turnScore || 18));
        if (r.extractedName) state.playerName = r.extractedName;
        state.step = r.nextStep;
        state.attempt = 1;
        if (window.LASfx && window.LASfx.correct) {
          try { window.LASfx.correct(); } catch (e) {}
        }
      } else {
        state.attempt += 1;
        if (window.LASfx && window.LASfx.wrong) {
          try { window.LASfx.wrong(); } catch (e) {}
        }
      }

      appendAiMessage(r.aiReply);
      updateProgressUi();
      renderHints();

      if (state.step === "DONE") {
        state.finished = true;
        partnerStatus.textContent = "Conversation complete! Great job!";
        var finalScore = Math.max(40, Math.min(100, state.totalScore));
        setTimeout(function () {
          if (window.LAFinish) {
            window.LAFinish.show({
              gameId: GAME_ID,
              gameName: "AI Hello Chat · Unit 1A",
              category: "Speaking",
              unit: "1A",
              score: finalScore,
              total: 100,
              mistakes: state.mistakes,
              onAgain: startConversation,
              backHref: "../"
            });
          }
        }, 1200);
      } else {
        partnerStatus.textContent = "Your turn — tap Speak or type your answer.";
      }
    } catch (err) {
      setTyping(false);
      if (pendingRow && pendingRow.parentNode) {
        pendingRow.parentNode.removeChild(pendingRow);
      }
      if (!textInput.value.trim()) {
        textInput.value = clean;
      }
      showBanner("err", err && err.message ? err.message : "Connection failed. Please try again.");
      partnerStatus.textContent = "Ready when you are.";
    } finally {
      state.isBusy = false;
      syncControls();
    }
  }

  function startConversation() {
    var pair = pickTwoNames();
    state.step = "GREETING";
    state.guessName1 = pair[0];
    state.guessName2 = pair[1];
    state.playerName = "";
    state.attempt = 1;
    state.totalScore = 0;
    state.mistakes = [];
    state.isBusy = false;
    state.finished = false;

    chatLog.innerHTML = "";
    showBanner(null, "");
    stopSpeech();

    appendAiMessage("Hello. How are you?");
    partnerStatus.textContent = "Your turn — tap Speak or type your answer.";
    updateProgressUi();
    renderHints();
    syncControls();
    if (window.LAFinish && LAFinish.startTimer) LAFinish.startTimer();
  }

  if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 3;
    recognition.continuous = false;

    recognition.onstart = function () {
      state.isListening = true;
      showBanner(null, "");
      partnerStatus.textContent = "Listening… speak clearly in English.";
      syncControls();
    };

    recognition.onresult = function (event) {
      var transcript = "";
      if (event && event.results && event.results[0] && event.results[0][0]) {
        transcript = String(event.results[0][0].transcript || "").trim();
      }
      state.isListening = false;
      syncControls();
      if (transcript) {
        sendTurn(transcript, true);
      } else {
        showBanner("warn", "I didn't hear words clearly. Try speaking again or type below.");
      }
    };

    recognition.onerror = function (e) {
      state.isListening = false;
      syncControls();
      if (e && e.error === "not-allowed") {
        showBanner("err", "Microphone blocked. Allow mic permission in browser settings or type below.");
      } else if (e && e.error === "no-speech") {
        showBanner("warn", "No voice detected. Tap Speak and talk right away, or type below.");
      } else {
        showBanner("warn", "Could not recognize voice. Please try again or type your answer.");
      }
      partnerStatus.textContent = "Your turn — tap Speak or type your answer.";
    };

    recognition.onend = function () {
      if (state.isListening) {
        state.isListening = false;
        syncControls();
      }
    };
  } else {
    showBanner("warn", "Voice recognition is unavailable in this browser — you can type your answers below.");
  }

  micBtn.addEventListener("click", function () {
    if (!recognition || state.isBusy || state.finished) return;
    if (state.isListening) {
      try { recognition.stop(); } catch (e) {}
      return;
    }
    try {
      stopSpeech();
      recognition.start();
    } catch (e) {}
  });

  chatForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var val = textInput.value.trim();
    if (!val || state.isBusy || state.finished) return;
    textInput.value = "";
    sendTurn(val, false);
  });

  voiceToggleBtn.addEventListener("click", function () {
    state.voiceOn = !state.voiceOn;
    voiceToggleBtn.setAttribute("aria-pressed", state.voiceOn ? "true" : "false");
    voiceToggleBtn.textContent = state.voiceOn ? "🔊" : "🔇";
    if (!state.voiceOn) {
      stopSpeech();
    }
  });

  if (speedToggleBtn) {
    speedToggleBtn.addEventListener("click", function () {
      state.slowSpeed = !state.slowSpeed;
      speedToggleBtn.setAttribute("aria-pressed", state.slowSpeed ? "true" : "false");
      speedToggleBtn.textContent = state.slowSpeed ? "🐢 0.8×" : "1×";
    });
  }

  hintToggleBtn.addEventListener("click", function () {
    state.hintsOn = !state.hintsOn;
    hintToggleBtn.setAttribute("aria-pressed", state.hintsOn ? "true" : "false");
    renderHints();
  });

  restartBtn.addEventListener("click", startConversation);

  startConversation();
})();
