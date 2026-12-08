/* Unit 4 · Food flashcards */
(function () {
  "use strict";

  var U4 = window.U4;
  if (!U4) return;
  var GAME = "food-flashcards";

  var app = U4.mount({ title: "Food flashcards", eyebrow: "Unit 4 · Vocabulary", backHref: "../" });
  var stage = app.stage;

  var base = U4.ITEMS.slice();
  var deck = base;
  var index = 0;
  var flipped = false;
  var done = false;

  function setDeck(shuffled) {
    deck = shuffled ? U4.shuffle(base) : base.slice();
    index = 0;
    flipped = false;
    done = false;
    render();
  }

  function speakCurrent() {
    var it = deck[index];
    if (!it) return;
    U4.playClip(it.audio);
  }

  function flip() {
    flipped = !flipped;
    U4.SFX.flip();
    if (flipped) speakCurrent();
    else U4.stopClip();
    render();
  }

  function go(step) {
    if (done) return;
    var next = index + step;
    if (next < 0) return;
    if (next >= deck.length) {
      finishNow();
      return;
    }
    U4.SFX.pop();
    index = next;
    flipped = false;
    U4.stopClip();
    render();
  }

  function finishNow() {
    done = true;
    U4.stopClip();
    U4.SFX.win();
    U4.setProgress(1);
    U4.finish({
      gameId: GAME,
      correct: deck.length,
      total: deck.length,
      timeMs: U4.stopTimer(),
      onAgain: function () { U4.startTimer(); setDeck(false); },
      backHref: "../"
    });
  }

  function render() {
    stage.innerHTML = "";
    if (done) return;
    var it = deck[index];
    U4.setProgress(index / deck.length);

    var picture = U4.media(it, "fc-picture");

    var card = U4.el("button", {
      class: "fc-card" + (flipped ? " flipped" : ""),
      type: "button",
      "aria-label": flipped ? "Show picture" : "Show word",
      onclick: flip
    }, [
      U4.el("div", { class: "fc-inner" }, [
        U4.el("div", { class: "fc-face fc-front" }, [
          picture,
          U4.el("span", { class: "fc-hint", text: "Tap to flip" })
        ]),
        U4.el("div", { class: "fc-face fc-back" }, [
          U4.el("span", { class: "fc-article", text: it.article }),
          U4.el("span", { class: "fc-word", text: it.word }),
          U4.el("span", { class: "fc-hint", text: "Tap to flip back" })
        ])
      ])
    ]);

    var prev = U4.el("button", {
      class: "u4-btn ghost", type: "button", "aria-label": "Previous card",
      disabled: index === 0, onclick: function () { go(-1); }
    }, ["‹"]);
    var last = index === deck.length - 1;
    var next = U4.el("button", {
      class: "u4-btn", type: "button", "aria-label": last ? "Finish" : "Next card",
      onclick: function () { go(1); }
    }, [last ? "Finish" : "›"]);

    var speak = U4.el("button", {
      class: "u4-speak", type: "button", "aria-label": "Listen",
      onclick: function () {
        U4.SFX.tap();
        speak.classList.add("playing");
        U4.playClip(it.audio, function () { speak.classList.remove("playing"); });
      }
    }, ["🔊"]);

    var shuffleBtn = U4.el("button", {
      class: "u4-btn ghost", type: "button",
      onclick: function () { U4.SFX.tap(); setDeck(deck === base); }
    }, [deck === base ? "🔀 Shuffle" : "↩ In order"]);

    stage.appendChild(card);
    stage.appendChild(U4.el("div", { class: "fc-nav" }, [
      prev,
      U4.el("span", { class: "fc-count", text: (index + 1) + " / " + deck.length }),
      speak,
      next
    ]));
    stage.appendChild(U4.el("div", { class: "fc-tools" }, [shuffleBtn]));

    // Swipe left or right to move between cards
    var startX = 0, startY = 0, tracking = false;
    card.addEventListener("pointerdown", function (e) {
      startX = e.clientX; startY = e.clientY; tracking = true;
    });
    card.addEventListener("pointerup", function (e) {
      if (!tracking) return;
      tracking = false;
      var dx = e.clientX - startX, dy = e.clientY - startY;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
        go(dx < 0 ? 1 : -1);
        card.dataset.swiped = "1";
      }
    });
    card.addEventListener("pointercancel", function () { tracking = false; });
    card.addEventListener("click", function (e) {
      if (card.dataset.swiped === "1") { card.dataset.swiped = ""; e.preventDefault(); }
    });
  }

  document.addEventListener("keydown", function (e) {
    if (done) return;
    if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
    else if (e.key === " " || e.key === "Enter") {
      if (e.target && e.target.tagName === "BUTTON") return;
      e.preventDefault(); flip();
    }
  });

  U4.startTimer();
  render();
})();
