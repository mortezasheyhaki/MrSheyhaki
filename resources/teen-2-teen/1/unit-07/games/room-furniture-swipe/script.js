/* Rooms or Furniture? — Teen2Teen 1 · Unit 7 (Swipe left = Rooms, Swipe right = Furniture)
 * Exact 13 worksheet words + bonus question: "Which word can go in both columns?" (shower). */
(function () {
  "use strict";

  var GAME_ID = "room-furniture-swipe";

  // Exact worksheet categories: 4 rooms (left) + 9 furniture items (right)
  var ROOM_WORDS = ["bathroom", "bedroom", "kitchen", "living room"];
  var FURN_WORDS = ["bathtub", "bed", "chair", "desk", "fridge", "shower", "sink", "sofa", "toilet"];

  var ITEMS_BY_WORD = {};
  U7.ITEMS.forEach(function (it) {
    ITEMS_BY_WORD[it.word.toLowerCase()] = it;
  });

  function makeCard(word, side) {
    var meta = ITEMS_BY_WORD[word] || { word: word, label: word, emoji: "🏠" };
    return { word: word, side: side, meta: meta };
  }

  var ALL_CARDS = ROOM_WORDS.map(function (w) { return makeCard(w, "left"); })
    .concat(FURN_WORDS.map(function (w) { return makeCard(w, "right"); }));

  var PRAISE = ["Nice!", "Spot on!", "Awesome!", "Clean swipe!", "You got it!", "Sharp!"];
  var IDLE_HINT = "Swipe the card left or right, tap a side, or use arrow keys.";

  var shell = U7.mount({
    title: "Rooms or Furniture?",
    eyebrow: "Teen2Teen 1 · Unit 7",
    backHref: "../",
    hasAudio: true
  });
  shell.app.classList.add("rfs-app");

  var state = {
    phase: "intro",   // intro | play | bonus | done
    order: [],
    index: 0,
    score: 0,
    streak: 0,
    roomsDone: 0,
    furnDone: 0,
    missed: false,
    mistakes: [],
    busy: false,
    played: false,
    bonusAnswered: false,
    wrapEl: null,
    statusEl: null,
    deckEl: null,
    leftBtn: null,
    rightBtn: null,
    statusTimer: null
  };

  function updateHud() {
    if (state.phase !== "play") {
      U7.setHud(null);
      return;
    }
    U7.setHud([
      { label: "Card", value: Math.min(state.index + 1, state.order.length) + " / " + state.order.length },
      { label: "First try", value: state.score },
      { label: "Streak", value: state.streak, streak: state.streak >= 3 }
    ]);
  }

  function setStatus(text, kind) {
    if (!state.statusEl) return;
    state.statusEl.textContent = text;
    state.statusEl.className = "rfs-status" + (kind === "ok" ? " is-ok" : kind === "no" ? " is-no" : "");
    clearTimeout(state.statusTimer);
    if (kind) {
      state.statusTimer = setTimeout(function () {
        if (state.statusEl && state.phase === "play") {
          state.statusEl.textContent = IDLE_HINT;
          state.statusEl.className = "rfs-status";
        }
      }, 1500);
    }
  }

  function updateCounters() {
    if (state.leftBtn) {
      state.leftBtn.querySelector(".rfs-zone-copy span").textContent = state.roomsDone + " / " + ROOM_WORDS.length;
    }
    if (state.rightBtn) {
      state.rightBtn.querySelector(".rfs-zone-copy span").textContent = state.furnDone + " / " + FURN_WORDS.length;
    }
  }

  function showIntro() {
    state.phase = "intro";
    U7.setProgress(0);
    U7.setHud(null);
    U7.setShortcuts([{ key: "← →", label: "Swipe" }, { key: "Space", label: "Listen" }]);

    var panel = U7.el("section", { class: "rfs-panel" }, [
      U7.el("span", { class: "rfs-kicker", text: "13 words · 4 rooms · 9 furniture items" }),
      U7.el("h2", { text: "Sort every word into the right column" }),
      U7.el("p", { text: "One card appears at a time. Drag it left or right, tap the matching button, or press your arrow keys." }),
      U7.el("div", { class: "rfs-preview-row" }, [
        U7.el("div", { class: "rfs-preview-box is-l" }, [
          "← Rooms",
          U7.el("small", { text: "e.g. bedroom, kitchen" })
        ]),
        U7.el("div", { class: "rfs-preview-box is-r" }, [
          "Furniture →",
          U7.el("small", { text: "e.g. sofa, fridge" })
        ])
      ]),
      U7.el("button", {
        class: "u7-btn",
        type: "button",
        text: "Start swiping →",
        onclick: start
      })
    ]);

    shell.stage.innerHTML = "";
    shell.stage.appendChild(panel);
  }

  function start() {
    state.phase = "play";
    state.order = U7.shuffle(ALL_CARDS);
    state.index = 0;
    state.score = 0;
    state.streak = 0;
    state.roomsDone = 0;
    state.furnDone = 0;
    state.missed = false;
    state.mistakes = [];
    state.busy = false;
    state.played = false;
    state.bonusAnswered = false;
    U7.startTimer();
    buildPlay();
  }

  function makeZoneBtn(side, arrow, label, countText) {
    return U7.el("button", {
      class: "rfs-zone-btn " + (side === "left" ? "is-l" : "is-r"),
      type: "button",
      "aria-label": label + " (" + (side === "left" ? "swipe left" : "swipe right") + ")",
      onclick: function () { choose(side); }
    }, [
      U7.el("span", { class: "rfs-arrow", "aria-hidden": "true", text: arrow }),
      U7.el("span", { class: "rfs-zone-copy" }, [
        U7.el("strong", { text: label }),
        U7.el("span", { text: countText })
      ])
    ]);
  }

  function buildPlay() {
    state.statusEl = U7.el("div", { class: "rfs-status", role: "status", "aria-live": "polite", text: IDLE_HINT });
    state.deckEl = U7.el("div", { class: "rfs-deck" });
    state.leftBtn = makeZoneBtn("left", "←", "Rooms", "0 / " + ROOM_WORDS.length);
    state.rightBtn = makeZoneBtn("right", "→", "Furniture", "0 / " + FURN_WORDS.length);

    state.wrapEl = U7.el("div", { class: "rfs-wrap" }, [
      state.statusEl,
      U7.el("div", { class: "rfs-arena" }, [
        state.deckEl,
        U7.el("div", { class: "rfs-btns" }, [state.leftBtn, state.rightBtn])
      ])
    ]);

    shell.stage.innerHTML = "";
    shell.stage.appendChild(state.wrapEl);
    U7.setShortcuts([
      { key: "←", label: "Rooms" },
      { key: "→", label: "Furniture" },
      { key: "Space", label: "Listen" }
    ]);
    renderCard();
  }

  function cardEl(item, cls) {
    var sayBtn = U7.el("button", {
      class: "rfs-say",
      type: "button",
      "aria-label": "Listen to " + item.word,
      text: "🔊",
      onclick: function (e) {
        e.stopPropagation();
        U7.playItem(item.meta);
      }
    });
    // Prevent drag starting on the speaker button
    sayBtn.addEventListener("pointerdown", function (e) { e.stopPropagation(); });

    return U7.el("div", { class: "rfs-card " + cls }, [
      U7.el("span", { class: "rfs-stamp is-l", "aria-hidden": "true", text: "Room" }),
      U7.el("span", { class: "rfs-stamp is-r", "aria-hidden": "true", text: "Furniture" }),
      U7.el("span", { class: "rfs-nudge is-l", "aria-hidden": "true", text: "‹" }),
      U7.el("span", { class: "rfs-nudge is-r", "aria-hidden": "true", text: "›" }),
      U7.el("div", { class: "rfs-pic" }, [U7.media(item.meta)]),
      U7.el("div", { class: "rfs-word-row" }, [
        U7.el("h2", { class: "rfs-word", text: item.word }),
        sayBtn
      ]),
      U7.el("span", { class: "rfs-card-count", text: (state.index + (cls === "is-next" ? 2 : 1)) + " of " + state.order.length })
    ]);
  }

  function renderCard() {
    updateHud();
    updateCounters();
    U7.setProgress(state.index / state.order.length);
    state.deckEl.innerHTML = "";
    if (state.order[state.index + 1]) {
      state.deckEl.appendChild(cardEl(state.order[state.index + 1], "is-next"));
    }
    var top = cardEl(state.order[state.index], "is-top");
    state.deckEl.appendChild(top);
    bindDrag(top);
  }

  function bindDrag(card) {
    var dragging = false;
    var startX = 0;
    var startY = 0;
    var dx = 0;
    var dy = 0;
    var stampL = card.querySelector(".rfs-stamp.is-l");
    var stampR = card.querySelector(".rfs-stamp.is-r");

    function paint() {
      card.style.transform = "translate(" + dx + "px, " + (dy * 0.25) + "px) rotate(" + (dx / 17) + "deg)";
      var p = Math.min(1, Math.abs(dx) / 92);
      stampL.style.opacity = dx < 0 ? String(p) : "0";
      stampR.style.opacity = dx > 0 ? String(p) : "0";
      state.leftBtn.classList.toggle("is-hot", dx < -32);
      state.rightBtn.classList.toggle("is-hot", dx > 32);
      state.wrapEl.style.setProperty("--p", String(Math.max(-1, Math.min(1, dx / 120))));
    }

    card.addEventListener("pointerdown", function (e) {
      if (state.busy || state.phase !== "play") return;
      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      dx = 0;
      dy = 0;
      card.classList.remove("is-snap", "is-shake");
      try { card.setPointerCapture(e.pointerId); } catch (err) {}
    });

    card.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      dx = e.clientX - startX;
      dy = e.clientY - startY;
      paint();
    });

    function release() {
      if (!dragging) return;
      dragging = false;
      state.leftBtn.classList.remove("is-hot");
      state.rightBtn.classList.remove("is-hot");
      state.wrapEl.style.setProperty("--p", "0");
      if (Math.abs(dx) > 84) {
        choose(dx < 0 ? "left" : "right");
      } else {
        dx = 0;
        dy = 0;
        card.classList.add("is-snap");
        paint();
      }
    }

    card.addEventListener("pointerup", release);
    card.addEventListener("pointercancel", release);
  }

  function choose(side) {
    if (state.busy || state.phase !== "play" || state.index >= state.order.length) return;
    var item = state.order[state.index];
    var top = state.deckEl.querySelector(".is-top");
    if (!top) return;

    state.played = true;
    state.wrapEl.classList.add("is-played");
    state.wrapEl.style.setProperty("--p", "0");

    var btn = side === "left" ? state.leftBtn : state.rightBtn;
    btn.classList.remove("is-hot");
    btn.classList.add("is-press");
    setTimeout(function () { btn.classList.remove("is-press"); }, 140);

    if (side !== item.side) {
      if (!state.missed) {
        state.mistakes.push(item.word);
      }
      state.missed = true;
      state.streak = 0;
      updateHud();
      U7.SFX.wrong();
      top.classList.remove("is-snap", "is-shake");
      top.style.transform = "";
      top.querySelector(".rfs-stamp.is-l").style.opacity = "0";
      top.querySelector(".rfs-stamp.is-r").style.opacity = "0";
      void top.offsetWidth;
      top.classList.add("is-shake");
      setStatus("Try again! Is “" + item.word + "” a room or furniture?", "no");
      return;
    }

    // Correct swipe!
    if (!state.missed) {
      state.score++;
      state.streak++;
    } else {
      state.streak = 0;
    }
    if (item.side === "left") state.roomsDone++;
    else state.furnDone++;

    var dir = side === "left" ? -1 : 1;
    var gone = top.cloneNode(true);
    gone.className = "rfs-card is-gone";
    gone.style.transform = top.style.transform || "translateX(0)";
    state.deckEl.appendChild(gone);
    requestAnimationFrame(function () {
      gone.style.transform = "translateX(" + (dir * 520) + "px) rotate(" + (dir * 24) + "deg)";
      gone.style.opacity = "0";
    });
    setTimeout(function () { if (gone.parentNode) gone.parentNode.removeChild(gone); }, 340);

    U7.SFX.ok();
    if (state.streak > 0 && state.streak % 4 === 0) {
      U7.burst([item.meta.emoji || "🏠", "⭐", "✨"]);
    }
    var praise = state.streak >= 3
      ? state.streak + " in a row!"
      : PRAISE[Math.floor(Math.random() * PRAISE.length)];
    var label = item.side === "left" ? "Room" : "Furniture";
    setStatus(praise + " " + item.word + " → " + label, "ok");

    state.index++;
    state.missed = false;

    if (state.index >= state.order.length) {
      state.busy = true;
      updateHud();
      updateCounters();
      U7.setProgress(1);
      setTimeout(showBonus, 680);
      return;
    }
    renderCard();
  }

  function showBonus() {
    state.phase = "bonus";
    state.busy = false;
    state.bonusAnswered = false;
    U7.setHud(null);
    U7.setShortcuts(null);

    var noteEl = U7.el("div", { class: "rfs-bonus-note", role: "status", "aria-live": "polite" });
    var finishBtn = U7.el("button", {
      class: "u7-btn",
      type: "button",
      hidden: true,
      text: "See results →",
      onclick: complete
    });

    var options = [
      { word: "kitchen", correct: false },
      { word: "shower", correct: true },
      { word: "sofa", correct: false }
    ];

    var btnEls = options.map(function (opt) {
      var meta = ITEMS_BY_WORD[opt.word] || { word: opt.word, emoji: "🏠" };
      return U7.el("button", {
        class: "rfs-bonus-btn",
        type: "button",
        onclick: function () {
          if (state.bonusAnswered) return;
          if (opt.correct) {
            state.bonusAnswered = true;
            this.classList.add("is-ok");
            U7.SFX.ok();
            U7.burst(["🚿", "✨", "⭐"]);
            noteEl.className = "rfs-bonus-note";
            noteEl.textContent = "Yes! A shower can be the fixture AND the shower area/room.";
            finishBtn.hidden = false;
            finishBtn.focus();
            btnEls.forEach(function (b) { b.disabled = true; });
          } else {
            this.classList.add("is-no");
            this.disabled = true;
            U7.SFX.wrong();
            noteEl.className = "rfs-bonus-note is-no";
            noteEl.textContent = "Not " + opt.word + " — try another word!";
          }
        }
      }, [
        U7.el("span", { class: "u7-emoji", "aria-hidden": "true", text: meta.emoji }),
        opt.word
      ]);
    });

    var panel = U7.el("section", { class: "rfs-panel" }, [
      U7.el("span", { class: "rfs-kicker", text: "All 13 cards sorted · Bonus question" }),
      U7.el("h2", { text: "Which word can go in both columns?" }),
      U7.el("p", { text: "Think about the chart in your book: one word works as furniture and as a room." }),
      U7.el("div", { class: "rfs-bonus-opts" }, btnEls),
      noteEl,
      finishBtn
    ]);

    shell.stage.innerHTML = "";
    shell.stage.appendChild(panel);
  }

  function complete() {
    state.phase = "done";
    U7.SFX.win();
    U7.finish({
      gameId: GAME_ID,
      correct: state.score,
      total: state.order.length,
      timeMs: U7.stopTimer(),
      mistakes: state.mistakes,
      onAgain: start,
      backHref: "../"
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (state.phase === "intro" && e.key === "Enter") {
      e.preventDefault();
      start();
      return;
    }
    if (state.phase !== "play") return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      choose("left");
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      choose("right");
    } else if (e.key === " ") {
      e.preventDefault();
      var item = state.order[state.index];
      if (item) U7.playItem(item.meta);
    }
  });

  showIntro();
})();
