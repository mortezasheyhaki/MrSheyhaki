/* Third person spelling · Teen2Teen 2 Unit 6 (Upgraded & Polished)
 * He / She / It verb endings: -s, -es, -ies
 * - Fixed pronouns ("her teeth", "his hair", "her friends")
 * - Real -ies verbs (study, tidy, try) + vowel+y trap (play) + -ch (watch)
 * - Fixed stem transformation (study -> stud + ies instead of "es")
 * - 2 modes: Standard (highlights verb ending) & Challenge (no highlight)
 * - Live Score, Streak & Best Streak HUD
 * - Speech audio via U4.playClip + 0.75x slow speed + keyboard shortcuts (1/2/3, L, Enter)
 * - Accurate LAFinish mistake objects ({ prompt, yours, answer }) & star thresholds
 */
(function () {
  "use strict";

  var U4 = window.U4;
  if (!U4) return;
  var GAME = "third-person-spelling";
  var GAME_NAME = "Third Person Spelling";
  var ENDINGS = ["-s", "-es", "-ies"];

  var ITEMS = [
    { subj: "He",        base: "get",      stem: "get",      end: "t",  rest: "up at 7:00",            ans: "-s",   full: "gets",      suffix: "s",   rule: "Most verbs just add -s." },
    { subj: "She",       base: "brush",    stem: "brush",    end: "sh", rest: "her teeth",             ans: "-es",  full: "brushes",   suffix: "es",  rule: "Verbs ending in -sh add -es." },
    { subj: "My brother",base: "get",      stem: "get",      end: "t",  rest: "dressed fast",          ans: "-s",   full: "gets",      suffix: "s",   rule: "Most verbs just add -s." },
    { subj: "He",        base: "comb",     stem: "comb",     end: "b",  rest: "his hair",              ans: "-s",   full: "combs",     suffix: "s",   rule: "Most verbs just add -s." },
    { subj: "Emma",      base: "go",       stem: "go",       end: "o",  rest: "to school by bus",      ans: "-es",  full: "goes",      suffix: "es",  rule: "Verbs ending in -o add -es." },
    { subj: "She",       base: "hang",     stem: "hang",     end: "g",  rest: "out with her friends",  ans: "-s",   full: "hangs",     suffix: "s",   rule: "Most verbs just add -s." },
    { subj: "Tom",       base: "come",     stem: "come",     end: "e",  rest: "home at 4:00",          ans: "-s",   full: "comes",     suffix: "s",   rule: "Most verbs just add -s." },
    { subj: "My mother", base: "relax",    stem: "relax",    end: "x",  rest: "on the sofa",           ans: "-es",  full: "relaxes",   suffix: "es",  rule: "Verbs ending in -x add -es." },
    { subj: "He",        base: "exercise", stem: "exercise", end: "e",  rest: "every afternoon",       ans: "-s",   full: "exercises", suffix: "s",   rule: "Most verbs just add -s." },
    { subj: "She",       base: "take",     stem: "take",     end: "e",  rest: "a shower at night",     ans: "-s",   full: "takes",     suffix: "s",   rule: "Most verbs just add -s." },
    { subj: "He",        base: "go",       stem: "go",       end: "o",  rest: "to bed at 10:30",       ans: "-es",  full: "goes",      suffix: "es",  rule: "Verbs ending in -o add -es." },
    { subj: "My sister", base: "watch",    stem: "watch",    end: "ch", rest: "TV after dinner",       ans: "-es",  full: "watches",   suffix: "es",  rule: "Verbs ending in -ch add -es." },
    { subj: "He",        base: "study",    stem: "stud",     end: "dy", rest: "English in the evening",ans: "-ies", full: "studies",   suffix: "ies", replaceY: true, rule: "Consonant + y: change y to i and add -es." },
    { subj: "She",       base: "tidy",     stem: "tid",      end: "dy", rest: "her room on weekends",  ans: "-ies", full: "tidies",    suffix: "ies", replaceY: true, rule: "Consonant + y: change y to i and add -es." },
    { subj: "Tom",       base: "try",      stem: "tr",       end: "ry", rest: "to wake up early",      ans: "-ies", full: "tries",     suffix: "ies", replaceY: true, rule: "Consonant + y: change y to i and add -es." },
    { subj: "He",        base: "play",     stem: "play",     end: "ay", rest: "soccer after school",   ans: "-s",   full: "plays",     suffix: "s",   rule: "Vowel + y: keep the y and just add -s." }
  ];
  var TOTAL = ITEMS.length;

  var app = U4.mount({ title: "Third person spelling", eyebrow: "Teen2Teen 2 · Unit 6", backHref: "../", hasAudio: true });
  var stage = app.stage;
  U4.setShortcuts([
    { key: "1–3", label: "Pick ending" },
    { key: "L", label: "Listen" },
    { key: "Enter", label: "Next" }
  ]);

  var mode = "standard"; // "standard" | "challenge"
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

  function fullSentence(it) {
    return it.subj + " " + it.full + (it.rest ? " " + it.rest : "") + ".";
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
    U4.setHud([
      { label: "Verb", value: Math.min(idx + 1, TOTAL) + " / " + TOTAL },
      { label: "Score", value: firstTry },
      { label: "Streak", value: streak + "🔥", streak: streak >= 2 }
    ]);
  }

  function renderBaseVerb(it, highlight) {
    if (!highlight || !it.end || it.base.slice(-it.end.length) !== it.end) {
      return U4.el("span", { class: "tp-base", id: "ts-base", text: it.base });
    }
    var lead = it.base.slice(0, it.base.length - it.end.length);
    return U4.el("span", { class: "tp-base", id: "ts-base" }, [
      lead,
      U4.el("span", { class: "tp-end", text: it.end })
    ]);
  }

  function intro() {
    clearTimers();
    if (U4.stopClip) U4.stopClip();
    phase = "start";
    locked = false;
    U4.setProgress(0);
    updateHud();
    stage.innerHTML = "";

    var ruleCards = U4.el("div", { class: "tp-rule-grid" }, [
      U4.el("div", { class: "tp-rule-card is-s" }, [
        U4.el("span", { class: "tp-rule-badge", text: "-s" }),
        U4.el("span", { class: "tp-rule-text", text: "Most verbs & vowel + y" }),
        U4.el("span", { class: "tp-rule-ex", text: "come → comes · play → plays" })
      ]),
      U4.el("div", { class: "tp-rule-card is-es" }, [
        U4.el("span", { class: "tp-rule-badge", text: "-es" }),
        U4.el("span", { class: "tp-rule-text", text: "-ch, -sh, -o, -s, -x" }),
        U4.el("span", { class: "tp-rule-ex", text: "go → goes · brush → brushes" })
      ]),
      U4.el("div", { class: "tp-rule-card is-ies" }, [
        U4.el("span", { class: "tp-rule-badge", text: "-ies" }),
        U4.el("span", { class: "tp-rule-text", text: "Consonant + y" }),
        U4.el("span", { class: "tp-rule-ex", text: "study → studies · try → tries" })
      ]),
      U4.el("div", { class: "tp-rule-card is-irr" }, [
        U4.el("span", { class: "tp-rule-badge", text: "note" }),
        U4.el("span", { class: "tp-rule-text", text: "Irregular verb" }),
        U4.el("span", { class: "tp-rule-ex", text: "have → has" })
      ])
    ]);

    stage.appendChild(U4.el("section", { class: "sg-card tp-enter" }, [
      U4.el("p", { class: "sg-kicker", text: "Grammar · He / She / It" }),
      U4.el("p", { class: "sg-help", text: "Choose the right ending for each daily routine verb." }),
      ruleCards,
      U4.el("div", { class: "tp-mode-grid" }, [
        U4.el("button", {
          class: "tp-mode-btn is-primary",
          type: "button",
          onclick: function () { U4.SFX.tap(); start("standard"); }
        }, [
          U4.el("span", { class: "tp-mode-ico", "aria-hidden": "true", text: "✨" }),
          U4.el("span", { class: "tp-mode-name", text: "Standard (16)" }),
          U4.el("span", { class: "tp-mode-sub", text: "Highlights verb ending letters" })
        ]),
        U4.el("button", {
          class: "tp-mode-btn",
          type: "button",
          onclick: function () { U4.SFX.tap(); start("challenge"); }
        }, [
          U4.el("span", { class: "tp-mode-ico", "aria-hidden": "true", text: "⚡" }),
          U4.el("span", { class: "tp-mode-name", text: "Challenge (16)" }),
          U4.el("span", { class: "tp-mode-sub", text: "Plain verbs, no highlights" })
        ])
      ])
    ]));
  }

  function start(selectedMode) {
    if (selectedMode === "standard" || selectedMode === "challenge") mode = selectedMode;
    clearTimers();
    if (U4.stopClip) U4.stopClip();
    phase = "play";
    order = U4.shuffle(ITEMS);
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
    U4.setProgress(idx / TOTAL);
    updateHud();
    // Keep canonical order (-s, -es, -ies) so muscle memory & 1/2/3 keys feel crisp
    currentChoices = ENDINGS.slice();

    var listenBtn = U4.el("button", {
      class: "tp-listen",
      id: "ts-listen",
      type: "button",
      text: "🔊 Listen",
      hidden: true,
      onclick: function () { speakText(fullSentence(it), listenBtn); }
    });

    stage.innerHTML = "";
    stage.appendChild(U4.el("section", { class: "sg-card tp-enter" }, [
      U4.el("p", { class: "sg-count", text: (mode === "challenge" ? "Challenge · " : "") + "Verb " + (idx + 1) + " of " + TOTAL }),
      U4.el("p", { class: "sg-help", text: "Tap the correct ending for he / she / it." }),
      U4.el("p", { class: "hm-q", id: "ts-q" }, [
        it.subj + " ",
        U4.el("span", { class: "tp-word-wrap", id: "ts-word" }, [
          renderBaseVerb(it, mode === "standard"),
          U4.el("span", { class: "hm-blank", id: "ts-b", text: "___" })
        ]),
        (it.rest ? " " + it.rest : "") + "."
      ]),
      U4.el("div", { class: "sg-chips", id: "ts-chips" }, currentChoices.map(function (c, i) {
        return U4.el("button", {
          class: "sg-chip",
          type: "button",
          "data-e": c,
          onclick: function () { choose(c); }
        }, [
          U4.el("span", { class: "tp-key-num", "aria-hidden": "true", text: String(i + 1) }),
          U4.el("span", { text: c })
        ]);
      })),
      U4.el("p", { class: "sg-feedback", id: "ts-msg", "aria-live": "polite", text: "\u00a0" }),
      U4.el("div", { class: "tp-actions", id: "ts-actions" }, [listenBtn])
    ]));
  }

  function revealSolvedWord(it) {
    var wrap = document.getElementById("ts-word");
    if (!wrap) return;
    wrap.innerHTML = "";
    if (it.replaceY) {
      wrap.appendChild(U4.el("span", { class: "tp-base is-solved", text: it.stem }));
      wrap.appendChild(U4.el("span", { class: "hm-blank is-right is-tight", text: it.suffix }));
      return;
    }
    wrap.appendChild(U4.el("span", { class: "tp-base is-solved", text: it.base }));
    wrap.appendChild(U4.el("span", { class: "hm-blank is-right is-tight", text: it.suffix }));
  }

  function choose(c) {
    if (locked || phase !== "play") return;
    var it = order[idx];
    var msg = document.getElementById("ts-msg");
    var btn = stage.querySelector('.sg-chip[data-e="' + c + '"]');
    if (!btn || btn.disabled) return;

    if (c === it.ans) {
      locked = true;
      if (wrongOnThis === 0) {
        firstTry++;
        streak++;
        if (streak > bestStreak) bestStreak = streak;
      } else {
        streak = 0;
      }
      btn.classList.add("is-right");
      stage.querySelectorAll(".sg-chip").forEach(function (b) { b.disabled = true; });
      revealSolvedWord(it);
      msg.textContent = "Yes! " + fullSentence(it) + (it.replaceY ? "  (y → ies)" : "");
      msg.className = "sg-feedback is-ok";
      U4.SFX.ok();
      U4.burst(["✨", "⭐", "🎉"]);
      updateHud();

      var actions = document.getElementById("ts-actions");
      var listenBtn = document.getElementById("ts-listen");
      if (listenBtn) {
        listenBtn.hidden = false;
        listenBtn.textContent = "🔊 Hear sentence";
      }
      if (actions) {
        var nextBtn = U4.el("button", {
          class: "tp-next",
          id: "ts-next",
          type: "button",
          text: idx + 1 >= TOTAL ? "Finish →" : "Next →",
          onclick: function () { U4.SFX.tap(); next(); }
        });
        actions.appendChild(nextBtn);
        nextBtn.focus({ preventScroll: true });
      }
      later(next, 2600);
      return;
    }

    wrongOnThis++;
    streak = 0;
    if (wrongOnThis === 1) {
      mistakes.push({
        prompt: it.subj + " " + it.base + "___" + (it.rest ? " " + it.rest : ""),
        yours: it.base + " (" + c + ")",
        answer: it.full + " (" + it.ans + ")"
      });
    }
    updateHud();
    btn.classList.add("is-wrong");
    btn.disabled = true;
    var blank = document.getElementById("ts-b");
    if (blank) {
      blank.className = "hm-blank is-wrong";
      later(function () { if (!locked && blank) blank.className = "hm-blank"; }, 420);
    }
    msg.textContent = wrongOnThis >= 2
      ? it.rule + " Answer: " + it.full + " (" + it.ans + ")"
      : "Not quite — " + it.rule;
    msg.className = "sg-feedback is-bad";
    U4.SFX.wrong();
  }

  function next() {
    clearTimers();
    if (phase !== "play") return;
    idx++;
    if (idx >= TOTAL) return finish();
    show();
  }

  function finish() {
    clearTimers();
    if (U4.stopClip) U4.stopClip();
    phase = "done";
    U4.setProgress(1);
    U4.SFX.win();
    var acc = Math.round((firstTry / TOTAL) * 100);
    var stars = acc >= 90 ? 3 : acc >= 70 ? 2 : acc >= 40 ? 1 : 0;
    U4.finish({
      gameId: GAME,
      gameName: GAME_NAME,
      unit: "Teen2Teen 2 · Unit 6",
      correct: firstTry,
      total: TOTAL,
      accuracy: acc,
      stars: stars,
      bestStreak: bestStreak,
      timeMs: U4.stopTimer(),
      mistakes: mistakes,
      onAgain: function () { start(mode); },
      onModes: intro,
      backHref: "../",
      nextHref: "../",
      nextLabel: "Unit 6 Games"
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : "";
    if (phase === "start") {
      if (e.key === "Enter" && tag !== "button" && tag !== "a") {
        e.preventDefault();
        start("standard");
      }
      return;
    }
    if (phase !== "play") return;
    if ((e.key === "1" || e.key === "2" || e.key === "3") && !locked) {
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
