/* Say & Snap! — Voice Pronunciation Game (AEF Starter Unit 3A · Small Things)
 * Real microphone SpeechRecognition + AudioContext volume meter + real MP3 audio.
 * Zero robotic speechSynthesis! */
(function () {
  "use strict";

  var GAME_ID = "aef-starter-3a-say-and-snap";
  var UNIT_LABEL = "AEF Starter · Unit 3A";
  var TITLE = "Say & Snap!";

  /* Exact Small Things vocabulary, real CDN images & MP3 audio from Unit 3A */
  var ITEMS = [
    { id: "cellphone",   word: "a cell phone",  bare: "cell phone",  ipa: "/ə ˈsel foʊn/",      aliases: ["cellphone", "cell phone", "phone", "a phone", "mobile"], audio: "https://cdn.imgurl.ir/uploads/l582776_cellphone.mp3",   image: "https://cdn.imgurl.ir/uploads/y766894_a_cell_phone_1.png" },
    { id: "newspaper",   word: "a newspaper",   bare: "newspaper",   ipa: "/ə ˈnuzpeɪpər/",     aliases: ["newspaper", "news paper", "paper"],                      audio: "https://cdn.imgurl.ir/uploads/t562234_newspaper.mp3",   image: "https://cdn.imgurl.ir/uploads/m25347_a_newspaper_1.png" },
    { id: "key",         word: "a key",         bare: "key",         ipa: "/ə kiː/",            aliases: ["key", "keys", "ki", "kee"],                              audio: "https://cdn.imgurl.ir/uploads/b438206_key.mp3",         image: "https://cdn.imgurl.ir/uploads/r0663_a_key_1.png" },
    { id: "credit-card", word: "a credit card", bare: "credit card", ipa: "/ə ˈkredɪt kɑːrd/",  aliases: ["credit card", "creditcard", "card"],                     audio: "https://cdn.imgurl.ir/uploads/e878515_credit-card.mp3", image: "https://cdn.imgurl.ir/uploads/c836363_a_credit_card_1.png" },
    { id: "camera",      word: "a camera",      bare: "camera",      ipa: "/ə ˈkæmrə/",         aliases: ["camera", "kamra"],                                       audio: "https://cdn.imgurl.ir/uploads/q357436_camera.mp3",      image: "https://cdn.imgurl.ir/uploads/22726_a_camera_1.png" },
    { id: "umbrella",    word: "an umbrella",   bare: "umbrella",    ipa: "/ən ʌmˈbrelə/",      aliases: ["umbrella", "an umbrella", "a umbrella"],                 audio: "https://cdn.imgurl.ir/uploads/p997348_umbrella.mp3",    image: "https://cdn.imgurl.ir/uploads/a45664_an_umbrella_1.png" },
    { id: "passport",    word: "a passport",    bare: "passport",    ipa: "/ə ˈpæspɔːrt/",      aliases: ["passport", "pass port"],                                 audio: "https://cdn.imgurl.ir/uploads/t119646_pport.mp3",       image: "https://cdn.imgurl.ir/uploads/q11632_pport_1.png" },
    { id: "charger",     word: "a charger",     bare: "charger",     ipa: "/ə ˈtʃɑːrdʒər/",     aliases: ["charger", "charge her", "phone charger"],                audio: "https://cdn.imgurl.ir/uploads/w128819_charger.mp3",     image: "https://cdn.imgurl.ir/uploads/e590817_charger_1.png" },
    { id: "photo",       word: "a photo",       bare: "photo",       ipa: "/ə ˈfoʊtoʊ/",        aliases: ["photo", "foto", "photos", "picture"],                    audio: "https://cdn.imgurl.ir/uploads/s457565_photo.mp3",       image: "https://cdn.imgurl.ir/uploads/c513843_a_photo_1.png" },
    { id: "glasses",     word: "glasses",       bare: "glasses",     ipa: "/ˈɡlæsɪz/",          aliases: ["glasses", "sunglasses", "sun glasses", "glass"],         audio: "https://cdn.imgurl.ir/uploads/r73308_gles.mp3",         image: "https://cdn.imgurl.ir/uploads/t135626_sungles_1.png" },
    { id: "notebook",    word: "a notebook",    bare: "notebook",    ipa: "/ə ˈnoʊtbʊk/",       aliases: ["notebook", "note book"],                                 audio: "https://cdn.imgurl.ir/uploads/u905875_notebook.mp3",    image: "https://cdn.imgurl.ir/uploads/c529991_a_notebook_1.png" },
    { id: "pencil",      word: "a pencil",      bare: "pencil",      ipa: "/ə ˈpensl/",         aliases: ["pencil", "pencils"],                                     audio: "https://cdn.imgurl.ir/uploads/l326640_pencil.mp3",      image: "https://cdn.imgurl.ir/uploads/h677030_a_pencil_1.png" },
    { id: "wallet",      word: "a wallet",      bare: "wallet",      ipa: "/ə ˈwɑːlɪt/",        aliases: ["wallet", "wallets"],                                     audio: "https://cdn.imgurl.ir/uploads/v793231_wallet.mp3",      image: "https://cdn.imgurl.ir/uploads/z327768_a_wallet_1.png" },
    { id: "tablet",      word: "a tablet",      bare: "tablet",      ipa: "/ə ˈtæblət/",        aliases: ["tablet", "tablets", "ipad"],                             audio: "https://cdn.imgurl.ir/uploads/g87260_tablet.mp3",       image: "https://cdn.imgurl.ir/uploads/c08067_a_tablet_1.png" },
    { id: "watch",       word: "a watch",       bare: "watch",       ipa: "/ə wɑːtʃ/",          aliases: ["watch", "watches", "wristwatch"],                        audio: "https://cdn.imgurl.ir/uploads/y85649_watch.mp3",        image: "https://cdn.imgurl.ir/uploads/y08797_a_watch_1.png" }
  ];

  var SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  var app = document.getElementById("game-app");
  if (!app) return;

  var phase = "start"; // start | play | done
  var mode = "snap";   // snap | jump
  var roundSize = 8;
  var deck = [];
  var idx = 0;
  var score = 0;
  var streak = 0;
  var skipped = 0;
  var snapped = false;
  var listening = false;
  var recognition = null;
  var micStream = null;
  var meterCtx = null;
  var analyser = null;
  var meterRaf = 0;
  var currentAudio = null;
  var sfxCtx = null;
  var heardMsg = "Tap the mic and say the word!";
  var heardKind = "";
  var micError = "";

  /* ── Helpers ───────────────────────────────────────────── */
  function esc(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function norm(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function stripArticle(s) {
    return norm(s).replace(/^(a|an|the|it is|it s|its|this is)\s+/g, "").trim();
  }

  function levenshtein(a, b) {
    var m = a.length, n = b.length;
    if (!m) return n;
    if (!n) return m;
    var dp = [];
    for (var i = 0; i <= m; i++) {
      dp[i] = [i];
      for (var j = 1; j <= n; j++) dp[i][j] = i === 0 ? j : 0;
    }
    for (var r = 1; r <= m; r++) {
      for (var c = 1; c <= n; c++) {
        dp[r][c] = Math.min(
          dp[r - 1][c] + 1,
          dp[r][c - 1] + 1,
          dp[r - 1][c - 1] + (a[r - 1] === b[c - 1] ? 0 : 1)
        );
      }
    }
    return dp[m][n];
  }

  function matchesTarget(transcript, item) {
    var clean = norm(transcript);
    if (!clean) return false;
    var bareSpoken = stripArticle(clean);
    var targets = [item.bare, norm(item.word)].concat(item.aliases || []);
    for (var i = 0; i < targets.length; i++) {
      var t = norm(targets[i]);
      if (!t) continue;
      if (clean === t || bareSpoken === t || clean.indexOf(t) !== -1) return true;
    }
    // Check fuzzy distance against spoken phrase and individual words
    var maxDist = item.bare.length >= 7 ? 2 : 1;
    if (item.bare.indexOf(" ") === -1) {
      var parts = bareSpoken.split(" ");
      for (var p = 0; p < parts.length; p++) {
        if (parts[p].length >= 2 && levenshtein(parts[p], item.bare) <= maxDist) return true;
      }
    } else if (levenshtein(bareSpoken, item.bare) <= 2) {
      return true;
    }
    return false;
  }

  /* ── Sound Effects (light Web Audio chimes) ────────────── */
  function playTone(f, dur, type, gain, delay) {
    try {
      if (!sfxCtx) sfxCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (sfxCtx.state === "suspended") sfxCtx.resume().catch(function () {});
      var t = sfxCtx.currentTime + (delay || 0);
      var o = sfxCtx.createOscillator();
      var g = sfxCtx.createGain();
      o.type = type || "triangle";
      o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain || 0.1, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(sfxCtx.destination);
      o.start(t); o.stop(t + dur + 0.02);
    } catch (e) {}
  }

  function sfxSnap() {
    playTone(523.25, 0.09, "triangle", 0.11, 0);
    playTone(659.25, 0.11, "triangle", 0.1, 0.06);
    playTone(783.99, 0.14, "sine", 0.1, 0.12);
    playTone(1046.5, 0.24, "sine", 0.09, 0.18);
  }

  function sfxWin() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach(function (f, i) {
      playTone(f, 0.2, "triangle", 0.1, i * 0.08);
    });
  }

  function sfxTap() { playTone(620, 0.05, "triangle", 0.06, 0); }

  /* ── Audio Speed & Real Word MP3 Playback ──────────────── */
  function getRate() {
    return (window.MSVoice && window.MSVoice.getRate) ? window.MSVoice.getRate() : 1;
  }

  function speedBtnHTML() {
    var r = getRate();
    var label = r === 1 ? "1×" : r + "×";
    var cls = "ss-speed-btn" + (r < 1 ? " is-slow" : (r > 1 ? " is-fast" : ""));
    return '<button type="button" class="' + cls + '" id="ss-speed" title="Audio speed" aria-label="Change audio speed">' + label + "</button>";
  }

  function stopWordAudio() {
    if (currentAudio) {
      try { currentAudio.pause(); currentAudio.currentTime = 0; } catch (e) {}
      currentAudio = null;
    }
    var btn = document.getElementById("ss-hear");
    if (btn) btn.classList.remove("is-playing");
  }

  function playWordAudio() {
    var item = deck[idx];
    if (!item || !item.audio) return;
    stopWordAudio();
    var btn = document.getElementById("ss-hear");
    try {
      var a = new Audio(item.audio);
      if (window.MSVoice && window.MSVoice.applyRate) {
        window.MSVoice.applyRate(a);
      } else {
        a.preservesPitch = true;
        a.playbackRate = getRate();
      }
      currentAudio = a;
      if (btn) btn.classList.add("is-playing");
      var done = function () {
        if (currentAudio === a) currentAudio = null;
        var b = document.getElementById("ss-hear");
        if (b) b.classList.remove("is-playing");
      };
      a.onended = done;
      a.onerror = done;
      var p = a.play();
      if (p && p.catch) p.catch(done);
    } catch (e) {
      if (btn) btn.classList.remove("is-playing");
    }
  }

  /* ── Microphone Energy Meter (for Jump & pulse feedback) ─ */
  function startMeter() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
    if (micStream) { loopMeter(); return; }
    navigator.mediaDevices.getUserMedia({ audio: true })
      .then(function (stream) {
        if (!listening) {
          stream.getTracks().forEach(function (t) { t.stop(); });
          return;
        }
        micStream = stream;
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        meterCtx = new AC();
        var src = meterCtx.createMediaStreamSource(stream);
        analyser = meterCtx.createAnalyser();
        analyser.fftSize = 256;
        src.connect(analyser);
        loopMeter();
      })
      .catch(function () {});
  }

  function loopMeter() {
    if (!analyser || !listening) return;
    var data = new Uint8Array(analyser.frequencyBinCount);
    var tick = function () {
      if (!listening || !analyser) return;
      analyser.getByteFrequencyData(data);
      var sum = 0;
      for (var i = 0; i < data.length; i++) sum += data[i];
      var avg = sum / data.length;
      var level = Math.min(1, avg / 55);

      var micBtn = document.getElementById("ss-mic");
      if (micBtn) {
        micBtn.style.setProperty("--mic-scale", (1.06 + level * 0.42).toFixed(3));
        micBtn.style.setProperty("--mic-alpha", (0.25 + level * 0.7).toFixed(3));
      }

      if (mode === "jump" && !snapped) {
        var wrap = document.getElementById("ss-token-wrap");
        if (wrap) {
          var lift = Math.round(level * 48);
          wrap.style.transform = "translateY(-" + lift + "px)";
        }
      }
      meterRaf = requestAnimationFrame(tick);
    };
    cancelAnimationFrame(meterRaf);
    meterRaf = requestAnimationFrame(tick);
  }

  function stopMeter() {
    cancelAnimationFrame(meterRaf);
    meterRaf = 0;
    if (micStream) {
      micStream.getTracks().forEach(function (t) { t.stop(); });
      micStream = null;
    }
    if (meterCtx) {
      try { meterCtx.close(); } catch (e) {}
      meterCtx = null;
    }
    analyser = null;
    var wrap = document.getElementById("ss-token-wrap");
    if (wrap && !snapped) wrap.style.transform = "";
  }

  /* ── Speech Recognition ────────────────────────────────── */
  function stopListening() {
    listening = false;
    if (recognition) {
      try { recognition.onend = null; recognition.stop(); } catch (e) {}
      recognition = null;
    }
    stopMeter();
    paintMicState();
  }

  function startListening() {
    if (snapped || phase !== "play") return;
    if (!SR) {
      micError = "Your browser doesn't support live mic recognition — tap Hear it to practice, or use Chrome / Edge / Safari.";
      setHeard(micError, "warn");
      return;
    }
    stopWordAudio();
    stopListening();
    micError = "";
    listening = true;
    setHeard("Listening… say “" + deck[idx].bare + "”", "live");
    paintMicState();
    startMeter();

    try {
      var rec = new SR();
      rec.lang = "en-US";
      rec.interimResults = true;
      rec.continuous = true;
      rec.maxAlternatives = 3;

      rec.onresult = function (e) {
        if (snapped || phase !== "play") return;
        var item = deck[idx];
        for (var i = e.resultIndex; i < e.results.length; i++) {
          var res = e.results[i];
          var best = "";
          for (var j = 0; j < res.length; j++) {
            var alt = res[j].transcript || "";
            if (!best) best = alt;
            if (matchesTarget(alt, item)) {
              triggerSnap(alt.trim());
              return;
            }
          }
          if (best.trim()) {
            setHeard("Heard: “" + best.trim() + "” — try “" + item.bare + "”", res.isFinal ? "warn" : "live");
            if (res.isFinal) {
              var tok = document.getElementById("ss-token");
              if (tok) {
                tok.classList.remove("is-shake");
                void tok.offsetWidth;
                tok.classList.add("is-shake");
              }
            }
          }
        }
      };

      rec.onerror = function (e) {
        var code = e && e.error ? e.error : "";
        if (code === "not-allowed" || code === "service-not-allowed") {
          micError = "Microphone blocked — allow mic access in your browser bar.";
          stopListening();
          setHeard(micError, "warn");
        } else if (code === "no-speech" && listening && !snapped) {
          setHeard("Didn't catch that — speak a bit louder!", "warn");
        }
      };

      rec.onend = function () {
        if (listening && !snapped && phase === "play") {
          try { rec.start(); } catch (err) {
            listening = false;
            stopMeter();
            paintMicState();
          }
        }
      };

      recognition = rec;
      rec.start();
    } catch (err) {
      listening = false;
      stopMeter();
      setHeard("Couldn't start the microphone — try tapping the mic again.", "warn");
      paintMicState();
    }
  }

  function paintMicState() {
    var btn = document.getElementById("ss-mic");
    var cap = document.getElementById("ss-mic-cap");
    var slot = document.getElementById("ss-slot");
    if (btn) btn.classList.toggle("is-listening", listening);
    if (cap) {
      cap.textContent = listening ? "Listening… tap to stop" : "Tap mic to speak";
      cap.classList.toggle("is-live", listening);
    }
    if (slot) slot.classList.toggle("is-listening", listening && !snapped);
  }

  function setHeard(text, kind) {
    heardMsg = text;
    heardKind = kind || "";
    var el = document.getElementById("ss-heard");
    if (!el) return;
    el.textContent = text;
    el.className = "ss-heard" + (kind ? " is-" + kind : "");
  }

  /* ── Burst confetti & Snap lock! ───────────────────────── */
  function spawnBurst() {
    var arena = document.getElementById("ss-arena");
    if (!arena) return;
    var colors = ["#7c3aed", "#ec4899", "#22c55e", "#f59e0b", "#38bdf8", "#facc15"];
    var layer = document.createElement("div");
    layer.className = "ss-burst";
    for (var i = 0; i < 20; i++) {
      var p = document.createElement("i");
      var ang = (i / 20) * Math.PI * 2;
      var dist = 56 + Math.random() * 72;
      p.style.setProperty("--tx", Math.round(Math.cos(ang) * dist) + "px");
      p.style.setProperty("--ty", Math.round(Math.sin(ang) * dist) + "px");
      p.style.background = colors[i % colors.length];
      layer.appendChild(p);
    }
    arena.appendChild(layer);
    setTimeout(function () { if (layer.parentNode) layer.parentNode.removeChild(layer); }, 850);
  }

  function triggerSnap(spokenText) {
    if (snapped) return;
    snapped = true;
    stopListening();
    stopWordAudio();
    score += 1;
    streak += 1;
    sfxSnap();

    var tok = document.getElementById("ss-token");
    var slot = document.getElementById("ss-slot");
    var slotLabel = document.getElementById("ss-slot-label");
    var streakEl = document.getElementById("ss-streak");
    if (tok) tok.classList.add(mode === "jump" ? "is-snapping-up" : "is-snapping-down");
    if (slot) slot.classList.add("is-locked");
    if (slotLabel) slotLabel.textContent = "✓ " + deck[idx].bare;
    if (streakEl) streakEl.textContent = streak >= 2 ? "🔥 x" + streak : "";
    setHeard("✓ Nailed it! “" + spokenText + "”", "ok");
    spawnBurst();

    setTimeout(advance, 950);
  }

  function skipWord() {
    if (snapped) return;
    var item = deck[idx];
    stopListening();
    stopWordAudio();
    sfxTap();
    skipped += 1;
    streak = 0;
    if (window.MSMistakes && window.MSMistakes.record) {
      window.MSMistakes.record({
        gameId: GAME_ID,
        gameTitle: TITLE,
        unit: UNIT_LABEL,
        prompt: "Pronounce this small thing: " + item.ipa,
        answer: item.bare,
        accepted: [item.bare, item.word].concat(item.aliases || []),
        hint: "Tap Hear answer to listen naturally and try again."
      });
    }
    advance();
  }

  function advance() {
    if (idx < deck.length - 1) {
      idx += 1;
      snapped = false;
      heardMsg = "Tap the mic and say “" + deck[idx].bare + "”";
      heardKind = "";
      render();
    } else {
      finishGame();
    }
  }

  function starsFromScore() {
    var ratio = deck.length ? score / deck.length : 0;
    if (ratio >= 0.9) return 3;
    if (ratio >= 0.6) return 2;
    if (score > 0) return 1;
    return 0;
  }

  function finishGame() {
    phase = "done";
    stopListening();
    stopWordAudio();
    var stars = starsFromScore();
    try {
      if (window.LAStars) {
        LAStars.recordPlay(GAME_ID);
        if (stars > 0) LAStars.save(GAME_ID, stars);
      }
      if (window.LAFinish && typeof LAFinish.show === "function") {
        setTimeout(function () {
          LAFinish.show({
            gameId: GAME_ID,
            score: score,
            total: deck.length,
            stars: stars,
            onAgain: startGame,
            backHref: "../",
            save: false
          });
        }, 420);
      }
    } catch (e) {}
    sfxWin();
    render();
  }

  function startGame() {
    sfxTap();
    stopListening();
    stopWordAudio();
    deck = shuffle(ITEMS).slice(0, roundSize);
    idx = 0;
    score = 0;
    streak = 0;
    skipped = 0;
    snapped = false;
    phase = "play";
    heardMsg = "Tap the mic and say “" + deck[0].bare + "”";
    heardKind = "";
    render();
  }

  /* ── Renderers ─────────────────────────────────────────── */
  function topbarHTML(countText, pct) {
    return (
      '<header class="ss-top">' +
        '<a class="ss-icon-btn" href="../" aria-label="Back to Unit 3A games">' +
          '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M15.4 4.6 8 12l7.4 7.4 1.4-1.4L10.8 12l6-6z"/></svg>' +
        "</a>" +
        '<div class="ss-top-mid">' +
          '<span class="ss-kicker">' + UNIT_LABEL + "</span>" +
          '<span class="ss-title">' + TITLE + "</span>" +
        "</div>" +
        '<span class="ss-streak" id="ss-streak">' + (streak >= 2 ? "🔥 x" + streak : "") + "</span>" +
        speedBtnHTML() +
        (countText ? '<span class="ss-count">' + countText + "</span>" : "") +
      "</header>" +
      '<div class="ss-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(pct) + '">' +
        '<i style="width:' + pct + '%"></i>' +
      "</div>"
    );
  }

  function bindSpeedBtn() {
    var sb = document.getElementById("ss-speed");
    if (!sb) return;
    sb.addEventListener("click", function () {
      var r = 1;
      if (window.MSVoice && window.MSVoice.nextRate) {
        r = window.MSVoice.nextRate();
      } else {
        var rates = [0.8, 1, 1.15];
        var next = rates[(rates.indexOf(getRate()) + 1) % rates.length];
        try { localStorage.setItem("ms-audio-rate", String(next)); } catch (e) {}
        r = next;
      }
      sb.textContent = r === 1 ? "1×" : r + "×";
      sb.classList.toggle("is-slow", r < 1);
      sb.classList.toggle("is-fast", r > 1);
      if (currentAudio && window.MSVoice && window.MSVoice.applyRate) {
        window.MSVoice.applyRate(currentAudio);
      }
    });
  }

  function render() {
    if (phase === "start") {
      app.innerHTML =
        topbarHTML("", 0) +
        '<div class="ss-start-wrap">' +
          '<section class="ss-card ss-start">' +
            '<div class="ss-preview-stage" aria-hidden="true">' +
              '<div class="ss-preview-token"><img src="' + ITEMS[2].image + '" alt=""></div>' +
              '<span class="ss-preview-arrow">→</span>' +
              '<div class="ss-preview-slot">✓</div>' +
            "</div>" +
            "<h1>Say &amp; Snap!</h1>" +
            '<p class="ss-lead">Say each small thing clearly into your mic to snap it into its matching shape — or jump it through the gate!</p>' +
            '<div class="ss-picker-group">' +
              '<span class="ss-picker-label">Game Mode</span>' +
              '<div class="ss-mode-row">' +
                '<button type="button" class="ss-seg-btn' + (mode === "snap" ? " is-active" : "") + '" data-mode="snap">' +
                  "<strong>Snap In</strong><span>Drop &amp; lock into the shape</span>" +
                "</button>" +
                '<button type="button" class="ss-seg-btn' + (mode === "jump" ? " is-active" : "") + '" data-mode="jump">' +
                  "<strong>Voice Jump</strong><span>Bounce up through the gate</span>" +
                "</button>" +
              "</div>" +
            "</div>" +
            '<div class="ss-picker-group">' +
              '<span class="ss-picker-label">Round Length</span>' +
              '<div class="ss-mode-row">' +
                '<button type="button" class="ss-seg-btn' + (roundSize === 8 ? " is-active" : "") + '" data-size="8">' +
                  "<strong>Quick · 8</strong><span>Fast pronunciation warmup</span>" +
                "</button>" +
                '<button type="button" class="ss-seg-btn' + (roundSize === 15 ? " is-active" : "") + '" data-size="15">' +
                  "<strong>All · 15</strong><span>Every Unit 3A small thing</span>" +
                "</button>" +
              "</div>" +
            "</div>" +
            '<button type="button" class="ss-btn" id="ss-start">Start Speaking</button>' +
            '<p class="ss-note">' + (SR ? "Works best in Chrome, Edge, or Safari with microphone access." : "Tip: your browser doesn't support live speech recognition — try Chrome or Safari.") + "</p>" +
          "</section>" +
        "</div>";

      bindSpeedBtn();
      app.querySelectorAll("[data-mode]").forEach(function (b) {
        b.addEventListener("click", function () {
          sfxTap();
          mode = b.getAttribute("data-mode");
          app.querySelectorAll("[data-mode]").forEach(function (x) { x.classList.toggle("is-active", x === b); });
        });
      });
      app.querySelectorAll("[data-size]").forEach(function (b) {
        b.addEventListener("click", function () {
          sfxTap();
          roundSize = +b.getAttribute("data-size");
          app.querySelectorAll("[data-size]").forEach(function (x) { x.classList.toggle("is-active", x === b); });
        });
      });
      document.getElementById("ss-start").addEventListener("click", startGame);
      return;
    }

    if (phase === "done") {
      var stars = starsFromScore();
      var missed = (window.MSMistakes && window.MSMistakes.count) ? window.MSMistakes.count(GAME_ID) : 0;
      var msg = ["Keep practicing!", "Nice effort!", "Awesome speaking!", "Pronunciation star!"][stars];
      var starHTML = [1, 2, 3].map(function (n, i) {
        return '<span class="' + (n <= stars ? "on" : "") + '" style="animation-delay:' + (0.12 + i * 0.14) + 's">★</span>';
      }).join("");
      app.innerHTML =
        topbarHTML(deck.length + " / " + deck.length, 100) +
        '<div class="ss-start-wrap">' +
          '<section class="ss-card ss-done">' +
            '<div class="ss-hero" aria-hidden="true">' + (stars === 3 ? "🏆" : "🎤") + "</div>" +
            "<h1>" + msg + "</h1>" +
            '<div class="ss-stars" aria-label="' + stars + ' of 3 stars">' + starHTML + "</div>" +
            '<p class="ss-score">' + score + " / " + deck.length + " words snapped" + (skipped ? " · " + skipped + " skipped" : "") + "</p>" +
            '<div class="ss-done-actions">' +
              '<button type="button" class="ss-btn" id="ss-again">Play again</button>' +
              (missed > 0 ? '<a class="ss-btn ss-btn--ghost" href="/review/?game=' + encodeURIComponent(GAME_ID) + '">Review ' + missed + "</a>" : "") +
              '<a class="ss-btn ss-btn--ghost" href="../">Back to games</a>' +
            "</div>" +
          "</section>" +
        "</div>";
      bindSpeedBtn();
      document.getElementById("ss-again").addEventListener("click", startGame);
      return;
    }

    var item = deck[idx];
    var pct = (idx / deck.length) * 100;
    app.innerHTML =
      topbarHTML((idx + 1) + " / " + deck.length, pct) +
      '<div class="ss-play">' +
        '<section class="ss-card ss-arena mode-' + mode + '" id="ss-arena">' +
          '<div class="ss-track">' +
            '<div class="ss-token-wrap" id="ss-token-wrap">' +
              '<div class="ss-token" id="ss-token">' +
                '<div class="ss-token-pic"><img src="' + item.image + '" alt="' + esc(item.bare) + '"></div>' +
                '<div class="ss-token-words">' +
                  '<span class="ss-token-word">' + esc(item.word) + "</span>" +
                  '<span class="ss-token-ipa">' + esc(item.ipa) + "</span>" +
                "</div>" +
              "</div>" +
            "</div>" +
            '<div class="ss-slot" id="ss-slot">' +
              '<span class="ss-slot-label" id="ss-slot-label">' + (mode === "jump" ? "↑ Target Gate" : "↓ Drop Zone") + "</span>" +
            "</div>" +
          "</div>" +
          '<div class="ss-target-guide">' +
            '<div class="ss-heard' + (heardKind ? " is-" + heardKind : "") + '" id="ss-heard">' + esc(heardMsg) + "</div>" +
          "</div>" +
        "</section>" +
        '<section class="ss-card ss-controls">' +
          '<button type="button" class="ss-side-btn" id="ss-hear" aria-label="Hear pronunciation">🔊 Hear</button>' +
          '<div class="ss-mic-wrap">' +
            '<button type="button" class="ss-mic-btn" id="ss-mic" aria-label="Start or stop microphone">' +
              '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                '<rect x="9" y="2" width="6" height="12" rx="3"/>' +
                '<path d="M5 10a7 7 0 0 0 14 0"/>' +
                '<line x1="12" y1="17" x2="12" y2="22"/>' +
                '<line x1="8" y1="22" x2="16" y2="22"/>' +
              "</svg>" +
            "</button>" +
            '<span class="ss-mic-caption" id="ss-mic-cap">Tap mic to speak</span>' +
          "</div>" +
          '<button type="button" class="ss-side-btn" id="ss-skip" aria-label="Skip word">Skip →</button>' +
        "</section>" +
      "</div>";

    bindSpeedBtn();
    document.getElementById("ss-hear").addEventListener("click", function () {
      sfxTap();
      playWordAudio();
    });
    document.getElementById("ss-mic").addEventListener("click", function () {
      if (listening) stopListening();
      else startListening();
    });
    document.getElementById("ss-skip").addEventListener("click", skipWord);
    paintMicState();
  }

  render();
})();
