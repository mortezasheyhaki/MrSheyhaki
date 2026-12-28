/* Daily Routines Flashcards – Teen2Teen 2 Unit 6 */
(function () {
  "use strict";

  var GAME_ID = "t2t2-u6-daily-routines-flashcards";
  

  var CARDS = [
    { id: "get-up", label: "get up", emoji: "🌅", image: "https://cdn.imgurl.ir/uploads/r090796_.png", audio: "https://cdn.imgurl.ir/uploads/u782_.mp3" },
    { id: "brush-teeth", label: "brush my teeth", emoji: "🪥", image: "https://cdn.imgurl.ir/uploads/g87988_.png", audio: "https://cdn.imgurl.ir/uploads/g53385_.mp3" },
    { id: "get-dressed", label: "get dressed", emoji: "👕", image: "https://cdn.imgurl.ir/uploads/y727486_.png", audio: "https://cdn.imgurl.ir/uploads/d223804_.mp3" },
    { id: "brush-hair", label: "brush or comb my hair", emoji: "💇", image: "https://cdn.imgurl.ir/uploads/d91867_.png", audio: "https://cdn.imgurl.ir/uploads/o433465_.mp3" },
    { id: "school", label: "go to school", emoji: "🏫", image: "https://cdn.imgurl.ir/uploads/t185461_.png", audio: "https://cdn.imgurl.ir/uploads/a433382_.mp3" },
    { id: "friends", label: "hang out with my friends", emoji: "👫", image: "https://cdn.imgurl.ir/uploads/f80927_.png", audio: "https://cdn.imgurl.ir/uploads/g7806_.mp3" },
    { id: "come-home", label: "come home", emoji: "🏠", image: "https://cdn.imgurl.ir/uploads/l778297_.png", audio: "https://cdn.imgurl.ir/uploads/o54180_.mp3" },
    { id: "relax", label: "relax", emoji: "🛋️", image: "https://cdn.imgurl.ir/uploads/549391_.png", audio: "https://cdn.imgurl.ir/uploads/u862601_.mp3" },
    { id: "exercise", label: "exercise", emoji: "🏃", image: "https://cdn.imgurl.ir/uploads/x93068_.png", audio: "https://cdn.imgurl.ir/uploads/g076839_.mp3" },
    { id: "get-undressed", label: "get undressed", emoji: "👚", image: "https://cdn.imgurl.ir/uploads/u090060_.png", audio: "https://cdn.imgurl.ir/uploads/x45707_.mp3" },
    { id: "shower", label: "take a bath / shower", emoji: "🚿", image: "https://cdn.imgurl.ir/uploads/y830905_.png", audio: "https://cdn.imgurl.ir/uploads/v464763_.mp3" },
    { id: "bed", label: "go to bed", emoji: "🛏️", image: "https://cdn.imgurl.ir/uploads/j073481_.png", audio: "https://cdn.imgurl.ir/uploads/p9148_.mp3" },
  ];

  var app = document.getElementById("game-app");
  if (!app) return;

  var K = window.UAKit;
  function sfx(n) { if (K) K.sfx(n); }

  var deck = CARDS.slice();
  var index = 0;
  var flipped = false;
  var currentAudio = null;
  var phase = "play";
  var playAfterNav = false;
  var shuffled = false;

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

  function playCurrent() {
    var card = deck[index];
    if (!card || !card.audio) return;
    stopAudio();
    var a = new Audio(card.audio);
    currentAudio = a;
    var btn = app.querySelector(".fc-audio-btn");
    if (btn) btn.classList.add("playing");
    a.play().catch(function () {
      if (btn) btn.classList.remove("playing");
    });
    a.onended = function () {
      if (btn) btn.classList.remove("playing");
      currentAudio = null;
    };
  }

  function go(delta, fromSwipe) {
    var next = index + delta;
    if (next < 0) return;
    if (next >= deck.length) {
      finish();
      return;
    }
    sfx("next");
    stopAudio();
    flipped = false;
    index = next;
    playAfterNav = !!fromSwipe;
    render();
  }

  function flip() {
    flipped = !flipped;
    sfx("flip");
    var card = app.querySelector(".fc-card");
    if (card) card.classList.toggle("is-flipped", flipped);
  }

  function toggleShuffle() {
    shuffled = !shuffled;
    stopAudio();
    deck = shuffled ? shuffle(CARDS) : CARDS.slice();
    index = 0;
    flipped = false;
    render();
  }

  function restart() {
    if (K) K.unlock();
    stopAudio();
    deck = shuffled ? shuffle(CARDS) : CARDS.slice();
    index = 0;
    flipped = false;
    phase = "play";
    playAfterNav = false;
    render();
  }

  function finish() {
    stopAudio();
    phase = "done";
    try {
      if (window.LAStars) { LAStars.recordPlay(GAME_ID); LAStars.save(GAME_ID, 3); }
    } catch (e) {}
    sfx("win");
    render();
    if (K) K.celebrate(app.querySelector(".ua-done"));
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
      el.style.transform = "translateX(" + dx * 0.45 + "px) rotate(" + dx * 0.04 + "deg)";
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
        el.style.transition = "transform 0.22s ease";
        el.style.transform = "";
        setTimeout(function () {
          el.style.transition = "";
        }, 240);
      }
      dx = 0;
    }

    el.addEventListener(
      "touchstart",
      function (e) {
        var t = e.changedTouches[0];
        onStart(t.clientX, t.clientY);
      },
      { passive: true }
    );
    el.addEventListener(
      "touchmove",
      function (e) {
        var t = e.changedTouches[0];
        onMove(t.clientX, t.clientY);
      },
      { passive: true }
    );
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
      app.innerHTML =
        K.topbar({ kicker: "Teen2Teen 2 · Unit 6", title: "Daily Routines Flashcards", count: CARDS.length + "/" + CARDS.length, pct: 100 }) +
        '<div class="ua-screen">' +
          K.done({
            score: CARDS.length, total: CARDS.length, stars: 3,
            message: "All cards reviewed!",
            scoreText: "You reviewed all " + CARDS.length + " cards",
            againId: "fc-again"
          }) +
        "</div>";
      K.afterRender(app, "fc");
      document.getElementById("fc-again").onclick = function () { sfx("tap"); restart(); };
      return;
    }

    var card = deck[index];
    var isFirst = index === 0;
    var isLast = index === deck.length - 1;
    var pct = ((index + 1) / deck.length) * 100;
    var shuffleBtn =
      '<button type="button" class="ua-icon-btn ua-fx-btn' + (shuffled ? " is-on" : "") +
      '" id="fc-shuffle" aria-pressed="' + shuffled + '" aria-label="' +
      (shuffled ? "Shuffle on" : "Shuffle off") + '" title="Shuffle cards">🔀</button>';

    app.innerHTML =
      K.topbar({ kicker: "Teen2Teen 2 · Unit 6",
        title: "Daily Routines Flashcards",
        extra: shuffleBtn,
        count: (index + 1) + " / " + deck.length,
        pct: pct
      }) +
      '<div class="ua-screen">' +
      '<div class="fc-stage">' +
      '<div class="fc-card fc-pop' +
      (flipped ? " is-flipped" : "") +
      '" id="fc-card" tabindex="0" role="button" aria-pressed="' +
      flipped +
      '" aria-label="Flashcard, ' +
      card.label +
      ". Press space or enter to flip." +
      '" style="--card-color:#6d28d9; --card-text:#ffffff">' +
      '<div class="fc-card-inner">' +
      '<div class="fc-face fc-front">' +
      '<img class="fc-img" src="' +
      card.image +
      '" alt="' +
      card.label +
      ' ability" draggable="false" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'" />' +
      '<div class="fc-img-fallback"><span>' +
      card.label +
      "</span></div>" +
      '<span class="fc-hint">Tap to flip · Swipe for next</span>' +
      "</div>" +
      '<div class="fc-face fc-back">' +
      '<span class="fc-swatch fc-swatch--icon" aria-hidden="true">' + (card.emoji || "⭐") + '</span>' +
      '<p class="fc-word">' +
      card.label +
      "</p>" +
      "</div></div></div></div>" +
      '<div class="fc-controls">' +
      '<button type="button" class="fc-nav" id="fc-prev" aria-label="Previous card"' +
      (isFirst ? " disabled" : "") +
      ">‹</button>" +
      '<button type="button" class="fc-audio-btn" id="fc-audio" aria-label="Play the word aloud">' +
      '<span class="wave"></span><span class="wave"></span><span class="wave"></span>' +
      '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>' +
      '<div class="eq"><span></span><span></span><span></span><span></span></div>' +
      "</button>" +
      '<button type="button" class="fc-nav' +
      (isLast ? " fc-nav-end" : "") +
      '" id="fc-next" aria-label="' +
      (isLast ? "Finish" : "Next card") +
      '">' +
      (isLast ? "End" : "›") +
      "</button>" +
      "</div></div>";
    K.afterRender(app, "fc");

    var cardEl = document.getElementById("fc-card");
    if (cardEl) {
      cardEl.addEventListener("click", function () {
        if (cardEl.classList.contains("dragging")) return;
        flip();
      });
      bindSwipe(cardEl);
    }

    document.getElementById("fc-prev").onclick = function () {
      go(-1, true);
    };
    document.getElementById("fc-next").onclick = function () {
      go(1, true);
    };
    document.getElementById("fc-audio").onclick = function (e) {
      e.stopPropagation();
      playCurrent();
    };
    document.getElementById("fc-shuffle").onclick = function (e) {
      e.stopPropagation();
      toggleShuffle();
    };

    // Play audio after swipe / arrow navigation
    if (playAfterNav) {
      playAfterNav = false;
      setTimeout(playCurrent, 180);
    }

    // Preload neighbors
    [index - 1, index + 1].forEach(function (i) {
      if (i >= 0 && i < deck.length) {
        var img = new Image();
        img.src = deck[i].image;
      }
    });
  }

  // Preload first few images
  CARDS.slice(0, 6).forEach(function (c) {
    var img = new Image();
    img.src = c.image;
  });

  // Keyboard navigation (arrow keys always move; space/enter-to-flip is
  // bound on the card itself so buttons keep their native behavior).
  document.addEventListener("keydown", function (e) {
    if (phase !== "play") return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      go(1, true);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(-1, true);
    }
  });

  render();
})();
