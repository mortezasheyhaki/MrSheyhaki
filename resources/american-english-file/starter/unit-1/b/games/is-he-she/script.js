/* Where is he/she from? – AEF Starter Unit 1B (AI Assistant + Speak & Type) */
(function () {
  "use strict";

  var GAME_ID = "starter-1b-is-he-she";

  var CELEBS = [
    { id: 1,  name: "Salma Hayek",     country: "Mexico",            gender: "she", photo: "https://cdn.imgurl.ir/uploads/o40057_1.png",  photoFull: "https://cdn.imgurl.ir/uploads/w489627_1.png" },
    { id: 2,  name: "Mark Zuckerberg", country: "the United States", gender: "he",  photo: "https://cdn.imgurl.ir/uploads/d842558_2.png", photoFull: "https://cdn.imgurl.ir/uploads/j657300_2.png" },
    { id: 3,  name: "Ken Watanabe",    country: "Japan",             gender: "he",  photo: "https://cdn.imgurl.ir/uploads/e283783_3.png", photoFull: "https://cdn.imgurl.ir/uploads/j70620_3.png" },
    { id: 4,  name: "Eugene Trinh",    country: "Vietnam",           gender: "he",  photo: "https://cdn.imgurl.ir/uploads/h345371_4.png", photoFull: "https://cdn.imgurl.ir/uploads/p866735_4.png" },
    { id: 5,  name: "Isabel Allende",  country: "Chile",             gender: "she", photo: "https://cdn.imgurl.ir/uploads/m976473_5.png", photoFull: "https://cdn.imgurl.ir/uploads/b105327_5.png" },
    { id: 6,  name: "Wang Hao",        country: "China",             gender: "he",  photo: "https://cdn.imgurl.ir/uploads/k45244_6.png",  photoFull: "https://cdn.imgurl.ir/uploads/h943399_6.png" },
    { id: 7,  name: "Pedro Almodóvar", country: "Spain",             gender: "he",  photo: "https://cdn.imgurl.ir/uploads/j61939_7.png",  photoFull: "https://cdn.imgurl.ir/uploads/s222546_7.png" },
    { id: 8,  name: "Ryan Reynolds",   country: "Canada",            gender: "he",  photo: "https://cdn.imgurl.ir/uploads/o53825_8.png",  photoFull: "https://cdn.imgurl.ir/uploads/v646821_8.png" },
    { id: 9,  name: "Chee-Yun",        country: "South Korea",       gender: "she", photo: "https://cdn.imgurl.ir/uploads/p291111_9.png", photoFull: "https://cdn.imgurl.ir/uploads/b91968_9.png" },
    { id: 10, name: "Emma Watson",     country: "England",           gender: "she", photo: "https://cdn.imgurl.ir/uploads/l60550_10.png", photoFull: "https://cdn.imgurl.ir/uploads/i7872_10.png" },
    { id: 11, name: "Orhan Pamuk",     country: "Turkey",            gender: "he",  photo: "https://cdn.imgurl.ir/uploads/x470214_11.png", photoFull: "https://cdn.imgurl.ir/uploads/s326902_11.png" },
    { id: 12, name: "Gisele Bündchen", country: "Brazil",            gender: "she", photo: "https://cdn.imgurl.ir/uploads/q981359_12.png", photoFull: "https://cdn.imgurl.ir/uploads/g29664_12.png" }
  ];

  var COUNTRIES = CELEBS.map(function (c) { return c.country; });

  var POSE = {
    waiting:  "https://cdn.imgurl.ir/uploads/a41577_waiting.png",
    thinking: "https://cdn.imgurl.ir/uploads/l567467_thinking.png",
    asking:   "https://cdn.imgurl.ir/uploads/y384181_asking.png",
    picking:  "https://cdn.imgurl.ir/uploads/m599486_picking.png",
    success:  "https://cdn.imgurl.ir/uploads/q30412_success.png"
  };

  var app = document.getElementById("game-app");
  if (!app) return;

  var SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  var recognition = null;
  var ttsAudioCache = {};
  var activeAudio = null;
  var speakRequestSeq = 0;

  var mode = "start"; // start | part1 | part1-win | part2-pick | part2 | part2-win
  var secret = null;
  var usedSecrets = [];
  var guesses = 0;
  var askedCountries = [];
  var part1Done = false;
  var part2Done = false;

  var part2SubMode = "classic"; // classic | freestyle
  var playerRole = null;
  var genderHint = "";
  var remainingCandidates = [];
  var part2History = [];
  var lastQuestion = "";
  var lastQuestionKind = "REGION";
  var lastTargetCountry = "";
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
    var charImg = document.getElementById("ish-char");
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
        var img = document.getElementById("ish-char");
        if (img && seq === speakRequestSeq) img.classList.add("is-speaking");
      };
      u.onend = function () {
        var img = document.getElementById("ish-char");
        if (img) img.classList.remove("is-speaking");
      };
      u.onerror = function () {
        var img = document.getElementById("ish-char");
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
        var img = document.getElementById("ish-char");
        if (img && seq === speakRequestSeq) img.classList.add("is-speaking");
      };
      audio.onended = function () {
        if (activeAudio === audio) activeAudio = null;
        var img = document.getElementById("ish-char");
        if (img) img.classList.remove("is-speaking");
      };
      audio.onerror = function () {
        if (activeAudio === audio) activeAudio = null;
        var img = document.getElementById("ish-char");
        if (img) img.classList.remove("is-speaking");
        speakBrowserFallback(fallbackText, seq);
      };
      var p = audio.play();
      if (p && typeof p.catch === "function") {
        p.catch(function (err) {
          if (activeAudio === audio) activeAudio = null;
          var img = document.getElementById("ish-char");
          if (img) img.classList.remove("is-speaking");
          if (err && err.name === "NotAllowedError") return;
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

  /* ---------- UI Helpers ---------- */

  function headerControlsHtml() {
    return (
      '<div class="ish-top-actions">' +
        '<button type="button" class="ish-icon-btn" id="ish-voice-btn" aria-pressed="' + (voiceOn ? "true" : "false") + '" title="Toggle AI voice">' + (voiceOn ? "🔊" : "🔇") + "</button>" +
        '<button type="button" class="ish-icon-btn ish-speed-btn" id="ish-speed-btn" aria-pressed="' + (slowSpeed ? "true" : "false") + '" title="Toggle voice speed">' + (slowSpeed ? "🐢 0.8×" : "1×") + "</button>" +
      "</div>"
    );
  }

  function wireHeaderControls() {
    var vBtn = document.getElementById("ish-voice-btn");
    var sBtn = document.getElementById("ish-speed-btn");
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

  function wireReplayButton() {
    var rBtn = document.getElementById("ish-replay-btn");
    if (rBtn) {
      rBtn.onclick = function () {
        if (lastSpokenText) speakText(lastSpokenText, true);
      };
    }
  }

  function wireImageFallbacks() {
    app.querySelectorAll("img").forEach(function (img) {
      if (img.dataset.ishFallbackBound === "1") return;
      img.dataset.ishFallbackBound = "1";
      img.addEventListener("error", function () {
        if (img.dataset.ishFallbackDone === "1") return;
        img.dataset.ishFallbackDone = "1";
        var parent = img.parentElement;
        if (!parent) return;
        img.style.display = "none";
        if (img.classList.contains("ish-card-photo") || parent.classList.contains("ish-pick-photo-wrap")) {
          var box = document.createElement("div");
          box.className = "ish-photo-fallback";
          box.textContent = img.dataset.initials || "★";
          parent.appendChild(box);
        }
      });
    });
  }

  function showBanner(type, msg) {
    var el = document.getElementById("ish-banner");
    if (!el) return;
    if (!msg) {
      el.hidden = true;
      el.textContent = "";
      el.className = "ish-banner";
      return;
    }
    el.hidden = false;
    el.className = "ish-banner " + (type === "err" ? "is-err" : "is-warn");
    el.textContent = msg;
  }

  function showTip(msg) {
    var el = document.getElementById("ish-tip");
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
    var img = document.getElementById("ish-char");
    if (img) {
      img.src = src;
      img.alt = alt || "";
    }
  }

  function setBubble(html, speakStr) {
    var el = document.getElementById("ish-bubble");
    if (el) el.innerHTML = html;
    if (speakStr) speakText(speakStr, false);
  }

  function syncFormDisabled(disabled) {
    var input = document.getElementById("ish-input");
    var send = document.querySelector(".ish-send");
    var mic = document.getElementById("ish-mic-btn");
    var micLabel = document.getElementById("ish-mic-label");
    var clueBtn = document.getElementById("ish-clue-btn");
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
    document.querySelectorAll(".ish-chip").forEach(function (b) {
      b.disabled = disabled;
    });
  }

  function setupMicHandler(onTranscript) {
    var micBtn = document.getElementById("ish-mic-btn");
    if (!micBtn) return;
    if (!SpeechRecognition) {
      micBtn.disabled = true;
      var lbl = document.getElementById("ish-mic-label");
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

  function initialsFor(name) {
    return String(name || "")
      .split(/\s+/)
      .slice(0, 2)
      .map(function (w) { return w.charAt(0).toUpperCase(); })
      .join("") || "★";
  }

  function cardHTML(celeb, showName) {
    return (
      '<div class="ish-card">' +
        '<span class="ish-card-num">' + celeb.id + "</span>" +
        '<img class="ish-card-photo" src="' + celeb.photo + '" alt="' + escapeHtml(showName ? celeb.name : "Mystery celebrity") + '" referrerpolicy="no-referrer" data-initials="' + escapeHtml(initialsFor(celeb.name)) + '">' +
        '<div class="ish-card-name">' + (showName ? escapeHtml(celeb.name) : "???") + "</div>" +
      "</div>"
    );
  }

  function pickSecret() {
    var pool = CELEBS.filter(function (c) { return usedSecrets.indexOf(c.name) === -1; });
    if (pool.length < 3) {
      usedSecrets = [];
      pool = CELEBS.slice();
    }
    secret = pool[Math.floor(Math.random() * pool.length)];
    usedSecrets.push(secret.name);
    guesses = 0;
    askedCountries = [];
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
      '<header class="ish-topbar">' +
        '<a class="ish-back" href="../" aria-label="Back">←</a>' +
        '<span class="ish-title">Where is he/she from?</span>' +
        headerControlsHtml() +
        '<span class="ish-badge">1B</span>' +
      "</header>" +
      '<section class="ish-start">' +
        '<img src="' + POSE.waiting + '" alt="Sam" class="ish-char-img" style="width:160px" referrerpolicy="no-referrer">' +
        "<h1>Where is he/she from?</h1>" +
        '<p class="ish-desc">Speak or type with Sam (AI) to practice <strong>Is she/he from…?</strong> and <strong>Yes, she/he is.</strong> / <strong>No, she/he isn\'t.</strong></p>' +
        '<div class="ish-parts">' +
          '<div class="ish-part-card">' +
            '<span class="ish-part-num">1</span>' +
            "<div><strong>Guess the country</strong><p>Ask Is he/she from…? & get A0 clues + pronoun coaching!</p></div>" +
          "</div>" +
          '<div class="ish-part-card">' +
            '<span class="ish-part-num">2</span>' +
            "<div><strong>My turn (Smart AI Guess)</strong><p>Pick a card or think of ANY star — Sam narrows it down!</p></div>" +
          "</div>" +
        "</div>" +
        '<button type="button" class="ish-btn" id="ish-go">Start Part 1</button>' +
      "</section>";

    wireHeaderControls();
    wireImageFallbacks();
    document.getElementById("ish-go").onclick = startPart1;
  }

  /* ---------- PART 1: PLAYER GUESSES COUNTRY ---------- */

  function startPart1() {
    mode = "part1";
    stopSpeech();
    if (window.LAFinish) LAFinish.startTimer();
    pickSecret();
    isBusy = false;
    isListening = false;
    var g = secret.gender;

    app.innerHTML =
      '<header class="ish-topbar">' +
        '<a class="ish-back" href="#" id="ish-back" aria-label="Back">←</a>' +
        '<span class="ish-title">Part 1 · Guess the country</span>' +
        headerControlsHtml() +
        '<span class="ish-badge">Ask Sam</span>' +
      "</header>" +
      '<div class="ish-stage">' +
        '<div class="ish-stage-main">' +
          '<div class="ish-char-side">' +
            '<img id="ish-char" class="ish-char-img" src="' + POSE.asking + '" alt="Sam asking" referrerpolicy="no-referrer">' +
          "</div>" +
          cardHTML(secret, false) +
        "</div>" +
        '<div class="ish-bubble-row">' +
          '<div id="ish-bubble" class="ish-bubble">Where is <em>' + g + '</em> from?</div>' +
          '<button type="button" class="ish-replay-btn" id="ish-replay-btn" title="Listen again" aria-label="Listen again">🔊</button>' +
        "</div>" +
        '<div id="ish-tip" class="ish-tip" hidden></div>' +
      "</div>" +
      '<div class="ish-bottom">' +
        '<div class="ish-util-row">' +
          '<button type="button" class="ish-clue-btn" id="ish-clue-btn">💡 Ask Sam for an A0 clue</button>' +
        "</div>" +
        '<div id="ish-banner" class="ish-banner" hidden></div>' +
        '<div class="ish-chips" id="ish-country-chips">' +
          COUNTRIES.map(function (c) {
            return '<button type="button" class="ish-chip" data-country="' + escapeHtml(c) + '">' + escapeHtml(c) + "</button>";
          }).join("") +
        "</div>" +
        '<form class="ish-form" id="ish-form" autocomplete="off">' +
          '<button type="button" class="ish-mic-btn" id="ish-mic-btn"><span aria-hidden="true">🎙️</span><span id="ish-mic-label">Speak</span></button>' +
          '<input type="text" class="ish-input" id="ish-input" placeholder="Is ' + g + ' from Mexico?" maxlength="120" spellcheck="false">' +
          '<button type="submit" class="ish-send">Ask</button>' +
        "</form>" +
        '<p class="ish-hint">Ask: <strong>Is ' + g + ' from …?</strong></p>' +
      "</div>";

    wireHeaderControls();
    wireReplayButton();
    wireImageFallbacks();
    lastSpokenText = "Where is " + g + " from?";

    document.getElementById("ish-back").onclick = function (e) {
      e.preventDefault();
      stopSpeech();
      showStart();
    };

    document.getElementById("ish-clue-btn").onclick = function () {
      submitPart1("", true);
    };

    document.querySelectorAll("#ish-country-chips .ish-chip").forEach(function (btn) {
      btn.onclick = function () {
        if (isBusy) return;
        var input = document.getElementById("ish-input");
        if (!input || input.disabled) return;
        input.value = "Is " + g + " from " + btn.dataset.country + "?";
        input.focus();
      };
    });

    document.getElementById("ish-form").onsubmit = function (e) {
      e.preventDefault();
      var input = document.getElementById("ish-input");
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
      var input = document.getElementById("ish-input");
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
      var payload = {
        secretName: secret.name,
        secretCountry: secret.country,
        secretGender: secret.gender,
        userText: rawText,
        guessesCount: guesses,
        askedCountries: askedCountries,
        requestClue: Boolean(requestClue)
      };
      var resp = await fetch(getEndpointUrl("/api/unit1b/is-he-she/part1"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (resp.status === 429) {
        await new Promise(function (r) { setTimeout(r, 1500); });
        resp = await fetch(getEndpointUrl("/api/unit1b/is-he-she/part1"), {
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
      if (r.isGuess) {
        guesses += 1;
        if (r.guessedCountry && askedCountries.indexOf(r.guessedCountry) === -1) {
          askedCountries.push(r.guessedCountry);
          document.querySelectorAll("#ish-country-chips .ish-chip").forEach(function (btn) {
            if (!r.isCorrect && norm(btn.dataset.country) === norm(r.guessedCountry)) {
              btn.classList.add("is-ruled-out");
            }
          });
        }
      }

      if (r.isCorrect) {
        part1Done = true;
        sfxOk();
        setPose(POSE.success, "Yes!");
        var nameEl = document.querySelector(".ish-card-name");
        if (nameEl) nameEl.textContent = secret.name;
        showTip(r.grammarTip ? "✏️ " + r.grammarTip : "");
        setBubble(
          escapeHtml(r.aiReply) + "<br><strong>" + escapeHtml(secret.name) + "</strong> is from <strong>" + escapeHtml(secret.country) + "</strong> 🎉",
          r.aiReply + " " + (secret.gender === "she" ? "She" : "He") + " is from " + secret.country + "!"
        );
        mode = "part1-win";
        setTimeout(showPart1Win, 1700);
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
        (r.clueText && !requestClue ? '<br><span class="ish-soft">' + escapeHtml(r.clueText) + "</span>" : "");
      setBubble(bubbleHtml, spoken);
    } catch (err) {
      setPose(POSE.waiting, "Waiting");
      var input = document.getElementById("ish-input");
      if (input && !requestClue && !input.value.trim()) input.value = rawText;
      showBanner("err", err && err.message ? err.message : "Connection failed. Please try again.");
    } finally {
      if (mode === "part1") {
        isBusy = false;
        syncFormDisabled(false);
        var input = document.getElementById("ish-input");
        if (input) input.focus();
      }
    }
  }

  function showPart1Win() {
    mode = "part1-win";
    isBusy = false;
    app.innerHTML =
      '<header class="ish-topbar">' +
        '<a class="ish-back" href="../" aria-label="Back">←</a>' +
        '<span class="ish-title">Part 1 complete</span>' +
        headerControlsHtml() +
        '<span class="ish-badge">✓</span>' +
      "</header>" +
      '<section class="ish-win">' +
        '<img src="' + POSE.success + '" class="ish-char-img" style="width:185px" alt="Success" referrerpolicy="no-referrer">' +
        "<h1>You found it!</h1>" +
        "<p><strong>" + escapeHtml(secret.name) + "</strong> is from <strong>" + escapeHtml(secret.country) + "</strong>.</p>" +
        '<p class="ish-hint">You asked ' + guesses + " time" + (guesses === 1 ? "" : "s") + ".</p>" +
        '<button type="button" class="ish-btn" id="ish-to-2">Play Part 2 →</button>' +
        '<button type="button" class="ish-btn secondary" id="ish-again-1">Again? (new star)</button>' +
      "</section>";
    wireHeaderControls();
    wireImageFallbacks();
    document.getElementById("ish-to-2").onclick = startPart2Pick;
    document.getElementById("ish-again-1").onclick = startPart1;
  }

  /* ---------- PART 2: SMART GEOGRAPHIC DEDUCTION + FREESTYLE ---------- */

  function startPart2Pick() {
    mode = "part2-pick";
    stopSpeech();
    isBusy = false;
    playerRole = null;

    app.innerHTML =
      '<header class="ish-topbar">' +
        '<a class="ish-back" href="#" id="ish-back" aria-label="Back">←</a>' +
        '<span class="ish-title">Part 2 · You choose</span>' +
        headerControlsHtml() +
        '<span class="ish-badge">Secret</span>' +
      "</header>" +
      '<div class="ish-pick-screen">' +
        '<div class="ish-pick-header">' +
          '<img class="ish-char-img" src="' + POSE.picking + '" alt="Pick a role" referrerpolicy="no-referrer">' +
          '<div class="ish-bubble">Choose a star below, or think of <strong>ANY famous person</strong>!</div>' +
        "</div>" +
        '<button type="button" class="ish-freestyle-cta" id="ish-freestyle-btn">✨ Think of ANY Celebrity (AI Mind Reader)</button>' +
        '<div class="ish-pick-grid">' +
          CELEBS.map(function (c) {
            return (
              '<button type="button" class="ish-pick" data-id="' + c.id + '">' +
                '<div class="ish-pick-photo-wrap">' +
                  '<span class="ish-card-num">' + c.id + "</span>" +
                  '<img src="' + (c.photoFull || c.photo) + '" alt="' + escapeHtml(c.name) + '" referrerpolicy="no-referrer" data-initials="' + escapeHtml(initialsFor(c.name)) + '">' +
                "</div>" +
                '<div class="ish-pick-info">' +
                  "<strong>" + escapeHtml(c.name) + "</strong>" +
                  "<span>" + escapeHtml(c.country) + "</span>" +
                "</div>" +
              "</button>"
            );
          }).join("") +
        "</div>" +
      "</div>";

    wireHeaderControls();
    wireImageFallbacks();
    document.getElementById("ish-back").onclick = function (e) {
      e.preventDefault();
      showStart();
    };
    document.getElementById("ish-freestyle-btn").onclick = function () {
      beginPart2("freestyle", null);
    };
    document.querySelectorAll(".ish-pick").forEach(function (btn) {
      btn.onclick = function () {
        var picked = CELEBS.find(function (c) { return c.id === Number(btn.dataset.id); });
        if (picked) beginPart2("classic", picked);
      };
    });
  }

  function renderPart2AnswerChips() {
    var box = document.getElementById("ish-ans-chips");
    if (!box) return;
    if (part2SubMode === "classic" && playerRole) {
      var g = playerRole.gender;
      box.innerHTML = g === "she"
        ? '<button type="button" class="ish-chip ish-ans" data-ans="No, she isn’t.">No, she isn’t.</button>' +
          '<button type="button" class="ish-chip ish-ans" data-ans="Yes, she is.">Yes, she is.</button>'
        : '<button type="button" class="ish-chip ish-ans" data-ans="No, he isn’t.">No, he isn’t.</button>' +
          '<button type="button" class="ish-chip ish-ans" data-ans="Yes, he is.">Yes, he is.</button>';
    } else if (genderHint === "she") {
      box.innerHTML =
        '<button type="button" class="ish-chip ish-ans" data-ans="No, she isn’t.">No, she isn’t.</button>' +
        '<button type="button" class="ish-chip ish-ans" data-ans="Yes, she is.">Yes, she is.</button>';
    } else if (genderHint === "he") {
      box.innerHTML =
        '<button type="button" class="ish-chip ish-ans" data-ans="No, he isn’t.">No, he isn’t.</button>' +
        '<button type="button" class="ish-chip ish-ans" data-ans="Yes, he is.">Yes, he is.</button>';
    } else {
      box.innerHTML =
        '<button type="button" class="ish-chip ish-ans" data-ans="Yes, she is.">Yes, she is.</button>' +
        '<button type="button" class="ish-chip ish-ans" data-ans="No, he isn’t.">No, he isn’t.</button>';
    }
    box.querySelectorAll(".ish-ans").forEach(function (btn) {
      btn.disabled = isBusy || !waitingForAnswer;
      btn.onclick = function () {
        if (isBusy || !waitingForAnswer) return;
        submitPart2("answer", btn.dataset.ans);
      };
    });
  }

  function beginPart2(subMode, chosenCeleb) {
    mode = "part2";
    part2SubMode = subMode;
    playerRole = chosenCeleb || null;
    genderHint = chosenCeleb ? chosenCeleb.gender : "";
    remainingCandidates = CELEBS.map(function (c) { return c.name; });
    part2History = [];
    lastQuestion = "";
    lastQuestionKind = "REGION";
    lastTargetCountry = "";
    lastGuessedName = "";
    waitingForAnswer = false;
    isBusy = false;
    isListening = false;

    var cardBlock = playerRole
      ? cardHTML(playerRole, true)
      : '<div class="ish-card"><div class="ish-photo-fallback" style="aspect-ratio:350/302;">★</div><div class="ish-card-name">Your Secret Star</div></div>';

    var placeholderStr = genderHint === "she"
      ? "No, she isn't. / Yes, she is."
      : genderHint === "he"
        ? "No, he isn't. / Yes, he is."
        : "Yes, she is. / No, he isn't.";

    app.innerHTML =
      '<header class="ish-topbar">' +
        '<a class="ish-back" href="#" id="ish-back" aria-label="Back">←</a>' +
        '<span class="ish-title">Part 2 · Answer Sam</span>' +
        headerControlsHtml() +
        '<span class="ish-badge">' + (subMode === "freestyle" ? "Any Star" : "Secret") + "</span>" +
      "</header>" +
      '<div class="ish-stage">' +
        '<div class="ish-stage-main">' +
          '<div class="ish-char-side">' +
            '<img id="ish-char" class="ish-char-img" src="' + POSE.thinking + '" alt="Sam thinking" referrerpolicy="no-referrer">' +
          "</div>" +
          cardBlock +
        "</div>" +
        '<div class="ish-bubble-row">' +
          '<div id="ish-bubble" class="ish-bubble">Thinking of a question…</div>' +
          '<button type="button" class="ish-replay-btn" id="ish-replay-btn" title="Listen again" aria-label="Listen again">🔊</button>' +
        "</div>" +
        '<div id="ish-tip" class="ish-tip" hidden></div>' +
      "</div>" +
      '<div class="ish-bottom">' +
        '<div id="ish-banner" class="ish-banner" hidden></div>' +
        '<div class="ish-chips" id="ish-ans-chips"></div>' +
        '<form class="ish-form" id="ish-form" autocomplete="off">' +
          '<button type="button" class="ish-mic-btn" id="ish-mic-btn"><span aria-hidden="true">🎙️</span><span id="ish-mic-label">Speak</span></button>' +
          '<input type="text" class="ish-input" id="ish-input" placeholder="' + placeholderStr + '" maxlength="80" spellcheck="false" disabled>' +
          '<button type="submit" class="ish-send" disabled>Say</button>' +
        "</form>" +
        '<p class="ish-hint">' + (playerRole ? "Secret: <strong>" + escapeHtml(playerRole.name) + "</strong> · " + escapeHtml(playerRole.country) : "Think of any famous person in the world!") + "</p>" +
      "</div>";

    wireHeaderControls();
    wireReplayButton();
    wireImageFallbacks();
    renderPart2AnswerChips();

    document.getElementById("ish-back").onclick = function (e) {
      e.preventDefault();
      stopSpeech();
      startPart2Pick();
    };

    document.getElementById("ish-form").onsubmit = function (e) {
      e.preventDefault();
      var input = document.getElementById("ish-input");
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
        genderHint: genderHint,
        userText: rawAnswer,
        remainingCandidates: remainingCandidates,
        lastQuestion: lastQuestion,
        lastQuestionKind: lastQuestionKind,
        lastTargetCountry: lastTargetCountry,
        lastGuessedName: lastGuessedName,
        history: part2History
      };
      var resp = await fetch(getEndpointUrl("/api/unit1b/is-he-she/part2"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (resp.status === 429) {
        await new Promise(function (r) { setTimeout(r, 1500); });
        resp = await fetch(getEndpointUrl("/api/unit1b/is-he-she/part2"), {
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

      // Prevent accidental wrong Yes/No on a direct country guess in Classic mode
      if (part2SubMode === "classic" && playerRole && action === "answer" && lastQuestionKind === "COUNTRY") {
        var shouldBeYes = norm(lastTargetCountry) === norm(playerRole.country);
        var g = playerRole.gender;
        if (shouldBeYes && r.answerType === "NO") {
          sfxBad();
          setPose(POSE.asking, "Asking");
          showTip("Wait — " + playerRole.name + " IS from " + playerRole.country + "! Try: Yes, " + g + " is.");
          setBubble(escapeHtml(lastQuestion), "");
          waitingForAnswer = true;
          isBusy = false;
          syncFormDisabled(false);
          return;
        }
        if (!shouldBeYes && r.answerType === "YES") {
          sfxBad();
          setPose(POSE.asking, "Asking");
          showTip("Remember " + playerRole.name + " is from " + playerRole.country + "! Try: No, " + g + " isn't.");
          setBubble(escapeHtml(lastQuestion), "");
          waitingForAnswer = true;
          isBusy = false;
          syncFormDisabled(false);
          return;
        }
      }

      if (r.detectedGender === "he" || r.detectedGender === "she") {
        genderHint = r.detectedGender;
      }

      if (action === "answer" && r.answerType !== "UNCLEAR") {
        part2History.push({ q: lastQuestion, a: rawAnswer });
      }

      if (r.done) {
        part2Done = true;
        if (part2SubMode === "freestyle" && r.wonName) {
          playerRole = { name: r.wonName, country: r.wonCountry || "around the world", gender: r.detectedGender || "he" };
        }
        sfxOk();
        setPose(POSE.success, "Found it!");
        showTip(r.coachingTip ? "✏️ " + r.coachingTip : "");
        var winG = (playerRole && playerRole.gender) || r.detectedGender || "he";
        var winLine = part2SubMode === "freestyle"
          ? "Yes, " + winG + " is! You thought of <strong>" + escapeHtml(r.wonName) + "</strong>! 🎉"
          : "Yes, " + winG + " is! <strong>" + escapeHtml(playerRole.name) + "</strong> is from <strong>" + escapeHtml(playerRole.country) + "</strong>! 🎉";
        setBubble(winLine, "Yes, " + winG + " is! " + (r.wonName || (playerRole ? playerRole.name : "")));
        mode = "part2-win";
        setTimeout(showPart2Win, 1700);
        return;
      }

      if (Array.isArray(r.remainingCandidates) && r.remainingCandidates.length > 0) {
        remainingCandidates = r.remainingCandidates;
      }

      lastQuestion = r.nextQuestion || "Is he from Europe?";
      lastQuestionKind = r.questionKind || "REGION";
      lastTargetCountry = r.targetCountry || "";
      lastGuessedName = r.guessedName || "";

      showTip(r.coachingTip ? "✏️ " + r.coachingTip : "");
      setPose(POSE.asking, "Asking");

      var spokenOut = (r.aiReaction ? r.aiReaction + " " : "") + lastQuestion;
      var htmlOut = (r.aiReaction ? '<span class="ish-soft">' + escapeHtml(r.aiReaction) + "</span><br>" : "") +
        "<strong>" + escapeHtml(lastQuestion) + "</strong>";
      setBubble(htmlOut, spokenOut);
      waitingForAnswer = true;
    } catch (err) {
      setPose(POSE.asking, "Asking");
      var input = document.getElementById("ish-input");
      if (input && action === "answer" && !input.value.trim()) input.value = rawAnswer;
      showBanner("err", err && err.message ? err.message : "Connection failed. Please try again.");
      waitingForAnswer = true;
    } finally {
      if (mode === "part2") {
        isBusy = false;
        renderPart2AnswerChips();
        syncFormDisabled(false);
        var input = document.getElementById("ish-input");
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
      '<header class="ish-topbar">' +
        '<a class="ish-back" href="../" aria-label="Back">←</a>' +
        '<span class="ish-title">Part 2 complete</span>' +
        headerControlsHtml() +
        '<span class="ish-badge">✓</span>' +
      "</header>" +
      '<section class="ish-win">' +
        '<img src="' + POSE.success + '" class="ish-char-img" style="width:185px" alt="Success" referrerpolicy="no-referrer">' +
        '<div class="ish-stars" aria-hidden="true">' +
          "<span>" + (stars >= 1 ? "⭐" : "☆") + "</span>" +
          "<span>" + (stars >= 2 ? "⭐" : "☆") + "</span>" +
          "<span>" + (stars >= 3 ? "⭐" : "☆") + "</span>" +
        "</div>" +
        "<h1>Sam found it!</h1>" +
        (playerRole ? "<p><strong>" + escapeHtml(playerRole.name) + "</strong>" + (playerRole.country ? " · " + escapeHtml(playerRole.country) : "") + "</p>" : "") +
        '<button type="button" class="ish-btn" id="ish-again">Again?</button>' +
        '<button type="button" class="ish-btn secondary" id="ish-home">Back to games</button>' +
      "</section>";
    wireHeaderControls();
    wireImageFallbacks();
    document.getElementById("ish-again").onclick = function () {
      part1Done = false;
      part2Done = false;
      startPart1();
    };
    document.getElementById("ish-home").onclick = function () {
      window.location.href = "../";
    };
  }

  showStart();
})();
