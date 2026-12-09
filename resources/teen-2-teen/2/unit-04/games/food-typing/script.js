/* Unit 4 · Type the phrase with letter boxes: article (a / an) first, then the word */
(function () {
  "use strict";

  var U4 = window.U4;
  if (!U4) return;
  var GAME = "food-typing";

  var app = U4.mount({ title: "Type the phrase", eyebrow: "Unit 4 · a / an + word", backHref: "../" });
  var stage = app.stage;

  var deck = [];
  var index = 0;
  var typed = "";        // letters entered for the current phrase (article + word, no spaces)
  var attempts = 0;      // wrong tries on the current item
  var hintUsed = false;  // the first letter was given as a hint
  var locked = false;    // waiting between items
  var firstTryCorrect = 0;
  var finished = false;

  var input = null;
  var boxesWrap = null;
  var feedback = null;

  function current() { return deck[index]; }
  function target(it) { return it.article + it.word; }

  function render() {
    stage.innerHTML = "";
    if (finished) return;
    var it = current();
    U4.setProgress(index / deck.length);

    var speak = U4.el("button", {
      class: "u4-speak", type: "button", "aria-label": "Listen",
      onclick: function () { U4.SFX.tap(); U4.playClip(it.audio); focusInput(); }
    }, ["🔊"]);

    boxesWrap = U4.el("div", { class: "ty-boxes", onclick: focusInput });

    input = U4.el("input", {
      class: "ty-input", type: "text", autocomplete: "off", autocapitalize: "none",
      spellcheck: "false", "aria-label": "Type the phrase", maxlength: String(target(it).length)
    });
    input.addEventListener("input", onInput);
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") e.preventDefault(); });

    feedback = U4.el("p", { class: "u4-hint", "aria-live": "polite" });
    var hintBtn = U4.el("button", {
      class: "u4-btn ghost", type: "button", disabled: hintUsed || locked, onclick: useHint
    }, ["💡 Hint"]);

    stage.appendChild(U4.el("div", { class: "ty-picture" }, [U4.media(it, "")]));
    stage.appendChild(U4.el("p", { class: "ty-prompt", text: "Type a / an and the word" }));
    stage.appendChild(boxesWrap);
    stage.appendChild(U4.el("div", { class: "ty-tools" }, [
      speak,
      hintBtn,
      U4.el("span", { class: "fc-count", text: (index + 1) + " / " + deck.length })
    ]));
    stage.appendChild(feedback);
    stage.appendChild(input);

    paintBoxes();
    focusInput();
    U4.playClip(it.audio);
  }

  // One box per letter. Article boxes come first (dashed), then a gap, then the word boxes.
  function paintBoxes(revealed) {
    if (!boxesWrap) return;
    var it = current();
    var t = target(it);
    var artLen = it.article.length;
    boxesWrap.innerHTML = "";
    for (var i = 0; i < t.length; i++) {
      if (i === artLen) boxesWrap.appendChild(U4.el("span", { class: "ty-gap", "aria-hidden": "true" }));
      var ch = revealed ? t[i] : (typed[i] || "");
      var cls = "ty-box" + (i < artLen ? " article" : "");
      if (revealed) cls += " reveal";
      else if (i === typed.length && !locked) cls += " current";
      if (!revealed && hintUsed && i === 0) cls += " ok";
      boxesWrap.appendChild(U4.el("span", { class: cls, "aria-hidden": "true", text: ch }));
    }
  }

  function focusInput() {
    if (!input || locked) return;
    try { input.focus({ preventScroll: true }); } catch (e) { input.focus(); }
  }

  function onInput() {
    if (locked || !input) return;
    var t = target(current());
    var prefix = hintUsed ? t[0] : "";          // the hint letter is already on screen
    var body = input.value.toLowerCase().replace(/[^a-z]/g, "").slice(0, t.length - prefix.length);
    input.value = body;
    typed = prefix + body;
    paintBoxes();
    if (typed.length === t.length) check();
  }

  function useHint() {
    if (locked || hintUsed) return;
    hintUsed = true;
    U4.SFX.pop();
    typed = target(current())[0];
    input.value = "";
    var hintBtn = stage.querySelector(".ty-tools .u4-btn");
    if (hintBtn) hintBtn.disabled = true;
    paintBoxes();
    feedback.className = "u4-hint";
    feedback.textContent = "The first letter is " + typed.toUpperCase() + ".";
    focusInput();
  }

  function check() {
    var it = current();
    var t = target(it);
    locked = true;
    if (typed === t) {
      if (attempts === 0 && !hintUsed) firstTryCorrect += 1;
      U4.SFX.ok();
      U4.burst();
      boxesWrap.querySelectorAll(".ty-box").forEach(function (b) { b.classList.add("ok"); });
      feedback.className = "u4-hint good";
      feedback.textContent = "Yes! " + it.article + " " + it.word + ".";
      setTimeout(next, 1000);
      return;
    }

    attempts += 1;
    U4.SFX.wrong();
    feedback.className = "u4-hint bad";
    if (attempts >= 2) {
      feedback.textContent = "The answer is " + it.article + " " + it.word + ".";
      paintBoxes(true);
      setTimeout(next, 1700);
      return;
    }
    feedback.textContent = "Not quite. Check the article and try again!";
    boxesWrap.classList.add("u4-shake");
    setTimeout(function () {
      boxesWrap.classList.remove("u4-shake");
      typed = hintUsed ? t[0] : "";
      input.value = "";
      locked = false;
      paintBoxes();
      focusInput();
    }, 520);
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
      onAgain: restart,
      backHref: "../"
    });
  }

  function restart() {
    deck = U4.shuffle(U4.ITEMS);
    index = 0; typed = ""; attempts = 0; hintUsed = false; locked = false;
    firstTryCorrect = 0; finished = false;
    U4.startTimer();
    render();
  }

  document.addEventListener("click", function (e) {
    if (!stage.contains(e.target)) return;
    if (e.target.tagName !== "BUTTON") focusInput();
  });

  restart();
})();
