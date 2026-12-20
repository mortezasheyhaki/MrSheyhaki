/* Say & Snap! — Voice Pronunciation Game (AEF Starter Unit 3A · Small Things)
 * Uses a single clean microphone stream + MediaRecorder -> /api/voice/check-word
 * (Gemini 3.5 Transcribe) so it works on Chrome, Safari, iOS, Android, Firefox,
 * and iframes with zero SpeechRecognition/getUserMedia conflict.
 * Falls back cleanly to conflict-free browser SpeechRecognition if the backend
 * route isn't deployed on a static mirror. Zero robotic speechSynthesis! */
(function () {
  "use strict";

  var GAME_ID = "aef-starter-3a-say-and-snap";
  var UNIT_LABEL = "AEF Starter · Unit 3A";
  var TITLE = "Say & Snap!";
  var VOICE_API = (function () {
    var h = String(location.hostname || "").toLowerCase();
    var isStatic = h === "mrsheyhaki.ir" || h === "www.mrsheyhaki.ir" || h.endsWith(".github.io");
    return isStatic ? "https://mrsheyhaki-multiplayer.onrender.com" : "";
  })();

  /* Exact Small Things vocabulary, real CDN images & MP3 audio from Unit 3A */
  var ITEMS = [
    { id: "cellphone",   word: "a cell phone",  bare: "cell phone",  ipa: "/ə ˈsel foʊn/",      aliases: ["cellphone", "cell phone", "phone", "a phone", "mobile", "sell phone"], audio: "https://cdn.imgurl.ir/uploads/l582776_cellphone.mp3",   image: "https://cdn.imgurl.ir/uploads/y766894_a_cell_phone_1.png" },
    { id: "newspaper",   word: "a newspaper",   bare: "newspaper",   ipa: "/ə ˈnuzpeɪpər/",     aliases: ["newspaper", "news paper", "paper"],                                    audio: "https://cdn.imgurl.ir/uploads/t562234_newspaper.mp3",   image: "https://cdn.imgurl.ir/uploads/m25347_a_newspaper_1.png" },
    { id: "key",         word: "a key",         bare: "key",         ipa: "/ə kiː/",            aliases: ["key", "keys", "ki", "kee", "quay"],                                    audio: "https://cdn.imgurl.ir/uploads/b438206_key.mp3",         image: "https://cdn.imgurl.ir/uploads/r0663_a_key_1.png" },
    { id: "credit-card", word: "a credit card", bare: "credit card", ipa: "/ə ˈkredɪt kɑːrd/",  aliases: ["credit card", "creditcard", "card"],                                   audio: "https://cdn.imgurl.ir/uploads/e878515_credit-card.mp3", image: "https://cdn.imgurl.ir/uploads/c836363_a_credit_card_1.png" },
    { id: "camera",      word: "a camera",      bare: "camera",      ipa: "/ə ˈkæmrə/",         aliases: ["camera", "kamra", "camra"],                                            audio: "https://cdn.imgurl.ir/uploads/q357436_camera.mp3",      image: "https://cdn.imgurl.ir/uploads/22726_a_camera_1.png" },
    { id: "umbrella",    word: "an umbrella",   bare: "umbrella",    ipa: "/ən ʌmˈbrelə/",      aliases: ["umbrella", "an umbrella", "a umbrella", "ambrella"],                   audio: "https://cdn.imgurl.ir/uploads/p997348_umbrella.mp3",    image: "https://cdn.imgurl.ir/uploads/a45664_an_umbrella_1.png" },
    { id: "passport",    word: "a passport",    bare: "passport",    ipa: "/ə ˈpæspɔːrt/",      aliases: ["passport", "pass port"],                                               audio: "https://cdn.imgurl.ir/uploads/t119646_pport.mp3",       image: "https://cdn.imgurl.ir/uploads/q11632_pport_1.png" },
    { id: "charger",     word: "a charger",     bare: "charger",     ipa: "/ə ˈtʃɑːrdʒər/",     aliases: ["charger", "charge her", "phone charger"],                              audio: "https://cdn.imgurl.ir/uploads/w128819_charger.mp3",     image: "https://cdn.imgurl.ir/uploads/e590817_charger_1.png" },
    { id: "photo",       word: "a photo",       bare: "photo",       ipa: "/ə ˈfoʊtoʊ/",        aliases: ["photo", "foto", "photos", "picture", "fotoh"],                         audio: "https://cdn.imgurl.ir/uploads/s457565_photo.mp3",       image: "https://cdn.imgurl.ir/uploads/c513843_a_photo_1.png" },
    { id: "glasses",     word: "glasses",       bare: "glasses",     ipa: "/ˈɡlæsɪz/",          aliases: ["glasses", "sunglasses", "sun glasses", "glass"],                       audio: "https://cdn.imgurl.ir/uploads/r73308_gles.mp3",         image: "https://cdn.imgurl.ir/uploads/t135626_sungles_1.png" },
    { id: "notebook",    word: "a notebook",    bare: "notebook",    ipa: "/ə ˈnoʊtbʊk/",       aliases: ["notebook", "note book"],                                               audio: "https://cdn.imgurl.ir/uploads/u905875_notebook.mp3",    image: "https://cdn.imgurl.ir/uploads/c529991_a_notebook_1.png" },
    { id: "pencil",      word: "a pencil",      bare: "pencil",      ipa: "/ə ˈpensl/",         aliases: ["pencil", "pencils", "pensil"],                                         audio: "https://cdn.imgurl.ir/uploads/l326640_pencil.mp3",      image: "https://cdn.imgurl.ir/uploads/h677030_a_pencil_1.png" },
    { id: "wallet",      word: "a wallet",      bare: "wallet",      ipa: "/ə ˈwɑːlɪt/",        aliases: ["wallet", "wallets", "walet"],                                          audio: "https://cdn.imgurl.ir/uploads/v793231_wallet.mp3",      image: "https://cdn.imgurl.ir/uploads/z327768_a_wallet_1.png" },
    { id: "tablet",      word: "a tablet",      bare: "tablet",      ipa: "/ə ˈtæblət/",        aliases: ["tablet", "tablets", "ipad"],                                           audio: "https://cdn.imgurl.ir/uploads/g87260_tablet.mp3",       image: "https://cdn.imgurl.ir/uploads/c08067_a_tablet_1.png" },
    { id: "watch",       word: "a watch",       bare: "watch",       ipa: "/ə wɑːtʃ/",          aliases: ["watch", "watches", "wristwatch", "wach"],                              audio: "https://cdn.imgurl.ir/uploads/y85649_watch.mp3",        image: "https://cdn.imgurl.ir/uploads/y08797_a_watch_1.png" }
  ];

  var SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  var hasRecorder = typeof window.MediaRecorder !== "undefined" && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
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
  var checking = false;
  var serverRouteOk = true; // flips false if /api/voice/check-word returns 404
  var recognition = null;
  var micStream = null;
  var recorder = null;
  var chunks = [];
  var meterCtx = null;
  var analyser = null;
  var meterRaf = 0;
  var silenceTimer = 0;
  var maxTimer = 0;
  var sawSpeech = false;
  var speechFrames = 0;
  var sessionToken = 0;
  var currentAudio = null;
  var sfxCtx = null;
  var heardMsg = "Tap the mic and say the word!";
  var heardKind = "";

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
    return norm(s).replace(/^(a|an|the|it is|it s|its|this is|say|word)\s+/g, "").trim();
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

  function pickMimeType() {
    if (!window.MediaRecorder || typeof MediaRecorder.isTypeSupported !== "function") return "";
    var list = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus", "audio/ogg"];
    for (var i = 0; i < list.length; i++) {
      try { if (MediaRecorder.isTypeSupported(list[i])) return list[i]; } catch (e) {}
    }
    return "";
  }

  function blobToBase64(blob) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onloadend = function () {
        var res = String(reader.result || "");
        var comma = res.indexOf(",");
        resolve(comma !== -1 ? res.slice(comma + 1) : res);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  /* ── Sound Effects ─────────────────────────────────────── */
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

  /* ── Cleanup helpers ───────────────────────────────────── */
  function clearRecTimers() {
    if (silenceTimer) { clearTimeout(silenceTimer); silenceTimer = 0; }
    if (maxTimer) { clearTimeout(maxTimer); maxTimer = 0; }
  }

  function stopMeter() {
    cancelAnimationFrame(meterRaf);
    meterRaf = 0;
    if (meterCtx) {
      try { meterCtx.close(); } catch (e) {}
      meterCtx = null;
    }
    analyser = null;
    var wrap = document.getElementById("ss-token-wrap");
    if (wrap && !snapped) wrap.style.transform = "";
  }

  function releaseStream() {
    if (micStream) {
      micStream.getTracks().forEach(function (t) { try { t.stop(); } catch (e) {} });
      micStream = null;
    }
  }

  function stopAllMic() {
    sessionToken += 1;
    listening = false;
    checking = false;
    clearRecTimers();
    if (recorder && recorder.state !== "inactive") {
      try { recorder.onstop = null; recorder.stop(); } catch (e) {}
    }
    recorder = null;
    chunks = [];
    if (recognition) {
      try { recognition.onend = null; recognition.onerror = null; recognition.stop(); } catch (e) {}
      recognition = null;
    }
    stopMeter();
    releaseStream();
    paintMicState();
  }

  /* ── PRIMARY ENGINE: MediaRecorder + /api/voice/check-word ── */
  function startServerListen() {
    stopAllMic();
    stopWordAudio();
    var myToken = sessionToken;
    var item = deck[idx];
    listening = true;
    sawSpeech = false;
    speechFrames = 0;
    chunks = [];
    setHeard("Opening mic…", "live");
    paintMicState();

    navigator.mediaDevices.getUserMedia({ audio: true })
      .then(function (stream) {
        if (myToken !== sessionToken || !listening || snapped || phase !== "play") {
          stream.getTracks().forEach(function (t) { t.stop(); });
          return;
        }
        micStream = stream;

        // Start MediaRecorder immediately so the first syllable is never clipped
        var mime = pickMimeType();
        var rec;
        try {
          rec = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
        } catch (e) {
          rec = new MediaRecorder(stream);
        }
        recorder = rec;
        var chosenMime = (rec.mimeType || mime || "audio/webm").split(";")[0];

        rec.ondataavailable = function (ev) {
          if (ev.data && ev.data.size > 0) chunks.push(ev.data);
        };

        rec.onstop = function () {
          clearRecTimers();
          stopMeter();
          releaseStream();
          recorder = null;
          if (myToken !== sessionToken || snapped || phase !== "play") return;
          var blob = new Blob(chunks, { type: chosenMime });
          chunks = [];
          if (!sawSpeech && blob.size < 4500) {
            listening = false;
            paintMicState();
            setHeard("Didn't hear anything — tap mic and speak clearly!", "warn");
            return;
          }
          checkClipWithServer(blob, chosenMime, item, myToken);
        };

        rec.start(120);
        setHeard("Listening… say “" + item.bare + "”", "live");
        paintMicState();

        // Live RMS volume meter + auto-stop on pause after speech
        var AC = window.AudioContext || window.webkitAudioContext;
        if (AC) {
          meterCtx = new AC();
          if (meterCtx.state === "suspended") meterCtx.resume().catch(function () {});
          var src = meterCtx.createMediaStreamSource(stream);
          analyser = meterCtx.createAnalyser();
          analyser.fftSize = 512;
          src.connect(analyser);
          var buf = new Uint8Array(analyser.fftSize);
          var floor = 0.012;

          var tick = function () {
            if (myToken !== sessionToken || !listening || !analyser || snapped) return;
            analyser.getByteTimeDomainData(buf);
            var sum = 0;
            for (var i = 0; i < buf.length; i++) {
              var v = (buf[i] - 128) / 128;
              sum += v * v;
            }
            var rms = Math.sqrt(sum / buf.length);
            if (!sawSpeech && rms < 0.04) {
              floor = floor * 0.92 + rms * 0.08;
            }
            var level = Math.min(1, Math.max(0, (rms - floor * 0.8) / 0.14));

            var micBtn = document.getElementById("ss-mic");
            if (micBtn) {
              micBtn.style.setProperty("--mic-scale", (1.06 + level * 0.45).toFixed(3));
              micBtn.style.setProperty("--mic-alpha", (0.28 + level * 0.7).toFixed(3));
            }
            if (mode === "jump" && !snapped) {
              var wrap = document.getElementById("ss-token-wrap");
              if (wrap) wrap.style.transform = "translateY(-" + Math.round(level * 56) + "px)";
            }

            var threshold = Math.max(0.032, floor * 2.2);
            if (rms > threshold) {
              speechFrames += 1;
              if (silenceTimer) { clearTimeout(silenceTimer); silenceTimer = 0; }
              if (speechFrames >= 3 && !sawSpeech) {
                sawSpeech = true;
                setHeard("Hearing you! Keep saying “" + item.bare + "”…", "live");
              }
            } else if (sawSpeech && !silenceTimer) {
              silenceTimer = setTimeout(function () {
                if (myToken === sessionToken && recorder && recorder.state === "recording") {
                  try { recorder.stop(); } catch (e) {}
                }
              }, 700);
            }

            meterRaf = requestAnimationFrame(tick);
          };
          meterRaf = requestAnimationFrame(tick);
        }

        // Safety stop so clips stay tiny & snappy
        maxTimer = setTimeout(function () {
          if (myToken === sessionToken && recorder && recorder.state === "recording") {
            try { recorder.stop(); } catch (e) {}
          }
        }, 3800);
      })
      .catch(function (err) {
        if (myToken !== sessionToken) return;
        listening = false;
        paintMicState();
        var msg = (err && (err.name === "NotAllowedError" || err.name === "PermissionDeniedError"))
          ? "Microphone blocked — allow mic access in your browser bar."
          : "Couldn't open microphone — check your mic and try again.";
        setHeard(msg, "warn");
      });
  }

  function finishRecordingNow() {
    if (recorder && recorder.state === "recording") {
      sawSpeech = true; // honor explicit tap-to-check
      try { recorder.stop(); } catch (e) {}
      return;
    }
    stopAllMic();
  }

  function checkClipWithServer(blob, mime, item, myToken) {
    listening = false;
    checking = true;
    paintMicState();
    setHeard("Checking your pronunciation…", "live");

    blobToBase64(blob)
      .then(function (b64) {
        return fetch(VOICE_API + "/api/voice/check-word", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ audio: b64, mime: mime })
        });
      })
      .then(function (r) {
        if (r.status === 404 || r.status === 405) {
          serverRouteOk = false;
          throw new Error("FALLBACK_SR");
        }
        return r.json().then(function (d) { return { ok: r.ok, d: d }; });
      })
      .then(function (res) {
        if (myToken !== sessionToken || snapped || phase !== "play") return;
        checking = false;
        paintMicState();
        if (!res.ok || !res.d || !res.d.ok) {
          setHeard((res.d && res.d.error) || "Couldn't check audio — try again!", "warn");
          return;
        }
        var heard = String(res.d.transcript || "").trim();
        if (!heard) {
          setHeard("Didn't catch the word — try speaking closer to the mic!", "warn");
          return;
        }
        if (matchesTarget(heard, item)) {
          triggerSnap(heard);
          return;
        }
        setHeard("Heard: “" + heard + "” — try “" + item.bare + "”", "warn");
        shakeToken();
      })
      .catch(function (err) {
        if (myToken !== sessionToken || snapped || phase !== "play") return;
        checking = false;
        paintMicState();
        if (err && err.message === "FALLBACK_SR" && SR) {
          startBrowserSpeechFallback();
          return;
        }
        setHeard("Voice check failed — tap mic to try again.", "warn");
      });
  }

  /* ── FALLBACK ENGINE: Conflict-free SpeechRecognition ──── */
  function startBrowserSpeechFallback() {
    if (snapped || phase !== "play") return;
    if (!SR) {
      setHeard("Your browser doesn't support live speech recognition — try Chrome, Edge, or Safari.", "warn");
      return;
    }
    stopAllMic();
    stopWordAudio();
    var myToken = sessionToken;
    var item = deck[idx];
    listening = true;
    setHeard("Listening… say “" + item.bare + "”", "live");
    paintMicState();

    try {
      var rec = new SR();
      rec.lang = "en-US";
      rec.interimResults = true;
      rec.continuous = true;
      rec.maxAlternatives = 3;

      rec.onresult = function (e) {
        if (myToken !== sessionToken || snapped || phase !== "play") return;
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
            if (res.isFinal) shakeToken();
          }
        }
      };

      rec.onerror = function (e) {
        if (myToken !== sessionToken) return;
        var code = e && e.error ? e.error : "";
        if (code === "not-allowed" || code === "service-not-allowed") {
          stopAllMic();
          setHeard("Microphone blocked — allow mic access in your browser bar.", "warn");
        } else if (code === "network") {
          stopAllMic();
          setHeard("Speech service unreachable on this network — try again or use VPN.", "warn");
        } else if (code === "no-speech") {
          setHeard("Didn't catch that — speak a bit louder!", "warn");
        } else if (code === "audio-capture") {
          stopAllMic();
          setHeard("No microphone detected — check your mic connection.", "warn");
        }
      };

      rec.onend = function () {
        if (myToken === sessionToken && listening && !snapped && phase === "play") {
          try { rec.start(); } catch (err) {
            listening = false;
            paintMicState();
          }
        }
      };

      recognition = rec;
      rec.start();
    } catch (err) {
      listening = false;
      paintMicState();
      setHeard("Couldn't start microphone — tap mic to try again.", "warn");
    }
  }

  function toggleMic() {
    if (snapped || checking) return;
    if (listening) {
      if (recorder && recorder.state === "recording") {
        finishRecordingNow();
      } else {
        stopAllMic();
      }
      return;
    }
    if (hasRecorder && serverRouteOk) {
      startServerListen();
    } else {
      startBrowserSpeechFallback();
    }
  }

  function shakeToken() {
    var tok = document.getElementById("ss-token");
    if (!tok) return;
    tok.classList.remove("is-shake");
    void tok.offsetWidth;
    tok.classList.add("is-shake");
  }

  function paintMicState() {
    var btn = document.getElementById("ss-mic");
    var cap = document.getElementById("ss-mic-cap");
    var slot = document.getElementById("ss-slot");
    if (btn) {
      btn.classList.toggle("is-listening", listening);
      btn.disabled = checking;
    }
    if (cap) {
      cap.textContent = checking
        ? "Checking…"
        : (listening ? "Listening… tap when done" : "Tap mic to speak");
      cap.classList.toggle("is-live", listening || checking);
    }
    if (slot) slot.classList.toggle("is-listening", (listening || checking) && !snapped);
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
    stopAllMic();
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
    stopAllMic();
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
    stopAllMic();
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
    stopAllMic();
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
            '<p class="ss-note">Tap the mic, say the word, and pause — it checks your pronunciation automatically.</p>' +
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
    document.getElementById("ss-mic").addEventListener("click", toggleMic);
    document.getElementById("ss-skip").addEventListener("click", skipWord);
    paintMicState();
  }

  render();
})();
