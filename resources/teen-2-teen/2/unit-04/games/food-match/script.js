/* Unit 4 · Food match: three 4×4 sets (8 pairs each) */
(function () {
  "use strict";

  var U4 = window.U4;
  if (!U4) return;
  var GAME = "food-match";
  var ITEMS = U4.ITEMS;

  // Each set makes 8 pairs, so 16 tiles fit a 4×4 grid.
  var SETS = [
    { title: "Set 1 · Picture and word", items: ITEMS.slice(0, 8), withArticle: false },
    { title: "Set 2 · Picture and word", items: ITEMS.slice(6, 14), withArticle: false },
    { title: "Set 3 · Picture and a / an", items: ITEMS.slice(6, 14), withArticle: true }
  ];

  var app = U4.mount({ title: "Food match", eyebrow: "Unit 4 · Matching", backHref: "../" });
  var stage = app.stage;

  var setIndex = 0;
  var tiles = [];
  var first = null;
  var busy = false;
  var pairsDone = 0;
  var totalCorrect = 0;
  var totalMistakes = 0;

  function startSet(i) {
    setIndex = i;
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
        text: set.withArticle ? it.article + " " + it.word : it.word
      });
    });
    tiles = U4.shuffle(cards).map(function (c, n) {
      return { id: n, card: c, open: false, matched: false, el: null };
    });
    render();
  }

  function render() {
    stage.innerHTML = "";
    var set = SETS[setIndex];
    var pairCount = set.items.length;
    U4.setProgress(totalCorrect / totalPairsAll());

    stage.appendChild(U4.el("div", { class: "m-meta" }, [
      U4.el("span", { text: set.title }),
      U4.el("span", { text: "Pairs " + pairsDone + " / " + pairCount })
    ]));

    var grid = U4.el("div", { class: "m-grid", role: "grid", "aria-label": set.title });
    tiles.forEach(function (t) {
      var face = t.card.kind === "picture"
        ? U4.media(t.card.item, "")
        : U4.el("span", { class: "m-label", text: t.card.text });
      var front = U4.el("span", { class: "m-face m-front", text: "?" });
      var back = U4.el("span", { class: "m-face m-back" }, [face]);
      var btn = U4.el("button", {
        class: "m-tile" + (t.open ? " open" : "") + (t.matched ? " matched" : ""),
        type: "button",
        "aria-label": t.matched ? "Matched" : "Hidden card",
        disabled: t.matched || busy,
        onclick: function () { pick(t); }
      }, [U4.el("span", { class: "m-inner" }, [front, back])]);
      t.el = btn;
      grid.appendChild(btn);
    });
    stage.appendChild(grid);
  }

  function totalPairsAll() {
    var n = 0;
    SETS.forEach(function (s) { n += s.items.length; });
    return n;
  }

  function setTile(t, open) {
    t.open = open;
    if (t.el) t.el.classList.toggle("open", open);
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
      a.el.disabled = b.el.disabled = true;
      pairsDone += 1;
      totalCorrect += 1;
      U4.SFX.ok();
      U4.setProgress((totalCorrect) / totalPairsAll());
      if (pairsDone === SETS[setIndex].items.length) setComplete();
      return;
    }

    totalMistakes += 1;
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
    }, 800);
  }

  function setComplete() {
    stage.innerHTML = "";
    var last = setIndex === SETS.length - 1;
    U4.SFX.ok();
    U4.burst(["🎉", "⭐", "✨"]);
    stage.appendChild(U4.el("section", { class: "m-result" }, [
      U4.el("div", { class: "u4-trophy", "aria-hidden": "true", text: last ? "🏆" : "⭐" }),
      U4.el("h2", { text: last ? "All sets done!" : "Set complete!" }),
      U4.el("p", { class: "u4-hint", text: last ? "You matched every pair in all three sets." : "Great matching. Next, a new 4×4 grid." }),
      U4.el("button", {
        class: "u4-btn", type: "button",
        onclick: function () { last ? finishAll() : startSet(setIndex + 1); }
      }, [last ? "See results" : "Next set →"])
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
      onAgain: function () {
        totalCorrect = 0; totalMistakes = 0;
        U4.startTimer();
        startSet(0);
      },
      backHref: "../"
    });
  }

  U4.startTimer();
  startSet(0);
})();
