/* Are you…? – AEF Starter Unit 1A Communicative (AI Assistant + Speak & Type) */
(function () {
  "use strict";

  var GAME_ID = "starter-1a-are-you";

  var NAMES = [
    "Katy Perry",
    "Ed Sheeran",
    "Beyoncé",
    "Cameron Diaz",
    "Denzel Washington",
    "Tom Hanks",
    "Shakira",
    "Jennifer Lopez",
    "Selena Gomez",
    "Emilia Clarke"
  ];

  var POSE = {
    waiting: "https://cdn.imgurl.ir/uploads/a41577_waiting.png",
    thinking: "https://cdn.imgurl.ir/uploads/l567467_thinking.png",
    asking: "https://cdn.imgurl.ir/uploads/y384181_asking.png",
    picking: "https://cdn.imgurl.ir/uploads/m599486_picking.png",
    success: "https://cdn.imgurl.ir/uploads/q30412_success.png"
  };

  var app = document.getElementById("game-app");
  if (!app) return;

  var SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  var recognition = null;
  var ttsAudioCache = {};
  var activeAudio = null;
  var speakRequestSeq = 0;

  var mode = "start"; // start | part1 | part1-win | part2-pick | part2 | part2-win
  var secret = "";
  var usedSecrets = [];
  var guesses = 0;
  var askedNames = [];
  var part1Done = false;
  var part2Done = false;

  var part2SubMode = "classic"; // classic | freestyle
  var playerRole = "";
  var remainingCandidates = [];
  var part2History = [];
  var lastQuestion = "";
  var lastQuestionKind = "ATTRIBUTE";
  var lastGuessedName = "";
  var waitingForAnswer = false;
  var isBusy = false;
  var isListening = false;
  var voiceOn = true;
  var slowSpeed = false;
  var lastSpokenText = "";

  function norm(s) {
    return String(s || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim()
      .toLowerCase()
      .replace(/[’`]/g, "'")
      .replace(/[^a-z0-9'\s-]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function escapeHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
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

  function sfxOk() {
    if (window.LASfx && window.LASfx.correct) {
      try { window.LASfx.correct(); } catch (e) {}
    }
  }

  function sfxBad() {
    if (window.LASfx && window.LASfx.wrong) {
      try { window.LASfx.wrong(); } catch (e) {}
    }
  }

  /* ---------- Voice & Gemini TTS ---------- */

  function stopSpeech() {
    speakRequestSeq += 1;
    var charImg = document.getElementById("ay-char");
    if (charImg) charImg.classList.remove("is-speaking");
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

    var patterns = [
      /Microsoft.*Natural/i,
      /Google US English/i,
      /Samantha/i,
      /Ava|Allison|Jenny|Aria|Guy/i,
      /Google UK English/i,
      /Daniel|Serena/i,
      /en-US/i
    ];
    for (var i = 0; i < patterns.length; i++) {
      for (var j = 0; j < enVoices.length; j++) {
        if (patterns[i].test(enVoices[j].name + " " + enVoices[j].lang)) {
          return enVoices[j];
        }
      }
    }
    return enVoices[0];
  }

  if ("speechSynthesis" in window) {
    try { window.speechSynthesis.getVoices(); } catch (e) {}
  }

  function speakBrowserFallback(text, seq) {
    if (seq !== speakRequestSeq || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(String(text || ""));
      var best = pickBestEnglishVoice();
      if (best) u.voice = best;
      u.lang = (best && best.lang) || "en-US";
      u.rate = slowSpeed ? 0.78 : 0.94;
      u.pitch = 1.02;
      u.onstart = function () {
        var img = document.getElementById("ay-char");
        if (img && seq === speakRequestSeq) img.classList.add("is-speaking");
      };
      u.onend = function () {
        var img = document.getElementById("ay-char");
        if (img) img.classList.remove("is-speaking");
      };
      u.onerror = function () {
        var img = document.getElementById("ay-char");
        if (img) img.classList.remove("is-speaking");
      };
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  function playWavDataUrl(dataUrl, seq, fallbackText) {
    if (seq !== speakRequestSeq) return;
    try {
      var audio = new Audio(dataUrl);
      activeAudio = audio;
      audio.onplay = function () {
        var img = document.getElementById("ay-char");
        if (img && seq === speakRequestSeq) img.classList.add("is-speaking");
      };
      audio.onended = function () {
        if (activeAudio === audio) activeAudio = null;
        var img = document.getElementById("ay-char");
        if (img) img.classList.remove("is-speaking");
      };
      audio.onerror = function () {
        if (activeAudio === audio) activeAudio = null;
        var img = document.getElementById("ay-char");
        if (img) img.classList.remove("is-speaking");
        speakBrowserFallback(fallbackText, seq);
      };
      var p = audio.play();
      if (p && typeof p.catch === "function") {
        p.catch(function (err) {
          if (activeAudio === audio) activeAudio = null;
          var img = document.getElementById("ay-char");
          if (img) img.classList.remove("is-speaking");
          if (err && err.name === "NotAllowedError") {
            return;
          }
          speakBrowserFallback(fallbackText, seq);
        });
      }
    } catch (e) {
      speakBrowserFallback(fallbackText, seq);
    }
  }

  async function speakText(text, forceSpeak) {
    var clean = String(text || "").replace(/\s+/g, " ").trim();
    if (!clean) return;
    lastSpokenText = clean;
    if (!voiceOn && !forceSpeak) return;

    stopSpeech();
    var mySeq = speakRequestSeq;
    var speedMode = slowSpeed ? "slow" : "normal";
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

  /* ---------- Shared Header / Controls Helpers ---------- */

  function headerControlsHtml() {
    return (
      '<div class="ay-top-actions">' +
        '<button type="button" class="ay-icon-btn" id="ay-voice-btn" aria-pressed="' + (voiceOn ? "true" : "false") + '" title="Toggle AI voice">' + (voiceOn ? "🔊" : "🔇") + "</button>" +
        '<button type="button" class="ay-icon-btn ay-speed-btn" id="ay-speed-btn" aria-pressed="' + (slowSpeed ? "true" : "false") + '" title="Toggle voice speed">' + (slowSpeed ? "🐢 0.8×" : "1×") + "</button>" +
      "</div>"
    );
  }

  function wireHeaderControls() {
    var vBtn = document.getElementById("ay-voice-btn");
    var sBtn = document.getElementById("ay-speed-btn");
    if (vBtn) {
      vBtn.onclick = function () {
        voiceOn = !voiceOn;
        vBtn.setAttribute("aria-pressed", voiceOn ? "true" : "false");
        vBtn.textContent = voiceOn ? "🔊" : "🔇";
        if (!voiceOn) stopSpeech();
      };
    }
    if (sBtn) {
      sBtn.onclick = function () {
        slowSpeed = !slowSpeed;
        sBtn.setAttribute("aria-pressed", slowSpeed ? "true" : "false");
        sBtn.textContent = slowSpeed ? "🐢 0.8×" : "1×";
      };
    }
  }

  function showBanner(type, msg) {
    var el = document.getElementById("ay-banner");
    if (!el) return;
    if (!msg) {
      el.hidden = true;
      el.textContent = "";
      el.className = "ay-banner";
      return;
    }
    el.hidden = false;
    el.className = "ay-banner " + (type === "err" ? "is-err" : "is-warn");
    el.textContent = msg;
  }

  function showTip(msg) {
    var el = document.getElementById("ay-tip");
    if (!el) return;
    if (!msg) {
      el.hidden = true;
      el.textContent = "";
      return;
    }
    el.hidden = false;
    el.textContent = msg;
  }

  function setPose(src, alt) {
    var img = document.getElementById("ay-char");
    if (img) {
      img.src = src;
      img.alt = alt || "";
    }
  }

  function setBubble(html, speakStr) {
    var el = document.getElementById("ay-bubble");
    if (el) el.innerHTML = html;
    if (speakStr) speakText(speakStr, false);
  }

  function syncFormDisabled(disabled) {
    var input = document.getElementById("ay-input");
    var send = document.querySelector(".ay-send");
    var mic = document.getElementById("ay-mic-btn");
    var micLabel = document.getElementById("ay-mic-label");
    var clueBtn = document.getElementById("ay-clue-btn");
    if (input) input.disabled = disabled;
    if (send) send.disabled = disabled;
    if (clueBtn) clueBtn.disabled = disabled;
    if (mic) {
      mic.disabled = disabled || !SpeechRecognition;
      mic.classList.toggle("is-listening", isListening);
    }
    if (micLabel) {
      micLabel.textContent = !SpeechRecognition ? "Mic N/A" : isListening ? "Listening…" : "Speak";
    }
    document.querySelectorAll(".ay-ans").forEach(function (b) {
      b.disabled = disabled;
    });
  }

  function setupMicHandler(onTranscript) {
    var micBtn = document.getElementById("ay-mic-btn");
    if (!micBtn) return;
    if (!SpeechRecognition) {
      micBtn.disabled = true;
      var lbl = document.getElementById("ay-mic-label");
      if (lbl) lbl.textContent = "Mic N/A";
      return;
    }
    micBtn.onclick = function () {
      if (isBusy) return;
      if (isListening && recognition) {
        try { recognition.stop(); } catch (e) {}
        return;
      }
      try {
        stopSpeech();
        if (recognition) {
          try { recognition.abort(); } catch (e) {}
        }
        recognition = new SpeechRecognition();
        recognition.lang = "en-US";
        recognition.interimResults = false;
        recognition.maxAlternatives = 3;
        recognition.continuous = false;

        recognition.onstart = function () {
          isListening = true;
          showBanner(null, "");
          syncFormDisabled(false);
        };
        recognition.onresult = function (event) {
          var transcript = "";
          if (event && event.results && event.results[0] && event.results[0][0]) {
            transcript = String(event.results[0][0].transcript || "").trim();
          }
          isListening = false;
          syncFormDisabled(isBusy);
          if (transcript) {
            onTranscript(transcript);
          } else {
            showBanner("warn", "I didn't hear clear English words. Try again or type below.");
          }
        };
        recognition.onerror = function (e) {
          isListening = false;
          syncFormDisabled(isBusy);
          if (e && e.error === "not-allowed") {
            showBanner("err", "Microphone blocked. Allow mic permission or type below.");
          } else if (e && e.error === "no-speech") {
            showBanner("warn", "No voice detected. Tap Speak and talk right away, or type below.");
          } else {
            showBanner("warn", "Could not recognize voice. Try speaking again or type below.");
          }
        };
        recognition.onend = function () {
          if (isListening) {
            isListening = false;
            syncFormDisabled(isBusy);
          }
        };
        recognition.start();
      } catch (e) {}
    };
  }

  function wireReplayButton() {
    var rBtn = document.getElementById("ay-replay-btn");
    if (rBtn) {
      rBtn.onclick = function () {
        if (lastSpokenText) speakText(lastSpokenText, true);
      };
    }
  }

  function pickSecret() {
    var pool = NAMES.filter(function (n) { return usedSecrets.indexOf(n) === -1; });
    if (pool.length < 3) {
      usedSecrets = [];
      pool = NAMES.slice();
    }
    secret = pool[Math.floor(Math.random() * pool.length)];
    usedSecrets.push(secret);
    guesses = 0;
    askedNames = [];
  }

  function calcStars() {
    if (part1Done && part2Done) return 3;
    if (part1Done || part2Done) return 2;
    return guesses > 0 ? 1 : 0;
  }

  function saveStars() {
    var stars = calcStars();
    if (window.LAStars) {
      LAStars.recordPlay(GAME_ID);
      LAStars.save(GAME_ID, stars);
    }
    return stars;
  }

  /* ---------- SCREENS ---------- */

  function showStart() {
    mode = "start";
    stopSpeech();
    isBusy = false;
    isListening = false;
    app.innerHTML =
      '<header class="ay-topbar">' +
        '<a class="ay-back" href="../" aria-label="Back">←</a>' +
        '<span class="ay-title">Are you…?</span>' +
        headerControlsHtml() +
        '<span class="ay-badge">1A</span>' +
      "</header>" +
      '<section class="ay-start">' +
        '<div class="ay-hero-char">' +
          '<img src="' + POSE.waiting + '" alt="Character" class="ay-char-img">' +
        "</div>" +
        "<h1>Are you…?</h1>" +
        '<p class="ay-desc">Speak or type with Sam (AI) to practice <strong>Are you…?</strong><br>and <strong>Yes, I am.</strong> / <strong>No, I\'m not.</strong></p>' +
        '<div class="ay-parts">' +
          '<div class="ay-part-card">' +
            '<span class="ay-part-num">1</span>' +
            "<div><strong>Guess who</strong><p>Sam hides as a celebrity & gives A0 clues!</p></div>" +
          "</div>" +
          '<div class="ay-part-card">' +
            '<span class="ay-part-num">2</span>' +
            "<div><strong>Your turn (Smart AI Guess)</strong><p>Pick a card or think of ANY celebrity — Sam deduces!</p></div>" +
          "</div>" +
        "</div>" +
        '<button type="button" class="ay-btn" id="ay-go">Start Part 1</button>' +
      "</section>";
    wireHeaderControls();
    document.getElementById("ay-go").onclick = startPart1;
  }

  /* ---------- PART 1: PLAYER GUESSES ---------- */

  function startPart1() {
    mode = "part1";
    stopSpeech();
    if (window.LAFinish) LAFinish.startTimer();
    pickSecret();
    isBusy = false;
    isListening = false;

    app.innerHTML =
      '<header class="ay-topbar">' +
        '<a class="ay-back" href="#" id="ay-back" aria-label="Back">←</a>' +
        '<span class="ay-title">Part 1 · Guess who</span>' +
        headerControlsHtml() +
        '<span class="ay-badge">Ask Sam</span>' +
      "</header>" +
      '<div class="ay-stage">' +
        '<div class="ay-orbit" id="ay-orbit" aria-label="Celebrity names">' +
          '<div class="ay-char-wrap">' +
            '<img id="ay-char" class="ay-char-img" src="' + POSE.waiting + '" alt="Waiting">' +
          "</div>" +
          NAMES.map(function (n, i) {
            return '<button type="button" class="ay-name ay-orbit-name" data-name="' + escapeHtml(n) + '" style="--i:' + i + ";--n:" + NAMES.length + '">' + escapeHtml(n) + "</button>";
          }).join("") +
        "</div>" +
        '<div class="ay-bubble-row">' +
          '<div id="ay-bubble" class="ay-bubble">Hmm… Who am I?<br>Ask: <em>Are you …?</em></div>' +
          '<button type="button" class="ay-replay-btn" id="ay-replay-btn" title="Listen again" aria-label="Listen again">🔊</button>' +
        "</div>" +
        '<div id="ay-tip" class="ay-tip" hidden></div>' +
      "</div>" +
      '<div class="ay-util-row">' +
        '<button type="button" class="ay-clue-btn" id="ay-clue-btn">💡 Ask Sam for an A0 clue</button>' +
      "</div>" +
      '<div id="ay-banner" class="ay-banner" hidden></div>' +
      '<form class="ay-form" id="ay-form" autocomplete="off">' +
        '<button type="button" class="ay-mic-btn" id="ay-mic-btn"><span aria-hidden="true">🎙️</span><span id="ay-mic-label">Speak</span></button>' +
        '<input type="text" class="ay-input" id="ay-input" placeholder="Are you Ed Sheeran?" maxlength="140" spellcheck="false">' +
        '<button type="submit" class="ay-btn ay-send">Ask</button>' +
      "</form>";

    wireHeaderControls();
    wireReplayButton();
    lastSpokenText = "Who am I? Ask me: Are you...";

    document.getElementById("ay-back").onclick = function (e) {
      e.preventDefault();
      stopSpeech();
      showStart();
    };

    document.querySelectorAll(".ay-orbit-name").forEach(function (chip) {
      chip.onclick = function () {
        if (isBusy) return;
        var input = document.getElementById("ay-input");
        if (input) {
          input.value = "Are you " + chip.dataset.name + "?";
          input.focus();
        }
      };
    });

    document.getElementById("ay-clue-btn").onclick = function () {
      submitPart1("", true);
    };

    document.getElementById("ay-form").onsubmit = function (e) {
      e.preventDefault();
      var input = document.getElementById("ay-input");
      if (!input) return;
      var val = input.value.trim();
      if (!val) return;
      input.value = "";
      submitPart1(val, false);
    };

    setupMicHandler(function (spoken) {
      submitPart1(spoken, false);
    });

    setTimeout(function () {
      var input = document.getElementById("ay-input");
      if (input) input.focus();
    }, 150);
  }

  async function submitPart1(rawText, requestClue) {
    if (isBusy) return;
    isBusy = true;
    showBanner(null, "");
    syncFormDisabled(true);
    setPose(POSE.thinking, "Thinking");

    try {
      var resp = await fetch(getEndpointUrl("/api/unit1a/are-you/part1"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          secret: secret,
          userText: rawText,
          guessesCount: guesses,
          askedNames: askedNames,
          requestClue: Boolean(requestClue)
        })
      });
      if (resp.status === 429) {
        await new Promise(function (r) { setTimeout(r, 1500); });
        resp = await fetch(getEndpointUrl("/api/unit1a/are-you/part1"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            secret: secret,
            userText: rawText,
            guessesCount: guesses,
            askedNames: askedNames,
            requestClue: Boolean(requestClue)
          })
        });
      }
      var data = await resp.json().catch(function () { return {}; });
      if (!resp.ok || !data || !data.ok || !data.result) {
        throw new Error((data && data.error) || "Could not reach AI partner right now.");
      }

      var r = data.result;
      if (r.isGuess) {
        guesses += 1;
        if (r.guessedName && askedNames.indexOf(r.guessedName) === -1) {
          askedNames.push(r.guessedName);
          document.querySelectorAll(".ay-orbit-name").forEach(function (btn) {
            if (!r.isCorrect && norm(btn.dataset.name) === norm(r.guessedName)) {
              btn.classList.add("is-ruled-out");
            }
          });
        }
      }

      if (r.isCorrect) {
        part1Done = true;
        sfxOk();
        setPose(POSE.success, "Yes!");
        showTip(r.grammarTip ? "💡 " + r.grammarTip : "");
        setBubble("Yes, I am!<br>I'm <strong>" + escapeHtml(secret) + "</strong> 🎉", r.aiReply);
        mode = "part1-win";
        setTimeout(showPart1Win, 1600);
        return;
      }

      if (r.isGuess) sfxBad();
      setPose(POSE.waiting, "Waiting");

      var tipParts = [];
      if (r.grammarTip) tipParts.push("✏️ " + r.grammarTip);
      if (r.clueText) tipParts.push("💡 Clue: " + r.clueText);
      showTip(tipParts.join("  ·  "));

      var spoken = r.clueText && !requestClue
        ? r.aiReply + " " + r.clueText
        : r.aiReply;
      var bubbleHtml = escapeHtml(r.aiReply) +
        (r.clueText && !requestClue ? '<br><span class="ay-soft">' + escapeHtml(r.clueText) + "</span>" : "");
      setBubble(bubbleHtml, spoken);
    } catch (err) {
      setPose(POSE.waiting, "Waiting");
      var input = document.getElementById("ay-input");
      if (input && !requestClue && !input.value.trim()) input.value = rawText;
      showBanner("err", err && err.message ? err.message : "Connection failed. Please try again.");
    } finally {
      if (mode === "part1") {
        isBusy = false;
        syncFormDisabled(false);
        var input = document.getElementById("ay-input");
        if (input) input.focus();
      }
    }
  }

  function showPart1Win() {
    mode = "part1-win";
    isBusy = false;
    app.innerHTML =
      '<header class="ay-topbar">' +
        '<a class="ay-back" href="../" aria-label="Back">←</a>' +
        '<span class="ay-title">Part 1 complete</span>' +
        headerControlsHtml() +
        '<span class="ay-badge">✓</span>' +
      "</header>" +
      '<section class="ay-win">' +
        '<img class="ay-char-img ay-char-lg" src="' + POSE.success + '" alt="Success">' +
        "<h1>You found Sam!</h1>" +
        "<p>Sam was <strong>" + escapeHtml(secret) + "</strong>.</p>" +
        '<p class="ay-soft">You asked ' + guesses + " time" + (guesses === 1 ? "" : "s") + ".</p>" +
        '<button type="button" class="ay-btn" id="ay-to-2">Play Part 2 →</button>' +
        '<button type="button" class="ay-btn secondary" id="ay-again-1">Again? (new person)</button>' +
      "</section>";
    wireHeaderControls();
    document.getElementById("ay-to-2").onclick = startPart2Pick;
    document.getElementById("ay-again-1").onclick = startPart1;
  }

  /* ---------- PART 2: SMART AI DEDUCTION ---------- */

  function startPart2Pick() {
    mode = "part2-pick";
    stopSpeech();
    isBusy = false;
    playerRole = "";

    app.innerHTML =
      '<header class="ay-topbar">' +
        '<a class="ay-back" href="#" id="ay-back" aria-label="Back">←</a>' +
        '<span class="ay-title">Part 2 · You choose</span>' +
        headerControlsHtml() +
        '<span class="ay-badge">Secret</span>' +
      "</header>" +
      '<div class="ay-stage" style="flex:0 0 auto;margin-bottom:8px;">' +
        '<div class="ay-char-wrap" style="width:140px;height:165px;">' +
          '<img id="ay-char" class="ay-char-img" src="' + POSE.picking + '" alt="Pick a role">' +
        "</div>" +
        '<div id="ay-bubble" class="ay-bubble">Pick a celebrity below, or think of <strong>ANY famous person</strong>!</div>' +
      "</div>" +
      '<button type="button" class="ay-freestyle-cta" id="ay-freestyle-btn">✨ Think of ANY Celebrity (AI Mind Reader)</button>' +
      '<div class="ay-pick-grid" id="ay-pick">' +
        NAMES.map(function (n) {
          return '<button type="button" class="ay-pick" data-name="' + escapeHtml(n) + '">' + escapeHtml(n) + "</button>";
        }).join("") +
      "</div>";

    wireHeaderControls();
    document.getElementById("ay-back").onclick = function (e) {
      e.preventDefault();
      showStart();
    };
    document.getElementById("ay-freestyle-btn").onclick = function () {
      beginPart2("freestyle", "");
    };
    document.querySelectorAll(".ay-pick").forEach(function (btn) {
      btn.onclick = function () {
        beginPart2("classic", btn.dataset.name);
      };
    });
  }

  function beginPart2(subMode, chosenName) {
    mode = "part2";
    part2SubMode = subMode;
    playerRole = chosenName || "";
    remainingCandidates = NAMES.slice();
    part2History = [];
    lastQuestion = "";
    lastQuestionKind = "ATTRIBUTE";
    lastGuessedName = "";
    waitingForAnswer = false;
    isBusy = false;
    isListening = false;

    app.innerHTML =
      '<header class="ay-topbar">' +
        '<a class="ay-back" href="#" id="ay-back" aria-label="Back">←</a>' +
        '<span class="ay-title">Part 2 · Answer Sam</span>' +
        headerControlsHtml() +
        '<span class="ay-badge">' + (subMode === "freestyle" ? "Any Star" : "Secret") + "</span>" +
      "</header>" +
      '<div class="ay-stage">' +
        '<div class="ay-char-wrap">' +
          '<img id="ay-char" class="ay-char-img" src="' + POSE.thinking + '" alt="Thinking">' +
        "</div>" +
        '<div class="ay-bubble-row">' +
          '<div id="ay-bubble" class="ay-bubble">Thinking of a question…</div>' +
          '<button type="button" class="ay-replay-btn" id="ay-replay-btn" title="Listen again" aria-label="Listen again">🔊</button>' +
        "</div>" +
        '<div id="ay-tip" class="ay-tip" hidden></div>' +
      "</div>" +
      '<div id="ay-banner" class="ay-banner" hidden></div>' +
      '<div class="ay-answer-bank">' +
        '<button type="button" class="ay-chip ay-ans" data-ans="No, I\'m not.">No, I\'m not.</button>' +
        '<button type="button" class="ay-chip ay-ans" data-ans="Yes, I am.">Yes, I am.</button>' +
      "</div>" +
      '<form class="ay-form" id="ay-form" autocomplete="off">' +
        '<button type="button" class="ay-mic-btn" id="ay-mic-btn"><span aria-hidden="true">🎙️</span><span id="ay-mic-label">Speak</span></button>' +
        '<input type="text" class="ay-input" id="ay-input" placeholder="Yes, I am. / No, I\'m not." maxlength="80" spellcheck="false" disabled>' +
        '<button type="submit" class="ay-btn ay-send" disabled>Say</button>' +
      "</form>" +
      '<p class="ay-hint">' + (subMode === "freestyle" ? "Think of any famous person in your head!" : "You are <strong>" + escapeHtml(playerRole) + "</strong> (secret!)") + "</p>";

    wireHeaderControls();
    wireReplayButton();

    document.getElementById("ay-back").onclick = function (e) {
      e.preventDefault();
      stopSpeech();
      startPart2Pick();
    };

    document.querySelectorAll(".ay-ans").forEach(function (btn) {
      btn.onclick = function () {
        if (isBusy || !waitingForAnswer) return;
        submitPart2("answer", btn.dataset.ans);
      };
    });

    document.getElementById("ay-form").onsubmit = function (e) {
      e.preventDefault();
      var input = document.getElementById("ay-input");
      if (!input || !waitingForAnswer) return;
      var val = input.value.trim();
      if (!val) return;
      input.value = "";
      submitPart2("answer", val);
    };

    setupMicHandler(function (spoken) {
      if (waitingForAnswer) submitPart2("answer", spoken);
    });

    submitPart2("start", "");
  }

  async function submitPart2(action, rawAnswer) {
    if (isBusy) return;
    isBusy = true;
    waitingForAnswer = false;
    showBanner(null, "");
    syncFormDisabled(true);
    setPose(POSE.thinking, "Thinking");
    if (action === "start") setBubble("Thinking of a question…", "");

    try {
      var payload = {
        mode: part2SubMode,
        action: action,
        userText: rawAnswer,
        remainingCandidates: remainingCandidates,
        lastQuestion: lastQuestion,
        lastQuestionKind: lastQuestionKind,
        lastGuessedName: lastGuessedName,
        history: part2History
      };
      var resp = await fetch(getEndpointUrl("/api/unit1a/are-you/part2"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (resp.status === 429) {
        await new Promise(function (r) { setTimeout(r, 1500); });
        resp = await fetch(getEndpointUrl("/api/unit1a/are-you/part2"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      }
      var data = await resp.json().catch(function () { return {}; });
      if (!resp.ok || !data || !data.ok || !data.result) {
        throw new Error((data && data.error) || "Could not reach AI partner right now.");
      }

      var r = data.result;

      // In classic mode, gently prevent accidental wrong yes/no on a direct name guess
      if (part2SubMode === "classic" && action === "answer" && lastQuestionKind === "NAME_GUESS") {
        var shouldBeYes = norm(lastGuessedName) === norm(playerRole);
        if (shouldBeYes && r.answerType === "NO") {
          sfxBad();
          setPose(POSE.asking, "Asking");
          showTip("Wait — you chose " + playerRole + "! Try: Yes, I am.");
          setBubble(escapeHtml(lastQuestion), "");
          waitingForAnswer = true;
          isBusy = false;
          syncFormDisabled(false);
          return;
        }
        if (!shouldBeYes && r.answerType === "YES") {
          sfxBad();
          setPose(POSE.asking, "Asking");
          showTip("Remember you chose " + playerRole + "! Try: No, I'm not.");
          setBubble(escapeHtml(lastQuestion), "");
          waitingForAnswer = true;
          isBusy = false;
          syncFormDisabled(false);
          return;
        }
      }

      if (action === "answer" && r.answerType !== "UNCLEAR") {
        part2History.push({ q: lastQuestion, a: rawAnswer });
      }

      if (r.done) {
        part2Done = true;
        if (part2SubMode === "freestyle" && r.wonName) playerRole = r.wonName;
        sfxOk();
        setPose(POSE.success, "Found you!");
        showTip(r.coachingTip ? "✏️ " + r.coachingTip : "");
        setBubble(
          "Yes! You are <strong>" + escapeHtml(r.wonName || playerRole) + "</strong>! 🎉",
          "Yes! You are " + (r.wonName || playerRole) + "!"
        );
        mode = "part2-win";
        setTimeout(showPart2Win, 1600);
        return;
      }

      if (Array.isArray(r.remainingCandidates) && r.remainingCandidates.length > 0) {
        remainingCandidates = r.remainingCandidates;
      }

      lastQuestion = r.nextQuestion || "Are you a singer?";
      lastQuestionKind = r.questionKind || "ATTRIBUTE";
      lastGuessedName = r.guessedName || "";

      showTip(r.coachingTip ? "✏️ " + r.coachingTip : "");
      setPose(POSE.asking, "Asking");

      var spokenOut = (r.aiReaction ? r.aiReaction + " " : "") + lastQuestion;
      var htmlOut = (r.aiReaction ? '<span class="ay-soft">' + escapeHtml(r.aiReaction) + "</span><br>" : "") +
        "<strong>" + escapeHtml(lastQuestion) + "</strong>";
      setBubble(htmlOut, spokenOut);
      waitingForAnswer = true;
    } catch (err) {
      setPose(POSE.asking, "Asking");
      var input = document.getElementById("ay-input");
      if (input && action === "answer" && !input.value.trim()) input.value = rawAnswer;
      showBanner("err", err && err.message ? err.message : "Connection failed. Please try again.");
      waitingForAnswer = true;
    } finally {
      if (mode === "part2") {
        isBusy = false;
        syncFormDisabled(false);
        var input = document.getElementById("ay-input");
        if (input) input.focus();
      }
    }
  }

  function showPart2Win() {
    mode = "part2-win";
    isBusy = false;
    var stars = saveStars();
    if (window.LAFinish) {
      var timeMs = LAFinish.stopTimer();
      var accuracy = stars === 3 ? 100 : stars === 2 ? 80 : stars === 1 ? 50 : 20;
      LAFinish.show({
        gameId: GAME_ID,
        score: accuracy,
        total: 100,
        stars: stars,
        timeMs: timeMs,
        onAgain: function () {
          part1Done = false;
          part2Done = false;
          startPart1();
        },
        onModes: function () { showStart(); },
        backHref: "../",
        save: false
      });
      return;
    }
    app.innerHTML =
      '<header class="ay-topbar">' +
        '<a class="ay-back" href="../" aria-label="Back">←</a>' +
        '<span class="ay-title">Part 2 complete</span>' +
        headerControlsHtml() +
        '<span class="ay-badge">✓</span>' +
      "</header>" +
      '<section class="ay-win">' +
        '<img class="ay-char-img ay-char-lg" src="' + POSE.success + '" alt="Success">' +
        '<div class="ay-stars" aria-hidden="true">' +
          "<span>" + (stars >= 1 ? "⭐" : "☆") + "</span>" +
          "<span>" + (stars >= 2 ? "⭐" : "☆") + "</span>" +
          "<span>" + (stars >= 3 ? "⭐" : "☆") + "</span>" +
        "</div>" +
        "<h1>Sam found you!</h1>" +
        "<p>You were <strong>" + escapeHtml(playerRole) + "</strong>.</p>" +
        '<button type="button" class="ay-btn" id="ay-again">Again?</button>' +
        '<button type="button" class="ay-btn secondary" id="ay-home">Back to games</button>' +
      "</section>";
    wireHeaderControls();
    document.getElementById("ay-again").onclick = function () {
      part1Done = false;
      part2Done = false;
      startPart1();
    };
    document.getElementById("ay-home").onclick = function () {
      window.location.href = "../";
    };
  }

  showStart();
})();
