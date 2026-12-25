/* Free-Time Flashcards — AEF Starter Unit 7A */
(function () {
  "use strict";

  var GAME_ID = "starter-7a-free-time-flashcards";
  var GAME_NAME = "Free-Time Flashcards";
  var THEME_KEY = "mrsheyhaki-theme";
  var MUTE_KEY = "laFinishMuted";

  var CARDS = [
    { id: "go-out", label: "Go out", image: "https://cdn.imgurl.ir/uploads/i263475_.png", audio: "https://cdn.imgurl.ir/uploads/s54979_.mp3" },
    { id: "play-computer-games", label: "Play computer games", image: "https://cdn.imgurl.ir/uploads/c43008_.png", audio: "https://cdn.imgurl.ir/uploads/s325680_.mp3" },
    { id: "exercise", label: "Exercise", image: "https://cdn.imgurl.ir/uploads/p01944_.png", audio: "https://cdn.imgurl.ir/uploads/o46822_.mp3" },
    { id: "go-to-the-beach", label: "Go to the beach", image: "https://cdn.imgurl.ir/uploads/z211217_.png", audio: "https://cdn.imgurl.ir/uploads/y34635_.mp3" },
    { id: "stay-at-home", label: "Stay at home", image: "https://cdn.imgurl.ir/uploads/m038791_.png", audio: "https://cdn.imgurl.ir/uploads/d291411_.mp3" },
    { id: "play-tennis", label: "Play tennis", image: "https://cdn.imgurl.ir/uploads/h309983_.png", audio: "https://cdn.imgurl.ir/uploads/f06733_.mp3" },
    { id: "hike", label: "Hike", image: "https://cdn.imgurl.ir/uploads/v021773_.png", audio: "https://cdn.imgurl.ir/uploads/a129784_.mp3" },
    { id: "play-the-piano", label: "Play the piano", image: "https://cdn.imgurl.ir/uploads/v589989_.png", audio: "https://cdn.imgurl.ir/uploads/v66268_.mp3" },
    { id: "swim", label: "Swim", image: "https://cdn.imgurl.ir/uploads/o206840_.png", audio: "https://cdn.imgurl.ir/uploads/l74148_.mp3" },
    { id: "meet-friends", label: "Meet friends", image: "https://cdn.imgurl.ir/uploads/r674726_.png", audio: "https://cdn.imgurl.ir/uploads/f0661_.mp3" },
    { id: "relax", label: "Relax", image: "https://cdn.imgurl.ir/uploads/p343394_.png", audio: "https://cdn.imgurl.ir/uploads/i212347_.mp3" },
    { id: "travel", label: "Travel", image: "https://cdn.imgurl.ir/uploads/o091608_.png", audio: "https://cdn.imgurl.ir/uploads/h07993_.mp3" }
  ];

  var app = document.getElementById("game-app");
  if (!app) return;

  var deck = CARDS.slice();
  var index = 0;
  var flipped = false;
  var currentAudio = null;
  var phase = "play";
  var playAfterNav = false;
  var shuffled = false;
  var draggedRecently = false;
  var seenIds = {};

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
    var btn = document.getElementById("fc-theme");
    if (btn) {
      btn.textContent = next === "dark" ? "☀️" : "🌙";
      btn.setAttribute("aria-label", next === "dark" ? "Switch to light mode" : "Switch to dark mode");
    }
    sfx("click");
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

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function stopAudio() {
    if (currentAudio) {
      try {
        currentAudio.pause();
      } catch (_) {}
      currentAudio = null;
    }
    app.querySelectorAll(".fc-audio-btn.playing").forEach(function (b) {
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

  function playCurrent() {
    var card = deck[index];
    if (!card) return;
    stopAudio();
    var btn = app.querySelector(".fc-audio-btn");
    if (!card.audio) {
      speakFallback(card.label);
      return;
    }
    var a = new Audio(card.audio);
    currentAudio = a;
    if (btn) btn.classList.add("playing");
    a.play().catch(function () {
      if (btn) btn.classList.remove("playing");
      currentAudio = null;
      speakFallback(card.label);
    });
    a.onended = function () {
      if (btn) btn.classList.remove("playing");
      if (currentAudio === a) currentAudio = null;
    };
    a.onerror = function () {
      if (btn) btn.classList.remove("playing");
      if (currentAudio === a) currentAudio = null;
      speakFallback(card.label);
    };
  }

  function markSeen() {
    var card = deck[index];
    if (card) seenIds[card.id] = true;
  }

  function go(delta, fromNav) {
    var next = index + delta;
    if (next < 0) return;
    if (next >= deck.length) {
      finish();
      return;
    }
    sfx("click");
    stopAudio();
    flipped = false;
    index = next;
    markSeen();
    playAfterNav = !!fromNav;
    render();
  }

  function flip() {
    flipped = !flipped;
    sfx("pop");
    var card = app.querySelector(".fc-card");
    if (card) {
      card.classList.toggle("is-flipped", flipped);
      card.setAttribute("aria-pressed", flipped ? "true" : "false");
    }
  }

  function toggleShuffle() {
    sfx("click");
    shuffled = !shuffled;
    stopAudio();
    deck = shuffled ? shuffle(CARDS) : CARDS.slice();
    index = 0;
    flipped = false;
    seenIds = {};
    markSeen();
    render();
  }

  function restart() {
    if (window.LAFinish) LAFinish.startTimer();
    stopAudio();
    deck = shuffled ? shuffle(CARDS) : CARDS.slice();
    index = 0;
    flipped = false;
    phase = "play";
    playAfterNav = false;
    seenIds = {};
    markSeen();
    render();
  }

  function finish() {
    stopAudio();
    sfx("win");
    phase = "done";
    render();
  }

  function bindSwipe(el) {
    if (!el) return;
    var startX = 0;
    var startY = 0;
    var dx = 0;
    var dragging = false;

    function onStart(x, y) {
      startX = x;
      startY = y;
      dx = 0;
      dragging = true;
      draggedRecently = false;
      el.classList.add("dragging");
    }
    function onMove(x, y) {
      if (!dragging) return;
      dx = x - startX;
      var dy = y - startY;
      if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 14) {
        dragging = false;
        el.classList.remove("dragging");
        el.style.transform = "";
        return;
      }
      if (Math.abs(dx) > 10) draggedRecently = true;
      el.style.transform = "translateX(" + dx * 0.45 + "px) rotate(" + dx * 0.035 + "deg)";
    }
    function onEnd() {
      if (!dragging) return;
      dragging = false;
      el.classList.remove("dragging");
      var threshold = Math.min(80, el.offsetWidth * 0.22);
      if (dx < -threshold) {
        el.style.transform = "";
        go(1, true);
      } else if (dx > threshold) {
        el.style.transform = "";
        go(-1, true);
      } else {
        el.style.transition = "transform 0.2s ease";
        el.style.transform = "";
        setTimeout(function () {
          el.style.transition = "";
          draggedRecently = false;
        }, 220);
      }
      dx = 0;
    }

    el.addEventListener("touchstart", function (e) {
      var t = e.changedTouches[0];
      onStart(t.clientX, t.clientY);
    }, { passive: true });
    el.addEventListener("touchmove", function (e) {
      var t = e.changedTouches[0];
      onMove(t.clientX, t.clientY);
    }, { passive: true });
    el.addEventListener("touchend", onEnd, { passive: true });
    el.addEventListener("touchcancel", onEnd, { passive: true });

    el.addEventListener("mousedown", function (e) {
      if (e.button !== 0) return;
      e.preventDefault();
      onStart(e.clientX, e.clientY);
      function move(ev) {
        onMove(ev.clientX, ev.clientY);
      }
      function up() {
        window.removeEventListener("mousemove", move);
        window.removeEventListener("mouseup", up);
        onEnd();
      }
      window.addEventListener("mousemove", move);
      window.addEventListener("mouseup", up);
    });

    el.addEventListener("keydown", function (e) {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        flip();
      }
    });
  }

  function render() {
    if (phase === "done") {
      var seenCount = Math.max(Object.keys(seenIds).length, CARDS.length);
      if (window.LAFinish) {
        try {
          var timeMs = LAFinish.stopTimer();
          LAFinish.show({
            gameId: GAME_ID,
            gameName: GAME_NAME,
            category: "Vocabulary",
            unit: "AEF Starter · Unit 7A",
            score: seenCount,
            total: CARDS.length,
            stars: 3,
            timeMs: timeMs,
            onAgain: restart,
            onModes: restart,
            backHref: "../",
            sound: !isMuted()
          });
          return;
        } catch (e) {
          console.warn(e);
        }
      }
      app.innerHTML =
        '<section class="fc-done">' +
        '<div class="fc-trophy" aria-hidden="true">🏆</div>' +
        "<h1>All done!</h1>" +
        "<p>You reviewed all " + CARDS.length + " free-time cards.</p>" +
        '<div class="fc-actions">' +
        '<button type="button" class="fc-btn" id="fc-again">Play again</button>' +
        '<a class="fc-btn secondary" href="../">Back to games</a>' +
        "</div></section>";
      document.getElementById("fc-again").onclick = restart;
      return;
    }

    var card = deck[index];
    var isFirst = index === 0;
    var isLast = index === deck.length - 1;
    var pct = ((index + 1) / deck.length) * 100;
    var muted = isMuted();

    app.innerHTML =
      '<header class="fc-topbar">' +
        '<a class="fc-back" href="../" aria-label="Back to Unit 7A games">← <span class="fc-back-text">Games</span></a>' +
        '<div class="fc-head-text">' +
          '<span class="fc-meta-line">Unit 7A · Vocabulary</span>' +
          '<span class="fc-title">Free-Time Flashcards</span>' +
        "</div>" +
        '<div class="fc-top-actions">' +
          '<button type="button" class="fc-icon-btn' + (shuffled ? " is-on" : "") + '" id="fc-shuffle" aria-pressed="' + shuffled + '" aria-label="' + (shuffled ? "Shuffle on" : "Shuffle off") + '" title="Shuffle">🔀</button>' +
          '<button type="button" class="fc-icon-btn' + (muted ? " is-muted" : "") + '" id="fc-mute" aria-pressed="' + muted + '" aria-label="' + (muted ? "Unmute sound effects" : "Mute sound effects") + '" title="Sound effects">' + (muted ? "🔇" : "🔊") + "</button>" +
          '<button type="button" class="fc-icon-btn" id="fc-theme" aria-label="' + (isDark() ? "Switch to light mode" : "Switch to dark mode") + '" title="Theme">' + (isDark() ? "☀️" : "🌙") + "</button>" +
        "</div>" +
      "</header>" +
      '<div class="fc-progress-row">' +
        '<div class="fc-progress" aria-hidden="true"><div class="fc-progress-fill" style="width:' + pct + '%"></div></div>' +
        '<span class="fc-count" aria-live="polite">' + (index + 1) + " / " + deck.length + "</span>" +
      "</div>" +
      '<div class="fc-stage">' +
        '<div class="fc-card fc-pop' + (flipped ? " is-flipped" : "") + '" id="fc-card" tabindex="0" role="button" aria-pressed="' + flipped + '" aria-label="Flashcard ' + (index + 1) + " of " + deck.length + ". Tap to flip.\">" +
          '<div class="fc-card-inner">' +
            '<div class="fc-face fc-front">' +
              '<div class="fc-img-wrap">' +
                '<img class="fc-img" src="' + card.image + '" alt="' + escapeHtml(card.label) + '" draggable="false" referrerpolicy="no-referrer" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'" />' +
                '<div class="fc-img-fallback"><span>' + escapeHtml(card.label) + "</span></div>" +
              "</div>" +
              '<span class="fc-hint">Tap to flip · Swipe for next</span>' +
            "</div>" +
            '<div class="fc-face fc-back">' +
              '<p class="fc-word">' + escapeHtml(card.label) + "</p>" +
              '<p class="fc-word-sub">Free-time activity</p>' +
              '<span class="fc-flip-btn-hint">Tap to see picture</span>' +
            "</div>" +
          "</div>" +
        "</div>" +
      "</div>" +
      '<div class="fc-controls">' +
        '<button type="button" class="fc-nav" id="fc-prev" aria-label="Previous card"' + (isFirst ? " disabled" : "") + ">‹</button>" +
        '<button type="button" class="fc-audio-btn" id="fc-audio" aria-label="Listen to phrase">' +
          '<span class="wave"></span><span class="wave"></span><span class="wave"></span>' +
          '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>' +
          '<div class="eq"><span></span><span></span><span></span><span></span></div>' +
        "</button>" +
        '<button type="button" class="fc-nav' + (isLast ? " fc-nav-end" : "") + '" id="fc-next" aria-label="' + (isLast ? "Finish" : "Next card") + '">' + (isLast ? "Finish" : "›") + "</button>" +
      "</div>" +
      '<div class="fc-kbd-bar">Arrows move · Space flips · L listens</div>';

    var cardEl = document.getElementById("fc-card");
    if (cardEl) {
      cardEl.addEventListener("click", function () {
        if (draggedRecently) {
          draggedRecently = false;
          return;
        }
        flip();
      });
      bindSwipe(cardEl);
    }

    document.getElementById("fc-prev").onclick = function () { go(-1, true); };
    document.getElementById("fc-next").onclick = function () { go(1, true); };
    document.getElementById("fc-audio").onclick = function (e) {
      e.stopPropagation();
      playCurrent();
    };
    document.getElementById("fc-shuffle").onclick = function (e) {
      e.stopPropagation();
      toggleShuffle();
    };
    document.getElementById("fc-mute").onclick = function (e) {
      e.stopPropagation();
      var nextMuted = !isMuted();
      setMuted(nextMuted);
      var btn = e.currentTarget;
      btn.classList.toggle("is-muted", nextMuted);
      btn.setAttribute("aria-pressed", nextMuted ? "true" : "false");
      btn.setAttribute("aria-label", nextMuted ? "Unmute sound effects" : "Mute sound effects");
      btn.textContent = nextMuted ? "🔇" : "🔊";
      if (!nextMuted) sfx("click");
    };
    document.getElementById("fc-theme").onclick = function (e) {
      e.stopPropagation();
      toggleTheme();
    };

    if (playAfterNav) {
      playAfterNav = false;
      setTimeout(playCurrent, 180);
    }

    [index - 1, index + 1].forEach(function (i) {
      if (i >= 0 && i < deck.length) {
        var img = new Image();
        img.src = deck[i].image;
      }
    });
  }

  CARDS.slice(0, 6).forEach(function (c) {
    var img = new Image();
    img.src = c.image;
  });

  document.addEventListener("keydown", function (e) {
    if (phase !== "play") return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      go(1, true);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(-1, true);
    } else if (e.key === "l" || e.key === "L") {
      playCurrent();
    }
  });

  markSeen();
  if (window.LAFinish) LAFinish.startTimer();
  render();
})();
