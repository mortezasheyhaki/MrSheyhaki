/* Home Match – Teen2Teen 1 Unit 7
 * Two 4x4 memory sets covering all 13 rooms & furniture items (Picture ↔ Word). */
(function () {
  "use strict";

  var GAME_ID = "home-match";

  var SETS = [
    {
      id: 0,
      name: "Set 1 · Rooms & Core",
      ids: ["bedroom", "bathroom", "living-room", "kitchen", "bed", "sofa", "fridge", "desk"]
    },
    {
      id: 1,
      name: "Set 2 · Furniture Mix",
      ids: ["shower", "bathtub", "toilet", "chair", "sink", "bed", "sofa", "fridge"]
    }
  ];

  var BY_ID = {};
  U7.ITEMS.forEach(function (it) { BY_ID[it.id] = it; });

  var activeSet = 0;
  var cards = [];
  var flipped = [];
  var matchedIds = {};
  var matchedCount = 0;
  var moves = 0;
  var streak = 0;
  var locked = false;
  var stageEl = null;

  function updateHud() {
    var totalPairs = SETS[activeSet].ids.length;
    U7.setProgress(matchedCount / totalPairs);
    U7.setHud([
      { label: "Pairs", value: matchedCount + " / " + totalPairs },
      { label: "Moves", value: moves },
      { label: "Streak", value: streak + "🔥", streak: true }
    ]);
  }

  function buildDeck() {
    var items = SETS[activeSet].ids.map(function (id) { return BY_ID[id]; }).filter(Boolean);
    var raw = [];
    items.forEach(function (it) {
      raw.push({ key: it.id, kind: "pic", item: it });
      raw.push({ key: it.id, kind: "word", item: it });
    });
    cards = U7.shuffle(raw);
    flipped = [];
    matchedIds = {};
    matchedCount = 0;
    moves = 0;
    streak = 0;
    locked = false;
  }

  function render() {
    updateHud();

    var tabs = U7.el("div", { class: "u7-tabs", role: "tablist", "aria-label": "Memory sets" },
      SETS.map(function (s, sIdx) {
        return U7.el("button", {
          type: "button",
          class: "u7-tab" + (activeSet === sIdx ? " active" : ""),
          role: "tab",
          "aria-selected": activeSet === sIdx ? "true" : "false",
          text: s.name,
          onclick: function () {
            if (activeSet === sIdx) return;
            activeSet = sIdx;
            U7.SFX.tap();
            start();
          }
        });
      })
    );

    var restartBtn = U7.el("button", {
      type: "button",
      class: "u7-tab",
      text: "↻ Shuffle",
      onclick: function () { U7.SFX.tap(); start(); }
    });

    var grid = U7.el("div", { class: "u7-memory-grid" }, cards.map(function (c, i) {
      var back = U7.el("div", { class: "u7-mem-face u7-mem-back", "aria-hidden": "true", text: "🏠" });
      var frontContent = c.kind === "pic"
        ? U7.media(c.item)
        : U7.el("span", { class: "u7-mem-word", text: c.item.label });

      var btn = U7.el("button", {
        type: "button",
        class: "u7-mem-card",
        "data-idx": String(i),
        "aria-label": "Memory card " + (i + 1),
        onclick: function () { flipCard(i, this); }
      }, [
        U7.el("div", { class: "u7-mem-inner" }, [
          back,
          U7.el("div", { class: "u7-mem-face u7-mem-front" }, [frontContent])
        ])
      ]);
      return btn;
    }));

    var fb = U7.el("p", { class: "u7-feedback", id: "hm-fb", "aria-live": "polite", text: "Match each picture with its word." });

    stageEl.innerHTML = "";
    stageEl.appendChild(U7.el("div", { class: "u7-match-bar" }, [tabs, restartBtn]));
    stageEl.appendChild(grid);
    stageEl.appendChild(fb);
  }

  function flipCard(i, cardEl) {
    if (locked) return;
    var c = cards[i];
    if (!c || matchedIds[c.key]) return;
    if (flipped.some(function (f) { return f.i === i; })) return;

    U7.SFX.flip();
    cardEl.classList.add("is-flipped");
    flipped.push({ i: i, card: c, el: cardEl });

    if (flipped.length < 2) return;

    moves++;
    locked = true;
    var a = flipped[0];
    var b = flipped[1];
    var fb = document.getElementById("hm-fb");

    if (a.card.key === b.card.key) {
      matchedIds[a.card.key] = true;
      matchedCount++;
      streak++;
      a.el.classList.add("is-matched");
      b.el.classList.add("is-matched");
      if (fb) {
        fb.textContent = "Matched: " + a.card.item.label + "!";
        fb.className = "u7-feedback ok";
      }
      U7.SFX.ok();
      U7.playItem(a.card.item);
      flipped = [];
      locked = false;
      updateHud();

      if (matchedCount === SETS[activeSet].ids.length) {
        var totalPairs = SETS[activeSet].ids.length;
        // Perfect = totalPairs moves; allow generous 3-star window up to totalPairs + 3
        var efficiency = Math.min(totalPairs, Math.max(1, totalPairs - Math.max(0, moves - (totalPairs + 2))));
        setTimeout(function () {
          U7.SFX.win();
          U7.finish({
            gameId: GAME_ID,
            correct: efficiency,
            total: totalPairs,
            timeMs: U7.stopTimer(),
            onAgain: start
          });
        }, 650);
      }
    } else {
      streak = 0;
      a.el.classList.add("is-wrong");
      b.el.classList.add("is-wrong");
      if (fb) {
        fb.textContent = "Not a match — remember where those cards are!";
        fb.className = "u7-feedback no";
      }
      U7.SFX.wrong();
      updateHud();
      setTimeout(function () {
        a.el.classList.remove("is-flipped", "is-wrong");
        b.el.classList.remove("is-flipped", "is-wrong");
        flipped = [];
        locked = false;
      }, 720);
    }
  }

  function start() {
    U7.stopClip();
    U7.startTimer();
    buildDeck();
    render();
  }

  var shell = U7.mount({
    title: "Home Match",
    eyebrow: "Teen2Teen 1 · Unit 7 · Vocabulary"
  });
  stageEl = shell.stage;
  start();
})();
