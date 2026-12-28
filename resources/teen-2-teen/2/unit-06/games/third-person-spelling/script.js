/* Third person spelling · Teen2Teen 2 Unit 6 (Rebuilt)
 * Replace the verb with a blank space; show 2 verb-form chip buttons so the player picks one to complete the sentence.
 * - Mode 1 (Spelling): 12 Unit 6 He/She routine sentences choosing between -s / -es spelling forms (e.g. goes / gos)
 * - Mode 2 (Form):     12 Unit 6 mixed-subject sentences choosing base vs. 3rd-person form (e.g. go / goes)
 * - Live Score, Streak & Best Streak HUD, Speech audio, keyboard shortcuts (1/2, L, Enter), accurate LAFinish stars
 */
(function () {
  "use strict";

  var U4 = window.U4;
  if (!U4) return;
  var GAME = "third-person-spelling";
  var GAME_NAME = "Third Person Spelling";

  var SPELLING_ITEMS = [
    { subj: "He",         rest: "up at 7:00.",                  answer: "gets",      wrong: "getes",      rule: "Most verbs just add -s." },
    { subj: "She",        rest: "her teeth.",                   answer: "brushes",   wrong: "brushs",     rule: "Verbs ending in -sh add -es." },
    { subj: "My brother", rest: "dressed fast.",                answer: "gets",      wrong: "getes",      rule: "Most verbs just add -s." },
    { subj: "He",         rest: "his hair.",                    answer: "combs",     wrong: "combes",     rule: "Most verbs just add -s." },
    { subj: "Emma",       rest: "to school by bus.",            answer: "goes",      wrong: "gos",        rule: "Verbs ending in -o add -es." },
    { subj: "She",        rest: "out with her friends.",        answer: "hangs",     wrong: "hanges",     rule: "Most verbs just add -s." },
    { subj: "Tom",        rest: "home at 4:00.",                answer: "comes",     wrong: "comees",     rule: "Already ends in -e: just add -s." },
    { subj: "My mother",  rest: "on the sofa.",                 answer: "relaxes",   wrong: "relaxs",     rule: "Verbs ending in -x add -es." },
    { subj: "He",         rest: "every afternoon.",             answer: "exercises", wrong: "exercisees", rule: "Already ends in -e: just add -s." },
    { subj: "My brother", rest: "undressed before his shower.", answer: "gets",      wrong: "getes",      rule: "Most verbs just add -s." },
    { subj: "She",        rest: "a shower at night.",           answer: "takes",     wrong: "takees",     rule: "Already ends in -e: just add -s." },
    { subj: "He",         rest: "to bed at 10:30.",             answer: "goes",      wrong: "gos",        rule: "Verbs ending in -o add -es." }
  ];

  var FORM_ITEMS = [
    { subj: "He",         rest: "up at 7:00.",                  answer: "gets",      wrong: "get",       rule: "Use -s / -es with he, she, or it." },
    { subj: "I",          rest: "my teeth after breakfast.",    answer: "brush",     wrong: "brushes",   rule: "Use the base verb with I, you, we, or they." },
    { subj: "My brother", rest: "dressed fast.",                answer: "gets",      wrong: "get",       rule: "Use -s / -es with he, she, or it." },
    { subj: "We",         rest: "our hair before school.",      answer: "comb",      wrong: "combs",     rule: "Use the base verb with I, you, we, or they." },
    { subj: "Emma",       rest: "to school by bus.",            answer: "goes",      wrong: "go",        rule: "Add -es to go with he, she, or it." },
    { subj: "They",       rest: "out with their friends.",      answer: "hang",      wrong: "hangs",     rule: "Use the base verb with I, you, we, or they." },
    { subj: "Tom",        rest: "home at 4:00.",                answer: "comes",     wrong: "come",      rule: "Use -s / -es with he, she, or it." },
    { subj: "You",        rest: "on the sofa after dinner.",    answer: "relax",     wrong: "relaxes",   rule: "Use the base verb with I, you, we, or they." },
    { subj: "He",         rest: "every afternoon.",             answer: "exercises", wrong: "exercise",  rule: "Use -s / -es with he, she, or it." },
    { subj: "I",          rest: "undressed before my shower.",  answer: "get",       wrong: "gets",      rule: "Use the base verb with I, you, we, or they." },
    { subj: "She",        rest: "a shower at night.",           answer: "takes",     wrong: "take",      rule: "Use -s / -es with he, she, or it." },
    { subj: "They",       rest: "to bed at 10:30.",             answer: "go",        wrong: "goes",      rule: "Use the base verb with I, you, we, or they." }
  ];

  var app = U4.mount({ title: "Third person spelling", eyebrow: "Teen2Teen 2 · Unit 6", backHref: "../", hasAudio: true });
  var stage = app.stage;
  U4.setShortcuts([
    { key: "1 / 2", label: "Choose verb" },
    { key: "L", label: "Listen" },
    { key: "Enter", label: "Next" }
  ]);

  var mode = "spelling"; // "spelling" | "form"
  var phase = "start";   // "start" | "play" | "done"
  var order = [];
  var idx = 0;
  var firstTry = 0;
  var streak = 0;
  var bestStreak = 0;
  var mistakes = [];
  var locked = false;
  var wrongOnThis = 0;
  var currentChoices = [];
  var timers = [];

  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }

  function deckFor(m) {
    return m === "form" ? FORM_ITEMS : SPELLING_ITEMS;
  }

  function fullSentence(it) {
    return it.subj + " " + it.answer + " " + it.rest;
  }

  function speakText(text, btn) {
    if (!text) return;
    if (btn) btn.classList.add("is-playing");
    U4.playClip("", {
      fallbackText: text,
      onEnd: function () { if (btn) btn.classList.remove("is-playing"); }
    });
  }

  function updateHud() {
    if (phase === "start") {
      U4.setHud([]);
      return;
    }
    var total = order.length || SPELLING_ITEMS.length;
    U4.setHud([
      { label: "Sentence", value: Math.min(idx + 1, total) + " / " + total },
      { label: "Score", value: firstTry },
      { label: "Streak", value: streak + "🔥", streak: streak >= 2 }
    ]);
  }

  function setFeedback(mainText, subText, kind) {
    var msg = document.getElementById("ts-msg");
    if (!msg) return;
    msg.innerHTML = "";
    msg.className = "sg-feedback" + (kind ? " " + kind : "");
    if (!mainText) {
      msg.textContent = "\u00a0";
      return;
    }
    msg.appendChild(U4.el("span", { text: mainText }));
    if (subText) msg.appendChild(U4.el("small", { text: subText }));
  }

  function intro() {
    clearTimers();
    if (U4.stopClip) U4.stopClip();
    phase = "start";
    locked = false;
    U4.setProgress(0);
    updateHud();
    stage.innerHTML = "";

    var rules = U4.el("div", { class: "tp-rule-grid" }, [
      U4.el("div", { class: "tp-rule-card is-s" }, [
        U4.el("span", { class: "tp-rule-badge", text: "-s" }),
        U4.el("span", { class: "tp-rule-text", text: "Most verbs & silent -e" }),
        U4.el("span", { class: "tp-rule-ex", text: "gets · combs · comes · takes" })
      ]),
      U4.el("div", { class: "tp-rule-card is-es" }, [
        U4.el("span", { class: "tp-rule-badge", text: "-es" }),
        U4.el("span", { class: "tp-rule-text", text: "Ends in -sh, -x, or -o" }),
        U4.el("span", { class: "tp-rule-ex", text: "brushes · relaxes · goes" })
      ])
    ]);

    stage.appendChild(U4.el("section", { class: "sg-card tp-enter" }, [
      U4.el("p", { class: "sg-kicker", text: "Grammar · Unit 6 Daily Routines" }),
      U4.el("p", { class: "sg-help", text: "Fill in the blank! Choose the right form of the verb from the 2 buttons." }),
      rules,
      U4.el("div", { class: "tp-mode-grid" }, [
        U4.el("button", {
          class: "tp-mode-btn is-primary",
          type: "button",
          onclick: function () { U4.SFX.tap(); start("spelling"); }
        }, [
          U4.el("span", { class: "tp-mode-ico", "aria-hidden": "true", text: "📝" }),
          U4.el("span", { class: "tp-mode-name", text: "Spelling (12)" }),
          U4.el("span", { class: "tp-mode-sub", text: "Pick the right spelling (goes / gos)" })
        ]),
        U4.el("button", {
          class: "tp-mode-btn",
          type: "button",
          onclick: function () { U4.SFX.tap(); start("form"); }
        }, [
          U4.el("span", { class: "tp-mode-ico", "aria-hidden": "true", text: "⚡" }),
          U4.el("span", { class: "tp-mode-name", text: "I / He / She (12)" }),
          U4.el("span", { class: "tp-mode-sub", text: "Pick base or -s / -es (go / goes)" })
        ])
      ])
    ]));
  }

  function start(selectedMode) {
    if (selectedMode === "spelling" || selectedMode === "form") mode = selectedMode;
    clearTimers();
    if (U4.stopClip) U4.stopClip();
    phase = "play";
    order = U4.shuffle(deckFor(mode));
    idx = 0;
    firstTry = 0;
    streak = 0;
    bestStreak = 0;
    mistakes = [];
    U4.startTimer();
    show();
  }

  function show() {
    clearTimers();
    locked = false;
    wrongOnThis = 0;
    var it = order[idx];
    var total = order.length;
    U4.setProgress(idx / total);
    updateHud();
    currentChoices = U4.shuffle([it.answer, it.wrong]);

    var listenBtn = U4.el("button", {
      class: "tp-listen",
      id: "ts-listen",
      type: "button",
      text: "🔊 Hear sentence",
      hidden: true,
      onclick: function () { speakText(fullSentence(it), listenBtn); }
    });

    stage.innerHTML = "";
    stage.appendChild(U4.el("section", { class: "sg-card tp-enter" }, [
      U4.el("p", {
        class: "sg-count",
        text: (mode === "form" ? "I / He / She · " : "Spelling · ") + "Sentence " + (idx + 1) + " of " + total
      }),
      U4.el("p", { class: "sg-help", text: "Tap the correct verb form to complete the sentence." }),
      U4.el("p", { class: "tp-sentence", id: "ts-q" }, [
        it.subj + " ",
        U4.el("span", {
          class: "tp-blank is-empty",
          id: "ts-blank",
          "aria-label": "blank",
          text: "_____"
        }),
        " " + it.rest
      ]),
      U4.el("div", { class: "sg-chips", id: "ts-chips" }, currentChoices.map(function (word, i) {
        return U4.el("button", {
          class: "sg-chip",
          type: "button",
          "data-w": word,
          onclick: function () { choose(word); }
        }, [
          U4.el("span", { class: "tp-key-num", "aria-hidden": "true", text: String(i + 1) }),
          U4.el("span", { text: word })
        ]);
      })),
      U4.el("p", { class: "sg-feedback", id: "ts-msg", "aria-live": "polite", text: "\u00a0" }),
      U4.el("div", { class: "tp-actions", id: "ts-actions" }, [listenBtn])
    ]));
  }

  function choose(word) {
    if (locked || phase !== "play") return;
    var it = order[idx];
    var blank = document.getElementById("ts-blank");
    var btn = stage.querySelector('.sg-chip[data-w="' + word + '"]');
    if (!btn || btn.disabled) return;

    if (word === it.answer) {
      locked = true;
      if (wrongOnThis === 0) {
        firstTry++;
        streak++;
        if (streak > bestStreak) bestStreak = streak;
      } else {
        streak = 0;
      }
      if (blank) {
        blank.textContent = it.answer;
        blank.className = "tp-blank is-right";
        blank.setAttribute("aria-label", it.answer);
      }
      btn.classList.add("is-right");
      stage.querySelectorAll(".sg-chip").forEach(function (b) { b.disabled = true; });
      setFeedback("Yes! " + fullSentence(it), it.rule, "is-ok");
      U4.SFX.ok();
      U4.burst(["✨", "⭐", "🎉"]);
      updateHud();

      var actions = document.getElementById("ts-actions");
      var listenBtn = document.getElementById("ts-listen");
      if (listenBtn) listenBtn.hidden = false;
      if (actions) {
        var nextBtn = U4.el("button", {
          class: "tp-next",
          id: "ts-next",
          type: "button",
          text: idx + 1 >= order.length ? "Finish →" : "Next →",
          onclick: function () { U4.SFX.tap(); next(); }
        });
        actions.appendChild(nextBtn);
        nextBtn.focus({ preventScroll: true });
      }
      later(next, 2400);
      return;
    }

    wrongOnThis++;
    streak = 0;
    if (wrongOnThis === 1) {
      mistakes.push({
        prompt: it.subj + " _____ " + it.rest,
        yours: word,
        answer: it.answer
      });
    }
    updateHud();
    btn.classList.add("is-wrong");
    btn.disabled = true;
    if (blank) {
      blank.textContent = word;
      blank.className = "tp-blank is-wrong";
      later(function () {
        if (!locked && blank) {
          blank.textContent = "_____";
          blank.className = "tp-blank is-empty";
        }
      }, 520);
    }
    setFeedback("Not quite — try the other form!", it.rule, "is-bad");
    U4.SFX.wrong();
  }

  function next() {
    clearTimers();
    if (phase !== "play") return;
    idx++;
    if (idx >= order.length) return finish();
    show();
  }

  function finish() {
    clearTimers();
    if (U4.stopClip) U4.stopClip();
    phase = "done";
    var total = order.length;
    U4.setProgress(1);
    U4.SFX.win();
    var acc = Math.round((firstTry / total) * 100);
    var stars = acc >= 90 ? 3 : acc >= 70 ? 2 : acc >= 40 ? 1 : 0;
    U4.finish({
      gameId: GAME,
      gameName: GAME_NAME,
      unit: "Teen2Teen 2 · Unit 6",
      correct: firstTry,
      total: total,
      accuracy: acc,
      stars: stars,
      bestStreak: bestStreak,
      timeMs: U4.stopTimer(),
      mistakes: mistakes,
      onAgain: function () { start(mode); },
      onModes: intro,
      backHref: "../",
      nextHref: "../do-dont-4parts/",
      nextLabel: "Next: 4-Part Do / Don't"
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : "";
    if (phase === "start") {
      if (e.key === "Enter" && tag !== "button" && tag !== "a") {
        e.preventDefault();
        start("spelling");
      }
      return;
    }
    if (phase !== "play") return;
    if ((e.key === "1" || e.key === "2") && !locked) {
      e.preventDefault();
      var choice = currentChoices[Number(e.key) - 1];
      if (choice) choose(choice);
    } else if ((e.key === "l" || e.key === "L") && locked) {
      var lb = document.getElementById("ts-listen");
      if (lb && !lb.hidden) {
        e.preventDefault();
        lb.click();
      }
    } else if (e.key === "Enter" && locked && tag !== "button" && tag !== "a") {
      e.preventDefault();
      next();
    }
  });

  intro();
})();
