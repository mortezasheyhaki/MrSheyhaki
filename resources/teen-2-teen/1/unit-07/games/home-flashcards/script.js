/* Home Flashcards – Teen2Teen 1 Unit 7 (Upgraded) */
(function () {
  "use strict";

  var GAME_ID = "t2t1-u07-home-flashcards";
  var CARDS = (window.U7 && window.U7.ITEMS) ? window.U7.ITEMS : [];

  var app = document.getElementById("game-app");
  if (!app || !CARDS.length) return;

  var ROOM_LABELS = {
    bedroom: "Bedroom",
    bathroom: "Bathroom",
    "living-room": "Living Room",
    kitchen: "Kitchen"
  };

  var filter = "all"; // "all" | "room" | "item" | "review"
  var shuffled = false;
  var slowMode = false;
  var againMap = {};
  var gotMap = {};
  var deck = CARDS.slice();
  var index = 0;
  var flipped = false;
  var phase = "play";
  var playAfterNav = false;

  try { slowMode = localStorage.getItem("u7-slow") === "1"; } catch (e) {}

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function filteredBase() {
    if (filter === "room") return CARDS.filter(function (c) { return c.category === "room"; });
    if (filter === "item") return CARDS.filter(function (c) { return c.category === "item"; });
    if (filter === "review") {
      var rev = CARDS.filter(function (c) { return !!againMap[c.id]; });
      return rev.length ? rev : CARDS.slice();
    }
    return CARDS.slice();
  }

  function buildDeck() {
    var base = filteredBase();
    deck = shuffled ? shuffle(base) : base;
    index = 0;
    flipped = false;
  }

  function stopAudio() {
    if (window.U7 && window.U7.stopClip) window.U7.stopClip();
    app.querySelectorAll(".fc-audio-btn.playing").forEach(function (b) {
      b.classList.remove("playing");
    });
  }

  function playCurrent() {
    var card = deck[index];
    if (!card) return;
    stopAudio();
    var btn = app.querySelector(".fc-audio-btn");
    if (btn) btn.classList.add("playing");
    if (window.U7 && window.U7.playClip) {
      window.U7.playClip(card.audio, {
        rate: slowMode ? 0.75 : 1,
        fallbackText: card.label,
        onEnd: function () { if (btn) btn.classList.remove("playing"); }
      });
    }
  }

  function go(delta, fromNav) {
    var next = index + delta;
    if (next < 0) return;
    if (next >= deck.length) {
      finish();
      return;
    }
    stopAudio();
    flipped = false;
    index = next;
    playAfterNav = !!fromNav;
    render();
  }

  function flip() {
    flipped = !flipped;
    var card = app.querySelector(".fc-card");
    if (card) {
      card.classList.toggle("is-flipped", flipped);
      card.setAttribute("aria-pressed", flipped ? "true" : "false");
    }
    if (window.U7 && window.U7.SFX) window.U7.SFX.flip();
  }

  function toggleShuffle() {
    shuffled = !shuffled;
    stopAudio();
    buildDeck();
    if (window.U7 && window.U7.SFX) window.U7.SFX.tap();
    render();
  }

  function toggleSpeed() {
    slowMode = !slowMode;
    try { localStorage.setItem("u7-slow", slowMode ? "1" : "0"); } catch (e) {}
    if (window.U7 && window.U7.SFX) window.U7.SFX.tap();
    render();
  }

  function toggleTheme() {
    var cur = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    var next = cur === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("mrsheyhaki-theme", next); } catch (e) {}
    if (window.U7 && window.U7.SFX) window.U7.SFX.tap();
    render();
  }

  function setFilter(nextFilter) {
    if (nextFilter === "review" && !Object.keys(againMap).length) return;
    filter = nextFilter;
    stopAudio();
    buildDeck();
    if (window.U7 && window.U7.SFX) window.U7.SFX.tap();
    render();
  }

  function markCard(kind) {
    var card = deck[index];
    if (!card) return;
    if (kind === "again") {
      againMap[card.id] = true;
      delete gotMap[card.id];
      if (window.U7 && window.U7.SFX) window.U7.SFX.tap();
    } else {
      gotMap[card.id] = true;
      delete againMap[card.id];
      if (window.U7 && window.U7.SFX) window.U7.SFX.ok();
    }
    go(1, true);
  }

  function restart() {
    if (window.LAFinish) LAFinish.startTimer();
    stopAudio();
    againMap = {};
    gotMap = {};
    if (filter === "review") filter = "all";
    buildDeck();
    phase = "play";
    playAfterNav = false;
    render();
  }

  function finish() {
    stopAudio();
    phase = "done";
    render();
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
      el.style.transform = "translateX(" + dx * 0.42 + "px) rotate(" + dx * 0.035 + "deg)";
    }
    function onEnd() {
      if (!dragging) return;
      dragging = false;
      el.classList.remove("dragging");
      var threshold = Math.min(80, el.offsetWidth * 0.25);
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
      var t = e.changedTouches[0]; onStart(t.clientX, t.clientY);
    }, { passive: true });
    el.addEventListener("touchmove", function (e) {
      var t = e.changedTouches[0]; onMove(t.clientX, t.clientY);
    }, { passive: true });
    el.addEventListener("touchend", onEnd, { passive: true });
    el.addEventListener("touchcancel", onEnd, { passive: true });

    el.addEventListener("mousedown", function (e) {
      if (e.button !== 0) return;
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

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function render() {
    if (phase === "done") {
      var againCount = deck.filter(function (c) { return !!againMap[c.id]; }).length;
      var score = Math.max(0, deck.length - againCount);
      var mistakes = deck.filter(function (c) { return !!againMap[c.id]; }).map(function (c) {
        return { prompt: c.clue, yours: "Marked to review", answer: c.label };
      });
      if (window.LAFinish) {
        try {
          var timeMs = LAFinish.stopTimer();
          LAFinish.show({
            gameId: GAME_ID,
            score: score,
            total: deck.length,
            timeMs: timeMs,
            mistakes: mistakes.length ? mistakes : undefined,
            onAgain: restart,
            onModes: restart,
            backHref: "../"
          });
          return;
        } catch (e) { console.warn(e); }
      }
      app.innerHTML =
        '<section class="fc-done">' +
        '<div class="fc-trophy" aria-hidden="true">🏆</div>' +
        "<h1>Done!</h1>" +
        "<p>You reviewed all " + deck.length + " home cards.</p>" +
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
    var reviewCount = Object.keys(againMap).length;
    var dark = document.documentElement.getAttribute("data-theme") === "dark";
    var tagText = card.category === "room"
      ? "Room"
      : "In: " + card.rooms.map(function (r) { return ROOM_LABELS[r] || r; }).join(" · ");

    app.innerHTML =
      '<header class="fc-topbar">' +
      '<a class="fc-home" href="../" aria-label="Back to games">←</a>' +
      '<div class="fc-title-wrap"><span class="fc-eyebrow">Teen2Teen 1 · Unit 7</span><span class="fc-title">Home Flashcards</span></div>' +
      '<button type="button" class="fc-tool' + (slowMode ? " is-on" : "") + '" id="fc-speed" aria-pressed="' + slowMode + '" title="Toggle slow speech">' + (slowMode ? "0.75×" : "1×") + "</button>" +
      '<button type="button" class="fc-tool" id="fc-theme" data-theme-toggle="true" aria-label="Switch theme">' + (dark ? "☀️" : "🌙") + "</button>" +
      '<button type="button" class="fc-tool' + (shuffled ? " is-on" : "") + '" id="fc-shuffle" aria-pressed="' + shuffled + '" title="Shuffle cards">🔀</button>' +
      '<span class="fc-badge" aria-live="polite">' + (index + 1) + " / " + deck.length + "</span>" +
      "</header>" +

      '<div class="fc-filters" role="tablist" aria-label="Deck filters">' +
      '<button type="button" class="fc-filter' + (filter === "all" ? " active" : "") + '" data-filter="all">All (' + CARDS.length + ")</button>" +
      '<button type="button" class="fc-filter' + (filter === "room" ? " active" : "") + '" data-filter="room">Rooms (4)</button>' +
      '<button type="button" class="fc-filter' + (filter === "item" ? " active" : "") + '" data-filter="item">Furniture (9)</button>' +
      '<button type="button" class="fc-filter' + (filter === "review" ? " active" : "") + '" data-filter="review"' + (reviewCount ? "" : " disabled") + ">Review (" + reviewCount + ")</button>" +
      "</div>" +

      '<div class="fc-progress"><div class="fc-progress-fill" style="width:' + pct + '%"></div></div>' +

      '<div class="fc-stage">' +
      '<div class="fc-card fc-pop' + (flipped ? " is-flipped" : "") + '" id="fc-card" tabindex="0" role="button" aria-pressed="' + flipped + '" aria-label="Flashcard ' + esc(card.label) + '. Tap or press Space to flip.">' +
      '<div class="fc-card-inner">' +
      '<div class="fc-face fc-front">' +
      '<img class="fc-img" src="' + esc(card.image) + '" alt="' + esc(card.label) + '" draggable="false" referrerpolicy="no-referrer" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'" />' +
      '<div class="fc-img-fallback"><span>' + card.emoji + "</span><strong>" + esc(card.label) + "</strong></div>" +
      '<span class="fc-hint">Tap to flip · Swipe for next</span>' +
      "</div>" +
      '<div class="fc-face fc-back">' +
      '<span class="fc-tag">' + esc(tagText) + "</span>" +
      '<span class="fc-swatch" aria-hidden="true">' + card.emoji + "</span>" +
      '<p class="fc-word">' + esc(card.label) + "</p>" +
      '<p class="fc-clue">' + esc(card.clue) + "</p>" +
      "</div></div></div></div>" +

      '<div class="fc-mastery">' +
      '<button type="button" class="fc-rate-btn again' + (againMap[card.id] ? " is-marked" : "") + '" id="fc-again-btn">↻ Practice again</button>' +
      '<button type="button" class="fc-rate-btn gotit" id="fc-got-btn">✓ Got it</button>' +
      "</div>" +

      '<div class="fc-controls">' +
      '<button type="button" class="fc-nav" id="fc-prev" aria-label="Previous card"' + (isFirst ? " disabled" : "") + ">‹</button>" +
      '<button type="button" class="fc-audio-btn" id="fc-audio" aria-label="Play word audio">' +
      '<span class="wave"></span><span class="wave"></span>' +
      '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>' +
      '<div class="eq"><span></span><span></span><span></span><span></span></div>' +
      "</button>" +
      '<button type="button" class="fc-nav' + (isLast ? " fc-nav-end" : "") + '" id="fc-next" aria-label="' + (isLast ? "Finish" : "Next card") + '">' + (isLast ? "Finish" : "›") + "</button>" +
      "</div>" +

      '<div class="fc-kbd">' +
      '<span><kbd>Space</kbd>Flip</span>' +
      '<span><kbd>R</kbd>Audio</span>' +
      '<span><kbd>←</kbd><kbd>→</kbd>Move</span>' +
      '<span><kbd>G</kbd>Got it</span>' +
      "</div>";

    var cardEl = document.getElementById("fc-card");
    if (cardEl) {
      cardEl.addEventListener("click", function () {
        if (cardEl.classList.contains("dragging")) return;
        flip();
      });
      bindSwipe(cardEl);
    }

    var themeBtn = document.getElementById("fc-theme");
    if (themeBtn) {
      themeBtn.dataset.themeBound = "1";
      themeBtn.onclick = function (e) { e.stopPropagation(); toggleTheme(); };
    }

    document.getElementById("fc-speed").onclick = function (e) { e.stopPropagation(); toggleSpeed(); };
    document.getElementById("fc-shuffle").onclick = function (e) { e.stopPropagation(); toggleShuffle(); };
    document.getElementById("fc-prev").onclick = function () { go(-1, true); };
    document.getElementById("fc-next").onclick = function () { go(1, true); };
    document.getElementById("fc-audio").onclick = function (e) { e.stopPropagation(); playCurrent(); };
    document.getElementById("fc-again-btn").onclick = function () { markCard("again"); };
    document.getElementById("fc-got-btn").onclick = function () { markCard("got"); };

    app.querySelectorAll(".fc-filter").forEach(function (btn) {
      btn.onclick = function () { setFilter(btn.getAttribute("data-filter")); };
    });

    if (playAfterNav) {
      playAfterNav = false;
      setTimeout(playCurrent, 160);
    }

    [index - 1, index + 1].forEach(function (i) {
      if (i >= 0 && i < deck.length) {
        var img = new Image();
        img.referrerPolicy = "no-referrer";
        img.src = deck[i].image;
      }
    });
  }

  document.addEventListener("keydown", function (e) {
    if (phase !== "play") return;
    if (e.key === "ArrowRight") { e.preventDefault(); go(1, true); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); go(-1, true); }
    else if (e.key === "r" || e.key === "R") { e.preventDefault(); playCurrent(); }
    else if (e.key === "g" || e.key === "G") { e.preventDefault(); markCard("got"); }
    else if ((e.key === " " || e.key === "Enter") && document.activeElement && document.activeElement.tagName !== "BUTTON" && document.activeElement.tagName !== "A") {
      e.preventDefault();
      flip();
    }
  });

  if (window.LAFinish) LAFinish.startTimer();
  render();
})();
