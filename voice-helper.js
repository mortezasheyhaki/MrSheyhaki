/* =========================================================
   Mr. Sheyhaki — Natural Voice & Audio Speed Helper
   Uses server-side /api/voice/clue (Gemini 3.8 natural
   teacher voice, Kore). Zero robotic browser speechSynthesis!
   Supports 0.8x / 1x / 1.15x playbackRate with pitch preserved.
   ========================================================= */
(function () {
  "use strict";
  if (window.MSVoice) return;

  var RATE_KEY = "ms-audio-rate";
  var RATES = [0.8, 1, 1.15];
  var cache = new Map();
  var activeAudio = null;
  var activeBtn = null;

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

  function stop() {
    if (activeAudio) {
      try { activeAudio.pause(); activeAudio.currentTime = 0; } catch (e) {}
      activeAudio = null;
    }
    if (activeBtn) {
      activeBtn.classList.remove("is-loading", "is-playing");
      activeBtn = null;
    }
  }

  function fetchNaturalAudio(text) {
    var key = String(text || "").trim().slice(0, 350);
    if (!key) return Promise.reject(new Error("Empty text"));
    if (cache.has(key)) return Promise.resolve(cache.get(key));

    return fetch("/api/voice/clue", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: key })
    })
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (res) {
        if (!res.ok || !res.d || !res.d.audio) {
          throw new Error((res.d && res.d.error) || "Voice unavailable");
        }
        var dataUrl = "data:" + (res.d.mime || "audio/wav") + ";base64," + res.d.audio;
        cache.set(key, dataUrl);
        return dataUrl;
      });
  }

  function speak(text, opts) {
    opts = opts || {};
    var btn = opts.button || null;
    var onError = typeof opts.onError === "function" ? opts.onError : null;
    var onState = typeof opts.onState === "function" ? opts.onState : null;

    if (activeBtn && activeBtn === btn && activeAudio) {
      stop();
      if (onState) onState("idle");
      return Promise.resolve();
    }

    stop();
    activeBtn = btn;
    if (btn) btn.classList.add("is-loading");
    if (onState) onState("loading");

    return fetchNaturalAudio(text)
      .then(function (dataUrl) {
        if (activeBtn !== btn) return;
        var a = new Audio(dataUrl);
        activeAudio = a;
        applyRate(a, opts.rate || getRate());
        if (btn) {
          btn.classList.remove("is-loading");
          btn.classList.add("is-playing");
        }
        if (onState) onState("playing");
        var done = function () {
          if (activeAudio === a) {
            activeAudio = null;
            if (activeBtn) {
              activeBtn.classList.remove("is-loading", "is-playing");
              activeBtn = null;
            }
            if (onState) onState("idle");
          }
        };
        a.onended = done;
        a.onerror = done;
        var p = a.play();
        if (p && p.catch) p.catch(done);
      })
      .catch(function (err) {
        if (activeBtn === btn) {
          if (btn) btn.classList.remove("is-loading", "is-playing");
          activeBtn = null;
        }
        if (onState) onState("error");
        if (onError) onError(err && err.message ? err.message : "Voice unavailable right now.");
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
      if (typeof onChange === "function") onChange(r);
    });
    return btn;
  }

  window.MSVoice = {
    getRate: getRate,
    setRate: setRate,
    nextRate: nextRate,
    formatRate: formatRate,
    applyRate: applyRate,
    speak: speak,
    stop: stop,
    createSpeedToggle: createSpeedToggle
  };
})();
