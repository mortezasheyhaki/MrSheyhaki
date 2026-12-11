/* Question Pick-Up · Offline Classroom (1 Device) + Online Live Room with Sam AI */
(function () {
  "use strict";

  var MODE_KEY = "mrsheyhaki-mp-mode";
  var MUTED_KEY = "qp-sfx-muted";
  var VOICE_KEY = "qp-sam-voice";

  var SERVER_URL =
    location.hostname === "localhost" ||
    location.hostname === "127.0.0.1" ||
    location.hostname.endsWith(".run.app")
      ? location.origin
      : "https://mrsheyhaki-multiplayer.onrender.com";

  // Sam AI Assistant poses (exact existing website character assets)
  var SAM_POSE = {
    waiting: "https://cdn.imgurl.ir/uploads/a41577_waiting.png",
    thinking: "https://cdn.imgurl.ir/uploads/l567467_thinking.png",
    asking: "https://cdn.imgurl.ir/uploads/y384181_asking.png",
    picking: "https://cdn.imgurl.ir/uploads/m599486_picking.png",
    success: "https://cdn.imgurl.ir/uploads/q30412_success.png",
  };

  // All 19 Starter Unit 9B speaking questions (Simple Present vs Present Continuous)
  var QUESTIONS = [
    {
      id: 1,
      q: "Why are you studying English?",
      tenseHint: "Present Continuous · Reason",
      sample: "I'm studying English because I need it for my job / travel.",
    },
    {
      id: 2,
      q: "When do you usually do your English homework?",
      tenseHint: "Simple Present · Routine",
      sample: "I usually do my English homework in the evening.",
    },
    {
      id: 3,
      q: "What color pen are you writing with?",
      tenseHint: "Present Continuous · Now",
      sample: "I'm writing with a blue pen. / I'm typing on my phone.",
    },
    {
      id: 4,
      q: "What time do you start work / school?",
      tenseHint: "Simple Present · Schedule",
      sample: "I start school at 8:00 a.m.",
    },
    {
      id: 5,
      q: "What do you usually have in your bag?",
      tenseHint: "Simple Present · Habit",
      sample: "I usually have my phone, keys, and a notebook in my bag.",
    },
    {
      id: 6,
      q: "Who's sitting on your right?",
      tenseHint: "Present Continuous · Around you",
      sample: "Sara is sitting on my right. / Nobody is sitting on my right.",
    },
    {
      id: 7,
      q: "What do you do in your free time?",
      tenseHint: "Simple Present · Free time",
      sample: "In my free time, I watch movies and play video games.",
    },
    {
      id: 8,
      q: "What's the teacher doing now?",
      tenseHint: "Present Continuous · Now",
      sample: "The teacher is listening to us and helping the class.",
    },
    {
      id: 9,
      q: "Think of one person in your family. What's he / she doing now?",
      tenseHint: "Present Continuous · Now",
      sample: "My sister is studying in her room right now.",
    },
    {
      id: 10,
      q: "What book are you reading right now?",
      tenseHint: "Present Continuous · Around now",
      sample: "I'm reading an English story book right now.",
    },
    {
      id: 11,
      q: "Do you know anybody who is in college? What are they studying?",
      tenseHint: "Simple Present + Present Continuous",
      sample: "Yes, my cousin is in college. She is studying medicine.",
    },
    {
      id: 12,
      q: "When do you usually go on vacation?",
      tenseHint: "Simple Present · Routine",
      sample: "I usually go on vacation in August.",
    },
    {
      id: 13,
      q: "How do you relax on vacation?",
      tenseHint: "Simple Present · Habit",
      sample: "I relax on vacation by swimming and sleeping late.",
    },
    {
      id: 14,
      q: "What do you usually do after work / school?",
      tenseHint: "Simple Present · Routine",
      sample: "After school, I usually go home and have dinner.",
    },
    {
      id: 15,
      q: "What's the person on your left doing now?",
      tenseHint: "Present Continuous · Around you",
      sample: "My classmate is looking at the screen right now.",
    },
    {
      id: 16,
      q: "What language are you speaking now?",
      tenseHint: "Present Continuous · Now",
      sample: "I'm speaking English right now.",
    },
    {
      id: 17,
      q: "What language do you usually speak at home?",
      tenseHint: "Simple Present · Habit",
      sample: "I usually speak Persian / Spanish at home.",
    },
    {
      id: 18,
      q: "How do you usually go to class?",
      tenseHint: "Simple Present · Transport",
      sample: "I usually go to class by bus / by car.",
    },
    {
      id: 19,
      q: "What are you wearing?",
      tenseHint: "Present Continuous · Now",
      sample: "I'm wearing a blue T-shirt and black jeans.",
    },
  ];

  var $ = function (id) {
    return document.getElementById(id);
  };

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function initials(name) {
    var parts = String(name || "P").trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return String(name || "P").slice(0, 2).toUpperCase();
  }

  function syncThemeMeta() {
    var meta = $("themeColorMeta");
    var t = document.documentElement.getAttribute("data-theme");
    if (meta) meta.setAttribute("content", t === "dark" ? "#0b1020" : "#f5f3ff");
  }
  syncThemeMeta();
  try {
    if (window.MutationObserver) {
      new MutationObserver(syncThemeMeta).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-theme"],
      });
    }
  } catch (e) {}

  // ── Web Audio SFX (zero external audio files) ───────────────────────
  var audioCtx = null;
  var masterGain = null;
  var sfxMuted = false;
  try {
    sfxMuted = localStorage.getItem(MUTED_KEY) === "1";
  } catch (e) {}

  function ensureAudio() {
    if (!audioCtx) {
      try {
        var Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        audioCtx = new Ctx();
        masterGain = audioCtx.createGain();
        masterGain.gain.value = sfxMuted ? 0 : 0.7;
        masterGain.connect(audioCtx.destination);
      } catch (e) {
        return null;
      }
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(function () {});
    }
    return audioCtx;
  }

  function playTone(freq, dur, type, vol, delay) {
    if (sfxMuted) return;
    var c = ensureAudio();
    if (!c || !masterGain) return;
    try {
      var t0 = c.currentTime + (delay || 0);
      var o = c.createOscillator();
      var g = c.createGain();
      o.type = type || "sine";
      o.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g);
      g.connect(masterGain);
      o.start(t0);
      o.stop(t0 + dur + 0.04);
    } catch (e) {}
  }

  function sfx(kind) {
    if (sfxMuted) return;
    if (kind === "pick") {
      playTone(440, 0.09, "triangle", 0.14, 0);
      playTone(620, 0.12, "triangle", 0.14, 0.06);
    } else if (kind === "ok") {
      playTone(523.25, 0.12, "triangle", 0.16, 0);
      playTone(659.25, 0.12, "triangle", 0.16, 0.08);
      playTone(783.99, 0.2, "triangle", 0.17, 0.16);
    } else if (kind === "bad") {
      playTone(300, 0.14, "sawtooth", 0.08, 0);
      playTone(230, 0.22, "sawtooth", 0.08, 0.1);
    } else if (kind === "skip") {
      playTone(392, 0.1, "sine", 0.12, 0);
      playTone(330, 0.14, "sine", 0.1, 0.07);
    } else if (kind === "win") {
      [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
        playTone(f, 0.24, "triangle", 0.16, i * 0.09);
      });
    } else {
      playTone(520, 0.07, "sine", 0.08, 0);
    }
  }

  function syncMuteButtons() {
    var bOff = $("btnMuteOff");
    var bOn = $("btnMuteOn");
    if (bOff) {
      bOff.textContent = sfxMuted ? "🔇" : "🔊";
      bOff.setAttribute("aria-pressed", sfxMuted ? "false" : "true");
    }
    if (bOn) {
      bOn.textContent = sfxMuted ? "🔇" : "🎵";
      bOn.setAttribute("aria-pressed", sfxMuted ? "false" : "true");
    }
    if (masterGain && audioCtx) {
      try {
        masterGain.gain.setValueAtTime(sfxMuted ? 0 : 0.7, audioCtx.currentTime);
      } catch (e) {}
    }
  }

  function toggleMute() {
    sfxMuted = !sfxMuted;
    try {
      localStorage.setItem(MUTED_KEY, sfxMuted ? "1" : "0");
    } catch (e) {}
    syncMuteButtons();
    if (!sfxMuted) sfx("click");
  }

  // ── Sam AI Voice & TTS Pipeline (/api/unit1a/tts + Browser fallback) ──
  var SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition || null;
  var recognition = null;
  var isListening = false;
  var voiceOn = true;
  try {
    voiceOn = localStorage.getItem(VOICE_KEY) !== "0";
  } catch (e) {}
  var slowSpeed = false;
  var ttsAudioCache = {};
  var activeTtsAudio = null;
  var speakSeq = 0;
  var lastSamSpokenText = "";

  function stopSpeech() {
    speakSeq += 1;
    var img = $("samCharImg");
    if (img) img.classList.remove("is-speaking");
    if (activeTtsAudio) {
      try {
        activeTtsAudio.pause();
        activeTtsAudio.currentTime = 0;
      } catch (e) {}
      activeTtsAudio = null;
    }
    if ("speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {}
    }
  }

  function pickEnglishVoice() {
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
      /en-US/i,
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
    try {
      window.speechSynthesis.getVoices();
    } catch (e) {}
  }

  function speakBrowserFallback(text, seq) {
    if (seq !== speakSeq || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(String(text || ""));
      var best = pickEnglishVoice();
      if (best) u.voice = best;
      u.lang = (best && best.lang) || "en-US";
      u.rate = slowSpeed ? 0.78 : 0.95;
      u.pitch = 1.02;
      u.onstart = function () {
        var img = $("samCharImg");
        if (img && seq === speakSeq) img.classList.add("is-speaking");
      };
      u.onend = function () {
        var img = $("samCharImg");
        if (img) img.classList.remove("is-speaking");
      };
      u.onerror = function () {
        var img = $("samCharImg");
        if (img) img.classList.remove("is-speaking");
      };
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  function playTtsDataUrl(dataUrl, seq, fallbackText) {
    if (seq !== speakSeq) return;
    try {
      var audio = new Audio(dataUrl);
      activeTtsAudio = audio;
      audio.onplay = function () {
        var img = $("samCharImg");
        if (img && seq === speakSeq) img.classList.add("is-speaking");
      };
      audio.onended = function () {
        if (activeTtsAudio === audio) activeTtsAudio = null;
        var img = $("samCharImg");
        if (img) img.classList.remove("is-speaking");
      };
      audio.onerror = function () {
        if (activeTtsAudio === audio) activeTtsAudio = null;
        var img = $("samCharImg");
        if (img) img.classList.remove("is-speaking");
        speakBrowserFallback(fallbackText, seq);
      };
      var p = audio.play();
      if (p && typeof p.catch === "function") {
        p.catch(function (err) {
          if (activeTtsAudio === audio) activeTtsAudio = null;
          var img = $("samCharImg");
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
    lastSamSpokenText = clean;
    if (!voiceOn && !forceSpeak) return;

    stopSpeech();
    var mySeq = speakSeq;
    var speedMode = slowSpeed ? "slow" : "normal";
    var cacheKey = speedMode + "::" + clean;

    if (ttsAudioCache[cacheKey]) {
      playTtsDataUrl(ttsAudioCache[cacheKey], mySeq, clean);
      return;
    }

    try {
      var resp = await fetch(SERVER_URL + "/api/unit1a/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: clean, speed: speedMode }),
      });
      if (mySeq !== speakSeq) return;
      var data = await resp.json().catch(function () {
        return null;
      });
      if (resp.ok && data && data.ok && data.audioBase64) {
        var url = "data:" + (data.mimeType || "audio/wav") + ";base64," + data.audioBase64;
        ttsAudioCache[cacheKey] = url;
        playTtsDataUrl(url, mySeq, clean);
        return;
      }
    } catch (e) {}

    speakBrowserFallback(clean, mySeq);
  }

  function syncVoiceButtons() {
    var vBtn = $("btnSamVoice");
    var sBtn = $("btnSamSpeed");
    if (vBtn) {
      vBtn.textContent = voiceOn ? "🔊" : "🔇";
      vBtn.setAttribute("aria-pressed", voiceOn ? "true" : "false");
    }
    if (sBtn) {
      sBtn.textContent = slowSpeed ? "🐢 0.8×" : "1×";
      sBtn.setAttribute("aria-pressed", slowSpeed ? "true" : "false");
    }
  }

  // ── Screen Router ───────────────────────────────────────────────────
  var SCREENS = [
    "screenSetup",
    "screenLobby",
    "screenOfflinePlay",
    "screenOnlinePlay",
    "screenWin",
  ];

  function showScreen(id) {
    SCREENS.forEach(function (sId) {
      var el = $(sId);
      if (el) el.hidden = sId !== id;
    });
    var isPlaying = id === "screenOfflinePlay" || id === "screenOnlinePlay";
    document.body.classList.toggle("mp-playing", isPlaying);
    window.scrollTo(0, 0);
  }

  // ── Mode Toggle (Offline vs Online) ─────────────────────────────────
  function readInitialMode() {
    var params = new URLSearchParams(location.search);
    if (params.get("room")) return "online";
    var q = params.get("mode");
    if (q === "offline" || q === "online") return q;
    try {
      var saved = localStorage.getItem(MODE_KEY);
      if (saved === "offline" || saved === "online") return saved;
    } catch (e) {}
    return "offline";
  }

  var activeMode = readInitialMode();
  var onlineBooted = false;

  function applySetupMode(nextMode) {
    activeMode = nextMode === "online" ? "online" : "offline";
    var isOnline = activeMode === "online";
    try {
      localStorage.setItem(MODE_KEY, activeMode);
    } catch (e) {}

    var sw = $("qpModeSwitch");
    var st = $("modeStateText");
    var sub = $("modeSubLabel");
    if (sw) sw.setAttribute("aria-checked", isOnline ? "true" : "false");
    if (st) st.textContent = isOnline ? "Online" : "Offline";
    if (sub) {
      sub.textContent = isOnline
        ? "Live room · Write or speak to Sam AI"
        : "One device in class";
    }

    $("offlineSetupPanel").hidden = isOnline;
    $("onlineEntryPanel").hidden = !isOnline;

    if (isOnline && !onlineBooted) {
      onlineBooted = true;
      bootOnlineEntry();
    }
  }

  if ($("qpModeSwitch")) {
    $("qpModeSwitch").addEventListener("click", function () {
      sfx("click");
      applySetupMode(activeMode === "online" ? "offline" : "online");
    });
  }

  // ══════════════════════════════════════════════════════════════════════
  // OFFLINE CLASSROOM ENGINE (1 Device, Read & Answer Aloud, Per-Player Pool)
  // ══════════════════════════════════════════════════════════════════════
  var offPlayerCount = 2;
  var offRoundsPerPlayer = 5;
  var offSavedNames = ["Player 1", "Player 2", "Player 3", "Player 4", "Player 5", "Player 6"];

  var offGame = null;
  var lastWinMode = "offline";

  function renderOfflineNameInputs() {
    var list = $("offlineNamesList");
    if (!list) return;
    var existing = list.querySelectorAll(".qp-name-input");
    existing.forEach(function (inp) {
      var idx = Number(inp.getAttribute("data-idx"));
      if (!isNaN(idx)) offSavedNames[idx] = inp.value;
    });

    var html = [];
    for (var i = 0; i < offPlayerCount; i++) {
      var val = offSavedNames[i] != null ? offSavedNames[i] : "Player " + (i + 1);
      html.push(
        '<div class="qp-name-row">' +
          '<span class="qp-pdot qp-c' + (i % 6) + '">P' + (i + 1) + "</span>" +
          '<input type="text" class="qp-name-input" data-idx="' + i + '" maxlength="18" placeholder="Player ' + (i + 1) + '" value="' + esc(val) + '" aria-label="Player ' + (i + 1) + ' name" />' +
        "</div>"
      );
    }
    list.innerHTML = html.join("");
  }

  document.querySelectorAll("#offlineCountGroup .qp-count-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      sfx("click");
      offPlayerCount = Number(btn.getAttribute("data-count")) || 2;
      document.querySelectorAll("#offlineCountGroup .qp-count-btn").forEach(function (b) {
        var on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-checked", on ? "true" : "false");
      });
      renderOfflineNameInputs();
    });
  });

  document.querySelectorAll("#offlineRoundsGroup .mp-seg-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      sfx("click");
      offRoundsPerPlayer = Number(btn.getAttribute("data-rounds")) || 5;
      document.querySelectorAll("#offlineRoundsGroup .mp-seg-btn").forEach(function (b) {
        var on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-checked", on ? "true" : "false");
      });
    });
  });

  function unseenQuestionsForOfflinePlayer(idx) {
    var seen = offGame.askedIdsByPlayer[idx] || [];
    return QUESTIONS.filter(function (q) {
      return seen.indexOf(q.id) === -1;
    });
  }

  function startOfflineGame() {
    var names = [];
    var inputs = $("offlineNamesList").querySelectorAll(".qp-name-input");
    for (var i = 0; i < offPlayerCount; i++) {
      var raw = inputs[i] ? String(inputs[i].value || "").trim() : "";
      var finalName = raw || "Player " + (i + 1);
      offSavedNames[i] = finalName;
      names.push(finalName);
    }

    var asked = [];
    var scores = [];
    var answered = [];
    var skipped = [];
    var turnsTaken = [];
    for (var p = 0; p < names.length; p++) {
      asked.push([]);
      scores.push(0);
      answered.push(0);
      skipped.push(0);
      turnsTaken.push(0);
    }

    offGame = {
      players: names,
      roundsPerPlayer: Math.min(QUESTIONS.length, offRoundsPerPlayer),
      turnIndex: 0,
      askedIdsByPlayer: asked,
      scores: scores,
      answered: answered,
      skipped: skipped,
      turnsTaken: turnsTaken,
      currentQuestion: null,
      finished: false,
    };

    sfx("click");
    lastWinMode = "offline";
    showScreen("screenOfflinePlay");
    renderOfflinePlay();
  }

  function renderOfflineStrip() {
    var strip = $("offPlayersStrip");
    if (!strip || !offGame) return;
    strip.innerHTML = offGame.players
      .map(function (name, idx) {
        var active = idx === offGame.turnIndex && !offGame.currentQuestion ? " is-active" : idx === offGame.turnIndex ? " is-active" : "";
        var unseen = QUESTIONS.length - offGame.askedIdsByPlayer[idx].length;
        return (
          '<div class="qp-pchip' + active + '">' +
            '<span class="qp-pdot qp-c' + (idx % 6) + '">' + esc(initials(name)) + "</span>" +
            '<div class="qp-pchip-meta">' +
              '<span class="qp-pchip-name">' + esc(name) + "</span>" +
              '<span class="qp-pchip-sub">' + offGame.turnsTaken[idx] + "/" + offGame.roundsPerPlayer + " turns · " + unseen + " left</span>" +
            "</div>" +
            '<span class="qp-pchip-score">' + offGame.scores[idx] + "</span>" +
          "</div>"
        );
      })
      .join("");
  }

  function renderOfflinePlay() {
    if (!offGame) return;
    var pIdx = offGame.turnIndex;
    var pName = offGame.players[pIdx];
    var roundNum = Math.min(offGame.roundsPerPlayer, offGame.turnsTaken[pIdx] + 1);
    $("offRoundLabel").textContent = "Round " + roundNum + " / " + offGame.roundsPerPlayer;
    renderOfflineStrip();

    var unseen = unseenQuestionsForOfflinePlayer(pIdx);

    if (!offGame.currentQuestion) {
      $("offPickBox").hidden = false;
      $("offCardBox").hidden = true;
      $("offPickTurn").textContent = pName + "'s Turn";
      $("offPoolNote").textContent =
        unseen.length + " unseen " + (unseen.length === 1 ? "question" : "questions") + " ready for " + pName;
    } else {
      $("offPickBox").hidden = true;
      $("offCardBox").hidden = false;
      $("offCardTurn").textContent = pName + "'s Turn";
      $("offCardCue").textContent = offGame.currentQuestion.tenseHint;
      $("offQuestionText").textContent = offGame.currentQuestion.q;
      $("offSampleText").textContent = "Example: " + offGame.currentQuestion.sample;
      $("offSampleText").hidden = true;
      $("btnOffToggleSample").textContent = "Show sample answer";
      $("btnOffToggleSample").setAttribute("aria-expanded", "false");

      var swapBtn = $("btnOffSwap");
      if (swapBtn) {
        swapBtn.disabled = unseen.length === 0;
        swapBtn.querySelector(".qp-act-sub").textContent =
          unseen.length > 0 ? unseen.length + " cards left" : "No unseen cards left";
      }
    }
  }

  function pickOfflineQuestion() {
    if (!offGame) return;
    var pIdx = offGame.turnIndex;
    var available = unseenQuestionsForOfflinePlayer(pIdx);
    if (!available.length) {
      offGame.askedIdsByPlayer[pIdx] = [];
      available = QUESTIONS.slice();
    }
    var chosen = available[Math.floor(Math.random() * available.length)];
    offGame.askedIdsByPlayer[pIdx].push(chosen.id);
    offGame.currentQuestion = chosen;
    sfx("pick");
    renderOfflinePlay();
  }

  function advanceOfflineTurn() {
    offGame.currentQuestion = null;
    var allDone = offGame.turnsTaken.every(function (t) {
      return t >= offGame.roundsPerPlayer;
    });
    if (allDone) {
      finishOfflineGame();
      return;
    }
    var n = offGame.players.length;
    for (var offset = 1; offset <= n; offset++) {
      var cand = (offGame.turnIndex + offset) % n;
      if (offGame.turnsTaken[cand] < offGame.roundsPerPlayer) {
        offGame.turnIndex = cand;
        break;
      }
    }
    renderOfflinePlay();
  }

  function handleOfflineOutcome(answeredOk) {
    if (!offGame || !offGame.currentQuestion) return;
    stopSpeech();
    var pIdx = offGame.turnIndex;
    offGame.turnsTaken[pIdx] += 1;
    if (answeredOk) {
      offGame.scores[pIdx] += 1;
      offGame.answered[pIdx] += 1;
      sfx("ok");
    } else {
      offGame.skipped[pIdx] += 1;
      sfx("skip");
    }
    advanceOfflineTurn();
  }

  function finishOfflineGame() {
    if (!offGame) return;
    stopSpeech();
    offGame.finished = true;
    lastWinMode = "offline";
    var rows = offGame.players.map(function (name, idx) {
      return {
        name: name,
        score: offGame.scores[idx],
        answered: offGame.answered[idx],
        skipped: offGame.skipped[idx],
        colorIdx: idx % 6,
      };
    });
    renderWinScreen(rows, "Classroom game finished!");
  }

  $("btnStartOffline").addEventListener("click", startOfflineGame);
  $("btnOffPick").addEventListener("click", pickOfflineQuestion);
  $("btnOffAnswered").addEventListener("click", function () {
    handleOfflineOutcome(true);
  });
  $("btnOffNoAnswer").addEventListener("click", function () {
    handleOfflineOutcome(false);
  });
  $("btnOffSwap").addEventListener("click", function () {
    if (!offGame) return;
    stopSpeech();
    pickOfflineQuestion();
  });
  $("btnOffToggleSample").addEventListener("click", function () {
    var el = $("offSampleText");
    var open = el.hidden;
    el.hidden = !open;
    this.textContent = open ? "Hide sample answer" : "Show sample answer";
    this.setAttribute("aria-expanded", open ? "true" : "false");
  });
  $("btnOffReadAloud").addEventListener("click", function () {
    if (offGame && offGame.currentQuestion) {
      speakText(offGame.currentQuestion.q, true);
    }
  });
  $("btnExitOffline").addEventListener("click", function () {
    stopSpeech();
    offGame = null;
    showScreen("screenSetup");
  });
  $("btnEndOffline").addEventListener("click", finishOfflineGame);

  // ══════════════════════════════════════════════════════════════════════
  // WIN / RESULTS SCREEN (SHARED)
  // ══════════════════════════════════════════════════════════════════════
  function renderWinScreen(rows, subtitle) {
    var sorted = rows.slice().sort(function (a, b) {
      return b.score - a.score || b.answered - a.answered;
    });
    var topScore = sorted.length ? sorted[0].score : 0;
    var winners = sorted.filter(function (r) {
      return r.score === topScore;
    });

    if (topScore === 0 && sorted.length > 1) {
      $("winTitle").textContent = "Game Complete!";
    } else if (winners.length === 1) {
      $("winTitle").textContent = winners[0].name + " Wins!";
    } else if (winners.length > 1) {
      $("winTitle").textContent =
        winners.map(function (w) { return w.name; }).join(" & ") + " Tie!";
    } else {
      $("winTitle").textContent = "Well Done!";
    }
    $("winSub").textContent = subtitle || "Final scores";

    $("winBoard").innerHTML = sorted
      .map(function (r, idx) {
        var isWin = r.score === topScore && topScore > 0;
        return (
          '<div class="qp-podium-row' + (isWin ? " is-winner" : "") + '">' +
            '<span class="qp-podium-rank">#' + (idx + 1) + "</span>" +
            '<span class="qp-pdot qp-c' + (r.colorIdx % 6) + '">' + esc(initials(r.name)) + "</span>" +
            '<div class="qp-podium-info">' +
              "<strong>" + esc(r.name) + "</strong>" +
              "<span>" + r.answered + " answered · " + r.skipped + " couldn't answer</span>" +
            "</div>" +
            '<span class="qp-podium-score">' + r.score + " pt" + (r.score === 1 ? "" : "s") + "</span>" +
          "</div>"
        );
      })
      .join("");

    var isOnlineWin = lastWinMode === "online";
    var isHost = !!(isOnlineWin && lastRoom && myId && String(lastRoom.hostId) === String(myId));
    var playAgainBtn = $("btnPlayAgain");
    if (isOnlineWin) {
      playAgainBtn.hidden = !isHost;
      playAgainBtn.textContent = "Play Again";
      $("btnChangeSetup").textContent = "Leave Room";
    } else {
      playAgainBtn.hidden = false;
      playAgainBtn.textContent = "Play Again";
      $("btnChangeSetup").textContent = "Change Players";
    }

    sfx("win");
    showScreen("screenWin");
  }

  $("btnPlayAgain").addEventListener("click", function () {
    sfx("click");
    if (lastWinMode === "online") {
      if (socket && socket.connected) {
        $("btnPlayAgain").disabled = true;
        socket.emit("qp:rematch", {}, function (res) {
          $("btnPlayAgain").disabled = false;
          if (!res || !res.ok) {
            showScreen("screenSetup");
          }
        });
      }
    } else {
      startOfflineGame();
    }
  });

  $("btnChangeSetup").addEventListener("click", function () {
    sfx("click");
    stopSpeech();
    stopListening();
    if (lastWinMode === "online" && socket) {
      socket.emit("room:leave");
      lastRoom = null;
      applySetupMode("online");
    }
    showScreen("screenSetup");
  });

  // ══════════════════════════════════════════════════════════════════════
  // ONLINE REAL-TIME MODE (Socket.IO + Mic/Text + Sam AI Assistant)
  // ══════════════════════════════════════════════════════════════════════
  var socket = null;
  var accessToken = null;
  var myId = null;
  var lastRoom = null;
  var lastInputMode = "text";
  var lastSamAnnouncementKey = "";
  var activeQuestionKey = "";
  var finishedCelebratedKey = "";

  function setOnlineStatus(msg, isErr) {
    var el = $("onlineStatus");
    if (!el) return;
    el.textContent = msg || "";
    el.className = "mp-status mp-status-center" + (isErr ? " error" : "");
  }

  function setOnError(msg) {
    var el = $("onErrorBanner");
    if (!el) return;
    if (!msg) {
      el.hidden = true;
      el.textContent = "";
    } else {
      el.hidden = false;
      el.textContent = msg;
    }
  }

  function setConnBadge(state, text) {
    var pairs = [
      ["connBadge", "connText"],
      ["lobbyConnBadge", "lobbyConnText"],
    ];
    pairs.forEach(function (pair) {
      var b = $(pair[0]);
      var t = $(pair[1]);
      if (b) {
        b.className =
          "mp-conn-state" +
          (state === "live" ? " is-live" : state === "err" ? " is-err" : "");
      }
      if (t) t.textContent = text;
    });
  }

  function inviteUrl(code) {
    return location.origin + "/multiplayer/question-pickup/?room=" + encodeURIComponent(code);
  }

  async function getAccessToken(forceRefresh) {
    if (!window.LAAuth) return null;
    if (typeof window.LAAuth.getAccessToken === "function") {
      return await window.LAAuth.getAccessToken(forceRefresh);
    }
    if (typeof window.LAAuth.waitReady === "function") {
      await window.LAAuth.waitReady(8000);
    }
    if (!window.LAAuth.getClient) return null;
    var client = window.LAAuth.getClient();
    if (!client) return null;
    try {
      var res = forceRefresh
        ? await client.auth.refreshSession()
        : await client.auth.getSession();
      if (res.data && res.data.session && res.data.session.access_token) {
        return res.data.session.access_token;
      }
    } catch (e) {}
    return null;
  }

  async function ensureLoggedIn() {
    if (window.LAAuth && typeof window.LAAuth.waitReady === "function") {
      await window.LAAuth.waitReady(8000);
    } else if (window.__supabaseReadyPromise && typeof window.__supabaseReadyPromise.then === "function") {
      await Promise.race([
        window.__supabaseReadyPromise,
        new Promise(function (resolve) { setTimeout(resolve, 6000); }),
      ]);
    } else {
      await new Promise(function (resolve) {
        if (window.LAAuth && window.supabase) return resolve();
        document.addEventListener("supabase-ready", function () { setTimeout(resolve, 50); }, { once: true });
        setTimeout(resolve, 5000);
      });
    }

    var loginGate = $("loginGate");
    var actions = $("onlineActions");
    var redirect = encodeURIComponent(location.pathname + location.search);
    if ($("loginLink")) {
      $("loginLink").href = "/learningarcade/auth-system/login.html?redirect=" + redirect;
    }

    if (!window.LAAuth) {
      loginGate.hidden = false;
      actions.hidden = true;
      if ($("userIdentity")) $("userIdentity").hidden = true;
      setOnlineStatus("Auth system could not load.", true);
      return false;
    }

    accessToken = await getAccessToken(false);
    var session = window.LAAuth.getSession();
    if (!session || !accessToken) {
      try {
        session = await window.LAAuth.verify();
      } catch (e) {}
      if (!accessToken) accessToken = await getAccessToken(true);
    }
    if (!session) session = window.LAAuth.getSession();

    if (!accessToken) {
      loginGate.hidden = false;
      actions.hidden = true;
      if ($("userIdentity")) $("userIdentity").hidden = true;
      return false;
    }

    var display = (session && (session.displayName || session.username)) || "Player";
    if (session && session.id && !myId) myId = session.id;
    if ($("userIdentity")) $("userIdentity").hidden = false;
    if ($("userName")) $("userName").textContent = display;
    if ($("userAvatar")) $("userAvatar").textContent = initials(display);
    if ($("lobbyUserName")) $("lobbyUserName").textContent = display;
    if ($("lobbyAvatar")) $("lobbyAvatar").textContent = initials(display);

    loginGate.hidden = true;
    actions.hidden = false;
    return true;
  }

  function wakeServer() {
    return fetch(SERVER_URL + "/health", { method: "GET", mode: "cors", cache: "no-store" })
      .then(function (r) { return r.json().catch(function () { return {}; }); })
      .then(function () {
        setOnlineStatus("Server ready — connecting…");
      })
      .catch(function () {
        setOnlineStatus("Waking server… (this can take a few seconds)");
      });
  }

  function wireSocketHandlers() {
    if (!socket || socket.__qpWired) return;
    socket.__qpWired = true;

    socket.on("connect", function () {
      setConnBadge("live", "Connected");
      setOnlineStatus("");
    });

    socket.on("disconnect", function () {
      setConnBadge("err", "Disconnected");
    });

    socket.on("connect_error", function (err) {
      setConnBadge("err", "Disconnected");
      setOnlineStatus("Connection failed: " + (err && err.message ? err.message : "error"), true);
    });

    socket.on("server:hello", function (d) {
      if (d && d.player) myId = d.player.id;
    });

    socket.on("room:update", function (room) {
      if (!room) return;
      lastRoom = room;
      if (room.status === "lobby") {
        stopSpeech();
        stopListening();
        showScreen("screenLobby");
        renderOnlineLobby(room);
      } else if (room.game && room.game.type === "question-pickup") {
        renderOnlineGame(room);
      }
    });

    socket.on("room:error", function (e) {
      var msg = (e && e.error) || "Room error";
      setOnlineStatus(msg, true);
      setOnError(msg);
      if ($("btnCreateRoom")) {
        $("btnCreateRoom").disabled = false;
        $("btnCreateRoom").textContent = "Create room";
      }
      if ($("btnJoinRoom")) {
        $("btnJoinRoom").disabled = false;
        $("btnJoinRoom").textContent = "Join room";
      }
    });
  }

  function connectSocket(retriedAuth) {
    return new Promise(function (resolve, reject) {
      if (typeof io === "undefined") {
        setOnlineStatus("Socket library failed to load.", true);
        reject(new Error("no io"));
        return;
      }
      if (!accessToken) {
        reject(new Error("no token"));
        return;
      }
      if (socket && socket.connected) {
        wireSocketHandlers();
        resolve(socket);
        return;
      }
      if (socket) {
        try { socket.disconnect(); } catch (e) {}
        socket = null;
      }
      setOnlineStatus("Connecting to multiplayer server…");
      socket = io(SERVER_URL, {
        auth: { token: accessToken },
        transports: ["websocket", "polling"],
        reconnection: true,
        reconnectionAttempts: 4,
        timeout: 20000,
      });
      wireSocketHandlers();

      var done = false;
      function ok() {
        if (done) return;
        done = true;
        setOnlineStatus("");
        resolve(socket);
      }
      async function fail(err) {
        if (done) return;
        var msg = err && err.message ? err.message : "error";
        if (!retriedAuth && /expired|invalid|token|unauthori/i.test(msg)) {
          done = true;
          try {
            var fresh = await getAccessToken(true);
            if (fresh && fresh !== accessToken) {
              accessToken = fresh;
              connectSocket(true).then(resolve, reject);
              return;
            }
          } catch (e) {}
        }
        done = true;
        setOnlineStatus("Connection failed: " + msg, true);
        reject(err || new Error("connect_error"));
      }
      socket.once("connect", ok);
      socket.once("connect_error", fail);
      setTimeout(function () {
        if (!done) fail(new Error("Server connection timed out"));
      }, 45000);
    });
  }

  async function bootOnlineEntry() {
    setConnBadge("", "Connecting…");
    setOnlineStatus("Checking sign-in…");
    var ok = await ensureLoggedIn();
    if (!ok) {
      setOnlineStatus("");
      return;
    }
    try {
      await wakeServer();
      await connectSocket();
      var params = new URLSearchParams(location.search);
      var roomCode = params.get("room");
      if (roomCode) {
        setOnlineStatus("Joining room " + roomCode + "…");
        socket.emit("room:join", { code: roomCode }, function (res) {
          if (!res || !res.ok) {
            setOnlineStatus((res && res.error) || "Could not join room " + roomCode, true);
          } else if (res.room) {
            lastRoom = res.room;
            showScreen("screenLobby");
            renderOnlineLobby(res.room);
          }
        });
      }
    } catch (e) {
      setOnlineStatus("Could not connect: " + ((e && e.message) || "error"), true);
    }
  }

  function renderOnlineLobby(room) {
    $("lobbyCode").textContent = room.code;
    $("inviteLink").value = inviteUrl(room.code);
    var players = room.players || [];
    var maxP = room.maxPlayers || 4;
    $("playerCount").textContent = players.length + " / " + maxP;

    var isHost = !!(myId && room.hostId && String(room.hostId) === String(myId));
    var rows = players.map(function (p, idx) {
      var name = p.displayName || p.username || "Player";
      var cls = idx % 4 === 1 ? " c1" : idx % 4 === 2 ? " c2" : idx % 4 === 3 ? " c3" : "";
      var you = p.id === myId ? '<span class="mp-you-tag">(you)</span>' : "";
      var host = p.isHost || (room.hostId && String(p.id) === String(room.hostId))
        ? '<span class="mp-host-tag">Host</span>'
        : "";
      var off = p.connected === false;
      return (
        '<div class="mp-roster-row">' +
          '<div class="mp-roster-player">' +
            '<div class="mp-avatar' + cls + '">' + esc(initials(name)) + "</div>" +
            '<div class="mp-player-info">' +
              '<div class="mp-player-name-line">' +
                '<span class="mp-player-name">' + esc(name) + "</span>" + you + host +
              "</div>" +
            "</div>" +
          "</div>" +
          '<span class="mp-state-label ' + (off ? "is-off" : "is-ready") + '"><span class="mp-state-dot"></span>' + (off ? "Offline" : "Connected") + "</span>" +
        "</div>"
      );
    });

    if (players.length < 2) {
      rows.push(
        '<div class="mp-roster-row is-empty">' +
          '<div class="mp-roster-player">' +
            '<div class="mp-avatar">?</div>' +
            '<div class="mp-player-info"><span class="mp-player-name" style="color:var(--site-muted);font-weight:600;">Waiting for another player…</span></div>' +
          "</div>" +
          '<span class="mp-state-label">Open slot</span>' +
        "</div>"
      );
    }
    $("lobbyPlayers").innerHTML = rows.join("");

    var roundsPerPlayer = (room.qpSettings && room.qpSettings.roundsPerPlayer) || 5;
    document.querySelectorAll("#lobbyRoundsGroup .mp-seg-btn").forEach(function (btn) {
      var r = Number(btn.getAttribute("data-rounds"));
      btn.classList.toggle("is-active", r === roundsPerPlayer);
      btn.disabled = !isHost;
    });

    var startBtn = $("btnStartOnline");
    startBtn.hidden = !isHost;
    startBtn.disabled = !(isHost && players.length >= 2);
    var statusEl = $("lobbyStatus");
    if (players.length < 2) {
      statusEl.textContent = "Need at least 2 players to start (" + players.length + " / 2 minimum)";
      statusEl.className = "mp-status";
    } else if (isHost) {
      statusEl.textContent = players.length + " players ready — press Start Game!";
      statusEl.className = "mp-status ok";
    } else {
      statusEl.textContent = players.length + " players in room — waiting for host to start…";
      statusEl.className = "mp-status ok";
    }
  }

  function setSamPose(poseKey, altText) {
    var img = $("samCharImg");
    if (!img) return;
    img.src = SAM_POSE[poseKey] || SAM_POSE.waiting;
    img.alt = altText || "Sam AI Assistant";
  }

  function setSamBubble(text, speakKey) {
    var el = $("samBubble");
    if (el) el.textContent = text;
    if (speakKey && speakKey !== lastSamAnnouncementKey) {
      lastSamAnnouncementKey = speakKey;
      speakText(text, false);
    }
  }

  function stopListening() {
    isListening = false;
    if (recognition) {
      try {
        recognition.abort();
      } catch (e) {}
      recognition = null;
    }
    syncMicUi();
  }

  function syncMicUi() {
    var micBtn = $("btnOnMic");
    var micLabel = $("onMicLabel");
    var statusEl = $("onMicStatus");
    if (!micBtn) return;
    if (!SpeechRecognition) {
      micBtn.disabled = true;
      if (micLabel) micLabel.textContent = "🎙️ Mic N/A";
      micBtn.title = "Voice input is not supported in this browser — please type your answer.";
      return;
    }
    micBtn.disabled = false;
    micBtn.classList.toggle("is-listening", isListening);
    if (micLabel) {
      micLabel.textContent = isListening ? "⏹ Stop Mic" : "🎙️ Speak";
    }
    if (statusEl && !isListening && statusEl.textContent === "Listening… speak clearly in English.") {
      statusEl.textContent = "";
    }
  }

  function renderOnlineGame(room) {
    var g = room.game;
    if (!g) return;

    if (g.phase === "finished" || room.status === "ended") {
      stopListening();
      var finKey = room.code + ":" + g.updatedAt;
      if (finKey !== finishedCelebratedKey) {
        finishedCelebratedKey = finKey;
        stopSpeech();
      }
      lastWinMode = "online";
      var rows = (g.scoreboard || []).map(function (s, idx) {
        return {
          name: s.name || "Player",
          score: s.score || 0,
          answered: s.answered || 0,
          skipped: s.skipped || 0,
          colorIdx: idx % 6,
        };
      });
      renderWinScreen(rows, "Online Question Pick-Up finished!");
      return;
    }

    showScreen("screenOnlinePlay");
    setOnError("");
    $("onHudCode").textContent = room.code;
    $("onRoundLabel").textContent = "Round " + g.round + " / " + g.roundsPerPlayer;

    var isMyTurn = !!(myId && g.currentPlayerId && String(g.currentPlayerId) === String(myId));
    var isHost = !!(myId && room.hostId && String(room.hostId) === String(myId));
    var activePlayer = (g.scoreboard || []).find(function (p) {
      return String(p.id) === String(g.currentPlayerId);
    });
    var activeName = activePlayer ? activePlayer.name : "Player";

    // Scoreboard Strip
    $("onPlayersStrip").innerHTML = (g.scoreboard || [])
      .map(function (p, idx) {
        var isCurr = String(p.id) === String(g.currentPlayerId);
        var isMe = myId && String(p.id) === String(myId);
        return (
          '<div class="qp-pchip' + (isCurr ? " is-active" : "") + (p.connected === false ? " is-off" : "") + '">' +
            '<span class="qp-pdot qp-c' + (idx % 6) + '">' + esc(initials(p.name)) + "</span>" +
            '<div class="qp-pchip-meta">' +
              '<span class="qp-pchip-name">' + esc(p.name) + (isMe ? " (you)" : "") + "</span>" +
              '<span class="qp-pchip-sub">' + p.turnsTaken + "/" + g.roundsPerPlayer + " turns · " + p.questionsRemaining + " left</span>" +
            "</div>" +
            '<span class="qp-pchip-score">' + p.score + "</span>" +
          "</div>"
        );
      })
      .join("");

    // Phase toggles
    $("onPickPhase").hidden = g.phase !== "pick";
    $("onAnswerPhase").hidden = g.phase !== "answering" && g.phase !== "checking";
    $("onReviewPhase").hidden = g.phase !== "reviewed";

    if (g.phase !== "answering" && isListening) {
      stopListening();
    }

    if (g.phase === "pick") {
      activeQuestionKey = "";
      setSamPose("waiting", "Sam waiting for card pick");
      if (isMyTurn) {
        $("onPickTurnBanner").textContent = "Your Turn!";
        $("onPickSub").textContent = "Tap below to pick a question card you haven't answered yet.";
        $("btnOnPick").hidden = false;
        $("btnOnPick").disabled = false;
        setSamBubble("It's your turn, " + activeName + "! Pick a question card.", "pick:" + g.round + ":" + g.currentPlayerId);
      } else {
        $("onPickTurnBanner").textContent = activeName + "'s Turn";
        $("onPickSub").textContent = "Waiting for " + activeName + " to pick a question card…";
        $("btnOnPick").hidden = true;
        setSamBubble("Waiting for " + activeName + " to pick a question card.", "pick-wait:" + g.round + ":" + g.currentPlayerId);
      }
    } else if (g.phase === "answering" || g.phase === "checking") {
      var q = g.currentQuestion || { id: 0, q: "", tenseHint: "" };
      var qKey = g.round + ":" + g.currentPlayerId + ":" + q.id;
      if (qKey !== activeQuestionKey) {
        activeQuestionKey = qKey;
        lastInputMode = "text";
        if ($("onAnswerInput")) $("onAnswerInput").value = "";
        if ($("onMicStatus")) $("onMicStatus").textContent = "";
      }

      $("onTurnPlayerChip").textContent = isMyTurn ? "Your Turn" : activeName + "'s Turn";
      $("onQuestionCue").textContent = q.tenseHint || "Speaking & Grammar";
      $("onQuestionText").textContent = q.q || "";

      var isChecking = g.phase === "checking";
      $("onComposer").hidden = !isMyTurn || isChecking;
      $("onSpectatorWait").hidden = isMyTurn || isChecking;
      $("onCheckingBox").hidden = !isChecking;

      if (isChecking) {
        setSamPose("thinking", "Sam is checking the answer");
        $("onCheckingText").textContent = "Sam is checking " + activeName + "'s answer…";
        setSamBubble("Hmm… let me check your grammar carefully!", "checking:" + qKey);
      } else {
        setSamPose("asking", "Sam reading the question");
        if (isMyTurn) {
          syncMicUi();
          $("btnOnSubmit").disabled = false;
          $("btnOnSkip").disabled = false;
          setSamBubble(q.q + " — Write your answer or tap Speak!", "ask:" + qKey);
        } else {
          $("onSpectatorText").textContent = "Waiting for " + activeName + " to write or speak an answer…";
          setSamBubble(activeName + "'s question is: " + q.q, "ask-spec:" + qKey);
        }
      }
    } else if (g.phase === "reviewed" && g.lastReview) {
      var rev = g.lastReview;
      var revKey = "rev:" + g.round + ":" + rev.playerId + ":" + rev.questionId + ":" + g.updatedAt;
      var banner = $("onVerdictBanner");
      if (rev.skipped) {
        banner.className = "qp-verdict-banner is-skipped";
        $("onVerdictTitle").textContent = "Couldn't Answer · 0 pts";
        $("onVerdictMeta").textContent = rev.playerName;
        setSamPose("picking", "Sam showing a model example");
      } else if (rev.accepted) {
        banner.className = "qp-verdict-banner is-accepted";
        $("onVerdictTitle").textContent = "Accepted · +1 pt";
        $("onVerdictMeta").textContent = rev.playerName;
        setSamPose("success", "Sam celebrating correct answer");
      } else {
        banner.className = "qp-verdict-banner is-rejected";
        $("onVerdictTitle").textContent = "Needs Correction · 0 pts";
        $("onVerdictMeta").textContent = rev.playerName;
        setSamPose("picking", "Sam pointing out grammar tips");
      }

      if (revKey !== lastSamAnnouncementKey) {
        if (rev.accepted) sfx("ok");
        else if (rev.skipped) sfx("skip");
        else sfx("bad");
      }

      $("onReviewQuestion").textContent = rev.question || "";
      if (rev.skipped) {
        $("onReviewStudentQuote").hidden = true;
      } else {
        $("onReviewStudentQuote").hidden = false;
        $("onReviewInputTag").textContent = rev.inputMode === "voice" ? "🎙️ Spoken answer" : "⌨️ Typed answer";
        $("onReviewAnswerText").textContent = rev.answerText || "";
      }

      var mistakes = Array.isArray(rev.mistakes) ? rev.mistakes : [];
      var mBlock = $("onMistakesBlock");
      var mList = $("onMistakesList");
      if (mistakes.length > 0) {
        mBlock.hidden = false;
        mList.innerHTML = mistakes
          .map(function (m) {
            var wrongHtml = m.wrong
              ? '<span class="qp-diff-wrong">' + esc(m.wrong) + '</span> <span aria-hidden="true">→</span> '
              : "";
            var fixHtml = m.fix ? '<span class="qp-diff-fix">' + esc(m.fix) + "</span>" : "";
            var diffRow = wrongHtml || fixHtml ? '<div class="qp-mistake-diff">' + wrongHtml + fixHtml + "</div>" : "";
            return (
              '<li class="qp-mistake-item">' +
                '<span class="qp-mistake-issue">' + esc(m.issue || "Grammar / wording") + "</span>" +
                diffRow +
                (m.explanation ? '<p class="qp-mistake-why">' + esc(m.explanation) + "</p>" : "") +
              "</li>"
            );
          })
          .join("");
      } else {
        mBlock.hidden = true;
        mList.innerHTML = "";
      }

      if (rev.correctedAnswer) {
        $("onCorrectionBox").hidden = false;
        $("onCorrectionText").textContent = rev.correctedAnswer;
      } else {
        $("onCorrectionBox").hidden = true;
      }

      var canNext = isMyTurn || isHost;
      var allDoneSoon = (g.scoreboard || []).every(function (p) {
        return p.turnsTaken >= g.roundsPerPlayer;
      });
      $("btnOnNextTurn").hidden = !canNext;
      $("btnOnNextTurn").disabled = false;
      $("btnOnNextTurn").textContent = allDoneSoon ? "See Final Results →" : "Next Turn →";
      $("onWaitNextText").hidden = canNext;
      $("onWaitNextText").textContent = "Waiting for " + activeName + " or the host to continue…";

      var samMsg = rev.summary || (rev.accepted ? "Great answer!" : "Let's fix that for next time.");
      if (!rev.accepted && !rev.skipped && mistakes.length > 0 && mistakes[0].explanation) {
        samMsg += " " + mistakes[0].explanation;
      }
      setSamBubble(samMsg, revKey);
    }

    // Compact recent turn history
    var hist = Array.isArray(g.history) ? g.history : [];
    if (hist.length > 0) {
      $("onHistoryWrap").hidden = false;
      $("onHistoryList").innerHTML = hist
        .slice(0, 6)
        .map(function (item) {
          var cls = item.skipped ? "skip" : item.accepted ? "ok" : "bad";
          var txt = item.skipped ? "Skipped" : item.accepted ? "✓ +1" : "✕ 0";
          return (
            '<div class="qp-hist-row">' +
              "<strong>" + esc(item.playerName) + "</strong>" +
              '<span class="qp-hist-q">' + esc(item.question) + "</span>" +
              '<span class="qp-hist-badge ' + cls + '">' + txt + "</span>" +
            "</div>"
          );
        })
        .join("");
    } else {
      $("onHistoryWrap").hidden = true;
    }
  }

  // Online Lobby & Play Events
  $("btnCreateRoom").addEventListener("click", function () {
    if (!socket || !socket.connected) {
      setOnlineStatus("Still connecting to server…", true);
      return;
    }
    sfx("click");
    $("btnCreateRoom").disabled = true;
    $("btnCreateRoom").textContent = "Creating…";
    socket.emit("room:create", { gameType: "question-pickup" }, function (res) {
      $("btnCreateRoom").disabled = false;
      $("btnCreateRoom").textContent = "Create room";
      if (!res || !res.ok) {
        setOnlineStatus((res && res.error) || "Could not create room", true);
      } else if (res.room) {
        lastRoom = res.room;
        showScreen("screenLobby");
        renderOnlineLobby(res.room);
      }
    });
  });

  function doJoinRoom() {
    var code = String($("joinCodeInput").value || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (code.length < 4) {
      setOnlineStatus("Enter a valid room code.", true);
      $("joinCodeInput").focus();
      return;
    }
    if (!socket || !socket.connected) {
      setOnlineStatus("Still connecting to server…", true);
      return;
    }
    sfx("click");
    $("btnJoinRoom").disabled = true;
    $("btnJoinRoom").textContent = "Joining…";
    socket.emit("room:join", { code: code }, function (res) {
      $("btnJoinRoom").disabled = false;
      $("btnJoinRoom").textContent = "Join room";
      if (!res || !res.ok) {
        setOnlineStatus((res && res.error) || "Could not join room", true);
      } else if (res.room) {
        lastRoom = res.room;
        showScreen("screenLobby");
        renderOnlineLobby(res.room);
      }
    });
  }

  $("btnJoinRoom").addEventListener("click", doJoinRoom);
  $("joinCodeInput").addEventListener("keydown", function (e) {
    if (e.key === "Enter") doJoinRoom();
  });

  $("btnLeaveRoom").addEventListener("click", function () {
    sfx("click");
    if (socket && socket.connected) socket.emit("room:leave");
    lastRoom = null;
    showScreen("screenSetup");
  });

  $("btnCopyCode").addEventListener("click", function () {
    var code = $("lobbyCode").textContent;
    if (navigator.clipboard && code) {
      navigator.clipboard.writeText(code).catch(function () {});
      this.textContent = "Copied!";
      var self = this;
      setTimeout(function () { self.textContent = "Copy code"; }, 1400);
    }
  });

  $("btnCopyLink").addEventListener("click", function () {
    var val = $("inviteLink").value;
    if (navigator.clipboard && val) {
      navigator.clipboard.writeText(val).catch(function () {});
      this.textContent = "Copied!";
      var self = this;
      setTimeout(function () { self.textContent = "Copy link"; }, 1400);
    }
  });

  document.querySelectorAll("#lobbyRoundsGroup .mp-seg-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (!socket || !socket.connected || btn.disabled) return;
      sfx("click");
      var r = Number(btn.getAttribute("data-rounds")) || 5;
      socket.emit("qp:settings", { roundsPerPlayer: r });
    });
  });

  $("btnStartOnline").addEventListener("click", function () {
    if (!socket || !socket.connected) return;
    sfx("click");
    $("btnStartOnline").disabled = true;
    var activeSeg = document.querySelector("#lobbyRoundsGroup .mp-seg-btn.is-active");
    var roundsPerPlayer = activeSeg ? Number(activeSeg.getAttribute("data-rounds")) : 5;
    socket.emit("qp:start", { roundsPerPlayer: roundsPerPlayer }, function (res) {
      if (!res || !res.ok) {
        $("btnStartOnline").disabled = false;
        if ($("lobbyStatus")) {
          $("lobbyStatus").textContent = (res && res.error) || "Could not start";
          $("lobbyStatus").className = "mp-status error";
        }
      }
    });
  });

  $("btnExitOnline").addEventListener("click", function () {
    stopSpeech();
    stopListening();
    if (socket && socket.connected) socket.emit("room:leave");
    lastRoom = null;
    showScreen("screenSetup");
  });

  $("btnOnPick").addEventListener("click", function () {
    if (!socket || !socket.connected) return;
    $("btnOnPick").disabled = true;
    sfx("pick");
    socket.emit("qp:pick", {}, function (res) {
      if (!res || !res.ok) {
        $("btnOnPick").disabled = false;
        setOnError((res && res.error) || "Could not pick a question");
      }
    });
  });

  $("onAnswerInput").addEventListener("input", function () {
    if (!String(this.value || "").trim()) {
      lastInputMode = "text";
    }
  });

  $("btnOnMic").addEventListener("click", function () {
    if (!SpeechRecognition) return;
    if (isListening && recognition) {
      try { recognition.stop(); } catch (e) {}
      return;
    }
    try {
      stopSpeech();
      if (recognition) {
        try { recognition.abort(); } catch (e) {}
      }
      var rec = new SpeechRecognition();
      recognition = rec;
      rec.lang = "en-US";
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      rec.continuous = false;

      var baseText = String($("onAnswerInput").value || "").trim();
      isListening = true;
      syncMicUi();
      $("onMicStatus").textContent = "Listening… speak clearly in English.";

      rec.onresult = function (event) {
        var finalChunk = "";
        var interimChunk = "";
        for (var i = event.resultIndex; i < event.results.length; i++) {
          var tr = (event.results[i][0] && event.results[i][0].transcript) || "";
          if (event.results[i].isFinal) finalChunk += tr;
          else interimChunk += tr;
        }
        var combined = (baseText ? baseText + " " : "") + (finalChunk || interimChunk).trim();
        $("onAnswerInput").value = combined.trim();
        if (finalChunk.trim()) {
          lastInputMode = "voice";
          baseText = $("onAnswerInput").value;
        } else if (interimChunk.trim()) {
          lastInputMode = "voice";
        }
      };

      rec.onerror = function (ev) {
        isListening = false;
        recognition = null;
        syncMicUi();
        if (ev && ev.error === "not-allowed") {
          $("onMicStatus").textContent = "Microphone permission blocked — please type your answer.";
        } else if (ev && ev.error !== "aborted") {
          $("onMicStatus").textContent = "Didn't catch that. Try again or type below.";
        }
      };

      rec.onend = function () {
        isListening = false;
        recognition = null;
        syncMicUi();
        if ($("onAnswerInput").value.trim() && lastInputMode === "voice") {
          $("onMicStatus").textContent = "Voice captured! Edit if needed or tap Check with Sam.";
        }
      };

      rec.start();
    } catch (e) {
      isListening = false;
      syncMicUi();
    }
  });

  $("btnOnSubmit").addEventListener("click", function () {
    if (!socket || !socket.connected) return;
    if (isListening && recognition) {
      try { recognition.stop(); } catch (e) {}
    }
    var txt = String($("onAnswerInput").value || "").trim();
    if (!txt) {
      setOnError("Write or speak your answer first.");
      $("onAnswerInput").focus();
      return;
    }
    setOnError("");
    $("btnOnSubmit").disabled = true;
    $("btnOnSkip").disabled = true;
    socket.emit("qp:submit", { answerText: txt, inputMode: lastInputMode }, function (res) {
      if (!res || !res.ok) {
        $("btnOnSubmit").disabled = false;
        $("btnOnSkip").disabled = false;
        setOnError((res && res.error) || "Could not check answer right now.");
      }
    });
  });

  $("btnOnSkip").addEventListener("click", function () {
    if (!socket || !socket.connected) return;
    if (isListening && recognition) {
      try { recognition.stop(); } catch (e) {}
    }
    setOnError("");
    $("btnOnSubmit").disabled = true;
    $("btnOnSkip").disabled = true;
    socket.emit("qp:skip", {}, function (res) {
      if (!res || !res.ok) {
        $("btnOnSubmit").disabled = false;
        $("btnOnSkip").disabled = false;
        setOnError((res && res.error) || "Could not skip turn.");
      }
    });
  });

  $("btnOnNextTurn").addEventListener("click", function () {
    if (!socket || !socket.connected) return;
    stopSpeech();
    $("btnOnNextTurn").disabled = true;
    socket.emit("qp:next", {}, function (res) {
      if (!res || !res.ok) {
        $("btnOnNextTurn").disabled = false;
        setOnError((res && res.error) || "Could not continue");
      }
    });
  });

  $("btnOnListenQuestion").addEventListener("click", function () {
    var q = lastRoom && lastRoom.game && lastRoom.game.currentQuestion;
    if (q && q.q) speakText(q.q, true);
  });

  $("btnListenCorrection").addEventListener("click", function () {
    var rev = lastRoom && lastRoom.game && lastRoom.game.lastReview;
    if (rev && rev.correctedAnswer) speakText(rev.correctedAnswer, true);
  });

  $("btnSamReplay").addEventListener("click", function () {
    var txt = lastSamSpokenText || ($("samBubble") && $("samBubble").textContent);
    if (txt) speakText(txt, true);
  });

  $("btnSamVoice").addEventListener("click", function () {
    voiceOn = !voiceOn;
    try {
      localStorage.setItem(VOICE_KEY, voiceOn ? "1" : "0");
    } catch (e) {}
    syncVoiceButtons();
    if (!voiceOn) stopSpeech();
  });

  $("btnSamSpeed").addEventListener("click", function () {
    slowSpeed = !slowSpeed;
    syncVoiceButtons();
  });

  $("btnMuteOff").addEventListener("click", toggleMute);
  $("btnMuteOn").addEventListener("click", toggleMute);

  // ── Init ────────────────────────────────────────────────────────────
  var yr = $("year");
  if (yr) yr.textContent = new Date().getFullYear();

  syncMuteButtons();
  syncVoiceButtons();
  renderOfflineNameInputs();
  showScreen("screenSetup");
  applySetupMode(activeMode);
})();
