/* Conversation with "be" · Teen2Teen 2 Unit 5
 * Read the conversation, then tap the correct form of be for each blank, one at a time. */
(function () {
  "use strict";
  var U4 = window.U4;
  if (!U4) return;
  var el = U4.el, GAME = "be-conversation";
  // {answer} = blank (written as it appears in the sentence)
  var LINES = [
    ["A", "I’m thirsty. {Is} there any juice in the fridge?"],
    ["B", "No, there {isn’t}. But there {are} some cans of soda."],
    ["A", "Oh, good. How many cans {are} there?"],
    ["B", "Three, I think."],
    ["A", "Do you want one?"],
    ["B", "No thanks. I don’t want soda. {Is} there any water?"],
    ["A", "Yes, there {is}."],
    ["B", "How much water {is} there?"],
    ["A", "There {are} two bottles."],
    ["B", "OK. A bottle of water for me, please."]
  ];
  var FORMS = ["is", "isn’t", "are", "aren’t"];

  var app = U4.mount({ title: "Conversation with be", eyebrow: "Unit 5 · Grammar", backHref: "../", hasAudio: false });
  var stage = app.stage;
  var blanks, cur, score, tries, mistakes, chat, ask, chips, locked;

  function start() {
    blanks = []; cur = 0; score = 0; tries = 0; mistakes = []; locked = false;
    stage.innerHTML = "";
    chat = el("div", { class: "bc-chat", "aria-label": "Conversation" });
    LINES.forEach(function (ln, i) {
      var kids = [];
      ln[1].split(/(\{[^}]+\})/).forEach(function (part) {
        if (part.charAt(0) !== "{") return kids.push(part);
        var g = el("span", { class: "bc-gap", text: String(blanks.length + 1) });
        blanks.push({ el: g, answer: part.slice(1, -1) });
        kids.push(g);
      });
      chat.appendChild(el("div", { class: "bc-row " + (ln[0] === "B" ? "is-b" : "is-a"), style: "animation-delay:" + i * 0.05 + "s" }, [
        el("span", { class: "bc-av", "aria-hidden": "true", text: ln[0] }),
        el("div", { class: "bc-bub" }, kids)
      ]));
    });
    ask = el("p", { class: "bc-ask", "aria-live": "polite" });
    chips = FORMS.map(function (f) { return el("button", { class: "bc-chip", type: "button", text: f, onclick: function () { pick(f, this); } }); });
    stage.appendChild(el("div", { class: "bc-wrap" }, [chat, ask, el("div", { class: "bc-tray" }, chips)]));
    U4.setShortcuts([{ key: "1–4", label: "Choose" }]);
    U4.startTimer(); activate();
    fit(); setTimeout(fit, 400);
  }

  // shrink the text until the whole conversation fits (no scrolling)
  function fit() {
    var w = chat && chat.parentNode; if (!w || !document.body.contains(w)) return;
    var f = Math.min(innerHeight * 0.027, innerWidth * 0.042, 22);
    w.style.setProperty("--f", f + "px");
    while (chat.scrollHeight > chat.clientHeight + 1 && f > 10.5) { f -= 0.5; w.style.setProperty("--f", f + "px"); }
  }
  window.addEventListener("resize", fit);

  function sentenceStart(b) { return b.answer.charAt(0) !== b.answer.charAt(0).toLowerCase(); }
  function activate() {
    var b = blanks[cur];
    U4.setProgress(cur / blanks.length);
    U4.setHud([{ label: "Blank", value: (cur + 1) + "/" + blanks.length }, { label: "Score", value: score }]);
    b.el.classList.add("is-active");
    ask.textContent = "Blank " + (cur + 1) + ": choose the correct form of be.";
    chips.forEach(function (c) { c.className = "bc-chip"; });
    tries = 0; locked = false;
    chips.forEach(function (c) { c.textContent = sentenceStart(b) ? c.textContent.charAt(0).toUpperCase() + c.textContent.slice(1) : c.textContent.toLowerCase(); });
    if (chat.scrollHeight > chat.clientHeight + 2) b.el.scrollIntoView({ block: "center", behavior: "smooth" });
  }

  function pick(form, btn) {
    if (locked) return;
    var b = blanks[cur];
    if (form.toLowerCase() !== b.answer.toLowerCase()) {
      tries++; U4.SFX.wrong(); btn.classList.add("is-wrong");
      mistakes.push({ phrase: "(" + (cur + 1) + ") " + b.answer, typed: form });
      ask.textContent = "Not quite. Read the sentence again.";
      return;
    }
    locked = true;
    if (!tries) score++;
    U4.SFX.ok(); btn.classList.add("is-ok");
    b.el.textContent = b.answer; b.el.classList.remove("is-active"); b.el.classList.add("is-done");
    cur++;
    if (cur < blanks.length) return setTimeout(activate, 450);
    U4.setProgress(1); ask.textContent = "Great conversation! 🎉";
    setTimeout(function () {
      U4.SFX.win();
      U4.finish({ gameId: GAME, correct: score, total: blanks.length, timeMs: U4.stopTimer(), mistakes: mistakes, onAgain: start, backHref: "../" });
    }, 1400);
  }

  document.addEventListener("keydown", function (e) {
    var i = Number(e.key) - 1;
    if (chips && chips[i] && document.body.contains(chips[i])) chips[i].click();
  });

  start();
})();
