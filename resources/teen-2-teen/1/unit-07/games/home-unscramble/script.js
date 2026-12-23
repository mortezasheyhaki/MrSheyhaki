/* Unscramble: Home — Teen2Teen 1 · Unit 7 (Rooms & Furniture)
 * Exact 10 worksheet anagrams, one word at a time, tap or type. */
(function () {
  "use strict";

  var GAME_ID = "home-unscramble";

  // Exact worksheet items & initial scrambles (1–10)
  var WORKSHEET = [
    { scramble: "NIKS", word: "sink" },
    { scramble: "HITNECK", word: "kitchen" },
    { scramble: "SKED", word: "desk" },
    { scramble: "THROMBAO", word: "bathroom" },
    { scramble: "DIFGER", word: "fridge" },
    { scramble: "DEB", word: "bed" },
    { scramble: "HOWSER", word: "shower" },
    { scramble: "RACHI", word: "chair" },
    { scramble: "REDMOOB", word: "bedroom" },
    { scramble: "FASO", word: "sofa" }
  ];

  var ITEMS_BY_WORD = {};
  U7.ITEMS.forEach(function (it) {
    ITEMS_BY_WORD[it.word.toLowerCase()] = it;
  });

  var WORDS = WORKSHEET.map(function (entry) {
    var meta = ITEMS_BY_WORD[entry.word] || { word: entry.word, label: entry.word, category: "item", emoji: "🏠", clue: "" };
    return {
      initial: entry.scramble.toLowerCase(),
      answer: entry.word.toLowerCase(),
      meta: meta
    };
  });

  var shell = U7.mount({
    title: "Unscramble: Home",
    eyebrow: "Teen2Teen 1 · Unit 7",
    backHref: "../",
    hasAudio: true
  });
  shell.app.classList.add("hu-app");

  var state = {
    index: 0,
    firstTry: 0,
    streak: 0,
    picked: [],       // indices into `tiles`
    tiles: [],        // current letter order for this word
    tries: 0,         // wrong attempts / hints used on current word
    done: false,
    revealed: false,  // true when solved via "Show answer"
    showClue: false,
    fresh: true,
    mistakes: [],
    status: "",       // "" | "good" | "bad"
    message: ""
  };

  function current() {
    return WORDS[state.index];
  }

  function updateChrome() {
    var completed = state.index + (state.done ? 1 : 0);
    U7.setProgress(completed / WORDS.length);
    U7.setHud([
      { label: "Word", value: (state.index + 1) + " / " + WORDS.length },
      { label: "First try", value: state.firstTry },
      { label: "Streak", value: state.streak, streak: true }
    ]);
    U7.setShortcuts([
      { key: "A–Z", label: "Type letters" },
      { key: "⌫", label: "Undo" },
      { key: "H", label: "Hint" },
      { key: "R", label: "Shuffle" },
      { key: "Enter", label: "Next" }
    ]);
  }

  function start() {
    state.index = 0;
    state.firstTry = 0;
    state.streak = 0;
    state.mistakes = [];
    U7.startTimer();
    loadWord(true);
  }

  function loadWord(keepWorksheetOrder) {
    var w = current();
    state.picked = [];
    state.tiles = (keepWorksheetOrder ? w.initial : w.initial).split("");
    state.tries = 0;
    state.done = false;
    state.revealed = false;
    state.showClue = false;
    state.fresh = true;
    state.status = "";
    state.message = "Tap the letters or type the word.";
    render();
  }

  function addMistake(word) {
    if (state.mistakes.indexOf(word) === -1) state.mistakes.push(word);
  }

  function pickTile(tileIdx) {
    if (state.done) return;
    var w = current();
    if (tileIdx < 0 || tileIdx >= state.tiles.length) return;
    if (state.picked.indexOf(tileIdx) !== -1) return;
    if (state.picked.length >= w.answer.length) return;

    state.picked.push(tileIdx);
    U7.SFX.tap();
    checkWord();
  }

  function removeSlot(slotIdx) {
    if (state.done || slotIdx < 0 || slotIdx >= state.picked.length) return;
    state.picked.splice(slotIdx, 1);
    state.status = "";
    state.message = "Tap the letters or type the word.";
    U7.SFX.pop();
    render();
  }

  function clearSlots() {
    if (state.done || !state.picked.length) return;
    state.picked = [];
    state.status = "";
    state.message = "Tap the letters or type the word.";
    U7.SFX.tap();
    render();
  }

  function shuffleTiles() {
    if (state.done) return;
    var lockedChars = state.picked.map(function (i) { return state.tiles[i]; });
    var remaining = state.tiles.filter(function (_, i) { return state.picked.indexOf(i) === -1; });
    if (remaining.length < 2) return;

    var attempt = U7.shuffle(remaining);
    if (attempt.join("") === remaining.join("")) {
      attempt = remaining.slice(1).concat(remaining[0]);
    }

    state.tiles = lockedChars.concat(attempt);
    state.picked = lockedChars.map(function (_, i) { return i; });
    state.status = "";
    state.message = "Letters shuffled. Try again!";
    U7.SFX.flip();
    render();
  }

  function toggleClue() {
    state.showClue = !state.showClue;
    U7.SFX.tap();
    render();
  }

  function giveHint() {
    if (state.done) return;
    var w = current();
    var answer = w.answer;

    if (state.tries >= 2) {
      // Reveal the full answer
      var nextPicked = [];
      for (var k = 0; k < answer.length; k++) {
        for (var j = 0; j < state.tiles.length; j++) {
          if (state.tiles[j] === answer[k] && nextPicked.indexOf(j) === -1) {
            nextPicked.push(j);
            break;
          }
        }
      }
      state.picked = nextPicked;
      state.done = true;
      state.revealed = true;
      state.streak = 0;
      state.status = "";
      state.message = "The answer is " + answer + ".";
      addMistake(answer);
      U7.SFX.flip();
      U7.playItem(w.meta);
      render();
      return;
    }

    // Keep correct starting prefix, then place the next right letter
    var keep = 0;
    while (keep < state.picked.length && state.tiles[state.picked[keep]] === answer[keep]) {
      keep++;
    }
    state.picked = state.picked.slice(0, keep);
    state.tries++;
    addMistake(answer);

    for (var i = 0; i < state.tiles.length; i++) {
      if (state.tiles[i] === answer[keep] && state.picked.indexOf(i) === -1) {
        state.picked.push(i);
        break;
      }
    }
    state.status = "";
    state.message = state.picked.length < answer.length
      ? "Hint added! Keep going."
      : "";
    U7.SFX.pop();
    checkWord();
  }

  function checkWord() {
    var w = current();
    if (state.picked.length < w.answer.length) {
      render();
      return;
    }
    var guess = state.picked.map(function (i) { return state.tiles[i]; }).join("");
    if (guess === w.answer) {
      state.done = true;
      state.status = "good";
      if (state.tries === 0) {
        state.firstTry++;
        state.streak++;
        state.message = state.streak >= 3 ? "Awesome! " + state.streak + " in a row!" : "Correct!";
      } else {
        state.streak = 0;
        state.message = "Nice fix! That's " + w.answer + ".";
      }
      U7.SFX.ok();
      U7.burst([w.meta.emoji || "🏠", "⭐", "✨"]);
      U7.playItem(w.meta);
      render();
    } else {
      state.tries++;
      state.streak = 0;
      state.status = "bad";
      state.message = "Not quite — tap a letter to swap or press Clear.";
      addMistake(w.answer);
      U7.SFX.wrong();
      render();
    }
  }

  function nextWord() {
    if (!state.done) return;
    if (state.index < WORDS.length - 1) {
      state.index++;
      U7.SFX.tap();
      loadWord(true);
      return;
    }
    U7.SFX.win();
    U7.finish({
      gameId: GAME_ID,
      correct: state.firstTry,
      total: WORDS.length,
      timeMs: U7.stopTimer(),
      mistakes: state.mistakes,
      onAgain: start,
      backHref: "../"
    });
  }

  function render() {
    updateChrome();
    var w = current();
    var isRoom = w.meta.category === "room";
    var categoryText = isRoom ? "Room" : "Furniture";
    var cardCls = "hu-card" +
      (state.status === "good" ? " is-good" : state.status === "bad" ? " is-bad" : "") +
      (state.fresh ? " is-enter" : "");

    var headChildren = [
      U7.el("div", { class: "hu-meta" }, [
        U7.el("span", { text: categoryText }),
        U7.el("span", { class: "hu-meta-sep", "aria-hidden": "true", text: "·" }),
        U7.el("span", { text: w.answer.length + " letters" }),
        state.index === 0 ? U7.el("span", { class: "hu-meta-sep", "aria-hidden": "true", text: "·" }) : null,
        state.index === 0 ? U7.el("span", { text: "Worksheet #1" }) : null
      ]),
      U7.el("h2", { class: "hu-prompt", text: "Unscramble the letters" }),
      U7.el("p", {
        class: "hu-clue" + ((state.showClue || state.done) && w.meta.clue ? "" : " is-hidden"),
        text: w.meta.clue || "Rooms and furniture"
      })
    ];

    var cardChildren = [U7.el("div", { class: "hu-head" }, headChildren)];

    // Show picture + listen button once solved or when Clue is toggled on
    if (state.done || state.showClue) {
      cardChildren.push(U7.el("div", { class: "hu-visual" }, [
        U7.el("div", { class: "hu-visual-box" }, [U7.media(w.meta)]),
        U7.el("button", {
          class: "hu-visual-listen",
          type: "button",
          "aria-label": "Listen to " + w.meta.label,
          onclick: function () { U7.playItem(w.meta); }
        }, ["🔊", state.done ? "Listen" : "Hear word"])
      ]));
    }

    // Answer slots
    var slotEls = [];
    for (var s = 0; s < w.answer.length; s++) {
      (function (slotIdx) {
        var tileIdx = state.picked[slotIdx];
        var ch = tileIdx === undefined ? "" : state.tiles[tileIdx];
        var isNext = !state.done && slotIdx === state.picked.length;
        slotEls.push(U7.el("button", {
          class: "hu-slot" + (ch ? " is-filled" : "") + (isNext ? " is-next" : ""),
          type: "button",
          disabled: !ch || state.done,
          "aria-label": ch ? "Remove letter " + ch.toUpperCase() : "Empty slot " + (slotIdx + 1),
          text: ch,
          onclick: function () { removeSlot(slotIdx); }
        }));
      })(s);
    }
    cardChildren.push(U7.el("div", { class: "hu-row hu-slots", role: "group", "aria-label": "Your answer" }, slotEls));

    // Scrambled letter tiles
    var tileEls = [];
    for (var t = 0; t < state.tiles.length; t++) {
      (function (tileIdx) {
        var ch = state.tiles[tileIdx];
        var used = state.picked.indexOf(tileIdx) !== -1;
        var btn = U7.el("button", {
          class: "hu-tile",
          type: "button",
          disabled: used || state.done,
          "aria-label": "Letter " + ch.toUpperCase(),
          text: ch,
          onclick: function () { pickTile(tileIdx); }
        });
        if (state.fresh) {
          btn.style.animationDelay = Math.min(tileIdx * 35, 280) + "ms";
        }
        tileEls.push(btn);
      })(t);
    }
    cardChildren.push(U7.el("div", { class: "hu-row hu-tiles", role: "group", "aria-label": "Scrambled letters" }, tileEls));

    cardChildren.push(U7.el("p", {
      class: "hu-msg",
      role: "status",
      "aria-live": "polite",
      text: state.message
    }));

    var actionChildren;
    if (state.done) {
      var isLast = state.index === WORDS.length - 1;
      var nextBtn = U7.el("button", {
        class: "u7-btn is-primary-lg",
        type: "button",
        id: "hu-next",
        text: isLast ? "See results →" : "Next word →",
        onclick: nextWord
      });
      actionChildren = [nextBtn];
    } else {
      actionChildren = [
        U7.el("button", {
          class: "u7-btn ghost",
          type: "button",
          disabled: !state.picked.length,
          text: "Clear",
          onclick: clearSlots
        }),
        U7.el("button", {
          class: "u7-btn ghost",
          type: "button",
          text: "Shuffle",
          onclick: shuffleTiles
        }),
        U7.el("button", {
          class: "u7-btn ghost",
          type: "button",
          "aria-pressed": state.showClue ? "true" : "false",
          text: state.showClue ? "Hide clue" : "Clue",
          onclick: toggleClue
        }),
        U7.el("button", {
          class: "u7-btn",
          type: "button",
          text: state.tries >= 2 ? "Show answer" : "Hint",
          onclick: giveHint
        })
      ];
    }

    var wrap = U7.el("div", { class: "hu-wrap" }, [
      U7.el("section", { class: cardCls }, cardChildren),
      U7.el("div", { class: "hu-actions" + (state.done ? " is-done" : "") }, actionChildren)
    ]);

    shell.stage.innerHTML = "";
    shell.stage.appendChild(wrap);
    state.fresh = false;

    if (state.done) {
      var elNext = document.getElementById("hu-next");
      if (elNext) elNext.focus();
    }
  }

  document.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!shell.stage.querySelector(".hu-wrap")) return;

    var key = e.key;
    if (state.done) {
      if (key === "Enter") {
        e.preventDefault();
        nextWord();
      } else if (key === " ") {
        e.preventDefault();
        U7.playItem(current().meta);
      }
      return;
    }

    if (key === "Backspace") {
      e.preventDefault();
      if (state.picked.length) removeSlot(state.picked.length - 1);
      return;
    }
    if (key === "Escape") {
      e.preventDefault();
      clearSlots();
      return;
    }
    if (key.toLowerCase() === "h" && state.tiles.indexOf("h") === -1) {
      e.preventDefault();
      giveHint();
      return;
    }
    if (key.toLowerCase() === "r" && state.tiles.indexOf("r") === -1) {
      e.preventDefault();
      shuffleTiles();
      return;
    }

    if (key.length === 1 && /[a-zA-Z]/.test(key)) {
      var ch = key.toLowerCase();
      for (var i = 0; i < state.tiles.length; i++) {
        if (state.tiles[i] === ch && state.picked.indexOf(i) === -1) {
          e.preventDefault();
          pickTile(i);
          return;
        }
      }
    }
  });

  start();
})();
