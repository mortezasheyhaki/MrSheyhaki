/* Free-Time Match — 3 parts × 2 sets of 6 — AEF Starter Unit 7A */
(function () {
  "use strict";

  var GAME_ID = "starter-7a-free-time-match";
  var GAME_NAME = "Free-Time Match";
  var THEME_KEY = "mrsheyhaki-theme";
  var MUTE_KEY = "laFinishMuted";

  var ITEMS = [
    { id: "go-out", label: "go out", image: "https://cdn.imgurl.ir/uploads/i263475_.png", audio: "https://cdn.imgurl.ir/uploads/s54979_.mp3" },
    { id: "play-computer-games", label: "play computer games", image: "https://cdn.imgurl.ir/uploads/c43008_.png", audio: "https://cdn.imgurl.ir/uploads/s325680_.mp3" },
    { id: "exercise", label: "exercise", image: "https://cdn.imgurl.ir/uploads/p01944_.png", audio: "https://cdn.imgurl.ir/uploads/o46822_.mp3" },
    { id: "go-to-the-beach", label: "go to the beach", image: "https://cdn.imgurl.ir/uploads/z211217_.png", audio: "https://cdn.imgurl.ir/uploads/y34635_.mp3" },
    { id: "stay-at-home", label: "stay at home", image: "https://cdn.imgurl.ir/uploads/m038791_.png", audio: "https://cdn.imgurl.ir/uploads/d291411_.mp3" },
    { id: "play-tennis", label: "play tennis", image: "https://cdn.imgurl.ir/uploads/h309983_.png", audio: "https://cdn.imgurl.ir/uploads/f06733_.mp3" },
    { id: "hike", label: "hike", image: "https://cdn.imgurl.ir/uploads/v021773_.png", audio: "https://cdn.imgurl.ir/uploads/a129784_.mp3" },
    { id: "play-the-piano", label: "play the piano", image: "https://cdn.imgurl.ir/uploads/v589989_.png", audio: "https://cdn.imgurl.ir/uploads/v66268_.mp3" },
    { id: "swim", label: "swim", image: "https://cdn.imgurl.ir/uploads/o206840_.png", audio: "https://cdn.imgurl.ir/uploads/l74148_.mp3" },
    { id: "meet-friends", label: "meet friends", image: "https://cdn.imgurl.ir/uploads/r674726_.png", audio: "https://cdn.imgurl.ir/uploads/f0661_.mp3" },
    { id: "relax", label: "relax", image: "https://cdn.imgurl.ir/uploads/p343394_.png", audio: "https://cdn.imgurl.ir/uploads/i212347_.mp3" },
    { id: "travel", label: "travel", image: "https://cdn.imgurl.ir/uploads/o091608_.png", audio: "https://cdn.imgurl.ir/uploads/h07993_.mp3" }
  ];

  var SETS = [
    ["go-out", "play-computer-games", "exercise", "go-to-the-beach", "stay-at-home", "play-tennis"],
    ["hike", "play-the-piano", "swim", "meet-friends", "relax", "travel"]
  ];

  var MODES = [
    {
      id: "word-pic",
      title: "Words → Pictures",
      short: "Words → Pics",
      left: "word",
      right: "pic",
      tip: "Tap a word on the left, then its picture.",
      encourage: "Great matching! You finished Words → Pictures."
    },
    {
      id: "audio-word",
      title: "Audio → Words",
      short: "Audio → Words",
      left: "audio",
      right: "word",
      tip: "Listen on the left, then tap the phrase.",
      encourage: "Nice listening! You finished Audio → Words."
    },
    {
      id: "audio-pic",
      title: "Audio → Pictures",
      short: "Audio → Pics",
      left: "audio",
      right: "pic",
      tip: "Listen on the left, then tap the picture.",
      encourage: "Awesome work! You completed all 3 parts."
    }
  ];

  var TOTAL_PAIRS = SETS.reduce(function (sum, s) { return sum + s.length; }, 0) * MODES.length;

  var app = document.getElementById("game-app");
  if (!app) return;

  var modeIndex = 0;
  var phase = "menu";
  var setIndex = 0;
  var leftOrder = [];
  var rightOrder = [];
  var locked = {};
  var matches = {};
  var selectedLeft = null;
  var currentAudio = null;
  var playingLeft = null;
  var wrongCount = 0;
  var missedIds = {};
  var mistakes = [];
  var totalAttempts = 0;
  var totalMatched = 0;
  var busy = false;

  function byId(id) {
    for (var i = 0; i < ITEMS.length; i++) {
      if (ITEMS[i].id === id) return ITEMS[i];
    }
    return null;
  }

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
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

  function sfx(name) {
    if (isMuted() || !window.LASfx) return;
    try {
      if (typeof window.LASfx[name] === "function") window.LASfx[name]();
    } catch (_) {}
  }

  function isDark() {
    return document.documentElement.getAttribute("data-theme") === "dark";
  }

  function toggleTheme() {
    var next = isDark() ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch (_) {}
    var btn = document.getElementById("mc-theme");
    if (btn) {
      btn.textContent = next === "dark" ? "☀️" : "🌙";
      btn.setAttribute("aria-label", next === "dark" ? "Switch to light mode" : "Switch to dark mode");
    }
    sfx("click");
  }

  function playExit(cb) {
    var scr = app.querySelector(".mc-screen");
    if (!scr) {
      cb();
      return;
    }
    scr.classList.add("mc-screen-leave");
    setTimeout(cb, 160);
  }

  function stopAudio() {
    if (currentAudio) {
      try { currentAudio.pause(); } catch (_) {}
      currentAudio = null;
    }
    playingLeft = null;
    app.querySelectorAll(".mc-play.playing").forEach(function (b) {
      b.classList.remove("playing");
    });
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

  function playAudioFor(leftIndex) {
    var id = leftOrder[leftIndex];
    var c = byId(id);
    if (!c) return;
    if (playingLeft === leftIndex && currentAudio && !currentAudio.paused) {
      stopAudio();
      return;
    }
    stopAudio();
    var btn = app.querySelector('.mc-play[data-i="' + leftIndex + '"]');
    if (!c.audio) {
      speakFallback(c.label);
      return;
    }
    var a = new Audio(c.audio);
    currentAudio = a;
    playingLeft = leftIndex;
    if (btn) btn.classList.add("playing");
    a.play().catch(function () {
      if (btn) btn.classList.remove("playing");
      playingLeft = null;
      speakFallback(c.label);
    });
    a.onended = function () {
      if (btn) btn.classList.remove("playing");
      if (playingLeft === leftIndex) playingLeft = null;
      if (currentAudio === a) currentAudio = null;
    };
    a.onerror = function () {
      if (btn) btn.classList.remove("playing");
      if (playingLeft === leftIndex) playingLeft = null;
      if (currentAudio === a) currentAudio = null;
      speakFallback(c.label);
    };
  }

  function startFullGame() {
    if (window.LAFinish) LAFinish.startTimer();
    totalMatched = 0;
    totalAttempts = 0;
    wrongCount = 0;
    missedIds = {};
    mistakes = [];
    startPart(0);
  }

  function startPart(mi) {
    modeIndex = mi;
    phase = "play";
    startSet(0);
  }

  function startSet(si) {
    stopAudio();
    setIndex = si;
    var ids = SETS[setIndex].slice();
    leftOrder = shuffle(ids);
    rightOrder = shuffle(ids);
    locked = {};
    matches = {};
    selectedLeft = null;
    busy = false;
    phase = "play";
    render();
  }

  function correctCount() {
    return Object.keys(locked).length;
  }

  function setSize() {
    return SETS[setIndex] ? SETS[setIndex].length : 6;
  }

  function selectLeft(i) {
    if (busy || locked[i]) return;
    selectedLeft = i;
    sfx("click");
    app.querySelectorAll(".mc-left-item").forEach(function (el) {
      el.classList.toggle("is-selected", +el.dataset.i === i);
    });
    if (MODES[modeIndex].left === "audio") {
      playAudioFor(i);
    }
  }

  function selectRight(rightId) {
    if (busy) return;
    if (selectedLeft === null) {
      var hint = document.getElementById("mc-hint");
      if (hint) {
        var mode = MODES[modeIndex];
        hint.textContent = mode.left === "audio"
          ? "Play a sound on the left first."
          : "Tap a word on the left first.";
        hint.classList.add("mc-hint-warn");
        setTimeout(function () {
          hint.classList.remove("mc-hint-warn");
        }, 1200);
      }
      sfx("wrong");
      return;
    }
    var used = Object.keys(locked).some(function (li) {
      return matches[li] === rightId;
    });
    if (used) return;

    totalAttempts += 1;
    var leftId = leftOrder[selectedLeft];
    var leftEl = app.querySelector('.mc-left-item[data-i="' + selectedLeft + '"]');
    var rightEl = app.querySelector('.mc-right-item[data-id="' + rightId + '"]');

    if (leftId === rightId) {
      locked[selectedLeft] = true;
      matches[selectedLeft] = rightId;
      totalMatched += 1;
      if (leftEl) {
        leftEl.classList.remove("is-selected");
        leftEl.classList.add("is-correct", "mc-match-pop");
      }
      if (rightEl) {
        rightEl.classList.add("is-correct", "is-used", "mc-match-pop");
        rightEl.disabled = true;
      }
      sfx("correct");
      selectedLeft = null;
      updateProgress();

      if (correctCount() >= setSize()) {
        busy = true;
        setTimeout(function () {
          if (setIndex < SETS.length - 1) {
            startSet(setIndex + 1);
          } else if (modeIndex < MODES.length - 1) {
            sfx("win");
            phase = "between";
            render();
          } else {
            sfx("win");
            phase = "done";
            render();
          }
        }, 580);
      }
    } else {
      busy = true;
      wrongCount += 1;
      var leftItem = byId(leftId);
      var rightItem = byId(rightId);
      var mistakeKey = modeIndex + ":" + leftId;
      if (!missedIds[mistakeKey] && leftItem && rightItem) {
        missedIds[mistakeKey] = true;
        mistakes.push({
          prompt: MODES[modeIndex].title + " · " + leftItem.label,
          yours: rightItem.label,
          answer: leftItem.label
        });
      }
      if (leftEl) leftEl.classList.add("is-wrong");
      if (rightEl) rightEl.classList.add("is-wrong");
      sfx("wrong");
      setTimeout(function () {
        if (leftEl) leftEl.classList.remove("is-wrong", "is-selected");
        if (rightEl) rightEl.classList.remove("is-wrong");
        selectedLeft = null;
        busy = false;
      }, 460);
    }
  }

  function updateProgress() {
    var total = setSize();
    var done = correctCount();
    var el = document.getElementById("mc-progress");
    if (el) {
      el.textContent = "P" + (modeIndex + 1) + "/" + MODES.length + " · Set " + (setIndex + 1) + "/" + SETS.length + " · " + done + "/" + total;
    }
    var fill = document.getElementById("mc-set-progress-fill");
    if (fill) {
      var overallDone = totalMatched;
      fill.style.width = Math.round((overallDone / TOTAL_PAIRS) * 100) + "%";
    }
  }

  function utilityButtonsHtml() {
    var muted = isMuted();
    return (
      '<div class="mc-top-actions">' +
        '<button type="button" class="mc-icon-btn' + (muted ? " is-muted" : "") + '" id="mc-mute" aria-pressed="' + muted + '" aria-label="' + (muted ? "Unmute sound effects" : "Mute sound effects") + '" title="Sound effects">' + (muted ? "🔇" : "🔊") + "</button>" +
        '<button type="button" class="mc-icon-btn" id="mc-theme" aria-label="' + (isDark() ? "Switch to light mode" : "Switch to dark mode") + '" title="Theme">' + (isDark() ? "☀️" : "🌙") + "</button>" +
      "</div>"
    );
  }

  function bindUtilityButtons() {
    var muteBtn = document.getElementById("mc-mute");
    if (muteBtn) {
      muteBtn.onclick = function () {
        var nextMuted = !isMuted();
        setMuted(nextMuted);
        muteBtn.classList.toggle("is-muted", nextMuted);
        muteBtn.setAttribute("aria-pressed", nextMuted ? "true" : "false");
        muteBtn.setAttribute("aria-label", nextMuted ? "Unmute sound effects" : "Mute sound effects");
        muteBtn.textContent = nextMuted ? "🔇" : "🔊";
        if (!nextMuted) sfx("click");
      };
    }
    var themeBtn = document.getElementById("mc-theme");
    if (themeBtn) themeBtn.onclick = toggleTheme;
  }

  function leftCell(id, i, kind) {
    var c = byId(id);
    var isLocked = !!locked[i];
    var sel = selectedLeft === i ? " is-selected" : "";
    var ok = isLocked ? " is-correct" : "";

    if (kind === "audio") {
      return (
        '<div class="mc-left-item' + ok + sel + '" data-i="' + i + '" role="button" tabindex="0" aria-label="Listen to item ' + (i + 1) + '">' +
          '<button type="button" class="mc-play" data-i="' + i + '" aria-label="Play audio ' + (i + 1) + '"' + (isLocked ? " disabled" : "") + ">" +
            '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>' +
            '<div class="eq"><span></span><span></span><span></span><span></span></div>' +
          "</button>" +
        "</div>"
      );
    }

    return (
      '<button type="button" class="mc-left-item mc-word-left' + ok + sel + '" data-i="' + i + '"' + (isLocked ? " disabled" : "") + ">" +
        '<span class="mc-word-label">' + escapeHtml(c.label) + "</span>" +
      "</button>"
    );
  }

  function rightCell(id, kind) {
    var c = byId(id);
    var used = Object.keys(locked).some(function (li) { return matches[li] === id; });
    var usedClass = used ? " is-correct is-used" : "";
    var disabled = used ? " disabled" : "";

    if (kind === "pic") {
      return (
        '<button type="button" class="mc-right-item' + usedClass + '" data-id="' + id + '" aria-label="' + escapeHtml(c.label) + ' picture"' + disabled + ">" +
          '<img class="mc-thumb" src="' + c.image + '" alt="" draggable="false" referrerpolicy="no-referrer" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'block\'" />' +
          '<span class="mc-img-fallback">' + escapeHtml(c.label) + "</span>" +
        "</button>"
      );
    }

    return (
      '<button type="button" class="mc-right-item mc-word' + usedClass + '" data-id="' + id + '"' + disabled + ">" +
        '<span class="mc-word-label">' + escapeHtml(c.label) + "</span>" +
      "</button>"
    );
  }

  function render() {
    if (phase === "menu") {
      app.innerHTML =
        '<div class="mc-screen">' +
          '<header class="mc-topbar">' +
            '<a class="mc-back" href="../" aria-label="Back to Unit 7A games">← <span class="mc-back-text">Games</span></a>' +
            '<div class="mc-head-text">' +
              '<span class="mc-meta-line">Unit 7A · Vocabulary</span>' +
              '<span class="mc-title">Free-Time Match</span>' +
            "</div>" +
            utilityButtonsHtml() +
          "</header>" +
          '<section class="mc-start">' +
            '<div class="mc-hero-svg" aria-hidden="true"><svg viewBox="0 0 64 64" width="44" height="44"><rect x="6" y="10" width="24" height="32" rx="6" fill="#7c3aed"/><rect x="34" y="22" width="24" height="32" rx="6" fill="#10b981"/><circle cx="18" cy="26" r="5" fill="#fff" opacity=".9"/><circle cx="46" cy="38" r="5" fill="#fff" opacity=".9"/></svg></div>' +
            "<h1>Free-Time Match</h1>" +
            '<p class="mc-desc">3 parts · 2 sets of 6 · ' + TOTAL_PAIRS + " matches</p>" +
            '<ol class="mc-part-list">' +
              '<li><span class="mc-part-num">1</span><span>Words → Pictures</span></li>' +
              '<li><span class="mc-part-num">2</span><span>Audio → Words</span></li>' +
              '<li><span class="mc-part-num">3</span><span>Audio → Pictures</span></li>' +
            "</ol>" +
            '<button type="button" class="mc-btn mc-start-btn" id="mc-start">Start Part 1</button>' +
          "</section>" +
        "</div>";
      bindUtilityButtons();
      document.getElementById("mc-start").onclick = function () {
        sfx("click");
        playExit(startFullGame);
      };
      return;
    }

    if (phase === "between") {
      var finished = MODES[modeIndex];
      var next = MODES[modeIndex + 1];
      app.innerHTML =
        '<div class="mc-screen">' +
          '<header class="mc-topbar">' +
            '<a class="mc-back" href="../" aria-label="Back to Unit 7A games">← <span class="mc-back-text">Games</span></a>' +
            '<div class="mc-head-text">' +
              '<span class="mc-meta-line">Unit 7A · Vocabulary</span>' +
              '<span class="mc-title">Free-Time Match</span>' +
            "</div>" +
            utilityButtonsHtml() +
          "</header>" +
          '<section class="mc-start">' +
            '<div class="mc-hero-svg" aria-hidden="true"><svg viewBox="0 0 64 64" width="44" height="44"><path d="M16 33l10 10 22-22" fill="none" stroke="#10b981" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg></div>' +
            "<h1>Part " + (modeIndex + 1) + " complete</h1>" +
            '<p class="mc-desc">' + escapeHtml(finished.encourage) + "</p>" +
            '<p class="mc-next-label">Up next</p>' +
            '<p class="mc-next-title">Part ' + (modeIndex + 2) + " · " + escapeHtml(next.title) + "</p>" +
            '<button type="button" class="mc-btn mc-start-btn" id="mc-continue">Continue</button>' +
          "</section>" +
        "</div>";
      bindUtilityButtons();
      document.getElementById("mc-continue").onclick = function () {
        sfx("click");
        playExit(function () { startPart(modeIndex + 1); });
      };
      return;
    }

    if (phase === "done") {
      var acc = totalAttempts > 0 ? Math.round((totalMatched / totalAttempts) * 100) : 100;
      var firstTryScore = Math.max(0, TOTAL_PAIRS - Object.keys(missedIds).length);
      if (window.LAFinish) {
        var timeMs = LAFinish.stopTimer();
        LAFinish.show({
          gameId: GAME_ID,
          gameName: GAME_NAME,
          category: "Vocabulary",
          unit: "AEF Starter · Unit 7A",
          score: firstTryScore,
          total: TOTAL_PAIRS,
          accuracy: acc,
          timeMs: timeMs,
          mistakes: mistakes,
          onAgain: function () {
            playExit(startFullGame);
          },
          onModes: function () {
            playExit(function () {
              phase = "menu";
              render();
            });
          },
          backHref: "../",
          sound: !isMuted()
        });
        return;
      }
      if (window.LAStars) {
        try {
          LAStars.recordPlay(GAME_ID);
          LAStars.saveFromAccuracy(GAME_ID, acc);
        } catch (_) {}
      }
      app.innerHTML =
        '<div class="mc-screen"><section class="mc-done">' +
          "<h1>All done!</h1>" +
          '<p class="mc-desc">First-try matches: ' + firstTryScore + " / " + TOTAL_PAIRS + " (" + acc + "%)</p>" +
          '<button type="button" class="mc-btn mc-start-btn" id="mc-again">Play again</button>' +
        "</section></div>";
      document.getElementById("mc-again").onclick = startFullGame;
      return;
    }

    var mode = MODES[modeIndex];
    var total = setSize();
    var left = leftOrder.map(function (id, i) { return leftCell(id, i, mode.left); }).join("");
    var right = rightOrder.map(function (id) { return rightCell(id, mode.right); }).join("");
    var progressPct = Math.round((totalMatched / TOTAL_PAIRS) * 100);

    app.innerHTML =
      '<div class="mc-screen">' +
        '<header class="mc-topbar">' +
          '<a class="mc-back" href="../" aria-label="Back to Unit 7A games">← <span class="mc-back-text">Games</span></a>' +
          '<div class="mc-head-text">' +
            '<span class="mc-meta-line">Part ' + (modeIndex + 1) + " of " + MODES.length + " · Set " + (setIndex + 1) + "/" + SETS.length + "</span>" +
            '<span class="mc-title">' + escapeHtml(mode.title) + "</span>" +
          "</div>" +
          utilityButtonsHtml() +
        "</header>" +
        '<div class="mc-status-row">' +
          '<div class="mc-set-progress" aria-hidden="true"><span class="mc-set-progress-fill" id="mc-set-progress-fill" style="width:' + progressPct + '%"></span></div>' +
          '<span class="mc-progress" id="mc-progress">P' + (modeIndex + 1) + "/" + MODES.length + " · Set " + (setIndex + 1) + "/" + SETS.length + " · " + correctCount() + "/" + total + "</span>" +
        "</div>" +
        '<p class="mc-instruction" id="mc-hint">' + escapeHtml(mode.tip) + "</p>" +
        '<div class="mc-board is-entering">' +
          '<div class="mc-col">' + left + "</div>" +
          '<div class="mc-col">' + right + "</div>" +
        "</div>" +
        '<div class="mc-actions">' +
          '<button type="button" class="mc-btn secondary" id="mc-reset">Shuffle set</button>' +
        "</div>" +
      "</div>";

    bindUtilityButtons();

    setTimeout(function () {
      var board = app.querySelector(".mc-board");
      if (board) board.classList.remove("is-entering");
    }, 360);

    app.querySelectorAll(".mc-left-item").forEach(function (el) {
      el.onclick = function () { selectLeft(+el.dataset.i); };
    });
    app.querySelectorAll(".mc-play").forEach(function (btn) {
      btn.onclick = function (e) {
        e.stopPropagation();
        var i = +btn.dataset.i;
        if (locked[i]) return;
        selectLeft(i);
      };
    });
    app.querySelectorAll(".mc-right-item").forEach(function (btn) {
      btn.onclick = function () { selectRight(btn.dataset.id); };
    });
    document.getElementById("mc-reset").onclick = function () {
      sfx("click");
      playExit(function () { startSet(setIndex); });
    };
  }

  ITEMS.forEach(function (c) {
    var img = new Image();
    img.src = c.image;
  });

  render();
})();
