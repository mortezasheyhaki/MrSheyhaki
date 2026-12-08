/* Unit 4 · Food typing with letter boxes (type the word, without a/an) */
(function () {
  "use strict";

  var U4 = window.U4;
  if (!U4) return;
  var GAME = "food-typing";

  var app = U4.mount({ title: "Type the word", eyebrow: "Unit 4 · Vocabulary", backHref: "../" });
  var stage = app.stage;

  var deck = [];
  var index = 0;
  var typed = "";          // letters entered for the current word
  var attempts = 0;        // wrong tries on the current word
  var hintUsed = false;    // the first letter was given as a hint
  var locked = false;      // waiting between words
  var firstTryCorrect = 0;
  var finished = false;

  var input = null;
  var boxesWrap = null;
  var hintEl = null;
  var counter = null;

  function current() { return deck[index]; }

  function render() {
    stage.innerHTML = "";
    if (finished) return;
    var it = current();
    U4.setProgress(index / deck.length);

    counter = U4.el("span", { class: "fc-count", text: (index + 1) + " / " + deck.length });

    var speak = U4.el("button", {
      class: "u4-speak", type: "button", "aria-label": "Listen",
      onclick: function () {
        U4.SFX.tap();
        U4.playClip(it.audio);
        focusInput();
      }
    }, ["🔊"]);

    boxesWrap = U4.el("div", { class: "ty-boxes", onclick: focusInput });
    input = U4.el("input", {
      class: "ty-input", type: "text", autocomplete: "off", autocapitalize: "none",
      spellcheck: "false", "aria-label": "Type the word", maxlength: String(it.word.length)
    });
    input.addEventListener("input", onInput);
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); }
    });

    hintEl = U4.el("p", { class: "u4-hint", "aria-live": "polite" });
    var hintBtn = U4.el("button", {
      class: "u4-btn ghost", type: "button", disabled: hintUsed || locked,
      onclick: useHint
    }, ["💡 Hint"]);

    stage.appendChild(U4.el("div", { class: "ty-picture" }, [U4.media(it, "")]));
    stage.appendChild(boxesWrap);
    stage.appendChild(U4.el("div", { class: "ty-tools" }, [speak, hintBtn, counter]));
    stage.appendChild(hintEl);
    stage.appendChild(input);

    paintBoxes();
    focusInput();
    U4.playClip(it.audio);
  }

  // Shows the boxes: typed letters, the hint letter, and the current position.
  function paintBoxes(revealed) {
    if (!boxesWrap) return;
    var word = current().word;
    boxesWrap.innerHTML = "";
    for (var i = 0; i < word.length; i++) {
      var ch = revealed ? word[i] : (typed[i] || "");
      var cls = "ty-box";
      if (revealed) cls += " reveal";
      else if (i === typed.length && !locked) cls += " current";
      if (!revealed && hintUsed && i === 0) cls += " ok";
      boxesWrap.appendChild(U4.el("span", { class: cls, "aria-hidden": "true", text: ch }));
    }
  }

  function focusInput() {
    if (input && !locked) {
      try { input.focus({ preventScroll: true }); } catch (e) { input.focus(); }
    }
  }

  function onInput() {
    if (locked || !input) return;
    var word = current().word;
    var prefix = hintUsed ? word[0] : "";           // the hint letter is already shown
    var body = input.value.toLowerCase().replace(/[^a-z]/g, "").slice(0, word.length - prefix.length);
    input.value = body;
    typed = prefix + body;
    paintBoxes();
    if (typed.length === word.length) check();
  }

  function useHint() {
    if (locked || hintUsed) return;
    hintUsed = true;
    U4.SFX.pop();
    typed = current().word[0];
    input.value = "";
    hintEl.className = "u4-hint";
    hintEl.textContent = "The first letter is " + current().word[0].toUpperCase() + ".";
    paintBoxes();
    focusInput();
  }

  function check() {
    var word = current().word;
    locked = true;
    if (typed === word) {
      if (attempts === 0 && !hintUsed) firstTryCorrect += 1;
      U4.SFX.ok();
      boxesWrap.querySelectorAll(".ty-box").forEach(function (b) { b.classList.add("ok"); });
      hintEl.className = "u4-hint good";
      hintEl.textContent = "Great! " + current().article + " " + word + ".";
      setTimeout(next, 1000);
      return;
    }

    attempts += 1;
    U4.SFX.wrong();
    hintEl.className = "u4-hint bad";
    if (attempts >= 2) {
      hintEl.textContent = "The word is " + word + ".";
      paintBoxes(true);
      setTimeout(next, 1600);
      return;
    }
    hintEl.textContent = "Not quite. Try again!";
    boxesWrap.classList.add("u4-shake");
    setTimeout(function () {
      boxesWrap.classList.remove("u4-shake");
      typed = hintUsed ? current().word[0] : "";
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

  document.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !locked && typed.length === current().word.length) check();
  });
  document.addEventListener("click", function (e) {
    if (!stage.contains(e.target)) return;
    if (e.target.tagName !== "BUTTON") focusInput();
  });

  restart();
})();
