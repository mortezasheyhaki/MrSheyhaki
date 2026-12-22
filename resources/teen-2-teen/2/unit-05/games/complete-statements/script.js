/* Complete the statements · Teen2Teen 2 Unit 5 · writing
 * One sentence at a time. Type the missing word (a container or quantity).
 * Uses the Unit 5 kit (U4) for the screen, sounds and finish.
 */
(function () {
  "use strict";

  var U4 = window.U4;
  if (!U4) return;
  var GAME = "complete-statements";

  // pre / post = the sentence around the blank. ans = accepted answers. hint = shown after a wrong try.
  var ITEMS = [
    { pre: "We need a",            post: "of bread.",                 ans: ["loaf"],          hint: "one loaf of bread" },
    { pre: "Is there a",           post: "of soda in the fridge?",    ans: ["bottle", "can"], hint: "a bottle or a can of soda" },
    { pre: "How many",             post: "of bread are there?",       ans: ["loaves"],        hint: "more than one loaf: loaves" },
    { pre: "Please buy me a",      post: "of onions.",                ans: ["kilo", "bag"],   hint: "a kilo or a bag of onions" },
    { pre: "Let's buy two",        post: "of pasta for dinner.",      ans: ["boxes"],         hint: "two boxes of pasta" }
  ];
  var EXAMPLE = { pre: "Should I buy some", word: "bottles", post: "of water?" };

  var app = U4.mount({ title: "Complete the statements", eyebrow: "Unit 5 · Writing", backHref: "../", hasAudio: false });
  var stage = app.stage;
  U4.setShortcuts([{ key: "Enter", label: "Check" }]);

  var order = [];
  var idx = 0;
  var firstTry = 0;
  var mistakes = [];
  var wrongOnThis = 0;
  var locked = false;

  function clean(s) {
    return String(s).toLowerCase().replace(/[.!?]+$/, "").replace(/\s+/g, " ").trim();
  }

  function example() {
    stage.innerHTML = "";
    stage.appendChild(U4.el("section", { class: "ctp-card" }, [
      U4.el("p", { class: "ctp-kicker", text: "Complete the statements" }),
      U4.el("p", { class: "ctp-help", text: "Write the missing container or quantity word, one sentence at a time." }),
      U4.el("p", { class: "ctp-sentence" }, [
        EXAMPLE.pre + " ",
        U4.el("span", { class: "ctp-filled", text: EXAMPLE.word }),
        " " + EXAMPLE.post
      ]),
      U4.el("p", { class: "ctp-help", text: "Example: the answer is “bottles”." }),
      U4.el("button", { class: "u4-btn ctp-start", type: "button", text: "Start →", onclick: start })
    ]));
  }

  function start() {
    order = U4.shuffle(ITEMS);
    idx = 0;
    firstTry = 0;
    mistakes = [];
    U4.startTimer();
    show();
  }

  function show() {
    stage.innerHTML = "";
    locked = false;
    wrongOnThis = 0;
    var item = order[idx];
    U4.setProgress(idx / order.length);

    var input = U4.el("input", {
      class: "ctp-input", id: "ctp-input", type: "text", autocomplete: "off",
      autocapitalize: "off", autocorrect: "off", spellcheck: "false",
      placeholder: "type the word", "aria-label": "Missing word"
    });
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") submit(); });
    var check = U4.el("button", { class: "u4-btn ctp-check", type: "button", id: "ctp-check", text: "Check", onclick: submit });

    stage.appendChild(U4.el("section", { class: "ctp-card" }, [
      U4.el("p", { class: "ctp-count", text: "Sentence " + (idx + 1) + " of " + order.length }),
      U4.el("p", { class: "ctp-sentence" }, [
        item.pre + " ",
        U4.el("span", { class: "ctp-blank", id: "ctp-blank", text: "\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0" }),
        " " + item.post
      ]),
      input,
      check,
      U4.el("p", { class: "ctp-feedback", id: "ctp-feedback", "aria-live": "polite", text: "\u00a0" })
    ]));
    setTimeout(function () { input.focus(); }, 30);
  }

  function submit() {
    if (locked) return;
    var input = document.getElementById("ctp-input");
    var fb = document.getElementById("ctp-feedback");
    var item = order[idx];
    var typed = input ? input.value : "";
    if (!typed.trim()) { fb.textContent = "Write the missing word first."; fb.className = "ctp-feedback is-bad"; return; }

    var ok = item.ans.some(function (a) { return clean(typed) === a; });
    if (ok) {
      locked = true;
      if (wrongOnThis === 0) firstTry++;
      U4.SFX.ok();
      input.disabled = true;
      input.classList.add("is-right");
      document.getElementById("ctp-blank").textContent = item.ans[0];
      document.getElementById("ctp-blank").classList.add("is-right");
      fb.textContent = "Yes! " + item.pre + " " + item.ans[0] + " " + item.post;
      fb.className = "ctp-feedback is-ok";
      document.getElementById("ctp-check").disabled = true;
      setTimeout(next, 1100);
      return;
    }
    wrongOnThis++;
    mistakes.push({ sentence: item.pre + " … " + item.post, typed: typed });
    U4.SFX.wrong();
    input.classList.add("is-wrong");
    setTimeout(function () { input.classList.remove("is-wrong"); }, 380);
    fb.textContent = wrongOnThis >= 2 ? "Hint: " + item.hint + "." : "Not quite. Think about the container or quantity for this food.";
    fb.className = "ctp-feedback is-bad";
    input.select();
  }

  function next() {
    idx++;
    if (idx >= order.length) return finish();
    show();
  }

  function finish() {
    U4.setProgress(1);
    U4.SFX.win();
    U4.finish({
      gameId: GAME,
      correct: firstTry,
      total: order.length,
      timeMs: U4.stopTimer(),
      mistakes: mistakes,
      onAgain: start,
      backHref: "../"
    });
  }

  example();
})();
