/* Free-Time Listen & Write — AEF Starter Unit 7A */
(function () {
  "use strict";

  var GAME_ID = "starter-7a-free-time-listen-write";
  var GAME_NAME = "Free-Time Listen & Write";
  var THEME_KEY = "mrsheyhaki-theme";
  var MUTE_KEY = "laFinishMuted";

  var ITEMS = [
    { label: "go out", image: "https://cdn.imgurl.ir/uploads/i263475_.png", audio: "https://cdn.imgurl.ir/uploads/s54979_.mp3" },
    { label: "play computer games", image: "https://cdn.imgurl.ir/uploads/c43008_.png", audio: "https://cdn.imgurl.ir/uploads/s325680_.mp3" },
    { label: "exercise", image: "https://cdn.imgurl.ir/uploads/p01944_.png", audio: "https://cdn.imgurl.ir/uploads/o46822_.mp3" },
    { label: "go to the beach", image: "https://cdn.imgurl.ir/uploads/z211217_.png", audio: "https://cdn.imgurl.ir/uploads/y34635_.mp3" },
    { label: "stay at home", image: "https://cdn.imgurl.ir/uploads/m038791_.png", audio: "https://cdn.imgurl.ir/uploads/d291411_.mp3" },
    { label: "play tennis", image: "https://cdn.imgurl.ir/uploads/h309983_.png", audio: "https://cdn.imgurl.ir/uploads/f06733_.mp3" },
    { label: "hike", image: "https://cdn.imgurl.ir/uploads/v021773_.png", audio: "https://cdn.imgurl.ir/uploads/a129784_.mp3" },
    { label: "play the piano", image: "https://cdn.imgurl.ir/uploads/v589989_.png", audio: "https://cdn.imgurl.ir/uploads/v66268_.mp3" },
    { label: "swim", image: "https://cdn.imgurl.ir/uploads/o206840_.png", audio: "https://cdn.imgurl.ir/uploads/l74148_.mp3" },
    { label: "meet friends", image: "https://cdn.imgurl.ir/uploads/r674726_.png", audio: "https://cdn.imgurl.ir/uploads/f0661_.mp3" },
    { label: "relax", image: "https://cdn.imgurl.ir/uploads/p343394_.png", audio: "https://cdn.imgurl.ir/uploads/i212347_.mp3" },
    { label: "travel", image: "https://cdn.imgurl.ir/uploads/o091608_.png", audio: "https://cdn.imgurl.ir/uploads/h07993_.mp3" }
  ];

  var pic = document.getElementById("pic");
  var picFallback = document.getElementById("picFallback");
  var playBtn = document.getElementById("playBtn");
  var playIcon = document.getElementById("playIcon");
  var input = document.getElementById("input");
  var form = document.getElementById("form");
  var feedback = document.getElementById("feedback");
  var prog = document.getElementById("prog");
  var progressFill = document.getElementById("progressFill");
  var checkBtn = document.getElementById("checkBtn");
  var skipBtn = document.getElementById("skipBtn");
  var hintBtn = document.getElementById("hintBtn");
  var muteBtn = document.getElementById("muteBtn");
  var themeBtn = document.getElementById("themeBtn");

  var deck = [];
  var index = 0;
  var score = 0;
  var hintLevel = 0;
  var mistakes = [];
  var audio = null;
  var locked = false;

  function syncViewport() {
    if (window.visualViewport) {
      document.documentElement.style.setProperty("--lw-vvh", Math.round(window.visualViewport.height) + "px");
      window.scrollTo(0, 0);
    }
  }
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", syncViewport);
    syncViewport();
  }

  function isMuted() {
    try {
      return localStorage.getItem(MUTE_KEY) === "1";
    } catch (_) {
      return false;
    }
  }

  function setMuted(muted) {
    try {
      if (muted) localStorage.setItem(MUTE_KEY, "1");
      else localStorage.removeItem(MUTE_KEY);
    } catch (_) {}
  }

  function syncMuteBtn() {
    if (!muteBtn) return;
    var muted = isMuted();
    muteBtn.classList.toggle("is-muted", muted);
    muteBtn.setAttribute("aria-pressed", muted ? "true" : "false");
    muteBtn.setAttribute("aria-label", muted ? "Unmute sound effects" : "Mute sound effects");
    muteBtn.textContent = muted ? "🔇" : "🔊";
  }

  function sfx(name) {
    if (isMuted() || !window.LASfx) return;
    try {
      if (typeof window.LASfx[name] === "function") window.LASfx[name]();
    } catch (_) {}
  }

  function isDark() {
    return document.documentElement.getAttribute("data-theme") === "dark";
  }

  function syncThemeBtn() {
    if (!themeBtn) return;
    themeBtn.textContent = isDark() ? "☀️" : "🌙";
    themeBtn.setAttribute("aria-label", isDark() ? "Switch to light mode" : "Switch to dark mode");
  }

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = isDark() ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem(THEME_KEY, next); } catch (_) {}
      syncThemeBtn();
      sfx("click");
    });
  }

  if (muteBtn) {
    muteBtn.addEventListener("click", function () {
      var nextMuted = !isMuted();
      setMuted(nextMuted);
      syncMuteBtn();
      if (!nextMuted) sfx("click");
    });
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }

  function clean(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/[’']/g, "'")
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function stopAudio() {
    if (audio) {
      try { audio.pause(); } catch (_) {}
      audio = null;
    }
    playBtn.classList.remove("is-playing");
    playIcon.textContent = "▶";
  }

  function speakFallback(text) {
    try {
      if (!("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = "en-US";
      u.rate = 0.9;
      window.speechSynthesis.speak(u);
    } catch (_) {}
  }

  function playAudio() {
    var item = deck[index];
    if (!item) return;
    stopAudio();
    if (!item.audio) {
      speakFallback(item.label);
      return;
    }
    audio = new Audio(item.audio);
    playBtn.classList.add("is-playing");
    playIcon.textContent = "❚❚";
    audio.play().catch(function () {
      playBtn.classList.remove("is-playing");
      playIcon.textContent = "▶";
      speakFallback(item.label);
    });
    audio.onended = function () {
      playBtn.classList.remove("is-playing");
      playIcon.textContent = "▶";
      audio = null;
    };
    audio.onerror = function () {
      playBtn.classList.remove("is-playing");
      playIcon.textContent = "▶";
      audio = null;
      speakFallback(item.label);
    };
  }

  function showItem() {
    locked = false;
    hintLevel = 0;
    stopAudio();
    var item = deck[index];
    prog.textContent = (index + 1) + " / " + deck.length;
    if (progressFill) {
      progressFill.style.width = Math.round((index / deck.length) * 100) + "%";
    }
    feedback.textContent = "";
    feedback.className = "feedback";
    input.value = "";
    input.disabled = false;
    checkBtn.disabled = false;
    skipBtn.disabled = false;
    hintBtn.disabled = false;
    input.classList.remove("ok", "bad");
    picFallback.hidden = true;
    pic.style.display = "";
    pic.onload = function () { picFallback.hidden = true; };
    pic.onerror = function () {
      pic.style.display = "none";
      picFallback.hidden = false;
      picFallback.textContent = item.label.charAt(0).toUpperCase();
    };
    pic.src = item.image;
    pic.alt = "Free-time activity";
  }

  function isCorrect(val, answer) {
    var a = clean(answer);
    var v = clean(val);
    if (!v) return false;
    if (v === a) return true;
    if (v === "a " + a || v === "an " + a || v === "to " + a) return true;
    return false;
  }

  function next() {
    index += 1;
    if (index >= deck.length) {
      finish();
      return;
    }
    showItem();
  }

  function restart() {
    deck = shuffle(ITEMS);
    index = 0;
    score = 0;
    mistakes = [];
    if (window.LAFinish) LAFinish.startTimer();
    showItem();
  }

  function finish() {
    stopAudio();
    if (progressFill) progressFill.style.width = "100%";
    sfx("win");
    var total = deck.length;
    var pct = total ? Math.round((score / total) * 100) : 0;

    if (window.LAFinish) {
      var timeMs = LAFinish.stopTimer ? LAFinish.stopTimer() : null;
      LAFinish.show({
        gameId: GAME_ID,
        gameName: GAME_NAME,
        category: "Listening",
        unit: "AEF Starter · Unit 7A",
        score: score,
        total: total,
        timeMs: timeMs,
        mistakes: mistakes,
        backHref: "../",
        onAgain: restart,
        sound: !isMuted()
      });
      return;
    }

    if (window.LAStars && LAStars.saveFromAccuracy) {
      try {
        LAStars.recordPlay(GAME_ID);
        LAStars.saveFromAccuracy(GAME_ID, pct);
      } catch (_) {}
    }
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (locked) return;
    var val = input.value.trim();
    if (!val) {
      feedback.textContent = "Listen and type your answer first.";
      feedback.className = "feedback";
      return;
    }
    var item = deck[index];
    var ok = isCorrect(val, item.label);
    locked = true;
    input.disabled = true;
    checkBtn.disabled = true;
    skipBtn.disabled = true;
    hintBtn.disabled = true;
    if (ok) {
      score += 1;
      input.classList.add("ok");
      feedback.textContent = "Correct!";
      feedback.className = "feedback is-ok";
      sfx("correct");
      setTimeout(next, 750);
    } else {
      input.classList.add("bad");
      feedback.textContent = "Answer: " + item.label;
      feedback.className = "feedback is-bad";
      mistakes.push({ prompt: "Free-time activity #" + (index + 1), yours: val, answer: item.label });
      sfx("wrong");
      setTimeout(next, 1400);
    }
  });

  playBtn.addEventListener("click", function () {
    if (playBtn.classList.contains("is-playing")) stopAudio();
    else playAudio();
  });

  skipBtn.addEventListener("click", function () {
    if (locked) return;
    locked = true;
    var item = deck[index];
    feedback.textContent = "Answer: " + item.label;
    feedback.className = "feedback is-bad";
    mistakes.push({ prompt: "Free-time activity #" + (index + 1), yours: "(skipped)", answer: item.label });
    input.disabled = true;
    checkBtn.disabled = true;
    skipBtn.disabled = true;
    hintBtn.disabled = true;
    sfx("wrong");
    setTimeout(next, 1150);
  });

  hintBtn.addEventListener("click", function () {
    if (locked) return;
    hintLevel += 1;
    var hint = deck[index].label
      .split(" ")
      .map(function (w) {
        var show = Math.min(w.length, hintLevel);
        return w.slice(0, show) + "_".repeat(Math.max(0, w.length - show));
      })
      .join(" ");
    feedback.textContent = "Hint: " + hint;
    feedback.className = "feedback";
    sfx("pop");
  });

  syncThemeBtn();
  syncMuteBtn();
  restart();
})();
