/* Unit 4 · Food flashcards */
(function () {
  "use strict";

  var U4 = window.U4;
  if (!U4) return;
  var GAME = "food-flashcards";

  var app = U4.mount({ title: "Food flashcards", eyebrow: "Unit 4 · Vocabulary", backHref: "../", hasAudio: true });
  var stage = app.stage;

  U4.setShortcuts([
    { key: "Space", label: "Flip" },
    { key: "← / →", label: "Prev / Next" },
    { key: "R", label: "Listen" },
    { key: "G", label: "Got it" }
  ]);

  var filterMode = "all"; // "all" | "an" | "a" | "review"
  var shuffled = false;
  var deck = U4.ITEMS.slice();
  var index = 0;
  var flipped = false;
  var done = false;
  var statusMap = {}; // id -> "known" | "review"

  function buildDeck(mode, doShuffle) {
    filterMode = mode || "all";
    shuffled = !!doShuffle;
    var base = U4.ITEMS.filter(function (it) {
      if (filterMode === "an") return it.article === "an";
      if (filterMode === "a") return it.article === "a";
      if (filterMode === "review") return statusMap[it.id] === "review";
      return true;
    });
    if (!base.length) {
      filterMode = "all";
      base = U4.ITEMS.slice();
    }
    deck = shuffled ? U4.shuffle(base) : base;
    index = 0;
    flipped = false;
    done = false;
    render();
  }

  function reviewIds() {
    return U4.ITEMS.filter(function (it) { return statusMap[it.id] === "review"; });
  }

  function knownCount() {
    return deck.filter(function (it) { return statusMap[it.id] === "known"; }).length;
  }

  function speakCurrent() {
    var it = deck[index];
    if (!it) return;
    var btn = stage.querySelector(".u4-speak");
    if (btn) btn.classList.add("playing");
    U4.playItem(it, function () {
      if (btn) btn.classList.remove("playing");
    });
  }

  function flip() {
    if (done) return;
    flipped = !flipped;
    U4.SFX.flip();
    if (flipped) speakCurrent();
    else U4.stopClip();
    render();
  }

  function markCard(state) {
    if (done) return;
    var it = deck[index];
    if (!it) return;
    statusMap[it.id] = state;
    if (state === "known") U4.SFX.ok();
    else U4.SFX.tap();
    if (index < deck.length - 1) {
      index += 1;
      flipped = false;
      U4.stopClip();
      render();
    } else {
      finishNow();
    }
  }

  function go(step) {
    if (done) return;
    var nextIdx = index + step;
    if (nextIdx < 0) return;
    if (nextIdx >= deck.length) {
      finishNow();
      return;
    }
    U4.SFX.pop();
    index = nextIdx;
    flipped = false;
    U4.stopClip();
    render();
  }

  function finishNow() {
    done = true;
    U4.stopClip();
    U4.SFX.win();
    U4.setProgress(1);
    var missed = deck.filter(function (it) { return statusMap[it.id] === "review"; });
    var score = deck.length - missed.length;
    var mistakes = missed.map(function (it) {
      return {
        prompt: it.word,
        yours: "Marked for review",
        answer: it.article + " " + it.word
      };
    });
    U4.finish({
      gameId: GAME,
      correct: score,
      total: deck.length,
      timeMs: U4.stopTimer(),
      mistakes: mistakes,
      onAgain: function () {
        statusMap = {};
        U4.startTimer();
        buildDeck("all", shuffled);
      },
      backHref: "../"
    });
  }

  function renderWordWithLead(word) {
    var first = word.charAt(0);
    var rest = word.slice(1);
    return U4.el("span", { class: "fc-word" }, [
      U4.el("span", { class: "fc-word-lead", text: first }),
      rest
    ]);
  }

  function render() {
    stage.innerHTML = "";
    if (done) return;
    var it = deck[index];
    U4.setProgress((index + 1) / deck.length);

    var revList = reviewIds();
    U4.setHud([
      { label: "Card", value: (index + 1) + " / " + deck.length },
      { label: "Got it", value: knownCount() + " / " + deck.length },
      { label: "Review", value: revList.length }
    ]);

    var filters = [
      { id: "all", label: "All (" + U4.ITEMS.length + ")" },
      { id: "an", label: "Use \"an\" (4)" },
      { id: "a", label: "Use \"a\" (10)" }
    ];
    if (revList.length > 0) {
      filters.push({ id: "review", label: "Review (" + revList.length + ")" });
    }

    var filterBar = U4.el("div", { class: "fc-filters", role: "tablist", "aria-label": "Filter flashcards" },
      filters.map(function (f) {
        return U4.el("button", {
          class: "fc-filter-btn" + (filterMode === f.id ? " is-active" : ""),
          type: "button",
          role: "tab",
          "aria-selected": filterMode === f.id ? "true" : "false",
          onclick: function () {
            U4.SFX.tap();
            buildDeck(f.id, shuffled);
          }
        }, [f.label]);
      })
    );

    var picture = U4.media(it, "fc-picture");
    var isAn = it.article === "an";
    var ruleText = isAn
      ? "Starts with vowel sound (" + it.word.charAt(0) + ") → use an"
      : "Starts with consonant sound (" + it.word.charAt(0) + ") → use a";

    var card = U4.el("button", {
      class: "fc-card" + (flipped ? " flipped" : ""),
      type: "button",
      "aria-label": flipped ? (it.article + " " + it.word + ". Tap to show picture") : "Picture card. Tap to flip and see word",
      onclick: flip
    }, [
      U4.el("div", { class: "fc-inner" }, [
        U4.el("div", { class: "fc-face fc-front" }, [
          picture,
          U4.el("span", { class: "fc-hint", text: "Tap or press Space to flip" })
        ]),
        U4.el("div", { class: "fc-face fc-back" }, [
          U4.el("div", { class: "fc-phrase" }, [
            U4.el("span", { class: "fc-article" + (isAn ? " is-an" : ""), text: it.article }),
            renderWordWithLead(it.word)
          ]),
          U4.el("span", { class: "fc-rule", text: ruleText }),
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
      class: "u4-btn", type: "button", "aria-label": last ? "Finish deck" : "Next card",
      onclick: function () { go(1); }
    }, [last ? "Finish ✓" : "›"]);

    var speak = U4.el("button", {
      class: "u4-speak", type: "button", "aria-label": "Listen to pronunciation",
      onclick: function () { U4.SFX.tap(); speakCurrent(); }
    }, ["🔊"]);

    var shuffleBtn = U4.el("button", {
      class: "u4-btn ghost" + (shuffled ? " active" : ""), type: "button",
      onclick: function () { U4.SFX.tap(); buildDeck(filterMode, !shuffled); }
    }, [shuffled ? "🔀 Shuffled" : "🔀 Shuffle"]);

    var reviewBtn = U4.el("button", {
      class: "u4-btn ghost" + (statusMap[it.id] === "review" ? " active" : ""),
      type: "button",
      onclick: function () { markCard("review"); }
    }, ["↻ Practice again"]);

    var gotItBtn = U4.el("button", {
      class: "u4-btn" + (statusMap[it.id] === "known" ? "" : " ghost"),
      type: "button",
      onclick: function () { markCard("known"); }
    }, ["✓ Got it"]);

    stage.appendChild(filterBar);
    stage.appendChild(card);
    stage.appendChild(U4.el("div", { class: "fc-nav" }, [
      prev,
      U4.el("span", { class: "fc-count", text: (index + 1) + " / " + deck.length }),
      speak,
      next
    ]));
    stage.appendChild(U4.el("div", { class: "fc-check-row" }, [
      reviewBtn,
      gotItBtn,
      shuffleBtn
    ]));

    // Swipe left/right gesture on card
    var startX = 0, startY = 0, tracking = false;
    card.addEventListener("pointerdown", function (e) {
      startX = e.clientX; startY = e.clientY; tracking = true;
    });
    card.addEventListener("pointerup", function (e) {
      if (!tracking) return;
      tracking = false;
      var dx = e.clientX - startX, dy = e.clientY - startY;
      if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy)) {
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
    } else if (e.key === "r" || e.key === "R") {
      e.preventDefault(); speakCurrent();
    } else if (e.key === "g" || e.key === "G") {
      e.preventDefault(); markCard("known");
    }
  });

  U4.startTimer();
  buildDeck("all", false);
})();
