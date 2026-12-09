/* Unit 4 · Listen and write (type the full phrase, such as "an apple") */
(function () {
  "use strict";

  var U4 = window.U4;
  if (!U4) return;
  var GAME = "food-listen-write";

  var app = U4.mount({ title: "Listen and write", eyebrow: "Unit 4 · Listening", backHref: "../" });
  var stage = app.stage;

  var deck = [];
  var index = 0;
  var attempts = 0;
  var firstTryCorrect = 0;
  var locked = false;
  var finished = false;
  var answerBox = null;
  var feedback = null;
  var checkBtn = null;

  function current() { return deck[index]; }

  function phrase(it) { return it.article + " " + it.word; }

  function render() {
    stage.innerHTML = "";
    if (finished) return;
    var it = current();
    U4.setProgress(index / deck.length);
    attempts = 0;
    locked = false;

    var speak = U4.el("button", {
      class: "u4-speak", type: "button", "aria-label": "Play the word", onclick: play
    }, ["🔊"]);
    var replay = U4.el("button", {
      class: "u4-btn ghost", type: "button", onclick: play
    }, ["↻ Listen again"]);

    answerBox = U4.el("input", {
      class: "lw-input", type: "text", autocomplete: "off", autocapitalize: "none",
      spellcheck: "false", placeholder: "Type what you hear", "aria-label": "Type what you hear"
    });
    answerBox.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); submit(); }
    });

    checkBtn = U4.el("button", { class: "u4-btn", type: "button", onclick: submit }, ["Check"]);
    feedback = U4.el("p", { class: "u4-hint", "aria-live": "polite" });

    stage.appendChild(U4.el("div", { class: "lw-prompt" }, [
      speak,
      U4.el("span", { class: "fc-count", text: (index + 1) + " / " + deck.length }),
      answerBox,
      U4.el("div", { class: "u4-actions" }, [replay, checkBtn]),
      feedback
    ]));

    play();
    setTimeout(function () { answerBox.focus({ preventScroll: true }); }, 50);
  }

  function play() {
    var btn = stage.querySelector(".u4-speak");
    if (btn) btn.classList.add("playing");
    U4.playClip(current().audio, function () {
      if (btn) btn.classList.remove("playing");
    });
  }

  function submit() {
    if (locked || !answerBox) return;
    var it = current();
    var given = U4.norm(answerBox.value);
    if (!given) {
      feedback.className = "u4-hint";
      feedback.textContent = "Type the word first.";
      answerBox.focus();
      return;
    }

    if (given === U4.norm(phrase(it))) {
      if (attempts === 0) firstTryCorrect += 1;
      locked = true;
      U4.SFX.ok();
      U4.burst();
      answerBox.classList.add("ok");
      feedback.className = "u4-hint good";
      feedback.textContent = "Yes! " + phrase(it) + ".";
      setTimeout(next, 1100);
      return;
    }

    attempts += 1;
    U4.SFX.wrong();
    answerBox.classList.add("bad");
    answerBox.classList.add("u4-shake");
    setTimeout(function () { answerBox.classList.remove("u4-shake"); }, 420);

    if (attempts >= 2) {
      locked = true;
      feedback.className = "u4-hint bad";
      feedback.textContent = "The answer is " + phrase(it) + ".";
      answerBox.value = phrase(it);
      setTimeout(next, 1700);
      return;
    }
    feedback.className = "u4-hint bad";
    feedback.textContent = "Listen again and try once more.";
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
      onAgain: restart,
      backHref: "../"
    });
  }

  function restart() {
    deck = U4.shuffle(U4.ITEMS);
    index = 0;
    firstTryCorrect = 0;
    finished = false;
    U4.startTimer();
    render();
  }

  restart();
})();
