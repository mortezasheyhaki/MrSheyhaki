/**
 * Classroom Countdown Timer Studio
 * Mr. Sheyhaki — Tools
 */
(function () {
  "use strict";

  var BASE_TITLE = "Countdown Timer | Tools | Mr. Sheyhaki";
  var RING_CIRCUMFERENCE = 2 * Math.PI * 118;

  var ICON_PLAY = '<path d="M8 5v14l11-7z"/>';
  var ICON_PAUSE = '<path d="M6 5h4v14H6zm8 0h4v14h-4z"/>';
  var ICON_SOUND_ON = '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>';
  var ICON_SOUND_OFF = '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>';
  var ICON_FS_ENTER = '<path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>';
  var ICON_FS_EXIT = '<path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/>';

  // State
  var totalMs = 30000;
  var remainingMs = 30000;
  var endAt = 0;
  var rafId = null;
  var isRunning = false;
  var isFinished = false;
  var isMuted = false;

  // Elements
  var stage = document.getElementById("stage");
  var display = document.getElementById("display");
  var statusEl = document.getElementById("status");
  var progressRing = document.getElementById("progressRing");
  var dialTicks = document.getElementById("dialTicks");
  var hoursInput = document.getElementById("hours");
  var minutesInput = document.getElementById("minutes");
  var secondsInput = document.getElementById("seconds");
  var startPauseBtn = document.getElementById("startPauseBtn");
  var startPauseIcon = document.getElementById("startPauseIcon");
  var startPauseLabel = document.getElementById("startPauseLabel");
  var resetBtn = document.getElementById("resetBtn");
  var addMinBtn = document.getElementById("addMinBtn");
  var muteBtn = document.getElementById("muteBtn");
  var soundIcon = document.getElementById("soundIcon");
  var soundLabel = document.getElementById("soundLabel");
  var testChimeBtn = document.getElementById("testChimeBtn");
  var fullscreenBtn = document.getElementById("fullscreenBtn");
  var fsIcon = document.getElementById("fsIcon");
  var activityInput = document.getElementById("activityInput");
  var activityBanner = document.getElementById("activityBanner");
  var presetBtns = document.querySelectorAll(".preset-btn");
  var stepBtns = document.querySelectorAll(".tm-step-btn");
  var yearEl = document.getElementById("year");

  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Build subtle 60-tick radial bezel
  if (dialTicks) {
    var ns = "http://www.w3.org/2000/svg";
    for (var i = 0; i < 60; i++) {
      var major = i % 5 === 0;
      var angle = (i * 6 * Math.PI) / 180;
      var rOuter = 135;
      var rInner = major ? 127 : 131;
      var line = document.createElementNS(ns, "line");
      line.setAttribute("x1", (140 + Math.cos(angle) * rInner).toFixed(2));
      line.setAttribute("y1", (140 + Math.sin(angle) * rInner).toFixed(2));
      line.setAttribute("x2", (140 + Math.cos(angle) * rOuter).toFixed(2));
      line.setAttribute("y2", (140 + Math.sin(angle) * rOuter).toFixed(2));
      if (major) line.setAttribute("class", "is-major");
      dialTicks.appendChild(line);
    }
  }

  progressRing.style.strokeDasharray = String(RING_CIRCUMFERENCE);
  progressRing.style.strokeDashoffset = "0";

  // Audio chime (Web Audio API — zero external files)
  function playChime() {
    if (isMuted) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      var ctx = new AC();
      var now = ctx.currentTime;
      var notes = [
        { freq: 659.25, t: 0, dur: 0.32 },
        { freq: 880.0, t: 0.24, dur: 0.34 },
        { freq: 1046.5, t: 0.48, dur: 0.6 }
      ];
      notes.forEach(function (n) {
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(n.freq, now + n.t);
        gain.gain.setValueAtTime(0.0001, now + n.t);
        gain.gain.linearRampToValueAtTime(0.24, now + n.t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + n.t + n.dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + n.t);
        osc.stop(now + n.t + n.dur + 0.04);
      });
    } catch (e) {
      /* Audio blocked or unsupported */
    }
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function formatTime(ms) {
    var secs = Math.ceil(Math.max(0, ms) / 1000);
    var h = Math.floor(secs / 3600);
    var m = Math.floor((secs % 3600) / 60);
    var s = secs % 60;
    if (h > 0) {
      return (
        String(h).padStart(2, "0") +
        ":" +
        String(m).padStart(2, "0") +
        ":" +
        String(s).padStart(2, "0")
      );
    }
    return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  }

  function getInputSeconds() {
    var h = clamp(parseInt(hoursInput.value, 10) || 0, 0, 99);
    var m = clamp(parseInt(minutesInput.value, 10) || 0, 0, 59);
    var s = clamp(parseInt(secondsInput.value, 10) || 0, 0, 59);
    hoursInput.value = h;
    minutesInput.value = m;
    secondsInput.value = s;
    return h * 3600 + m * 60 + s;
  }

  function syncInputsFromSeconds(secs) {
    var clean = Math.max(0, Math.round(secs));
    hoursInput.value = clamp(Math.floor(clean / 3600), 0, 99);
    minutesInput.value = Math.floor((clean % 3600) / 60);
    secondsInput.value = clean % 60;
  }

  function syncActivePreset() {
    var secs = Math.round(totalMs / 1000);
    presetBtns.forEach(function (btn) {
      var val = parseInt(btn.getAttribute("data-seconds"), 10);
      btn.classList.toggle("is-active", !isRunning && val === secs && remainingMs === totalMs);
    });
  }

  function setControlsDisabled(disabled) {
    hoursInput.disabled = disabled;
    minutesInput.disabled = disabled;
    secondsInput.disabled = disabled;
    presetBtns.forEach(function (b) { b.disabled = disabled; });
    stepBtns.forEach(function (b) { b.disabled = disabled; });
  }

  function updateUI() {
    var formatted = formatTime(remainingMs);
    display.textContent = formatted;

    var ratio = totalMs > 0 ? Math.max(0, Math.min(1, remainingMs / totalMs)) : 0;
    progressRing.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - ratio));

    var secsLeft = Math.ceil(remainingMs / 1000);
    var warning = isRunning && secsLeft > 0 && secsLeft <= 10;

    stage.classList.toggle("is-running", isRunning);
    stage.classList.toggle("is-warning", warning);
    stage.classList.toggle("is-finished", isFinished);

    startPauseIcon.innerHTML = isRunning ? ICON_PAUSE : ICON_PLAY;
    startPauseLabel.textContent = isRunning ? "Pause" : (remainingMs > 0 && remainingMs < totalMs ? "Resume" : "Start");

    if (isFinished) {
      statusEl.textContent = "Time is up!";
      document.title = "Time is up! · " + BASE_TITLE;
    } else if (warning) {
      statusEl.textContent = "Last 10 seconds";
      document.title = formatted + " · Timer";
    } else if (isRunning) {
      statusEl.textContent = "Running";
      document.title = formatted + " · Timer";
    } else if (remainingMs > 0 && remainingMs < totalMs) {
      statusEl.textContent = "Paused";
      document.title = "Paused · " + formatted;
    } else if (remainingMs > 0) {
      statusEl.textContent = "Ready to start";
      document.title = BASE_TITLE;
    } else {
      statusEl.textContent = "Set a time to begin";
      document.title = BASE_TITLE;
    }

    syncActivePreset();
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function tick() {
    if (!isRunning) return;
    remainingMs = Math.max(0, endAt - Date.now());
    if (remainingMs <= 0) {
      isRunning = false;
      isFinished = true;
      stopLoop();
      setControlsDisabled(false);
      updateUI();
      playChime();
      return;
    }
    updateUI();
    rafId = requestAnimationFrame(tick);
  }

  function startTimer() {
    if (isRunning) return;
    if (remainingMs <= 0) {
      var secs = getInputSeconds();
      totalMs = secs * 1000;
      remainingMs = totalMs;
    }
    if (remainingMs <= 0) {
      statusEl.textContent = "Set a time greater than 0";
      return;
    }
    isFinished = false;
    isRunning = true;
    endAt = Date.now() + remainingMs;
    setControlsDisabled(true);
    updateUI();
    rafId = requestAnimationFrame(tick);
  }

  function pauseTimer() {
    if (!isRunning) return;
    remainingMs = Math.max(0, endAt - Date.now());
    isRunning = false;
    stopLoop();
    updateUI();
  }

  function resetTimer() {
    stopLoop();
    isRunning = false;
    isFinished = false;
    var secs = getInputSeconds();
    totalMs = secs * 1000;
    remainingMs = totalMs;
    setControlsDisabled(false);
    updateUI();
  }

  function addOneMinute() {
    if (isFinished) isFinished = false;
    if (isRunning) {
      endAt += 60000;
      totalMs += 60000;
      remainingMs = Math.max(0, endAt - Date.now());
    } else {
      var newSecs = clamp(Math.round(remainingMs / 1000) + 60, 0, 99 * 3600 + 3599);
      totalMs = newSecs * 1000;
      remainingMs = totalMs;
      syncInputsFromSeconds(newSecs);
    }
    updateUI();
  }

  function applyPreset(seconds) {
    if (isRunning) return;
    isFinished = false;
    syncInputsFromSeconds(seconds);
    totalMs = seconds * 1000;
    remainingMs = totalMs;
    updateUI();
  }

  // Event bindings
  startPauseBtn.addEventListener("click", function () {
    if (isRunning) pauseTimer();
    else startTimer();
  });

  resetBtn.addEventListener("click", resetTimer);
  addMinBtn.addEventListener("click", addOneMinute);

  presetBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var secs = parseInt(btn.getAttribute("data-seconds"), 10);
      if (!isNaN(secs)) applyPreset(secs);
    });
  });

  stepBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (isRunning) return;
      var targetId = btn.getAttribute("data-target");
      var delta = parseInt(btn.getAttribute("data-step"), 10) || 0;
      var input = document.getElementById(targetId);
      if (!input) return;
      var max = targetId === "hours" ? 99 : 59;
      var next = clamp((parseInt(input.value, 10) || 0) + delta, 0, max);
      input.value = next;
      isFinished = false;
      var secs = getInputSeconds();
      totalMs = secs * 1000;
      remainingMs = totalMs;
      updateUI();
    });
  });

  [hoursInput, minutesInput, secondsInput].forEach(function (input) {
    input.addEventListener("input", function () {
      if (isRunning) return;
      isFinished = false;
      var secs = getInputSeconds();
      totalMs = secs * 1000;
      remainingMs = totalMs;
      updateUI();
    });
  });

  muteBtn.addEventListener("click", function () {
    isMuted = !isMuted;
    muteBtn.setAttribute("aria-pressed", isMuted ? "true" : "false");
    soundIcon.innerHTML = isMuted ? ICON_SOUND_OFF : ICON_SOUND_ON;
    soundLabel.textContent = isMuted ? "Muted" : "Sound on";
  });

  testChimeBtn.addEventListener("click", function () {
    if (isMuted) {
      isMuted = false;
      muteBtn.setAttribute("aria-pressed", "false");
      soundIcon.innerHTML = ICON_SOUND_ON;
      soundLabel.textContent = "Sound on";
    }
    playChime();
  });

  activityInput.addEventListener("input", function () {
    var val = activityInput.value.trim();
    activityBanner.textContent = val;
    activityBanner.hidden = val.length === 0;
  });

  function toggleFullscreen() {
    var entering = !document.body.classList.contains("is-timer-fullscreen");
    document.body.classList.toggle("is-timer-fullscreen", entering);
    fsIcon.innerHTML = entering ? ICON_FS_EXIT : ICON_FS_ENTER;
    fullscreenBtn.setAttribute("aria-label", entering ? "Exit fullscreen" : "Toggle fullscreen");
    try {
      if (entering && document.documentElement.requestFullscreen) {
        var p = document.documentElement.requestFullscreen();
        if (p && p.catch) p.catch(function () {});
      } else if (!entering && document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(function () {});
      }
    } catch (e) {}
  }

  fullscreenBtn.addEventListener("click", toggleFullscreen);

  document.addEventListener("fullscreenchange", function () {
    if (!document.fullscreenElement && document.body.classList.contains("is-timer-fullscreen")) {
      document.body.classList.remove("is-timer-fullscreen");
      fsIcon.innerHTML = ICON_FS_ENTER;
      fullscreenBtn.setAttribute("aria-label", "Toggle fullscreen");
    }
  });

  // Keyboard shortcuts
  document.addEventListener("keydown", function (e) {
    var tag = (e.target && e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select") return;
    if (e.code === "Space") {
      e.preventDefault();
      if (isRunning) pauseTimer();
      else startTimer();
    } else if (e.key === "r" || e.key === "R") {
      resetTimer();
    } else if (e.key === "f" || e.key === "F") {
      toggleFullscreen();
    } else if (e.key === "m" || e.key === "M") {
      muteBtn.click();
    } else if (e.key === "Escape" && document.body.classList.contains("is-timer-fullscreen")) {
      toggleFullscreen();
    }
  });

  // Init
  updateUI();
})();
