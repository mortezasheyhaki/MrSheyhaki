/* =========================================================
   Mr. Sheyhaki — Natural Voice & Audio Speed Helper
   Uses server-side /api/voice/clue (Gemini 3.8 natural
   teacher voice, Kore). Falls back to Render backend when
   hosted on static mirrors (mrsheyhaki.ir / github.io).
   Zero robotic browser speechSynthesis!
   Supports 0.8x / 1x / 1.15x playbackRate with pitch preserved.
   ========================================================= */
(function () {
  "use strict";
  if (window.MSVoice) return;

  var RATE_KEY = "ms-audio-rate";
  var RATES = [0.8, 1, 1.15];
  var VOICE_API = (function () {
    var h = String(location.hostname || "").toLowerCase();
    var isStatic = h === "mrsheyhaki.ir" || h === "www.mrsheyhaki.ir" || h.endsWith(".github.io");
    return isStatic ? "https://mrsheyhaki-multiplayer.onrender.com" : "";
  })();

  var blobCache = new Map();
  var pendingCache = new Map();
  var activeAudio = null;
  var activeSource = null;
  var activeBtn = null;
  var activeIdleIcon = "🔊";
  var audioCtx = null;
  var playToken = 0;

  function getRate() {
    try {
      var saved = parseFloat(localStorage.getItem(RATE_KEY));
      if (RATES.indexOf(saved) !== -1) return saved;
    } catch (e) {}
    return 1;
  }

  function setRate(val) {
    var r = RATES.indexOf(val) !== -1 ? val : 1;
    try { localStorage.setItem(RATE_KEY, String(r)); } catch (e) {}
    return r;
  }

  function nextRate() {
    var cur = getRate();
    var idx = RATES.indexOf(cur);
    return setRate(RATES[(idx + 1) % RATES.length]);
  }

  function formatRate(r) {
    return (r === 1 ? "1×" : r + "×");
  }

  function applyRate(audioEl, rate) {
    if (!audioEl) return;
    var r = rate || getRate();
    try {
      audioEl.preservesPitch = true;
      audioEl.webkitPreservesPitch = true;
      audioEl.mozPreservesPitch = true;
      audioEl.playbackRate = r;
    } catch (e) {}
  }

  function unlockAudioContext() {
    try {
      if (!audioCtx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (AC) audioCtx = new AC();
      }
      if (audioCtx && audioCtx.state === "suspended") {
        audioCtx.resume().catch(function () {});
      }
    } catch (e) {}
  }

  function showToast(msg) {
    try {
      var old = document.getElementById("ms-voice-toast");
      if (old) old.remove();
      var el = document.createElement("div");
      el.id = "ms-voice-toast";
      el.setAttribute("role", "status");
      el.style.cssText =
        "position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:1300;" +
        "padding:9px 14px;border-radius:12px;background:#1e1b4b;color:#fff;" +
        "font:700 0.82rem/1.3 'Plus Jakarta Sans',system-ui,sans-serif;" +
        "box-shadow:0 10px 28px rgba(0,0,0,.28);max-width:calc(100vw - 32px);text-align:center;";
      el.textContent = msg;
      document.body.appendChild(el);
      setTimeout(function () { if (el.parentNode) el.remove(); }, 3400);
    } catch (e) {}
  }

  function setBtnState(btn, state) {
    if (!btn) return;
    if (state === "loading") {
      if (!btn.dataset.msIdleIcon) btn.dataset.msIdleIcon = btn.textContent || "🔊";
      btn.classList.add("is-loading");
      btn.classList.remove("is-playing");
      btn.textContent = "⏳";
      btn.setAttribute("aria-busy", "true");
    } else if (state === "playing") {
      btn.classList.remove("is-loading");
      btn.classList.add("is-playing");
      btn.textContent = "⏹";
      btn.setAttribute("aria-busy", "false");
    } else {
      btn.classList.remove("is-loading", "is-playing");
      btn.textContent = btn.dataset.msIdleIcon || activeIdleIcon || "🔊";
      btn.setAttribute("aria-busy", "false");
    }
  }

  function stop() {
    playToken += 1;
    if (activeAudio) {
      try { activeAudio.pause(); activeAudio.currentTime = 0; } catch (e) {}
      activeAudio = null;
    }
    if (activeSource) {
      try { activeSource.stop(); activeSource.disconnect(); } catch (e) {}
      activeSource = null;
    }
    if (activeBtn) {
      setBtnState(activeBtn, "idle");
      activeBtn = null;
    }
  }

  function base64ToBlob(b64, mime) {
    var bin = atob(b64);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([bytes], { type: mime || "audio/wav" });
  }

  function fetchNaturalBlob(text) {
    var key = String(text || "").trim().slice(0, 350);
    if (!key) return Promise.reject(new Error("Empty text"));
    if (blobCache.has(key)) return Promise.resolve(blobCache.get(key));
    if (pendingCache.has(key)) return pendingCache.get(key);

    var req = fetch(VOICE_API + "/api/voice/clue", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: key })
    })
      .then(function (r) {
        return r.text().then(function (raw) {
          var d = null;
          try { d = JSON.parse(raw); } catch (e) {}
          return { ok: r.ok, status: r.status, d: d };
        });
      })
      .then(function (res) {
        if (!res.ok || !res.d || !res.d.audio) {
          var msg = (res.d && res.d.error) || ("Voice unavailable (" + res.status + ")");
          throw new Error(msg);
        }
        var blob = base64ToBlob(res.d.audio, res.d.mime || "audio/wav");
        var url = URL.createObjectURL(blob);
        var entry = { blob: blob, url: url };
        blobCache.set(key, entry);
        return entry;
      })
      .finally(function () {
        pendingCache.delete(key);
      });

    pendingCache.set(key, req);
    return req;
  }

  function playViaAudioContext(blob, rate, myToken, finish) {
    if (!audioCtx) {
      finish(new Error("Audio playback blocked by browser."));
      return;
    }
    blob.arrayBuffer()
      .then(function (ab) { return audioCtx.decodeAudioData(ab); })
      .then(function (buffer) {
        if (myToken !== playToken) return;
        var src = audioCtx.createBufferSource();
        src.buffer = buffer;
        src.playbackRate.value = rate || getRate();
        src.connect(audioCtx.destination);
        activeSource = src;
        src.onended = function () {
          if (myToken === playToken) finish();
        };
        if (audioCtx.state === "suspended") {
          return audioCtx.resume().then(function () { src.start(0); });
        }
        src.start(0);
      })
      .catch(function (err) {
        if (myToken === playToken) finish(err || new Error("Could not play audio."));
      });
  }

  function speak(text, opts) {
    opts = opts || {};
    var btn = opts.button || null;
    var silent = Boolean(opts.silent);
    var onError = typeof opts.onError === "function" ? opts.onError : null;
    var onState = typeof opts.onState === "function" ? opts.onState : null;
    var onEnd = typeof opts.onEnd === "function" ? opts.onEnd : null;

    if (activeBtn && activeBtn === btn && (activeAudio || activeSource)) {
      stop();
      if (onState) onState("idle");
      if (onEnd) onEnd();
      return Promise.resolve();
    }

    stop();
    unlockAudioContext();
    var myToken = playToken;
    activeBtn = btn;
    if (btn) {
      activeIdleIcon = btn.dataset.msIdleIcon || btn.textContent || "🔊";
      setBtnState(btn, "loading");
    }
    if (onState) onState("loading");

    return fetchNaturalBlob(text)
      .then(function (entry) {
        if (myToken !== playToken) return;
        var rate = opts.rate || getRate();
        var done = function (err) {
          if (myToken !== playToken) return;
          activeAudio = null;
          activeSource = null;
          if (activeBtn) {
            setBtnState(activeBtn, "idle");
            activeBtn = null;
          }
          if (err) {
            var em = err && err.message ? err.message : "Voice unavailable right now.";
            if (!silent) showToast(em);
            if (onState) onState("error");
            if (onError) onError(em);
            else if (onEnd) onEnd();
          } else {
            if (onState) onState("idle");
            if (onEnd) onEnd();
          }
        };

        var a = new Audio(entry.url);
        activeAudio = a;
        applyRate(a, rate);
        setBtnState(btn, "playing");
        if (onState) onState("playing");

        a.onended = function () { done(); };
        a.onerror = function () {
          activeAudio = null;
          playViaAudioContext(entry.blob, rate, myToken, done);
        };

        var p = a.play();
        if (p && p.catch) {
          p.catch(function () {
            activeAudio = null;
            playViaAudioContext(entry.blob, rate, myToken, done);
          });
        }
      })
      .catch(function (err) {
        if (myToken !== playToken) return;
        if (activeBtn) {
          setBtnState(activeBtn, "idle");
          activeBtn = null;
        }
        var em = err && err.message ? err.message : "Voice unavailable right now.";
        if (!silent) showToast(em);
        if (onState) onState("error");
        if (onError) onError(em);
        else if (onEnd) onEnd();
      });
  }

  function speakFallbackBrowser(text, opts) {
    opts = opts || {};
    var onEnd = typeof opts.onEnd === "function" ? opts.onEnd : null;
    try {
      if (!text || !window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== "function") {
        if (onEnd) onEnd();
        return;
      }
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(String(text));
      u.lang = opts.lang || "en-US";
      u.rate = opts.rate || getRate();
      u.onend = function () { if (onEnd) onEnd(); };
      u.onerror = function () { if (onEnd) onEnd(); };
      window.speechSynthesis.speak(u);
    } catch (e) {
      if (onEnd) onEnd();
    }
  }

  function speakWithFallback(text, opts) {
    opts = opts || {};
    var clean = String(text || "").trim();
    var onEnd = typeof opts.onEnd === "function" ? opts.onEnd : null;
    if (!clean) {
      if (onEnd) onEnd();
      return Promise.resolve();
    }
    return speak(clean, {
      button: opts.button || null,
      rate: opts.rate,
      silent: true,
      onState: opts.onState,
      onEnd: onEnd,
      onError: function () {
        speakFallbackBrowser(clean, opts);
      }
    });
  }

  function createSpeedToggle(onChange) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "ms-speed-btn";
    btn.title = "Audio speed";
    btn.setAttribute("aria-label", "Change audio speed");
    var paint = function () {
      var r = getRate();
      btn.textContent = formatRate(r);
      btn.classList.toggle("is-slow", r < 1);
      btn.classList.toggle("is-fast", r > 1);
    };
    paint();
    btn.addEventListener("click", function () {
      var r = nextRate();
      paint();
      if (activeAudio) applyRate(activeAudio, r);
      if (activeSource) {
        try { activeSource.playbackRate.value = r; } catch (e) {}
      }
      if (typeof onChange === "function") onChange(r);
    });
    return btn;
  }

  document.addEventListener("ms-rate-change", function (e) {
    var r = (e && e.detail && e.detail.rate) || getRate();
    if (activeAudio) applyRate(activeAudio, r);
    if (activeSource) {
      try { activeSource.playbackRate.value = r; } catch (err) {}
    }
  });

  window.MSVoice = {
    getRate: getRate,
    setRate: setRate,
    nextRate: nextRate,
    formatRate: formatRate,
    applyRate: applyRate,
    speak: speak,
    speakWithFallback: speakWithFallback,
    stop: stop,
    createSpeedToggle: createSpeedToggle
  };
})();
