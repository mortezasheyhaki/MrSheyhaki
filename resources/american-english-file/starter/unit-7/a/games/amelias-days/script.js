/**
 * Amelia's Days · listening game
 * Listen to the audio and pick Friday, Saturday or Sunday for each sentence.
 * Unit 7A | American English File Starter | Mr. Sheyhaki
 */
(function () {
  "use strict";

  var GAME_ID = "starter-7a-amelias-days";
  var AUDIO_LOCAL = "./audio.mp3";
  var AUDIO_CDN = "https://cdn.imgurl.ir/uploads/x520471_.mp3";
  var DAYS = ["Friday", "Saturday", "Sunday"];
  var MUTE_KEY = "laFinishMuted";
  var THEME_KEY = "mrsheyhaki-theme";

  var ITEMS = [
    { text: "She does housework.", answer: "Sunday" },
    { text: "She gets up at 5:00 a.m.", answer: "Saturday" },
    { text: "She gets up at about 9:00 a.m.", answer: "Sunday" },
    { text: "She goes to a restaurant with her husband.", answer: "Friday" },
    { text: "She goes to the supermarket.", answer: "Saturday" },
    { text: "She has lunch with her sister.", answer: "Sunday" },
    { text: "She meets friends.", answer: "Friday" },
    { text: "She watches TV.", answer: "Saturday" },
    { text: "She works until 6:00 p.m.", answer: "Saturday" }
  ];

  var TOTAL_ITEMS = ITEMS.length;
  var SCORED = ITEMS.filter(function (it) { return it.answer; }).length;
  var selections = new Array(TOTAL_ITEMS).fill(null);
  var checked = false;
  var timerStarted = false;
  var usedFallback = false;
  var isSlow = false;

  var $ = function (id) { return document.getElementById(id); };
  var list = $("sentenceList");
  var playBtn = $("playBtn");
  var playIcon = $("playIcon");
  var replayBtn = $("replayBtn");
  var speedBtn = $("speedBtn");
  var seekBar = $("seekBar");
  var currentTimeEl = $("currentTime");
  var durationEl = $("duration");
  var progressText = $("progressText");
  var progressFill = $("progressFill");
  var feedback = $("feedback");
  var checkBtn = $("checkBtn");
  var resetBtn = $("resetBtn");
  var muteBtn = $("muteBtn");
  var themeBtn = $("themeBtn");

  function isMuted() {
    try { return localStorage.getItem(MUTE_KEY) === "1"; } catch (e) { return false; }
  }

  function sfx(name) {
    if (isMuted()) return;
    try {
      if (window.LASfx && typeof window.LASfx[name] === "function") {
        window.LASfx[name]();
      }
    } catch (e) {}
  }

  function paintMute() {
    if (!muteBtn) return;
    var m = isMuted();
    muteBtn.textContent = m ? "🔇" : "🔊";
    muteBtn.setAttribute("aria-label", m ? "Unmute sound effects" : "Mute sound effects");
  }

  function toggleMute() {
    try { localStorage.setItem(MUTE_KEY, isMuted() ? "0" : "1"); } catch (e) {}
    paintMute();
    if (!isMuted()) sfx("click");
  }

  function applyTheme(dark) {
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#0c111d" : "#f4f6fb");
    if (themeBtn) {
      themeBtn.textContent = dark ? "☀️" : "🌙";
      themeBtn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    }
    try { localStorage.setItem(THEME_KEY, dark ? "dark" : "light"); } catch (e) {}
    paintSeek(Number(seekBar.value) || 0);
  }

  function ensureTimer() {
    if (timerStarted) return;
    timerStarted = true;
    try {
      if (window.LAFinish && typeof window.LAFinish.startTimer === "function") {
        window.LAFinish.startTimer();
      }
    } catch (e) {}
  }

  var audio = new Audio();
  audio.preload = "auto";
  audio.src = AUDIO_LOCAL;

  audio.addEventListener("error", function () {
    if (!usedFallback) {
      usedFallback = true;
      audio.src = AUDIO_CDN;
      audio.load();
    }
  });

  function fmt(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    var m = Math.floor(sec / 60);
    var s = Math.floor(sec % 60);
    return m + ":" + (s < 10 ? "0" : "") + s;
  }

  function setPlayIcon(playing) {
    playIcon.textContent = playing ? "❚❚" : "▶";
    playBtn.setAttribute("aria-label", playing ? "Pause audio" : "Play audio");
    playBtn.classList.toggle("is-playing", playing);
  }

  function paintSeek(pct) {
    var dark = document.documentElement.getAttribute("data-theme") === "dark";
    var track = dark ? "rgba(148,163,184,0.24)" : "#e2e8f0";
    seekBar.value = String(pct);
    seekBar.style.background =
      "linear-gradient(90deg, #7c3aed 0%, #0284c7 " + pct + "%, " + track + " " + pct + "%, " + track + " 100%)";
  }

  playBtn.addEventListener("click", function () {
    ensureTimer();
    if (audio.paused) {
      audio.playbackRate = isSlow ? 0.85 : 1;
      audio.play().catch(function () {
        if (!usedFallback) {
          usedFallback = true;
          audio.src = AUDIO_CDN;
          audio.playbackRate = isSlow ? 0.85 : 1;
          audio.play().catch(function () {
            feedback.textContent = "Could not play audio. Check your connection and try again.";
            feedback.className = "feedback is-wrong";
          });
        } else {
          feedback.textContent = "Could not play audio. Check your connection and try again.";
          feedback.className = "feedback is-wrong";
        }
      });
    } else {
      audio.pause();
    }
  });

  replayBtn.addEventListener("click", function () {
    ensureTimer();
    sfx("click");
    audio.currentTime = 0;
    audio.playbackRate = isSlow ? 0.85 : 1;
    audio.play().catch(function () {});
  });

  if (speedBtn) {
    speedBtn.addEventListener("click", function () {
      sfx("click");
      isSlow = !isSlow;
      audio.playbackRate = isSlow ? 0.85 : 1;
      speedBtn.textContent = isSlow ? "0.85×" : "1×";
      speedBtn.classList.toggle("is-slow", isSlow);
      speedBtn.setAttribute("aria-label", isSlow ? "Speed 0.85x. Tap for normal speed." : "Normal speed. Tap for slower audio.");
    });
  }

  audio.addEventListener("play", function () { setPlayIcon(true); });
  audio.addEventListener("pause", function () { setPlayIcon(false); });
  audio.addEventListener("ended", function () { setPlayIcon(false); });
  audio.addEventListener("loadedmetadata", function () {
    durationEl.textContent = fmt(audio.duration);
  });
  audio.addEventListener("timeupdate", function () {
    currentTimeEl.textContent = fmt(audio.currentTime);
    if (audio.duration && isFinite(audio.duration)) {
      paintSeek((audio.currentTime / audio.duration) * 100);
    }
  });
  seekBar.addEventListener("input", function () {
    var pct = Number(seekBar.value);
    paintSeek(pct);
    if (audio.duration && isFinite(audio.duration)) {
      audio.currentTime = (pct / 100) * audio.duration;
    }
  });

  function buildList() {
    list.innerHTML = "";
    ITEMS.forEach(function (item, i) {
      var li = document.createElement("li");
      li.className = "sentence";
      li.dataset.index = String(i);
      var text = document.createElement("p");
      text.className = "sentence-text";
      text.textContent = (i + 1) + ". " + item.text;
      var row = document.createElement("div");
      row.className = "day-row";
      row.setAttribute("role", "radiogroup");
      row.setAttribute("aria-label", "Day for sentence " + (i + 1));
      DAYS.forEach(function (day) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "day-btn";
        b.dataset.day = day;
        b.setAttribute("role", "radio");
        b.setAttribute("aria-checked", "false");
        b.textContent = day;
        b.addEventListener("click", function () {
          if (checked) return;
          ensureTimer();
          sfx("click");
          selections[i] = day;
          paint(i);
          updateProgress();
        });
        row.appendChild(b);
      });
      li.appendChild(text);
      li.appendChild(row);
      list.appendChild(li);
    });
  }

  function rowEl(i) {
    return list.querySelector('.sentence[data-index="' + i + '"]');
  }

  function paint(i) {
    var li = rowEl(i);
    if (!li) return;
    li.querySelectorAll(".day-btn").forEach(function (b) {
      var on = selections[i] === b.dataset.day;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-checked", on ? "true" : "false");
    });
  }

  function answeredCount() {
    return selections.filter(function (s) { return Boolean(s); }).length;
  }

  function updateProgress() {
    var n = answeredCount();
    progressText.textContent = n + " / " + TOTAL_ITEMS;
    if (progressFill) progressFill.style.width = ((n / TOTAL_ITEMS) * 100) + "%";
    checkBtn.disabled = checked || n < TOTAL_ITEMS;
    if (!checked) {
      feedback.textContent = n < TOTAL_ITEMS
        ? "Pick a day for each sentence (" + (TOTAL_ITEMS - n) + " left)."
        : "All answered! Press Check.";
      feedback.className = "feedback";
    }
  }

  checkBtn.addEventListener("click", function () {
    if (checked || answeredCount() < TOTAL_ITEMS) return;
    checked = true;
    var correct = 0;
    var mistakes = [];
    var timeMs = 0;
    try {
      if (window.LAFinish && typeof window.LAFinish.stopTimer === "function") {
        timeMs = window.LAFinish.stopTimer() || 0;
      }
    } catch (e) {}

    ITEMS.forEach(function (item, i) {
      var li = rowEl(i);
      li.classList.remove("is-right", "is-wrong", "is-nokey");
      li.querySelectorAll(".day-btn").forEach(function (b) { b.disabled = true; });
      if (!item.answer) {
        li.classList.add("is-nokey");
        return;
      }
      var ok = selections[i] === item.answer;
      if (ok) {
        correct++;
      } else {
        mistakes.push({
          prompt: item.text,
          answer: item.answer,
          picked: selections[i]
        });
      }
      li.classList.add(ok ? "is-right" : "is-wrong");
      if (!ok) {
        li.querySelectorAll(".day-btn").forEach(function (b) {
          if (b.dataset.day === item.answer) b.classList.add("is-answer");
        });
      }
    });

    var accuracy = SCORED > 0 ? Math.round((correct / SCORED) * 100) : 0;
    sfx(correct === SCORED ? "win" : correct >= Math.ceil(SCORED * 0.6) ? "correct" : "wrong");

    checkBtn.disabled = true;
    resetBtn.textContent = "Try again";
    feedback.textContent = "You got " + correct + " of " + SCORED + " right.";
    feedback.className = "feedback " + (correct === SCORED ? "is-right" : "is-partial");

    if (window.LAFinish && typeof window.LAFinish.show === "function" && SCORED > 0) {
      setTimeout(function () {
        window.LAFinish.show({
          gameId: GAME_ID,
          gameName: "Amelia's Days",
          category: "Listening",
          unit: "AEF Starter · Unit 7A",
          score: correct,
          total: SCORED,
          accuracy: accuracy,
          timeMs: timeMs,
          mistakes: mistakes,
          onAgain: resetAll,
          backHref: "../",
          sound: !isMuted()
        });
      }, correct === SCORED ? 500 : 900);
    } else if (window.LAStars && SCORED > 0) {
      try {
        window.LAStars.recordPlay(GAME_ID);
        window.LAStars.saveFromAccuracy(GAME_ID, accuracy);
      } catch (e) {}
    }
  });

  function resetAll() {
    sfx("click");
    checked = false;
    timerStarted = false;
    for (var i = 0; i < TOTAL_ITEMS; i++) selections[i] = null;
    buildList();
    resetBtn.textContent = "Reset";
    updateProgress();
  }

  resetBtn.addEventListener("click", resetAll);

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      sfx("click");
      applyTheme(document.documentElement.getAttribute("data-theme") !== "dark");
    });
  }
  if (muteBtn) muteBtn.addEventListener("click", toggleMute);

  applyTheme(document.documentElement.getAttribute("data-theme") === "dark");
  paintMute();
  buildList();
  updateProgress();
})();
