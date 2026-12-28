/* Daily Routines Flashcards – Teen2Teen 2 Unit 6 (Upgraded & Polished)
 * - Real example sentence with frequency adverb on the back of every card
 * - Resilient MP3 + SpeechSynthesis fallback + audio speed control
 * - Time-of-day cue & auto-play audio toggle
 * - Global keyboard shortcuts: Space/Enter flip, ←/→ move, A/R listen
 * - Clean LAFinish.show() integration with timer, stars & Next Game link
 */
(function () {
  "use strict";

  var GAME_ID = "t2t2-u6-daily-routines-flashcards";
  var GAME_NAME = "Daily Routines Flashcards";
  var AUTO_KEY = "t2t2-u6-fc-auto";

  var CARDS = [
    { id: "get-up", label: "get up", time: "Morning", example: "I always get up at 7:00.", emoji: "🌅", image: "https://cdn.imgurl.ir/uploads/r090796_.png", audio: "https://cdn.imgurl.ir/uploads/u782_.mp3" },
    { id: "brush-teeth", label: "brush my teeth", time: "Morning & Night", example: "I usually brush my teeth after breakfast.", emoji: "🪥", image: "https://cdn.imgurl.ir/uploads/g87988_.png", audio: "https://cdn.imgurl.ir/uploads/g53385_.mp3" },
    { id: "get-dressed", label: "get dressed", time: "Morning", example: "I get dressed in my bedroom.", emoji: "👕", image: "https://cdn.imgurl.ir/uploads/y727486_.png", audio: "https://cdn.imgurl.ir/uploads/d223804_.mp3" },
    { id: "brush-hair", label: "brush or comb my hair", time: "Morning", example: "He sometimes brushes his hair before school.", emoji: "💇", image: "https://cdn.imgurl.ir/uploads/d91867_.png", audio: "https://cdn.imgurl.ir/uploads/o433465_.mp3" },
    { id: "school", label: "go to school", time: "Morning", example: "They always go to school by bus.", emoji: "🏫", image: "https://cdn.imgurl.ir/uploads/t185461_.png", audio: "https://cdn.imgurl.ir/uploads/a433382_.mp3" },
    { id: "friends", label: "hang out with my friends", time: "Afternoon", example: "Tom often hangs out with his friends.", emoji: "👫", image: "https://cdn.imgurl.ir/uploads/f80927_.png", audio: "https://cdn.imgurl.ir/uploads/g7806_.mp3" },
    { id: "come-home", label: "come home", time: "Afternoon", example: "We usually come home at 4:00.", emoji: "🏠", image: "https://cdn.imgurl.ir/uploads/l778297_.png", audio: "https://cdn.imgurl.ir/uploads/o54180_.mp3" },
    { id: "relax", label: "relax", time: "Evening", example: "We often relax on the sofa after dinner.", emoji: "🛋️", image: "https://cdn.imgurl.ir/uploads/549391_.png", audio: "https://cdn.imgurl.ir/uploads/u862601_.mp3" },
    { id: "exercise", label: "exercise", time: "Afternoon", example: "You often exercise at the park.", emoji: "🏃", image: "https://cdn.imgurl.ir/uploads/x93068_.png", audio: "https://cdn.imgurl.ir/uploads/g076839_.mp3" },
    { id: "get-undressed", label: "get undressed", time: "Night", example: "He gets undressed before his shower.", emoji: "👚", image: "https://cdn.imgurl.ir/uploads/u090060_.png", audio: "https://cdn.imgurl.ir/uploads/x45707_.mp3" },
    { id: "shower", label: "take a bath / shower", time: "Morning or Night", example: "Emma usually takes a shower in the morning.", emoji: "🚿", image: "https://cdn.imgurl.ir/uploads/y830905_.png", audio: "https://cdn.imgurl.ir/uploads/v464763_.mp3" },
    { id: "bed", label: "go to bed", time: "Night", example: "I always go to bed at 10:30.", emoji: "🛏️", image: "https://cdn.imgurl.ir/uploads/j073481_.png", audio: "https://cdn.imgurl.ir/uploads/p9148_.mp3" }
  ];

  var app = document.getElementById("game-app");
  if (!app) return;

  var K = window.UAKit;
  function sfx(n) { if (K) K.sfx(n); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  var deck = CARDS.slice();
  var index = 0;
  var flipped = false;
  var currentAudio = null;
  var phase = "play";
  var playAfterNav = false;
  var shuffled = false;
  var autoPlay = false;
  var reviewed = {};
  var seenCount = 0;
  var navTimer = null;

  try { autoPlay = localStorage.getItem(AUTO_KEY) === "1"; } catch (e) {}

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function startTimer() {
    try { if (window.LAFinish && LAFinish.startTimer) LAFinish.startTimer(); } catch (e) {}
  }

  function stopAudio() {
    if (currentAudio) {
      try { currentAudio.pause(); } catch (_) {}
      currentAudio = null;
    }
    try {
      if (window.speechSynthesis && window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
      }
    } catch (_) {}
    app.querySelectorAll(".fc-audio-btn.playing").forEach(function (b) {
      b.classList.remove("playing");
    });
  }

  function setPlaying(on) {
    var btn = app.querySelector(".fc-audio-btn");
    if (btn) btn.classList.toggle("playing", !!on);
  }

  function speakFallback(text) {
    if (!text || !window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== "function") {
      setPlaying(false);
      return;
    }
    try {
      window.speechSynthesis.cancel();
      var u = new window.SpeechSynthesisUtterance(text);
      u.lang = "en-US";
      var rate = 1;
      try {
        if (window.MSVoice && window.MSVoice.getRate) rate = window.MSVoice.getRate() || 1;
        else rate = parseFloat(localStorage.getItem("ms-audio-rate")) || 1;
      } catch (e) {}
      u.rate = rate;
      setPlaying(true);
      var done = function () { setPlaying(false); };
      u.onend = done;
      u.onerror = done;
      window.speechSynthesis.speak(u);
      setTimeout(done, 3200);
    } catch (e) {
      setPlaying(false);
    }
  }

  function playCurrent(speakExample) {
    var card = deck[index];
    if (!card) return;
    stopAudio();
    if (speakExample) {
      speakFallback(card.example);
      return;
    }
    if (!card.audio) {
      speakFallback(card.label.replace(/\s*\/\s*/g, " or "));
      return;
    }
    var a = new Audio(card.audio);
    if (K && K.applyAudioRate) K.applyAudioRate(a);
    currentAudio = a;
    var settled = false;
    var fallback = function () {
      if (settled) return;
      settled = true;
      if (currentAudio === a) currentAudio = null;
      speakFallback(card.label.replace(/\s*\/\s*/g, " or "));
    };
    setPlaying(true);
    a.onended = function () {
      if (settled) return;
      settled = true;
      if (currentAudio === a) currentAudio = null;
      setPlaying(false);
    };
    a.onerror = fallback;
    var p = a.play();
    if (p && p.catch) p.catch(fallback);
  }

  function markSeen() {
    var card = deck[index];
    if (card && !reviewed[card.id]) {
      reviewed[card.id] = true;
      seenCount = Object.keys(reviewed).length;
    }
  }

  function go(delta, fromNav) {
    var next = index + delta;
    if (next < 0) return;
    if (next >= deck.length) {
      finish();
      return;
    }
    sfx("next");
    stopAudio();
    clearTimeout(navTimer);
    flipped = false;
    index = next;
    markSeen();
    playAfterNav = Boolean(fromNav && autoPlay);
    render();
  }

  function flip() {
    flipped = !flipped;
    sfx("flip");
    var card = app.querySelector(".fc-card");
    if (card) {
      card.classList.toggle("is-flipped", flipped);
      card.setAttribute("aria-pressed", flipped ? "true" : "false");
    }
  }

  function toggleShuffle() {
    shuffled = !shuffled;
    sfx("tap");
    stopAudio();
    deck = shuffled ? shuffle(CARDS) : CARDS.slice();
    index = 0;
    flipped = false;
    reviewed = {};
    markSeen();
    render();
  }

  function toggleAutoPlay() {
    autoPlay = !autoPlay;
    try { localStorage.setItem(AUTO_KEY, autoPlay ? "1" : "0"); } catch (e) {}
    sfx("tap");
    var btn = document.getElementById("fc-auto");
    if (btn) {
      btn.classList.toggle("is-on", autoPlay);
      btn.setAttribute("aria-pressed", autoPlay ? "true" : "false");
      btn.title = autoPlay ? "Auto-play audio on" : "Auto-play audio off";
    }
  }

  function restart() {
    if (K) K.unlock();
    stopAudio();
    clearTimeout(navTimer);
    deck = shuffled ? shuffle(CARDS) : CARDS.slice();
    index = 0;
    flipped = false;
    phase = "play";
    playAfterNav = false;
    reviewed = {};
    markSeen();
    startTimer();
    render();
  }

  function finish() {
    stopAudio();
    clearTimeout(navTimer);
    phase = "done";
    var total = deck.length;
    var score = Math.max(1, seenCount);
    var acc = Math.round((score / total) * 100);
    var stars = acc >= 90 ? 3 : acc >= 70 ? 2 : 1;
    var timeMs = 0;
    try { if (window.LAFinish && LAFinish.stopTimer) timeMs = LAFinish.stopTimer() || 0; } catch (e) {}
    sfx("win");
    if (K) K.celebrate(app);

    var handled = false;
    try {
      if (window.LAFinish && LAFinish.show) {
        LAFinish.show({
          gameId: GAME_ID,
          gameName: GAME_NAME,
          unit: "Teen2Teen 2 · Unit 6",
          score: score,
          total: total,
          accuracy: acc,
          stars: stars,
          timeMs: timeMs,
          sound: K ? !K.isMuted() : true,
          onAgain: restart,
          backHref: "../",
          nextHref: "../routines-spelling/",
          nextLabel: "Next: Spelling"
        });
        handled = true;
      }
    } catch (e) {
      console.error("[t2t2-u6-flashcards] LAFinish error:", e);
    }

    if (!handled) {
      try {
        if (window.LAStars) {
          LAStars.recordPlay(GAME_ID);
          LAStars.save(GAME_ID, stars, score);
        }
      } catch (e) {}
      renderDoneFallback(score, total, stars);
    }
  }

  function renderDoneFallback(score, total, stars) {
    app.innerHTML =
      K.topbar({ kicker: "Teen2Teen 2 · Unit 6", title: GAME_NAME, count: total + "/" + total, pct: 100 }) +
      '<div class="ua-screen">' +
        '<section class="ua-card ua-done ua-screen">' +
          '<div class="ua-hero" aria-hidden="true">🎉</div>' +
          "<h1>All cards reviewed!</h1>" +
          '<p class="ua-score">You reviewed ' + score + " / " + total + " cards (" + stars + "★)</p>" +
          '<div class="ua-done-actions">' +
            '<button type="button" class="ua-btn" id="fc-again">Review again</button>' +
            '<a class="ua-btn ua-btn--ghost" href="../routines-spelling/">Next: Spelling →</a>' +
          "</div>" +
        "</section>" +
      "</div>";
    K.afterRender(app, "fc");
    document.getElementById("fc-again").onclick = function () { sfx("tap"); restart(); };
  }

  function bindSwipe(el) {
    if (!el) return;
    var startX = 0, startY = 0, dx = 0, dragging = false;

    function onStart(x, y) {
      startX = x; startY = y; dx = 0; dragging = true;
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
      el.style.transform = "translateX(" + dx * 0.45 + "px) rotate(" + dx * 0.035 + "deg)";
    }
    function onEnd() {
      if (!dragging) return;
      dragging = false;
      el.classList.remove("dragging");
      var threshold = Math.min(80, el.offsetWidth * 0.24);
      if (dx < -threshold) {
        el.style.transform = "";
        go(1, true);
      } else if (dx > threshold) {
        el.style.transform = "";
        go(-1, true);
      } else {
        el.style.transition = "transform 0.2s ease";
        el.style.transform = "";
        setTimeout(function () { el.style.transition = ""; }, 220);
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
      if (e.button !== 0 || e.target.closest("button")) return;
      e.preventDefault();
      onStart(e.clientX, e.clientY);
      function move(ev) { onMove(ev.clientX, ev.clientY); }
      function up() {
        window.removeEventListener("mousemove", move);
        window.removeEventListener("mouseup", up);
        onEnd();
      }
      window.addEventListener("mousemove", move);
      window.addEventListener("mouseup", up);
    });
  }

  function render() {
    var card = deck[index];
    var isFirst = index === 0;
    var isLast = index === deck.length - 1;
    var pct = ((index + 1) / deck.length) * 100;
    var extras =
      (K && K.speedButton ? K.speedButton() : "") +
      '<button type="button" class="ua-icon-btn ua-fx-btn' + (autoPlay ? " is-on" : "") +
      '" id="fc-auto" aria-pressed="' + autoPlay + '" aria-label="Auto-play audio" title="' +
      (autoPlay ? "Auto-play audio on" : "Auto-play audio off") + '">🔁</button>' +
      '<button type="button" class="ua-icon-btn ua-fx-btn' + (shuffled ? " is-on" : "") +
      '" id="fc-shuffle" aria-pressed="' + shuffled + '" aria-label="' +
      (shuffled ? "Shuffle on" : "Shuffle off") + '" title="Shuffle cards">🔀</button>';

    app.innerHTML =
      K.topbar({
        kicker: "Teen2Teen 2 · Unit 6",
        title: GAME_NAME,
        extra: extras,
        count: (index + 1) + " / " + deck.length,
        pct: pct
      }) +
      '<div class="ua-screen">' +
        '<div class="fc-stage">' +
          '<div class="fc-card fc-pop' + (flipped ? " is-flipped" : "") +
          '" id="fc-card" tabindex="0" role="button" aria-pressed="' + flipped +
          '" aria-label="Flashcard ' + (index + 1) + ' of ' + deck.length + ': ' + esc(card.label) + '. Press Space or Enter to flip." style="--card-color:#6d28d9; --card-text:#ffffff">' +
            '<div class="fc-card-inner">' +
              '<div class="fc-face fc-front">' +
                '<span class="fc-time-tag">' + esc(card.time) + "</span>" +
                '<img class="fc-img" src="' + esc(card.image) + '" alt="' + esc(card.label) + '" draggable="false" referrerpolicy="no-referrer" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'" />' +
                '<div class="fc-img-fallback"><span class="fc-fallback-emoji" aria-hidden="true">' + (card.emoji || "⭐") + '</span><span>' + esc(card.label) + "</span></div>" +
                '<span class="fc-hint">Tap or press Space to flip · Swipe for next</span>' +
              "</div>" +
              '<div class="fc-face fc-back">' +
                '<span class="fc-time-tag">' + esc(card.time) + "</span>" +
                '<span class="fc-swatch fc-swatch--icon" aria-hidden="true">' + (card.emoji || "⭐") + "</span>" +
                '<p class="fc-word">' + esc(card.label) + "</p>" +
                '<p class="fc-example">“' + esc(card.example) + '”</p>' +
                '<button type="button" class="fc-ex-btn" id="fc-hear-ex">🔊 Hear example</button>' +
              "</div>" +
            "</div>" +
          "</div>" +
        "</div>" +
        '<div class="fc-controls">' +
          '<button type="button" class="fc-nav" id="fc-prev" aria-label="Previous card"' + (isFirst ? " disabled" : "") + ">‹</button>" +
          '<button type="button" class="fc-audio-btn" id="fc-audio" aria-label="Play the phrase aloud">' +
            '<span class="wave"></span><span class="wave"></span><span class="wave"></span>' +
            '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>' +
            '<div class="eq"><span></span><span></span><span></span><span></span></div>' +
          "</button>" +
          '<button type="button" class="fc-nav' + (isLast ? " fc-nav-end" : "") + '" id="fc-next" aria-label="' + (isLast ? "Finish" : "Next card") + '">' +
            (isLast ? "Finish" : "›") +
          "</button>" +
        "</div>" +
        '<p class="fc-kbd-hint" aria-hidden="true"><kbd>Space</kbd> Flip · <kbd>←</kbd><kbd>→</kbd> Move · <kbd>A</kbd> Listen</p>' +
      "</div>";
    K.afterRender(app, "fc");

    var cardEl = document.getElementById("fc-card");
    if (cardEl) {
      cardEl.addEventListener("click", function (e) {
        if (e.target.closest("button")) return;
        if (cardEl.classList.contains("dragging")) return;
        flip();
      });
      bindSwipe(cardEl);
    }

    var exBtn = document.getElementById("fc-hear-ex");
    if (exBtn) {
      exBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        playCurrent(true);
      });
    }

    document.getElementById("fc-prev").onclick = function () { go(-1, true); };
    document.getElementById("fc-next").onclick = function () { go(1, true); };
    document.getElementById("fc-audio").onclick = function (e) { e.stopPropagation(); playCurrent(false); };
    document.getElementById("fc-shuffle").onclick = function (e) { e.stopPropagation(); toggleShuffle(); };
    document.getElementById("fc-auto").onclick = function (e) { e.stopPropagation(); toggleAutoPlay(); };

    if (playAfterNav) {
      playAfterNav = false;
      navTimer = setTimeout(function () { playCurrent(false); }, 180);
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
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : "";
    if (e.key === "ArrowRight") {
      e.preventDefault();
      go(1, true);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(-1, true);
    } else if (e.key === "a" || e.key === "A" || e.key === "r" || e.key === "R") {
      if (tag !== "input" && tag !== "textarea") {
        e.preventDefault();
        playCurrent(false);
      }
    } else if (e.key === " " || e.key === "Enter") {
      if (tag !== "button" && tag !== "a" && tag !== "input") {
        e.preventDefault();
        flip();
      }
    }
  });

  markSeen();
  startTimer();
  render();
})();
