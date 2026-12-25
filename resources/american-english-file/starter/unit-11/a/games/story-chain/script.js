/**
 * Story Chain (AI) · AEF Starter Unit 11A
 * Connect 3 regular past verbs into a short adult story (voice or typing).
 * Strictly CEFR A1 AI feedback + natural spoken replies via /api/unit11a/tts.
 */
(function () {
  "use strict";

  var GAME_ID = "starter-11a-story-chain";
  var GAME_NAME = "Story Chain (AI)";
  var MUTE_KEY = "laFinishMuted";
  var AUTO_SPEAK_KEY = "scAutoSpeak";
  var THEME_KEY = "mrsheyhaki-theme";
  var SESSION_ROUNDS = 3;

  var host = location.hostname.toLowerCase();
  var savedApi = "";
  try { savedApi = (localStorage.getItem("laAdminApiBase") || "").replace(/\/+$/, ""); } catch (e) {}
  var API = /^(www\.)?mrsheyhaki\.ir$|\.github\.io$/.test(host) ? (savedApi || "https://mrsheyhaki-multiplayer.onrender.com") : "";

  var ALL_VERBS = [
    ["answer", "answered"], ["arrive", "arrived"], ["ask", "asked"], ["book", "booked"],
    ["call", "called"], ["carry", "carried"], ["change", "changed"], ["check in", "checked in"],
    ["clean", "cleaned"], ["close", "closed"], ["cook", "cooked"], ["cry", "cried"],
    ["decide", "decided"], ["finish", "finished"], ["hate", "hated"], ["help", "helped"],
    ["invite", "invited"], ["learn", "learned"], ["like", "liked"], ["listen", "listened"],
    ["live", "lived"], ["look", "looked"], ["love", "loved"], ["miss", "missed"],
    ["move", "moved"], ["need", "needed"], ["offer", "offered"], ["open", "opened"],
    ["pack", "packed"], ["paint", "painted"], ["park", "parked"], ["pass", "passed"],
    ["play", "played"], ["rain", "rained"], ["relax", "relaxed"], ["rent", "rented"],
    ["snow", "snowed"], ["start", "started"], ["stay", "stayed"], ["stop", "stopped"],
    ["study", "studied"], ["talk", "talked"], ["travel", "traveled"], ["turn", "turned"],
    ["use", "used"], ["wait", "waited"], ["walk", "walked"], ["want", "wanted"],
    ["wash", "washed"], ["watch", "watched"], ["work", "worked"]
  ];

  var CURATED = [
    { theme: "Travel", verbs: [["pack", "packed"], ["arrive", "arrived"], ["relax", "relaxed"]] },
    { theme: "Workday", verbs: [["start", "started"], ["answer", "answered"], ["finish", "finished"]] },
    { theme: "Home Evening", verbs: [["stay", "stayed"], ["cook", "cooked"], ["watch", "watched"]] },
    { theme: "Moving Day", verbs: [["decide", "decided"], ["carry", "carried"], ["clean", "cleaned"]] },
    { theme: "In the City", verbs: [["walk", "walked"], ["park", "parked"], ["wait", "waited"]] },
    { theme: "Rainy Afternoon", verbs: [["rain", "rained"], ["listen", "listened"], ["study", "studied"]] },
    { theme: "Hotel Stay", verbs: [["book", "booked"], ["check in", "checked in"], ["love", "loved"]] },
    { theme: "Friends", verbs: [["call", "called"], ["invite", "invited"], ["talk", "talked"]] }
  ];

  var $ = function (id) { return document.getElementById(id); };
  var startScreen = $("startScreen"), gameScreen = $("gameScreen"), endScreen = $("endScreen");
  var voiceAutoBtn = $("voiceAutoBtn"), muteBtn = $("muteBtn"), themeBtn = $("themeBtn"), autoSpeakStart = $("autoSpeakStart");
  var startBtn = $("startBtn"), playAgainBtn = $("playAgainBtn");
  var themeChip = $("themeChip"), progressFill = $("progressFill"), roundText = $("roundText");
  var verbChain = $("verbChain"), showPastCheck = $("showPastCheck");
  var storyInput = $("storyInput"), micBtn = $("micBtn"), micLabel = $("micLabel"), checkBtn = $("checkBtn"), statusLine = $("statusLine");
  var coachCard = $("coachCard"), coachAvatarWrap = $("coachAvatarWrap"), verdictBadge = $("verdictBadge"), coachReply = $("coachReply");
  var listenReplyBtn = $("listenReplyBtn"), correctedBox = $("correctedBox"), correctedText = $("correctedText");
  var sampleBox = $("sampleBox"), sampleText = $("sampleText"), hearSampleBtn = $("hearSampleBtn"), coachTip = $("coachTip");
  var skipBtn = $("skipBtn"), nextBtn = $("nextBtn"), finishEarlyBtn = $("finishEarlyBtn");

  var mode = "curated";
  var curatedQueue = [], currentSet = null, roundIdx = 0;
  var storiesChecked = 0, storiesPassed = 0, mistakes = [], roundChecked = false, checking = false;

  // Voice playback state
  var coachAudio = new Audio(), ttsCache = {}, ttsToken = 0, activeAudioKind = "";

  // Recording state
  var SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  var recognition = null, mediaRecorder = null, mediaStream = null, audioChunks = [], recording = false;

  function syncViewport() {
    var h = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    document.documentElement.style.setProperty("--sc-vvh", Math.round(h) + "px");
  }
  syncViewport();
  window.addEventListener("resize", syncViewport);
  if (window.visualViewport) window.visualViewport.addEventListener("resize", syncViewport);

  function shuffle(a) {
    var arr = a.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  function isMuted() { try { return localStorage.getItem(MUTE_KEY) === "1"; } catch (e) { return false; } }
  function isAutoSpeak() { try { return localStorage.getItem(AUTO_SPEAK_KEY) !== "0"; } catch (e) { return true; } }
  function sfx(n) { if (!isMuted()) try { if (window.LASfx && LASfx[n]) LASfx[n](); } catch (e) {} }

  function paintPrefs() {
    var m = isMuted();
    muteBtn.textContent = m ? "🔇" : "🔊";
    var sp = isAutoSpeak();
    voiceAutoBtn.classList.toggle("is-off", !sp);
    voiceAutoBtn.title = sp ? "Replies spoken aloud: ON" : "Replies spoken aloud: OFF";
    if (autoSpeakStart) autoSpeakStart.checked = sp;
  }
  function applyTheme(dark) {
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
    themeBtn.textContent = dark ? "☀️" : "🌙";
    try { localStorage.setItem(THEME_KEY, dark ? "dark" : "light"); } catch (e) {}
  }

  function show(s) {
    startScreen.hidden = s !== "start";
    gameScreen.hidden = s !== "game";
    endScreen.hidden = s !== "end";
  }

  function stopVoice() {
    ttsToken += 1;
    try { coachAudio.pause(); coachAudio.currentTime = 0; } catch (e) {}
    activeAudioKind = "";
    coachAvatarWrap.classList.remove("is-speaking");
    listenReplyBtn.textContent = "🔊 Listen";
    hearSampleBtn.textContent = "🔊 Hear";
  }

  function speakText(text, kind) {
    var clean = String(text || "").trim();
    if (!clean) return;
    if (activeAudioKind === kind && !coachAudio.paused) {
      stopVoice();
      return;
    }
    stopVoice();
    var myToken = ++ttsToken;
    activeAudioKind = kind;
    var btn = kind === "sample" ? hearSampleBtn : listenReplyBtn;
    btn.textContent = "Loading…";

    if (ttsCache[clean]) {
      if (myToken !== ttsToken) return;
      coachAudio.src = ttsCache[clean];
      coachAvatarWrap.classList.add("is-speaking");
      btn.textContent = "⏹ Stop";
      coachAudio.play().catch(function () { stopVoice(); });
      return;
    }

    fetch(API + "/api/unit11a/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: clean, voice: "Kore" })
    })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (myToken !== ttsToken) return;
        if (d && d.ok && d.audio) {
          var src = "data:" + (d.mime || "audio/wav") + ";base64," + d.audio;
          ttsCache[clean] = src;
          coachAudio.src = src;
          coachAvatarWrap.classList.add("is-speaking");
          btn.textContent = "⏹ Stop";
          coachAudio.play().catch(function () { stopVoice(); });
        } else {
          stopVoice();
        }
      })
      .catch(function () {
        if (myToken === ttsToken) stopVoice();
      });
  }
  coachAudio.addEventListener("ended", stopVoice);

  function setStatus(msg, isError) {
    statusLine.textContent = msg || "";
    statusLine.classList.toggle("is-error", Boolean(isError));
  }

  function pickNextSet() {
    if (mode === "random") {
      return { theme: "Random Mix", verbs: shuffle(ALL_VERBS).slice(0, 3) };
    }
    if (!curatedQueue.length) curatedQueue = shuffle(CURATED);
    return curatedQueue.shift();
  }

  function renderVerbCards() {
    if (!currentSet) return;
    var text = " " + String(storyInput.value || "").toLowerCase().replace(/[^a-z\s]/g, " ").replace(/\s+/g, " ") + " ";
    var showPast = showPastCheck.checked;
    verbChain.innerHTML = "";
    currentSet.verbs.forEach(function (pair, i) {
      var used = text.indexOf(" " + pair[1] + " ") !== -1;
      var card = document.createElement("div");
      card.className = "verb-card" + (used ? " is-used" : "");
      var step = document.createElement("span");
      step.className = "verb-step";
      step.textContent = used ? "✓ Used" : "Step " + (i + 1);
      var base = document.createElement("strong");
      base.textContent = pair[0];
      var hint = document.createElement("span");
      hint.className = "verb-past-hint";
      hint.textContent = used ? pair[1] : (showPast ? "→ " + pair[1] : "");
      card.appendChild(step);
      card.appendChild(base);
      card.appendChild(hint);
      verbChain.appendChild(card);
    });
  }

  function renderRound() {
    stopVoice();
    stopRecording();
    currentSet = pickNextSet();
    roundChecked = false;
    themeChip.textContent = currentSet.theme;
    roundText.textContent = "Chain " + (roundIdx + 1) + " / " + SESSION_ROUNDS;
    progressFill.style.width = ((roundIdx / SESSION_ROUNDS) * 100) + "%";
    storyInput.value = "";
    coachCard.hidden = true;
    nextBtn.hidden = true;
    finishEarlyBtn.hidden = storiesChecked === 0 || roundIdx + 1 >= SESSION_ROUNDS;
    setStatus("");
    renderVerbCards();
  }

  function stopRecording() {
    recording = false;
    micBtn.classList.remove("is-rec");
    micLabel.textContent = "Speak";
    try { if (recognition) recognition.stop(); } catch (e) {}
    try { if (mediaRecorder && mediaRecorder.state === "recording") mediaRecorder.stop(); } catch (e) {}
    if (mediaStream) {
      mediaStream.getTracks().forEach(function (t) { try { t.stop(); } catch (e) {} });
      mediaStream = null;
    }
  }

  function toggleMic() {
    if (recording) {
      stopRecording();
      setStatus("Recording stopped. Check your text or edit it.");
      return;
    }
    stopVoice();
    if (SpeechRec) {
      try {
        recognition = new SpeechRec();
        recognition.lang = "en-US";
        recognition.interimResults = true;
        recognition.continuous = true;
        var baseText = storyInput.value.trim();
        recognition.onstart = function () {
          recording = true;
          micBtn.classList.add("is-rec");
          micLabel.textContent = "Stop";
          setStatus("Listening… say your short 3-sentence story.");
        };
        recognition.onresult = function (e) {
          var live = "";
          for (var i = 0; i < e.results.length; i++) {
            live += e.results[i][0].transcript;
          }
          storyInput.value = (baseText ? baseText + " " : "") + live.trim();
          renderVerbCards();
        };
        recognition.onerror = function () {
          stopRecording();
          setStatus("Microphone unavailable. You can type your story instead.", true);
        };
        recognition.onend = function () {
          recording = false;
          micBtn.classList.remove("is-rec");
          micLabel.textContent = "Speak";
        };
        recognition.start();
        return;
      } catch (e) {}
    }

    // Fallback: MediaRecorder → /api/unit11a/transcribe
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
      setStatus("Voice recording is not supported on this browser. Please type your story.", true);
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
          if (mediaStream) { mediaStream.getTracks().forEach(function (t) { t.stop(); }); mediaStream = null; }
          if (!audioChunks.length) return;
          var blob = new Blob(audioChunks, { type: mime });
          setStatus("Turning your voice into text…");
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
                if (d && d.ok && d.transcript) {
                  storyInput.value = (storyInput.value.trim() ? storyInput.value.trim() + " " : "") + d.transcript;
                  renderVerbCards();
                  setStatus("Got it! Tap Check story when ready.");
                } else {
                  setStatus((d && d.error) || "Could not understand audio.", true);
                }
              })
              .catch(function () { setStatus("Could not reach speech service.", true); });
          };
          reader.readAsDataURL(blob);
        };
        mediaRecorder.start();
        recording = true;
        micBtn.classList.add("is-rec");
        micLabel.textContent = "Stop";
        setStatus("Recording… tap Stop when you finish.");
      })
      .catch(function () {
        setStatus("Please allow microphone access or type your story.", true);
      });
  }

  function submitStory() {
    if (checking) return;
    stopRecording();
    stopVoice();
    var text = storyInput.value.trim();
    if (!text || text.length < 6) {
      setStatus("Speak or write at least one short sentence first.", true);
      return;
    }

    checking = true;
    checkBtn.disabled = true;
    checkBtn.textContent = "Checking…";
    setStatus("Sarah is reading your story…");

    var payload = {
      verbs: currentSet.verbs.map(function (p) { return { base: p[0], past: p[1] }; }),
      story: text
    };

    fetch(API + "/api/unit11a/check-story", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d || !d.ok || !d.result) {
          setStatus((d && d.error) || "Could not check your story right now.", true);
          return;
        }
        var res = d.result;
        if (!roundChecked) {
          storiesChecked += 1;
          if (res.ok) storiesPassed += 1;
          else mistakes.push({ prompt: currentSet.verbs.map(function (p) { return p[0]; }).join(" → "), answer: res.suggestedStory || "", picked: text });
          roundChecked = true;
        }

        verdictBadge.textContent = res.ok ? "Nice story!" : "Almost there";
        verdictBadge.classList.toggle("is-retry", !res.ok);
        coachReply.textContent = res.reply;

        if (res.corrected) {
          correctedText.textContent = res.corrected;
          correctedBox.hidden = false;
        } else {
          correctedBox.hidden = true;
        }

        if (res.suggestedStory) {
          sampleText.textContent = res.suggestedStory;
          sampleBox.hidden = false;
        } else {
          sampleBox.hidden = true;
        }

        if (res.tip) {
          coachTip.textContent = "Tip: " + res.tip;
          coachTip.hidden = false;
        } else {
          coachTip.hidden = true;
        }

        coachCard.hidden = false;
        nextBtn.hidden = false;
        nextBtn.textContent = roundIdx + 1 >= SESSION_ROUNDS ? "Finish & save →" : "Next chain →";
        progressFill.style.width = (((roundIdx + 1) / SESSION_ROUNDS) * 100) + "%";
        setStatus("");
        sfx(res.ok ? "correct" : "wrong");

        // Scroll feedback neatly into view
        coachCard.scrollIntoView({ behavior: "smooth", block: "nearest" });

        if (isAutoSpeak()) {
          speakText(res.reply, "reply");
        }
      })
      .catch(function () {
        setStatus("Could not reach AI teacher. Check your internet connection.", true);
      })
      .finally(function () {
        checking = false;
        checkBtn.disabled = false;
        checkBtn.textContent = "Check story →";
      });
  }

  function finishSession() {
    stopVoice();
    stopRecording();
    var total = Math.max(storiesChecked, 1);
    var accuracy = Math.round((storiesPassed / total) * 100);
    var timeMs = 0;
    try { if (window.LAFinish && LAFinish.stopTimer) timeMs = LAFinish.stopTimer() || 0; } catch (e) {}
    sfx("win");

    $("finalDone").textContent = String(storiesChecked);
    $("finalPassed").textContent = String(storiesPassed);
    $("finalAccuracy").textContent = accuracy + "%";
    $("endTitle").textContent = accuracy >= 80 ? "Wonderful storytelling!" : "Great practice!";
    $("endSummary").textContent = "You completed " + storiesChecked + " regular past verb stories with Sarah.";

    var stars = accuracy >= 90 ? 3 : accuracy >= 65 ? 2 : storiesChecked > 0 ? 1 : 0;
    endScreen.querySelectorAll(".end-stars .star").forEach(function (el) {
      var n = Number(el.getAttribute("data-n") || 0);
      el.classList.toggle("is-filled", n <= stars);
      el.textContent = n <= stars ? "★" : "☆";
    });

    if (window.LAFinish && LAFinish.show) {
      show("none");
      LAFinish.show({
        gameId: GAME_ID, gameName: GAME_NAME, category: "Speaking", unit: "AEF Starter · Unit 11A",
        score: storiesPassed, total: total, accuracy: accuracy, timeMs: timeMs, mistakes: mistakes,
        onAgain: startGame, backHref: "../", sound: !isMuted()
      });
    } else {
      try { if (window.LAStars) { LAStars.recordPlay(GAME_ID); LAStars.saveFromAccuracy(GAME_ID, accuracy); LAStars.apply(endScreen); } } catch (e) {}
      show("end");
    }
  }

  function startGame() {
    sfx("click");
    curatedQueue = shuffle(CURATED);
    roundIdx = 0; storiesChecked = 0; storiesPassed = 0; mistakes = [];
    try { if (window.LAFinish && LAFinish.startTimer) LAFinish.startTimer(); } catch (e) {}
    show("game");
    renderRound();
  }

  document.querySelectorAll(".mode-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      sfx("click");
      mode = btn.dataset.mode || "curated";
      document.querySelectorAll(".mode-btn").forEach(function (b) {
        b.classList.toggle("is-active", b === btn);
        b.setAttribute("aria-checked", b === btn ? "true" : "false");
      });
    });
  });

  if (autoSpeakStart) {
    autoSpeakStart.addEventListener("change", function () {
      try { localStorage.setItem(AUTO_SPEAK_KEY, autoSpeakStart.checked ? "1" : "0"); } catch (e) {}
      paintPrefs();
    });
  }
  voiceAutoBtn.addEventListener("click", function () {
    var next = !isAutoSpeak();
    try { localStorage.setItem(AUTO_SPEAK_KEY, next ? "1" : "0"); } catch (e) {}
    if (!next) stopVoice();
    paintPrefs();
  });
  muteBtn.addEventListener("click", function () {
    try { localStorage.setItem(MUTE_KEY, isMuted() ? "0" : "1"); } catch (e) {}
    paintPrefs();
  });
  themeBtn.addEventListener("click", function () {
    applyTheme(document.documentElement.getAttribute("data-theme") !== "dark");
  });

  storyInput.addEventListener("input", renderVerbCards);
  showPastCheck.addEventListener("change", renderVerbCards);
  micBtn.addEventListener("click", toggleMic);
  checkBtn.addEventListener("click", submitStory);
  listenReplyBtn.addEventListener("click", function () { speakText(coachReply.textContent, "reply"); });
  hearSampleBtn.addEventListener("click", function () { speakText(sampleText.textContent, "sample"); });
  skipBtn.addEventListener("click", function () { sfx("click"); renderRound(); });
  nextBtn.addEventListener("click", function () {
    sfx("click");
    if (roundIdx + 1 >= SESSION_ROUNDS) finishSession();
    else { roundIdx += 1; renderRound(); }
  });
  finishEarlyBtn.addEventListener("click", finishSession);
  startBtn.addEventListener("click", startGame);
  playAgainBtn.addEventListener("click", startGame);
  window.addEventListener("pagehide", function () { stopVoice(); stopRecording(); });

  applyTheme(document.documentElement.getAttribute("data-theme") === "dark");
  paintPrefs();
})();
