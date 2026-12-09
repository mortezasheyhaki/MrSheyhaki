/* Unit 4 · Type the phrase with letter boxes: article (a / an) + word */
(function () {
  "use strict";

  var U4 = window.U4;
  if (!U4) return;
  var GAME = "food-typing";

  var app = U4.mount({ title: "Type the phrase", eyebrow: "Unit 4 · a / an + word", backHref: "../", hasAudio: true });
  var stage = app.stage;

  U4.setShortcuts([
    { key: "Type", label: "Fill boxes" },
    { key: "Backspace", label: "Erase" },
    { key: "Enter", label: "Check" },
    { key: "Alt+R", label: "Listen" }
  ]);

  var deck = [];
  var index = 0;
  var typed = "";
  var attempts = 0;
  var hintUsed = false;
  var locked = false;
  var firstTryCorrect = 0;
  var streak = 0;
  var mistakes = [];
  var finished = false;

  var input = null;
  var boxesWrap = null;
  var feedback = null;

  function current() { return deck[index]; }
  function target(it) { return it.article + it.word; }

  function updateHud() {
    U4.setHud([
      { label: "Word", value: (index + 1) + " / " + deck.length },
      { label: "Score", value: firstTryCorrect },
      { label: "Streak", value: (streak > 1 ? "🔥 " : "") + streak, streak: streak >= 2 }
    ]);
  }

  function render() {
    stage.innerHTML = "";
    if (finished) return;
    var it = current();
    U4.setProgress(index / deck.length);
    updateHud();

    var speak = U4.el("button", {
      class: "u4-speak", type: "button", "aria-label": "Listen to phrase",
      onclick: function () {
        U4.SFX.tap();
        speak.classList.add("playing");
        U4.playItem(it, function () { speak.classList.remove("playing"); });
        focusInput();
      }
    }, ["🔊"]);

    boxesWrap = U4.el("div", { class: "ty-groups", "aria-hidden": "true" });

    input = U4.el("input", {
      class: "ty-input",
      type: "text",
      inputmode: "text",
      enterkeyhint: "done",
      autocomplete: "off",
      autocorrect: "off",
      autocapitalize: "none",
      spellcheck: "false",
      "aria-label": "Type a or an followed by the food word",
      maxlength: String(target(it).length + 2)
    });
    input.addEventListener("input", onInput);
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        if (!locked) submitOrNudge();
      } else if (e.altKey && (e.key === "r" || e.key === "R")) {
        e.preventDefault();
        U4.playItem(it);
      }
    });

    var entryWrap = U4.el("div", { class: "ty-entry-wrap", onclick: focusInput }, [
      boxesWrap,
      input
    ]);

    var quickArt = U4.el("div", { class: "ty-quick-art", "aria-label": "Quick pick article" }, [
      U4.el("button", {
        class: "ty-art-pick", type: "button",
        onclick: function () { applyQuickArticle("a"); }
      }, ["a"]),
      U4.el("button", {
        class: "ty-art-pick", type: "button",
        onclick: function () { applyQuickArticle("an"); }
      }, ["an"])
    ]);

    feedback = U4.el("p", { class: "u4-hint", "aria-live": "polite" });
    var hintBtn = U4.el("button", {
      class: "u4-btn ghost", type: "button", disabled: hintUsed || locked, onclick: useHint
    }, ["💡 Hint"]);

    var checkBtn = U4.el("button", {
      class: "u4-btn", type: "button", onclick: submitOrNudge
    }, ["Check"]);

    stage.appendChild(U4.el("div", { class: "ty-picture" }, [U4.media(it, "")]));
    stage.appendChild(U4.el("p", { class: "ty-prompt", text: "Tap boxes to type or pick a / an first" }));
    stage.appendChild(entryWrap);
    stage.appendChild(quickArt);
    stage.appendChild(U4.el("div", { class: "ty-tools" }, [
      speak,
      hintBtn,
      checkBtn
    ]));
    stage.appendChild(feedback);

    paintBoxes();
    focusInput();
    U4.playItem(it);
  }

  function applyQuickArticle(art) {
    if (locked || !input) return;
    var it = current();
    var t = target(it);
    U4.SFX.pop();
    var rest = typed;
    if (typed.indexOf("an") === 0) rest = typed.slice(2);
    else if (typed.indexOf("a") === 0) rest = typed.slice(1);
    var nextVal = (art + rest).slice(0, t.length);
    if (hintUsed) {
      input.value = nextVal.slice(1);
      typed = t[0] + input.value;
    } else {
      input.value = nextVal;
      typed = nextVal;
    }
    paintBoxes();
    focusInput();
    if (typed.length === t.length) check();
  }

  function paintBoxes(state) {
    if (!boxesWrap) return;
    var it = current();
    var t = target(it);
    var artLen = it.article.length;
    boxesWrap.innerHTML = "";

    var artGroup = U4.el("div", { class: "ty-group article" });
    var wordGroup = U4.el("div", { class: "ty-group word" });

    for (var i = 0; i < t.length; i++) {
      var ch = state === "reveal" ? t[i] : (typed[i] || "");
      var cls = "ty-box" + (i < artLen ? " article" : "");
      if (state === "reveal") cls += " reveal";
      else if (state === "ok") cls += " ok";
      else if (state === "bad") cls += " bad";
      else if (i === typed.length && !locked) cls += " current";
      if (!state && hintUsed && i === 0) cls += " ok";

      var box = U4.el("span", { class: cls, text: ch });
      if (i < artLen) artGroup.appendChild(box);
      else wordGroup.appendChild(box);
    }
    boxesWrap.appendChild(artGroup);
    boxesWrap.appendChild(wordGroup);
  }

  function focusInput() {
    if (!input || locked) return;
    try { input.focus({ preventScroll: true }); } catch (e) { input.focus(); }
  }

  function onInput() {
    if (locked || !input) return;
    var t = target(current());
    var prefix = hintUsed ? t[0] : "";
    var body = input.value.toLowerCase().replace(/[^a-z]/g, "").slice(0, t.length - prefix.length);
    input.value = body;
    typed = prefix + body;
    paintBoxes();
    if (typed.length === t.length) check();
  }

  function useHint() {
    if (locked || hintUsed) return;
    var it = current();
    hintUsed = true;
    U4.SFX.pop();
    typed = target(it)[0];
    input.value = "";
    var hintBtn = stage.querySelector(".ty-tools .u4-btn.ghost");
    if (hintBtn) hintBtn.disabled = true;
    paintBoxes();
    feedback.className = "u4-hint tip";
    feedback.textContent = "Starts with \"" + typed.toUpperCase() + "\" (" + (U4.startsWithVowelSound(it.word) ? "vowel sound → an" : "consonant sound → a") + ").";
    focusInput();
  }

  function submitOrNudge() {
    if (locked) return;
    var it = current();
    var t = target(it);
    if (typed === it.word) {
      feedback.className = "u4-hint tip";
      feedback.textContent = "Don't forget a or an before \"" + it.word + "\"!";
      boxesWrap.classList.add("u4-shake");
      setTimeout(function () { boxesWrap.classList.remove("u4-shake"); }, 400);
      focusInput();
      return;
    }
    if (typed.length < t.length) {
      feedback.className = "u4-hint tip";
      feedback.textContent = "Fill all " + t.length + " letter boxes first.";
      focusInput();
      return;
    }
    check();
  }

  function formatAttempt(raw, it) {
    if (!raw) return "(empty)";
    if (raw.indexOf("an") === 0 && raw.length > 2) return "an " + raw.slice(2);
    if (raw.indexOf("a") === 0 && raw.length > 1) return "a " + raw.slice(1);
    return raw;
  }

  function check() {
    var it = current();
    var t = target(it);
    locked = true;
    if (typed === t) {
      if (attempts === 0 && !hintUsed) {
        firstTryCorrect += 1;
        streak += 1;
      } else {
        streak = 0;
      }
      updateHud();
      U4.SFX.ok();
      U4.burst();
      paintBoxes("ok");
      feedback.className = "u4-hint good";
      feedback.textContent = "Yes! " + it.article + " " + it.word + ".";
      setTimeout(next, 950);
      return;
    }

    attempts += 1;
    streak = 0;
    updateHud();
    U4.SFX.wrong();
    paintBoxes("bad");
    feedback.className = "u4-hint bad";

    if (attempts >= 2) {
      mistakes.push({
        prompt: "Picture: " + it.emoji + " (" + it.word + ")",
        yours: formatAttempt(typed, it),
        answer: it.article + " " + it.word
      });
      feedback.textContent = "Answer: " + it.article + " " + it.word + ".";
      paintBoxes("reveal");
      setTimeout(next, 1650);
      return;
    }

    var artRight = typed.indexOf(it.article) === 0;
    if (!artRight) {
      feedback.textContent = "Check a / an! \"" + it.word + "\" starts with a " + (U4.startsWithVowelSound(it.word) ? "vowel sound (an)." : "consonant sound (a).");
    } else {
      feedback.textContent = "Article is right — check the food spelling!";
    }

    boxesWrap.classList.add("u4-shake");
    setTimeout(function () {
      boxesWrap.classList.remove("u4-shake");
      typed = hintUsed ? t[0] : "";
      input.value = "";
      locked = false;
      paintBoxes();
      focusInput();
    }, 580);
  }

  function next() {
    index += 1;
    typed = ""; attempts = 0; hintUsed = false; locked = false;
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
    index = 0; typed = ""; attempts = 0; hintUsed = false; locked = false;
    firstTryCorrect = 0; streak = 0; mistakes = []; finished = false;
    U4.startTimer();
    render();
  }

  document.addEventListener("click", function (e) {
    if (!stage.contains(e.target)) return;
    if (!e.target.closest("button")) focusInput();
  });

  restart();
})();
