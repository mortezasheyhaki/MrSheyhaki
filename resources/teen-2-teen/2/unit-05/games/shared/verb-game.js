/* Unit 5 verb games: "chips" (one sentence, two verb forms) and "write" (one conversation). */
(function () {
  "use strict";
  var U4 = window.U4;
  window.VerbGame = function (cfg) {
    if (!U4) return;
    var el = U4.el, write = cfg.mode === "write";
    var app = U4.mount({ title: cfg.title, eyebrow: "Unit 5 · " + (write ? "Writing" : "Grammar"), backHref: "../", hasAudio: false });
    var stage = app.stage, order, idx, score, mistakes, tries, locked;
    U4.setShortcuts(write ? [{ key: "Enter", label: "Check" }] : [{ key: "1 / 2", label: "Choose" }]);

    function norm(s) {
      return String(s).toLowerCase().replace(/[’‘`]/g, "'").replace(/[.!?,]+$/, "").replace(/\s+/g, " ").trim()
        .replace(/^(do|does) not\b/, "$1n't");
    }
    function card(kids) { stage.innerHTML = ""; stage.appendChild(el("section", { class: "pl-card" }, kids)); }
    function say(text, ok) {
      var f = stage.querySelector(".pl-feedback");
      f.textContent = text; f.className = "pl-feedback " + (ok ? "is-ok" : "is-bad");
    }
    function feedback() { return el("p", { class: "pl-feedback", "aria-live": "polite", text: "\u00a0" }); }
    function count() { return el("p", { class: "pl-count", text: (write ? "Conversation " : "Sentence ") + (idx + 1) + " of " + order.length }); }

    function start() {
      order = write ? cfg.items.slice() : U4.shuffle(cfg.items);
      idx = 0; score = 0; mistakes = [];
      U4.startTimer(); show();
    }
    function show() {
      locked = false; tries = 0;
      U4.setProgress(idx / order.length);
      if (write) showTalk(); else showChips();
    }
    function next() {
      idx++;
      if (idx < order.length) return show();
      U4.setProgress(1); U4.SFX.win();
      U4.finish({ gameId: cfg.id, correct: score, total: order.length, timeMs: U4.stopTimer(), mistakes: mistakes, onAgain: start, backHref: "../" });
    }
    function miss(typed, item) { tries++; U4.SFX.wrong(); mistakes.push({ phrase: item, typed: typed }); }

    // item: [before, after, [formA, formB], correctIndex]
    function showChips() {
      var it = order[idx], gap = el("span", { class: "vg-gap", text: "\u00a0" });
      var chips = it[2].map(function (form, i) {
        return el("button", { class: "vg-chip", type: "button", text: form, onclick: function () {
          if (locked) return;
          var b = chips[i];
          if (i !== it[3]) { miss(form, it[0] + " … " + it[1]); b.classList.add("is-wrong"); b.disabled = true; return say("Not quite. Look at the subject.", false); }
          locked = true; if (!tries) score++;
          U4.SFX.ok(); b.classList.add("is-right"); gap.textContent = form;
          say("Yes!", true); setTimeout(next, 1200);
        } });
      });
      card([count(), el("p", { class: "pl-prompt", text: "Choose the correct verb." }),
        el("p", { class: "pl-phrase vg-s" }, [it[0] + " ", gap, " " + it[1]]),
        el("div", { class: "vg-chips" }, chips), feedback()]);
    }

    // line: text with blanks written as {answer} or {answer|hint}
    function showTalk() {
      var inputs = [];
      var lines = order[idx].map(function (line, n) {
        var kids = [el("strong", { text: (n ? "B: " : "A: ") })];
        line.split(/(\{[^}]+\})/).forEach(function (part) {
          if (part.charAt(0) !== "{") return kids.push(part);
          var p = part.slice(1, -1).split("|");
          var input = el("input", { class: "pl-input", type: "text", autocomplete: "off", autocapitalize: "off", autocorrect: "off", spellcheck: "false", "aria-label": "Blank " + (inputs.length + 1) });
          input.answer = p[0];
          input.addEventListener("keydown", function (e) { if (e.key === "Enter") check(); });
          inputs.push(input); kids.push(input);
          if (p[1]) kids.push(" (" + p[1] + ")");
        });
        return el("p", { class: "vg-line" }, kids);
      });
      var btn = el("button", { class: "u4-btn pl-check", type: "button", text: "Check", onclick: function () { check(); } });
      function check() {
        if (locked) return next();
        if (inputs.some(function (i) { return !i.value.trim(); })) return say("Fill in all the blanks first.", false);
        var bad = inputs.filter(function (i) {
          var ok = norm(i.value) === norm(i.answer);
          i.classList.toggle("is-right", ok); i.classList.toggle("is-wrong", !ok); i.disabled = ok;
          return !ok;
        });
        if (!bad.length) {
          locked = true; if (!tries) score++;
          U4.SFX.ok(); say("Great conversation!", true); btn.textContent = "Next →"; return btn.focus();
        }
        miss(bad.map(function (i) { return i.value; }).join(", "), order[idx].join(" / "));
        say(tries >= 2 ? "Answers: " + bad.map(function (i) { return i.answer; }).join(", ") : "Try the red blanks again.", false);
        bad[0].focus();
      }
      card([count()].concat(lines, [btn, feedback()]));
      setTimeout(function () { inputs[0].focus(); }, 30);
    }

    if (!write) document.addEventListener("keydown", function (e) {
      var b = stage.querySelectorAll(".vg-chip")[Number(e.key) - 1];
      if (b) b.click();
    });

    if (cfg.example) card([el("p", { class: "pl-kicker", text: "Example" })].concat(
      cfg.example.map(function (t) { return el("p", { class: "vg-line", text: t }); }),
      [el("p", { class: "pl-help", text: "Write the correct form in each blank." }),
       el("button", { class: "u4-btn pl-start", type: "button", text: "Start →", onclick: start })]));
    else start();
  };
})();
