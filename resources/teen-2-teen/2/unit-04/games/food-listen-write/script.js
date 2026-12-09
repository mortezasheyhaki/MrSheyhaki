/* Unit 4 · Listen and write (type the full phrase, such as "an apple") */
(function () {
  "use strict";

  var U4 = window.U4;
  if (!U4) return;
  var GAME = "food-listen-write";

  var app = U4.mount({ title: "Listen and write", eyebrow: "Unit 4 · Listening", backHref: "../", hasAudio: true });
  var stage = app.stage;

  U4.setShortcuts([
    { key: "Enter", label: "Check" },
    { key: "Alt+R", label: "Replay audio" }
  ]);

  var deck = [];
  var index = 0;
  var attempts = 0;
  var clueUsed = false;
  var firstTryCorrect = 0;
  var streak = 0;
  var mistakes = [];
  var locked = false;
  var finished = false;
  var answerBox = null;
  var feedback = null;
  var clueEl = null;
  var picWrap = null;
  var clueBtn = null;

  function current() { return deck[index]; }
  function phrase(it) { return it.article + " " + it.word; }

  function updateHud() {
    U4.setHud([
      { label: "Track", value: (index + 1) + " / " + deck.length },
      { label: "Score", value: firstTryCorrect },
      { label: "Streak", value: (streak > 1 ? "🔥 " : "") + streak, streak: streak >= 2 }
    ]);
  }

  function maskedPattern(it) {
    var art = it.article.replace(/./g, "_");
    var wordMask = it.word.charAt(0) + it.word.slice(1).replace(/./g, "_");
    return art + "  " + wordMask + " (" + it.word.length + " letters)";
  }

  function render() {
    stage.innerHTML = "";
    if (finished) return;
    var it = current();
    U4.setProgress(index / deck.length);
    updateHud();
    attempts = 0;
    clueUsed = false;
    locked = false;

    var speak = U4.el("button", {
      class: "u4-speak", type: "button", "aria-label": "Play audio", onclick: play
    }, ["🔊"]);

    var replay = U4.el("button", {
      class: "u4-btn ghost", type: "button", onclick: play
    }, ["↻ Listen again"]);

    clueBtn = U4.el("button", {
      class: "u4-btn ghost", type: "button", onclick: showClue
    }, ["💡 Clue"]);

    picWrap = U4.el("div", { class: "lw-picture", hidden: true });
    clueEl = U4.el("p", { class: "lw-clue", hidden: true });

    answerBox = U4.el("input", {
      class: "lw-input",
      type: "text",
      enterkeyhint: "done",
      autocomplete: "off",
      autocorrect: "off",
      autocapitalize: "none",
      spellcheck: "false",
      placeholder: "Type e.g. \"an apple\"",
      "aria-label": "Type what you hear"
    });
    answerBox.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); submit(); }
      else if (e.altKey && (e.key === "r" || e.key === "R")) { e.preventDefault(); play(); }
    });

    var checkBtn = U4.el("button", { class: "u4-btn", type: "button", onclick: submit }, ["Check"]);
    feedback = U4.el("p", { class: "u4-hint", "aria-live": "polite" });

    stage.appendChild(U4.el("div", { class: "lw-prompt" }, [
      U4.el("div", { class: "lw-audio-row" }, [speak, replay]),
      picWrap,
      clueEl,
      answerBox,
      U4.el("div", { class: "u4-actions" }, [clueBtn, checkBtn]),
      feedback
    ]));

    play();
    setTimeout(function () {
      try { answerBox.focus({ preventScroll: true }); } catch (e) { answerBox.focus(); }
    }, 60);
  }

  function play() {
    var btn = stage.querySelector(".u4-speak");
    if (btn) btn.classList.add("playing");
    U4.playItem(current(), function () {
      if (btn) btn.classList.remove("playing");
    });
  }

  function showClue() {
    if (locked || clueUsed) return;
    var it = current();
    clueUsed = true;
    U4.SFX.pop();
    if (clueBtn) clueBtn.disabled = true;
    if (picWrap) {
      picWrap.innerHTML = "";
      picWrap.appendChild(U4.media(it, ""));
      picWrap.hidden = false;
    }
    if (clueEl) {
      clueEl.textContent = maskedPattern(it);
      clueEl.hidden = false;
    }
    answerBox.focus();
  }

  function revealPicture() {
    if (!picWrap) return;
    if (!picWrap.hasChildNodes()) picWrap.appendChild(U4.media(current(), ""));
    picWrap.hidden = false;
  }

  function submit() {
    if (locked || !answerBox) return;
    var it = current();
    var given = U4.norm(answerBox.value);
    if (!given) {
      feedback.className = "u4-hint tip";
      feedback.textContent = "Type what you hear first.";
      answerBox.focus();
      return;
    }

    if (given === U4.norm(phrase(it))) {
      if (attempts === 0 && !clueUsed) {
        firstTryCorrect += 1;
        streak += 1;
      } else {
        streak = 0;
      }
      updateHud();
      locked = true;
      U4.SFX.ok();
      U4.burst();
      revealPicture();
      answerBox.classList.remove("bad");
      answerBox.classList.add("ok");
      feedback.className = "u4-hint good";
      feedback.textContent = "Yes! " + phrase(it) + ".";
      setTimeout(next, 1150);
      return;
    }

    // Free nudge if student wrote the exact noun without an article
    if (given === it.word) {
      U4.SFX.tap();
      feedback.className = "u4-hint tip";
      feedback.textContent = "Good ear! Add \"a\" or \"an\" before " + it.word + ".";
      answerBox.classList.add("u4-shake");
      setTimeout(function () { answerBox.classList.remove("u4-shake"); }, 400);
      answerBox.focus();
      return;
    }

    attempts += 1;
    streak = 0;
    updateHud();
    U4.SFX.wrong();
    answerBox.classList.add("bad");
    answerBox.classList.add("u4-shake");
    setTimeout(function () { answerBox.classList.remove("u4-shake"); }, 420);

    if (attempts >= 2) {
      locked = true;
      mistakes.push({
        prompt: "Listen: Track " + (index + 1) + " (" + it.emoji + ")",
        yours: given,
        answer: phrase(it)
      });
      revealPicture();
      feedback.className = "u4-hint bad";
      feedback.textContent = "Answer: " + phrase(it) + ".";
      answerBox.value = phrase(it);
      setTimeout(next, 1700);
      return;
    }

    var parts = given.split(" ");
    var hasArt = parts[0] === "a" || parts[0] === "an";
    var rightWordOnly = hasArt && parts.slice(1).join(" ") === it.word;
    feedback.className = "u4-hint bad";
    if (rightWordOnly) {
      feedback.textContent = "Right word! Check a / an — \"" + it.word + "\" starts with a " + (U4.startsWithVowelSound(it.word) ? "vowel sound (an)." : "consonant sound (a).");
    } else if (hasArt && parts[0] === it.article) {
      feedback.textContent = "Nice \"" + it.article + "\"! Tap 0.75× or Clue if you need help with the spelling.";
    } else {
      feedback.textContent = "Listen again and try once more (or tap Clue).";
    }
    answerBox.focus();
  }

  function next() {
    index += 1;
    if (index >= deck.length) return finish();
    render();
  }

  function finish() {
    finished = true;
    stage.innerHTML = "";
    U4.SFX.win();
    U4.setProgress(1);
    U4.finish({
      gameId: GAME,
      correct: firstTryCorrect,
      total: deck.length,
      timeMs: U4.stopTimer(),
      mistakes: mistakes,
      onAgain: restart,
      backHref: "../"
    });
  }

  function restart() {
    deck = U4.shuffle(U4.ITEMS);
    index = 0;
    firstTryCorrect = 0;
    streak = 0;
    mistakes = [];
    finished = false;
    U4.startTimer();
    render();
  }

  restart();
})();
