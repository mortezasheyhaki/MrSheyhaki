/* Unit 4 · Food match: three 4×4 sets (8 pairs each) */
(function () {
  "use strict";

  var U4 = window.U4;
  if (!U4) return;
  var GAME = "food-match";
  var ITEMS = U4.ITEMS;

  var SETS = [
    { title: "Set 1 · Pictures & words", items: ITEMS.slice(0, 8), withArticle: false },
    { title: "Set 2 · More pictures & words", items: ITEMS.slice(6, 14), withArticle: false },
    { title: "Set 3 · Pictures & a / an", items: ITEMS.slice(6, 14), withArticle: true }
  ];

  var app = U4.mount({ title: "Food match", eyebrow: "Unit 4 · Matching", backHref: "../", hasAudio: true });
  var stage = app.stage;

  U4.setShortcuts([
    { key: "Tab", label: "Move" },
    { key: "Enter / Space", label: "Flip card" }
  ]);

  var setIndex = 0;
  var tiles = [];
  var first = null;
  var busy = false;
  var pairsDone = 0;
  var totalCorrect = 0;
  var totalMistakes = 0;
  var streak = 0;
  var bestStreak = 0;
  var mismatchLog = [];
  var inSetComplete = false;

  function totalPairsAll() {
    var n = 0;
    SETS.forEach(function (s) { n += s.items.length; });
    return n;
  }

  function updateHud() {
    var set = SETS[setIndex];
    U4.setHud([
      { label: "Grid", value: (setIndex + 1) + " / " + SETS.length },
      { label: "Pairs", value: pairsDone + " / " + set.items.length },
      { label: "Streak", value: (streak > 1 ? "🔥 " : "") + streak, streak: streak >= 2 }
    ]);
  }

  function startSet(i) {
    setIndex = i;
    inSetComplete = false;
    var set = SETS[i];
    pairsDone = 0;
    first = null;
    busy = false;

    var cards = [];
    set.items.forEach(function (it) {
      cards.push({ key: it.id, kind: "picture", item: it });
      cards.push({
        key: it.id,
        kind: "label",
        item: it,
        withArticle: set.withArticle,
        text: set.withArticle ? it.article + " " + it.word : it.word
      });
    });
    tiles = U4.shuffle(cards).map(function (c, n) {
      return { id: n, card: c, open: false, matched: false, el: null };
    });
    render();
  }

  function buildLabelFace(card) {
    if (!card.withArticle) {
      return U4.el("span", { class: "m-label", text: card.text });
    }
    return U4.el("span", { class: "m-label" }, [
      U4.el("span", { class: "m-label-art", text: card.item.article + " " }),
      card.item.word
    ]);
  }

  function tileAria(t) {
    if (t.matched) return "Matched: " + t.card.item.article + " " + t.card.item.word;
    if (!t.open) return "Hidden card";
    return t.card.kind === "picture" ? "Picture: " + t.card.item.word : "Text: " + t.card.text;
  }

  function render() {
    stage.innerHTML = "";
    var set = SETS[setIndex];
    U4.setProgress(totalCorrect / totalPairsAll());
    updateHud();

    stage.appendChild(U4.el("div", { class: "m-meta" }, [
      U4.el("span", { text: set.title })
    ]));

    var grid = U4.el("div", { class: "m-grid", role: "grid", "aria-label": set.title });
    tiles.forEach(function (t) {
      var face = t.card.kind === "picture"
        ? U4.media(t.card.item, "")
        : buildLabelFace(t.card);
      var front = U4.el("span", { class: "m-face m-front", text: "?" });
      var back = U4.el("span", { class: "m-face m-back" }, [face]);
      var btn = U4.el("button", {
        class: "m-tile" + (t.open ? " open" : "") + (t.matched ? " matched" : ""),
        type: "button",
        "aria-label": tileAria(t),
        disabled: t.matched || busy,
        onclick: function () { pick(t); }
      }, [U4.el("span", { class: "m-inner" }, [front, back])]);
      t.el = btn;
      grid.appendChild(btn);
    });
    stage.appendChild(grid);
  }

  function setTile(t, open) {
    t.open = open;
    if (t.el) {
      t.el.classList.toggle("open", open);
      t.el.setAttribute("aria-label", tileAria(t));
    }
  }

  function pick(t) {
    if (busy || t.matched || t.open) return;
    U4.SFX.flip();
    setTile(t, true);

    if (!first) {
      first = t;
      return;
    }

    var a = first, b = t;
    first = null;
    if (a.card.key === b.card.key && a.card.kind !== b.card.kind) {
      a.matched = b.matched = true;
      a.el.classList.add("matched");
      b.el.classList.add("matched");
      a.el.setAttribute("aria-label", tileAria(a));
      b.el.setAttribute("aria-label", tileAria(b));
      a.el.disabled = b.el.disabled = true;
      pairsDone += 1;
      totalCorrect += 1;
      streak += 1;
      if (streak > bestStreak) bestStreak = streak;
      U4.SFX.ok();
      U4.playItem(a.card.item);
      U4.setProgress(totalCorrect / totalPairsAll());
      updateHud();
      if (pairsDone === SETS[setIndex].items.length) {
        setTimeout(setComplete, 420);
      }
      return;
    }

    streak = 0;
    totalMistakes += 1;
    updateHud();
    if (mismatchLog.length < 8) {
      var leftName = a.card.kind === "picture" ? a.card.item.word + " (pic)" : a.card.text;
      var rightName = b.card.kind === "picture" ? b.card.item.word + " (pic)" : b.card.text;
      if (a.card.key !== b.card.key) {
        mismatchLog.push({
          prompt: "Mismatch in " + SETS[setIndex].title,
          yours: leftName + " + " + rightName,
          answer: a.card.item.article + " " + a.card.item.word
        });
      }
    }
    U4.SFX.wrong();
    a.el.classList.add("bad");
    b.el.classList.add("bad");
    busy = true;
    setTimeout(function () {
      setTile(a, false);
      setTile(b, false);
      a.el.classList.remove("bad");
      b.el.classList.remove("bad");
      busy = false;
    }, 760);
  }

  function advanceFromSet() {
    if (!inSetComplete) return;
    inSetComplete = false;
    if (setIndex === SETS.length - 1) finishAll();
    else startSet(setIndex + 1);
  }

  function setComplete() {
    inSetComplete = true;
    stage.innerHTML = "";
    var last = setIndex === SETS.length - 1;
    U4.SFX.ok();
    U4.burst(["🎉", "⭐", "✨"]);
    stage.appendChild(U4.el("section", { class: "m-result" }, [
      U4.el("div", { class: "u4-trophy", "aria-hidden": "true", text: last ? "🏆" : "⭐" }),
      U4.el("h2", { text: last ? "All 3 grids complete!" : "Grid " + (setIndex + 1) + " clear!" }),
      U4.el("p", {
        class: "u4-hint",
        text: last
          ? "Best streak: " + bestStreak + " pairs in a row."
          : "Great memory! Next up: " + SETS[setIndex + 1].title + "."
      }),
      U4.el("button", {
        class: "u4-btn", type: "button",
        onclick: advanceFromSet
      }, [last ? "See results" : "Next grid →"])
    ]));
  }

  function finishAll() {
    U4.SFX.win();
    U4.setProgress(1);
    var correct = totalCorrect;
    var total = totalCorrect + totalMistakes;
    U4.finish({
      gameId: GAME,
      correct: correct,
      total: Math.max(total, correct, 1),
      timeMs: U4.stopTimer(),
      mistakes: mismatchLog,
      onAgain: function () {
        totalCorrect = 0; totalMistakes = 0; streak = 0; bestStreak = 0; mismatchLog = [];
        U4.startTimer();
        startSet(0);
      },
      backHref: "../"
    });
  }

  document.addEventListener("keydown", function (e) {
    if (inSetComplete && e.key === "Enter") {
      e.preventDefault();
      advanceFromSet();
    }
  });

  U4.startTimer();
  startSet(0);
})();
